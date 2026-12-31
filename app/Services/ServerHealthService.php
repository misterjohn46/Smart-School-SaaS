<?php

declare(strict_types=1);

namespace App\Services;

use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Stancl\Tenancy\Database\Models\Domain;

class ServerHealthService
{
    public function __construct(
        protected StarsenderService $starsender
    ) {}

    /**
     * @return array{
     *     healthy: bool,
     *     checked_at: string,
     *     checks: list<array{key: string, label: string, status: string, value: string, message: string}>,
     *     issues: list<string>
     * }
     */
    public function runChecks(bool $checkSsl = false): array
    {
        $checks = [];
        $issues = [];

        // 1. Koneksi Database
        try {
            DB::connection()->getPdo();
            $checks[] = [
                'key' => 'database',
                'label' => 'Koneksi Database',
                'status' => 'ok',
                'value' => (string) config('database.default'),
                'message' => 'Database aktif dan responsif.',
            ];
        } catch (\Throwable $e) {
            $msg = 'Koneksi database gagal: '.$e->getMessage();
            $issues[] = $msg;
            $checks[] = [
                'key' => 'database',
                'label' => 'Koneksi Database',
                'status' => 'critical',
                'value' => 'ERROR',
                'message' => $msg,
            ];
        }

        // 2. Kapasitas Disk
        $minFreeGb = (float) config('monitoring.thresholds.disk_min_free_gb', 5.0);
        $freeBytes = @disk_free_space(base_path());
        if ($freeBytes !== false) {
            $freeGb = round($freeBytes / 1073741824, 2);
            $diskOk = $freeGb >= $minFreeGb;
            $msg = $diskOk
                ? "Ruang disk aman (batas minimum {$minFreeGb} GB)."
                : "Ruang disk VPS menipis: tersisa {$freeGb} GB (batas minimum {$minFreeGb} GB).";
            if (! $diskOk) {
                $issues[] = $msg;
            }
            $checks[] = [
                'key' => 'disk',
                'label' => 'Ruang Kosong Disk VPS',
                'status' => $diskOk ? 'ok' : 'warning',
                'value' => "{$freeGb} GB",
                'message' => $msg,
            ];
        } else {
            $checks[] = [
                'key' => 'disk',
                'label' => 'Ruang Kosong Disk VPS',
                'status' => 'warning',
                'value' => 'N/A',
                'message' => 'Tidak dapat membaca sisa ruang disk.',
            ];
        }

        // 3. Kesegaran Backup Database
        $maxAgeHours = (int) config('monitoring.thresholds.backup_max_age_hours', 26);
        $disk = Storage::disk('secure');
        $backupFiles = collect($disk->exists('backups') ? $disk->files('backups') : [])
            ->filter(fn (string $f): bool => preg_match('/\.(sql|sqlite|gz)$/i', $f) === 1)
            ->map(fn (string $path): int => $disk->lastModified($path))
            ->sortDesc()
            ->values();

        if ($backupFiles->isEmpty()) {
            $msg = 'Belum ada file backup database tersimpan.';
            $issues[] = $msg;
            $checks[] = [
                'key' => 'backup',
                'label' => 'Backup Database Harian',
                'status' => 'warning',
                'value' => 'Kosong',
                'message' => $msg,
            ];
        } else {
            $latestTs = (int) $backupFiles->first();
            $ageHours = (int) Carbon::createFromTimestamp($latestTs)->diffInHours(now());
            $backupOk = $ageHours <= $maxAgeHours;
            $msg = $backupOk
                ? "Backup terbaru berusia {$ageHours} jam."
                : "Backup database terlalu lama: {$ageHours} jam (batas {$maxAgeHours} jam).";
            if (! $backupOk) {
                $issues[] = $msg;
            }
            $checks[] = [
                'key' => 'backup',
                'label' => 'Backup Database Harian',
                'status' => $backupOk ? 'ok' : 'warning',
                'value' => "{$ageHours} jam lalu",
                'message' => $msg,
            ];
        }

        // 4. Failed Queue Jobs
        $failedMax = (int) config('monitoring.thresholds.failed_jobs_max', 5);
        $failedCount = 0;
        if (Schema::hasTable('failed_jobs')) {
            $failedCount = (int) DB::table('failed_jobs')->count();
        }
        $queueOk = $failedCount <= $failedMax;
        $queueMsg = $queueOk
            ? "Antrian sehat ({$failedCount} job gagal)."
            : "Terdapat {$failedCount} failed job di antrian (batas {$failedMax}).";
        if (! $queueOk) {
            $issues[] = $queueMsg;
        }
        $checks[] = [
            'key' => 'queue',
            'label' => 'Antrian (Failed Jobs)',
            'status' => $queueOk ? 'ok' : 'warning',
            'value' => (string) $failedCount,
            'message' => $queueMsg,
        ];

        // 5. Opsional: Cek SSL Domain Terdaftar
        if ($checkSsl) {
            $warnDays = (int) config('monitoring.thresholds.ssl_warn_days', 14);
            $expiring = [];
            $domains = Domain::query()->pluck('domain');

            foreach ($domains as $domain) {
                $days = $this->checkSslDaysRemaining((string) $domain);
                if ($days !== null && $days <= $warnDays) {
                    $expiring[] = "{$domain} ({$days} hari)";
                }
            }

            $sslOk = $expiring === [];
            $sslMsg = $sslOk
                ? "Semua domain SSL aman (> {$warnDays} hari)."
                : 'SSL hampir kedaluwarsa: '.implode(', ', $expiring);
            if (! $sslOk) {
                $issues[] = $sslMsg;
            }
            $checks[] = [
                'key' => 'ssl',
                'label' => 'Masa Berlaku SSL Domain',
                'status' => $sslOk ? 'ok' : 'warning',
                'value' => $sslOk ? 'Aman' : count($expiring).' domain',
                'message' => $sslMsg,
            ];
        }

        return [
            'healthy' => $issues === [],
            'checked_at' => now()->format('d M Y, H:i'),
            'checks' => $checks,
            'issues' => $issues,
        ];
    }

    /**
     * @return array{enabled: bool, telegram_configured: bool, whatsapp_configured: bool}
     */
    public function channelStatus(): array
    {
        return [
            'enabled' => (bool) config('monitoring.enabled', false),
            'telegram_configured' => trim((string) config('monitoring.telegram.bot_token', '')) !== ''
                && trim((string) config('monitoring.telegram.chat_id', '')) !== '',
            'whatsapp_configured' => trim((string) config('monitoring.whatsapp.to', '')) !== ''
                && trim((string) config('monitoring.whatsapp.api_key', '')) !== '',
        ];
    }

    /**
     * Kirim pesan alert ke Telegram dan/atau WhatsApp Starsender Super Admin.
     *
     * @return array<string, array{sent: bool, message: string}>
     */
    public function sendMessage(string $text): array
    {
        $results = [];

        $botToken = trim((string) config('monitoring.telegram.bot_token', ''));
        $chatId = trim((string) config('monitoring.telegram.chat_id', ''));
        if ($botToken !== '' && $chatId !== '') {
            $results['telegram'] = $this->sendTelegram($botToken, $chatId, $text);
        }

        $waTo = trim((string) config('monitoring.whatsapp.to', ''));
        $waKey = trim((string) config('monitoring.whatsapp.api_key', ''));
        if ($waTo !== '' && $waKey !== '') {
            $res = $this->starsender->sendText($waTo, $text, null, $waKey);
            $results['whatsapp'] = [
                'sent' => $res['success'],
                'message' => $res['message'],
            ];
        }

        return $results;
    }

    /**
     * @param  list<string>  $issues
     */
    public function formatAlertMessage(array $issues): string
    {
        $appName = (string) config('app.name', 'Smart School SaaS');
        $lines = [
            "[ALERT KESEHATAN SERVER] {$appName}",
            'Waktu: '.now()->format('d M Y, H:i'),
            '',
            'Masalah terdeteksi:',
        ];

        foreach ($issues as $i => $issue) {
            $num = $i + 1;
            $lines[] = "{$num}. {$issue}";
        }

        $lines[] = '';
        $lines[] = 'Silakan cek menu /central/maintenance.';

        return implode("\n", $lines);
    }

    /**
     * @return array{sent: bool, message: string}
     */
    private function sendTelegram(string $botToken, string $chatId, string $text): array
    {
        try {
            $response = Http::timeout(8)->post("https://api.telegram.org/bot{$botToken}/sendMessage", [
                'chat_id' => $chatId,
                'text' => $text,
            ]);

            if ($response->successful()) {
                return ['sent' => true, 'message' => 'Alert Telegram terkirim.'];
            }

            return ['sent' => false, 'message' => 'Telegram HTTP '.$response->status()];
        } catch (\Throwable $e) {
            return ['sent' => false, 'message' => 'Gagal menghubungi Telegram: '.$e->getMessage()];
        }
    }

    private function checkSslDaysRemaining(string $domain): ?int
    {
        $context = stream_context_create([
            'ssl' => [
                'capture_peer_cert' => true,
                'verify_peer' => true,
                'verify_peer_name' => true,
            ],
        ]);

        $client = @stream_socket_client("ssl://{$domain}:443", $errno, $errstr, 3, STREAM_CLIENT_CONNECT, $context);
        if ($client === false) {
            return 0;
        }

        $params = stream_context_get_params($client);
        fclose($client);

        $cert = $params['options']['ssl']['peer_certificate'] ?? null;
        if (! $cert) {
            return null;
        }

        $parsed = openssl_x509_parse($cert);
        if (! is_array($parsed) || ! isset($parsed['validTo_time_t'])) {
            return null;
        }

        return (int) now()->diffInDays(Carbon::createFromTimestamp((int) $parsed['validTo_time_t']), false);
    }
}
