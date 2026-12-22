<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\AcademicYear;
use App\Models\Extracurricular;
use App\Models\ExtracurricularMember;
use App\Models\StudentProfile;
use App\Rules\TenantExists;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ExtracurricularController extends Controller
{
    public function index(Request $request): Response
    {
        $academicYears = AcademicYear::orderByDesc('name')->get(['id', 'name', 'semester', 'is_active']);
        $activeYear = AcademicYear::where('is_active', true)->first() ?? $academicYears->first();

        $extracurriculars = Extracurricular::withCount('members')
            ->orderBy('name')
            ->get()
            ->map(fn (Extracurricular $e): array => [
                'id' => $e->id,
                'hashid' => $e->hashid,
                'name' => $e->name,
                'code' => $e->code,
                'coach_name' => $e->coach_name,
                'schedule' => $e->schedule,
                'location' => $e->location,
                'description' => $e->description,
                'is_active' => $e->is_active,
                'members_count' => (int) ($e->members_count ?? 0),
            ])->values()->all();

        $selectedExtId = $request->filled('extracurricular_id') ? (int) $request->input('extracurricular_id') : null;
        $membersQuery = ExtracurricularMember::with(['extracurricular', 'studentProfile.classroom', 'academicYear'])
            ->latest('id');

        if ($selectedExtId !== null) {
            $membersQuery->where('extracurricular_id', $selectedExtId);
        }

        $members = $membersQuery->take(300)->get()->map(fn (ExtracurricularMember $m): array => [
            'id' => $m->id,
            'hashid' => $m->hashid,
            'extracurricular_id' => $m->extracurricular_id,
            'extracurricular_name' => $m->extracurricular?->name ?? '-',
            'student_profile_id' => $m->student_profile_id,
            'student_name' => $m->studentProfile?->full_name ?? 'Siswa',
            'student_nisn' => $m->studentProfile?->nisn ?? '-',
            'classroom_name' => $m->studentProfile?->classroom?->name ?? '-',
            'academic_year_id' => $m->academic_year_id,
            'academic_year_label' => $m->academicYear ? "{$m->academicYear->name} ({$m->academicYear->semester})" : 'Semua',
            'predicate' => $m->predicate,
            'notes' => $m->notes,
        ])->values()->all();

        $students = StudentProfile::with('classroom')
            ->orderBy('full_name')
            ->get()
            ->map(fn (StudentProfile $s): array => [
                'id' => $s->id,
                'name' => $s->full_name ?: '-',
                'nisn' => $s->nisn ?: '-',
                'classroom_name' => $s->classroom?->name ?? '-',
            ])->values()->all();

        return Inertia::render('Academic/Extracurriculars/Index', [
            'extracurriculars' => $extracurriculars,
            'members' => $members,
            'students' => $students,
            'academicYears' => $academicYears,
            'activeYearId' => $activeYear?->id,
            'selectedExtId' => $selectedExtId,
            'stats' => [
                'total_clubs' => Extracurricular::count(),
                'active_clubs' => Extracurricular::where('is_active', true)->count(),
                'total_members' => ExtracurricularMember::count(),
                'very_good_count' => ExtracurricularMember::where('predicate', 'Sangat Baik')->count(),
            ],
            'flashStatus' => session('status'),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'code' => ['nullable', 'string', 'max:30'],
            'coach_name' => ['nullable', 'string', 'max:150'],
            'schedule' => ['nullable', 'string', 'max:120'],
            'location' => ['nullable', 'string', 'max:120'],
            'description' => ['nullable', 'string', 'max:1000'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        Extracurricular::create([
            'name' => $validated['name'],
            'code' => $validated['code'] ?? null,
            'coach_name' => $validated['coach_name'] ?? null,
            'schedule' => $validated['schedule'] ?? null,
            'location' => $validated['location'] ?? null,
            'description' => $validated['description'] ?? null,
            'is_active' => $request->boolean('is_active', true),
        ]);

        return back()->with('status', "Ekstrakurikuler '{$validated['name']}' berhasil ditambahkan.");
    }

    public function update(Request $request, string|int $id): RedirectResponse
    {
        $club = $this->resolveClub($id);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'code' => ['nullable', 'string', 'max:30'],
            'coach_name' => ['nullable', 'string', 'max:150'],
            'schedule' => ['nullable', 'string', 'max:120'],
            'location' => ['nullable', 'string', 'max:120'],
            'description' => ['nullable', 'string', 'max:1000'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        $club->update([
            'name' => $validated['name'],
            'code' => $validated['code'] ?? null,
            'coach_name' => $validated['coach_name'] ?? null,
            'schedule' => $validated['schedule'] ?? null,
            'location' => $validated['location'] ?? null,
            'description' => $validated['description'] ?? null,
            'is_active' => $request->boolean('is_active', true),
        ]);

        return back()->with('status', "Ekstrakurikuler '{$club->name}' berhasil diperbarui.");
    }

    public function destroy(string|int $id): RedirectResponse
    {
        $this->resolveClub($id)->delete();

        return back()->with('status', 'Ekstrakurikuler berhasil dihapus.');
    }

    public function storeMember(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'extracurricular_id' => ['required', TenantExists::make('extracurriculars')],
            'student_profile_id' => ['required', TenantExists::make('student_profiles')],
            'academic_year_id' => ['nullable', TenantExists::make('academic_years')],
            'predicate' => ['required', 'in:Sangat Baik,Baik,Cukup,Kurang'],
            'notes' => ['nullable', 'string', 'max:255'],
        ]);

        ExtracurricularMember::updateOrCreate(
            [
                'extracurricular_id' => (int) $validated['extracurricular_id'],
                'student_profile_id' => (int) $validated['student_profile_id'],
                'academic_year_id' => $validated['academic_year_id'] ?? null,
            ],
            [
                'predicate' => $validated['predicate'],
                'notes' => $validated['notes'] ?? null,
            ]
        );

        return back()->with('status', 'Anggota dan predikat ekstrakurikuler berhasil disimpan (otomatis terhubung ke e-Raport).');
    }

    public function destroyMember(string|int $id): RedirectResponse
    {
        $member = is_numeric($id)
            ? ExtracurricularMember::findOrFail((int) $id)
            : (ExtracurricularMember::findByHashId((string) $id) ?? ExtracurricularMember::findOrFail($id));
        $member->delete();

        return back()->with('status', 'Anggota ekstrakurikuler berhasil dihapus.');
    }

    private function resolveClub(string|int $id): Extracurricular
    {
        if (is_numeric($id)) {
            return Extracurricular::findOrFail((int) $id);
        }

        return Extracurricular::findByHashId((string) $id) ?? Extracurricular::findOrFail($id);
    }
}
