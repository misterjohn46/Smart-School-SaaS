<?php

declare(strict_types=1);

require_once __DIR__ . '/../db.php';

session_start();

$db = new LanDb();
$pdo = $db->pdo();
$path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

function jsonResponse(array $data, int $status = 200): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=UTF-8');
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function readJsonBody(): array
{
    $raw = file_get_contents('php://input');
    $decoded = is_string($raw) ? json_decode($raw, true) : null;

    return is_array($decoded) ? $decoded : [];
}

function requireExamStudent(): array
{
    if (empty($_SESSION['lan_exam_id']) || empty($_SESSION['lan_student_id'])) {
        jsonResponse(['message' => 'Sesi ujian belum aktif.'], 401);
    }

    return [
        'exam_id' => (int) $_SESSION['lan_exam_id'],
        'student_id' => (int) $_SESSION['lan_student_id'],
    ];
}

// ---------- API: SISWA ----------
if ($path === '/api/student/start' && $method === 'POST') {
    $body = readJsonBody();
    $nisn = trim((string) ($body['nisn'] ?? ''));
    $token = strtoupper(trim((string) ($body['token'] ?? '')));

    if ($nisn === '' || $token === '') {
        jsonResponse(['message' => 'NISN dan Token Ujian wajib diisi.'], 422);
    }

    $examStmt = $pdo->prepare('SELECT * FROM exams WHERE UPPER(token) = :token LIMIT 1');
    $examStmt->execute([':token' => $token]);
    $exam = $examStmt->fetch();
    if (! $exam) {
        jsonResponse(['message' => 'Token ujian tidak ditemukan di server lab lokal ini.'], 404);
    }

    $pStmt = $pdo->prepare('SELECT * FROM participants WHERE exam_id = :eid AND nisn = :nisn LIMIT 1');
    $pStmt->execute([':eid' => (int) $exam['id'], ':nisn' => $nisn]);
    $participant = $pStmt->fetch();
    if (! $participant) {
        jsonResponse(['message' => 'NISN tidak terdaftar pada sesi ujian ini.'], 403);
    }

    $now = date('c');
    $sStmt = $pdo->prepare('SELECT * FROM submissions WHERE exam_id = :eid AND student_profile_id = :sid LIMIT 1');
    $sStmt->execute([':eid' => (int) $exam['id'], ':sid' => (int) $participant['student_profile_id']]);
    $sub = $sStmt->fetch();

    if (! $sub) {
        $ins = $pdo->prepare(<<<'SQL'
            INSERT INTO submissions (exam_id, student_profile_id, nisn, name, started_at, last_seen_at)
            VALUES (:eid, :sid, :nisn, :name, :now, :now)
        SQL);
        $ins->execute([
            ':eid' => (int) $exam['id'],
            ':sid' => (int) $participant['student_profile_id'],
            ':nisn' => (string) $participant['nisn'],
            ':name' => (string) $participant['name'],
            ':now' => $now,
        ]);
        $sStmt->execute([':eid' => (int) $exam['id'], ':sid' => (int) $participant['student_profile_id']]);
        $sub = $sStmt->fetch();
    }

    $_SESSION['lan_exam_id'] = (int) $exam['id'];
    $_SESSION['lan_student_id'] = (int) $participant['student_profile_id'];

    $rawQuestions = json_decode((string) $exam['payload_json'], true) ?: [];
    // Hapus kunci jawaban sebelum dikirim ke browser siswa!
    $safeQuestions = array_map(fn (array $q): array => [
        'id' => $q['id'],
        'question_text' => $q['question_text'] ?? '',
        'question_type' => $q['question_type'] ?? 'multiple_choice',
        'options' => $q['options'] ?? [],
        'score_weight' => $q['score_weight'] ?? 10,
    ], $rawQuestions);

    $elapsed = max(0, time() - strtotime((string) $sub['started_at']));
    $remaining = max(0, ((int) $exam['duration_minutes'] * 60) - $elapsed);

    jsonResponse([
        'status' => $sub['status'],
        'exam' => [
            'id' => (int) $exam['id'],
            'title' => $exam['title'],
            'subject' => $exam['subject'],
            'duration_minutes' => (int) $exam['duration_minutes'],
            'remaining_seconds' => $remaining,
        ],
        'student' => [
            'name' => $participant['name'],
            'nisn' => $participant['nisn'],
        ],
        'questions' => $safeQuestions,
        'answers' => json_decode((string) $sub['answers_json'], true) ?: new stdClass(),
        'doubtful' => json_decode((string) $sub['doubtful_json'], true) ?: [],
        'violations_count' => (int) $sub['violations_count'],
        'total_score' => (float) $sub['total_score'],
    ]);
}

if ($path === '/api/student/autosave' && $method === 'POST') {
    $ctx = requireExamStudent();
    $body = readJsonBody();
    $answers = is_array($body['answers'] ?? null) ? $body['answers'] : [];
    $doubtful = is_array($body['doubtful'] ?? null) ? $body['doubtful'] : [];

    $upd = $pdo->prepare(<<<'SQL'
        UPDATE submissions
        SET answers_json = :ans, doubtful_json = :dbt, last_seen_at = :now
        WHERE exam_id = :eid AND student_profile_id = :sid AND status = 'in_progress'
    SQL);
    $upd->execute([
        ':ans' => json_encode($answers, JSON_UNESCAPED_UNICODE),
        ':dbt' => json_encode(array_values($doubtful)),
        ':now' => date('c'),
        ':eid' => $ctx['exam_id'],
        ':sid' => $ctx['student_id'],
    ]);

    jsonResponse(['status' => 'saved', 'saved_at' => date('H:i:s')]);
}

if ($path === '/api/student/violation' && $method === 'POST') {
    $ctx = requireExamStudent();
    $pdo->prepare(<<<'SQL'
        UPDATE submissions
        SET violations_count = violations_count + 1, last_seen_at = :now
        WHERE exam_id = :eid AND student_profile_id = :sid AND status = 'in_progress'
    SQL)->execute([
        ':now' => date('c'),
        ':eid' => $ctx['exam_id'],
        ':sid' => $ctx['student_id'],
    ]);

    $stmt = $pdo->prepare('SELECT violations_count FROM submissions WHERE exam_id = :eid AND student_profile_id = :sid');
    $stmt->execute([':eid' => $ctx['exam_id'], ':sid' => $ctx['student_id']]);
    $count = (int) ($stmt->fetchColumn() ?: 0);

    jsonResponse(['status' => 'recorded', 'violations_count' => $count]);
}

if ($path === '/api/student/finish' && $method === 'POST') {
    $ctx = requireExamStudent();
    $body = readJsonBody();
    $answers = is_array($body['answers'] ?? null) ? $body['answers'] : [];

    $examStmt = $pdo->prepare('SELECT * FROM exams WHERE id = :id');
    $examStmt->execute([':id' => $ctx['exam_id']]);
    $exam = $examStmt->fetch();
    $questions = json_decode((string) ($exam['payload_json'] ?? '[]'), true) ?: [];
    $result = $db->scoreAnswers($questions, $answers, (float) ($exam['passing_score'] ?? 75));

    $pdo->prepare(<<<'SQL'
        UPDATE submissions
        SET answers_json = :ans,
            total_score = :score,
            is_passed = :passed,
            status = 'submitted',
            submitted_at = :now,
            last_seen_at = :now
        WHERE exam_id = :eid AND student_profile_id = :sid
    SQL)->execute([
        ':ans' => json_encode($answers, JSON_UNESCAPED_UNICODE),
        ':score' => $result['score'],
        ':passed' => $result['passed'] ? 1 : 0,
        ':now' => date('c'),
        ':eid' => $ctx['exam_id'],
        ':sid' => $ctx['student_id'],
    ]);

    session_destroy();
    jsonResponse(['status' => 'finished', 'total_score' => $result['score'], 'is_passed' => $result['passed']]);
}

// ---------- API: PROKTOR ----------
if ($path === '/api/proctor/overview' && $method === 'GET') {
    $exams = $pdo->query('SELECT id, title, token, subject, classroom, duration_minutes, imported_at FROM exams ORDER BY imported_at DESC')->fetchAll();
    $subs = $pdo->query('SELECT exam_id, nisn, name, status, total_score, violations_count, last_seen_at, submitted_at FROM submissions ORDER BY last_seen_at DESC')->fetchAll();

    jsonResponse(['exams' => $exams, 'submissions' => $subs]);
}

if ($path === '/api/proctor/import' && $method === 'POST') {
    if (empty($_FILES['file']['tmp_name'])) {
        jsonResponse(['message' => 'Pilih file Paket_ANBK_LAN_*.json terlebih dahulu.'], 422);
    }

    $raw = file_get_contents((string) $_FILES['file']['tmp_name']);
    $package = is_string($raw) ? json_decode($raw, true) : null;
    if (! is_array($package)) {
        jsonResponse(['message' => 'File JSON tidak valid atau korup.'], 422);
    }

    try {
        $info = $db->importPackage($package);
        jsonResponse(['status' => 'imported', 'info' => $info]);
    } catch (Throwable $e) {
        jsonResponse(['message' => $e->getMessage()], 422);
    }
}

if (preg_match('#^/api/proctor/export/(\d+)$#', $path, $m) && $method === 'GET') {
    $examId = (int) $m[1];
    $stmt = $pdo->prepare('SELECT student_profile_id, answers_json, total_score, violations_count, submitted_at FROM submissions WHERE exam_id = :eid');
    $stmt->execute([':eid' => $examId]);
    $rows = $stmt->fetchAll();

    $results = array_map(fn (array $r): array => [
        'student_profile_id' => (int) $r['student_profile_id'],
        'answers' => json_decode((string) $r['answers_json'], true) ?: new stdClass(),
        'total_score' => (float) $r['total_score'],
        'violations_count' => (int) $r['violations_count'],
        'submitted_at' => $r['submitted_at'],
    ], $rows);

    header('Content-Type: application/json; charset=UTF-8');
    header('Content-Disposition: attachment; filename="hasil_lan_exam_' . $examId . '.json"');
    echo json_encode(['exam_id' => $examId, 'exported_at' => date('c'), 'results' => $results], JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
    exit;
}

if ($path === '/api/proctor/sync-cloud' && $method === 'POST') {
    $body = readJsonBody();
    $cloudUrl = rtrim(trim((string) ($body['cloud_url'] ?? '')), '/');
    $token = trim((string) ($body['node_token'] ?? ''));
    $examId = (int) ($body['exam_id'] ?? 0);

    if ($cloudUrl === '' || $token === '' || $examId <= 0) {
        jsonResponse(['message' => 'URL Cloud, Token Node, dan ID Ujian wajib diisi.'], 422);
    }

    $stmt = $pdo->prepare('SELECT student_profile_id, answers_json, total_score, violations_count FROM submissions WHERE exam_id = :eid');
    $stmt->execute([':eid' => $examId]);
    $results = array_map(fn (array $r): array => [
        'student_profile_id' => (int) $r['student_profile_id'],
        'answers' => json_decode((string) $r['answers_json'], true) ?: [],
        'total_score' => (float) $r['total_score'],
        'violations_count' => (int) $r['violations_count'],
    ], $stmt->fetchAll());

    $ch = curl_init($cloudUrl . '/api/v1/cbt/sync/pull-results');
    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 20,
        CURLOPT_HTTPHEADER => [
            'Content-Type: application/json',
            'Accept: application/json',
            'X-Cbt-Node-Token: ' . $token,
        ],
        CURLOPT_POSTFIELDS => json_encode(['exam_id' => $examId, 'results' => $results]),
    ]);
    $resp = curl_exec($ch);
    $httpCode = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $err = curl_error($ch);
    curl_close($ch);

    if ($resp === false || $httpCode >= 400) {
        jsonResponse(['message' => 'Gagal sinkronisasi ke cloud: ' . ($err ?: "HTTP {$httpCode} {$resp}")], 502);
    }

    jsonResponse(['status' => 'synced', 'cloud_response' => json_decode((string) $resp, true)]);
}

// ---------- STATIC HTML PAGES ----------
if ($path === '/proctor') {
    header('Content-Type: text/html; charset=UTF-8');
    readfile(__DIR__ . '/proctor.html');
    exit;
}

header('Content-Type: text/html; charset=UTF-8');
readfile(__DIR__ . '/index.html');
