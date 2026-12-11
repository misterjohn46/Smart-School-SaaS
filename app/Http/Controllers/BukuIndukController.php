<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\ResolvesSchoolIdentity;
use App\Models\AcademicYear;
use App\Models\Classroom;
use App\Models\StudentGrade;
use App\Models\StudentMutation;
use App\Models\StudentProfile;
use App\Models\StudentReportRemark;
use App\Models\StudentViolation;
use App\Rules\TenantExists;
use App\Rules\TenantUnique;
use App\Services\SpreadsheetService;
use App\Services\WebpImage;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class BukuIndukController extends Controller
{
    use ResolvesSchoolIdentity;

    /**
     * Daftar Arsip Buku Induk Siswa.
     */
    public function index(Request $request): Response
    {
        $search = trim((string) $request->input('search', ''));
        $classroomId = $request->input('classroom_id');
        $status = (string) $request->input('academic_status', 'all');

        $query = StudentProfile::with(['user', 'classroom.department'])
            ->withCount(['mutations', 'grades']);

        if ($search !== '') {
            $query->where(function ($q) use ($search): void {
                $q->where('full_name', 'like', "%{$search}%")
                    ->orWhere('nis', 'like', "%{$search}%")
                    ->orWhere('nisn', 'like', "%{$search}%")
                    ->orWhere('nik', 'like', "%{$search}%");
            });
        }

        if (! empty($classroomId)) {
            $query->where('classroom_id', (int) $classroomId);
        }

        if (in_array($status, ['active', 'graduated', 'mutated', 'inactive'], true)) {
            $query->where('academic_status', $status);
        }

        $students = $query->orderByRaw('CASE WHEN nis IS NULL OR nis = \'\' THEN 1 ELSE 0 END')
            ->orderBy('nis')
            ->orderBy('full_name')
            ->paginate(15)
            ->withQueryString()
            ->through(function (StudentProfile $s): array {
                return [
                    'id' => $s->id,
                    'hash_id' => $s->hash_id,
                    'nis' => $s->nis,
                    'nisn' => $s->nisn,
                    'nik' => $s->nik,
                    'full_name' => $s->full_name,
                    'gender' => $s->gender,
                    'birth_place' => $s->birth_place,
                    'birth_date_label' => $s->birth_date?->format('d M Y'),
                    'classroom' => $s->classroom?->name,
                    'department' => $s->classroom?->department?->name,
                    'academic_status' => $s->academic_status ?: 'active',
                    'admission_date_label' => $s->admission_date?->format('d M Y'),
                    'photo_url' => $s->photo_path ? route('academic.buku-induk.photo', $s->hash_id) : null,
                    'mutations_count' => (int) ($s->mutations_count ?? 0),
                    'grades_count' => (int) ($s->grades_count ?? 0),
                    'completeness' => $this->calculateCompleteness($s),
                ];
            });

        $totalCount = StudentProfile::count();
        $activeCount = StudentProfile::where('academic_status', 'active')->count();
        $graduatedCount = StudentProfile::where('academic_status', 'graduated')->count();
        $mutatedCount = StudentProfile::whereIn('academic_status', ['mutated', 'inactive'])->count();
        $withNisCount = StudentProfile::whereNotNull('nis')->where('nis', '!=', '')->count();

        return Inertia::render('Academic/BukuInduk/Index', [
            'students' => $students,
            'classrooms' => Classroom::orderBy('name')->get(['id', 'name']),
            'filters' => [
                'search' => $search,
                'classroom_id' => $classroomId ? (int) $classroomId : '',
                'academic_status' => $status,
            ],
            'stats' => [
                'total' => $totalCount,
                'active' => $activeCount,
                'graduated' => $graduatedCount,
                'mutated' => $mutatedCount,
                'with_nis' => $withNisCount,
            ],
        ]);
    }

    /**
     * Halaman Detail Lengkap & Formulir Buku Induk Satu Siswa.
     */
    public function show(string $hashId): Response
    {
        $student = StudentProfile::with(['user', 'classroom.department'])
            ->whereHashId($hashId)
            ->firstOrFail();

        $dossier = $this->buildDossier($student);

        return Inertia::render('Academic/BukuInduk/Show', [
            'student' => $this->transformDetail($student),
            'academicHistory' => $dossier['academicHistory'],
            'mutations' => $dossier['mutations'],
            'bkSummary' => $dossier['bkSummary'],
            'academicYears' => AcademicYear::orderByDesc('name')->get(['id', 'name', 'semester', 'is_active']),
            'classrooms' => Classroom::orderBy('name')->get(['id', 'name']),
        ]);
    }

    /**
     * Perbarui Data Biodata Induk, Orang Tua, Wali, & Kelulusan Siswa.
     */
    public function update(Request $request, string $hashId): RedirectResponse
    {
        $student = StudentProfile::whereHashId($hashId)->firstOrFail();

        $validated = $request->validate([
            'nis' => ['nullable', 'string', 'max:30', TenantUnique::make('student_profiles', 'nis', $student->id)],
            'nisn' => ['required', 'string', 'max:20', TenantUnique::make('student_profiles', 'nisn', $student->id)],
            'nik' => ['nullable', 'string', 'max:20'],
            'full_name' => ['required', 'string', 'max:150'],
            'gender' => ['required', 'in:L,P'],
            'birth_place' => ['nullable', 'string', 'max:60'],
            'birth_date' => ['nullable', 'date'],
            'religion' => ['nullable', 'string', 'max:30'],
            'citizenship' => ['nullable', 'string', 'max:40'],
            'child_order' => ['nullable', 'integer', 'min:1', 'max:30'],
            'siblings_count' => ['nullable', 'integer', 'min:0', 'max:30'],
            'blood_type' => ['nullable', 'in:A,B,AB,O'],
            'height_cm' => ['nullable', 'integer', 'min:50', 'max:250'],
            'weight_kg' => ['nullable', 'integer', 'min:10', 'max:250'],
            'address' => ['nullable', 'string', 'max:500'],

            'previous_school' => ['nullable', 'string', 'max:150'],
            'previous_diploma_number' => ['nullable', 'string', 'max:60'],
            'admission_date' => ['nullable', 'date'],
            'admission_classroom' => ['nullable', 'string', 'max:50'],

            'father_name' => ['nullable', 'string', 'max:150'],
            'father_nik' => ['nullable', 'string', 'max:20'],
            'father_education' => ['nullable', 'string', 'max:50'],
            'father_occupation' => ['nullable', 'string', 'max:80'],
            'father_income' => ['nullable', 'string', 'max:60'],

            'mother_name' => ['nullable', 'string', 'max:150'],
            'mother_nik' => ['nullable', 'string', 'max:20'],
            'mother_education' => ['nullable', 'string', 'max:50'],
            'mother_occupation' => ['nullable', 'string', 'max:80'],
            'mother_income' => ['nullable', 'string', 'max:60'],

            'guardian_name' => ['nullable', 'string', 'max:150'],
            'guardian_relation' => ['nullable', 'string', 'max:50'],
            'guardian_occupation' => ['nullable', 'string', 'max:80'],
            'guardian_phone' => ['nullable', 'string', 'max:25'],

            'graduation_diploma_number' => ['nullable', 'string', 'max:60'],
            'graduation_skhu_number' => ['nullable', 'string', 'max:60'],
            'leaving_date' => ['nullable', 'date'],
            'leaving_reason' => ['nullable', 'string', 'max:255'],
            'leaving_destination' => ['nullable', 'string', 'max:150'],

            'photo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
        ]);

        $photoPath = $student->photo_path;
        if ($request->hasFile('photo')) {
            $newPath = WebpImage::storeUpload($request->file('photo'), 'buku_induk/photos', 'local', 'photo');
            if (is_string($photoPath) && $photoPath !== '' && ! str_contains($photoPath, '..')) {
                Storage::disk('local')->delete($photoPath);
                Storage::disk('public')->delete($photoPath);
            }
            $photoPath = $newPath;
        }

        $payload = collect($validated)->except('photo')->all();
        $payload['photo_path'] = $photoPath;
        if (empty($payload['citizenship'])) {
            $payload['citizenship'] = 'Indonesia';
        }

        if (! empty($payload['father_name']) && empty($student->parent_name)) {
            $payload['parent_name'] = $payload['father_name'];
        }

        DB::transaction(function () use ($student, $payload): void {
            $student->update($payload);

            if ($student->user) {
                $student->user->update([
                    'name' => $payload['full_name'],
                    'nisn' => $payload['nisn'],
                ]);
            }
        });

        return back()->with('status', "Data Buku Induk siswa {$validated['full_name']} berhasil diperbarui.");
    }

    /**
     * Catat Peristiwa Mutasi Siswa (Masuk, Naik Kelas, Pindah Keluar, Lulus, Keluar).
     */
    public function storeMutation(Request $request, string $hashId): RedirectResponse
    {
        $student = StudentProfile::with('classroom')->whereHashId($hashId)->firstOrFail();

        $validated = $request->validate([
            'academic_year_id' => ['nullable', 'integer', TenantExists::make('academic_years')],
            'mutation_type' => ['required', 'in:masuk,naik_kelas,tinggal_kelas,pindah_keluar,lulus,keluar'],
            'effective_date' => ['required', 'date'],
            'from_classroom' => ['nullable', 'string', 'max:60'],
            'to_classroom' => ['nullable', 'string', 'max:60'],
            'destination_school' => ['nullable', 'string', 'max:150'],
            'certificate_number' => ['nullable', 'string', 'max:80'],
            'reason' => ['nullable', 'string', 'max:500'],
        ]);

        $type = $validated['mutation_type'];

        DB::transaction(function () use ($student, $validated, $type, $request): void {
            StudentMutation::create([
                'student_profile_id' => $student->id,
                'academic_year_id' => $validated['academic_year_id'] ?? AcademicYear::where('is_active', true)->value('id'),
                'mutation_type' => $type,
                'effective_date' => $validated['effective_date'],
                'from_classroom' => ($validated['from_classroom'] ?? '') ?: $student->classroom?->name,
                'to_classroom' => $validated['to_classroom'] ?? null,
                'destination_school' => $validated['destination_school'] ?? null,
                'certificate_number' => $validated['certificate_number'] ?? null,
                'reason' => $validated['reason'] ?? null,
                'recorded_by_user_id' => $request->user()?->id,
            ]);

            if ($type === 'lulus') {
                $student->update([
                    'academic_status' => 'graduated',
                    'graduated_at' => $validated['effective_date'],
                    'leaving_date' => $validated['effective_date'],
                    'leaving_reason' => ($validated['reason'] ?? '') ?: 'Lulus / Tamat Belajar',
                    'leaving_destination' => ($validated['destination_school'] ?? '') ?: $student->leaving_destination,
                    'graduation_diploma_number' => ($validated['certificate_number'] ?? '') ?: $student->graduation_diploma_number,
                    'classroom_id' => null,
                ]);
            } elseif (in_array($type, ['pindah_keluar', 'keluar'], true)) {
                $student->update([
                    'academic_status' => 'mutated',
                    'leaving_date' => $validated['effective_date'],
                    'leaving_reason' => ($validated['reason'] ?? '') ?: ($type === 'pindah_keluar' ? 'Pindah Sekolah' : 'Mengundurkan Diri / Keluar'),
                    'leaving_destination' => $validated['destination_school'] ?? null,
                    'classroom_id' => null,
                ]);
            } elseif ($type === 'masuk') {
                $student->update([
                    'academic_status' => 'active',
                    'admission_date' => $student->admission_date ?: $validated['effective_date'],
                    'admission_classroom' => $student->admission_classroom ?: ($validated['to_classroom'] ?? $student->classroom?->name),
                ]);
            }
        });

        return back()->with('status', 'Catatan mutasi siswa berhasil ditambahkan ke Buku Induk.');
    }

    /**
     * Sajikan Pas Foto Siswa secara Aman Per Tenant.
     */
    public function photo(string $hashId): StreamedResponse
    {
        $student = StudentProfile::whereHashId($hashId)->firstOrFail();
        $path = $student->photo_path;

        if (! is_string($path) || $path === '' || str_contains($path, '..')) {
            abort(404);
        }

        $disk = Storage::disk('local')->exists($path)
            ? Storage::disk('local')
            : (Storage::disk('public')->exists($path) ? Storage::disk('public') : null);

        if (! $disk) {
            abort(404);
        }

        return $disk->response($path);
    }

    /**
     * Cetak PDF Resmi Lembar Buku Induk Satu Siswa (Biodata + Nilai Lintas Semester + Mutasi).
     */
    public function printPdf(string $hashId): HttpResponse
    {
        $student = StudentProfile::with(['user', 'classroom.department'])
            ->whereHashId($hashId)
            ->firstOrFail();

        $dossier = $this->buildDossier($student);
        $schoolInfo = $this->resolveSchoolIdentity();

        $pdf = Pdf::loadView('pdf.buku-induk', [
            'schoolInfo' => $schoolInfo,
            'student' => $student,
            'photoDataUri' => $this->resolvePdfPhotoDataUri($student->photo_path),
            'academicHistory' => $dossier['academicHistory'],
            'mutations' => $dossier['mutations'],
            'bkSummary' => $dossier['bkSummary'],
            'printedAt' => now(),
        ])->setPaper('a4', 'portrait');

        $identifier = $student->nis ?: ($student->nisn ?: $student->id);
        $fileName = 'Buku_Induk_'.Str::slug((string) $identifier.'_'.$student->full_name).'.pdf';

        return $pdf->stream($fileName);
    }

    /**
     * Ekspor Daftar Induk Siswa Lengkap ke CSV / Excel.
     */
    public function exportCsv(Request $request, SpreadsheetService $spreadsheet): StreamedResponse
    {
        $status = (string) $request->input('academic_status', 'all');
        $classroomId = $request->input('classroom_id');

        $query = StudentProfile::with(['classroom']);
        if (! empty($classroomId)) {
            $query->where('classroom_id', (int) $classroomId);
        }
        if (in_array($status, ['active', 'graduated', 'mutated', 'inactive'], true)) {
            $query->where('academic_status', $status);
        }

        $rows = [];
        foreach ($query->orderBy('nis')->orderBy('full_name')->get() as $idx => $s) {
            $rows[] = [
                $idx + 1,
                $s->nis ?? '',
                $s->nisn,
                $s->nik ?? '',
                $s->full_name,
                $s->gender,
                $s->birth_place ?? '',
                $s->birth_date?->format('Y-m-d') ?? '',
                $s->religion ?? '',
                $s->classroom?->name ?? '-',
                $s->academic_status ?: 'active',
                $s->admission_date?->format('Y-m-d') ?? '',
                $s->previous_school ?? '',
                $s->father_name ?: ($s->parent_name ?? ''),
                $s->mother_name ?? '',
                $s->guardian_name ?? '',
                $s->parent_phone_wa ?? '',
                $s->address ?? '',
                $s->leaving_date?->format('Y-m-d') ?? '',
                $s->graduation_diploma_number ?? '',
                $s->leaving_reason ?? '',
            ];
        }

        return $spreadsheet->streamCsv(
            'Buku_Induk_Siswa_'.now()->format('Y-m-d').'.csv',
            ['No', 'NIS', 'NISN', 'NIK', 'Nama Lengkap', 'JK', 'Tempat Lahir', 'Tanggal Lahir', 'Agama', 'Kelas Terakhir', 'Status', 'Tgl Diterima', 'Asal Sekolah', 'Nama Ayah', 'Nama Ibu', 'Nama Wali', 'No HP/WA', 'Alamat', 'Tgl Lulus/Keluar', 'No Seri Ijazah', 'Keterangan Keluar'],
            $rows
        );
    }

    /**
     * Kumpulkan riwayat rapor lintas semester, mutasi, dan catatan BK satu siswa.
     *
     * @return array{
     *     academicHistory: list<array<string, mixed>>,
     *     mutations: list<array<string, mixed>>,
     *     bkSummary: array{achievements: int, violations: int, total_violation_points: int, recent_notes: list<array<string, mixed>>}
     * }
     */
    private function buildDossier(StudentProfile $student): array
    {
        $grades = StudentGrade::with(['academicYear', 'subject', 'classroom'])
            ->where('student_profile_id', $student->id)
            ->orderBy('academic_year_id')
            ->get()
            ->groupBy('academic_year_id');

        $remarks = StudentReportRemark::with(['academicYear', 'classroom'])
            ->where('student_profile_id', $student->id)
            ->get()
            ->keyBy('academic_year_id');

        $yearIds = $grades->keys()->merge($remarks->keys())->unique()->values();
        $years = AcademicYear::whereIn('id', $yearIds)->orderBy('name')->get()->keyBy('id');

        $academicHistory = [];
        foreach ($years as $yearId => $year) {
            $yearGrades = $grades->get($yearId, collect());
            $remark = $remarks->get($yearId);
            $classroomName = $remark?->classroom?->name
                ?? $yearGrades->first()?->classroom?->name
                ?? '-';

            $subjects = $yearGrades->map(fn (StudentGrade $g): array => [
                'code' => $g->subject?->code ?? '-',
                'name' => $g->subject?->name ?? 'Mata Pelajaran',
                'kkm' => (int) ($g->subject?->kkm ?? 75),
                'overall_score' => (float) $g->overall_score,
                'letter_grade' => $g->letter_grade,
                'is_passed' => (bool) $g->is_passed,
            ])->values()->all();

            $avg = count($subjects) > 0
                ? round(array_sum(array_column($subjects, 'overall_score')) / count($subjects), 2)
                : 0.0;

            $academicHistory[] = [
                'academic_year_id' => $year->id,
                'year_name' => $year->name,
                'semester' => $year->semester,
                'classroom_name' => $classroomName,
                'average_score' => $avg,
                'subjects_count' => count($subjects),
                'subjects' => $subjects,
                'attendance_sick' => (int) ($remark?->attendance_sick ?? 0),
                'attendance_permission' => (int) ($remark?->attendance_permission ?? 0),
                'attendance_unexcused' => (int) ($remark?->attendance_unexcused ?? 0),
                'promotion_status' => $remark?->promotion_status ?? 'dalam_proses',
                'homeroom_notes' => $remark?->homeroom_notes,
            ];
        }

        $mutations = $student->mutations()
            ->with(['academicYear', 'recordedBy'])
            ->get()
            ->map(fn (StudentMutation $m): array => [
                'id' => $m->id,
                'mutation_type' => $m->mutation_type,
                'type_label' => $this->mutationTypeLabel($m->mutation_type),
                'effective_date' => $m->effective_date->format('d M Y'),
                'academic_year' => $m->academicYear ? "{$m->academicYear->name} ({$m->academicYear->semester})" : '-',
                'from_classroom' => $m->from_classroom,
                'to_classroom' => $m->to_classroom,
                'destination_school' => $m->destination_school,
                'certificate_number' => $m->certificate_number,
                'reason' => $m->reason,
                'recorded_by' => $m->recordedBy?->name ?? 'Sistem',
            ])->values()->all();

        $violations = StudentViolation::with('category')
            ->where('student_id', $student->id)
            ->orderByDesc('date')
            ->get();

        $achievementsCount = $violations->filter(fn (StudentViolation $v): bool => $v->category?->type === 'prestasi')->count();
        $violationItems = $violations->filter(fn (StudentViolation $v): bool => $v->category?->type !== 'prestasi');

        $bkSummary = [
            'achievements' => $achievementsCount,
            'violations' => $violationItems->count(),
            'total_violation_points' => (int) $violationItems->sum('points'),
            'recent_notes' => $violations->take(10)->map(fn (StudentViolation $v): array => [
                'date' => $v->date->format('d M Y'),
                'type' => $v->category?->type ?? 'pelanggaran',
                'category' => $v->category?->name ?? 'Catatan BK',
                'points' => (int) $v->points,
                'notes' => $v->notes,
            ])->values()->all(),
        ];

        return [
            'academicHistory' => $academicHistory,
            'mutations' => $mutations,
            'bkSummary' => $bkSummary,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function transformDetail(StudentProfile $s): array
    {
        return [
            'id' => $s->id,
            'hash_id' => $s->hash_id,
            'nis' => $s->nis ?? '',
            'nisn' => $s->nisn,
            'nik' => $s->nik ?? '',
            'full_name' => $s->full_name,
            'gender' => $s->gender,
            'birth_place' => $s->birth_place ?? '',
            'birth_date' => $s->birth_date?->format('Y-m-d') ?? '',
            'religion' => $s->religion ?? '',
            'citizenship' => $s->citizenship ?: 'Indonesia',
            'child_order' => $s->child_order,
            'siblings_count' => $s->siblings_count,
            'blood_type' => $s->blood_type ?? '',
            'height_cm' => $s->height_cm,
            'weight_kg' => $s->weight_kg,
            'address' => $s->address ?? '',
            'email' => $s->user?->email ?? '',
            'classroom_name' => $s->classroom?->name ?? 'Belum Masuk Kelas',
            'department_name' => $s->classroom?->department?->name ?? '-',
            'academic_status' => $s->academic_status ?: 'active',
            'previous_school' => $s->previous_school ?? '',
            'previous_diploma_number' => $s->previous_diploma_number ?? '',
            'admission_date' => $s->admission_date?->format('Y-m-d') ?? '',
            'admission_classroom' => $s->admission_classroom ?? '',
            'parent_name' => $s->parent_name ?? '',
            'parent_phone_wa' => $s->parent_phone_wa ?? '',
            'father_name' => $s->father_name ?? '',
            'father_nik' => $s->father_nik ?? '',
            'father_education' => $s->father_education ?? '',
            'father_occupation' => $s->father_occupation ?? '',
            'father_income' => $s->father_income ?? '',
            'mother_name' => $s->mother_name ?? '',
            'mother_nik' => $s->mother_nik ?? '',
            'mother_education' => $s->mother_education ?? '',
            'mother_occupation' => $s->mother_occupation ?? '',
            'mother_income' => $s->mother_income ?? '',
            'guardian_name' => $s->guardian_name ?? '',
            'guardian_relation' => $s->guardian_relation ?? '',
            'guardian_occupation' => $s->guardian_occupation ?? '',
            'guardian_phone' => $s->guardian_phone ?? '',
            'graduation_diploma_number' => $s->graduation_diploma_number ?? '',
            'graduation_skhu_number' => $s->graduation_skhu_number ?? '',
            'leaving_date' => $s->leaving_date?->format('Y-m-d') ?? '',
            'leaving_reason' => $s->leaving_reason ?? '',
            'leaving_destination' => $s->leaving_destination ?? '',
            'photo_url' => $s->photo_path ? route('academic.buku-induk.photo', $s->hash_id) : null,
            'completeness' => $this->calculateCompleteness($s),
        ];
    }

    private function calculateCompleteness(StudentProfile $s): int
    {
        $fields = [
            $s->nis,
            $s->nisn,
            $s->nik,
            $s->birth_place,
            $s->birth_date,
            $s->religion,
            $s->address,
            $s->previous_school,
            $s->admission_date,
            $s->father_name ?: $s->parent_name,
            $s->mother_name,
            $s->photo_path,
        ];

        $filled = count(array_filter($fields, static fn ($v): bool => $v !== null && $v !== ''));

        return (int) round(($filled / count($fields)) * 100);
    }

    private function mutationTypeLabel(string $type): string
    {
        return match ($type) {
            'masuk' => 'Siswa Baru / Pindahan Masuk',
            'naik_kelas' => 'Naik Kelas / Pindah Rombel',
            'tinggal_kelas' => 'Tinggal Kelas',
            'pindah_keluar' => 'Pindah Sekolah (Mutasi Keluar)',
            'lulus' => 'Lulus / Tamat Belajar',
            'keluar' => 'Mengundurkan Diri / Keluar',
            default => ucfirst(str_replace('_', ' ', $type)),
        };
    }

    private function resolvePdfPhotoDataUri(?string $path): ?string
    {
        if (! is_string($path) || $path === '' || str_contains($path, '..')) {
            return null;
        }

        $disk = Storage::disk('local')->exists($path)
            ? Storage::disk('local')
            : (Storage::disk('public')->exists($path) ? Storage::disk('public') : null);

        if (! $disk) {
            return null;
        }

        $binary = $disk->get($path);
        if (! is_string($binary) || $binary === '') {
            return null;
        }

        // DomPDF paling stabil merender PNG data URI dibandingkan WebP pada semua ekstensi GD.
        $image = @imagecreatefromstring($binary);
        if ($image === false) {
            return null;
        }

        ob_start();
        imagepng($image);
        $png = ob_get_clean();
        imagedestroy($image);

        if (! is_string($png) || $png === '') {
            return null;
        }

        return 'data:image/png;base64,'.base64_encode($png);
    }
}
