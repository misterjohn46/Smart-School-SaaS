<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\ResolvesSchoolIdentity;
use App\Models\AcademicYear;
use App\Models\Classroom;
use App\Models\CurriculumOutcome;
use App\Models\ExtracurricularMember;
use App\Models\StudentGrade;
use App\Models\StudentProfile;
use App\Models\StudentReportRemark;
use App\Models\Subject;
use App\Rules\TenantExists;
use App\Services\SpreadsheetService;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AcademicReportController extends Controller
{
    use ResolvesSchoolIdentity;

    /**
     * Tampilkan Halaman Leger Nilai & Buku Rapor Siswa
     */
    public function index(Request $request): Response
    {
        $academicYears = AcademicYear::orderByDesc('name')->get();
        $activeYear = AcademicYear::where('is_active', true)->first() ?? $academicYears->first();

        $selectedYearId = $request->filled('academic_year_id')
            ? (int) $request->input('academic_year_id')
            : ($activeYear?->id ?? 0);

        $classrooms = Classroom::orderBy('name')->get();
        $selectedClassroomId = $request->filled('classroom_id')
            ? (int) $request->input('classroom_id')
            : ($classrooms->first()?->id ?? 0);

        $selectedClassroom = $classrooms->firstWhere('id', $selectedClassroomId);
        // Kolom KKM pada tabel subjects bernama `kkm`, bukan `passing_grade`.
        // Dengan nama lama, SELECT diam-diam lolos di SQLite (identifier tak dikenal
        // dalam kutip ganda diperlakukan sebagai literal string) tetapi gagal di MySQL.
        $subjects = Subject::where('is_active', true)->orderBy('name')->get(['id', 'code', 'name', 'kkm']);

        $computed = $this->buildLedgerData($selectedYearId, $selectedClassroom, $subjects);

        return Inertia::render('Academic/Reports/Index', [
            'academicYears' => $academicYears,
            'selectedYearId' => $selectedYearId,
            'classrooms' => $classrooms,
            'selectedClassroomId' => $selectedClassroomId,
            'selectedClassroom' => $selectedClassroom,
            'subjects' => $subjects,
            'ledgerRows' => $computed['ledgerRows'],
            'students' => $computed['students'],
            'stats' => $computed['stats'],
        ]);
    }

    /**
     * Ekspor Leger Nilai kelas ke berkas CSV / Excel.
     */
    public function export(Request $request, SpreadsheetService $spreadsheet): StreamedResponse
    {
        $validated = $request->validate([
            'academic_year_id' => ['nullable', 'integer', TenantExists::make('academic_years')],
            'classroom_id' => ['nullable', 'integer', TenantExists::make('classrooms')],
        ]);

        $year = isset($validated['academic_year_id'])
            ? AcademicYear::findOrFail((int) $validated['academic_year_id'])
            : (AcademicYear::where('is_active', true)->first() ?? AcademicYear::orderByDesc('name')->firstOrFail());

        $classroom = isset($validated['classroom_id'])
            ? Classroom::findOrFail((int) $validated['classroom_id'])
            : Classroom::orderBy('name')->firstOrFail();

        $subjects = Subject::where('is_active', true)->orderBy('name')->get(['id', 'code', 'name', 'kkm']);
        $computed = $this->buildLedgerData($year->id, $classroom, $subjects);

        $headers = ['Ranking', 'NISN', 'Nama Siswa', 'JK'];
        foreach ($subjects as $sub) {
            $headers[] = "{$sub->name} ({$sub->code})";
        }
        $headers[] = 'Total Nilai';
        $headers[] = 'Rata-Rata';
        $headers[] = 'Mapel Tuntas';
        $headers[] = 'Status Kenaikan';
        $headers[] = 'Catatan Wali Kelas';

        $rows = [];
        foreach ($computed['ledgerRows'] as $row) {
            $csvRow = [
                $row['rank'],
                $row['nisn'],
                $row['name'],
                $row['gender'],
            ];

            foreach ($subjects as $sub) {
                $score = $row['grades'][$sub->id]['overall_score'] ?? null;
                $csvRow[] = $score !== null ? (string) $score : '-';
            }

            $remark = $row['remark'];
            $csvRow[] = $row['total_score'];
            $csvRow[] = $row['average_score'];
            $csvRow[] = "{$row['passed_count']}/{$row['subject_count']}";
            $csvRow[] = $remark?->promotion_status ?? 'dalam_proses';
            $csvRow[] = $remark?->homeroom_notes ?? '';

            $rows[] = $csvRow;
        }

        $fileName = 'Leger_Nilai_'.Str::slug($classroom->name).'_'.Str::slug($year->name).'.csv';

        return $spreadsheet->streamCsv($fileName, $headers, $rows);
    }

    /**
     * Hitung matriks leger nilai, ranking, dan statistik satu kelas.
     *
     * @param  Collection<int, Subject>  $subjects
     * @return array{ledgerRows: list<array<string, mixed>>, students: Collection<int, StudentProfile>|array<empty, empty>, stats: array<string, int|float>}
     */
    private function buildLedgerData(int $selectedYearId, ?Classroom $selectedClassroom, Collection $subjects): array
    {
        $students = [];
        $ledgerRows = [];
        $remarksMap = [];
        $stats = [
            'total_students' => 0,
            'class_average' => 0,
            'highest_score' => 0,
            'lowest_score' => 0,
            'pass_percentage' => 0,
        ];

        if ($selectedClassroom && $selectedYearId) {
            $studentProfiles = StudentProfile::with('user')
                ->where('classroom_id', $selectedClassroom->id)
                ->orderBy('full_name')
                ->get();

            $grades = StudentGrade::where('academic_year_id', $selectedYearId)
                ->where('classroom_id', $selectedClassroom->id)
                ->get();

            $remarks = StudentReportRemark::where('academic_year_id', $selectedYearId)
                ->where('classroom_id', $selectedClassroom->id)
                ->get();

            foreach ($remarks as $rem) {
                $remarksMap[$rem->student_profile_id] = $rem;
            }

            $tempRows = [];
            foreach ($studentProfiles as $student) {
                $studentGrades = $grades->where('student_profile_id', $student->id);
                $gradeMap = [];
                $totalScore = 0;
                $subjectCount = 0;
                $passedCount = 0;

                foreach ($subjects as $sub) {
                    $grade = $studentGrades->firstWhere('subject_id', $sub->id);
                    if ($grade) {
                        $gradeMap[$sub->id] = [
                            'overall_score' => (float) $grade->overall_score,
                            'letter_grade' => $grade->letter_grade,
                            'is_passed' => (bool) $grade->is_passed,
                            'assignment_score' => (float) $grade->assignment_score,
                            'quiz_score' => (float) $grade->quiz_score,
                            'midterm_score' => (float) $grade->midterm_score,
                            'final_score' => (float) $grade->final_score,
                        ];
                        $totalScore += (float) $grade->overall_score;
                        $subjectCount++;
                        if ($grade->is_passed) {
                            $passedCount++;
                        }
                    } else {
                        $gradeMap[$sub->id] = null;
                    }
                }

                $avgScore = $subjectCount > 0 ? round($totalScore / $subjectCount, 2) : 0;
                $remark = $remarksMap[$student->id] ?? null;

                $tempRows[] = [
                    'student_id' => $student->id,
                    'hash_id' => $student->hash_id,
                    'nisn' => $student->nisn,
                    'name' => $student->full_name ?? $student->user?->name ?? 'Siswa',
                    'gender' => $student->gender ?? 'L',
                    'grades' => $gradeMap,
                    'total_score' => $totalScore,
                    'average_score' => $avgScore,
                    'subject_count' => $subjectCount,
                    'passed_count' => $passedCount,
                    'remark' => $remark,
                ];
            }

            usort($tempRows, fn ($a, $b) => $b['average_score'] <=> $a['average_score']);

            $rank = 1;
            foreach ($tempRows as &$row) {
                $row['rank'] = $rank++;
            }
            unset($row);

            $ledgerRows = $tempRows;
            $students = $studentProfiles;

            if (count($ledgerRows) > 0) {
                $averages = array_column($ledgerRows, 'average_score');
                $stats['total_students'] = count($ledgerRows);
                $stats['class_average'] = round(array_sum($averages) / count($averages), 2);
                $stats['highest_score'] = max($averages);
                $stats['lowest_score'] = min($averages);

                $allPassed = array_filter($ledgerRows, fn ($r) => $r['subject_count'] > 0 && $r['passed_count'] === $r['subject_count']);
                $stats['pass_percentage'] = round((count($allPassed) / count($ledgerRows)) * 100, 1);
            }
        }

        return [
            'ledgerRows' => $ledgerRows,
            'students' => $students,
            'stats' => $stats,
        ];
    }

    /**
     * Simpan / Perbarui Catatan Wali Kelas & Ekstrakurikuler Rapor
     */
    public function storeRemark(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'academic_year_id' => ['required', TenantExists::make('academic_years')],
            'classroom_id' => ['required', TenantExists::make('classrooms')],
            'student_profile_id' => ['required', TenantExists::make('student_profiles')],
            'attendance_sick' => ['nullable', 'integer', 'min:0'],
            'attendance_permission' => ['nullable', 'integer', 'min:0'],
            'attendance_unexcused' => ['nullable', 'integer', 'min:0'],
            'homeroom_notes' => ['nullable', 'string'],
            'extracurriculars' => ['nullable', 'array'],
            'promotion_status' => ['required', 'in:naik_kelas,tinggal_kelas,lulus,belum_lulus,dalam_proses'],
        ]);

        StudentReportRemark::updateOrCreate([
            'academic_year_id' => $validated['academic_year_id'],
            'student_profile_id' => $validated['student_profile_id'],
        ], [
            'classroom_id' => $validated['classroom_id'],
            'teacher_user_id' => $request->user()->id,
            'attendance_sick' => (int) ($validated['attendance_sick'] ?? 0),
            'attendance_permission' => (int) ($validated['attendance_permission'] ?? 0),
            'attendance_unexcused' => (int) ($validated['attendance_unexcused'] ?? 0),
            'homeroom_notes' => $validated['homeroom_notes'] ?? null,
            'extracurriculars' => $validated['extracurriculars'] ?? null,
            'promotion_status' => $validated['promotion_status'],
        ]);

        return back()->with('success', 'Catatan wali kelas dan absensi rapor berhasil disimpan.');
    }

    /**
     * Cetak e-Raport satu siswa sebagai berkas PDF.
     *
     * Nilai, predikat, dan status ketuntasan memakai perhitungan yang sama dengan
     * buku nilai (StudentGrade::calculateScore) agar rapor tidak pernah berbeda
     * dengan leger.
     */
    public function printReportCard(Request $request, string $hashId): HttpResponse
    {
        $student = StudentProfile::with(['user', 'classroom.department', 'classroom.gradeLevel'])
            ->whereHashId($hashId)
            ->firstOrFail();

        $academicYear = $request->filled('academic_year_id')
            ? AcademicYear::findOrFail((int) $request->input('academic_year_id'))
            : (AcademicYear::where('is_active', true)->firstOrFail());

        $subjects = Subject::where('is_active', true)->orderBy('name')->get(['id', 'code', 'name', 'kkm']);
        $phase = CurriculumOutcome::phaseFromGradeLevel($student->classroom?->gradeLevel?->level_numeric);

        $outcomesBySubject = CurriculumOutcome::with('learningObjectives')
            ->where('is_active', true)
            ->whereIn('subject_id', $subjects->pluck('id'))
            ->get()
            ->groupBy('subject_id');

        $grades = StudentGrade::where('academic_year_id', $academicYear->id)
            ->where('student_profile_id', $student->id)
            ->get()
            ->keyBy('subject_id');

        $rows = [];
        $totalScore = 0.0;
        $scoredCount = 0;
        $passedCount = 0;

        foreach ($subjects as $subject) {
            $grade = $grades->get($subject->id);

            if (! $grade) {
                continue;
            }

            $overall = (float) $grade->overall_score;
            $totalScore += $overall;
            $scoredCount++;

            if ($grade->is_passed) {
                $passedCount++;
            }

            $description = $this->buildCompetencyDescription(
                $subject->name,
                $overall,
                (int) $subject->kkm,
                $outcomesBySubject->get($subject->id) ?? collect(),
                $phase
            );

            $rows[] = [
                'code' => $subject->code,
                'name' => $subject->name,
                'kkm' => (int) $subject->kkm,
                'assignment' => (float) $grade->assignment_score,
                'quiz' => (float) $grade->quiz_score,
                'midterm' => (float) $grade->midterm_score,
                'final' => (float) $grade->final_score,
                'overall' => $overall,
                'letter' => $grade->letter_grade,
                'is_passed' => (bool) $grade->is_passed,
                'competency_description' => $description,
            ];
        }

        $remark = StudentReportRemark::where('academic_year_id', $academicYear->id)
            ->where('student_profile_id', $student->id)
            ->first();

        // Gabungkan data dari modul Ekstrakurikuler dengan data lama di remark.extracurriculars
        $enrolledExtracurriculars = ExtracurricularMember::with('extracurricular')
            ->where('student_profile_id', $student->id)
            ->where(function ($q) use ($academicYear): void {
                $q->where('academic_year_id', $academicYear->id)
                    ->orWhereNull('academic_year_id');
            })
            ->get()
            ->map(fn (ExtracurricularMember $m): array => [
                'name' => $m->extracurricular?->name ?? 'Ekstrakurikuler',
                'predicate' => $m->predicate,
                'notes' => $m->notes,
            ])
            ->values()
            ->all();

        $extracurriculars = $enrolledExtracurriculars !== []
            ? $enrolledExtracurriculars
            : (is_array($remark?->extracurriculars) ? $remark->extracurriculars : []);

        $schoolInfo = $this->resolveSchoolIdentity($request->user());

        $pdf = Pdf::loadView('pdf.report-card', [
            'student' => $student,
            'academicYear' => $academicYear,
            'phase' => $phase,
            'rows' => $rows,
            'average' => $scoredCount > 0 ? round($totalScore / $scoredCount, 2) : 0.0,
            'scoredCount' => $scoredCount,
            'passedCount' => $passedCount,
            'remark' => $remark,
            'extracurriculars' => $extracurriculars,
            'schoolInfo' => $schoolInfo,
            'schoolName' => $schoolInfo['name'],
            'printedAt' => now(),
        ])->setPaper('a4', 'portrait');

        $fileName = 'e-raport-'.str($student->nisn ?: $student->id)->slug().'-'.$academicYear->id.'.pdf';

        return $pdf->stream($fileName);
    }

    /**
     * Hasilkan deskripsi otomatis Capaian Pembelajaran (Kurikulum Merdeka) per mata pelajaran.
     *
     * @param  Collection<int, CurriculumOutcome>  $outcomes
     */
    private function buildCompetencyDescription(
        string $subjectName,
        float $score,
        int $kkm,
        Collection $outcomes,
        string $phase
    ): string {
        $phaseMatches = $outcomes->filter(fn (CurriculumOutcome $o): bool => strtoupper((string) $o->phase) === strtoupper($phase));
        $chosen = $phaseMatches->first() ?? $outcomes->first();

        $focusText = '';
        if ($chosen) {
            $tpDescriptions = $chosen->learningObjectives
                ->pluck('description')
                ->filter()
                ->map(fn (string $d): string => Str::limit(trim($d), 90))
                ->take(2)
                ->values()
                ->all();

            if ($tpDescriptions !== []) {
                $focusText = implode(' serta ', $tpDescriptions);
            } else {
                $focusText = Str::limit(trim((string) ($chosen->description ?: $chosen->element)), 140);
            }
        }

        if ($focusText === '') {
            $focusText = "materi esensial {$subjectName}";
        }

        return match (true) {
            $score >= 90 => "Menunjukkan penguasaan sangat baik dalam {$focusText}.",
            $score >= 80 => "Menunjukkan penguasaan baik dalam {$focusText}.",
            $score >= $kkm => "Menunjukkan penguasaan cukup dalam {$focusText}, perlu penguatan berkala.",
            default => "Perlu bimbingan dan pendampingan lebih lanjut dalam {$focusText}.",
        };
    }
}
