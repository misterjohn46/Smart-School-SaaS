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
use App\Services\SpreadsheetService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Throwable;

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

    /**
     * Unduh template CSV import jadwal pelajaran.
     */
    public function downloadTemplate(SpreadsheetService $spreadsheet): StreamedResponse
    {
        $firstClass = Classroom::orderBy('name')->value('name') ?? 'X - RPL 1';
        $firstSubject = Subject::where('is_active', true)->orderBy('name')->value('code') ?? 'MTK-01';
        $firstTeacher = User::role(RoleName::Teacher->value)->orderBy('name')->value('email') ?? 'guru@sekolah.id';

        return $spreadsheet->streamCsv(
            'template_import_jadwal.csv',
            ['classroom_name', 'day_of_week', 'start_time', 'end_time', 'subject_code', 'teacher_email', 'room', 'order'],
            [
                [$firstClass, 'senin', '07:15', '08:45', $firstSubject, $firstTeacher, 'Ruang R.101', 1],
            ]
        );
    }

    /**
     * Import massal jadwal pelajaran dari CSV atau Excel (.xlsx).
     */
    public function import(Request $request, SpreadsheetService $spreadsheet): RedirectResponse
    {
        $request->validate([
            'file' => ['required', 'file', 'mimes:csv,txt,xlsx', 'max:5120'],
        ]);

        try {
            $rows = $spreadsheet->parseRows($request->file('file'));
        } catch (Throwable $e) {
            return back()->withErrors(['file' => $e->getMessage()]);
        }

        if ($rows === []) {
            return back()->withErrors(['file' => 'Berkas tidak berisi baris jadwal pelajaran yang dapat diimpor.']);
        }

        $activeYear = AcademicYear::where('is_active', true)->first();
        if (! $activeYear) {
            return back()->withErrors(['file' => 'Tahun ajaran aktif belum diatur.']);
        }

        $classrooms = Classroom::all()->keyBy(fn (Classroom $c): string => strtolower(trim($c->name)));
        $subjectsByCode = Subject::all()->keyBy(fn (Subject $s): string => strtolower(trim($s->code)));
        $subjectsByName = Subject::all()->keyBy(fn (Subject $s): string => strtolower(trim($s->name)));
        $teachers = User::role(RoleName::Teacher->value)->get();
        $teachersByEmail = $teachers->keyBy(fn (User $u): string => strtolower(trim($u->email)));
        $teachersByName = $teachers->keyBy(fn (User $u): string => strtolower(trim($u->name)));

        $validDays = ['senin', 'selasa', 'rabu', 'kamis', 'jumat', 'sabtu'];
        $imported = 0;
        $skipped = 0;
        $errors = [];

        DB::transaction(function () use (
            $rows,
            $activeYear,
            $classrooms,
            $subjectsByCode,
            $subjectsByName,
            $teachersByEmail,
            $teachersByName,
            $validDays,
            &$imported,
            &$skipped,
            &$errors
        ): void {
            foreach ($rows as $index => $row) {
                $lineNo = $index + 2;
                $classKey = strtolower(trim((string) ($row['classroom_name'] ?? ($row['kelas'] ?? ''))));
                $dayKey = strtolower(trim((string) ($row['day_of_week'] ?? ($row['hari'] ?? ''))));
                $startTime = trim((string) ($row['start_time'] ?? ($row['jam_mulai'] ?? '')));
                $endTime = trim((string) ($row['end_time'] ?? ($row['jam_selesai'] ?? '')));
                $subjectKey = strtolower(trim((string) ($row['subject_code'] ?? ($row['kode_mapel'] ?? ($row['mapel'] ?? '')))));
                $teacherKey = strtolower(trim((string) ($row['teacher_email'] ?? ($row['email_guru'] ?? ($row['guru'] ?? '')))));

                if ($classKey === '' || $dayKey === '' || $startTime === '' || $endTime === '' || $subjectKey === '' || $teacherKey === '') {
                    $skipped++;
                    $errors[] = "Baris {$lineNo}: kelas, hari, jam mulai/selesai, kode mapel, dan email guru wajib diisi.";

                    continue;
                }

                if (! in_array($dayKey, $validDays, true)) {
                    $skipped++;
                    $errors[] = "Baris {$lineNo}: hari '{$dayKey}' tidak valid (gunakan senin..sabtu).";

                    continue;
                }

                $classroom = $classrooms->get($classKey);
                $subject = $subjectsByCode->get($subjectKey) ?? $subjectsByName->get($subjectKey);
                $teacher = $teachersByEmail->get($teacherKey) ?? $teachersByName->get($teacherKey);

                if (! $classroom || ! $subject || ! $teacher) {
                    $skipped++;
                    $errors[] = "Baris {$lineNo}: kelas, mapel, atau guru tidak cocok dengan master data sekolah.";

                    continue;
                }

                LessonSchedule::create([
                    'academic_year_id' => $activeYear->id,
                    'classroom_id' => $classroom->id,
                    'subject_id' => $subject->id,
                    'teacher_user_id' => $teacher->id,
                    'day_of_week' => $dayKey,
                    'start_time' => substr($startTime, 0, 5),
                    'end_time' => substr($endTime, 0, 5),
                    'room' => ($row['room'] ?? '') !== '' ? $row['room'] : null,
                    'order' => max(1, (int) ($row['order'] ?? 1)),
                    'is_active' => true,
                ]);

                $imported++;
            }
        });

        return back()
            ->with('success', "Import jadwal selesai: {$imported} jadwal ditambahkan, {$skipped} dilewati.")
            ->with('import_summary', [
                'imported' => $imported,
                'skipped' => $skipped,
                'errors' => array_slice($errors, 0, 15),
            ]);
    }
}
