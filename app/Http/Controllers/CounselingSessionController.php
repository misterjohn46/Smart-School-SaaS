<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\ResolvesSchoolIdentity;
use App\Models\Classroom;
use App\Models\CounselingSession;
use App\Models\StudentInterestAssessment;
use App\Models\StudentProfile;
use App\Rules\TenantExists;
use Barryvdh\DomPDF\Facade\Pdf;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class CounselingSessionController extends Controller
{
    use ResolvesSchoolIdentity;

    public function index(Request $request): Response
    {
        $sessionType = (string) $request->input('session_type', '');
        $status = (string) $request->input('status', '');
        $search = trim((string) $request->input('search', ''));

        $sessionsQuery = CounselingSession::with(['studentProfile.classroom', 'counselor'])
            ->orderByDesc('session_date')
            ->orderByDesc('id');

        if (in_array($sessionType, ['individu', 'kelompok', 'karir', 'akademik', 'sosial'], true)) {
            $sessionsQuery->where('session_type', $sessionType);
        }
        if (in_array($status, ['scheduled', 'completed', 'follow_up', 'cancelled'], true)) {
            $sessionsQuery->where('status', $status);
        }
        if ($search !== '') {
            $sessionsQuery->where(function ($q) use ($search): void {
                $q->where('topic', 'like', "%{$search}%")
                    ->orWhere('session_number', 'like', "%{$search}%")
                    ->orWhere('participants_summary', 'like', "%{$search}%")
                    ->orWhereHas('studentProfile', fn ($sq) => $sq->where('full_name', 'like', "%{$search}%"));
            });
        }

        $sessions = $sessionsQuery->take(200)->get()->map(fn (CounselingSession $s): array => [
            'id' => $s->id,
            'hashid' => $s->hashid,
            'session_number' => $s->session_number,
            'session_type' => $s->session_type,
            'session_date' => $s->session_date->toDateString(),
            'start_time' => $s->start_time,
            'location' => $s->location,
            'student_profile_id' => $s->student_profile_id,
            'student_name' => $s->studentProfile?->full_name,
            'student_nisn' => $s->studentProfile?->nisn,
            'classroom_name' => $s->studentProfile?->classroom?->name,
            'participants_summary' => $s->participants_summary,
            'counselor_name' => $s->counselor?->name ?? 'Guru BK',
            'topic' => $s->topic,
            'summary' => $s->summary,
            'recommendations' => $s->recommendations,
            'follow_up_date' => $s->follow_up_date?->toDateString(),
            'is_confidential' => $s->is_confidential,
            'status' => $s->status,
        ])->values()->all();

        $assessmentsQuery = StudentInterestAssessment::with(['studentProfile.classroom', 'counselor'])
            ->orderByDesc('assessment_date')
            ->orderByDesc('id');

        if ($search !== '') {
            $assessmentsQuery->where(function ($q) use ($search): void {
                $q->where('assessment_tool', 'like', "%{$search}%")
                    ->orWhere('dominant_code', 'like', "%{$search}%")
                    ->orWhereHas('studentProfile', fn ($sq) => $sq->where('full_name', 'like', "%{$search}%"));
            });
        }

        $assessments = $assessmentsQuery->take(200)->get()->map(fn (StudentInterestAssessment $a): array => [
            'id' => $a->id,
            'hashid' => $a->hashid,
            'student_profile_id' => $a->student_profile_id,
            'student_name' => $a->studentProfile?->full_name ?? 'Siswa',
            'student_nisn' => $a->studentProfile?->nisn ?? '-',
            'classroom_name' => $a->studentProfile?->classroom?->name ?? '-',
            'counselor_name' => $a->counselor?->name ?? 'Guru BK',
            'assessment_date' => $a->assessment_date->toDateString(),
            'assessment_tool' => $a->assessment_tool,
            'dominant_code' => $a->dominant_code,
            'scores' => $a->scores ?? ['R' => 0, 'I' => 0, 'A' => 0, 'S' => 0, 'E' => 0, 'C' => 0],
            'interests' => $a->interests,
            'talents' => $a->talents,
            'career_recommendations' => $a->career_recommendations,
            'notes' => $a->notes,
        ])->values()->all();

        $students = StudentProfile::with('classroom')
            ->orderBy('full_name')
            ->get()
            ->map(fn (StudentProfile $s): array => [
                'id' => $s->id,
                'name' => $s->full_name ?: '-',
                'nisn' => $s->nisn ?: '-',
                'classroom_name' => $s->classroom?->name ?? '-',
            ])
            ->values()
            ->all();

        return Inertia::render('Counseling/Sessions/Index', [
            'sessions' => $sessions,
            'assessments' => $assessments,
            'students' => $students,
            'classrooms' => Classroom::orderBy('name')->get(['id', 'name']),
            'filters' => [
                'session_type' => $sessionType,
                'status' => $status,
                'search' => $search,
            ],
            'stats' => [
                'total_sessions' => CounselingSession::count(),
                'completed_sessions' => CounselingSession::where('status', 'completed')->count(),
                'follow_up_sessions' => CounselingSession::where('status', 'follow_up')->count(),
                'career_sessions' => CounselingSession::where('session_type', 'karir')->count(),
                'total_assessments' => StudentInterestAssessment::count(),
            ],
            'flashStatus' => session('status'),
        ]);
    }

    public function storeSession(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'student_profile_id' => ['nullable', TenantExists::make('student_profiles')],
            'session_type' => ['required', 'in:individu,kelompok,karir,akademik,sosial'],
            'session_date' => ['required', 'date'],
            'start_time' => ['nullable', 'string', 'max:10'],
            'location' => ['nullable', 'string', 'max:120'],
            'participants_summary' => ['nullable', 'string', 'max:255'],
            'topic' => ['required', 'string', 'max:200'],
            'summary' => ['required', 'string', 'max:5000'],
            'recommendations' => ['nullable', 'string', 'max:3000'],
            'follow_up_date' => ['nullable', 'date'],
            'is_confidential' => ['nullable', 'boolean'],
            'status' => ['required', 'in:scheduled,completed,follow_up,cancelled'],
        ]);

        $number = 'BK-'.Carbon::parse($validated['session_date'])->format('Ymd').'-'.strtoupper(Str::random(4));

        CounselingSession::create([
            'student_profile_id' => $validated['student_profile_id'] ?? null,
            'counselor_user_id' => $request->user()?->id,
            'session_number' => $number,
            'session_type' => $validated['session_type'],
            'session_date' => $validated['session_date'],
            'start_time' => $validated['start_time'] ?? null,
            'location' => $validated['location'] ?? null,
            'participants_summary' => $validated['participants_summary'] ?? null,
            'topic' => $validated['topic'],
            'summary' => $validated['summary'],
            'recommendations' => $validated['recommendations'] ?? null,
            'follow_up_date' => $validated['follow_up_date'] ?? null,
            'is_confidential' => $request->boolean('is_confidential', true),
            'status' => $validated['status'],
        ]);

        return back()->with('status', 'Catatan sesi bimbingan konseling berhasil disimpan.');
    }

    public function updateSession(Request $request, string|int $id): RedirectResponse
    {
        $session = $this->resolveSession($id);

        $validated = $request->validate([
            'student_profile_id' => ['nullable', TenantExists::make('student_profiles')],
            'session_type' => ['required', 'in:individu,kelompok,karir,akademik,sosial'],
            'session_date' => ['required', 'date'],
            'start_time' => ['nullable', 'string', 'max:10'],
            'location' => ['nullable', 'string', 'max:120'],
            'participants_summary' => ['nullable', 'string', 'max:255'],
            'topic' => ['required', 'string', 'max:200'],
            'summary' => ['required', 'string', 'max:5000'],
            'recommendations' => ['nullable', 'string', 'max:3000'],
            'follow_up_date' => ['nullable', 'date'],
            'is_confidential' => ['nullable', 'boolean'],
            'status' => ['required', 'in:scheduled,completed,follow_up,cancelled'],
        ]);

        $session->update([
            'student_profile_id' => $validated['student_profile_id'] ?? null,
            'session_type' => $validated['session_type'],
            'session_date' => $validated['session_date'],
            'start_time' => $validated['start_time'] ?? null,
            'location' => $validated['location'] ?? null,
            'participants_summary' => $validated['participants_summary'] ?? null,
            'topic' => $validated['topic'],
            'summary' => $validated['summary'],
            'recommendations' => $validated['recommendations'] ?? null,
            'follow_up_date' => $validated['follow_up_date'] ?? null,
            'is_confidential' => $request->boolean('is_confidential', true),
            'status' => $validated['status'],
        ]);

        return back()->with('status', 'Catatan sesi bimbingan konseling berhasil diperbarui.');
    }

    public function destroySession(string|int $id): RedirectResponse
    {
        $this->resolveSession($id)->delete();

        return back()->with('status', 'Catatan sesi konseling berhasil dihapus.');
    }

    public function exportSessionPdf(Request $request, string|int $id): HttpResponse
    {
        $session = $this->resolveSession($id)->load(['studentProfile.classroom', 'counselor']);
        $schoolInfo = $this->resolveSchoolIdentity($request->user());

        $pdf = Pdf::loadView('pdf.counseling-session', [
            'session' => $session,
            'schoolInfo' => $schoolInfo,
            'printedAt' => Carbon::now()->translatedFormat('d F Y, H:i'),
        ])->setPaper('a4', 'portrait');

        $filename = 'Catatan_BK_'.Str::slug($session->session_number).'.pdf';

        return $request->boolean('preview') ? $pdf->stream($filename) : $pdf->download($filename);
    }

    public function storeAssessment(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'student_profile_id' => ['required', TenantExists::make('student_profiles')],
            'assessment_date' => ['required', 'date'],
            'assessment_tool' => ['required', 'string', 'max:100'],
            'dominant_code' => ['nullable', 'string', 'max:30'],
            'scores' => ['nullable', 'array'],
            'scores.R' => ['nullable', 'integer', 'min:0', 'max:100'],
            'scores.I' => ['nullable', 'integer', 'min:0', 'max:100'],
            'scores.A' => ['nullable', 'integer', 'min:0', 'max:100'],
            'scores.S' => ['nullable', 'integer', 'min:0', 'max:100'],
            'scores.E' => ['nullable', 'integer', 'min:0', 'max:100'],
            'scores.C' => ['nullable', 'integer', 'min:0', 'max:100'],
            'interests' => ['nullable', 'string', 'max:2000'],
            'talents' => ['nullable', 'string', 'max:2000'],
            'career_recommendations' => ['nullable', 'string', 'max:2000'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ]);

        $scores = $this->normalizeRiasecScores($validated['scores'] ?? []);
        $dominant = trim((string) ($validated['dominant_code'] ?? ''));
        if ($dominant === '') {
            $dominant = $this->computeDominantCode($scores);
        }

        StudentInterestAssessment::create([
            'student_profile_id' => (int) $validated['student_profile_id'],
            'counselor_user_id' => $request->user()?->id,
            'assessment_date' => $validated['assessment_date'],
            'assessment_tool' => $validated['assessment_tool'],
            'dominant_code' => $dominant !== '' ? strtoupper($dominant) : null,
            'scores' => $scores,
            'interests' => $validated['interests'] ?? null,
            'talents' => $validated['talents'] ?? null,
            'career_recommendations' => $validated['career_recommendations'] ?? null,
            'notes' => $validated['notes'] ?? null,
        ]);

        return back()->with('status', 'Hasil asesmen minat & bakat siswa berhasil disimpan.');
    }

    public function updateAssessment(Request $request, string|int $id): RedirectResponse
    {
        $assessment = $this->resolveAssessment($id);

        $validated = $request->validate([
            'student_profile_id' => ['required', TenantExists::make('student_profiles')],
            'assessment_date' => ['required', 'date'],
            'assessment_tool' => ['required', 'string', 'max:100'],
            'dominant_code' => ['nullable', 'string', 'max:30'],
            'scores' => ['nullable', 'array'],
            'scores.R' => ['nullable', 'integer', 'min:0', 'max:100'],
            'scores.I' => ['nullable', 'integer', 'min:0', 'max:100'],
            'scores.A' => ['nullable', 'integer', 'min:0', 'max:100'],
            'scores.S' => ['nullable', 'integer', 'min:0', 'max:100'],
            'scores.E' => ['nullable', 'integer', 'min:0', 'max:100'],
            'scores.C' => ['nullable', 'integer', 'min:0', 'max:100'],
            'interests' => ['nullable', 'string', 'max:2000'],
            'talents' => ['nullable', 'string', 'max:2000'],
            'career_recommendations' => ['nullable', 'string', 'max:2000'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ]);

        $scores = $this->normalizeRiasecScores($validated['scores'] ?? []);
        $dominant = trim((string) ($validated['dominant_code'] ?? ''));
        if ($dominant === '') {
            $dominant = $this->computeDominantCode($scores);
        }

        $assessment->update([
            'student_profile_id' => (int) $validated['student_profile_id'],
            'assessment_date' => $validated['assessment_date'],
            'assessment_tool' => $validated['assessment_tool'],
            'dominant_code' => $dominant !== '' ? strtoupper($dominant) : null,
            'scores' => $scores,
            'interests' => $validated['interests'] ?? null,
            'talents' => $validated['talents'] ?? null,
            'career_recommendations' => $validated['career_recommendations'] ?? null,
            'notes' => $validated['notes'] ?? null,
        ]);

        return back()->with('status', 'Hasil asesmen minat & bakat siswa berhasil diperbarui.');
    }

    public function destroyAssessment(string|int $id): RedirectResponse
    {
        $this->resolveAssessment($id)->delete();

        return back()->with('status', 'Data asesmen minat & bakat berhasil dihapus.');
    }

    public function exportAssessmentPdf(Request $request, string|int $id): HttpResponse
    {
        $assessment = $this->resolveAssessment($id)->load(['studentProfile.classroom', 'counselor']);
        $schoolInfo = $this->resolveSchoolIdentity($request->user());

        $pdf = Pdf::loadView('pdf.counseling-assessment', [
            'assessment' => $assessment,
            'schoolInfo' => $schoolInfo,
            'printedAt' => Carbon::now()->translatedFormat('d F Y, H:i'),
        ])->setPaper('a4', 'portrait');

        $studentSlug = Str::slug((string) ($assessment->studentProfile?->full_name ?? 'siswa'));
        $filename = 'Asesmen_Minat_Bakat_'.$studentSlug.'.pdf';

        return $request->boolean('preview') ? $pdf->stream($filename) : $pdf->download($filename);
    }

    /**
     * @param  array<string, mixed>  $raw
     * @return array<string, int>
     */
    private function normalizeRiasecScores(array $raw): array
    {
        $result = [];
        foreach (['R', 'I', 'A', 'S', 'E', 'C'] as $code) {
            $result[$code] = max(0, min(100, (int) ($raw[$code] ?? 0)));
        }

        return $result;
    }

    /**
     * @param  array<string, int>  $scores
     */
    private function computeDominantCode(array $scores): string
    {
        if (array_sum($scores) === 0) {
            return '';
        }
        arsort($scores);

        return implode('-', array_slice(array_keys($scores), 0, 3));
    }

    private function resolveSession(string|int $id): CounselingSession
    {
        if (is_numeric($id)) {
            return CounselingSession::findOrFail((int) $id);
        }

        return CounselingSession::findByHashId((string) $id) ?? CounselingSession::findOrFail($id);
    }

    private function resolveAssessment(string|int $id): StudentInterestAssessment
    {
        if (is_numeric($id)) {
            return StudentInterestAssessment::findOrFail((int) $id);
        }

        return StudentInterestAssessment::findByHashId((string) $id) ?? StudentInterestAssessment::findOrFail($id);
    }
}
