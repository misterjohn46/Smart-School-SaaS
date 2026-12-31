<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\Attendance;
use App\Models\SchoolWebsite;
use App\Models\TeacherProfile;
use App\Models\TeachingJournal;
use App\Models\Tenant;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class TeachingPayrollController extends Controller
{
    public function index(Request $request): Response
    {
        $month = $this->month($request);
        $period = $this->period($request, $month)->first();
        $review = $period
            ? json_decode($period->snapshot, true, flags: JSON_THROW_ON_ERROR)
            : $this->review($request, $month);

        return Inertia::render('Finance/TeachingPayroll', [
            'month' => $month->format('Y-m'),
            'monthLabel' => $month->translatedFormat('F Y'),
            'teachers' => $this->teachers($request)
                ->orderBy('full_name')
                ->get(['id', 'full_name', 'teaching_rate_per_jp', 'attendance_rate_per_day']),
            'settings' => $this->settings($request),
            'review' => $review,
            'fingerprint' => $this->fingerprint($review),
            'locked' => $period !== null,
            'paidAt' => $period?->paid_at,
            'paidAtFormatted' => $period?->paid_at ? Carbon::parse((string) $period->paid_at)->format('d M Y H:i').' WIB' : null,
            'schoolInfo' => $this->resolveSchoolInfo(),
            'flashStatus' => $request->session()->get('status'),
        ]);
    }

    public function exportPdf(Request $request): HttpResponse
    {
        $month = $this->month($request);
        $period = $this->period($request, $month)->first();
        $review = $period
            ? json_decode($period->snapshot, true, flags: JSON_THROW_ON_ERROR)
            : $this->review($request, $month);

        $teacherTotals = $this->summarizeByTeacher($review);
        $schoolInfo = $this->resolveSchoolInfo();
        $statusLabel = $period?->paid_at
            ? 'Dibayar ('.Carbon::parse((string) $period->paid_at)->format('d/m/Y H:i').' WIB)'
            : ($period ? 'Dikunci (Menunggu Pembayaran)' : 'Draf (Belum Dikunci)');

        $pdf = Pdf::loadView('pdf.teaching-payroll', [
            'schoolInfo' => $schoolInfo,
            'monthLabel' => $month->translatedFormat('F Y'),
            'month' => $month->format('Y-m'),
            'statusLabel' => $statusLabel,
            'payrollMode' => $review['mode'] ?? 'combined',
            'teacherTotals' => $teacherTotals,
            'rows' => $review['rows'] ?? [],
            'attendanceRows' => $review['attendance_rows'] ?? [],
            'teachingTotal' => (int) ($review['teaching_total'] ?? $review['total'] ?? 0),
            'attendanceTotal' => (int) ($review['attendance_total'] ?? 0),
            'totalAmount' => (int) ($review['total'] ?? 0),
            'issuesCount' => count($review['issues'] ?? []),
            'printedAt' => now(),
        ])->setPaper('a4', 'portrait');

        return $pdf->stream('Rekap_Honor_Mengajar_'.$month->format('Y-m').'.pdf');
    }

    public function updateSettings(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'payroll_mode' => ['required', 'in:combined,attendance_only,teaching_only'],
            'count_late_as_present' => ['required', 'boolean'],
        ]);

        DB::table('teaching_payroll_settings')->updateOrInsert(
            ['school_key' => $this->schoolKey($request)],
            [
                'payroll_mode' => $data['payroll_mode'],
                'count_late_as_present' => (bool) $data['count_late_as_present'],
                'updated_at' => now(),
                'created_at' => now(),
            ]
        );

        return back()->with('status', 'Skema penggajian sekolah berhasil diperbarui.');
    }

    public function rate(Request $request, int $id): RedirectResponse
    {
        $data = $request->validate([
            'rate' => ['nullable', 'integer', 'min:0', 'max:100000000'],
            'teaching_rate_per_jp' => ['nullable', 'integer', 'min:0', 'max:100000000'],
            'attendance_rate_per_day' => ['nullable', 'integer', 'min:0', 'max:100000000'],
        ]);

        if (! isset($data['rate']) && ! isset($data['teaching_rate_per_jp']) && ! isset($data['attendance_rate_per_day'])) {
            throw ValidationException::withMessages(['rate' => 'Isi minimal satu komponen tarif honor.']);
        }

        $profile = $this->teachers($request)->findOrFail($id);

        $updates = [];
        if (array_key_exists('teaching_rate_per_jp', $data) && $data['teaching_rate_per_jp'] !== null) {
            $updates['teaching_rate_per_jp'] = $data['teaching_rate_per_jp'];
        } elseif (array_key_exists('rate', $data) && $data['rate'] !== null) {
            $updates['teaching_rate_per_jp'] = $data['rate'];
        }

        if (array_key_exists('attendance_rate_per_day', $data) && $data['attendance_rate_per_day'] !== null) {
            $updates['attendance_rate_per_day'] = $data['attendance_rate_per_day'];
        }

        $profile->update($updates);

        return back()->with('status', "Tarif honor {$profile->full_name} berhasil diperbarui.");
    }

    public function lock(Request $request): RedirectResponse
    {
        $month = $this->month($request);
        $data = $request->validate(['fingerprint' => ['required', 'string', 'size:64']]);
        $review = $this->review($request, $month);
        if (! hash_equals($this->fingerprint($review), $data['fingerprint'])) {
            throw ValidationException::withMessages(['period' => 'Rekap berubah. Periksa kembali sebelum mengunci.']);
        }
        if ($review['total'] === 0 || $review['issues'] !== []) {
            throw ValidationException::withMessages(['period' => 'Selesaikan catatan rekap dan pastikan ada honor sebelum mengunci.']);
        }

        $inserted = $this->period($request, $month)->insertOrIgnore([
            'school_key' => $this->schoolKey($request),
            'month' => $month->toDateString(),
            'snapshot' => json_encode($review, JSON_THROW_ON_ERROR),
            'locked_by' => $request->user()->id,
            'created_at' => now(),
        ]);
        if (! $inserted) {
            throw ValidationException::withMessages(['period' => 'Periode sudah dikunci.']);
        }

        return back()->with('status', 'Rekap honor periode ini berhasil dikunci.');
    }

    public function paid(Request $request): RedirectResponse
    {
        $updated = $this->period($request, $this->month($request))->whereNull('paid_at')->update([
            'paid_at' => now(),
            'paid_by' => $request->user()->id,
        ]);
        if (! $updated) {
            throw ValidationException::withMessages(['period' => 'Periode belum dikunci atau sudah dibayar.']);
        }

        return back()->with('status', 'Status pembayaran honor periode ini berhasil dicatat.');
    }

    private function month(Request $request): Carbon
    {
        $data = $request->validate(['month' => ['sometimes', 'required', 'date_format:Y-m']]);

        return isset($data['month']) ? Carbon::createFromFormat('!Y-m', $data['month']) : now()->startOfMonth();
    }

    private function tenantId(Request $request): ?string
    {
        return tenancy()->initialized ? (string) tenant()->getTenantKey() : $request->user()->tenant_id;
    }

    private function schoolKey(Request $request): string
    {
        return $this->tenantId($request) ?? '';
    }

    /** @return Builder<TeacherProfile> */
    private function teachers(Request $request): Builder
    {
        return TeacherProfile::where('tenant_id', $this->tenantId($request));
    }

    private function period(Request $request, Carbon $month): \Illuminate\Database\Query\Builder
    {
        return DB::table('teaching_payroll_periods')
            ->where('school_key', $this->schoolKey($request))
            ->where('month', $month->toDateString());
    }

    /**
     * Ambil konfigurasi skema penggajian sekolah.
     *
     * @return array{payroll_mode: string, count_late_as_present: bool}
     */
    private function settings(Request $request): array
    {
        $row = DB::table('teaching_payroll_settings')
            ->where('school_key', $this->schoolKey($request))
            ->first();

        return [
            'payroll_mode' => $row ? (string) $row->payroll_mode : 'combined',
            'count_late_as_present' => $row ? (bool) $row->count_late_as_present : true,
        ];
    }

    private function fingerprint(array $review): string
    {
        return hash('sha256', json_encode($review, JSON_THROW_ON_ERROR));
    }

    /**
     * Hitung honor mengajar (per JP) dan honor kehadiran (per datang) pada bulan terpilih.
     *
     * @return array<string, mixed>
     */
    private function review(Request $request, Carbon $month): array
    {
        $settings = $this->settings($request);
        $mode = $settings['payroll_mode'];
        $countLate = $settings['count_late_as_present'];
        $monthStart = $month->toDateString();
        $monthEnd = $month->copy()->endOfMonth()->toDateString();

        $allProfiles = $this->teachers($request)->get()->keyBy('user_id');

        $rows = [];
        $issues = [];
        $slots = [];
        $teachingTotal = 0;

        // 1. Komponen Per JP Mengajar (dari Jurnal Mengajar Terverifikasi)
        if ($mode !== 'attendance_only') {
            $ratedTeachingTeachers = $allProfiles->filter(fn (TeacherProfile $p): bool => (int) $p->teaching_rate_per_jp > 0);
            $journals = TeachingJournal::where('tenant_id', $this->tenantId($request))
                ->with(['classroom:id,name', 'subject:id,name'])
                ->whereBetween('date', [$monthStart, $monthEnd])
                ->whereIn('status', ['terlaksana', 'daring', 'pengganti'])
                ->orderBy('date')
                ->orderBy('id')
                ->get();

            foreach ($journals as $journal) {
                $teacher = $ratedTeachingTeachers->get($journal->teacher_user_id);
                $date = $journal->date->toDateString();
                $slot = $journal->lesson_schedule_id
                    ? $date.':schedule:'.$journal->lesson_schedule_id
                    : $date.':class:'.$journal->classroom_id.':'.$journal->subject_id;
                $slots[$slot][] = $journal->id;

                if (! $teacher) {
                    continue;
                }

                $label = "{$teacher->full_name} · {$date} · {$journal->topic_title}";
                if ($journal->status === 'pengganti') {
                    $issues[] = "{$label}: minta admin menyesuaikan jurnal ke akun guru yang benar-benar mengajar dan verifikasi ulang.";

                    continue;
                }
                if (! $journal->verified_at || ! $journal->verified_by_user_id) {
                    $issues[] = "{$label}: menunggu verifikasi jurnal.";

                    continue;
                }

                $amount = $journal->jp_count * (int) $teacher->teaching_rate_per_jp;
                $rows[] = [
                    'journal_id' => $journal->id,
                    'teacher' => $teacher->full_name,
                    'teacher_id' => $teacher->id,
                    'date' => $date,
                    'classroom' => $journal->classroom?->name,
                    'subject' => $journal->subject?->name,
                    'topic' => $journal->topic_title,
                    'jp' => $journal->jp_count,
                    'rate' => (int) $teacher->teaching_rate_per_jp,
                    'amount' => $amount,
                    'slot' => $slot,
                ];
                $teachingTotal += $amount;
            }

            foreach ($rows as $row) {
                if (count($slots[$row['slot']]) > 1) {
                    $issues[] = "{$row['teacher']} · {$row['date']} · {$row['topic']}: periksa jurnal ganda.";
                }
            }
        }

        // 2. Komponen Per Datang / Harian (dari Presensi Harian Guru)
        $attendanceRows = [];
        $attendanceTotal = 0;
        if ($mode !== 'teaching_only') {
            $ratedAttendanceTeachers = $allProfiles->filter(fn (TeacherProfile $p): bool => (int) $p->attendance_rate_per_day > 0);
            if ($ratedAttendanceTeachers->isNotEmpty()) {
                $validStatuses = $countLate ? ['hadir', 'terlambat'] : ['hadir'];
                $attendances = Attendance::where('tenant_id', $this->tenantId($request))
                    ->whereIn('user_id', $ratedAttendanceTeachers->keys()->all())
                    ->whereBetween('date', [$monthStart, $monthEnd])
                    ->whereIn('status', $validStatuses)
                    ->orderBy('date')
                    ->orderBy('id')
                    ->get();

                $seenUserDates = [];
                foreach ($attendances as $att) {
                    $teacher = $ratedAttendanceTeachers->get($att->user_id);
                    if (! $teacher) {
                        continue;
                    }
                    $dateStr = $att->date->toDateString();
                    $key = $att->user_id.':'.$dateStr;
                    if (isset($seenUserDates[$key])) {
                        continue;
                    }
                    $seenUserDates[$key] = true;

                    $rate = (int) $teacher->attendance_rate_per_day;
                    $attendanceRows[] = [
                        'attendance_id' => $att->id,
                        'teacher_id' => $teacher->id,
                        'teacher' => $teacher->full_name,
                        'date' => $dateStr,
                        'status' => $att->status,
                        'time_in' => $att->time_in ? substr((string) $att->time_in, 0, 5) : '-',
                        'method' => strtoupper((string) $att->method),
                        'rate' => $rate,
                        'amount' => $rate,
                    ];
                    $attendanceTotal += $rate;
                }
            }
        }

        return [
            'mode' => $mode,
            'count_late_as_present' => $countLate,
            'rows' => $rows,
            'attendance_rows' => $attendanceRows,
            'teaching_total' => $teachingTotal,
            'attendance_total' => $attendanceTotal,
            'issues' => $issues,
            'total' => $teachingTotal + $attendanceTotal,
        ];
    }

    /**
     * Gabungkan komponen honor JP dan kehadiran harian per guru untuk laporan PDF.
     *
     * @param  array<string, mixed>  $review
     * @return list<array{teacher_id: int, name: string, sessions: int, jp: int, teaching_rate: int, teaching_amount: int, attendance_days: int, attendance_rate: int, attendance_amount: int, total_amount: int}>
     */
    private function summarizeByTeacher(array $review): array
    {
        $map = [];

        foreach ($review['rows'] ?? [] as $row) {
            $tid = (int) $row['teacher_id'];
            if (! isset($map[$tid])) {
                $map[$tid] = [
                    'teacher_id' => $tid,
                    'name' => (string) $row['teacher'],
                    'sessions' => 0,
                    'jp' => 0,
                    'teaching_rate' => (int) $row['rate'],
                    'teaching_amount' => 0,
                    'attendance_days' => 0,
                    'attendance_rate' => 0,
                    'attendance_amount' => 0,
                    'total_amount' => 0,
                ];
            }
            $map[$tid]['sessions']++;
            $map[$tid]['jp'] += (int) $row['jp'];
            $map[$tid]['teaching_amount'] += (int) $row['amount'];
            $map[$tid]['total_amount'] += (int) $row['amount'];
        }

        foreach ($review['attendance_rows'] ?? [] as $att) {
            $tid = (int) $att['teacher_id'];
            if (! isset($map[$tid])) {
                $map[$tid] = [
                    'teacher_id' => $tid,
                    'name' => (string) $att['teacher'],
                    'sessions' => 0,
                    'jp' => 0,
                    'teaching_rate' => 0,
                    'teaching_amount' => 0,
                    'attendance_days' => 0,
                    'attendance_rate' => (int) $att['rate'],
                    'attendance_amount' => 0,
                    'total_amount' => 0,
                ];
            }
            $map[$tid]['attendance_days']++;
            $map[$tid]['attendance_rate'] = (int) $att['rate'];
            $map[$tid]['attendance_amount'] += (int) $att['amount'];
            $map[$tid]['total_amount'] += (int) $att['amount'];
        }

        usort($map, fn (array $a, array $b): int => strcmp($a['name'], $b['name']));

        return $map;
    }

    /**
     * Ambil identitas resmi sekolah untuk kop laporan & header halaman honor.
     *
     * @return array{name: string, npsn: string, address: string, phone: string, email: string, principal_name: string}
     */
    private function resolveSchoolInfo(): array
    {
        $website = SchoolWebsite::first();
        $tenant = (function_exists('tenant') && tenant())
            ? tenant()
            : (auth()->user()?->tenant_id ? Tenant::find(auth()->user()->tenant_id) : Tenant::first());

        $tenantName = $tenant instanceof Tenant ? (string) ($tenant->name ?? '') : '';
        $tenantNpsn = $tenant instanceof Tenant ? (string) ($tenant->npsn ?? '') : '';

        return [
            'name' => $website?->school_name ?: ($tenantName !== '' ? $tenantName : config('app.name', 'Sekolah')),
            'npsn' => $website?->npsn ?: ($tenantNpsn !== '' ? $tenantNpsn : '-'),
            'address' => $website?->address ?: 'Alamat sekolah belum dikonfigurasi',
            'phone' => $website?->phone ?: ($website?->whatsapp ?: '-'),
            'email' => $website?->email ?: '-',
            'principal_name' => $website?->principal_name ?: 'Kepala Sekolah',
        ];
    }
}
