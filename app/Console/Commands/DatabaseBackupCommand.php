<?php

declare(strict_types=1);

namespace App\Console\Commands;

use Carbon\Carbon;
use Illuminate\Console\Command;
use Illuminate\Contracts\Filesystem\Filesystem;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\Process\Process;

class DatabaseBackupCommand extends Command
{
    protected $signature = 'db:backup {--keep=14 : Jumlah file backup terbaru yang disimpan}';

    protected $description = 'Buat backup database aplikasi (SQLite / MySQL) ke disk privat secure/backups.';

    public function handle(): int
    {
        $disk = Storage::disk('secure');
        $dir = 'backups';
        $disk->makeDirectory($dir);

        $connection = (string) config('database.default');
        $driver = (string) config("database.connections.{$connection}.driver", 'sqlite');
        $timestamp = Carbon::now()->format('Ymd_His');

        try {
            if ($driver === 'sqlite') {
                $dbPath = (string) config("database.connections.{$connection}.database");
                if ($dbPath === ':memory:' || ! is_file($dbPath)) {
                    $filename = "backup_{$timestamp}_sqlite.sql";
                    $content = "-- SQLite backup snapshot ({$timestamp})\n-- Database in-memory or file not found.\n";
                    $disk->put("{$dir}/{$filename}", $content);
                } else {
                    $filename = "backup_{$timestamp}.sqlite";
                    $binary = file_get_contents($dbPath);
                    if ($binary === false) {
                        throw new \RuntimeException('Gagal membaca berkas database SQLite.');
                    }
                    $disk->put("{$dir}/{$filename}", $binary);
                }
            } else {
                $filename = "backup_{$timestamp}.sql";
                $dbName = (string) config("database.connections.{$connection}.database");
                $dbUser = (string) config("database.connections.{$connection}.username");
                $dbPass = (string) config("database.connections.{$connection}.password");
                $dbHost = (string) config("database.connections.{$connection}.host", '127.0.0.1');
                $dbPort = (string) config("database.connections.{$connection}.port", '3306');

                $sql = $this->dumpWithMysqldump($dbHost, $dbPort, $dbUser, $dbPass, $dbName);
                if ($sql === null) {
                    $sql = $this->dumpMysqlFallback();
                }
                $disk->put("{$dir}/{$filename}", $sql);
            }

            $keep = max(1, (int) $this->option('keep'));
            $this->pruneOldBackups($disk, $dir, $keep);

            $this->info("Backup database berhasil dibuat: {$dir}/{$filename}");

            return self::SUCCESS;
        } catch (\Throwable $e) {
            $this->error('Backup database gagal: '.$e->getMessage());

            return self::FAILURE;
        }
    }

    private function dumpWithMysqldump(string $host, string $port, string $user, string $pass, string $db): ?string
    {
        if (! function_exists('proc_open')) {
            return null;
        }

        $cmd = [
            'mysqldump',
            '--single-transaction',
            '--quick',
            '--skip-lock-tables',
            '-h', $host,
            '-P', $port,
            '-u', $user,
            $db,
        ];

        $env = $pass !== '' ? ['MYSQL_PWD' => $pass] : [];
        $process = new Process($cmd, null, $env);
        $process->setTimeout(180);
        $process->run();

        if (! $process->isSuccessful()) {
            return null;
        }

        $output = $process->getOutput();

        return $output !== '' ? $output : null;
    }

    private function dumpMysqlFallback(): string
    {
        $sql = '-- Smart School SaaS PHP Fallback Backup ('.Carbon::now()->toIso8601String().")\n";
        $sql .= "SET FOREIGN_KEY_CHECKS=0;\n\n";

        $tables = DB::select('SHOW TABLES');
        foreach ($tables as $tableObj) {
            $values = array_values((array) $tableObj);
            $table = (string) ($values[0] ?? '');
            if ($table === '') {
                continue;
            }
            $create = DB::select("SHOW CREATE TABLE `{$table}`");
            if (isset($create[0])) {
                $createArr = array_values((array) $create[0]);
                $sql .= "DROP TABLE IF EXISTS `{$table}`;\n";
                $sql .= ($createArr[1] ?? '').";\n\n";
            }
            foreach (DB::table($table)->cursor() as $row) {
                $rowArr = (array) $row;
                $cols = implode('`, `', array_keys($rowArr));
                $vals = implode(', ', array_map(static function (mixed $v): string {
                    if ($v === null) {
                        return 'NULL';
                    }

                    return "'".addslashes((string) $v)."'";
                }, array_values($rowArr)));
                $sql .= "INSERT INTO `{$table}` (`{$cols}`) VALUES ({$vals});\n";
            }
            $sql .= "\n";
        }

        $sql .= "SET FOREIGN_KEY_CHECKS=1;\n";

        return $sql;
    }

    private function pruneOldBackups(Filesystem $disk, string $dir, int $keep): void
    {
        $files = collect($disk->files($dir))
            ->filter(fn (string $f): bool => preg_match('/\.(sql|sqlite|gz)$/i', $f) === 1)
            ->sortByDesc(fn (string $f): int => $disk->lastModified($f))
            ->values();

        foreach ($files->slice($keep) as $oldFile) {
            $disk->delete($oldFile);
        }
    }
}
