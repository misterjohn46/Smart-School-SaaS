<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\AcademicYear;
use App\Models\Classroom;
use App\Models\CurriculumOutcome;
use App\Models\GradeLevel;
use App\Models\LearningMaterial;
use App\Models\LearningObjective;
use App\Models\LessonAttendance;
use App\Models\LessonSchedule;
use App\Models\Subject;
use App\Models\TeachingJournal;
use App\Models\User;
use App\Rules\TenantExists;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class TeachingJournalController extends Controller
{
    /**
     * Tampilan Daftar Jurnal Mengajar, Bank CP/TP/ATP & Progres Kurikulum (Vue 3 SPA)
     */
    public function index(Request $request): Response
    {
        $user = $request->user();
        $isTeacherOnly = $user->hasRole('guru') && ! $user->hasAnyRole(['admin', 'super_admin', 'operator', 'kepala_sekolah']);

        $teacherId = $request->input('teacher_user_id');
        if ($isTeacherOnly) {
            $teacherId = $user->id;
        }

        $classroomId = $request->input('classroom_id');
        $subjectId = $request->input('subject_id');
        $dateFrom = $request->input('date_from');
        $dateTo = $request->input('date_to');
        $search = $request->input('search');

        $query = TeachingJournal::with([
            'classroom.department',
            'classroom.gradeLevel',
            'subject',
            'teacher.teacherProfile',
            'lessonSchedule',
            'learningMaterial',
            'learningObjectives.curriculumOutcome',
            'verifiedBy',
        ]);

        if ($teacherId) {
            $query->where('teacher_user_id', $teacherId);
        }

        if ($classroomId) {
            $query->where('classroom_id', $classroomId);
        }

        if ($subjectId) {
            $query->where('subject_id', $subjectId);
        }

        if ($dateFrom) {
            $query->whereDate('date', '>=', $dateFrom);
        }

        if ($dateTo) {
            $query->whereDate('date', '<=', $dateTo);
        }

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('topic_title', 'like', "%{$search}%")
                    ->orWhere('learning_activity', 'like', "%{$search}%")
                    ->orWhere('class_notes', 'like', "%{$search}%")
                    ->orWhere('teacher_reflection', 'like', "%{$search}%")
                    ->orWhereHas('learningObjectives', function ($oq) use ($search) {
                        $oq->where('code', 'like', "%{$search}%")
                            ->orWhere('description', 'like', "%{$search}%");
                    });
            });
        }

        $journals = $query->orderByDesc('date')->orderByDesc('id')->paginate(15)->withQueryString();

        $journals->getCollection()->transform(function (TeachingJournal $j): array {
            return [
                'id' => $j->id,
                'date' => $j->date->format('Y-m-d'),
                'date_formatted' => $j->date->format('d M Y'),
                'time_slot' => $j->time_slot ?? '-',
                'meeting_number' => $j->meeting_number,
                'jp_count' => (int) ($j->jp_count ?: 2),
                'topic_title' => $j->topic_title,
                'teaching_method' => $j->teaching_method,
                'learning_activity' => $j->learning_activity,
                'assessment_type' => $j->assessment_type ?? 'none',
                'kktp_status' => $j->kktp_status ?? 'tuntas',
                'class_notes' => $j->class_notes ?? '-',
                'teacher_reflection' => $j->teacher_reflection ?? '',
                'attendance_present' => (int) $j->attendance_present,
                'attendance_sick' => (int) $j->attendance_sick,
                'attendance_permission' => (int) $j->attendance_permission,
                'attendance_absent' => (int) $j->attendance_absent,
                'status' => $j->status,
                'substitute_teacher_name' => $j->substitute_teacher_name,
                'is_verified' => (bool) $j->verified_by_user_id,
                'verified_by_name' => $j->verifiedBy?->name ?? null,
                'verified_at' => $j->verified_at?->format('d M Y H:i') ?? null,
                'classroom_id' => $j->classroom_id,
                'classroom_name' => $j->classroom?->name ?? 'Kelas',
                'grade_level_id' => $j->classroom?->grade_level_id,
                'subject_id' => $j->subject_id,
                'subject_name' => $j->subject?->name ?? 'Mata Pelajaran',
                'subject_code' => $j->subject?->code ?? '-',
                'teacher_user_id' => $j->teacher_user_id,
                'teacher_name' => $j->teacher?->teacherProfile?->full_name ?? $j->teacher?->name ?? 'Guru',
                'lesson_schedule_id' => $j->lesson_schedule_id,
                'learning_material_id' => $j->learning_material_id,
                'learning_material_title' => $j->learningMaterial?->title,
                'academic_year_id' => $j->academic_year_id,
                'objectives' => $j->learningObjectives->map(fn (LearningObjective $obj): array => [
                    'id' => $obj->id,
                    'code' => $obj->code,
                    'description' => $obj->description,
                    'sequence_order' => $obj->sequence_order,
                    'jp_allocation' => $obj->jp_allocation,
                    'cp_code' => $obj->curriculumOutcome?->code,
                    'cp_phase' => $obj->curriculumOutcome?->phase,
                    'cp_element' => $obj->curriculumOutcome?->element,
                    'cp_description' => $obj->curriculumOutcome?->description,
                ])->values()->all(),
            ];
        });

        // Rekap presensi kelas hari ini berdasarkan jadwal / kelas agar form otomatis akurat
        $todayDate = now()->toDateString();
        $scheduleAttendanceSnapshots = LessonAttendance::whereDate('date', $todayDate)
            ->whereNotNull('lesson_schedule_id')
            ->selectRaw("lesson_schedule_id,
                SUM(CASE WHEN status IN ('hadir', 'terlambat') THEN 1 ELSE 0 END) as present,
                SUM(CASE WHEN status = 'sakit' THEN 1 ELSE 0 END) as sick,
                SUM(CASE WHEN status = 'izin' THEN 1 ELSE 0 END) as permission,
                SUM(CASE WHEN status = 'alpa' THEN 1 ELSE 0 END) as absent")
            ->groupBy('lesson_schedule_id')
            ->get()
            ->keyBy('lesson_schedule_id');

        $classroomAttendanceSnapshots = LessonAttendance::whereDate('date', $todayDate)
            ->selectRaw("classroom_id,
                SUM(CASE WHEN status IN ('hadir', 'terlambat') THEN 1 ELSE 0 END) as present,
                SUM(CASE WHEN status = 'sakit' THEN 1 ELSE 0 END) as sick,
                SUM(CASE WHEN status = 'izin' THEN 1 ELSE 0 END) as permission,
                SUM(CASE WHEN status = 'alpa' THEN 1 ELSE 0 END) as absent")
            ->groupBy('classroom_id')
            ->get()
            ->keyBy('classroom_id');

        // Saran nomor pertemuan berikutnya per kombinasi kelas + mapel
        $nextMeetingSuggestions = TeachingJournal::query()
            ->selectRaw('classroom_id, subject_id, COALESCE(MAX(meeting_number), COUNT(*)) + 1 as next_meeting')
            ->groupBy('classroom_id', 'subject_id')
            ->get()
            ->mapWithKeys(fn (TeachingJournal $row): array => [
                "{$row->classroom_id}-{$row->subject_id}" => (int) $row->getAttribute('next_meeting'),
            ])
            ->all();

        // Deteksi Jadwal Mengajar Hari Ini untuk Quick Slot
        $dayMap = [
            1 => 'senin',
            2 => 'selasa',
            3 => 'rabu',
            4 => 'kamis',
            5 => 'jumat',
            6 => 'sabtu',
        ];
        $todayDay = $dayMap[now()->dayOfWeek] ?? 'senin';

        $todayTeacherId = $teacherId ?: $user->id;
        $todaySchedules = LessonSchedule::where('teacher_user_id', $todayTeacherId)
            ->where('day_of_week', $todayDay)
            ->where('is_active', true)
            ->with(['classroom.department', 'classroom.gradeLevel', 'subject'])
            ->orderBy('start_time')
            ->get()
            ->map(function (LessonSchedule $sch) use ($todayDate, $todayTeacherId, $scheduleAttendanceSnapshots, $nextMeetingSuggestions): array {
                $alreadyFilled = TeachingJournal::where('teacher_user_id', $todayTeacherId)
                    ->where('classroom_id', $sch->classroom_id)
                    ->where('subject_id', $sch->subject_id)
                    ->whereDate('date', $todayDate)
                    ->exists();

                $att = $scheduleAttendanceSnapshots->get($sch->id);
                $pairKey = "{$sch->classroom_id}-{$sch->subject_id}";

                return [
                    'schedule_id' => $sch->id,
                    'classroom_id' => $sch->classroom_id,
                    'classroom_name' => $sch->classroom?->name ?? '-',
                    'grade_level_id' => $sch->classroom?->grade_level_id,
                    'subject_id' => $sch->subject_id,
                    'subject_name' => $sch->subject?->name ?? '-',
                    'time_slot' => "Jam Ke-{$sch->order} (".substr((string) $sch->start_time, 0, 5).' - '.substr((string) $sch->end_time, 0, 5).')',
                    'room' => $sch->room,
                    'already_filled' => $alreadyFilled,
                    'suggested_meeting_number' => $nextMeetingSuggestions[$pairKey] ?? 1,
                    'attendance_summary' => $att ? [
                        'present' => (int) $att->getAttribute('present'),
                        'sick' => (int) $att->getAttribute('sick'),
                        'permission' => (int) $att->getAttribute('permission'),
                        'absent' => (int) $att->getAttribute('absent'),
                        'from_lesson_attendance' => true,
                    ] : null,
                ];
            });

        $activeYear = AcademicYear::where('is_active', true)->first();

        $classroomsQuery = Classroom::with(['department', 'gradeLevel'])
            ->withCount('students')
            ->orderBy('name');
        $subjectsQuery = Subject::where('is_active', true)->orderBy('name');
        $teachingAssignments = [];

        if ($isTeacherOnly) {
            $schedules = LessonSchedule::where('teacher_user_id', $user->id)
                ->where('is_active', true)
                ->get(['classroom_id', 'subject_id']);

            $taughtClassroomIds = $schedules->pluck('classroom_id')->unique()->values();
            $taughtSubjectIds = $schedules->pluck('subject_id')->unique()->values();

            $teachingAssignments = $schedules->groupBy('classroom_id')
                ->map(fn ($g) => $g->pluck('subject_id')->unique()->values()->all())
                ->all();

            $classroomsQuery->whereIn('id', $taughtClassroomIds);
            $subjectsQuery->whereIn('id', $taughtSubjectIds);
        }

        $classrooms = $classroomsQuery->get()->map(fn (Classroom $c): array => [
            'id' => $c->id,
            'name' => $c->name,
            'department_id' => $c->department_id,
            'grade_level_id' => $c->grade_level_id,
            'grade_level_name' => $c->gradeLevel?->name ?? '-',
            'phase' => CurriculumOutcome::phaseFromGradeLevel($c->gradeLevel?->level_numeric),
            'students_count' => (int) ($c->students_count ?? 0),
        ]);

        $subjects = $subjectsQuery->get(['id', 'name', 'code', 'kkm']);
        $allowedSubjectIdsForTeacher = $isTeacherOnly ? $subjects->pluck('id')->all() : null;

        $gradeLevels = GradeLevel::orderBy('level_numeric')->get(['id', 'name', 'level_numeric'])
            ->map(fn (GradeLevel $g): array => [
                'id' => $g->id,
                'name' => $g->name,
                'level_numeric' => $g->level_numeric,
                'phase' => CurriculumOutcome::phaseFromGradeLevel($g->level_numeric),
            ]);

        // Bank CP (Capaian Pembelajaran)
        $outcomesQuery = CurriculumOutcome::with('subject')
            ->withCount('learningObjectives')
            ->orderBy('phase')
            ->orderBy('code');

        if ($allowedSubjectIdsForTeacher !== null && count($allowedSubjectIdsForTeacher) > 0) {
            $outcomesQuery->whereIn('subject_id', $allowedSubjectIdsForTeacher);
        }

        $curriculumOutcomes = $outcomesQuery->get()->map(fn (CurriculumOutcome $cp): array => [
            'id' => $cp->id,
            'subject_id' => $cp->subject_id,
            'subject_name' => $cp->subject?->name ?? '-',
            'phase' => $cp->phase,
            'code' => $cp->code,
            'element' => $cp->element,
            'description' => $cp->description,
            'objectives_count' => (int) ($cp->learning_objectives_count ?? 0),
        ]);

        // Bank TP & ATP (Tujuan Pembelajaran Terurut)
        $objectivesQuery = LearningObjective::with(['curriculumOutcome', 'subject', 'gradeLevel'])
            ->orderBy('subject_id')
            ->orderBy('grade_level_id')
            ->orderBy('semester')
            ->orderBy('sequence_order')
            ->orderBy('id');

        if ($allowedSubjectIdsForTeacher !== null && count($allowedSubjectIdsForTeacher) > 0) {
            $objectivesQuery->whereIn('subject_id', $allowedSubjectIdsForTeacher);
        }

        $objectivesRaw = $objectivesQuery->get();
        $objectiveIds = $objectivesRaw->pluck('id')->all();

        $objectiveProgress = count($objectiveIds) > 0
            ? DB::table('teaching_journal_objectives')
                ->join('teaching_journals', 'teaching_journals.id', '=', 'teaching_journal_objectives.teaching_journal_id')
                ->whereIn('teaching_journal_objectives.learning_objective_id', $objectiveIds)
                ->selectRaw('teaching_journal_objectives.learning_objective_id as objective_id, COUNT(DISTINCT teaching_journals.id) as taught_count, COALESCE(SUM(teaching_journals.jp_count), 0) as realized_jp')
                ->groupBy('teaching_journal_objectives.learning_objective_id')
                ->get()
                ->keyBy('objective_id')
            : collect();

        $learningObjectives = $objectivesRaw->map(function (LearningObjective $tp) use ($objectiveProgress): array {
            $prog = $objectiveProgress->get($tp->id);

            return [
                'id' => $tp->id,
                'curriculum_outcome_id' => $tp->curriculum_outcome_id,
                'cp_code' => $tp->curriculumOutcome?->code,
                'cp_phase' => $tp->curriculumOutcome?->phase,
                'cp_element' => $tp->curriculumOutcome?->element,
                'cp_description' => $tp->curriculumOutcome?->description,
                'academic_year_id' => $tp->academic_year_id,
                'subject_id' => $tp->subject_id,
                'subject_name' => $tp->subject?->name ?? '-',
                'grade_level_id' => $tp->grade_level_id,
                'grade_level_name' => $tp->gradeLevel?->name ?? 'Semua Tingkat',
                'semester' => $tp->semester,
                'code' => $tp->code,
                'description' => $tp->description,
                'kktp_criteria' => $tp->kktp_criteria ?? '',
                'sequence_order' => (int) $tp->sequence_order,
                'jp_allocation' => (int) $tp->jp_allocation,
                'taught_count' => (int) ($prog->taught_count ?? 0),
                'realized_jp' => (int) ($prog->realized_jp ?? 0),
            ];
        });

        // Modul Ajar / Materi E-Learning untuk ditautkan di Jurnal
        $learningMaterialsQuery = LearningMaterial::where('is_published', true)
            ->orderByDesc('id');
        if ($isTeacherOnly) {
            $learningMaterialsQuery->where('teacher_id', $user->id);
        }
        $learningMaterials = $learningMaterialsQuery->limit(150)->get(['id', 'title', 'type', 'classroom_id', 'subject_id']);

        $teachers = User::whereHas('roles', fn ($q) => $q->where('name', 'guru'))
            ->orWhereHas('teacherProfile')
            ->with('teacherProfile')
            ->orderBy('name')
            ->get()
            ->map(fn (User $u): array => [
                'id' => $u->id,
                'name' => $u->teacherProfile?->full_name ?: $u->name,
                'nip' => $u->teacherProfile?->nip ?? '-',
            ]);

        $academicYears = AcademicYear::orderByDesc('is_active')->get(['id', 'name', 'semester', 'is_active']);

        $stats = [
            'total_journals' => TeachingJournal::count(),
            'this_month' => TeachingJournal::whereMonth('date', now()->month)->whereYear('date', now()->year)->count(),
            'verified_count' => TeachingJournal::whereNotNull('verified_by_user_id')->count(),
            'special_status' => TeachingJournal::whereIn('status', ['pengganti', 'daring', 'tugas_mandiri'])->count(),
            'total_cp' => $curriculumOutcomes->count(),
            'total_tp' => $learningObjectives->count(),
            'completed_tp' => $learningObjectives->filter(fn (array $tp): bool => $tp['taught_count'] > 0)->count(),
        ];

        $classroomAttendanceMap = $classroomAttendanceSnapshots->mapWithKeys(fn (LessonAttendance $row, int|string $cid): array => [
            (string) $cid => [
                'present' => (int) $row->getAttribute('present'),
                'sick' => (int) $row->getAttribute('sick'),
                'permission' => (int) $row->getAttribute('permission'),
                'absent' => (int) $row->getAttribute('absent'),
            ],
        ])->all();

        return Inertia::render('Academic/Journals/Index', [
            'journals' => $journals,
            'todaySchedules' => $todaySchedules,
            'classrooms' => $classrooms,
            'subjects' => $subjects,
            'gradeLevels' => $gradeLevels,
            'teachers' => $teachers,
            'teachingAssignments' => $teachingAssignments,
            'academicYears' => $academicYears,
            'activeYear' => $activeYear,
            'curriculumOutcomes' => $curriculumOutcomes,
            'learningObjectives' => $learningObjectives,
            'learningMaterials' => $learningMaterials,
            'attendanceSnapshots' => $classroomAttendanceMap,
            'nextMeetingSuggestions' => $nextMeetingSuggestions,
            'isTeacherOnly' => $isTeacherOnly,
            'filters' => [
                'teacher_user_id' => $teacherId ? (int) $teacherId : null,
                'classroom_id' => $classroomId ? (int) $classroomId : null,
                'subject_id' => $subjectId ? (int) $subjectId : null,
                'date_from' => $dateFrom,
                'date_to' => $dateTo,
                'search' => $search,
            ],
            'stats' => $stats,
        ]);
    }

    /**
     * Simpan Jurnal Mengajar Baru
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validateJournalPayload($request);
        $objectiveIds = $validated['learning_objective_ids'] ?? [];
        $journalData = Arr::except($validated, ['learning_objective_ids']);

        if (! $request->user()->hasAnyRole(['admin', 'kepala_sekolah']) || empty($journalData['teacher_user_id'])) {
            $journalData['teacher_user_id'] = $request->user()->id;
        }

        $journalData['jp_count'] ??= 2;

        DB::transaction(function () use ($journalData, $objectiveIds): void {
            $journal = TeachingJournal::create($journalData);
            if (! empty($objectiveIds)) {
                $journal->learningObjectives()->sync($objectiveIds);
            }
        });

        return back()->with('status', 'Jurnal mengajar berhasil disimpan!');
    }

    /**
     * Perbarui Jurnal Mengajar
     */
    public function update(Request $request, int|string $id): RedirectResponse
    {
        $journal = TeachingJournal::findOrFail($id);
        abort_unless($request->user()->hasAnyRole(['admin', 'kepala_sekolah']) || (int) $journal->teacher_user_id === $request->user()->id, 403);
        $validated = $this->validateJournalPayload($request);
        $hasObjectivesKey = array_key_exists('learning_objective_ids', $validated);
        $objectiveIds = $validated['learning_objective_ids'] ?? [];
        $journalData = Arr::except($validated, ['learning_objective_ids']);

        $journalData['jp_count'] ??= ($journal->jp_count ?: 2);
        $journalData['teacher_user_id'] ??= $journal->teacher_user_id;
        if (! $request->user()->hasAnyRole(['admin', 'kepala_sekolah'])) {
            $journalData['teacher_user_id'] = $journal->teacher_user_id;
        }
        $journalData['verified_by_user_id'] = null;
        $journalData['verified_at'] = null;

        DB::transaction(function () use ($journal, $journalData, $hasObjectivesKey, $objectiveIds): void {
            $journal->update($journalData);
            if ($hasObjectivesKey) {
                $journal->learningObjectives()->sync($objectiveIds);
            }
        });

        return back()->with('status', 'Jurnal mengajar berhasil diperbarui!');
    }

    /**
     * Hapus Catatan Jurnal Mengajar
     */
    public function destroy(Request $request, int|string $id): RedirectResponse
    {
        $journal = TeachingJournal::findOrFail($id);
        abort_unless($request->user()->hasAnyRole(['admin', 'kepala_sekolah']) || (int) $journal->teacher_user_id === $request->user()->id, 403);
        $journal->delete();

        return back()->with('status', 'Jurnal mengajar berhasil dihapus!');
    }

    /**
     * Verifikasi Supervisi oleh Kepala Sekolah / Waka Kurikulum
     */
    public function verify(Request $request, int|string $id): RedirectResponse
    {
        $journal = TeachingJournal::findOrFail($id);

        $journal->update([
            'verified_by_user_id' => $request->user()->id,
            'verified_at' => now(),
        ]);

        return back()->with('status', 'Jurnal mengajar telah diverifikasi supervisi akademik!');
    }

    /**
     * Simpan Capaian Pembelajaran (CP) Baru
     */
    public function storeOutcome(Request $request): RedirectResponse
    {
        $validated = $this->validateOutcomePayload($request);
        $validated['created_by'] = $request->user()->id;

        CurriculumOutcome::create($validated);

        return back()->with('status', 'Capaian Pembelajaran (CP) berhasil ditambahkan!');
    }

    /**
     * Perbarui Capaian Pembelajaran (CP)
     */
    public function updateOutcome(Request $request, int|string $id): RedirectResponse
    {
        $outcome = CurriculumOutcome::findOrFail($id);
        $validated = $this->validateOutcomePayload($request);

        $outcome->update($validated);

        return back()->with('status', 'Capaian Pembelajaran (CP) berhasil diperbarui!');
    }

    /**
     * Hapus Capaian Pembelajaran (CP)
     */
    public function destroyOutcome(int|string $id): RedirectResponse
    {
        $outcome = CurriculumOutcome::findOrFail($id);
        $outcome->delete();

        return back()->with('status', 'Capaian Pembelajaran (CP) berhasil dihapus!');
    }

    /**
     * Simpan Tujuan Pembelajaran (TP) ke Bank ATP
     */
    public function storeObjective(Request $request): RedirectResponse
    {
        $validated = $this->validateObjectivePayload($request);
        $validated['created_by'] = $request->user()->id;

        if (empty($validated['sequence_order'])) {
            $maxOrder = LearningObjective::where('subject_id', $validated['subject_id'])
                ->when($validated['grade_level_id'] ?? null, fn ($q, $gl) => $q->where('grade_level_id', $gl))
                ->where('semester', $validated['semester'])
                ->max('sequence_order');
            $validated['sequence_order'] = ((int) $maxOrder) + 1;
        }

        LearningObjective::create($validated);

        return back()->with('status', 'Tujuan Pembelajaran (TP/ATP) berhasil ditambahkan!');
    }

    /**
     * Perbarui Tujuan Pembelajaran (TP/ATP)
     */
    public function updateObjective(Request $request, int|string $id): RedirectResponse
    {
        $objective = LearningObjective::findOrFail($id);
        $validated = $this->validateObjectivePayload($request);

        $objective->update($validated);

        return back()->with('status', 'Tujuan Pembelajaran (TP/ATP) berhasil diperbarui!');
    }

    /**
     * Hapus Tujuan Pembelajaran (TP/ATP)
     */
    public function destroyObjective(int|string $id): RedirectResponse
    {
        $objective = LearningObjective::findOrFail($id);
        $objective->delete();

        return back()->with('status', 'Tujuan Pembelajaran (TP/ATP) berhasil dihapus!');
    }

    /**
     * Urutkan Ulang Alur Tujuan Pembelajaran (ATP)
     */
    public function reorderObjectives(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'ordered_ids' => ['required', 'array', 'min:1'],
            'ordered_ids.*' => ['integer', TenantExists::make('learning_objectives')],
        ]);

        DB::transaction(function () use ($validated): void {
            foreach (array_values($validated['ordered_ids']) as $index => $objectiveId) {
                LearningObjective::where('id', $objectiveId)->update([
                    'sequence_order' => $index + 1,
                ]);
            }
        });

        return back()->with('status', 'Urutan Alur Tujuan Pembelajaran (ATP) berhasil diperbarui!');
    }

    /**
     * Validasi Payload Jurnal Mengajar (create & update).
     *
     * @return array<string, mixed>
     */
    private function validateJournalPayload(Request $request): array
    {
        return $request->validate([
            'academic_year_id' => ['required', TenantExists::make('academic_years')],
            'classroom_id' => ['required', TenantExists::make('classrooms')],
            'subject_id' => ['required', TenantExists::make('subjects')],
            'teacher_user_id' => ['nullable', TenantExists::make('users')],
            'lesson_schedule_id' => ['nullable', TenantExists::make('lesson_schedules')],
            'learning_material_id' => ['nullable', TenantExists::make('learning_materials')],
            'date' => ['required', 'date'],
            'time_slot' => ['nullable', 'string', 'max:50'],
            'meeting_number' => ['nullable', 'integer', 'min:1', 'max:200'],
            'jp_count' => ['nullable', 'integer', 'min:1', 'max:20'],
            'topic_title' => ['required', 'string', 'max:255'],
            'teaching_method' => ['required', 'string', 'max:50'],
            'learning_activity' => ['required', 'string'],
            'assessment_type' => ['nullable', 'in:none,diagnostik,formatif,sumatif'],
            'kktp_status' => ['nullable', 'in:tuntas,perlu_pendampingan,remedial'],
            'class_notes' => ['nullable', 'string'],
            'teacher_reflection' => ['nullable', 'string'],
            'attendance_present' => ['nullable', 'integer', 'min:0'],
            'attendance_sick' => ['nullable', 'integer', 'min:0'],
            'attendance_permission' => ['nullable', 'integer', 'min:0'],
            'attendance_absent' => ['nullable', 'integer', 'min:0'],
            'status' => ['required', 'in:terlaksana,tugas_mandiri,pengganti,daring'],
            'substitute_teacher_name' => ['nullable', 'string', 'max:100'],
            'learning_objective_ids' => ['nullable', 'array'],
            'learning_objective_ids.*' => ['integer', TenantExists::make('learning_objectives')],
        ]);
    }

    /**
     * Validasi Payload Capaian Pembelajaran (CP).
     *
     * @return array<string, mixed>
     */
    private function validateOutcomePayload(Request $request): array
    {
        return $request->validate([
            'subject_id' => ['required', TenantExists::make('subjects')],
            'phase' => ['required', 'in:A,B,C,D,E,F'],
            'code' => ['required', 'string', 'max:30'],
            'element' => ['required', 'string', 'max:150'],
            'description' => ['required', 'string'],
        ]);
    }

    /**
     * Validasi Payload Tujuan Pembelajaran (TP/ATP).
     *
     * @return array<string, mixed>
     */
    private function validateObjectivePayload(Request $request): array
    {
        return $request->validate([
            'curriculum_outcome_id' => ['nullable', TenantExists::make('curriculum_outcomes')],
            'academic_year_id' => ['nullable', TenantExists::make('academic_years')],
            'subject_id' => ['required', TenantExists::make('subjects')],
            'grade_level_id' => ['nullable', TenantExists::make('grade_levels')],
            'semester' => ['required', 'in:ganjil,genap'],
            'code' => ['required', 'string', 'max:30'],
            'description' => ['required', 'string'],
            'kktp_criteria' => ['nullable', 'string'],
            'sequence_order' => ['nullable', 'integer', 'min:1', 'max:500'],
            'jp_allocation' => ['required', 'integer', 'min:1', 'max:100'],
        ]);
    }
}
