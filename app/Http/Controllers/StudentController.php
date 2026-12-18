<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Jobs\ImportStudents;
use App\Models\AcademicYear;
use App\Models\Classroom;
use App\Models\StudentImport;
use App\Models\StudentMutation;
use App\Models\StudentProfile;
use App\Models\StudentWallet;
use App\Models\User;
use App\Rules\TenantExists;
use App\Rules\TenantUnique;
use App\Services\SpreadsheetService;
use App\Services\TenantSubscriptionService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Throwable;

class StudentController extends Controller
{
    /**
     * Tampilan Master Data Siswa & Rombel (Modern Vue 3 SPA)
     */
    public function index(Request $request): Response
    {
        $search = $request->input('search');
        $classroomId = $request->input('classroom_id');
        $gender = $request->input('gender');
        $academicStatus = $request->input('academic_status');

        $query = StudentProfile::with(['user', 'classroom', 'wallet']);

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('full_name', 'like', "%{$search}%")
                    ->orWhere('nisn', 'like', "%{$search}%")
                    ->orWhere('nik', 'like', "%{$search}%")
                    ->orWhereHas('user', function ($uq) use ($search) {
                        $uq->where('email', 'like', "%{$search}%");
                    });
            });
        }

        if ($classroomId) {
            $query->where('classroom_id', $classroomId);
        }

        if ($gender && in_array($gender, ['L', 'P'])) {
            $query->where('gender', $gender);
        }

        if ($academicStatus && in_array($academicStatus, ['active', 'graduated'], true)) {
            $query->where('academic_status', $academicStatus);
        }

        $students = $query->orderBy('full_name')->paginate(15)->withQueryString();

        $classrooms = Classroom::with('department')->orderBy('name')->get()->map(fn ($c) => [
            'id' => $c->id,
            'name' => $c->name,
            'department' => $c->department?->name ?? 'Umum',
        ]);

        $stats = [
            'total' => StudentProfile::count(),
            'male' => StudentProfile::where('gender', 'L')->count(),
            'female' => StudentProfile::where('gender', 'P')->count(),
            'graduated' => StudentProfile::where('academic_status', 'graduated')->count(),
            'classrooms_count' => Classroom::count(),
        ];

        return Inertia::render('Academic/Students/Index', [
            'students' => $students,
            'classrooms' => $classrooms,
            'filters' => [
                'search' => $search,
                'classroom_id' => $classroomId ? (int) $classroomId : null,
                'gender' => $gender,
                'academic_status' => $academicStatus,
            ],
            'stats' => $stats,
            'studentImports' => fn () => StudentImport::where('user_id', $request->user()->id)
                ->where('tenant_id', tenancy()->initialized ? (string) tenant()->getTenantKey() : null)
                ->latest('id')->limit(5)
                ->get(['id', 'status', 'total', 'imported', 'skipped', 'errors', 'failure']),
        ]);
    }

    /**
     * Tambah Siswa Baru beserta Akun Login & Dompet Digital
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'full_name' => ['required', 'string', 'max:150'],
            'email' => ['required', 'email', 'unique:users,email'],
            'nisn' => ['required', 'string', 'max:20', TenantUnique::make('student_profiles', 'nisn')],
            'classroom_id' => ['required', TenantExists::make('classrooms')],
            'gender' => ['required', 'in:L,P'],
            'nik' => ['nullable', 'string', 'max:20'],
            'parent_name' => ['nullable', 'string', 'max:100'],
            'parent_phone_wa' => ['nullable', 'string', 'max:25'],
            'address' => ['nullable', 'string', 'max:255'],
            'password' => ['nullable', 'string', 'min:6'],
        ]);

        app(TenantSubscriptionService::class)->assertCanAddStudents(1, errorKey: 'quota');

        $rawPassword = ! empty($validated['password']) ? $validated['password'] : 'siswa123';

        DB::transaction(function () use ($validated, $rawPassword) {
            // Akun diprovisikan petugas sekolah (bukan pendaftaran mandiri),
            // sehingga langsung dianggap terverifikasi. Banyak siswa juga tidak
            // memiliki akses ke kotak surat email yang didaftarkan sekolah.
            $user = User::create([
                'name' => $validated['full_name'],
                'email' => $validated['email'],
                'phone_number' => $validated['parent_phone_wa'] ?? null,
                'password' => Hash::make($rawPassword),
                'is_active' => true,
                'email_verified_at' => now(),
            ]);

            $user->assignRole('siswa');

            $profile = StudentProfile::create([
                'user_id' => $user->id,
                'classroom_id' => $validated['classroom_id'],
                'nisn' => $validated['nisn'],
                'nik' => $validated['nik'] ?? null,
                'full_name' => $validated['full_name'],
                'gender' => $validated['gender'],
                'parent_name' => $validated['parent_name'] ?? null,
                'parent_phone_wa' => $validated['parent_phone_wa'] ?? null,
                'address' => $validated['address'] ?? null,
            ]);

            StudentWallet::firstOrCreate(
                ['student_profile_id' => $profile->id],
                [
                    'account_number' => 'WAL-'.($profile->nisn ?: (string) rand(10000000, 99999999)),
                    'balance' => 0,
                    'daily_limit' => 50000,
                    'spent_today' => 0,
                    'pin' => Hash::make('123456'),
                    'is_active' => true,
                ]
            );
        });

        return back()->with('status', "Siswa {$validated['full_name']} berhasil ditambahkan!")
            ->with('created_credential', [
                'name' => $validated['full_name'],
                'email' => $validated['email'],
                'password' => $rawPassword,
                'nisn' => $validated['nisn'],
            ]);
    }

    /**
     * Perbarui Data Siswa
     */
    public function update(Request $request, int $id): RedirectResponse
    {
        $profile = StudentProfile::findOrFail($id);
        $user = $profile->user;

        $validated = $request->validate([
            'full_name' => ['required', 'string', 'max:150'],
            'email' => ['required', 'email', 'unique:users,email,'.$user->id],
            'nisn' => ['required', 'string', 'max:20', TenantUnique::make('student_profiles', 'nisn', $profile->id)],
            'classroom_id' => ['required', TenantExists::make('classrooms')],
            'gender' => ['required', 'in:L,P'],
            'nik' => ['nullable', 'string', 'max:20'],
            'parent_name' => ['nullable', 'string', 'max:100'],
            'parent_phone_wa' => ['nullable', 'string', 'max:25'],
            'address' => ['nullable', 'string', 'max:255'],
            'password' => ['nullable', 'string', 'min:6'],
        ]);

        DB::transaction(function () use ($validated, $profile, $user) {
            $userPayload = [
                'name' => $validated['full_name'],
                'email' => $validated['email'],
                'phone_number' => $validated['parent_phone_wa'] ?? $user->phone_number,
            ];

            if (! empty($validated['password'])) {
                $userPayload['password'] = Hash::make($validated['password']);
            }

            $user->update($userPayload);

            $profile->update([
                'classroom_id' => $validated['classroom_id'],
                'nisn' => $validated['nisn'],
                'nik' => $validated['nik'] ?? null,
                'full_name' => $validated['full_name'],
                'gender' => $validated['gender'],
                'parent_name' => $validated['parent_name'] ?? null,
                'parent_phone_wa' => $validated['parent_phone_wa'] ?? null,
                'address' => $validated['address'] ?? null,
            ]);
        });

        return back()->with('status', "Data siswa {$validated['full_name']} berhasil diperbarui!");
    }

    /**
     * Hapus Siswa
     */
    public function destroy(int $id): RedirectResponse
    {
        $profile = StudentProfile::findOrFail($id);
        $name = $profile->full_name;

        // Menghapus user akan otomatis cascade menghapus profile & wallet
        $profile->user->delete();

        return back()->with('status', "Data siswa {$name} berhasil dihapus.");
    }

    /**
     * Reset Password Akun Siswa
     */
    public function resetPassword(Request $request, int $id): RedirectResponse
    {
        $profile = StudentProfile::with('user')->findOrFail($id);

        // Str::random() memakai random_bytes (CSPRNG). rand() sebelumnya hanya
        // menghasilkan 9.000 kemungkinan dan dapat diprediksi.
        $newPassword = 'siswa-'.Str::lower(Str::random(10));

        $profile->user->update([
            'password' => Hash::make($newPassword),
        ]);

        return back()->with('status', "Password akun siswa {$profile->full_name} berhasil direset!")
            ->with('reset_credential', [
                'name' => $profile->full_name,
                'email' => $profile->user->email,
                'password' => $newPassword,
            ]);
    }

    /**
     * Unduh template Excel import data siswa.
     */
    public function downloadTemplate(SpreadsheetService $spreadsheet): StreamedResponse
    {
        $firstClassroom = Classroom::orderBy('name')->value('name') ?? 'X - RPL 1';

        return $spreadsheet->streamXlsxTemplate(
            'template_import_siswa.xlsx',
            ['full_name', 'email', 'nisn', 'classroom_name', 'gender', 'nik', 'parent_name', 'parent_phone_wa', 'address', 'password'],
            ['Budi Santoso', 'budi.santoso@sekolah.id', '0091122334', $firstClassroom, 'L', '3201010101010001', 'Bapak Santoso', '081234567890', 'Jl. Merdeka No. 1', 'siswa123'],
        );
    }

    /**
     * Import massal siswa dari file CSV atau Excel (.xlsx).
     */
    public function import(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'file' => ['required', 'file', 'mimes:csv,txt,xlsx', 'max:5120'],
        ]);

        app(TenantSubscriptionService::class)->assertCanAddStudents(1, errorKey: 'quota');

        $file = $data['file'];
        app(TenantSubscriptionService::class)->assertCanStoreBytes((int) ($file->getSize() ?: 0), 'file');
        $extension = strtolower($file->getClientOriginalExtension()) === 'xlsx' ? 'xlsx' : 'csv';
        $path = $file->storeAs('student-imports', Str::uuid().'.'.$extension, 'secure');
        if ($path === false) {
            return back()->withErrors(['file' => 'Berkas impor gagal disimpan. Coba lagi.']);
        }

        $import = null;
        $tenantId = tenancy()->initialized ? (string) tenant()->getTenantKey() : null;
        try {
            $import = StudentImport::create([
                'tenant_id' => $tenantId,
                'user_id' => $request->user()->id,
                'path' => $path,
            ]);
            ImportStudents::dispatch($import->id, $tenantId)->onConnection('database');
        } catch (Throwable $e) {
            report($e);
            $import?->delete();
            Storage::disk('secure')->delete($path);

            return back()->withErrors(['file' => 'Impor gagal masuk antrean. Coba lagi.']);
        }

        return back()->with('status', 'Impor siswa masuk antrean. Pantau hasilnya di halaman Data Siswa.');
    }

    /**
     * Kenaikan kelas atau kelulusan massal siswa.
     */
    public function batchPromote(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'action' => ['required', 'in:promote,graduate'],
            'source_classroom_id' => ['nullable', 'integer', TenantExists::make('classrooms')],
            'target_classroom_id' => ['required_if:action,promote', 'nullable', 'integer', TenantExists::make('classrooms')],
            'student_ids' => ['nullable', 'array'],
            'student_ids.*' => ['integer', TenantExists::make('student_profiles')],
            'clear_classroom_on_graduate' => ['nullable', 'boolean'],
        ]);

        $studentIds = array_values(array_filter(array_map('intval', $validated['student_ids'] ?? [])));
        $sourceClassroomId = isset($validated['source_classroom_id']) ? (int) $validated['source_classroom_id'] : null;

        if ($studentIds === [] && $sourceClassroomId === null) {
            throw ValidationException::withMessages([
                'source_classroom_id' => 'Pilih rombel asal atau centang minimal satu siswa terlebih dahulu.',
            ]);
        }

        $action = $validated['action'];
        $targetClassroomId = isset($validated['target_classroom_id']) ? (int) $validated['target_classroom_id'] : null;

        if ($action === 'promote' && $sourceClassroomId !== null && $targetClassroomId === $sourceClassroomId) {
            throw ValidationException::withMessages([
                'target_classroom_id' => 'Rombel tujuan kenaikan kelas harus berbeda dengan rombel asal.',
            ]);
        }

        $query = StudentProfile::query();
        if ($studentIds !== []) {
            $query->whereIn('id', $studentIds);
        } elseif ($sourceClassroomId !== null) {
            $query->where('classroom_id', $sourceClassroomId);
        }

        $students = $query->get();
        if ($students->isEmpty()) {
            return back()->withErrors(['source_classroom_id' => 'Tidak ada siswa yang memenuhi kriteria untuk diproses.']);
        }

        $clearClassroom = $request->boolean('clear_classroom_on_graduate', true);
        $targetClassroom = $targetClassroomId ? Classroom::find($targetClassroomId) : null;
        $activeYearId = AcademicYear::where('is_active', true)->value('id');
        $recorderId = $request->user()?->id;

        DB::transaction(function () use ($students, $action, $targetClassroomId, $clearClassroom, $targetClassroom, $activeYearId, $recorderId): void {
            foreach ($students->load('classroom') as $student) {
                $fromClass = $student->classroom?->name;

                if ($action === 'promote') {
                    $student->update([
                        'classroom_id' => $targetClassroomId,
                        'academic_status' => 'active',
                        'graduated_at' => null,
                    ]);

                    StudentMutation::create([
                        'student_profile_id' => $student->id,
                        'academic_year_id' => $activeYearId,
                        'mutation_type' => 'naik_kelas',
                        'effective_date' => now()->toDateString(),
                        'from_classroom' => $fromClass,
                        'to_classroom' => $targetClassroom?->name,
                        'reason' => 'Kenaikan kelas / perpindahan rombel massal',
                        'recorded_by_user_id' => $recorderId,
                    ]);
                } else {
                    $student->update([
                        'academic_status' => 'graduated',
                        'graduated_at' => now(),
                        'leaving_date' => now()->toDateString(),
                        'leaving_reason' => 'Lulus / Tamat Belajar',
                        'classroom_id' => $clearClassroom ? null : $student->classroom_id,
                    ]);

                    StudentMutation::create([
                        'student_profile_id' => $student->id,
                        'academic_year_id' => $activeYearId,
                        'mutation_type' => 'lulus',
                        'effective_date' => now()->toDateString(),
                        'from_classroom' => $fromClass,
                        'reason' => 'Dinyatakan Lulus / Alumni secara massal',
                        'recorded_by_user_id' => $recorderId,
                    ]);
                }
            }
        });

        $count = $students->count();
        $message = $action === 'promote'
            ? "{$count} siswa berhasil dinaikkan / dipindahkan ke rombel baru."
            : "{$count} siswa berhasil ditandai LULUS / Alumni.";

        return back()->with('status', $message);
    }
}
