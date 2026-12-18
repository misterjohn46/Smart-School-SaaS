<?php

declare(strict_types=1);

namespace App\Http\Controllers\Central;

use App\Http\Controllers\Controller;
use App\Models\Invoice;
use App\Models\Plan;
use App\Models\Tenant;
use App\Services\TenantSubscriptionService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use Symfony\Component\HttpFoundation\StreamedResponse;

class InvoiceManagementController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim((string) $request->input('search', ''));
        $status = (string) $request->input('status', '');

        $query = Invoice::with(['tenant', 'plan']);

        if ($search !== '') {
            $query->where(function ($q) use ($search): void {
                $q->where('invoice_number', 'like', "%{$search}%")
                    ->orWhereHas('tenant', function ($tq) use ($search): void {
                        $tq->where('school_name', 'like', "%{$search}%")
                            ->orWhere('npsn', 'like', "%{$search}%");
                    });
            });
        }

        if ($status === 'waiting_verification') {
            $query->where('status', 'unpaid')->where('payment_reference', 'MENUNGGU_VERIFIKASI');
        } elseif ($status !== '') {
            $query->where('status', $status);
        }

        $invoices = $query->latest('id')->paginate(15)->withQueryString()
            ->through(fn (Invoice $invoice): array => [
                'id' => $invoice->id,
                'invoice_number' => $invoice->invoice_number,
                'tenant_id' => $invoice->tenant_id,
                'school_name' => $invoice->tenant?->school_name ?? $invoice->tenant_id,
                'npsn' => $invoice->tenant?->npsn ?? '-',
                'plan_name' => $invoice->plan?->name ?? '-',
                'billing_cycle' => $invoice->billing_cycle ?: 'monthly',
                'amount' => (int) $invoice->amount,
                'status' => $invoice->status,
                'payment_gateway' => $invoice->payment_gateway,
                'payment_method' => $invoice->payment_method,
                'payment_reference' => $invoice->payment_reference,
                'has_proof' => ! empty($invoice->proof_path),
                'notes' => $invoice->notes,
                'due_date' => $invoice->due_date?->translatedFormat('d M Y'),
                'paid_at' => $invoice->paid_at?->translatedFormat('d M Y H:i'),
                'created_at' => $invoice->created_at?->translatedFormat('d M Y'),
            ]);

        return Inertia::render('Central/Invoices/Index', [
            'invoices' => $invoices,
            'tenants' => Tenant::orderBy('school_name')->get(['id', 'school_name', 'npsn', 'plan_id']),
            'plans' => Plan::orderBy('price_monthly')->get(['id', 'name', 'price_monthly', 'price_yearly']),
            'filters' => [
                'search' => $search,
                'status' => $status,
            ],
            'stats' => [
                'total_paid_revenue' => (int) Invoice::where('status', 'paid')->sum('amount'),
                'unpaid_count' => Invoice::where('status', 'unpaid')->count(),
                'pending_verification_count' => Invoice::where('status', 'unpaid')
                    ->where('payment_reference', 'MENUNGGU_VERIFIKASI')
                    ->count(),
                'paid_this_month' => (int) Invoice::where('status', 'paid')
                    ->whereMonth('paid_at', now()->month)
                    ->whereYear('paid_at', now()->year)
                    ->sum('amount'),
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'tenant_id' => ['required', 'string', 'exists:tenants,id'],
            'plan_id' => ['required', 'integer', 'exists:plans,id'],
            'billing_cycle' => ['required', 'in:monthly,yearly'],
            'amount' => ['nullable', 'integer', 'min:0'],
            'due_date' => ['nullable', 'date'],
            'notes' => ['nullable', 'string', 'max:500'],
        ]);

        $plan = Plan::findOrFail((int) $validated['plan_id']);
        $defaultAmount = $validated['billing_cycle'] === 'yearly' ? (int) $plan->price_yearly : (int) $plan->price_monthly;
        $amount = isset($validated['amount']) ? (int) $validated['amount'] : $defaultAmount;

        $invoiceNumber = 'INV-SAAS-'.now()->format('Ymd').'-'.strtoupper(Str::random(5));

        Invoice::create([
            'invoice_number' => $invoiceNumber,
            'tenant_id' => $validated['tenant_id'],
            'plan_id' => $plan->id,
            'billing_cycle' => $validated['billing_cycle'],
            'amount' => $amount,
            'status' => 'unpaid',
            'notes' => $validated['notes'] ?? null,
            'due_date' => ! empty($validated['due_date']) ? $validated['due_date'] : now()->addDays(7),
        ]);

        return redirect()->route('central.invoices.index')
            ->with('success', "Invoice {$invoiceNumber} berhasil diterbitkan.");
    }

    public function markPaid(Request $request, int $id, TenantSubscriptionService $service): RedirectResponse
    {
        $invoice = Invoice::findOrFail($id);
        if ($invoice->status === 'paid') {
            return back()->with('success', "Invoice {$invoice->invoice_number} sudah lunas sebelumnya.");
        }

        $service->activateFromInvoice($invoice, (int) $request->user()->id);

        return redirect()->route('central.invoices.index')
            ->with('success', "Pembayaran {$invoice->invoice_number} diverifikasi & langganan sekolah otomatis diperpanjang.");
    }

    public function reject(Request $request, int $id): RedirectResponse
    {
        $validated = $request->validate([
            'notes' => ['required', 'string', 'max:500'],
        ]);

        $invoice = Invoice::findOrFail($id);
        if ($invoice->status === 'paid') {
            return back()->with('error', 'Invoice yang sudah lunas tidak dapat ditolak.');
        }

        $invoice->update([
            'status' => 'unpaid',
            'payment_reference' => 'DITOLAK',
            'notes' => 'Bukti ditolak: '.$validated['notes'],
        ]);

        return redirect()->route('central.invoices.index')
            ->with('success', "Bukti pembayaran {$invoice->invoice_number} ditandai ditolak.");
    }

    public function proof(int $id): StreamedResponse|BinaryFileResponse
    {
        $invoice = Invoice::findOrFail($id);
        $path = (string) $invoice->proof_path;

        if ($path === '' || str_contains($path, '..') || ! Storage::disk('secure')->exists($path)) {
            abort(404, 'Berkas bukti pembayaran tidak ditemukan.');
        }

        return Storage::disk('secure')->response($path);
    }
}
