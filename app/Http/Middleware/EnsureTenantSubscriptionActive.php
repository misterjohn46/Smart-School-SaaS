<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use App\Enums\RoleName;
use App\Services\TenantSubscriptionService;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Menjaga akses operasional sekolah ketika masa trial / langganan SaaS berakhir.
 */
class EnsureTenantSubscriptionActive
{
    public function __construct(
        protected TenantSubscriptionService $subscriptionService
    ) {}

    public function handle(Request $request, Closure $next): Response
    {
        if (! function_exists('tenancy') || ! tenancy()->initialized) {
            return $next($request);
        }

        $user = $request->user();
        if (! $user || $user->hasRole(RoleName::SuperAdmin->value)) {
            return $next($request);
        }

        if ($request->routeIs('logout', 'login', 'subscription.expired', 'central.*')) {
            return $next($request);
        }

        $summary = $this->subscriptionService->summary();
        if (! $summary['enforced'] || $summary['active']) {
            return $next($request);
        }

        if ($request->expectsJson() && ! $request->hasHeader('X-Inertia')) {
            return response()->json([
                'success' => false,
                'message' => $summary['reason'] ?? 'Masa aktif langganan sekolah telah berakhir.',
                'subscription_state' => $summary['state'],
            ], 403);
        }

        return redirect()->route('subscription.expired');
    }
}
