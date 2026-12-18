<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Plan;
use App\Models\StudentProfile;
use App\Models\Subscription;
use App\Models\TeacherProfile;
use App\Models\Tenant;
use Illuminate\Support\Carbon;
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
}
