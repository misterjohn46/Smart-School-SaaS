<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\Attendance;
use App\Models\Classroom;
use App\Models\LessonAttendance;
use App\Models\LessonSchedule;
use App\Models\StudentProfile;
use App\Rules\TenantExists;
use App\Services\SpreadsheetService;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ClassroomAttendanceController extends Controller
{
    /**
     * Halaman Matriks Presensi Siswa per Kelas & per Jam Pelajaran
     */
    public function index(Request $request): Response
    {
        $user = $request->user();
        $date = $request->input('date', Carbon::today()->toDateString());
        $carbonDate = Carbon::parse($date);

        $dayMap = [
            1 => 'senin',
            2 => 'selasa',
            3 => 'rabu',
            4 => 'kamis',
            5 => 'jumat',
            6 => 'sabtu',
            0 => 'minggu',
        ];
        $dayOfWeek = $dayMap[$carbonDate->dayOfWeek] ?? 'senin';

        // 1. Daftar Rombel Kelas Aktif
        $classrooms = Classroom::with('department')
            ->orderBy('name')
            ->get()
            ->map(fn ($c) => [
                'id' => $c->id,
                'name' => $c->name,
                'department' => $c->department?->name ?? 'Umum',
                'capacity' => $c->capacity,
            ]);

        // Tentukan kelas yang dipilih
        $selectedClassroomId = $request->input('classroom_id');
        if (! $selectedClassroomId && $classrooms->isNotEmpty()) {
            // Cek jika guru adalah wali kelas
            $homeroom = Classroom::where('homeroom_teacher_id', $user->id)->first();
            $selectedClassroomId = $homeroom ? $homeroom->id : $classrooms->first()['id'];
        }
        $selectedClassroomId = $selectedClassroomId ? (int) $selectedClassroomId : null;

        $selectedClassroom = $selectedClassroomId
            ? Classroom::with(['department', 'homeroomTeacher'])->find($selectedClassroomId)
            : null;

        // 2. Daftar Jadwal Pelajaran untuk Kelas pada Hari Tersebut
        $schedules = collect();
        if ($selectedClassroomId) {
            $schedules = LessonSchedule::with(['subject', 'teacher'])
                ->where('classroom_id', $selectedClassroomId)
                ->where('day_of_week', $dayOfWeek)
                ->where('is_active', true)
                ->orderBy('start_time')
                ->get()
                ->map(fn ($s) => [
                    'id' => $s->id,
                    'subject_name' => $s->subject?->name ?? 'Mata Pelajaran',
                    'teacher_name' => $s->teacher?->name ?? 'Guru Pengajar',
                    'time_slot' => $s->time_slot,
                    'room' => $s->room ?: '-',
                    'order' => $s->order,
                ]);
        }

        $selectedScheduleId = $request->input('schedule_id');
        $selectedScheduleId = $selectedScheduleId ? (int) $selectedScheduleId : null;

        // 3. Daftar Siswa dalam Kelas Terpilih
        $studentsData = collect();
        if ($selectedClassroomId) {
            $students = StudentProfile::with('user')
                ->where('classroom_id', $selectedClassroomId)
                ->orderBy('full_name')
                ->get();

            // Ambil rekaman absensi yang sudah tersimpan untuk kelas, tanggal, dan jadwal ini
            $existingQuery = LessonAttendance::where('classroom_id', $selectedClassroomId)
                ->whereDate('date', $date);

            if ($selectedScheduleId) {
                $existingQuery->where('lesson_schedule_id', $selectedScheduleId);
            }

            $existingAttendances = $existingQuery->get()->keyBy('student_user_id');

            // Juga cek attendances harian sebagai fallback
            $dailyAttendances = Attendance::where('classroom_id', $selectedClassroomId)
                ->whereDate('date', $date)
                ->get()
                ->keyBy('user_id');

            $studentsData = $students->map(function ($sp) use ($existingAttendances, $dailyAttendances) {
                $lessonAtt = $existingAttendances->get($sp->user_id);
                $dailyAtt = $dailyAttendances->get($sp->user_id);

                $status = $lessonAtt?->status ?? $dailyAtt?->status ?? 'hadir';
                $notes = $lessonAtt?->notes ?? $dailyAtt?->notes ?? '';
                $isRecorded = $lessonAtt !== null || $dailyAtt !== null;

                return [
                    'id' => $sp->id,
                    'user_id' => $sp->user_id,
                    // student_profiles tidak punya kolom `nis` (hanya `nisn`), dan
                    // User tidak punya accessor `profile_photo_url` - foto siswa
                    // tersimpan di student_profiles.photo_path.
                    'nis' => $sp->nisn ?: '-',
                    'nisn' => $sp->nisn ?: '-',
                    'name' => $sp->full_name ?: ($sp->user?->name ?: 'Siswa'),
                    'gender' => $sp->gender ?: 'L',
                    'avatar' => $sp->photo_path ?: null,
                    'status' => $status,
                    'notes' => $notes,
                    'is_recorded' => $isRecorded,
                ];
            });
        }

        // 4. Ringkasan Statistik Presensi Kelas (Live Counters)
        $totalStudents = $studentsData->count();
        $countHadir = $studentsData->where('status', 'hadir')->count();
        $countTerlambat = $studentsData->where('status', 'terlambat')->count();
        $countSakit = $studentsData->where('status', 'sakit')->count();
        $countIzin = $studentsData->where('status', 'izin')->count();
        $countAlpa = $studentsData->where('status', 'alpa')->count();

        $presentEffective = $countHadir + $countTerlambat;
        $attendanceRate = $totalStudents > 0
            ? number_format(($presentEffective / $totalStudents) * 100, 1).'%'
            : '0%';

        $summary = [
            'total_students' => $totalStudents,
            'hadir' => $countHadir,
            'terlambat' => $countTerlambat,
            'sakit' => $countSakit,
            'izin' => $countIzin,
            'alpa' => $countAlpa,
            'rate' => $attendanceRate,
        ];

        return Inertia::render('Attendance/ClassroomAttendance', [
            'classrooms' => $classrooms,
            'selectedClassroomId' => $selectedClassroomId,
            'selectedClassroom' => $selectedClassroom ? [
                'id' => $selectedClassroom->id,
                'name' => $selectedClassroom->name,
                'department' => $selectedClassroom->department?->name ?? 'Umum',
                'homeroom_teacher' => $selectedClassroom->homeroomTeacher?->name ?? 'Belum ditentukan',
            ] : null,
            'selectedDate' => $date,
            'dayOfWeek' => ucfirst($dayOfWeek),
            'schedules' => $schedules,
            'selectedScheduleId' => $selectedScheduleId,
            'students' => $studentsData->values()->all(),
            'summary' => $summary,
            'canEdit' => true,
        ]);
    }

    /**
     * Menyimpan Batch Presensi Siswa per Kelas & Sinkronisasi Presensi Harian
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'classroom_id' => ['required', TenantExists::make('classrooms')],
            'lesson_schedule_id' => ['nullable', TenantExists::make('lesson_schedules')],
            'date' => ['required', 'date'],
            'attendances' => ['required', 'array'],
            'attendances.*.student_user_id' => ['required', TenantExists::make('users')],
            'attendances.*.status' => ['required', 'in:hadir,terlambat,izin,sakit,alpa'],
            'attendances.*.notes' => ['nullable', 'string', 'max:255'],
        ]);

        $user = $request->user();
        $classroomId = (int) $validated['classroom_id'];
        $scheduleId = ! empty($validated['lesson_schedule_id']) ? (int) $validated['lesson_schedule_id'] : null;
        $date = $validated['date'];

        DB::transaction(function () use ($validated, $user, $classroomId, $scheduleId, $date) {
            foreach ($validated['attendances'] as $item) {
                $studentUserId = (int) $item['student_user_id'];
                $status = $item['status'];
                $notes = $item['notes'] ?? null;

                // 1. Simpan/Update rekaman absensi per jam pelajaran
                LessonAttendance::updateOrCreate(
                    [
                        'classroom_id' => $classroomId,
                        'lesson_schedule_id' => $scheduleId,
                        'student_user_id' => $studentUserId,
                        'date' => $date,
                    ],
                    [
                        'recorded_by_user_id' => $user->id,
                        'status' => $status,
                        'notes' => $notes,
                    ]
                );

                // 2. Sinkronkan dengan presensi harian siswa (tabel attendances)
                $existingDaily = Attendance::where('user_id', $studentUserId)
                    ->whereDate('date', $date)
                    ->first();

                Attendance::updateOrCreate(
                    [
                        'user_id' => $studentUserId,
                        'date' => $date,
                    ],
                    [
                        'classroom_id' => $classroomId,
                        'status' => $status,
                        'method' => 'manual',
                        'time_in' => in_array($status, ['hadir', 'terlambat'])
                            ? ($existingDaily?->time_in ?? Carbon::now()->format('H:i:s'))
                            : null,
                        'notes' => $notes ?: "Presensi kelas dicatat oleh {$user->name}",
                    ]
                );
            }
        });

        return back()->with('status', 'Presensi kelas tanggal '.Carbon::parse($date)->translatedFormat('d F Y').' berhasil disimpan!');
    }

    /**
     * Ekspor rekap presensi bulanan kelas ke berkas CSV / Excel.
     */
    public function export(Request $request, SpreadsheetService $spreadsheet): StreamedResponse
    {
        $validated = $request->validate([
            'classroom_id' => ['nullable', 'integer', TenantExists::make('classrooms')],
            'month' => ['nullable', 'date_format:Y-m'],
        ]);

        $classroom = isset($validated['classroom_id'])
            ? Classroom::findOrFail((int) $validated['classroom_id'])
            : Classroom::orderBy('name')->firstOrFail();

        $monthStr = $validated['month'] ?? Carbon::today()->format('Y-m');
        $monthStart = Carbon::createFromFormat('!Y-m', $monthStr)->startOfMonth();
        $monthEnd = $monthStart->copy()->endOfMonth();

        $students = StudentProfile::where('classroom_id', $classroom->id)
            ->orderBy('full_name')
            ->get();

        $userIds = $students->pluck('user_id')->all();
        $lessonRecords = LessonAttendance::where('classroom_id', $classroom->id)
            ->whereBetween('date', [$monthStart->toDateString(), $monthEnd->toDateString()])
            ->whereIn('student_user_id', $userIds)
            ->get()
            ->groupBy('student_user_id');

        $dailyRecords = Attendance::whereIn('user_id', $userIds)
            ->whereBetween('date', [$monthStart->toDateString(), $monthEnd->toDateString()])
            ->get()
            ->groupBy('user_id');

        $rows = [];
        foreach ($students as $idx => $student) {
            $records = $lessonRecords->get($student->user_id);
            if (! $records || $records->isEmpty()) {
                $records = $dailyRecords->get($student->user_id, collect());
            }

            $hadir = $records->where('status', 'hadir')->count();
            $terlambat = $records->where('status', 'terlambat')->count();
            $izin = $records->where('status', 'izin')->count();
            $sakit = $records->where('status', 'sakit')->count();
            $alpa = $records->where('status', 'alpa')->count();
            $total = $hadir + $terlambat + $izin + $sakit + $alpa;
            $pct = $total > 0 ? round((($hadir + $terlambat) / $total) * 100, 1) : 0.0;

            $rows[] = [
                $idx + 1,
                $student->nisn,
                $student->full_name,
                $hadir,
                $terlambat,
                $izin,
                $sakit,
                $alpa,
                $total,
                $pct.'%',
            ];
        }

        $safeClass = Str::slug($classroom->name);

        return $spreadsheet->streamCsv(
            "Rekap_Presensi_{$safeClass}_{$monthStr}.csv",
            ['No', 'NISN', 'Nama Siswa', 'Hadir', 'Terlambat', 'Izin', 'Sakit', 'Alpa', 'Total Tercatat', 'Persentase Kehadiran'],
            $rows
        );
    }
}
