<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Invoice;
use App\Models\Payment;
use App\Models\Plan;
use App\Models\PpdbRegistration;
use App\Models\SchoolAnnouncement;
use App\Models\SchoolGuestbookEntry;
use App\Models\SchoolMeeting;
use App\Models\SchoolWebsite;
use App\Models\StudentImport;
use App\Models\StudentProfile;
use App\Models\Subscription;
use App\Models\TeacherProfile;
use App\Models\Tenant;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

class TenantSubscriptionService
{
    public function resolveTenant(?Tenant $tenant = null): ?Tenant
    {
        if ($tenant !== null) {
            return $tenant;
        }

        if (function_exists('tenancy') && tenancy()->initialized) {
            $current = tenant();

            return $current instanceof Tenant ? $current : null;
        }

        return null;
    }

    public function latestSubscription(Tenant $tenant): ?Subscription
    {
        return Subscription::where('tenant_id', $tenant->getTenantKey())
            ->with('plan')
            ->latest('id')
            ->first();
    }

    public function resolvePlan(?Tenant $tenant = null): ?Plan
    {
        $resolved = $this->resolveTenant($tenant);
        if (! $resolved) {
            return null;
        }

        $subscription = $this->latestSubscription($resolved);
        if ($subscription?->plan instanceof Plan) {
            return $subscription->plan;
        }

        if (! empty($resolved->plan_id)) {
            return Plan::find($resolved->plan_id);
        }

        return null;
    }

    /**
     * Evaluasi status masa aktif / trial langganan sekolah saat ini.
     *
     * Sekolah lama atau tenant uji tanpa Subscription maupun `trial_ends_at`
     * dianggap tidak terkena pembatasan (`enforced: false`) agar kompatibel penuh.
     *
     * @return array{
     *     enforced: bool,
     *     active: bool,
     *     state: string,
     *     reason: string|null,
     *     plan_name: string|null,
     *     expires_at: Carbon|null,
     *     days_remaining: int|null,
     *     max_students: int|null,
     *     max_teachers: int|null,
     *     max_storage_mb: int|null,
     *     active_students: int,
     *     active_teachers: int
     * }
     */
    public function summary(?Tenant $tenant = null): array
    {
        $resolved = $this->resolveTenant($tenant);
        if (! $resolved) {
            return [
                'enforced' => false,
                'active' => true,
                'state' => 'central',
                'reason' => null,
                'plan_name' => null,
                'expires_at' => null,
                'days_remaining' => null,
                'max_students' => null,
                'max_teachers' => null,
                'max_storage_mb' => null,
                'active_students' => StudentProfile::where('academic_status', 'active')->count(),
                'active_teachers' => TeacherProfile::count(),
            ];
        }

        $tenantKey = (string) $resolved->getTenantKey();
        $subscription = $this->latestSubscription($resolved);
        $plan = $subscription?->plan instanceof Plan
            ? $subscription->plan
            : (! empty($resolved->plan_id) ? Plan::find($resolved->plan_id) : null);

        $activeStudents = StudentProfile::withoutTenancy()
            ->where('tenant_id', $tenantKey)
            ->where(function ($q): void {
                $q->where('academic_status', 'active')
                    ->orWhereNull('academic_status');
            })
            ->count();

        $activeTeachers = TeacherProfile::withoutTenancy()
            ->where('tenant_id', $tenantKey)
            ->count();

        $enforced = false;
        $active = true;
        $state = 'unconfigured';
        $reason = null;
        $expiresAt = null;

        if ($subscription instanceof Subscription) {
            $enforced = true;
            $active = $subscription->isValid();
            $expiresAt = $subscription->status === 'trial'
                ? ($subscription->trial_ends_at ?? $subscription->ends_at)
                : $subscription->ends_at;

            if ($active) {
                $state = $subscription->status === 'trial' ? 'trial' : 'active';
            } else {
                $state = $subscription->status === 'cancelled'
                    ? 'cancelled'
                    : ($subscription->status === 'past_due' ? 'past_due' : 'expired');
                $reason = match ($state) {
                    'cancelled' => 'Langganan sekolah ini telah dibatalkan.',
                    'past_due' => 'Tagihan langganan sekolah melewati jatuh tempo.',
                    default => $subscription->status === 'trial'
                        ? 'Masa uji coba (Free Trial) sekolah telah berakhir.'
                        : 'Masa aktif paket langganan sekolah telah berakhir.',
                };
            }
        } elseif ($resolved->trial_ends_at !== null) {
            $enforced = true;
            $expiresAt = Carbon::parse($resolved->trial_ends_at);
            $active = $expiresAt->isFuture();
            $state = $active ? 'trial' : 'expired';
            if (! $active) {
                $reason = 'Masa uji coba (Free Trial) sekolah telah berakhir pada '.$expiresAt->translatedFormat('d F Y').'.';
            }
        }

        $daysRemaining = $expiresAt ? (int) now()->startOfDay()->diffInDays($expiresAt->copy()->startOfDay(), false) : null;

        return [
            'enforced' => $enforced,
            'active' => $active,
            'state' => $state,
            'reason' => $reason,
            'plan_name' => $plan?->name,
            'expires_at' => $expiresAt,
            'days_remaining' => $daysRemaining,
            'max_students' => ($plan && (int) $plan->max_students > 0) ? (int) $plan->max_students : null,
            'max_teachers' => ($plan && (int) $plan->max_teachers > 0) ? (int) $plan->max_teachers : null,
            'max_storage_mb' => ($plan && (int) $plan->max_storage_mb > 0) ? (int) $plan->max_storage_mb : null,
            'active_students' => $activeStudents,
            'active_teachers' => $activeTeachers,
        ];
    }

    public function remainingStudentQuota(?Tenant $tenant = null): ?int
    {
        $summary = $this->summary($tenant);
        if ($summary['max_students'] === null) {
            return null;
        }

        return max(0, $summary['max_students'] - $summary['active_students']);
    }

    public function remainingTeacherQuota(?Tenant $tenant = null): ?int
    {
        $summary = $this->summary($tenant);
        if ($summary['max_teachers'] === null) {
            return null;
        }

        return max(0, $summary['max_teachers'] - $summary['active_teachers']);
    }

    public function assertCanAddStudents(int $additional = 1, ?Tenant $tenant = null, string $errorKey = 'quota'): void
    {
        $summary = $this->summary($tenant);
        if ($summary['max_students'] === null) {
            return;
        }

        if ($summary['max_students'] < $summary['active_students'] + $additional) {
            $planLabel = $summary['plan_name'] ? "paket {$summary['plan_name']} " : '';
            throw ValidationException::withMessages([
                $errorKey => "Kuota siswa aktif {$planLabel}telah penuh ({$summary['active_students']}/{$summary['max_students']} siswa). Upgrade paket langganan untuk menambah siswa baru.",
            ]);
        }
    }

    public function assertCanAddTeachers(int $additional = 1, ?Tenant $tenant = null, string $errorKey = 'quota'): void
    {
        $summary = $this->summary($tenant);
        if ($summary['max_teachers'] === null) {
            return;
        }

        if ($summary['max_teachers'] < $summary['active_teachers'] + $additional) {
            $planLabel = $summary['plan_name'] ? "paket {$summary['plan_name']} " : '';
            throw ValidationException::withMessages([
                $errorKey => "Kuota guru/PTK {$planLabel}telah penuh ({$summary['active_teachers']}/{$summary['max_teachers']} guru). Upgrade paket langganan untuk menambah guru baru.",
            ]);
        }
    }

    /**
     * Hitung total pemakaian penyimpanan (byte & MB) untuk berkas milik sekolah ini.
     *
     * @return array{used_bytes: int, used_mb: float, max_storage_mb: int|null}
     */
    public function storageUsage(?Tenant $tenant = null): array
    {
        $resolved = $this->resolveTenant($tenant);
        $summary = $this->summary($resolved);
        $maxStorageMb = $summary['max_storage_mb'];

        if (! $resolved) {
            return [
                'used_bytes' => 0,
                'used_mb' => 0.0,
                'max_storage_mb' => $maxStorageMb,
            ];
        }

        $tenantKey = (string) $resolved->getTenantKey();
        $diskCandidates = [
            'public' => [],
            'local' => [],
            'secure' => [],
        ];

        foreach (SchoolWebsite::withoutTenancy()->where('tenant_id', $tenantKey)->get(['logo_path', 'hero_image_path', 'principal_photo_path']) as $site) {
            foreach (['logo_path', 'hero_image_path', 'principal_photo_path'] as $col) {
                $path = $site->{$col};
                if (is_string($path) && $path !== '') {
                    $diskCandidates['public'][] = $path;
                }
            }
        }

        foreach (SchoolAnnouncement::withoutTenancy()->where('tenant_id', $tenantKey)->whereNotNull('cover_image')->pluck('cover_image') as $path) {
            if (is_string($path) && $path !== '') {
                $diskCandidates['public'][] = $path;
            }
        }

        foreach (StudentProfile::withoutTenancy()->where('tenant_id', $tenantKey)->whereNotNull('photo_path')->pluck('photo_path') as $path) {
            if (is_string($path) && $path !== '') {
                $diskCandidates['local'][] = $path;
                $diskCandidates['public'][] = $path;
            }
        }

        foreach (PpdbRegistration::withoutTenancy()->where('tenant_id', $tenantKey)->whereNotNull('documents')->pluck('documents') as $docs) {
            if (is_array($docs)) {
                foreach ($docs as $path) {
                    if (is_string($path) && $path !== '') {
                        $diskCandidates['local'][] = $path;
                        $diskCandidates['public'][] = $path;
                    }
                }
            }
        }

        foreach (SchoolGuestbookEntry::withoutTenancy()->where('tenant_id', $tenantKey)->whereNotNull('photo_path')->pluck('photo_path') as $path) {
            if (is_string($path) && $path !== '') {
                $diskCandidates['local'][] = $path;
            }
        }

        foreach (Payment::withoutTenancy()->where('tenant_id', $tenantKey)->whereNotNull('proof_document')->pluck('proof_document') as $path) {
            if (is_string($path) && $path !== '') {
                $diskCandidates['secure'][] = $path;
                $diskCandidates['local'][] = $path;
            }
        }

        foreach (SchoolMeeting::withoutTenancy()->where('tenant_id', $tenantKey)->get(['photos', 'attachments']) as $meeting) {
            if (is_array($meeting->photos)) {
                foreach ($meeting->photos as $path) {
                    if ($path !== '') {
                        $diskCandidates['local'][] = $path;
                        $diskCandidates['public'][] = $path;
                    }
                }
            }
            if (is_array($meeting->attachments)) {
                foreach ($meeting->attachments as $att) {
                    $path = $att['path'] ?? '';
                    if ($path !== '') {
                        $diskCandidates['local'][] = $path;
                        $diskCandidates['public'][] = $path;
                    }
                }
            }
        }

        foreach (StudentImport::withoutTenancy()->where('tenant_id', $tenantKey)->whereNotNull('path')->pluck('path') as $path) {
            if (is_string($path) && $path !== '') {
                $diskCandidates['secure'][] = $path;
            }
        }

        foreach (Invoice::where('tenant_id', $tenantKey)->whereNotNull('proof_path')->pluck('proof_path') as $path) {
            if (is_string($path) && $path !== '') {
                $diskCandidates['secure'][] = $path;
            }
        }

        $previousTenant = (function_exists('tenancy') && tenancy()->initialized && tenant() instanceof Tenant)
            ? tenant()
            : null;
        $switchedTenancy = false;

        if ($previousTenant === null || (string) $previousTenant->getTenantKey() !== $tenantKey) {
            tenancy()->initialize($resolved);
            $switchedTenancy = true;
        }

        $usedBytes = 0;
        $counted = [];

        try {
            foreach ($diskCandidates as $diskName => $paths) {
                $disk = Storage::disk($diskName);
                foreach (array_unique($paths) as $path) {
                    $normalized = ltrim($path, '/');
                    if ($normalized === '' || isset($counted[$diskName.':'.$normalized])) {
                        continue;
                    }

                    if ($disk->exists($normalized)) {
                        $usedBytes += (int) $disk->size($normalized);
                        $counted[$diskName.':'.$normalized] = true;
                    }
                }
            }
        } finally {
            if ($switchedTenancy) {
                if ($previousTenant instanceof Tenant) {
                    tenancy()->initialize($previousTenant);
                } else {
                    tenancy()->end();
                }
            }
        }

        return [
            'used_bytes' => $usedBytes,
            'used_mb' => round($usedBytes / (1024 * 1024), 2),
            'max_storage_mb' => $maxStorageMb,
        ];
    }

    public function assertCanStoreBytes(int $incomingBytes, string $errorKey = 'file', ?Tenant $tenant = null): void
    {
        if ($incomingBytes <= 0) {
            return;
        }

        $usage = $this->storageUsage($tenant);
        if ($usage['max_storage_mb'] === null) {
            return;
        }

        $limitBytes = $usage['max_storage_mb'] * 1024 * 1024;
        if (($usage['used_bytes'] + $incomingBytes) > $limitBytes) {
            throw ValidationException::withMessages([
                $errorKey => "Kuota penyimpanan sekolah telah penuh ({$usage['used_mb']} MB / {$usage['max_storage_mb']} MB). Hapus berkas lama atau upgrade paket langganan.",
            ]);
        }
    }

    /**
     * Aktifkan atau perpanjang langganan sekolah saat invoice SaaS lunas.
     */
    public function activateFromInvoice(Invoice $invoice, ?int $verifiedByUserId = null): Invoice
    {
        return DB::transaction(function () use ($invoice, $verifiedByUserId): Invoice {
            $locked = Invoice::whereKey($invoice->id)->lockForUpdate()->firstOrFail();

            if ($locked->status === 'paid') {
                return $locked;
            }

            $tenant = Tenant::findOrFail($locked->tenant_id);
            $cycle = $locked->billing_cycle === 'yearly' ? 'yearly' : 'monthly';
            $currentSub = $this->latestSubscription($tenant);

            $currentEndsAt = ($currentSub && $currentSub->ends_at)
                ? Carbon::parse($currentSub->ends_at)
                : null;
            $baseDate = ($currentSub && $currentSub->status === 'active' && $currentEndsAt && $currentEndsAt->isFuture())
                ? $currentEndsAt->copy()
                : now();

            $newEndsAt = $cycle === 'yearly'
                ? $baseDate->addYear()->endOfDay()
                : $baseDate->addMonth()->endOfDay();

            $locked->update([
                'status' => 'paid',
                'paid_at' => now(),
                'verified_by' => $verifiedByUserId ?? $locked->verified_by,
            ]);

            $tenant->update([
                'plan_id' => $locked->plan_id,
                'trial_ends_at' => $newEndsAt,
            ]);

            $subPayload = [
                'plan_id' => $locked->plan_id,
                'status' => 'active',
                'billing_cycle' => $cycle,
                'starts_at' => $currentSub?->starts_at ?? now(),
                'ends_at' => $newEndsAt,
                'cancelled_at' => null,
                'last_reminder_sent_at' => null,
                'last_reminder_days' => null,
            ];

            if ($currentSub) {
                $currentSub->update($subPayload);
            } else {
                Subscription::create([
                    'tenant_id' => $tenant->getTenantKey(),
                    ...$subPayload,
                ]);
            }

            return $locked->fresh(['tenant', 'plan']) ?? $locked;
        });
    }
}
