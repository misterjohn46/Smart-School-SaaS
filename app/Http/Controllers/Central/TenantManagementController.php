<?php

declare(strict_types=1);

namespace App\Http\Controllers\Central;

use App\Http\Controllers\Controller;
use App\Models\Plan;
use App\Models\Subscription;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Permission\Models\Role;

class TenantManagementController extends Controller
{
    public function index(Request $request): Response
    {
        $search = $request->input('search');

        $query = Tenant::with(['domains', 'activeSubscription.plan']);

        if (! empty($search)) {
            $query->where(function ($q) use ($search) {
                $q->where('school_name', 'like', "%{$search}%")
                    ->orWhere('npsn', 'like', "%{$search}%")
                    ->orWhere('admin_email', 'like', "%{$search}%")
                    ->orWhere('admin_name', 'like', "%{$search}%");
            });
        }

        $tenants = $query->orderBy('created_at', 'desc')->paginate(15)->withQueryString();

        // Agregasi Ringkasan Platform SaaS
        $now = now();
        $totalTenants = Tenant::count();
        $activeTrials = Tenant::whereNotNull('trial_ends_at')->where('trial_ends_at', '>', $now)->count();
        $expiredTrials = Tenant::whereNotNull('trial_ends_at')->where('trial_ends_at', '<=', $now)->count();

        $plans = Plan::orderBy('price_monthly')->get();

        return Inertia::render('Central/Tenants/Index', [
            'tenants' => $tenants,
            'plans' => $plans,
            'centralDomain' => config('tenancy.central_domains.0', 'localhost'),
            'vpsIp' => (string) (config('app.vps_ip') ?: request()->server('SERVER_ADDR') ?: '38.47.176.199'),
            'filters' => [
                'search' => $search,
            ],
            'stats' => [
                'total_tenants' => $totalTenants,
                'active_trials' => $activeTrials,
                'expired_trials' => $expiredTrials,
            ],
            'flash' => [
                'credentials' => session('credentials'),
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'school_name' => ['required', 'string', 'max:150'],
            'npsn' => ['required', 'string', 'max:20', 'unique:tenants,npsn'],
            'subdomain' => ['required', 'string', 'max:50', 'alpha_dash'],
            'admin_name' => ['required', 'string', 'max:100'],
            'admin_email' => ['required', 'email', 'max:100'],
            'admin_phone' => ['nullable', 'string', 'max:30'],
            'trial_days' => ['nullable', 'integer', 'min:1', 'max:365'],
            'plan_id' => ['nullable', 'integer', 'exists:plans,id'],
            'subscription_status' => ['nullable', Rule::in(['trial', 'active'])],
        ]);

        $trialDays = (int) ($validated['trial_days'] ?? 14);
        $plan = ! empty($validated['plan_id'])
            ? Plan::find($validated['plan_id'])
            : Plan::where('is_active', true)->orderBy('price_monthly')->first();
        $subscriptionStatus = $validated['subscription_status'] ?? 'trial';
        $expiryAt = now()->addDays($trialDays)->endOfDay();

        $tenant = new Tenant([
            'school_name' => $validated['school_name'],
            'npsn' => $validated['npsn'],
            'admin_name' => $validated['admin_name'],
            'admin_email' => $validated['admin_email'],
            'admin_phone' => $validated['admin_phone'] ?? null,
            'plan_id' => $plan?->id,
            'trial_ends_at' => $expiryAt,
        ]);

        $centralDomain = config('tenancy.central_domains.0', 'localhost');
        $tenant->requestedDomain = strtolower($validated['subdomain']).'.'.$centralDomain;
        $tenant->save();

        if ($plan) {
            Subscription::create([
                'tenant_id' => $tenant->getTenantKey(),
                'plan_id' => $plan->id,
                'status' => $subscriptionStatus,
                'billing_cycle' => 'monthly',
                'trial_ends_at' => $subscriptionStatus === 'trial' ? $expiryAt : null,
                'starts_at' => now(),
                'ends_at' => $expiryAt,
            ]);
        }

        $generatedPassword = $tenant->generatedAdminPassword ?? 'password';

        return redirect()->route('central.tenants.index')->with([
            'success' => "Sekolah {$tenant->school_name} berhasil didaftarkan!",
            'credentials' => [
                'school_name' => $tenant->school_name,
                'npsn' => $tenant->npsn,
                'admin_name' => $tenant->admin_name,
                'admin_email' => $tenant->admin_email,
                'admin_password' => $generatedPassword,
                'subdomain' => $tenant->domains()->first()?->domain ?? $tenant->requestedDomain,
                'login_url' => url('/login'),
            ],
        ]);
    }

    public function update(Request $request, string $id): RedirectResponse
    {
        $tenant = Tenant::findOrFail($id);

        $validated = $request->validate([
            'school_name' => ['required', 'string', 'max:150'],
            'admin_name' => ['required', 'string', 'max:100'],
            'admin_phone' => ['nullable', 'string', 'max:30'],
            'trial_ends_at' => ['nullable', 'date'],
            'plan_id' => ['nullable', 'integer', 'exists:plans,id'],
            'subscription_status' => ['nullable', Rule::in(['trial', 'active', 'past_due', 'cancelled', 'expired'])],
            'ends_at' => ['nullable', 'date'],
        ]);

        $tenantUpdate = [
            'school_name' => $validated['school_name'],
            'admin_name' => $validated['admin_name'],
            'admin_phone' => $validated['admin_phone'] ?? null,
            'trial_ends_at' => ! empty($validated['trial_ends_at'])
                ? Carbon::parse($validated['trial_ends_at'])->endOfDay()
                : $tenant->trial_ends_at,
        ];
        if (! empty($validated['plan_id'])) {
            $tenantUpdate['plan_id'] = (int) $validated['plan_id'];
        }
        $tenant->update($tenantUpdate);

        $latestSub = Subscription::where('tenant_id', $tenant->getTenantKey())->latest('id')->first();
        $resolvedPlanId = ! empty($validated['plan_id'])
            ? (int) $validated['plan_id']
            : ($latestSub?->plan_id ?? $tenant->plan_id ?? Plan::orderBy('price_monthly')->value('id'));

        $touchesSubscription = array_key_exists('plan_id', $validated)
            || array_key_exists('subscription_status', $validated)
            || array_key_exists('ends_at', $validated);

        if ($touchesSubscription && $resolvedPlanId) {
            $status = $validated['subscription_status'] ?? $latestSub?->status ?? 'trial';
            $endsAt = ! empty($validated['ends_at'])
                ? Carbon::parse($validated['ends_at'])->endOfDay()
                : ($status === 'trial' && ! empty($validated['trial_ends_at'])
                    ? Carbon::parse($validated['trial_ends_at'])->endOfDay()
                    : $latestSub?->ends_at);
            $trialEndsAt = $status === 'trial'
                ? (! empty($validated['trial_ends_at']) ? Carbon::parse($validated['trial_ends_at'])->endOfDay() : ($endsAt ?? $tenant->trial_ends_at))
                : $latestSub?->trial_ends_at;

            $payload = [
                'plan_id' => $resolvedPlanId,
                'status' => $status,
                'billing_cycle' => $latestSub?->billing_cycle ?? 'monthly',
                'trial_ends_at' => $trialEndsAt,
                'starts_at' => $latestSub?->starts_at ?? now(),
                'ends_at' => $endsAt,
                'cancelled_at' => $status === 'cancelled' ? ($latestSub?->cancelled_at ?? now()) : null,
            ];

            if ($latestSub) {
                $latestSub->update($payload);
            } else {
                Subscription::create([
                    'tenant_id' => $tenant->getTenantKey(),
                    ...$payload,
                ]);
            }
        }

        return redirect()->route('central.tenants.index')->with('success', "Data sekolah {$tenant->school_name} berhasil diperbarui.");
    }

    public function destroy(string $id): RedirectResponse
    {
        $tenant = Tenant::findOrFail($id);
        $schoolName = $tenant->school_name;

        // Hapus domain dan hapus record tenant
        $tenant->domains()->delete();
        $tenant->delete();

        return redirect()->route('central.tenants.index')->with('success', "Sekolah {$schoolName} berhasil dihapus dari sistem platform.");
    }

    public function syncAdmin(string $id): RedirectResponse
    {
        $tenant = Tenant::findOrFail($id);
        $role = Role::firstOrCreate(['name' => 'admin']);

        $user = User::withoutTenancy()
            ->where('tenant_id', $tenant->getTenantKey())
            ->where('email', $tenant->admin_email)
            ->first();

        $newPassword = Str::password(16, symbols: false);

        if (! $user) {
            $user = new User([
                'name' => $tenant->admin_name ?: 'Admin '.$tenant->school_name,
                'email' => $tenant->admin_email,
                'phone_number' => $tenant->admin_phone,
                'password' => Hash::make($newPassword),
                'is_active' => true,
            ]);
        } else {
            $user->fill([
                'name' => $tenant->admin_name ?: 'Admin '.$tenant->school_name,
                'phone_number' => $tenant->admin_phone,
                'password' => Hash::make($newPassword),
                'is_active' => true,
            ]);
        }

        $user->forceFill([
            'tenant_id' => $tenant->getTenantKey(),
            'email_verified_at' => $user->email_verified_at ?? now(),
        ])->save();

        $user->syncRoles([$role]);

        return redirect()->route('central.tenants.index')->with([
            'success' => "Akun admin untuk {$tenant->school_name} berhasil disinkronkan!",
            'credentials' => [
                'school_name' => $tenant->school_name,
                'npsn' => $tenant->npsn,
                'admin_name' => $tenant->admin_name,
                'admin_email' => $tenant->admin_email,
                'admin_password' => $newPassword,
                'subdomain' => $tenant->domains()->first()?->domain ?? '-',
                'login_url' => url('/login'),
            ],
        ]);
    }

    /**
     * Tambahkan Custom Domain atau Subdomain Tambahan untuk Sekolah.
     */
    public function storeDomain(Request $request, string $id): RedirectResponse
    {
        $tenant = Tenant::findOrFail($id);

        $rawDomain = (string) $request->input('domain', '');
        $normalized = Str::lower(trim(preg_replace('#^https?://#i', '', $rawDomain) ?? ''));
        $normalized = rtrim(explode('/', $normalized)[0], '.');

        $centralDomains = array_map(
            static fn ($d): string => Str::lower((string) $d),
            (array) config('tenancy.central_domains', [])
        );

        Validator::make(
            ['domain' => $normalized],
            [
                'domain' => [
                    'required',
                    'string',
                    'max:255',
                    'regex:/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/',
                    Rule::notIn($centralDomains),
                    'unique:domains,domain',
                ],
            ],
            [
                'domain.regex' => 'Format domain tidak valid (contoh: sman1maju.sch.id atau portal.sman1maju.sch.id).',
                'domain.not_in' => 'Domain utama platform SaaS tidak dapat dipakai sebagai domain sekolah.',
                'domain.unique' => 'Domain tersebut sudah terdaftar oleh sekolah lain.',
            ]
        )->validate();

        $tenant->domains()->create([
            'domain' => $normalized,
        ]);

        return back()->with('success', "Domain '{$normalized}' berhasil ditautkan ke {$tenant->school_name}.");
    }

    /**
     * Hapus Domain Tertentu dari Sekolah (Minimal Sisakan 1 Domain Aktif).
     */
    public function destroyDomain(string $id, int|string $domainId): RedirectResponse
    {
        $tenant = Tenant::findOrFail($id);

        if ($tenant->domains()->count() <= 1) {
            return back()->withErrors([
                'domain' => 'Sekolah wajib memiliki minimal 1 domain aktif.',
            ]);
        }

        $domain = $tenant->domains()->whereKey($domainId)->firstOrFail();
        $domainName = $domain->domain;
        $domain->delete();

        return back()->with('success', "Domain '{$domainName}' berhasil dilepas dari {$tenant->school_name}.");
    }
}
