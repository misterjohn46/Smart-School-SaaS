<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\CbtExam;
use App\Models\CbtNode;
use App\Models\CbtSubmission;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class CbtDiagnosticsController extends Controller
{
    public function index(Request $request): Response
    {
        $tenantId = $this->resolveTenantId($request);
        $isSuperAdmin = (bool) $request->user()?->hasRole('super_admin');

        $nodesQuery = CbtNode::query()->orderByDesc('last_heartbeat_at')->orderBy('name');
        if (! $isSuperAdmin) {
            $nodesQuery->where(function ($q) use ($tenantId): void {
                if ($tenantId !== null) {
                    $q->where('tenant_id', $tenantId)->orWhereNull('tenant_id');
                } else {
                    $q->whereNull('tenant_id');
                }
            });
        }

        $now = Carbon::now();
        $nodes = $nodesQuery->get()->map(function (CbtNode $node) use ($now, $isSuperAdmin, $tenantId): array {
            $isOnline = $node->last_heartbeat_at && Carbon::parse($node->last_heartbeat_at)->diffInSeconds($now, false) <= 120;
            $effectiveStatus = $node->status === 'maintenance'
                ? 'maintenance'
                : ($isOnline ? ($node->current_active_students > 0 ? 'active' : 'idle') : 'offline');

            $canManage = $isSuperAdmin || ($tenantId !== null && $node->tenant_id === $tenantId) || ($tenantId === null && $node->tenant_id === null);

            return [
                'id' => $node->id,
                'name' => $node->name,
                'mode' => $node->mode ?? 'cloud',
                'ip_address' => $node->ip_address,
                'api_domain' => $node->api_domain,
                'token_preview' => $node->api_token,
                'max_concurrent_students' => (int) $node->max_concurrent_students,
                'current_active_students' => (int) $node->current_active_students,
                'cpu_usage' => $node->cpu_usage !== null ? (float) $node->cpu_usage : null,
                'memory_usage' => $node->memory_usage !== null ? (float) $node->memory_usage : null,
                'disk_free_mb' => $node->disk_free_mb !== null ? (int) $node->disk_free_mb : null,
                'status' => $effectiveStatus,
                'last_heartbeat_at' => $node->last_heartbeat_at?->diffForHumans(),
                'notes' => $node->notes,
                'is_global' => $node->tenant_id === null,
                'can_manage' => $canManage,
            ];
        })->values()->all();

        // Real server diagnostics
        $dbStart = microtime(true);
        DB::select('SELECT 1');
        $dbLatencyMs = round((microtime(true) - $dbStart) * 1000, 2);

        $diskBase = base_path();
        $diskFreeBytes = @disk_free_space($diskBase);
        $diskTotalBytes = @disk_total_space($diskBase);
        $diskFreeMb = $diskFreeBytes !== false ? (int) round($diskFreeBytes / 1048576) : null;
        $diskTotalMb = $diskTotalBytes !== false ? (int) round($diskTotalBytes / 1048576) : null;

        $memoryLimitRaw = (string) ini_get('memory_limit');
        $memoryLimitMb = $this->parseIniSizeToMb($memoryLimitRaw);
        $memoryUsageMb = round(memory_get_usage(true) / 1048576, 1);
        $memoryPeakMb = round(memory_get_peak_usage(true) / 1048576, 1);

        $opcacheStatus = function_exists('opcache_get_status') ? @opcache_get_status(false) : false;
        $opcacheEnabled = is_array($opcacheStatus) && ($opcacheStatus['opcache_enabled'] ?? false);

        // Live CBT load
        $ongoingExams = CbtExam::whereIn('status', ['published', 'ongoing'])->count();
        $activeStudents60s = CbtSubmission::where('status', 'in_progress')
            ->where('last_seen_at', '>=', Carbon::now()->subSeconds(60))
            ->count();
        $submissionsToday = CbtSubmission::whereDate('created_at', Carbon::today())->count();
        $violationsTotal = CbtSubmission::where('violations_count', '>', 0)->count();

        $exams = CbtExam::with(['bank.subject', 'classroom'])
            ->whereIn('status', ['published', 'ongoing', 'completed'])
            ->latest()
            ->take(30)
            ->get()
            ->map(fn (CbtExam $e): array => [
                'id' => $e->id,
                'hashid' => $e->hashid,
                'title' => $e->title,
                'token' => $e->token,
                'status' => $e->status,
                'subject' => $e->bank?->subject?->name ?? '-',
                'classroom' => $e->classroom?->name ?? 'Semua Kelas',
                'total_questions' => (int) ($e->bank?->total_questions ?? 0),
            ])
            ->values()
            ->all();

        return Inertia::render('Academic/Cbt/Diagnostics', [
            'diagnostics' => [
                'php_version' => PHP_VERSION,
                'laravel_version' => app()->version(),
                'memory_limit_raw' => $memoryLimitRaw,
                'memory_limit_mb' => $memoryLimitMb,
                'memory_usage_mb' => $memoryUsageMb,
                'memory_peak_mb' => $memoryPeakMb,
                'disk_free_mb' => $diskFreeMb,
                'disk_total_mb' => $diskTotalMb,
                'db_driver' => config('database.default'),
                'db_latency_ms' => $dbLatencyMs,
                'cache_driver' => config('cache.default'),
                'queue_driver' => config('queue.default'),
                'opcache_enabled' => $opcacheEnabled,
                'server_time' => Carbon::now()->format('d M Y, H:i:s'),
            ],
            'load' => [
                'ongoing_exams' => $ongoingExams,
                'active_students' => $activeStudents60s,
                'submissions_today' => $submissionsToday,
                'with_violations' => $violationsTotal,
            ],
            'nodes' => $nodes,
            'exams' => $exams,
            'newNodeToken' => session('new_node_token'),
            'flashStatus' => session('status'),
        ]);
    }

    public function storeNode(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'mode' => ['required', 'in:cloud,semi_offline_lan'],
            'api_domain' => ['required', 'string', 'max:255'],
            'ip_address' => ['nullable', 'string', 'max:64'],
            'max_concurrent_students' => ['required', 'integer', 'min:10', 'max:50000'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $plainToken = 'cbt_'.Str::random(48);
        $tenantId = $this->resolveTenantId($request);

        CbtNode::create([
            'tenant_id' => $request->user()?->hasRole('super_admin') ? null : $tenantId,
            'name' => $validated['name'],
            'mode' => $validated['mode'],
            'api_domain' => rtrim($validated['api_domain'], '/'),
            'ip_address' => $validated['ip_address'] ?? null,
            'api_token' => substr($plainToken, 0, 10).'...'.substr($plainToken, -4),
            'api_token_hash' => hash('sha256', $plainToken),
            'max_concurrent_students' => (int) $validated['max_concurrent_students'],
            'current_active_students' => 0,
            'status' => 'offline',
            'notes' => $validated['notes'] ?? null,
        ]);

        return back()
            ->with('status', "Node CBT '{$validated['name']}' berhasil ditambahkan. Salin token API sekarang karena hanya ditampilkan sekali.")
            ->with('new_node_token', $plainToken);
    }

    public function rotateNodeToken(Request $request, int $id): RedirectResponse
    {
        $node = $this->resolveAuthorizedNode($request, $id);
        $plainToken = 'cbt_'.Str::random(48);

        $node->update([
            'api_token' => substr($plainToken, 0, 10).'...'.substr($plainToken, -4),
            'api_token_hash' => hash('sha256', $plainToken),
        ]);

        return back()
            ->with('status', "Token API untuk node '{$node->name}' berhasil diperbarui.")
            ->with('new_node_token', $plainToken);
    }

    public function destroyNode(Request $request, int $id): RedirectResponse
    {
        $node = $this->resolveAuthorizedNode($request, $id);
        $name = $node->name;
        $node->delete();

        return back()->with('status', "Node CBT '{$name}' berhasil dihapus.");
    }

    public function runCacheToolkit(Request $request): RedirectResponse
    {
        $action = (string) $request->input('action', 'cache_clear');

        match ($action) {
            'view_clear' => Artisan::call('view:clear'),
            'route_clear' => Artisan::call('route:clear'),
            'config_clear' => Artisan::call('config:clear'),
            default => Artisan::call('cache:clear'),
        };

        $label = match ($action) {
            'view_clear' => 'View cache',
            'route_clear' => 'Route cache',
            'config_clear' => 'Config cache',
            default => 'Application cache',
        };

        return back()->with('status', "{$label} berhasil dibersihkan.");
    }

    private function resolveAuthorizedNode(Request $request, int $id): CbtNode
    {
        $node = CbtNode::findOrFail($id);
        $user = $request->user();
        if ($user?->hasRole('super_admin')) {
            return $node;
        }

        $tenantId = $this->resolveTenantId($request);
        if ($tenantId !== null && $node->tenant_id !== $tenantId) {
            abort(403, 'Anda tidak berwenang mengelola node CBT ini.');
        }

        return $node;
    }

    private function resolveTenantId(Request $request): ?string
    {
        if (function_exists('tenant') && tenant()) {
            return (string) tenant()->getTenantKey();
        }

        $userTenant = $request->user()?->tenant_id;

        return is_string($userTenant) && $userTenant !== '' ? $userTenant : null;
    }

    private function parseIniSizeToMb(string $value): int
    {
        $trimmed = trim($value);
        if ($trimmed === '' || $trimmed === '-1') {
            return 0;
        }
        $unit = strtolower(substr($trimmed, -1));
        $num = (float) $trimmed;

        return (int) match ($unit) {
            'g' => round($num * 1024),
            'm' => round($num),
            'k' => round($num / 1024),
            default => round($num / 1048576),
        };
    }
}
