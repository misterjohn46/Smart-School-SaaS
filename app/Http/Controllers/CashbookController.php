<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\ResolvesSchoolIdentity;
use App\Models\FinanceCashCategory;
use App\Models\FinanceCashTransaction;
use App\Models\Payment;
use App\Models\StudentBill;
use App\Models\StudentWallet;
use App\Rules\TenantExists;
use App\Services\WebpImage;
use Barryvdh\DomPDF\Facade\Pdf;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class CashbookController extends Controller
{
    use ResolvesSchoolIdentity;

    public function index(Request $request): Response
    {
        $report = $this->buildReportData($request);
        $categories = FinanceCashCategory::orderBy('type')->orderBy('name')->get()
            ->map(fn (FinanceCashCategory $cat): array => [
                'id' => $cat->id,
                'hashid' => $cat->hashid,
                'name' => $cat->name,
                'type' => $cat->type,
                'code' => $cat->code,
                'description' => $cat->description,
                'is_active' => $cat->is_active,
            ]);

        return Inertia::render('Finance/Cashbook/Index', [
            'filters' => $report['filters'],
            'summary' => $report['summary'],
            'balanceSheet' => $report['balanceSheet'],
            'categoryBreakdown' => $report['categoryBreakdown'],
            'entries' => $report['entries'],
            'categories' => $categories,
            'flashStatus' => session('status'),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'type' => ['required', 'in:income,expense'],
            'category_id' => ['nullable', TenantExists::make('finance_cash_categories')],
            'transaction_date' => ['required', 'date'],
            'amount' => ['required', 'numeric', 'min:1'],
            'payment_method' => ['required', 'in:cash,transfer,qris'],
            'counterparty' => ['nullable', 'string', 'max:150'],
            'description' => ['required', 'string', 'max:1000'],
            'proof' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp,pdf', 'max:5120'],
        ]);

        $proofPath = null;
        if ($request->hasFile('proof')) {
            $proofPath = WebpImage::storeUpload($request->file('proof'), 'cashbook_proofs', 'secure', 'proof', true);
        }

        $prefix = $validated['type'] === 'income' ? 'KM' : 'KK';
        $datePart = Carbon::parse($validated['transaction_date'])->format('Ymd');
        $ref = $prefix.'-'.$datePart.'-'.strtoupper(Str::random(5));

        FinanceCashTransaction::create([
            'category_id' => $validated['category_id'] ?? null,
            'reference_number' => $ref,
            'type' => $validated['type'],
            'transaction_date' => $validated['transaction_date'],
            'amount' => $validated['amount'],
            'payment_method' => $validated['payment_method'],
            'counterparty' => $validated['counterparty'] ?? null,
            'description' => $validated['description'],
            'proof_path' => $proofPath,
            'created_by_user_id' => $request->user()?->id,
        ]);

        return back()->with('status', 'Transaksi buku kas berhasil dicatat.');
    }

    public function update(Request $request, string|int $id): RedirectResponse
    {
        $trx = $this->resolveTransaction($id);

        $validated = $request->validate([
            'type' => ['required', 'in:income,expense'],
            'category_id' => ['nullable', TenantExists::make('finance_cash_categories')],
            'transaction_date' => ['required', 'date'],
            'amount' => ['required', 'numeric', 'min:1'],
            'payment_method' => ['required', 'in:cash,transfer,qris'],
            'counterparty' => ['nullable', 'string', 'max:150'],
            'description' => ['required', 'string', 'max:1000'],
            'proof' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp,pdf', 'max:5120'],
        ]);

        $proofPath = $trx->proof_path;
        if ($request->hasFile('proof')) {
            $proofPath = WebpImage::storeUpload($request->file('proof'), 'cashbook_proofs', 'secure', 'proof', true);
            if ($trx->proof_path && Storage::disk('secure')->exists($trx->proof_path)) {
                Storage::disk('secure')->delete($trx->proof_path);
            }
        }

        $trx->update([
            'category_id' => $validated['category_id'] ?? null,
            'type' => $validated['type'],
            'transaction_date' => $validated['transaction_date'],
            'amount' => $validated['amount'],
            'payment_method' => $validated['payment_method'],
            'counterparty' => $validated['counterparty'] ?? null,
            'description' => $validated['description'],
            'proof_path' => $proofPath,
        ]);

        return back()->with('status', 'Transaksi buku kas berhasil diperbarui.');
    }

    public function destroy(string|int $id): RedirectResponse
    {
        $trx = $this->resolveTransaction($id);
        if ($trx->proof_path && Storage::disk('secure')->exists($trx->proof_path)) {
            Storage::disk('secure')->delete($trx->proof_path);
        }
        $trx->delete();

        return back()->with('status', 'Transaksi buku kas berhasil dihapus.');
    }

    public function proof(string $hashId): StreamedResponse
    {
        $trx = FinanceCashTransaction::findByHashId($hashId);
        if (! $trx || ! $trx->proof_path || ! Storage::disk('secure')->exists($trx->proof_path)) {
            abort(404, 'Bukti transaksi tidak ditemukan.');
        }

        return Storage::disk('secure')->response($trx->proof_path);
    }

    public function storeCategory(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'type' => ['required', 'in:income,expense'],
            'code' => ['nullable', 'string', 'max:30'],
            'description' => ['nullable', 'string', 'max:500'],
        ]);

        FinanceCashCategory::create([
            'name' => $validated['name'],
            'type' => $validated['type'],
            'code' => $validated['code'] ?? null,
            'description' => $validated['description'] ?? null,
            'is_active' => true,
        ]);

        return back()->with('status', "Kategori kas '{$validated['name']}' berhasil ditambahkan.");
    }

    public function destroyCategory(string|int $id): RedirectResponse
    {
        $category = $this->resolveCategory($id);
        $name = $category->name;
        $category->delete();

        return back()->with('status', "Kategori kas '{$name}' berhasil dihapus.");
    }

    public function exportCsv(Request $request): StreamedResponse
    {
        $report = $this->buildReportData($request);
        $filename = 'Buku_Kas_'.$report['filters']['start_date'].'_sd_'.$report['filters']['end_date'].'.csv';

        return response()->streamDownload(function () use ($report): void {
            $out = fopen('php://output', 'w');
            if ($out === false) {
                return;
            }
            fwrite($out, "\xEF\xBB\xBF");
            fputcsv($out, ['Tanggal', 'Referensi', 'Sumber', 'Jenis', 'Kategori', 'Uraian', 'Pihak Terkait', 'Metode', 'Nominal (Rp)']);

            foreach ($report['entries'] as $row) {
                fputcsv($out, [
                    $this->safeCsv((string) $row['date']),
                    $this->safeCsv((string) $row['reference']),
                    $this->safeCsv((string) $row['source_label']),
                    $row['type'] === 'income' ? 'Pemasukan' : 'Pengeluaran',
                    $this->safeCsv((string) $row['category_name']),
                    $this->safeCsv((string) $row['description']),
                    $this->safeCsv((string) ($row['counterparty'] ?? '-')),
                    $this->safeCsv(strtoupper((string) $row['payment_method'])),
                    number_format((float) $row['amount'], 0, ',', ''),
                ]);
            }

            fclose($out);
        }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }

    public function exportPdf(Request $request): HttpResponse
    {
        $report = $this->buildReportData($request);
        $schoolInfo = $this->resolveSchoolIdentity($request->user());

        $pdf = Pdf::loadView('pdf.finance-cashbook', [
            'schoolInfo' => $schoolInfo,
            'filters' => $report['filters'],
            'summary' => $report['summary'],
            'balanceSheet' => $report['balanceSheet'],
            'categoryBreakdown' => $report['categoryBreakdown'],
            'entries' => $report['entries'],
            'printedAt' => Carbon::now()->translatedFormat('d F Y, H:i'),
        ])->setPaper('a4', 'portrait');

        $filename = 'Laporan_Kas_Neraca_'.$report['filters']['start_date'].'_sd_'.$report['filters']['end_date'].'.pdf';

        return $request->boolean('preview') ? $pdf->stream($filename) : $pdf->download($filename);
    }

    /**
     * @return array<string, mixed>
     */
    private function buildReportData(Request $request): array
    {
        $defaultStart = Carbon::now()->startOfMonth()->toDateString();
        $defaultEnd = Carbon::now()->endOfMonth()->toDateString();

        $startDate = $this->normalizeDate($request->input('start_date'), $defaultStart);
        $endDate = $this->normalizeDate($request->input('end_date'), $defaultEnd);
        if ($startDate > $endDate) {
            [$startDate, $endDate] = [$endDate, $startDate];
        }

        $type = in_array($request->input('type'), ['income', 'expense'], true)
            ? (string) $request->input('type')
            : 'all';
        $categoryId = $request->filled('category_id') ? (int) $request->input('category_id') : null;
        $search = trim((string) $request->input('search', ''));
        $includeAuto = $request->input('include_auto', '1') !== '0';

        // 1. Transaksi manual periode ini
        $manualRows = FinanceCashTransaction::with(['category', 'creator'])
            ->whereBetween('transaction_date', [$startDate, $endDate])
            ->orderByDesc('transaction_date')
            ->orderByDesc('id')
            ->get();

        $manualIncome = (float) $manualRows->where('type', 'income')->sum('amount');
        $manualExpense = (float) $manualRows->where('type', 'expense')->sum('amount');

        // 2. Pembayaran SPP/Tagihan siswa terverifikasi dalam periode
        $sppPayments = Payment::with('studentProfile')
            ->where('status', 'verified')
            ->whereBetween(DB::raw('DATE(COALESCE(payment_date, created_at))'), [$startDate, $endDate])
            ->orderByDesc('payment_date')
            ->orderByDesc('id')
            ->get();
        $sppIncome = (float) $sppPayments->sum('amount');

        // 3. Beban honor guru yang sudah dibayarkan dalam periode
        $schoolKey = $this->resolveSchoolKey($request);
        $payrollPeriods = $this->queryPaidPayrolls($schoolKey, $startDate, $endDate);
        $payrollExpense = (float) array_sum(array_column($payrollPeriods, 'amount'));

        $totalIncome = $manualIncome + $sppIncome;
        $totalExpense = $manualExpense + $payrollExpense;
        $netCashflow = $totalIncome - $totalExpense;

        // 4. Hitung Neraca Keuangan Ringkas (Kumulatif s.d. end_date)
        $cumManualIncome = (float) FinanceCashTransaction::where('type', 'income')
            ->where('transaction_date', '<=', $endDate)
            ->sum('amount');
        $cumManualExpense = (float) FinanceCashTransaction::where('type', 'expense')
            ->where('transaction_date', '<=', $endDate)
            ->sum('amount');
        $cumSppIncome = (float) Payment::where('status', 'verified')
            ->whereRaw('DATE(COALESCE(payment_date, created_at)) <= ?', [$endDate])
            ->sum('amount');
        $cumPayrollExpense = (float) array_sum(array_column(
            $this->queryPaidPayrolls($schoolKey, null, $endDate),
            'amount'
        ));

        $cashAndBank = ($cumManualIncome + $cumSppIncome) - ($cumManualExpense + $cumPayrollExpense);
        $studentReceivables = (float) (StudentBill::whereIn('status', ['unpaid', 'partial'])
            ->selectRaw('SUM(amount - paid_amount) as remaining')
            ->value('remaining') ?? 0);
        $totalAssets = $cashAndBank + $studentReceivables;

        $walletLiability = (float) StudentWallet::sum('balance');
        $totalLiabilities = $walletLiability;
        $netAssets = $totalAssets - $totalLiabilities;

        // 5. Breakdown per kategori
        $incomeBreakdown = [];
        $expenseBreakdown = [];

        if ($sppIncome > 0) {
            $incomeBreakdown[] = ['name' => 'Pembayaran SPP & Tagihan Siswa', 'amount' => $sppIncome, 'source' => 'auto'];
        }
        foreach ($manualRows->where('type', 'income')->groupBy(fn (FinanceCashTransaction $t): string => $t->category?->name ?? 'Pemasukan Lainnya') as $name => $group) {
            $incomeBreakdown[] = ['name' => (string) $name, 'amount' => (float) $group->sum('amount'), 'source' => 'manual'];
        }

        if ($payrollExpense > 0) {
            $expenseBreakdown[] = ['name' => 'Honor Guru / Teaching Payroll', 'amount' => $payrollExpense, 'source' => 'auto'];
        }
        foreach ($manualRows->where('type', 'expense')->groupBy(fn (FinanceCashTransaction $t): string => $t->category?->name ?? 'Pengeluaran Operasional Lainnya') as $name => $group) {
            $expenseBreakdown[] = ['name' => (string) $name, 'amount' => (float) $group->sum('amount'), 'source' => 'manual'];
        }

        usort($incomeBreakdown, fn (array $a, array $b): int => $b['amount'] <=> $a['amount']);
        usort($expenseBreakdown, fn (array $a, array $b): int => $b['amount'] <=> $a['amount']);

        // 6. Susun daftar entri terpadu (manual + auto SPP + auto Honor)
        $entries = [];
        foreach ($manualRows as $trx) {
            $entries[] = [
                'key' => 'manual-'.$trx->id,
                'id' => $trx->id,
                'hashid' => $trx->hashid,
                'source' => 'manual',
                'source_label' => 'Buku Kas',
                'date' => $trx->transaction_date->toDateString(),
                'reference' => $trx->reference_number,
                'type' => $trx->type,
                'category_id' => $trx->category_id,
                'category_name' => $trx->category?->name ?? ($trx->type === 'income' ? 'Pemasukan Lainnya' : 'Pengeluaran Lainnya'),
                'counterparty' => $trx->counterparty,
                'description' => $trx->description,
                'payment_method' => $trx->payment_method,
                'amount' => (float) $trx->amount,
                'has_proof' => ! empty($trx->proof_path),
                'proof_url' => ! empty($trx->proof_path) ? route('finance.cashbook.proof', $trx->hashid) : null,
                'created_by' => $trx->creator?->name,
            ];
        }

        if ($includeAuto && $categoryId === null) {
            foreach ($sppPayments as $payment) {
                $payDate = $payment->payment_date ?? $payment->created_at;
                $studentName = $payment->studentProfile?->full_name ?? 'Siswa';
                $entries[] = [
                    'key' => 'spp-'.$payment->id,
                    'id' => null,
                    'hashid' => null,
                    'source' => 'spp',
                    'source_label' => 'SPP / Tagihan',
                    'date' => $payDate ? Carbon::parse($payDate)->toDateString() : $endDate,
                    'reference' => (string) ($payment->payment_number ?? 'SPP-'.$payment->id),
                    'type' => 'income',
                    'category_id' => null,
                    'category_name' => 'Pembayaran SPP & Tagihan Siswa',
                    'counterparty' => $studentName,
                    'description' => 'Pembayaran tagihan siswa terverifikasi ('.$studentName.')',
                    'payment_method' => (string) ($payment->payment_method ?? 'cash'),
                    'amount' => (float) $payment->amount,
                    'has_proof' => false,
                    'proof_url' => null,
                    'created_by' => null,
                ];
            }

            foreach ($payrollPeriods as $payroll) {
                $entries[] = [
                    'key' => 'payroll-'.$payroll['id'],
                    'id' => null,
                    'hashid' => null,
                    'source' => 'payroll',
                    'source_label' => 'Honor Guru',
                    'date' => $payroll['paid_date'],
                    'reference' => 'HNR-'.$payroll['month_label'],
                    'type' => 'expense',
                    'category_id' => null,
                    'category_name' => 'Honor Guru / Teaching Payroll',
                    'counterparty' => 'Dewan Guru',
                    'description' => 'Pembayaran honor guru periode '.$payroll['month_label'],
                    'payment_method' => 'transfer',
                    'amount' => (float) $payroll['amount'],
                    'has_proof' => false,
                    'proof_url' => null,
                    'created_by' => null,
                ];
            }
        }

        // Apply filters
        $filtered = array_values(array_filter($entries, function (array $row) use ($type, $categoryId, $search): bool {
            if ($type !== 'all' && $row['type'] !== $type) {
                return false;
            }
            if ($categoryId !== null && (int) ($row['category_id'] ?? 0) !== $categoryId) {
                return false;
            }
            if ($search !== '') {
                $haystack = strtolower($row['reference'].' '.$row['description'].' '.$row['category_name'].' '.($row['counterparty'] ?? ''));
                if (! str_contains($haystack, strtolower($search))) {
                    return false;
                }
            }

            return true;
        }));

        usort($filtered, function (array $a, array $b): int {
            $cmp = strcmp($b['date'], $a['date']);

            return $cmp !== 0 ? $cmp : strcmp($b['reference'], $a['reference']);
        });

        return [
            'filters' => [
                'start_date' => $startDate,
                'end_date' => $endDate,
                'type' => $type,
                'category_id' => $categoryId,
                'search' => $search,
                'include_auto' => $includeAuto,
            ],
            'summary' => [
                'manual_income' => $manualIncome,
                'spp_income' => $sppIncome,
                'total_income' => $totalIncome,
                'manual_expense' => $manualExpense,
                'payroll_expense' => $payrollExpense,
                'total_expense' => $totalExpense,
                'net_cashflow' => $netCashflow,
                'manual_count' => $manualRows->count(),
            ],
            'balanceSheet' => [
                'as_of' => $endDate,
                'assets' => [
                    'cash_and_bank' => $cashAndBank,
                    'student_receivables' => $studentReceivables,
                    'total' => $totalAssets,
                ],
                'liabilities' => [
                    'student_wallets' => $walletLiability,
                    'total' => $totalLiabilities,
                ],
                'equity' => [
                    'net_assets' => $netAssets,
                ],
            ],
            'categoryBreakdown' => [
                'income' => $incomeBreakdown,
                'expense' => $expenseBreakdown,
            ],
            'entries' => $filtered,
        ];
    }

    /**
     * @return list<array{id: int, paid_date: string, month_label: string, amount: float}>
     */
    private function queryPaidPayrolls(string $schoolKey, ?string $startDate, string $endDate): array
    {
        if (! Schema::hasTable('teaching_payroll_periods')) {
            return [];
        }

        $query = DB::table('teaching_payroll_periods')
            ->where('school_key', $schoolKey)
            ->whereNotNull('paid_at')
            ->whereRaw('DATE(paid_at) <= ?', [$endDate]);

        if ($startDate !== null) {
            $query->whereRaw('DATE(paid_at) >= ?', [$startDate]);
        }

        $rows = [];
        foreach ($query->orderByDesc('paid_at')->get(['id', 'month', 'paid_at', 'snapshot']) as $period) {
            $snapshot = is_string($period->snapshot) ? json_decode($period->snapshot, true) : null;
            $amount = is_array($snapshot) ? (float) ($snapshot['total'] ?? 0) : 0.0;
            if ($amount <= 0) {
                continue;
            }
            $rows[] = [
                'id' => (int) $period->id,
                'paid_date' => Carbon::parse((string) $period->paid_at)->toDateString(),
                'month_label' => Carbon::parse((string) $period->month)->format('Y-m'),
                'amount' => $amount,
            ];
        }

        return $rows;
    }

    private function resolveSchoolKey(Request $request): string
    {
        if (function_exists('tenant') && tenant()) {
            return (string) tenant()->getTenantKey();
        }

        return (string) ($request->user()?->tenant_id ?? '');
    }

    private function normalizeDate(mixed $value, string $fallback): string
    {
        if (! is_string($value) || trim($value) === '') {
            return $fallback;
        }
        try {
            return Carbon::parse($value)->toDateString();
        } catch (\Throwable) {
            return $fallback;
        }
    }

    private function safeCsv(string $value): string
    {
        if ($value !== '' && in_array($value[0], ['=', '+', '-', '@', "\t", "\r"], true)) {
            return "'".$value;
        }

        return $value;
    }

    private function resolveTransaction(string|int $id): FinanceCashTransaction
    {
        if (is_numeric($id)) {
            return FinanceCashTransaction::findOrFail((int) $id);
        }

        return FinanceCashTransaction::findByHashId((string) $id) ?? FinanceCashTransaction::findOrFail($id);
    }

    private function resolveCategory(string|int $id): FinanceCashCategory
    {
        if (is_numeric($id)) {
            return FinanceCashCategory::findOrFail((int) $id);
        }

        return FinanceCashCategory::findByHashId((string) $id) ?? FinanceCashCategory::findOrFail($id);
    }
}
