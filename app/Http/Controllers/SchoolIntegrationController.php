<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\SchoolIntegrationSetting;
use App\Services\IntegrationConfigService;
use App\Services\StarsenderService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SchoolIntegrationController extends Controller
{
    public function __construct(
        protected IntegrationConfigService $configService,
        protected StarsenderService $starsenderService
    ) {}

    /**
     * Halaman Pengaturan Integrasi WhatsApp (Starsender) & Payment Gateway (Midtrans).
     */
    public function index(Request $request): Response
    {
        $tenantId = $this->configService->resolveTenantId();
        $setting = $this->configService->forTenant($tenantId);
        $effectiveWa = $this->configService->starsender($tenantId);
        $effectiveMidtrans = $this->configService->midtrans($tenantId);

        $customWaKey = (string) ($setting?->starsender_api_key ?? '');
        $customServerKey = (string) ($setting?->midtrans_server_key ?? '');

        return Inertia::render('Settings/Integrations', [
            'settings' => [
                'starsender_enabled' => $effectiveWa['enabled'],
                'starsender_api_key_masked' => IntegrationConfigService::maskSecret($customWaKey),
                'has_starsender_custom_key' => $customWaKey !== '',
                'has_platform_starsender' => trim((string) config('services.starsender.api_key', '')) !== '',
                'starsender_source' => $effectiveWa['source'],
                'starsender_send_attendance_alert' => $effectiveWa['send_attendance_alert'],
                'starsender_send_payment_receipt' => $effectiveWa['send_payment_receipt'],

                'midtrans_enabled' => $effectiveMidtrans['enabled'],
                'midtrans_is_production' => $effectiveMidtrans['is_production'],
                'midtrans_merchant_id' => (string) ($setting?->midtrans_merchant_id ?? ''),
                'midtrans_client_key' => (string) ($setting?->midtrans_client_key ?? ''),
                'midtrans_server_key_masked' => IntegrationConfigService::maskSecret($customServerKey),
                'has_midtrans_custom_key' => $customServerKey !== '',
                'has_platform_midtrans' => trim((string) config('services.midtrans.server_key', '')) !== ''
                    && trim((string) config('services.midtrans.client_key', '')) !== '',
                'midtrans_source' => $effectiveMidtrans['source'],
            ],
            'webhookUrl' => url('/api/v1/webhooks/midtrans'),
            'flashStatus' => $request->session()->get('status'),
        ]);
    }

    /**
     * Simpan konfigurasi Starsender & Midtrans untuk sekolah aktif.
     */
    public function update(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'starsender_enabled' => ['required', 'boolean'],
            'starsender_api_key' => ['nullable', 'string', 'max:255'],
            'clear_starsender_api_key' => ['nullable', 'boolean'],
            'starsender_send_attendance_alert' => ['required', 'boolean'],
            'starsender_send_payment_receipt' => ['required', 'boolean'],

            'midtrans_enabled' => ['required', 'boolean'],
            'midtrans_is_production' => ['required', 'boolean'],
            'midtrans_merchant_id' => ['nullable', 'string', 'max:80'],
            'midtrans_client_key' => ['nullable', 'string', 'max:120'],
            'midtrans_server_key' => ['nullable', 'string', 'max:255'],
            'clear_midtrans_server_key' => ['nullable', 'boolean'],
        ]);

        $tenantId = $this->configService->resolveTenantId();

        $setting = $tenantId !== null
            ? SchoolIntegrationSetting::withoutTenancy()->firstOrNew(['tenant_id' => $tenantId])
            : (SchoolIntegrationSetting::first() ?? new SchoolIntegrationSetting);

        if ($tenantId !== null && ! $setting->exists) {
            $setting->tenant_id = $tenantId;
        }

        $setting->starsender_enabled = (bool) $validated['starsender_enabled'];
        $setting->starsender_send_attendance_alert = (bool) $validated['starsender_send_attendance_alert'];
        $setting->starsender_send_payment_receipt = (bool) $validated['starsender_send_payment_receipt'];

        if (! empty($validated['clear_starsender_api_key'])) {
            $setting->starsender_api_key = null;
        } elseif (! empty($validated['starsender_api_key'])) {
            $setting->starsender_api_key = trim((string) $validated['starsender_api_key']);
        }

        $setting->midtrans_enabled = (bool) $validated['midtrans_enabled'];
        $setting->midtrans_is_production = (bool) $validated['midtrans_is_production'];
        $setting->midtrans_merchant_id = ! empty($validated['midtrans_merchant_id'])
            ? trim((string) $validated['midtrans_merchant_id'])
            : null;
        $setting->midtrans_client_key = ! empty($validated['midtrans_client_key'])
            ? trim((string) $validated['midtrans_client_key'])
            : null;

        if (! empty($validated['clear_midtrans_server_key'])) {
            $setting->midtrans_server_key = null;
        } elseif (! empty($validated['midtrans_server_key'])) {
            $setting->midtrans_server_key = trim((string) $validated['midtrans_server_key']);
        }

        $setting->save();

        return back()->with('status', 'Pengaturan integrasi Starsender & Midtrans berhasil disimpan.');
    }

    /**
     * Uji coba pengiriman pesan WhatsApp melalui Starsender.
     */
    public function testStarsender(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'phone' => ['required', 'string', 'min:8', 'max:25'],
            'message' => ['nullable', 'string', 'max:500'],
            'api_key' => ['nullable', 'string', 'max:255'],
        ]);

        $tenantId = $this->configService->resolveTenantId();
        $body = ! empty($validated['message'])
            ? trim((string) $validated['message'])
            : 'Uji coba koneksi Starsender WhatsApp Gateway dari SIAKAD Sekolah berhasil.';

        $overrideKey = ! empty($validated['api_key']) ? trim((string) $validated['api_key']) : null;
        $result = $this->starsenderService->sendText((string) $validated['phone'], $body, $tenantId, $overrideKey);

        if (! $result['success']) {
            return back()->withErrors([
                'test_phone' => $result['message'],
            ]);
        }

        return back()->with('status', 'Uji kirim pesan WhatsApp Starsender berhasil: '.$result['message']);
    }
}
