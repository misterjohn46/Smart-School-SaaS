<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Services\ServerHealthService;
use Illuminate\Console\Command;

class ServerHealthCheckCommand extends Command
{
    protected $signature = 'monitor:health
        {--notify : Kirim alert ke WA/Telegram jika ada masalah}
        {--test : Kirim pesan uji coba ke WA/Telegram Super Admin}
        {--check-ssl : Sekaligus cek masa berlaku SSL domain terdaftar}';

    protected $description = 'Periksa kesehatan server (DB, disk, backup, failed jobs, SSL) dan kirim alert WA/Telegram.';

    public function handle(ServerHealthService $health): int
    {
        if ($this->option('test')) {
            $channels = $health->channelStatus();
            if (! $channels['telegram_configured'] && ! $channels['whatsapp_configured']) {
                $this->warn('Belum ada channel alert yang dikonfigurasi (Telegram / WA Starsender).');

                return self::FAILURE;
            }

            $msg = '[UJI COBA ALERT] '.config('app.name', 'Smart School SaaS').' — Koneksi notifikasi kesehatan server berfungsi pada '.now()->format('d M Y, H:i').'.';
            $results = $health->sendMessage($msg);

            foreach ($results as $channel => $res) {
                $this->line("[{$channel}] ".($res['sent'] ? 'OK' : 'GAGAL').': '.$res['message']);
            }

            $anySent = collect($results)->contains(fn (array $r): bool => $r['sent']);

            return $anySent ? self::SUCCESS : self::FAILURE;
        }

        $report = $health->runChecks((bool) $this->option('check-ssl'));

        foreach ($report['checks'] as $check) {
            $prefix = $check['status'] === 'ok' ? 'OK' : strtoupper($check['status']);
            $this->line("[{$prefix}] {$check['label']}: {$check['value']} — {$check['message']}");
        }

        if ($report['healthy']) {
            $this->info('Semua indikator kesehatan server dalam kondisi baik.');

            return self::SUCCESS;
        }

        $this->warn(count($report['issues']).' masalah terdeteksi.');

        if ($this->option('notify') && (bool) config('monitoring.enabled', false)) {
            $results = $health->sendMessage($health->formatAlertMessage($report['issues']));
            foreach ($results as $channel => $res) {
                $this->line("Alert [{$channel}]: ".$res['message']);
            }
        }

        return self::SUCCESS;
    }
}
