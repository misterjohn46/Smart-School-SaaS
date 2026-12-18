<?php

namespace App\Http\Middleware;

use App\Enums\RoleName;
use App\Services\TenantSubscriptionService;
use Illuminate\Http\Request;
use Inertia\Middleware;
use Tighten\Ziggy\Ziggy;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();
        $isSchoolAdmin = $user ? $user->hasAnyRole([
            RoleName::Admin->value,
            RoleName::Headmaster->value,
            RoleName::Operator->value,
            RoleName::SuperAdmin->value,
            RoleName::Treasurer->value,
            RoleName::Staff->value,
        ]) : false;

        $isTeacher = $user ? (! $isSchoolAdmin && $user->hasRole(RoleName::Teacher->value)) : false;

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user ? array_merge($user->toArray(), [
                    'roles' => $user->getRoleNames()->toArray(),
                    'isTeacher' => $isTeacher,
                    'isAdmin' => $isSchoolAdmin,
                    'isStudent' => $user->hasRole(RoleName::Student->value),
                ]) : null,
            ],
            'flash' => [
                'status' => fn () => $request->session()->get('status'),
                'success' => fn () => $request->session()->get('success'),
                'warning' => fn () => $request->session()->get('warning'),
                'import_summary' => fn () => $request->session()->get('import_summary'),
                'created_credential' => fn () => $request->session()->get('created_credential'),
                'reset_credential' => fn () => $request->session()->get('reset_credential'),
            ],
            'tenantSubscription' => function () use ($user) {
                if (! $user || ! (function_exists('tenancy') && tenancy()->initialized)) {
                    return null;
                }

                $summary = app(TenantSubscriptionService::class)->summary();

                return [
                    'enforced' => $summary['enforced'],
                    'active' => $summary['active'],
                    'state' => $summary['state'],
                    'reason' => $summary['reason'],
                    'plan_name' => $summary['plan_name'],
                    'expires_at' => $summary['expires_at']?->toIso8601String(),
                    'days_remaining' => $summary['days_remaining'],
                    'max_students' => $summary['max_students'],
                    'max_teachers' => $summary['max_teachers'],
                    'active_students' => $summary['active_students'],
                    'active_teachers' => $summary['active_teachers'],
                ];
            },
            'ziggy' => fn () => [
                ...(new Ziggy)->toArray(),
                'location' => $request->url(),
            ],
        ];
    }
}
