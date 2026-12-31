<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\TeacherProfile;
use App\Models\User;
use App\Rules\TenantUnique;
use App\Services\SpreadsheetService;
use App\Services\TenantSubscriptionService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Throwable;

class TeacherController extends Controller
{
    /**
     * Tampilan Master Data Guru & Tenaga Kependidikan (PTK)
     */
    public function index(Request $request): Response
    {
        $search = $request->input('search');
        $gender = $request->input('gender');

        $query = TeacherProfile::with('user');

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('full_name', 'like', "%{$search}%")
                    ->orWhere('nip', 'like', "%{$search}%")
                    ->orWhere('nuptk', 'like', "%{$search}%")
                    ->orWhereHas('user', function ($uq) use ($search) {
                        $uq->where('email', 'like', "%{$search}%");
                    });
            });
        }

        if ($gender && in_array($gender, ['L', 'P'])) {
            $query->where('gender', $gender);
        }

        $teachers = $query->orderBy('full_name')->paginate(15)->withQueryString();

        $stats = [
            'total' => TeacherProfile::count(),
            'male' => TeacherProfile::where('gender', 'L')->count(),
            'female' => TeacherProfile::where('gender', 'P')->count(),
        ];

        return Inertia::render('Academic/Teachers/Index', [
            'teachers' => $teachers,
            'filters' => [
                'search' => $search,
                'gender' => $gender,
            ],
            'stats' => $stats,
        ]);
    }

    /**
     * Tambah Guru / Staf Baru
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'full_name' => ['required', 'string', 'max:150'],
            'email' => ['required', 'email', 'unique:users,email'],
            'nip' => ['nullable', 'string', 'max:30', TenantUnique::make('teacher_profiles', 'nip')],
            'nuptk' => ['nullable', 'string', 'max:30'],
            'gender' => ['required', 'in:L,P'],
            'phone_wa' => ['nullable', 'string', 'max:25'],
            'address' => ['nullable', 'string', 'max:255'],
            'password' => ['nullable', 'string', 'min:6'],
        ]);

        app(TenantSubscriptionService::class)->assertCanAddTeachers(1, errorKey: 'quota');

        $rawPassword = ! empty($validated['password']) ? $validated['password'] : 'guru123';

        DB::transaction(function () use ($validated, $rawPassword) {
            // Akun diprovisikan petugas sekolah (bukan pendaftaran mandiri),
            // sehingga langsung dianggap terverifikasi. Pendaftaran mandiri lewat
            // /register tetap wajib memverifikasi email.
            $user = User::create([
                'name' => $validated['full_name'],
                'email' => $validated['email'],
                'phone_number' => $validated['phone_wa'] ?? null,
                'password' => Hash::make($rawPassword),
                'is_active' => true,
                'email_verified_at' => now(),
            ]);

            $user->assignRole('guru');

            TeacherProfile::create([
                'user_id' => $user->id,
                'nip' => $validated['nip'] ?? null,
                'nuptk' => $validated['nuptk'] ?? null,
                'full_name' => $validated['full_name'],
                'gender' => $validated['gender'],
                'phone_wa' => $validated['phone_wa'] ?? null,
                'address' => $validated['address'] ?? null,
            ]);
        });

        return back()->with('status', "Guru {$validated['full_name']} berhasil ditambahkan!")
            ->with('created_credential', [
                'name' => $validated['full_name'],
                'email' => $validated['email'],
                'password' => $rawPassword,
                'nip' => $validated['nip'] ?? '-',
            ]);
    }

    /**
     * Perbarui Data Guru
     */
    public function update(Request $request, int $id): RedirectResponse
    {
        $profile = TeacherProfile::findOrFail($id);
        $user = $profile->user;

        $validated = $request->validate([
            'full_name' => ['required', 'string', 'max:150'],
            'email' => ['required', 'email', 'unique:users,email,'.$user->id],
            'nip' => ['nullable', 'string', 'max:30', TenantUnique::make('teacher_profiles', 'nip', $profile->id)],
            'nuptk' => ['nullable', 'string', 'max:30'],
            'gender' => ['required', 'in:L,P'],
            'phone_wa' => ['nullable', 'string', 'max:25'],
            'address' => ['nullable', 'string', 'max:255'],
            'password' => ['nullable', 'string', 'min:6'],
        ]);

        DB::transaction(function () use ($validated, $profile, $user) {
            $userPayload = [
                'name' => $validated['full_name'],
                'email' => $validated['email'],
                'phone_number' => $validated['phone_wa'] ?? $user->phone_number,
            ];

            if (! empty($validated['password'])) {
                $userPayload['password'] = Hash::make($validated['password']);
            }

            $user->update($userPayload);

            $profile->update([
                'nip' => $validated['nip'] ?? null,
                'nuptk' => $validated['nuptk'] ?? null,
                'full_name' => $validated['full_name'],
                'gender' => $validated['gender'],
                'phone_wa' => $validated['phone_wa'] ?? null,
                'address' => $validated['address'] ?? null,
            ]);
        });

        return back()->with('status', "Data guru {$validated['full_name']} berhasil diperbarui!");
    }

    /**
     * Hapus Guru
     */
    public function destroy(int $id): RedirectResponse
    {
        $profile = TeacherProfile::findOrFail($id);
        $name = $profile->full_name;

        // Menghapus user akan otomatis cascade menghapus profile guru
        $profile->user->delete();

        return back()->with('status', "Data guru {$name} berhasil dihapus.");
    }

    /**
     * Reset Password Akun Guru
     */
    public function resetPassword(Request $request, int $id): RedirectResponse
    {
        $profile = TeacherProfile::with('user')->findOrFail($id);

        // Str::random() memakai random_bytes (CSPRNG). rand() sebelumnya hanya
        // menghasilkan 9.000 kemungkinan dan dapat diprediksi.
        $newPassword = 'guru-'.Str::lower(Str::random(10));

        $profile->user->update([
            'password' => Hash::make($newPassword),
        ]);

        return back()->with('status', "Password akun guru {$profile->full_name} berhasil direset!")
            ->with('reset_credential', [
                'name' => $profile->full_name,
                'email' => $profile->user->email,
                'password' => $newPassword,
            ]);
    }

    /**
     * Unduh template CSV import data guru & PTK.
     */
    public function downloadTemplate(SpreadsheetService $spreadsheet): StreamedResponse
    {
        return $spreadsheet->streamCsv(
            'template_import_guru.csv',
            ['full_name', 'email', 'gender', 'nip', 'nuptk', 'phone_wa', 'address', 'password'],
            [
                ['Siti Rahmawati, S.Pd', 'siti.rahmawati@sekolah.id', 'P', '198805122015012001', '1234567890123456', '081298765432', 'Jl. Pendidikan No. 5', 'guru123'],
            ]
        );
    }

    /**
     * Import massal guru & PTK dari CSV atau Excel (.xlsx).
     */
    public function import(Request $request, SpreadsheetService $spreadsheet): RedirectResponse
    {
        $request->validate([
            'file' => ['required', 'file', 'mimes:csv,txt,xlsx', 'max:5120'],
        ]);

        $subscriptionService = app(TenantSubscriptionService::class);
        $subscriptionService->assertCanAddTeachers(1, errorKey: 'quota');

        try {
            $rows = $spreadsheet->parseRows($request->file('file'));
        } catch (Throwable $e) {
            return back()->withErrors(['file' => $e->getMessage()]);
        }

        if ($rows === []) {
            return back()->withErrors(['file' => 'Berkas tidak berisi baris data guru yang dapat diimpor.']);
        }

        $imported = 0;
        $skipped = 0;
        $errors = [];

        foreach ($rows as $index => $row) {
            $lineNo = $index + 2;
            $fullName = trim((string) ($row['full_name'] ?? ($row['nama_lengkap'] ?? '')));
            $email = strtolower(trim((string) ($row['email'] ?? '')));
            $nip = trim((string) ($row['nip'] ?? ''));
            $genderRaw = strtoupper(trim((string) ($row['gender'] ?? ($row['jk'] ?? 'L'))));
            $gender = str_starts_with($genderRaw, 'P') ? 'P' : 'L';

            if ($fullName === '' || $email === '') {
                $skipped++;
                $errors[] = "Baris {$lineNo}: full_name dan email wajib diisi.";

                continue;
            }

            if (! filter_var($email, FILTER_VALIDATE_EMAIL)) {
                $skipped++;
                $errors[] = "Baris {$lineNo}: format email '{$email}' tidak valid.";

                continue;
            }

            if (User::withoutTenancy()->where('email', $email)->exists()) {
                $skipped++;
                $errors[] = "Baris {$lineNo}: email '{$email}' sudah terdaftar.";

                continue;
            }

            if ($nip !== '' && TeacherProfile::where('nip', $nip)->exists()) {
                $skipped++;
                $errors[] = "Baris {$lineNo}: NIP '{$nip}' sudah terdaftar di sekolah ini.";

                continue;
            }

            if ($subscriptionService->remainingTeacherQuota() === 0) {
                $skipped++;
                $errors[] = "Baris {$lineNo}: kuota guru/PTK paket langganan sekolah sudah penuh.";

                continue;
            }

            $rawPassword = trim((string) ($row['password'] ?? ''));
            if (strlen($rawPassword) < 6) {
                $rawPassword = 'guru123';
            }

            DB::transaction(function () use ($row, $fullName, $email, $nip, $gender, $rawPassword): void {
                $user = User::create([
                    'name' => $fullName,
                    'email' => $email,
                    'phone_number' => ($row['phone_wa'] ?? '') !== '' ? $row['phone_wa'] : null,
                    'password' => Hash::make($rawPassword),
                    'is_active' => true,
                    'email_verified_at' => now(),
                ]);
                $user->assignRole('guru');

                TeacherProfile::create([
                    'user_id' => $user->id,
                    'nip' => $nip !== '' ? $nip : null,
                    'nuptk' => ($row['nuptk'] ?? '') !== '' ? $row['nuptk'] : null,
                    'full_name' => $fullName,
                    'gender' => $gender,
                    'phone_wa' => ($row['phone_wa'] ?? '') !== '' ? $row['phone_wa'] : null,
                    'address' => ($row['address'] ?? '') !== '' ? $row['address'] : null,
                ]);
            });

            $imported++;
        }

        return back()
            ->with('status', "Import guru selesai: {$imported} berhasil diimpor, {$skipped} dilewati.")
            ->with('import_summary', [
                'imported' => $imported,
                'skipped' => $skipped,
                'errors' => array_slice($errors, 0, 15),
            ]);
    }
}
