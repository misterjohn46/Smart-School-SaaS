<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\ResolvesSchoolIdentity;
use App\Services\TenantSubscriptionService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SubscriptionController extends Controller
{
    use ResolvesSchoolIdentity;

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
