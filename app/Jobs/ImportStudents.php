<?php

declare(strict_types=1);

namespace App\Jobs;

use App\Models\Classroom;
use App\Models\StudentImport;
use App\Models\StudentProfile;
use App\Models\StudentWallet;
use App\Models\Tenant;
use App\Models\User;
use App\Services\SpreadsheetService;
use App\Services\TenantSubscriptionService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use RuntimeException;

class ImportStudents implements ShouldQueue
{
    use Queueable;

    public const MAX_ROWS = 3000;

    public const CHUNK_SIZE = 20;

    public int $tries = 160;

    public int $timeout = 60;

    public bool $failOnTimeout = true;

    public function __construct(public int $importId, public ?string $tenantId) {}

    public function handle(SpreadsheetService $spreadsheet): void
    {
        $import = $this->findImport();
        if (! $import || ! in_array($import->status, ['queued', 'running'], true)) {
            return;
        }

        $disk = Storage::disk('secure');
        if (! $disk->exists($import->path)) {
            $this->finish($import, 'Berkas impor tidak ditemukan. Unggah kembali.');

            return;
        }

        try {
            $file = new UploadedFile($disk->path($import->path), basename($import->path), test: true);
            $rows = $spreadsheet->parseRows($file, self::MAX_ROWS);
        } catch (RuntimeException $e) {
            $this->finish($import, $e->getMessage());

            return;
        }

        if ($rows === []) {
            $this->finish($import, 'Berkas tidak berisi baris data siswa yang dapat diimpor.');

            return;
        }

        $classrooms = Classroom::where('tenant_id', $this->tenantId)
            ->get()->keyBy(fn (Classroom $classroom): string => strtolower(trim($classroom->name)));

        DB::transaction(function () use ($rows, $classrooms): void {
            $import = $this->findImport(lock: true);
            if (! $import || ! in_array($import->status, ['queued', 'running'], true)) {
                return;
            }

            $import->total = count($rows);
            $offset = $import->imported + $import->skipped;
            $errors = $import->errors ?? [];
            foreach (array_slice($rows, $offset, self::CHUNK_SIZE, preserve_keys: true) as $index => $row) {
                try {
                    $error = $this->importRow($row, $index + 2, $classrooms);
                } catch (UniqueConstraintViolationException) {
                    $error = 'Baris '.($index + 2).': akun, NISN, atau dompet sudah terdaftar.';
                }

                if ($error === null) {
                    $import->imported++;
                } else {
                    $import->skipped++;
                    if (count($errors) < 15) {
                        $errors[] = $error;
                    }
                }
            }

            $import->status = $import->imported + $import->skipped >= $import->total ? 'completed' : 'running';
            $import->errors = $errors;
            $import->save();
        });

        if ($import->refresh()->status === 'running') {
            $this->release(0);

            return;
        }

        $disk->delete($import->path);
    }

    public function failed(): void
    {
        $import = $this->findImport();
        if ($import && in_array($import->status, ['queued', 'running'], true)) {
            $this->finish($import, 'Impor berhenti karena gangguan pemrosesan. Periksa hasil sebelum mengunggah kembali.');
        }
    }

    private function finish(StudentImport $import, string $message): void
    {
        $updated = StudentImport::whereKey($import->id)->where('tenant_id', $this->tenantId)
            ->whereIn('status', ['queued', 'running'])
            ->update(['status' => 'failed', 'failure' => $message]);

        if ($updated) {
            Storage::disk('secure')->delete($import->path);
        }
    }

    private function findImport(bool $lock = false): ?StudentImport
    {
        if ($this->tenantId !== (tenancy()->initialized ? (string) tenant()->getTenantKey() : null)) {
            return null;
        }

        $query = StudentImport::where('tenant_id', $this->tenantId);
        if ($lock) {
            $query->lockForUpdate();
        }

        return $query->find($this->importId);
    }

    /**
     * @param  array<string, string>  $row
     * @param  Collection<string, Classroom>  $classroomMap
     */
    private function importRow(array $row, int $lineNo, Collection $classroomMap): ?string
    {
        $fullName = trim((string) ($row['full_name'] ?? ($row['nama_lengkap'] ?? '')));
        $email = strtolower(trim((string) ($row['email'] ?? '')));
        $nisn = trim((string) ($row['nisn'] ?? ''));
        $classroomName = strtolower(trim((string) ($row['classroom_name'] ?? ($row['kelas'] ?? ''))));
        $genderRaw = strtoupper(trim((string) ($row['gender'] ?? ($row['jk'] ?? 'L'))));
        $gender = str_starts_with($genderRaw, 'P') ? 'P' : 'L';

        if ($fullName === '' || $email === '' || $nisn === '' || $classroomName === '') {
            return "Baris {$lineNo}: full_name, email, nisn, dan classroom_name wajib diisi.";
        }

        if (! filter_var($email, FILTER_VALIDATE_EMAIL)) {
            return "Baris {$lineNo}: format email '{$email}' tidak valid.";
        }

        $lengths = ['nik' => 20, 'parent_name' => 100, 'parent_phone_wa' => 25, 'address' => 255];
        foreach ($lengths as $field => $limit) {
            if (mb_strlen($row[$field] ?? '') > $limit) {
                return "Baris {$lineNo}: {$field} melebihi {$limit} karakter.";
            }
        }

        if (mb_strlen($fullName) > 150 || mb_strlen($nisn) > 20 || strlen($email) > 255 || strlen($row['password'] ?? '') > 72) {
            return "Baris {$lineNo}: nama, NISN, email, atau kata sandi terlalu panjang.";
        }

        $classroom = $classroomMap->get($classroomName);
        if (! $classroom) {
            return "Baris {$lineNo}: kelas '{$classroomName}' tidak ditemukan.";
        }

        if (User::withoutTenancy()->where('email', $email)->exists()) {
            return "Baris {$lineNo}: email '{$email}' sudah terdaftar.";
        }

        if (StudentProfile::where('nisn', $nisn)->exists()) {
            return "Baris {$lineNo}: NISN '{$nisn}' sudah terdaftar di sekolah ini.";
        }

        $tenantModel = $this->tenantId !== null ? Tenant::find($this->tenantId) : null;
        if (app(TenantSubscriptionService::class)->remainingStudentQuota($tenantModel) === 0) {
            return "Baris {$lineNo}: kuota siswa aktif paket langganan sekolah sudah penuh.";
        }

        $rawPassword = trim((string) ($row['password'] ?? ''));
        if (strlen($rawPassword) < 6) {
            $rawPassword = 'siswa123';
        }

        DB::transaction(function () use ($row, $fullName, $email, $nisn, $classroom, $gender, $rawPassword): void {
            $user = User::create([
                'name' => $fullName,
                'email' => $email,
                'phone_number' => ($row['parent_phone_wa'] ?? '') !== '' ? $row['parent_phone_wa'] : null,
                'password' => Hash::make($rawPassword),
                'is_active' => true,
                'email_verified_at' => now(),
            ]);
            $user->assignRole('siswa');

            $profile = StudentProfile::create([
                'user_id' => $user->id,
                'classroom_id' => $classroom->id,
                'nisn' => $nisn,
                'nik' => ($row['nik'] ?? '') !== '' ? $row['nik'] : null,
                'full_name' => $fullName,
                'gender' => $gender,
                'parent_name' => ($row['parent_name'] ?? '') !== '' ? $row['parent_name'] : null,
                'parent_phone_wa' => ($row['parent_phone_wa'] ?? '') !== '' ? $row['parent_phone_wa'] : null,
                'address' => ($row['address'] ?? '') !== '' ? $row['address'] : null,
                'academic_status' => 'active',
            ]);

            StudentWallet::create([
                'student_profile_id' => $profile->id,
                'account_number' => 'WAL-'.$nisn,
                'balance' => 0,
                'daily_limit' => 50000,
                'pin' => Hash::make('123456'),
                'is_active' => true,
            ]);
        });

        return null;
    }
}
