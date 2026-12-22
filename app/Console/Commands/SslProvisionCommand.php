<?php

declare(strict_types=1);

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Stancl\Tenancy\Database\Models\Domain;
use Symfony\Component\Process\Process;

class SslProvisionCommand extends Command
{
    protected $signature = 'ssl:provision
        {domain : Custom domain yang sudah terdaftar di tabel domains}
        {--dry-run : Tampilkan perintah certbot tanpa mengeksekusi}';

    protected $description = 'Terbitkan sertifikat SSL Let\'s Encrypt otomatis untuk custom domain sekolah terdaftar.';

    public function handle(): int
    {
        $domain = strtolower(trim((string) $this->argument('domain')));

        if (preg_match('/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/', $domain) !== 1) {
            $this->error("Format domain tidak valid: {$domain}");

            return self::FAILURE;
        }

        if (! Domain::query()->where('domain', $domain)->exists()) {
            $this->error("Domain '{$domain}' tidak terdaftar pada sekolah mitra.");

            return self::FAILURE;
        }

        $driver = strtolower((string) config('ssl.driver', 'certbot'));
        if ($driver === 'caddy') {
            $this->info("Driver Caddy aktif: sertifikat SSL untuk '{$domain}' diterbitkan otomatis oleh Caddy On-Demand TLS saat domain diakses.");

            return self::SUCCESS;
        }

        $command = $this->buildCertbotCommand($domain);
        $displayCommand = implode(' ', array_map(static fn (string $part): string => escapeshellarg($part), $command));

        if ($this->option('dry-run')) {
            $this->line("[DRY-RUN] {$displayCommand}");

            return self::SUCCESS;
        }

        if (! (bool) config('ssl.enabled', false)) {
            $this->warn('AUTO_SSL_ENABLED bernilai false. Jalankan perintah berikut secara manual di VPS:');
            $this->line($displayCommand);

            return self::FAILURE;
        }

        $process = new Process($command);
        $process->setTimeout(120);
        $process->run();

        $output = trim($process->getOutput().PHP_EOL.$process->getErrorOutput());
        if ($output !== '') {
            $this->line($output);
        }

        if (! $process->isSuccessful()) {
            $this->error("Gagal menerbitkan SSL untuk '{$domain}' (exit code {$process->getExitCode()}).");

            return self::FAILURE;
        }

        $this->info("Sertifikat SSL berhasil diterbitkan untuk '{$domain}'.");

        return self::SUCCESS;
    }

    /**
     * @return list<string>
     */
    public static function buildCommandArray(string $domain): array
    {
        $command = [];

        if ((bool) config('ssl.use_sudo', true)) {
            $command[] = 'sudo';
            $command[] = '-n';
        }

        $command[] = (string) config('ssl.certbot_bin', '/usr/bin/certbot');

        $webServer = strtolower((string) config('ssl.web_server', 'nginx'));
        if ($webServer === 'apache') {
            $command[] = '--apache';
        } elseif ($webServer === 'webroot') {
            $command[] = 'certonly';
            $command[] = '--webroot';
            $command[] = '-w';
            $command[] = (string) config('ssl.webroot', public_path());
        } else {
            $command[] = '--nginx';
        }

        $command[] = '-d';
        $command[] = $domain;
        $command[] = '--non-interactive';
        $command[] = '--agree-tos';

        $email = trim((string) config('ssl.email', ''));
        if ($email !== '' && filter_var($email, FILTER_VALIDATE_EMAIL) !== false) {
            $command[] = '-m';
            $command[] = $email;
        } else {
            $command[] = '--register-unsafely-without-email';
        }

        if ($webServer !== 'webroot') {
            $command[] = '--redirect';
        }

        return $command;
    }

    /**
     * @return list<string>
     */
    private function buildCertbotCommand(string $domain): array
    {
        return self::buildCommandArray($domain);
    }
}
