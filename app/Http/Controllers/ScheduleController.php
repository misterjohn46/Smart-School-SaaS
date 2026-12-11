<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Enums\RoleName;
use App\Models\AcademicYear;
use App\Models\Classroom;
use App\Models\LessonSchedule;
use App\Models\Subject;
use App\Models\User;
use App\Rules\TenantExists;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ScheduleController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $isTeacher = $user && $user->hasRole(RoleName::Teacher->value);
        $canManage = $user ? $user->hasAnyRole([
            RoleName::Admin->value,
            RoleName::Headmaster->value,
            RoleName::Operator->value,
            RoleName::SuperAdmin->value,
        ]) : false;

        $viewMode = $request->input('view_mode', ($isTeacher && ! $canManage) ? 'my_schedule' : 'classroom');

        $activeYear = AcademicYear::where('is_active', true)->first();
        $classrooms = Classroom::with('department')->orderBy('name')->get();

        $selectedClassroomId = $request->input('classroom_id')
            ? (int) $request->input('classroom_id')
            : $classrooms->first()?->id;

        $query = LessonSchedule::with(['subject', 'teacher', 'classroom.department'])
            ->where('is_active', true);

        if ($activeYear) {
            $query->where('academic_year_id', $activeYear->id);
        }

        if ($viewMode === 'my_schedule' && $user) {
            $query->where('teacher_user_id', $user->id);
        } elseif ($selectedClassroomId) {
            $query->where('classroom_id', $selectedClassroomId);
        }

        $schedules = $query->orderBy('start_time')->get();

        // Kelompokkan per hari (Senin s/d Sabtu)
        $days = ['senin', 'selasa', 'rabu', 'kamis', 'jumat', 'sabtu'];
        $groupedSchedules = [];

        foreach ($days as $day) {
            $groupedSchedules[$day] = $schedules->where('day_of_week', $day)->map(function ($item) use ($user) {
                return [
                    'id' => $item->id,
                    'time' => $item->time_slot,
                    'start_time' => substr((string) $item->start_time, 0, 5),
                    'end_time' => substr((string) $item->end_time, 0, 5),
                    'subject' => $item->subject?->name ?? 'Mata Pelajaran',
                    'subject_code' => $item->subject?->code ?? '-',
                    'subject_type' => $item->subject?->type ?? 'umum',
                    'teacher' => $item->teacher?->name ?? 'Guru Pengajar',
                    'room' => $item->room ?: 'Ruang Kelas',
                    'classroom' => $item->classroom?->name ?? '-',
                    'order' => $item->order,
                    'is_my_subject' => $user ? ($item->teacher_user_id === $user->id) : false,
                ];
            })->values()->toArray();
        }

        $totalFound = $schedules->count();

        $selectedClass = $classrooms->firstWhere('id', $selectedClassroomId);

        $subjects = Subject::where('is_active', true)->orderBy('name')->get(['id', 'code', 'name', 'type']);
        $teachers = User::role(RoleName::Teacher->value)->orderBy('name')->get(['id', 'name']);

        return Inertia::render('Academic/Schedules', [
            'viewMode' => $viewMode,
            'canManage' => $canManage,
            'isTeacher' => $isTeacher,
            'teacherName' => $user?->name ?? 'Guru Pengajar',
            'classrooms' => $classrooms->map(fn ($c) => [
                'id' => $c->id,
                'name' => $c->name,
                'department' => $c->department?->name ?? 'Umum',
            ]),
            'selectedClassroomId' => $selectedClassroomId,
            'selectedClassroom' => $selectedClass ? [
                'id' => $selectedClass->id,
                'name' => $selectedClass->name,
                'department' => $selectedClass->department?->name ?? 'Umum',
            ] : null,
            'subjects' => $subjects,
            'teachers' => $teachers,
            'schedules' => $groupedSchedules,
            'academicYear' => $activeYear?->name ?? 'Tahun Ajaran Aktif',
            'isMockup' => false,
        ]);
    }

    /**
     * Simpan jadwal baru secara instan dari modal matriks
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'academic_year_id' => ['nullable', TenantExists::make('academic_years')],
            'classroom_id' => ['required', TenantExists::make('classrooms')],
            'subject_id' => ['required', TenantExists::make('subjects')],
            'teacher_user_id' => ['required', TenantExists::make('users')],
            'day_of_week' => ['required', 'in:senin,selasa,rabu,kamis,jumat,sabtu'],
            'start_time' => ['required'],
            'end_time' => ['required'],
            'room' => ['nullable', 'string', 'max:50'],
            'order' => ['nullable', 'integer', 'min:1', 'max:12'],
        ]);

        if (empty($validated['academic_year_id'])) {
            $activeYear = AcademicYear::where('is_active', true)->first();
            $validated['academic_year_id'] = $activeYear?->id ?? 1;
        }

        if (empty($validated['order'])) {
            $validated['order'] = 1;
        }

        $validated['is_active'] = true;

        LessonSchedule::create($validated);

        return redirect()->back()->with('success', 'Jadwal pelajaran berhasil ditambahkan!');
    }

    /**
     * Hapus jadwal pelajaran secara langsung
     */
    public function destroy(int|string $id): RedirectResponse
    {
        $schedule = LessonSchedule::findOrFail($id);
        $schedule->delete();

        return redirect()->back()->with('success', 'Jadwal pelajaran berhasil dihapus!');
    }
}
