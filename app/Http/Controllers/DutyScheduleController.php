<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\ResolvesSchoolIdentity;
use App\Models\Classroom;
use App\Models\DutySchedule;
use App\Models\LessonSchedule;
use App\Models\Subject;
use App\Models\SubstituteAssignment;
use App\Models\User;
use App\Services\StarsenderService;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Inertia\Inertia;
use Inertia\Response;

class DutyScheduleController extends Controller
{
    use ResolvesSchoolIdentity;

    public function index(): Response
    {
        $todayKey = $this->indonesianDayKey((int) now()->dayOfWeekIso);
        $tenantId = $this->currentTenantId();

        $duties = $this->scopedDuties()
            ->with('teacher:id,name')
            ->orderBy('day_of_week')
            ->orderBy('shift_label')
            ->get();

        $substitutes = $this->scopedSubstitutes()
            ->with([
                'absentTeacher:id,name',
                'substituteTeacher:id,name',
                'classroom:id,name',
                'subject:id,name',
            ])
            ->latest('date')
            ->latest('id')
            ->limit(60)
            ->get();

        $teachersQuery = User::query()
            ->whereHas('roles', fn ($q) => $q->whereIn('name', ['guru', 'kepala_sekolah', 'guru_bk']))
            ->orderBy('name');
        if ($tenantId) {
            $teachersQuery->where('tenant_id', $tenantId);
        }
        $teachers = $teachersQuery->get(['id', 'name', 'phone_number']);

        $classroomsQuery = Classroom::query()->orderBy('name');
        if ($tenantId) {
            $classroomsQuery->where('tenant_id', $tenantId);
        }
        $classrooms = $classroomsQuery->get(['id', 'name']);

        $subjectsQuery = Subject::query()->orderBy('name');
        if ($tenantId) {
            $subjectsQuery->where('tenant_id', $tenantId);
        }
        $subjects = $subjectsQuery->get(['id', 'name']);

        $schedulesQuery = LessonSchedule::query()
            ->with(['teacher:id,name', 'classroom:id,name', 'subject:id,name'])
            ->where('is_active', true)
            ->orderBy('day_of_week')
            ->orderBy('start_time')
            ->limit(150);
        if ($tenantId) {
            $schedulesQuery->where('tenant_id', $tenantId);
        }
        $lessonSchedules = $schedulesQuery->get()->map(fn (LessonSchedule $s): array => [
            'id' => $s->id,
            'day_of_week' => $s->day_of_week,
            'time_slot' => substr((string) $s->start_time, 0, 5).' - '.substr((string) $s->end_time, 0, 5),
            'teacher_user_id' => $s->teacher_user_id,
            'teacher_name' => (string) ($s->teacher->name ?? '-'),
            'classroom_id' => $s->classroom_id,
            'classroom_name' => (string) ($s->classroom->name ?? '-'),
            'subject_id' => $s->subject_id,
            'subject_name' => (string) ($s->subject->name ?? '-'),
        ])->values();

        $stats = [
            'duty_today' => $this->scopedDuties()->where('day_of_week', $todayKey)->where('is_active', true)->count(),
            'total_duties' => $this->scopedDuties()->where('is_active', true)->count(),
            'pending_substitutes' => $this->scopedSubstitutes()->where('status', 'assigned')->count(),
            'completed_substitutes' => $this->scopedSubstitutes()->where('status', 'completed')->count(),
        ];

        return Inertia::render('Academic/Duty/Index', [
            'duties' => $duties,
            'substitutes' => $substitutes,
            'teachers' => $teachers,
            'classrooms' => $classrooms,
            'subjects' => $subjects,
            'lessonSchedules' => $lessonSchedules,
            'stats' => $stats,
            'todayKey' => $todayKey,
            'flashStatus' => session('status'),
        ]);
    }

    public function storeDuty(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'teacher_user_id' => ['required', 'integer'],
            'day_of_week' => ['required', 'in:senin,selasa,rabu,kamis,jumat,sabtu'],
            'shift_label' => ['required', 'string', 'max:40'],
            'location' => ['nullable', 'string', 'max:255'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $tenantId = $this->currentTenantId();
        $teacherQuery = User::query()->where('id', (int) $validated['teacher_user_id']);
        if ($tenantId) {
            $teacherQuery->where('tenant_id', $tenantId);
        }
        $teacher = $teacherQuery->first();

        if (! $teacher) {
            return back()->withErrors(['teacher_user_id' => 'Guru tidak ditemukan di sekolah ini.']);
        }

        DutySchedule::create([
            'tenant_id' => $tenantId ?? $teacher->tenant_id,
            'teacher_user_id' => $teacher->id,
            'day_of_week' => $validated['day_of_week'],
            'shift_label' => $validated['shift_label'],
            'location' => $validated['location'] ?? null,
            'notes' => $validated['notes'] ?? null,
            'is_active' => true,
        ]);

        return back()->with('status', "Jadwal piket {$teacher->name} berhasil ditambahkan.");
    }

    public function destroyDuty(int $id): RedirectResponse
    {
        $duty = $this->scopedDuties()->where('id', $id)->firstOrFail();
        $duty->delete();

        return back()->with('status', 'Jadwal piket berhasil dihapus.');
    }

    public function storeSubstitute(Request $request, StarsenderService $starsender): RedirectResponse
    {
        $validated = $request->validate([
            'lesson_schedule_id' => ['nullable', 'integer'],
            'date' => ['required', 'date'],
            'absent_teacher_user_id' => ['required', 'integer'],
            'substitute_teacher_user_id' => ['required', 'integer', 'different:absent_teacher_user_id'],
            'classroom_id' => ['nullable', 'integer'],
            'subject_id' => ['nullable', 'integer'],
            'time_slot' => ['nullable', 'string', 'max:60'],
            'reason' => ['nullable', 'string', 'max:255'],
            'notify_wa' => ['nullable', 'boolean'],
        ]);

        $tenantId = $this->currentTenantId();

        $absentTeacher = User::query()->where('id', (int) $validated['absent_teacher_user_id'])
            ->when($tenantId, fn (Builder $q) => $q->where('tenant_id', $tenantId))->first();
        $subTeacher = User::query()->where('id', (int) $validated['substitute_teacher_user_id'])
            ->when($tenantId, fn (Builder $q) => $q->where('tenant_id', $tenantId))->first();

        if (! $absentTeacher || ! $subTeacher) {
            return back()->withErrors(['substitute_teacher_user_id' => 'Guru berhalangan atau pengganti tidak ditemukan.']);
        }

        $lessonId = null;
        $classroomId = ! empty($validated['classroom_id']) ? (int) $validated['classroom_id'] : null;
        $subjectId = ! empty($validated['subject_id']) ? (int) $validated['subject_id'] : null;
        $timeSlot = trim((string) ($validated['time_slot'] ?? ''));

        if (! empty($validated['lesson_schedule_id'])) {
            $schedule = LessonSchedule::query()
                ->where('id', (int) $validated['lesson_schedule_id'])
                ->when($tenantId, fn (Builder $q) => $q->where('tenant_id', $tenantId))
                ->first();

            if (! $schedule) {
                return back()->withErrors(['lesson_schedule_id' => 'Jadwal pelajaran tidak ditemukan.']);
            }

            $duplicate = $this->scopedSubstitutes()
                ->where('lesson_schedule_id', $schedule->id)
                ->whereDate('date', (string) $validated['date'])
                ->whereIn('status', ['assigned', 'confirmed'])
                ->exists();

            if ($duplicate) {
                return back()->withErrors(['lesson_schedule_id' => 'Jadwal ini sudah memiliki guru pengganti pada tanggal tersebut.']);
            }

            $lessonId = $schedule->id;
            $classroomId = $classroomId ?? $schedule->classroom_id;
            $subjectId = $subjectId ?? $schedule->subject_id;
            if ($timeSlot === '') {
                $timeSlot = substr((string) $schedule->start_time, 0, 5).' - '.substr((string) $schedule->end_time, 0, 5);
            }
        }

        $assignment = SubstituteAssignment::create([
            'tenant_id' => $tenantId ?? $subTeacher->tenant_id,
            'lesson_schedule_id' => $lessonId,
            'date' => $validated['date'],
            'absent_teacher_user_id' => $absentTeacher->id,
            'substitute_teacher_user_id' => $subTeacher->id,
            'classroom_id' => $classroomId,
            'subject_id' => $subjectId,
            'time_slot' => $timeSlot !== '' ? $timeSlot : null,
            'reason' => $validated['reason'] ?? null,
            'status' => 'assigned',
            'created_by_user_id' => auth()->id(),
        ]);

        if (! empty($validated['notify_wa']) && ! empty($subTeacher->phone_number)) {
            $school = $this->resolveSchoolIdentity();
            $msg = "Assalamu'alaikum {$subTeacher->name},\n"
                ."Anda ditugaskan sebagai GURU PENGGANTI di {$school['name']}.\n"
                ."Tanggal: {$validated['date']}\n"
                .'Jam: '.($assignment->time_slot ?: '-')."\n"
                ."Menggantikan: {$absentTeacher->name}\n"
                .'Keterangan: '.($assignment->reason ?: '-')."\n"
                .'Mohon konfirmasi melalui aplikasi.';

            $wa = $starsender->sendText((string) $subTeacher->phone_number, $msg, $tenantId);
            if ($wa['success']) {
                $assignment->update(['wa_notified_at' => now()]);
            }
        }

        return back()->with('status', "Penugasan guru pengganti {$subTeacher->name} berhasil disimpan.");
    }

    public function updateSubstituteStatus(Request $request, int $id): RedirectResponse
    {
        $assignment = $this->scopedSubstitutes()->where('id', $id)->firstOrFail();

        $validated = $request->validate([
            'status' => ['required', 'in:confirmed,completed,cancelled'],
        ]);

        $assignment->update(['status' => $validated['status']]);

        return back()->with('status', 'Status penugasan guru pengganti diperbarui.');
    }

    public function destroySubstitute(int $id): RedirectResponse
    {
        $assignment = $this->scopedSubstitutes()->where('id', $id)->firstOrFail();
        $assignment->delete();

        return back()->with('status', 'Penugasan guru pengganti dihapus.');
    }

    public function exportPdf(): HttpResponse
    {
        $duties = $this->scopedDuties()->with('teacher:id,name')->where('is_active', true)->orderBy('day_of_week')->get();
        $substitutes = $this->scopedSubstitutes()
            ->with(['absentTeacher:id,name', 'substituteTeacher:id,name', 'classroom:id,name', 'subject:id,name'])
            ->latest('date')
            ->limit(40)
            ->get();
        $school = $this->resolveSchoolIdentity();

        $pdf = Pdf::loadView('pdf.duty-schedules', [
            'duties' => $duties,
            'substitutes' => $substitutes,
            'school' => $school,
            'printedAt' => now()->format('d M Y, H:i'),
        ])->setPaper('a4', 'landscape');

        return $pdf->stream('jadwal-piket-dan-pengganti.pdf');
    }

    private function indonesianDayKey(int $isoDay): string
    {
        return match ($isoDay) {
            1 => 'senin',
            2 => 'selasa',
            3 => 'rabu',
            4 => 'kamis',
            5 => 'jumat',
            6 => 'sabtu',
            default => 'senin',
        };
    }

    private function currentTenantId(): ?string
    {
        if (function_exists('tenant') && tenant()) {
            return (string) tenant('id');
        }

        $userTenant = auth()->user()?->tenant_id;

        return $userTenant ? (string) $userTenant : null;
    }

    /**
     * @return Builder<DutySchedule>
     */
    private function scopedDuties(): Builder
    {
        $query = DutySchedule::query();
        $tenantId = $this->currentTenantId();
        if ($tenantId) {
            $query->where('tenant_id', $tenantId);
        }

        return $query;
    }

    /**
     * @return Builder<SubstituteAssignment>
     */
    private function scopedSubstitutes(): Builder
    {
        $query = SubstituteAssignment::query();
        $tenantId = $this->currentTenantId();
        if ($tenantId) {
            $query->where('tenant_id', $tenantId);
        }

        return $query;
    }
}
