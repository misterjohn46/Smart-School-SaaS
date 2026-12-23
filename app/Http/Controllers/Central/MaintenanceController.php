<?php

declare(strict_types=1);

namespace App\Http\Controllers\Central;

use App\Console\Commands\SslProvisionCommand;
use App\Http\Controllers\Controller;
use App\Models\Tenant;
use App\Services\ServerHealthService;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Stancl\Tenancy\Database\Models\Domain;
use Symfony\Component\HttpFoundation\StreamedResponse;

class MaintenanceController extends Controller
{
    public function index(ServerHealthService $health): Response
    {
        $disk = Storage::disk('secure');
        $backups = collect($disk->exists('backups') ? $disk->files('backups') : [])
            ->filter(fn (string $f): bool => preg_match('/\.(sql|sqlite|gz)$/i', $f) === 1)
            ->map(fn (string $path): array => [
                'filename' => basename($path),
                'size_kb' => (int) ceil($disk->size($path) / 1024),
                'created_at' => Carbon::createFromTimestamp($disk->lastModified($path))->format('d M Y, H:i'),
                'timestamp' => $disk->lastModified($path),
            ])
            ->sortByDesc('timestamp')
            ->values()
            ->all();

        $tenantNames = Tenant::query()->pluck('school_name', 'id');
        $domains = Domain::query()
            ->orderBy('domain')
            ->get()
            ->map(fn (Domain $d): array => [
                'id' => $d->id,
                'domain' => $d->domain,
                'tenant_name' => (string) ($tenantNames->get($d->tenant_id) ?? '-'),
            ])
            ->values()
            ->all();

        return Inertia::render('Central/Maintenance/Index', [
            'backups' => $backups,
            'installerChecks' => $this->buildInstallerChecks(),
            'domains' => $domains,
            'centralDomain' => (string) config('tenancy.central_domains.0', 'localhost'),
            'vpsIp' => (string) (config('app.vps_ip') ?: request()->server('SERVER_ADDR') ?: ''),
            'autoSslEnabled' => (bool) config('ssl.enabled', false),
            'autoSslDriver' => (string) config('ssl.driver', 'certbot'),
            'healthReport' => $health->runChecks(false),
            'alertChannels' => $health->channelStatus(),
            'flashStatus' => session('status'),
            'flashError' => session('error'),
        ]);
    }

    public function createBackup(): RedirectResponse
    {
        $exitCode = Artisan::call('db:backup', ['--keep' => 14]);
        $output = trim(Artisan::output());

        if ($exitCode !== 0) {
            return back()->with('error', $output !== '' ? $output : 'Gagal membuat backup database.');
        }

        return back()->with('status', $output !== '' ? $output : 'Backup database berhasil dibuat.');
    }

    public function downloadBackup(string $filename): StreamedResponse
    {
        $safe = basename($filename);
        if ($safe !== $filename || str_contains($safe, '..') || preg_match('/^[A-Za-z0-9_.\-]+\.(sql|sqlite|gz)$/i', $safe) !== 1) {
            abort(400, 'Nama file backup tidak valid.');
        }

        $path = "backups/{$safe}";
        $disk = Storage::disk('secure');
        if (! $disk->exists($path)) {
            abort(404, 'File backup tidak ditemukan.');
        }

        return $disk->download($path, $safe);
    }

    public function deleteBackup(string $filename): RedirectResponse
    {
        $safe = basename($filename);
        if ($safe !== $filename || str_contains($safe, '..') || preg_match('/^[A-Za-z0-9_.\-]+\.(sql|sqlite|gz)$/i', $safe) !== 1) {
            abort(400, 'Nama file backup tidak valid.');
        }

        $path = "backups/{$safe}";
        $disk = Storage::disk('secure');
        if ($disk->exists($path)) {
            $disk->delete($path);
        }

        return back()->with('status', "Backup '{$safe}' berhasil dihapus.");
    }

    public function runInstallerAction(Request $request): RedirectResponse
    {
        $action = (string) $request->input('action', '');

        try {
            match ($action) {
                'migrate' => Artisan::call('migrate', ['--force' => true]),
                'storage_link' => Artisan::call('storage:link'),
                'optimize_clear' => Artisan::call('optimize:clear'),
                default => throw new \InvalidArgumentException('Aksi setup tidak dikenali.'),
            };
        } catch (\Throwable $e) {
            return back()->with('error', 'Aksi setup gagal: '.$e->getMessage());
        }

        $label = match ($action) {
            'migrate' => 'Migrasi database selesai dijalankan.',
            'storage_link' => 'Symbolic link storage berhasil diperbarui.',
            default => 'Cache aplikasi berhasil dibersihkan.',
        };

        return back()->with('status', $label);
    }

    public function verifyDomain(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'domain' => ['required', 'string', 'max:253', 'regex:/^(?:[a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}$/'],
        ]);

        $domain = strtolower(trim($validated['domain']));
        $centralDomain = strtolower((string) config('tenancy.central_domains.0', ''));
        $vpsIp = trim((string) (config('app.vps_ip') ?: $request->server('SERVER_ADDR') ?: ''));

        $aRecords = @dns_get_record($domain, DNS_A) ?: [];
        $cnameRecords = @dns_get_record($domain, DNS_CNAME) ?: [];

        $ips = array_values(array_filter(array_map(fn (array $r): string => (string) ($r['ip'] ?? ''), $aRecords)));
        $cnames = array_values(array_filter(array_map(fn (array $r): string => strtolower(rtrim((string) ($r['target'] ?? ''), '.')), $cnameRecords)));

        $cnameMatched = $centralDomain !== '' && in_array($centralDomain, $cnames, true);
        $ipMatched = $vpsIp !== '' && in_array($vpsIp, $ips, true);
        $dnsReady = $cnameMatched || $ipMatched;

        $ssl = $this->checkSslCertificate($domain);

        return response()->json([
            'domain' => $domain,
            'expected_cname' => $centralDomain,
            'expected_ip' => $vpsIp,
            'a_records' => $ips,
            'cname_records' => $cnames,
            'dns_ready' => $dnsReady,
            'ssl' => $ssl,
            'certbot_command' => implode(' ', SslProvisionCommand::buildCommandArray($domain)),
            'auto_ssl_enabled' => (bool) config('ssl.enabled', false),
            'is_registered' => Domain::query()->where('domain', $domain)->exists(),
        ]);
    }

    public function provisionSsl(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'domain' => ['required', 'string', 'max:253', 'regex:/^(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}$/'],
        ]);

        $domain = strtolower(trim($validated['domain']));
        if (! Domain::query()->where('domain', $domain)->exists()) {
            return response()->json([
                'provisioned' => false,
                'message' => "Domain '{$domain}' belum terdaftar pada sekolah mitra.",
            ], 422);
        }

        $commandStr = implode(' ', SslProvisionCommand::buildCommandArray($domain));

        if (! (bool) config('ssl.enabled', false)) {
            return response()->json([
                'provisioned' => false,
                'message' => 'Auto-SSL otomatis belum diaktifkan di server (AUTO_SSL_ENABLED=false). Jalankan perintah Certbot berikut di VPS atau aktifkan AUTO_SSL_ENABLED=true di file .env.',
                'certbot_command' => $commandStr,
                'sudoers_hint' => 'www-data ALL=(ALL) NOPASSWD: '.config('ssl.certbot_bin', '/usr/bin/certbot'),
            ], 409);
        }

        $centralDomain = strtolower((string) config('tenancy.central_domains.0', ''));
        $vpsIp = trim((string) (config('app.vps_ip') ?: $request->server('SERVER_ADDR') ?: ''));
        $aRecords = @dns_get_record($domain, DNS_A) ?: [];
        $cnameRecords = @dns_get_record($domain, DNS_CNAME) ?: [];
        $ips = array_values(array_filter(array_map(fn (array $r): string => (string) ($r['ip'] ?? ''), $aRecords)));
        $cnames = array_values(array_filter(array_map(fn (array $r): string => strtolower(rtrim((string) ($r['target'] ?? ''), '.')), $cnameRecords)));
        $dnsReady = ($centralDomain !== '' && in_array($centralDomain, $cnames, true))
            || ($vpsIp !== '' && in_array($vpsIp, $ips, true));

        if (! $dnsReady && strtolower((string) config('ssl.driver', 'certbot')) !== 'caddy') {
            return response()->json([
                'provisioned' => false,
                'message' => "DNS untuk '{$domain}' belum mengarah ke {$centralDomain}".($vpsIp !== '' ? " atau IP {$vpsIp}" : '').'. Selesaikan pengaturan DNS terlebih dahulu agar kuota Let\'s Encrypt aman.',
                'certbot_command' => $commandStr,
            ], 422);
        }

        $exitCode = Artisan::call('ssl:provision', ['domain' => $domain]);
        $output = trim(Artisan::output());
        $ssl = $this->checkSslCertificate($domain);

        if ($exitCode !== 0) {
            return response()->json([
                'provisioned' => false,
                'message' => $output !== '' ? $output : "Gagal menerbitkan sertifikat SSL untuk '{$domain}'.",
                'output' => $output,
                'ssl' => $ssl,
                'certbot_command' => $commandStr,
            ], 500);
        }

        return response()->json([
            'provisioned' => true,
            'message' => $output !== '' ? $output : "Sertifikat SSL berhasil diterbitkan untuk '{$domain}'.",
            'output' => $output,
            'ssl' => $ssl,
        ]);
    }

    public function testHealthAlert(ServerHealthService $health): JsonResponse
    {
        $channels = $health->channelStatus();
        if (! $channels['telegram_configured'] && ! $channels['whatsapp_configured']) {
            return response()->json([
                'sent' => false,
                'message' => 'Belum ada channel alert yang dikonfigurasi. Isi SERVER_ALERT_TELEGRAM_BOT_TOKEN/CHAT_ID atau SERVER_ALERT_WHATSAPP_TO/API_KEY di .env.',
            ], 409);
        }

        $msg = '[UJI COBA ALERT] '.config('app.name', 'Smart School SaaS').' — Notifikasi kesehatan server aktif pada '.now()->format('d M Y, H:i').'.';
        $results = $health->sendMessage($msg);
        $anySent = collect($results)->contains(fn (array $r): bool => $r['sent']);

        return response()->json([
            'sent' => $anySent,
            'results' => $results,
            'message' => $anySent ? 'Pesan uji coba alert berhasil dikirim.' : 'Gagal mengirim pesan uji coba alert.',
        ], $anySent ? 200 : 500);
    }

    /**
     * @return array{valid: bool, issuer: string|null, expires_at: string|null, days_remaining: int|null, error: string|null}
     */
    private function checkSslCertificate(string $domain): array
    {
        $context = stream_context_create([
            'ssl' => [
                'capture_peer_cert' => true,
                'verify_peer' => true,
                'verify_peer_name' => true,
            ],
        ]);

        $client = @stream_socket_client(
            "ssl://{$domain}:443",
            $errno,
            $errstr,
            5,
            STREAM_CLIENT_CONNECT,
            $context
        );

        if ($client === false) {
            return [
                'valid' => false,
                'issuer' => null,
                'expires_at' => null,
                'days_remaining' => null,
                'error' => $errstr !== '' ? $errstr : 'Koneksi SSL port 443 gagal atau sertifikat belum terpasang.',
            ];
        }

        $params = stream_context_get_params($client);
        fclose($client);

        $cert = $params['options']['ssl']['peer_certificate'] ?? null;
        if (! $cert) {
            return [
                'valid' => false,
                'issuer' => null,
                'expires_at' => null,
                'days_remaining' => null,
                'error' => 'Sertifikat SSL tidak terbaca.',
            ];
        }

        $parsed = openssl_x509_parse($cert);
        if (! is_array($parsed)) {
            return [
                'valid' => false,
                'issuer' => null,
                'expires_at' => null,
                'days_remaining' => null,
                'error' => 'Format sertifikat SSL tidak valid.',
            ];
        }

        $validTo = isset($parsed['validTo_time_t']) ? Carbon::createFromTimestamp((int) $parsed['validTo_time_t']) : null;
        $daysRemaining = $validTo ? (int) Carbon::now()->diffInDays($validTo, false) : null;
        $issuer = is_array($parsed['issuer'] ?? null) ? ($parsed['issuer']['O'] ?? ($parsed['issuer']['CN'] ?? null)) : null;

        return [
            'valid' => $validTo !== null && $validTo->isFuture(),
            'issuer' => is_string($issuer) ? $issuer : null,
            'expires_at' => $validTo?->format('d M Y'),
            'days_remaining' => $daysRemaining,
            'error' => null,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function buildInstallerChecks(): array
    {
        $dbConnected = false;
        $dbError = null;
        try {
            DB::connection()->getPdo();
            $dbConnected = true;
        } catch (\Throwable $e) {
            $dbError = $e->getMessage();
        }

        $checks = [
            ['label' => 'Versi PHP >= 8.3', 'ok' => version_compare(PHP_VERSION, '8.3.0', '>='), 'detail' => 'PHP '.PHP_VERSION],
            ['label' => 'APP_KEY terkonfigurasi', 'ok' => ! empty(config('app.key')), 'detail' => ! empty(config('app.key')) ? 'Aktif' : 'Kosong'],
            ['label' => 'Ekstensi PDO', 'ok' => extension_loaded('pdo'), 'detail' => extension_loaded('pdo') ? 'Terpasang' : 'Tidak ada'],
            ['label' => 'Ekstensi GD + WebP', 'ok' => function_exists('imagewebp'), 'detail' => function_exists('imagewebp') ? 'Aktif' : 'Tidak aktif'],
            ['label' => 'Ekstensi ZipArchive (.xlsx/.docx)', 'ok' => class_exists(\ZipArchive::class), 'detail' => class_exists(\ZipArchive::class) ? 'Terpasang' : 'Tidak ada'],
            ['label' => 'Ekstensi OpenSSL', 'ok' => extension_loaded('openssl'), 'detail' => extension_loaded('openssl') ? 'Terpasang' : 'Tidak ada'],
            ['label' => 'Folder storage dapat ditulis', 'ok' => is_writable(storage_path()), 'detail' => storage_path()],
            ['label' => 'Folder bootstrap/cache dapat ditulis', 'ok' => is_writable(base_path('bootstrap/cache')), 'detail' => base_path('bootstrap/cache')],
            ['label' => 'Koneksi Database', 'ok' => $dbConnected, 'detail' => $dbConnected ? (string) config('database.default') : ($dbError ?: 'Gagal')],
            ['label' => 'Symlink public/storage', 'ok' => is_link(public_path('storage')) || is_dir(public_path('storage')), 'detail' => is_link(public_path('storage')) ? 'Terhubung' : 'Belum dibuat'],
        ];

        $passedCount = count(array_filter($checks, fn (array $c): bool => $c['ok']));

        return [
            'items' => $checks,
            'passed' => $passedCount,
            'total' => count($checks),
            'ready' => $passedCount === count($checks),
        ];
    }
}
