<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\SchoolIntegrationSetting;

class IntegrationConfigService
{
    public function resolveTenantId(?string $tenantId = null): ?string
    {
        if ($tenantId !== null && $tenantId !== '') {
            return $tenantId;
        }

        if (function_exists('tenant') && tenant()) {
            return (string) tenant()->getTenantKey();
        }

        return null;
    }

    public function forTenant(?string $tenantId = null): ?SchoolIntegrationSetting
    {
        $resolvedTenantId = $this->resolveTenantId($tenantId);

        if ($resolvedTenantId !== null) {
            return SchoolIntegrationSetting::withoutTenancy()
                ->where('tenant_id', $resolvedTenantId)
                ->first();
        }

        return SchoolIntegrationSetting::withoutTenancy()
            ->whereNull('tenant_id')
            ->first();
    }

    /**
     * Ambil konfigurasi efektif Starsender untuk sekolah (dengan fallback .env platform).
     *
     * @return array{enabled: bool, api_key: string, base_url: string, send_attendance_alert: bool, send_payment_receipt: bool, source: string}
     */
    public function starsender(?string $tenantId = null): array
    {
        $setting = $this->forTenant($tenantId);
        $globalKey = trim((string) config('services.starsender.api_key', ''));
        $baseUrl = rtrim((string) config('services.starsender.base_url', 'https://api.starsender.online'), '/');
        $schoolKey = trim((string) ($setting?->starsender_api_key ?? ''));

        $effectiveKey = $schoolKey !== '' ? $schoolKey : $globalKey;
        $source = $schoolKey !== '' ? 'school' : ($globalKey !== '' ? 'platform' : 'none');

        $enabled = $setting
            ? ($setting->starsender_enabled && $effectiveKey !== '')
            : ($globalKey !== '');

        return [
            'enabled' => $enabled,
            'api_key' => $effectiveKey,
            'base_url' => $baseUrl !== '' ? $baseUrl : 'https://api.starsender.online',
            'send_attendance_alert' => $setting ? (bool) $setting->starsender_send_attendance_alert : true,
            'send_payment_receipt' => $setting ? (bool) $setting->starsender_send_payment_receipt : true,
            'source' => $source,
        ];
    }

    /**
     * Ambil konfigurasi efektif Midtrans Snap untuk sekolah (dengan fallback .env platform).
     *
     * @return array{enabled: bool, is_production: bool, merchant_id: string, client_key: string, server_key: string, snap_base_url: string, snap_js_url: string, source: string}
     */
    public function midtrans(?string $tenantId = null): array
    {
        $setting = $this->forTenant($tenantId);

        $globalMerchantId = trim((string) config('services.midtrans.merchant_id', ''));
        $globalClientKey = trim((string) config('services.midtrans.client_key', ''));
        $globalServerKey = trim((string) config('services.midtrans.server_key', ''));
        $globalIsProduction = (bool) config('services.midtrans.is_production', false);

        $schoolMerchantId = trim((string) ($setting?->midtrans_merchant_id ?? ''));
        $schoolClientKey = trim((string) ($setting?->midtrans_client_key ?? ''));
        $schoolServerKey = trim((string) ($setting?->midtrans_server_key ?? ''));

        $hasSchoolKeys = $schoolClientKey !== '' && $schoolServerKey !== '';
        $hasGlobalKeys = $globalClientKey !== '' && $globalServerKey !== '';

        $clientKey = $hasSchoolKeys ? $schoolClientKey : $globalClientKey;
        $serverKey = $hasSchoolKeys ? $schoolServerKey : $globalServerKey;
        $merchantId = $schoolMerchantId !== '' ? $schoolMerchantId : $globalMerchantId;
        $isProduction = $hasSchoolKeys
            ? (bool) $setting?->midtrans_is_production
            : $globalIsProduction;

        $source = $hasSchoolKeys ? 'school' : ($hasGlobalKeys ? 'platform' : 'none');

        $enabled = $setting
            ? ($setting->midtrans_enabled && $clientKey !== '' && $serverKey !== '')
            : $hasGlobalKeys;

        $snapBaseUrl = $isProduction
            ? 'https://app.midtrans.com/snap/v1/transactions'
            : 'https://app.sandbox.midtrans.com/snap/v1/transactions';

        $snapJsUrl = $isProduction
            ? 'https://app.midtrans.com/snap/snap.js'
            : 'https://app.sandbox.midtrans.com/snap/snap.js';

        return [
            'enabled' => $enabled,
            'is_production' => $isProduction,
            'merchant_id' => $merchantId,
            'client_key' => $clientKey,
            'server_key' => $serverKey,
            'snap_base_url' => $snapBaseUrl,
            'snap_js_url' => $snapJsUrl,
            'source' => $source,
        ];
    }

    public static function maskSecret(?string $secret): string
    {
        $val = trim((string) $secret);
        if ($val === '') {
            return '';
        }

        $len = mb_strlen($val);
        if ($len <= 8) {
            return str_repeat('*', $len);
        }

        return mb_substr($val, 0, 4).str_repeat('*', max(4, $len - 8)).mb_substr($val, -4);
    }
}
