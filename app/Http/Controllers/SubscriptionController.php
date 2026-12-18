<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\ResolvesSchoolIdentity;
use App\Models\Invoice;
use App\Models\Plan;
use App\Services\TenantSubscriptionService;
use App\Services\WebpImage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Throwable;

class SubscriptionController extends Controller
{
    use ResolvesSchoolIdentity;

    public function index(Request $request, TenantSubscriptionService $service): Response|RedirectResponse
    {
        $tenant = $service->resolveTenant();
        if (! $tenant) {
            return redirect()->route('central.tenants.index');
        }

        $summary = $service->summary($tenant);
        $storage = $service->storageUsage($tenant);
        $plans = Plan::where('is_active', true)->orderBy('price_monthly')->get();

        $invoices = Invoice::with('plan')
            ->where('tenant_id', (string) $tenant->getTenantKey())
            ->latest('id')
            ->get()
            ->map(fn (Invoice $invoice): array => [
                'id' => $invoice->id,
                'invoice_number' => $invoice->invoice_number,
                'plan_id' => $invoice->plan_id,
                'plan_name' => $invoice->plan?->name ?? 'Paket Langganan',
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
            ])
            ->values();

        $serverKey = trim((string) config('services.midtrans.server_key', ''));
        $clientKey = trim((string) config('services.midtrans.client_key', ''));

        $isProduction = (bool) config('services.midtrans.is_production', false);

        return Inertia::render('Subscription/Index', [
            'school' => $this->resolveSchoolIdentity($request->user()),
            'subscription' => [
                'enforced' => $summary['enforced'],
                'active' => $summary['active'],
                'state' => $summary['state'],
                'reason' => $summary['reason'],
                'plan_name' => $summary['plan_name'] ?: 'Belum Memilih Paket',
                'expires_at' => $summary['expires_at']?->translatedFormat('d F Y'),
                'days_remaining' => $summary['days_remaining'],
                'active_students' => $summary['active_students'],
                'max_students' => $summary['max_students'],
                'active_teachers' => $summary['active_teachers'],
                'max_teachers' => $summary['max_teachers'],
                'used_storage_mb' => $storage['used_mb'],
                'max_storage_mb' => $storage['max_storage_mb'],
            ],
            'plans' => $plans,
            'invoices' => $invoices,
            'bankTransferInfo' => [
                'bank_name' => (string) config('services.saas_billing.bank_name', 'Bank BCA'),
                'account_number' => (string) config('services.saas_billing.account_number', '-'),
                'account_name' => (string) config('services.saas_billing.account_name', 'Platform SaaS'),
            ],
            'midtrans' => [
                'enabled' => $serverKey !== '' && $clientKey !== '',
                'client_key' => $clientKey,
                'is_production' => $isProduction,
                'snap_js_url' => $isProduction
                    ? 'https://app.midtrans.com/snap/snap.js'
                    : 'https://app.sandbox.midtrans.com/snap/snap.js',
            ],
        ]);
    }

    public function createInvoice(Request $request, TenantSubscriptionService $service): RedirectResponse
    {
        $tenant = $service->resolveTenant();
        if (! $tenant) {
            abort(403, 'Hanya berlaku di portal sekolah.');
        }

        $validated = $request->validate([
            'plan_id' => ['required', 'integer', 'exists:plans,id'],
            'billing_cycle' => ['required', 'in:monthly,yearly'],
        ]);

        $plan = Plan::where('is_active', true)->findOrFail((int) $validated['plan_id']);
        $amount = $validated['billing_cycle'] === 'yearly'
            ? (int) $plan->price_yearly
            : (int) $plan->price_monthly;

        $invoiceNumber = 'INV-SAAS-'.now()->format('Ymd').'-'.strtoupper(Str::random(5));

        Invoice::create([
            'invoice_number' => $invoiceNumber,
            'tenant_id' => (string) $tenant->getTenantKey(),
            'plan_id' => $plan->id,
            'billing_cycle' => $validated['billing_cycle'],
            'amount' => $amount,
            'status' => 'unpaid',
            'due_date' => now()->addDays(7),
        ]);

        return back()->with('status', "Tagihan {$invoiceNumber} untuk paket {$plan->name} berhasil dibuat.");
    }

    public function uploadProof(Request $request, int $id, TenantSubscriptionService $service): RedirectResponse
    {
        $tenant = $service->resolveTenant();
        if (! $tenant) {
            abort(403);
        }

        $invoice = Invoice::where('tenant_id', (string) $tenant->getTenantKey())->findOrFail($id);
        if ($invoice->status === 'paid') {
            return back()->with('warning', 'Tagihan ini sudah berstatus lunas.');
        }

        $validated = $request->validate([
            'proof_file' => ['required', 'file', 'mimes:jpg,jpeg,png,webp,pdf', 'max:4096'],
            'payment_method' => ['nullable', 'string', 'max:50'],
            'notes' => ['nullable', 'string', 'max:500'],
        ]);

        $oldPath = $invoice->proof_path;
        $path = WebpImage::storeUpload(
            $request->file('proof_file'),
            'saas_proofs/'.$tenant->getTenantKey(),
            'secure',
            'proof_file',
            allowPdf: true
        );

        $invoice->update([
            'status' => 'unpaid',
            'payment_gateway' => 'manual',
            'payment_method' => $validated['payment_method'] ?: 'transfer_bank',
            'payment_reference' => 'MENUNGGU_VERIFIKASI',
            'proof_path' => $path,
            'notes' => $validated['notes'] ?? 'Bukti transfer diunggah oleh admin sekolah.',
        ]);

        if (is_string($oldPath) && $oldPath !== '' && $oldPath !== $path && Storage::disk('secure')->exists($oldPath)) {
            Storage::disk('secure')->delete($oldPath);
        }

        return back()->with('status', "Bukti pembayaran untuk {$invoice->invoice_number} berhasil diunggah dan menunggu verifikasi Admin Platform.");
    }

    public function proof(int $id, TenantSubscriptionService $service): StreamedResponse|BinaryFileResponse
    {
        $tenant = $service->resolveTenant();
        if (! $tenant) {
            abort(403);
        }

        $invoice = Invoice::where('tenant_id', (string) $tenant->getTenantKey())->findOrFail($id);
        $path = (string) $invoice->proof_path;

        if ($path === '' || str_contains($path, '..') || ! Storage::disk('secure')->exists($path)) {
            abort(404, 'Berkas bukti pembayaran tidak ditemukan.');
        }

        return Storage::disk('secure')->response($path);
    }

    public function midtransCheckout(Request $request, int $id, TenantSubscriptionService $service): JsonResponse
    {
        $tenant = $service->resolveTenant();
        if (! $tenant) {
            return response()->json(['success' => false, 'message' => 'Tenant tidak ditemukan.'], 403);
        }

        $invoice = Invoice::with('plan')
            ->where('tenant_id', (string) $tenant->getTenantKey())
            ->findOrFail($id);

        if ($invoice->status === 'paid') {
            return response()->json(['success' => false, 'message' => 'Tagihan ini sudah lunas.'], 422);
        }

        $serverKey = trim((string) config('services.midtrans.server_key', ''));
        $clientKey = trim((string) config('services.midtrans.client_key', ''));
        $isProduction = (bool) config('services.midtrans.is_production', false);

        if ($serverKey === '' || $clientKey === '') {
            return response()->json([
                'success' => false,
                'message' => 'Pembayaran online Midtrans platform belum dikonfigurasi. Silakan gunakan transfer bank manual.',
            ], 422);
        }

        $baseUrl = $isProduction
            ? 'https://app.midtrans.com/snap/v1/transactions'
            : 'https://app.sandbox.midtrans.com/snap/v1/transactions';

        $amount = max(1, (int) $invoice->amount);
        $payload = [
            'transaction_details' => [
                'order_id' => $invoice->invoice_number,
                'gross_amount' => $amount,
            ],
            'customer_details' => [
                'first_name' => $tenant->admin_name ?: $tenant->school_name,
                'email' => $tenant->admin_email ?: $request->user()?->email,
                'phone' => $tenant->admin_phone ?: '',
            ],
            'item_details' => [[
                'id' => 'PLAN-'.$invoice->plan_id,
                'price' => $amount,
                'quantity' => 1,
                'name' => Str::limit(($invoice->plan?->name ?? 'Langganan SaaS').' ('.$invoice->billing_cycle.')', 50, ''),
            ]],
        ];

        try {
            $response = Http::withBasicAuth($serverKey, '')
                ->acceptJson()
                ->timeout(15)
                ->post($baseUrl, $payload);

            if (! $response->successful()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Midtrans menolak pembuatan transaksi. Periksa kembali konfigurasi API platform.',
                ], 502);
            }

            $snapToken = (string) $response->json('token', '');
            $redirectUrl = (string) $response->json('redirect_url', '');
            if ($snapToken === '') {
                return response()->json(['success' => false, 'message' => 'Snap token tidak tersedia.'], 502);
            }

            $invoice->update([
                'payment_gateway' => 'midtrans',
                'payment_reference' => $snapToken,
                'payment_url' => $redirectUrl !== '' ? $redirectUrl : null,
            ]);

            return response()->json([
                'success' => true,
                'order_id' => $invoice->invoice_number,
                'snap_token' => $snapToken,
                'redirect_url' => $redirectUrl,
                'client_key' => $clientKey,
                'is_production' => $isProduction,
                'snap_js_url' => $isProduction
                    ? 'https://app.midtrans.com/snap/snap.js'
                    : 'https://app.sandbox.midtrans.com/snap/snap.js',
            ]);
        } catch (Throwable $e) {
            report($e);

            return response()->json([
                'success' => false,
                'message' => 'Gagal menghubungi server Midtrans.',
            ], 502);
        }
    }

    public function midtransWebhook(Request $request, TenantSubscriptionService $service): JsonResponse
    {
        $orderId = (string) $request->input('order_id', '');
        $statusCode = (string) $request->input('status_code', '');
        $grossAmount = (string) $request->input('gross_amount', '');
        $signatureKey = (string) $request->input('signature_key', '');
        $transactionStatus = (string) $request->input('transaction_status', '');
        $fraudStatus = (string) $request->input('fraud_status', '');
        $paymentType = (string) $request->input('payment_type', 'midtrans');

        $serverKey = trim((string) config('services.midtrans.server_key', ''));
        if ($orderId === '' || $serverKey === '') {
            return response()->json(['success' => false, 'message' => 'Konfigurasi atau payload tidak valid.'], 400);
        }

        $expectedSignature = hash('sha512', $orderId.$statusCode.$grossAmount.$serverKey);
        if (! hash_equals($expectedSignature, $signatureKey)) {
            return response()->json(['success' => false, 'message' => 'Invalid Midtrans signature.'], 403);
        }

        $invoice = Invoice::where('invoice_number', $orderId)->first();
        if (! $invoice) {
            return response()->json(['success' => false, 'message' => 'Invoice tidak ditemukan.'], 404);
        }

        $isSettled = ($transactionStatus === 'settlement')
            || ($transactionStatus === 'capture' && ($fraudStatus === '' || $fraudStatus === 'accept'));

        if ($isSettled) {
            $invoice->update([
                'payment_gateway' => 'midtrans',
                'payment_method' => $paymentType,
                'payment_reference' => (string) $request->input('transaction_id', $invoice->payment_reference),
            ]);
            $service->activateFromInvoice($invoice);
        } elseif (in_array($transactionStatus, ['deny', 'cancel', 'expire', 'failure'], true) && $invoice->status !== 'paid') {
            $invoice->update([
                'status' => $transactionStatus === 'expire' ? 'expired' : 'failed',
            ]);
        }

        return response()->json(['success' => true]);
    }

    public function expired(Request $request, TenantSubscriptionService $service): Response|RedirectResponse
    {
        $summary = $service->summary();

        if (! $summary['enforced'] || $summary['active']) {
            return redirect()->route('dashboard');
        }

        return Inertia::render('Subscription/Expired', [
            'school' => $this->resolveSchoolIdentity($request->user()),
            'subscription' => [
                'state' => $summary['state'],
                'reason' => $summary['reason'],
                'plan_name' => $summary['plan_name'] ?: 'Trial Sekolah',
                'expires_at' => $summary['expires_at']?->translatedFormat('d F Y'),
                'active_students' => $summary['active_students'],
                'max_students' => $summary['max_students'],
                'active_teachers' => $summary['active_teachers'],
                'max_teachers' => $summary['max_teachers'],
            ],
        ]);
    }
}
