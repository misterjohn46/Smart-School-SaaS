<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Payment;
use App\Models\StudentBill;
use App\Models\StudentProfile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use RuntimeException;
use Throwable;

class MidtransService
{
    public function __construct(
        protected IntegrationConfigService $configService,
        protected StarsenderService $starsenderService
    ) {}

    /**
     * Buat transaksi Midtrans Snap untuk pembayaran tagihan siswa.
     *
     * @return array{snap_token: string, order_id: string, client_key: string, snap_js_url: string, payment_id: int}
     */
    public function createSnapTransaction(
        StudentProfile $student,
        StudentBill $bill,
        int $payerUserId,
        float $amount,
        ?string $finishUrl = null
    ): array {
        $tenantId = $student->tenant_id ? (string) $student->tenant_id : $this->configService->resolveTenantId();
        $cfg = $this->configService->midtrans($tenantId);

        if (! $cfg['enabled'] || $cfg['server_key'] === '' || $cfg['client_key'] === '') {
            throw new RuntimeException('Pembayaran online Midtrans belum diaktifkan atau dikonfigurasi untuk sekolah ini.');
        }

        $remaining = round((float) $bill->remaining_amount, 2);
        $roundedAmount = (int) round($amount);

        if ($roundedAmount < 1000) {
            throw new RuntimeException('Minimal nominal pembayaran online melalui Midtrans adalah Rp 1.000.');
        }

        if ($amount > $remaining + 0.01) {
            throw new RuntimeException('Nominal pembayaran melebihi sisa tagihan saat ini.');
        }

        $orderId = 'MDT-'.date('YmdHis').'-'.strtoupper(Str::random(6));

        $payment = DB::transaction(function () use ($student, $bill, $payerUserId, $roundedAmount, $orderId, $tenantId): Payment {
            $payment = Payment::create([
                'tenant_id' => $tenantId,
                'payment_number' => $orderId,
                'student_profile_id' => $student->id,
                'user_id' => $payerUserId,
                'amount' => $roundedAmount,
                'payment_method' => 'qris',
                'gateway_provider' => 'midtrans',
                'payment_date' => now(),
                'reference_number' => $orderId,
                'status' => 'pending',
                'notes' => "Menunggu pembayaran online Midtrans ({$bill->title})",
            ]);

            $payment->bills()->attach($bill->id, [
                'amount_allocated' => $roundedAmount,
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            return $payment;
        });

        $payload = [
            'transaction_details' => [
                'order_id' => $orderId,
                'gross_amount' => $roundedAmount,
            ],
            'item_details' => [
                [
                    'id' => (string) $bill->id,
                    'price' => $roundedAmount,
                    'quantity' => 1,
                    'name' => Str::limit((string) $bill->title, 48),
                ],
            ],
            'customer_details' => [
                'first_name' => Str::limit((string) $student->full_name, 50),
                'email' => $student->user?->email ?: 'siswa@sekolah.id',
                'phone' => $student->parent_phone_wa ?: ($student->user?->phone_number ?: ''),
            ],
        ];

        if ($finishUrl !== null && $finishUrl !== '') {
            $payload['callbacks'] = ['finish' => $finishUrl];
        }

        try {
            $response = Http::timeout(15)
                ->withBasicAuth($cfg['server_key'], '')
                ->acceptJson()
                ->post($cfg['snap_base_url'], $payload);

            $data = $response->json();
            $snapToken = is_array($data) ? (string) ($data['token'] ?? '') : '';

            if (! $response->successful() || $snapToken === '') {
                $errorMessages = is_array($data) && isset($data['error_messages']) && is_array($data['error_messages'])
                    ? implode('; ', $data['error_messages'])
                    : 'Midtrans menolak pembuatan sesi pembayaran.';

                $payment->delete();

                throw new RuntimeException('Gagal memulai pembayaran Midtrans: '.$errorMessages);
            }

            $payment->update([
                'snap_token' => $snapToken,
            ]);

            return [
                'snap_token' => $snapToken,
                'order_id' => $orderId,
                'client_key' => $cfg['client_key'],
                'snap_js_url' => $cfg['snap_js_url'],
                'payment_id' => $payment->id,
            ];
        } catch (Throwable $e) {
            if ($payment->exists && empty($payment->snap_token)) {
                $payment->delete();
            }

            if ($e instanceof RuntimeException) {
                throw $e;
            }

            throw new RuntimeException('Tidak dapat terhubung ke gateway Midtrans: '.$e->getMessage(), 0, $e);
        }
    }

    /**
     * Proses webhook notifikasi pembayaran dari Midtrans dengan verifikasi SHA-512 & idempotensi.
     *
     * @param  array<string, mixed>  $payload
     * @return array{http_status: int, message: string, order_id: string|null, status: string}
     */
    public function handleWebhook(array $payload): array
    {
        $orderId = (string) ($payload['order_id'] ?? '');
        $statusCode = (string) ($payload['status_code'] ?? '');
        $grossAmount = (string) ($payload['gross_amount'] ?? '');
        $receivedSignature = (string) ($payload['signature_key'] ?? '');
        $transactionStatus = (string) ($payload['transaction_status'] ?? '');
        $fraudStatus = (string) ($payload['fraud_status'] ?? '');
        $transactionId = (string) ($payload['transaction_id'] ?? '');
        $paymentType = (string) ($payload['payment_type'] ?? '');

        if ($orderId === '' || $statusCode === '' || $grossAmount === '' || $receivedSignature === '') {
            return [
                'http_status' => 400,
                'message' => 'Payload notifikasi Midtrans tidak lengkap.',
                'order_id' => $orderId !== '' ? $orderId : null,
                'status' => 'invalid_payload',
            ];
        }

        $payment = Payment::withoutTenancy()
            ->with(['studentProfile.user', 'billPayments'])
            ->where('payment_number', $orderId)
            ->where('gateway_provider', 'midtrans')
            ->first();

        if (! $payment) {
            return [
                'http_status' => 404,
                'message' => 'Transaksi pembayaran tidak ditemukan.',
                'order_id' => $orderId,
                'status' => 'not_found',
            ];
        }

        $tenantId = $payment->tenant_id ? (string) $payment->tenant_id : null;
        $cfg = $this->configService->midtrans($tenantId);

        if ($cfg['server_key'] === '') {
            Log::warning('Midtrans webhook rejected: server key kosong untuk tenant', [
                'tenant_id' => $tenantId,
                'order_id' => $orderId,
            ]);

            return [
                'http_status' => 403,
                'message' => 'Server key Midtrans tidak terkonfigurasi.',
                'order_id' => $orderId,
                'status' => 'unconfigured',
            ];
        }

        $expectedSignature = hash('sha512', $orderId.$statusCode.$grossAmount.$cfg['server_key']);
        if (! hash_equals($expectedSignature, $receivedSignature)) {
            Log::warning('Midtrans webhook signature mismatch', [
                'tenant_id' => $tenantId,
                'order_id' => $orderId,
            ]);

            return [
                'http_status' => 403,
                'message' => 'Signature key Midtrans tidak valid.',
                'order_id' => $orderId,
                'status' => 'invalid_signature',
            ];
        }

        if ((int) round((float) $grossAmount) !== (int) round((float) $payment->amount)) {
            Log::warning('Midtrans webhook amount mismatch', [
                'tenant_id' => $tenantId,
                'order_id' => $orderId,
                'expected' => (int) round((float) $payment->amount),
                'received' => (int) round((float) $grossAmount),
            ]);

            return [
                'http_status' => 422,
                'message' => 'Nominal pembayaran tidak sesuai dengan tagihan.',
                'order_id' => $orderId,
                'status' => 'amount_mismatch',
            ];
        }

        $isSettled = $transactionStatus === 'settlement'
            || ($transactionStatus === 'capture' && ($fraudStatus === 'accept' || $fraudStatus === ''));

        $isFailed = in_array($transactionStatus, ['cancel', 'deny', 'expire'], true);

        $outcomeStatus = DB::transaction(function () use ($payment, $isSettled, $isFailed, $transactionId, $paymentType, $transactionStatus): string {
            /** @var Payment $lockedPayment */
            $lockedPayment = Payment::withoutTenancy()
                ->with('billPayments')
                ->lockForUpdate()
                ->findOrFail($payment->id);

            if ($lockedPayment->status === 'verified') {
                return 'already_verified';
            }

            if ($isSettled) {
                $mappedMethod = in_array($paymentType, ['bank_transfer', 'echannel', 'permata', 'bca_va', 'bni_va', 'bri_va'], true)
                    ? 'bank_transfer'
                    : 'qris';

                $lockedPayment->update([
                    'status' => 'verified',
                    'payment_method' => $mappedMethod,
                    'verified_at' => now(),
                    'reference_number' => $transactionId !== '' ? $transactionId : $lockedPayment->payment_number,
                    'gateway_transaction_id' => $transactionId !== '' ? $transactionId : null,
                    'gateway_payment_type' => $paymentType !== '' ? $paymentType : null,
                    'notes' => 'Pembayaran online terverifikasi otomatis via Midtrans ('.($paymentType !== '' ? $paymentType : 'snap').')',
                ]);

                foreach ($lockedPayment->billPayments as $bp) {
                    $bill = StudentBill::withoutTenancy()
                        ->lockForUpdate()
                        ->find($bp->student_bill_id);

                    if (! $bill) {
                        continue;
                    }

                    $newPaidAmount = min(
                        (float) $bill->amount,
                        (float) $bill->paid_amount + (float) $bp->amount_allocated
                    );
                    $billStatus = $newPaidAmount >= (float) $bill->amount ? 'paid' : 'partial';

                    $bill->update([
                        'paid_amount' => $newPaidAmount,
                        'status' => $billStatus,
                    ]);
                }

                return 'settled';
            }

            if ($isFailed && $lockedPayment->status === 'pending') {
                $lockedPayment->update([
                    'status' => 'rejected',
                    'gateway_transaction_id' => $transactionId !== '' ? $transactionId : $lockedPayment->gateway_transaction_id,
                    'gateway_payment_type' => $paymentType !== '' ? $paymentType : $lockedPayment->gateway_payment_type,
                    'notes' => "Pembayaran Midtrans {$transactionStatus}.",
                ]);

                return 'failed';
            }

            $lockedPayment->update([
                'gateway_transaction_id' => $transactionId !== '' ? $transactionId : $lockedPayment->gateway_transaction_id,
                'gateway_payment_type' => $paymentType !== '' ? $paymentType : $lockedPayment->gateway_payment_type,
            ]);

            return 'pending';
        });

        if ($outcomeStatus === 'settled') {
            $this->sendPaymentReceiptWhatsapp($payment, $tenantId);
        }

        return [
            'http_status' => 200,
            'message' => 'Notifikasi Midtrans berhasil diproses.',
            'order_id' => $orderId,
            'status' => $outcomeStatus,
        ];
    }

    protected function sendPaymentReceiptWhatsapp(Payment $payment, ?string $tenantId): void
    {
        $student = $payment->studentProfile;
        $parentPhone = $student?->parent_phone_wa ?: '';
        if (! $student || $parentPhone === '') {
            return;
        }

        $waCfg = $this->configService->starsender($tenantId);
        if (! $waCfg['enabled'] || ! $waCfg['send_payment_receipt']) {
            return;
        }

        $amountFormatted = number_format((float) $payment->amount, 0, ',', '.');
        $body = "*KONFIRMASI PEMBAYARAN SEKOLAH*\n\n"
            ."Terima kasih, pembayaran tagihan atas nama *{$student->full_name}* sebesar *Rp {$amountFormatted}* telah diterima secara otomatis.\n"
            ."No. Referensi: *{$payment->payment_number}*\n\n"
            .'_SIAKAD & Sistem Keuangan Sekolah_';

        $this->starsenderService->sendText($parentPhone, $body, $tenantId);
    }
}
