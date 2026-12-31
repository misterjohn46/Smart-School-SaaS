<?php

declare(strict_types=1);

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Throwable;

class StarsenderService
{
    public function __construct(
        protected IntegrationConfigService $configService
    ) {}

    /**
     * Kirim pesan teks WhatsApp melalui Starsender V3 API (/api/send).
     *
     * @return array{success: bool, status: int|null, message: string}
     */
    public function sendText(
        string $to,
        string $body,
        ?string $tenantId = null,
        ?string $overrideApiKey = null
    ): array {
        $phone = $this->normalizePhone($to);
        if ($phone === '') {
            return [
                'success' => false,
                'status' => null,
                'message' => 'Nomor WhatsApp tujuan tidak valid atau kosong.',
            ];
        }

        $cfg = $this->configService->starsender($tenantId);
        $apiKey = trim((string) ($overrideApiKey ?? ''));

        if ($apiKey === '') {
            if (! $cfg['enabled'] || $cfg['api_key'] === '') {
                return [
                    'success' => false,
                    'status' => null,
                    'message' => 'Integrasi Starsender belum diaktifkan atau API key belum diisi.',
                ];
            }
            $apiKey = $cfg['api_key'];
        }

        $endpoint = $cfg['base_url'].'/api/send';

        try {
            $response = Http::timeout(8)
                ->withHeaders([
                    'Authorization' => $apiKey,
                    'Accept' => 'application/json',
                ])
                ->post($endpoint, [
                    'messageType' => 'text',
                    'to' => $phone,
                    'body' => $body,
                ]);

            $json = $response->json();
            $apiSuccess = is_array($json) && array_key_exists('success', $json)
                ? (bool) $json['success']
                : $response->successful();

            $ok = $response->successful() && $apiSuccess;
            $apiMessage = is_array($json) && isset($json['message'])
                ? (string) $json['message']
                : ($ok ? 'Pesan WhatsApp terkirim melalui Starsender.' : 'Gagal mengirim pesan WhatsApp.');

            Log::info('Starsender WhatsApp dispatch finished', [
                'tenant_id' => $this->configService->resolveTenantId($tenantId),
                'phone_masked' => $this->maskPhone($phone),
                'http_status' => $response->status(),
                'success' => $ok,
            ]);

            return [
                'success' => $ok,
                'status' => $response->status(),
                'message' => $apiMessage,
            ];
        } catch (Throwable $e) {
            Log::warning('Starsender WhatsApp dispatch exception', [
                'tenant_id' => $this->configService->resolveTenantId($tenantId),
                'phone_masked' => $this->maskPhone($phone),
                'error' => $e->getMessage(),
            ]);

            return [
                'success' => false,
                'status' => null,
                'message' => 'Koneksi ke server Starsender gagal: '.$e->getMessage(),
            ];
        }
    }

    public function normalizePhone(string $raw): string
    {
        $digits = preg_replace('/\D+/', '', trim($raw)) ?? '';
        if ($digits === '' || mb_strlen($digits) < 8) {
            return '';
        }

        if (str_starts_with($digits, '0')) {
            return '62'.substr($digits, 1);
        }

        return $digits;
    }

    protected function maskPhone(string $phone): string
    {
        if (mb_strlen($phone) <= 7) {
            return str_repeat('*', mb_strlen($phone));
        }

        return mb_substr($phone, 0, 4).str_repeat('*', 4).mb_substr($phone, -3);
    }
}
