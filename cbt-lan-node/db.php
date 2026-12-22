<?php

declare(strict_types=1);

/**
 * Penyimpanan SQLite lokal untuk Node CBT Semi-Offline LAN (gaya ANBK).
 * Nol dependensi eksternal — cukup PHP 8.2+ dengan ekstensi pdo_sqlite.
 */
final class LanDb
{
    private PDO $pdo;

    public function __construct(?string $path = null)
    {
        $dbPath = $path ?? __DIR__ . '/data/cbt_lan.sqlite';
        $dir = dirname($dbPath);
        if (! is_dir($dir)) {
            mkdir($dir, 0775, true);
        }

        $this->pdo = new PDO('sqlite:' . $dbPath);
        $this->pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        $this->pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
        $this->pdo->exec('PRAGMA journal_mode=WAL;');
        $this->migrate();
    }

    public function pdo(): PDO
    {
        return $this->pdo;
    }

    private function migrate(): void
    {
        $this->pdo->exec(<<<'SQL'
            CREATE TABLE IF NOT EXISTS exams (
                id INTEGER PRIMARY KEY,
                title TEXT NOT NULL,
                token TEXT NOT NULL,
                subject TEXT,
                classroom TEXT,
                duration_minutes INTEGER NOT NULL DEFAULT 60,
                passing_score REAL NOT NULL DEFAULT 75,
                randomize_questions INTEGER NOT NULL DEFAULT 1,
                payload_json TEXT NOT NULL,
                imported_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS participants (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                exam_id INTEGER NOT NULL,
                student_profile_id INTEGER NOT NULL,
                nisn TEXT NOT NULL,
                name TEXT NOT NULL,
                UNIQUE(exam_id, student_profile_id)
            );

            CREATE TABLE IF NOT EXISTS submissions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                exam_id INTEGER NOT NULL,
                student_profile_id INTEGER NOT NULL,
                nisn TEXT NOT NULL,
                name TEXT NOT NULL,
                answers_json TEXT NOT NULL DEFAULT '{}',
                doubtful_json TEXT NOT NULL DEFAULT '[]',
                violations_count INTEGER NOT NULL DEFAULT 0,
                total_score REAL NOT NULL DEFAULT 0,
                is_passed INTEGER NOT NULL DEFAULT 0,
                status TEXT NOT NULL DEFAULT 'in_progress',
                started_at TEXT NOT NULL,
                submitted_at TEXT,
                last_seen_at TEXT NOT NULL,
                UNIQUE(exam_id, student_profile_id)
            );
        SQL);
    }

    /**
     * Impor paket JSON (Paket_ANBK_LAN_*.json) ke database lokal.
     *
     * @param  array<string, mixed>  $package
     */
    public function importPackage(array $package): array
    {
        $exam = $package['exam'] ?? null;
        $questions = $package['questions'] ?? [];
        $participants = $package['participants'] ?? [];

        if (! is_array($exam) || empty($exam['id']) || empty($exam['title']) || empty($exam['token'])) {
            throw new InvalidArgumentException('Format paket JSON tidak valid (data exam tidak lengkap).');
        }

        $examId = (int) $exam['id'];
        $now = date('c');

        $this->pdo->beginTransaction();
        try {
            $stmt = $this->pdo->prepare(<<<'SQL'
                INSERT INTO exams (id, title, token, subject, classroom, duration_minutes, passing_score, randomize_questions, payload_json, imported_at)
                VALUES (:id, :title, :token, :subject, :classroom, :duration, :passing, :rand, :payload, :imported)
                ON CONFLICT(id) DO UPDATE SET
                    title = excluded.title,
                    token = excluded.token,
                    subject = excluded.subject,
                    classroom = excluded.classroom,
                    duration_minutes = excluded.duration_minutes,
                    passing_score = excluded.passing_score,
                    randomize_questions = excluded.randomize_questions,
                    payload_json = excluded.payload_json,
                    imported_at = excluded.imported_at
            SQL);
            $stmt->execute([
                ':id' => $examId,
                ':title' => (string) $exam['title'],
                ':token' => strtoupper(trim((string) $exam['token'])),
                ':subject' => (string) ($exam['subject'] ?? '-'),
                ':classroom' => (string) ($exam['classroom'] ?? 'Semua Kelas'),
                ':duration' => max(5, (int) ($exam['duration_minutes'] ?? 60)),
                ':passing' => (float) ($exam['passing_score'] ?? 75),
                ':rand' => ! empty($exam['randomize_questions']) ? 1 : 0,
                ':payload' => json_encode($questions, JSON_UNESCAPED_UNICODE),
                ':imported' => $now,
            ]);

            $del = $this->pdo->prepare('DELETE FROM participants WHERE exam_id = :eid');
            $del->execute([':eid' => $examId]);

            $insP = $this->pdo->prepare(<<<'SQL'
                INSERT INTO participants (exam_id, student_profile_id, nisn, name)
                VALUES (:eid, :sid, :nisn, :name)
            SQL);
            $pCount = 0;
            foreach ($participants as $p) {
                if (! is_array($p) || empty($p['student_profile_id'])) {
                    continue;
                }
                $insP->execute([
                    ':eid' => $examId,
                    ':sid' => (int) $p['student_profile_id'],
                    ':nisn' => trim((string) ($p['nisn'] ?? '')),
                    ':name' => trim((string) ($p['name'] ?? 'Siswa')),
                ]);
                $pCount++;
            }

            $this->pdo->commit();

            return [
                'exam_id' => $examId,
                'title' => (string) $exam['title'],
                'questions_count' => is_array($questions) ? count($questions) : 0,
                'participants_count' => $pCount,
            ];
        } catch (Throwable $e) {
            $this->pdo->rollBack();
            throw $e;
        }
    }

    /**
     * Hitung skor soal objektif untuk penilaian instan di server lab lokal.
     *
     * @param  array<int, array<string, mixed>>  $questions
     * @param  array<string, mixed>  $answers
     * @return array{score: float, passed: bool}
     */
    public function scoreAnswers(array $questions, array $answers, float $passingScore): array
    {
        $totalWeight = 0.0;
        $earned = 0.0;

        foreach ($questions as $q) {
            $weight = max(1.0, (float) ($q['score_weight'] ?? 10));
            $totalWeight += $weight;
            $type = (string) ($q['question_type'] ?? 'multiple_choice');
            $qid = (string) ($q['id'] ?? '');
            $userAns = $answers[$qid] ?? null;
            $correct = trim((string) ($q['correct_answer'] ?? ''));

            if ($type === 'essay' || $userAns === null || $userAns === '' || $correct === '') {
                continue;
            }

            if ($type === 'true_false') {
                $u = in_array(strtoupper(trim((string) $userAns)), ['TRUE', 'BENAR', 'B'], true) ? 'TRUE' : 'FALSE';
                $c = in_array(strtoupper($correct), ['TRUE', 'BENAR', 'B'], true) ? 'TRUE' : 'FALSE';
                if ($u === $c) {
                    $earned += $weight;
                }
            } elseif ($type === 'short_answer') {
                $u = strtolower(trim((string) $userAns));
                $accepted = array_map(fn ($v) => strtolower(trim($v)), preg_split('/[\/|]/', $correct) ?: []);
                if (in_array($u, $accepted, true)) {
                    $earned += $weight;
                }
            } else {
                $uParts = is_array($userAns) ? $userAns : explode(',', (string) $userAns);
                $uNorm = array_filter(array_map(fn ($v) => strtoupper(trim((string) $v)), $uParts));
                $cNorm = array_filter(array_map(fn ($v) => strtoupper(trim($v)), explode(',', $correct)));
                sort($uNorm);
                sort($cNorm);
                if ($uNorm !== [] && $uNorm === $cNorm) {
                    $earned += $weight;
                }
            }
        }

        $score = $totalWeight > 0 ? round(($earned / $totalWeight) * 100, 1) : 0.0;

        return [
            'score' => $score,
            'passed' => $score >= $passingScore,
        ];
    }
}
