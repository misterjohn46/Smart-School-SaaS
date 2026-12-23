<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\ResolvesSchoolIdentity;
use App\Models\CbtExam;
use App\Models\ExamProctorSchedule;
use App\Models\User;
use App\Services\StarsenderService;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Inertia\Inertia;
use Inertia\Response;

class ExamProctorController extends Controller
{
    use ResolvesSchoolIdentity;

    public function index(Request $request): Response
    {
        $date = trim((string) $request->query('date', ''));
        $search = trim((string) $request->query('search', ''));
        $tenantId = $this->currentTenantId();

        $query = $this->scopedSchedules()
            ->with([
                'proctorOne:id,name',
                'proctorTwo:id,name',
                'cbtExam:id,title,start_time,end_time',
            ])
            ->orderBy('exam_date')
            ->orderBy('start_time')
            ->orderBy('room_name');

        if ($date !== '') {
            $query->whereDate('exam_date', $date);
        }

        if ($search !== '') {
            $query->where(function (Builder $q) use ($search) {
                $q->where('exam_name', 'like', "%{$search}%")
                    ->orWhere('room_name', 'like', "%{$search}%")
                    ->orWhere('session_label', 'like', "%{$search}%")
                    ->orWhereHas('proctorOne', fn (Builder $u) => $u->where('name', 'like', "%{$search}%"))
                    ->orWhereHas('proctorTwo', fn (Builder $u) => $u->where('name', 'like', "%{$search}%"));
            });
        }

        $schedules = $query->paginate(20)->withQueryString();

        $teachersQuery = User::query()
            ->whereHas('roles', fn ($q) => $q->whereIn('name', ['guru', 'kepala_sekolah', 'guru_bk', 'staff']))
            ->orderBy('name');
        if ($tenantId) {
            $teachersQuery->where('tenant_id', $tenantId);
        }
        $teachers = $teachersQuery->get(['id', 'name', 'phone_number']);

        $examsQuery = CbtExam::query()->orderByDesc('id')->limit(60);
        if ($tenantId) {
            $examsQuery->where('tenant_id', $tenantId);
        }
        $cbtExams = $examsQuery->get(['id', 'title', 'start_time', 'end_time'])->map(fn (CbtExam $e): array => [
            'id' => $e->id,
            'obfuscated_id' => $e->getRouteKey(),
            'title' => (string) $e->getAttribute('title'),
            'exam_date' => $e->getAttribute('start_time') ? $e->getAttribute('start_time')->format('Y-m-d') : '',
            'start_time' => $e->getAttribute('start_time') ? $e->getAttribute('start_time')->format('H:i') : '07:30',
            'end_time' => $e->getAttribute('end_time') ? $e->getAttribute('end_time')->format('H:i') : '09:00',
        ])->values();

        $base = $this->scopedSchedules();
        $stats = [
            'total' => (clone $base)->count(),
            'today' => (clone $base)->whereDate('exam_date', now()->toDateString())->count(),
            'present_count' => (clone $base)->where('proctor_one_present', true)->count(),
            'completed' => (clone $base)->where('status', 'completed')->count(),
        ];

        return Inertia::render('Academic/Cbt/Proctors', [
            'schedules' => $schedules,
            'teachers' => $teachers,
            'cbtExams' => $cbtExams,
            'stats' => $stats,
            'filters' => [
                'date' => $date,
                'search' => $search,
            ],
            'flashStatus' => session('status'),
        ]);
    }

    public function store(Request $request, StarsenderService $starsender): RedirectResponse
    {
        $validated = $request->validate([
            'cbt_exam_id' => ['nullable', 'integer'],
            'exam_name' => ['required', 'string', 'max:255'],
            'room_name' => ['required', 'string', 'max:100'],
            'session_label' => ['required', 'string', 'max:40'],
            'exam_date' => ['required', 'date'],
            'start_time' => ['required', 'string', 'regex:/^\d{2}:\d{2}$/'],
            'end_time' => ['required', 'string', 'regex:/^\d{2}:\d{2}$/', 'after:start_time'],
            'proctor_one_user_id' => ['required', 'integer'],
            'proctor_two_user_id' => ['nullable', 'integer', 'different:proctor_one_user_id'],
            'notes' => ['nullable', 'string', 'max:1000'],
            'notify_wa' => ['nullable', 'boolean'],
        ]);

        $tenantId = $this->currentTenantId();

        $proctorOne = User::query()->where('id', (int) $validated['proctor_one_user_id'])
            ->when($tenantId, fn (Builder $q) => $q->where('tenant_id', $tenantId))->first();
        if (! $proctorOne) {
            return back()->withErrors(['proctor_one_user_id' => 'Pengawas 1 tidak ditemukan di sekolah ini.']);
        }

        $proctorTwo = null;
        if (! empty($validated['proctor_two_user_id'])) {
            $proctorTwo = User::query()->where('id', (int) $validated['proctor_two_user_id'])
                ->when($tenantId, fn (Builder $q) => $q->where('tenant_id', $tenantId))->first();
            if (! $proctorTwo) {
                return back()->withErrors(['proctor_two_user_id' => 'Pengawas 2 tidak ditemukan di sekolah ini.']);
            }
        }

        $cbtExamId = null;
        if (! empty($validated['cbt_exam_id'])) {
            $exam = CbtExam::query()->where('id', (int) $validated['cbt_exam_id'])
                ->when($tenantId, fn (Builder $q) => $q->where('tenant_id', $tenantId))->first();
            if (! $exam) {
                return back()->withErrors(['cbt_exam_id' => 'Ujian CBT tidak ditemukan di sekolah ini.']);
            }
            $cbtExamId = $exam->id;
        }

        // Cek bentrok ruang pada tanggal & jam yang sama
        $roomConflict = $this->scopedSchedules()
            ->whereDate('exam_date', (string) $validated['exam_date'])
            ->where('room_name', (string) $validated['room_name'])
            ->where('status', '!=', 'cancelled')
            ->where('start_time', '<', (string) $validated['end_time'])
            ->where('end_time', '>', (string) $validated['start_time'])
            ->exists();

        if ($roomConflict) {
            return back()->withErrors(['room_name' => "Ruang \"{$validated['room_name']}\" sudah terjadwal ujian lain pada tanggal & jam tersebut."]);
        }

        // Cek bentrok jadwal pengawas 1 & 2
        if ($this->hasTeacherConflict((int) $proctorOne->id, (string) $validated['exam_date'], (string) $validated['start_time'], (string) $validated['end_time'])) {
            return back()->withErrors(['proctor_one_user_id' => "{$proctorOne->name} sudah mengawasi ruang lain pada tanggal & jam tersebut."]);
        }

        if ($proctorTwo && $this->hasTeacherConflict((int) $proctorTwo->id, (string) $validated['exam_date'], (string) $validated['start_time'], (string) $validated['end_time'])) {
            return back()->withErrors(['proctor_two_user_id' => "{$proctorTwo->name} sudah mengawasi ruang lain pada tanggal & jam tersebut."]);
        }

        $schedule = ExamProctorSchedule::create([
            'tenant_id' => $tenantId ?? $proctorOne->tenant_id,
            'cbt_exam_id' => $cbtExamId,
            'exam_name' => $validated['exam_name'],
            'room_name' => $validated['room_name'],
            'session_label' => $validated['session_label'],
            'exam_date' => $validated['exam_date'],
            'start_time' => $validated['start_time'],
            'end_time' => $validated['end_time'],
            'proctor_one_user_id' => $proctorOne->id,
            'proctor_two_user_id' => $proctorTwo?->id,
            'status' => 'scheduled',
            'notes' => $validated['notes'] ?? null,
            'created_by_user_id' => auth()->id(),
        ]);

        if (! empty($validated['notify_wa'])) {
            $school = $this->resolveSchoolIdentity();
            $sentAny = false;
            foreach (array_filter([$proctorOne, $proctorTwo]) as $target) {
                if (empty($target->phone_number)) {
                    continue;
                }
                $msg = "Assalamu'alaikum {$target->name},\n"
                    ."Jadwal PENGAWAS UJIAN di {$school['name']}:\n"
                    ."Ujian: {$schedule->exam_name}\n"
                    ."Ruang: {$schedule->room_name} ({$schedule->session_label})\n"
                    ."Tanggal: {$validated['exam_date']}\n"
                    ."Jam: {$schedule->start_time} - {$schedule->end_time}\n"
                    .'Mohon hadir 15 menit sebelumnya.';
                $res = $starsender->sendText((string) $target->phone_number, $msg, $tenantId);
                if ($res['success']) {
                    $sentAny = true;
                }
            }
            if ($sentAny) {
                $schedule->update(['wa_notified_at' => now()]);
            }
        }

        return back()->with('status', "Jadwal pengawas ruang \"{$schedule->room_name}\" berhasil disimpan.");
    }

    public function replaceProctor(Request $request, int $id): RedirectResponse
    {
        $schedule = $this->scopedSchedules()->where('id', $id)->firstOrFail();

        $validated = $request->validate([
            'slot' => ['required', 'in:1,2'],
            'new_proctor_user_id' => ['required', 'integer'],
        ]);

        $tenantId = $this->currentTenantId();
        $newProctor = User::query()->where('id', (int) $validated['new_proctor_user_id'])
            ->when($tenantId, fn (Builder $q) => $q->where('tenant_id', $tenantId))->first();

        if (! $newProctor) {
            return back()->withErrors(['new_proctor_user_id' => 'Guru pengganti tidak ditemukan.']);
        }

        $otherSlotId = $validated['slot'] === '1' ? $schedule->proctor_two_user_id : $schedule->proctor_one_user_id;
        if ($otherSlotId && (int) $otherSlotId === (int) $newProctor->id) {
            return back()->withErrors(['new_proctor_user_id' => 'Pengawas 1 dan Pengawas 2 tidak boleh orang yang sama.']);
        }

        if ($this->hasTeacherConflict((int) $newProctor->id, $schedule->exam_date->format('Y-m-d'), $schedule->start_time, $schedule->end_time, $schedule->id)) {
            return back()->withErrors(['new_proctor_user_id' => "{$newProctor->name} sudah mengawasi ruang lain pada jam tersebut."]);
        }

        if ($validated['slot'] === '1') {
            $schedule->update(['proctor_one_user_id' => $newProctor->id, 'proctor_one_present' => false]);
        } else {
            $schedule->update(['proctor_two_user_id' => $newProctor->id, 'proctor_two_present' => false]);
        }

        return back()->with('status', "Pengawas ruang {$schedule->room_name} berhasil diganti ke {$newProctor->name}.");
    }

    public function toggleAttendance(Request $request, int $id): RedirectResponse
    {
        $schedule = $this->scopedSchedules()->where('id', $id)->firstOrFail();

        $validated = $request->validate([
            'slot' => ['required', 'in:1,2'],
            'present' => ['required', 'boolean'],
        ]);

        if ($validated['slot'] === '1') {
            $schedule->update(['proctor_one_present' => (bool) $validated['present']]);
        } elseif ($schedule->proctor_two_user_id) {
            $schedule->update(['proctor_two_present' => (bool) $validated['present']]);
        }

        return back()->with('status', 'Kehadiran pengawas diperbarui.');
    }

    public function updateStatus(Request $request, int $id): RedirectResponse
    {
        $schedule = $this->scopedSchedules()->where('id', $id)->firstOrFail();

        $validated = $request->validate([
            'status' => ['required', 'in:scheduled,active,completed,cancelled'],
        ]);

        $schedule->update(['status' => $validated['status']]);

        return back()->with('status', 'Status jadwal pengawas diperbarui.');
    }

    public function destroy(int $id): RedirectResponse
    {
        $schedule = $this->scopedSchedules()->where('id', $id)->firstOrFail();
        $schedule->delete();

        return back()->with('status', 'Jadwal pengawas berhasil dihapus.');
    }

    public function exportPdf(): HttpResponse
    {
        $schedules = $this->scopedSchedules()
            ->with(['proctorOne:id,name', 'proctorTwo:id,name'])
            ->orderBy('exam_date')
            ->orderBy('start_time')
            ->orderBy('room_name')
            ->get();

        $school = $this->resolveSchoolIdentity();

        $pdf = Pdf::loadView('pdf.exam-proctors', [
            'schedules' => $schedules,
            'school' => $school,
            'printedAt' => now()->format('d M Y, H:i'),
        ])->setPaper('a4', 'landscape');

        return $pdf->stream('jadwal-pengawas-ujian.pdf');
    }

    private function hasTeacherConflict(int $userId, string $date, string $start, string $end, ?int $excludeId = null): bool
    {
        return $this->scopedSchedules()
            ->when($excludeId !== null, fn (Builder $q) => $q->where('id', '!=', $excludeId))
            ->whereDate('exam_date', $date)
            ->where('status', '!=', 'cancelled')
            ->where('start_time', '<', $end)
            ->where('end_time', '>', $start)
            ->where(function (Builder $q) use ($userId) {
                $q->where('proctor_one_user_id', $userId)
                    ->orWhere('proctor_two_user_id', $userId);
            })
            ->exists();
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
     * @return Builder<ExamProctorSchedule>
     */
    private function scopedSchedules(): Builder
    {
        $query = ExamProctorSchedule::query();
        $tenantId = $this->currentTenantId();
        if ($tenantId) {
            $query->where('tenant_id', $tenantId);
        }

        return $query;
    }
}
