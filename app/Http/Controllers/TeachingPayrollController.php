<?php

declare(strict_types=1);

namespace App\Http\Controllers;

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
            'teachers' => $this->teachers($request)->orderBy('full_name')->get(['id', 'full_name', 'teaching_rate_per_jp']),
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

        $teacherTotals = [];
        foreach ($review['rows'] as $row) {
            $tid = (int) $row['teacher_id'];
            if (! isset($teacherTotals[$tid])) {
                $teacherTotals[$tid] = [
                    'name' => $row['teacher'],
                    'rate' => (int) $row['rate'],
                    'jp' => 0,
                    'sessions' => 0,
                    'amount' => 0,
                ];
            }
            $teacherTotals[$tid]['jp'] += (int) $row['jp'];
            $teacherTotals[$tid]['sessions']++;
            $teacherTotals[$tid]['amount'] += (int) $row['amount'];
        }

        $schoolInfo = $this->resolveSchoolInfo();
        $statusLabel = $period?->paid_at
            ? 'Dibayar ('.Carbon::parse((string) $period->paid_at)->format('d/m/Y H:i').' WIB)'
            : ($period ? 'Dikunci (Menunggu Pembayaran)' : 'Draf (Belum Dikunci)');

        $pdf = Pdf::loadView('pdf.teaching-payroll', [
            'schoolInfo' => $schoolInfo,
            'monthLabel' => $month->translatedFormat('F Y'),
            'month' => $month->format('Y-m'),
            'statusLabel' => $statusLabel,
            'teacherTotals' => array_values($teacherTotals),
            'rows' => $review['rows'],
            'totalAmount' => (int) $review['total'],
            'issuesCount' => count($review['issues']),
            'printedAt' => now(),
        ])->setPaper('a4', 'portrait');

        return $pdf->stream('Rekap_Honor_Mengajar_'.$month->format('Y-m').'.pdf');
    }

    public function rate(Request $request, int $id): RedirectResponse
    {
        $data = $request->validate(['rate' => ['required', 'integer', 'min:0', 'max:100000000']]);
        $this->teachers($request)->findOrFail($id)->update(['teaching_rate_per_jp' => $data['rate']]);

        return back()->with('status', 'Tarif honor per JP berhasil diperbarui.');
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

    private function fingerprint(array $review): string
    {
        return hash('sha256', json_encode($review, JSON_THROW_ON_ERROR));
    }

    private function review(Request $request, Carbon $month): array
    {
        $teachers = $this->teachers($request)->where('teaching_rate_per_jp', '>', 0)->get()->keyBy('user_id');
        $journals = TeachingJournal::where('tenant_id', $this->tenantId($request))
            ->with(['classroom:id,name', 'subject:id,name'])
            ->whereBetween('date', [$month->toDateString(), $month->copy()->endOfMonth()->toDateString()])
            ->whereIn('status', ['terlaksana', 'daring', 'pengganti'])
            ->orderBy('date')->orderBy('id')->get();

        $rows = [];
        $issues = [];
        $slots = [];
        $total = 0;
        foreach ($journals as $journal) {
            $teacher = $teachers->get($journal->teacher_user_id);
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

            $amount = $journal->jp_count * $teacher->teaching_rate_per_jp;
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
            $total += $amount;
        }

        foreach ($rows as $row) {
            if (count($slots[$row['slot']]) > 1) {
                $issues[] = "{$row['teacher']} · {$row['date']} · {$row['topic']}: periksa jurnal ganda.";
            }
        }

        return ['rows' => $rows, 'issues' => $issues, 'total' => $total];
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
