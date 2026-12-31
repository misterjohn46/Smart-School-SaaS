<?php

declare(strict_types=1);

namespace App\Http\Controllers\Concerns;

use App\Models\SchoolWebsite;
use App\Models\Tenant;
use App\Models\User;

trait ResolvesSchoolIdentity
{
    /**
     * Ambil identitas resmi sekolah dari SchoolWebsite dengan fallback ke Tenant aktif.
     *
     * @return array{name: string, npsn: string, address: string, phone: string, email: string, principal_name: string}
     */
    protected function resolveSchoolIdentity(?User $user = null): array
    {
        $website = SchoolWebsite::first();
        $resolvedUser = $user ?? auth()->user();

        $tenant = (function_exists('tenant') && tenant())
            ? tenant()
            : ($resolvedUser?->tenant_id ? Tenant::find($resolvedUser->tenant_id) : Tenant::first());

        $tenantName = $tenant instanceof Tenant ? trim((string) ($tenant->name ?? '')) : '';
        $tenantNpsn = $tenant instanceof Tenant ? trim((string) ($tenant->npsn ?? '')) : '';
        $tenantAddress = $tenant instanceof Tenant ? trim((string) ($tenant->address ?? '')) : '';
        $tenantPhone = $tenant instanceof Tenant ? trim((string) ($tenant->admin_phone ?? '')) : '';
        $tenantEmail = $tenant instanceof Tenant ? trim((string) ($tenant->admin_email ?? '')) : '';

        return [
            'name' => trim((string) ($website?->school_name ?? '')) ?: ($tenantName !== '' ? $tenantName : (string) config('app.name', 'SIAKAD & LMS')),
            'npsn' => trim((string) ($website?->npsn ?? '')) ?: ($tenantNpsn !== '' ? $tenantNpsn : '-'),
            'address' => trim((string) ($website?->address ?? '')) ?: ($tenantAddress !== '' ? $tenantAddress : 'Alamat sekolah belum dikonfigurasi'),
            'phone' => trim((string) ($website?->phone ?? '')) ?: (trim((string) ($website?->whatsapp ?? '')) ?: ($tenantPhone !== '' ? $tenantPhone : '-')),
            'email' => trim((string) ($website?->email ?? '')) ?: ($tenantEmail !== '' ? $tenantEmail : ($resolvedUser?->email ?? '-')),
            'principal_name' => trim((string) ($website?->principal_name ?? '')) ?: 'Kepala Sekolah',
        ];
    }
}
