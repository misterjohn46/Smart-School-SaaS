<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\Attendance;
use App\Models\Classroom;
use App\Models\CurriculumOutcome;
use App\Models\Department;
use App\Models\GradeLevel;
use App\Models\LearningObjective;
use App\Models\LessonAttendance;
use App\Models\LessonSchedule;
use App\Models\Subject;
use App\Models\TeacherProfile;
use App\Models\TeachingJournal;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class TeachingJournalManagementTest extends TestCase
{
    use RefreshDatabase;

    protected User $teacher;

    protected User $admin;

    protected Classroom $classroom;

    protected Subject $subject;

    protected AcademicYear $academicYear;

    protected function setUp(): void
    {
        parent::setUp();

        Role::firstOrCreate(['name' => 'admin']);
        Role::firstOrCreate(['name' => 'guru']);

        $this->admin = User::factory()->create(['name' => 'Kepala Sekolah']);
        $this->admin->assignRole('admin');

        $this->teacher = User::factory()->create(['name' => 'Budi Guru, S.Pd', 'email' => 'budi.guru@sekolah.id']);
        $this->teacher->assignRole('guru');

        $this->academicYear = AcademicYear::create([
            'name' => '2024/2025',
            'semester' => 'ganjil',
            'is_active' => true,
        ]);

        $dept = Department::create(['name' => 'Rekayasa Perangkat Lunak', 'code' => 'RPL']);
        $grade = GradeLevel::create(['name' => 'Kelas 10', 'level_numeric' => 10]);

        $this->classroom = Classroom::create([
            'academic_year_id' => $this->academicYear->id,
            'department_id' => $dept->id,
            'grade_level_id' => $grade->id,
            'name' => 'X - RPL 1',
            'capacity' => 36,
        ]);

        $this->subject = Subject::create([
            'code' => 'RPL-01',
            'name' => 'Dasar Pemrograman Web',
            'kkm' => 75,
            'type' => 'kejuruan',
            'is_active' => true,
        ]);
    }

    public function test_verified_teaching_payroll_can_be_locked_and_marked_paid(): void
    {
        $profile = TeacherProfile::create([
            'user_id' => $this->teacher->id,
            'full_name' => $this->teacher->name,
            'gender' => 'L',
        ]);
        $journal = TeachingJournal::create([
            'academic_year_id' => $this->academicYear->id,
            'classroom_id' => $this->classroom->id,
            'subject_id' => $this->subject->id,
            'teacher_user_id' => $this->teacher->id,
            'date' => '2026-11-10',
            'jp_count' => 3,
            'topic_title' => 'HTML',
            'learning_activity' => 'Praktik HTML',
        ]);
        $month = ['month' => '2026-11'];
        $index = route('finance.teaching-payroll.index', $month);
        $rate = route('finance.teaching-payroll.rate', $profile->id);
        $lock = route('finance.teaching-payroll.lock');
        $paid = route('finance.teaching-payroll.paid');

        $this->actingAs($this->teacher)->get($index)->assertForbidden();
        $this->actingAs($this->admin)->put($rate, ['rate' => 40000])->assertRedirect();
        $this->get($index)->assertInertia(fn (Assert $page) => $page
            ->where('review.total', 0)->has('review.issues', 1));
        $this->post(route('academic.journals.verify', $journal->id))->assertRedirect();

        $response = $this->get($index)->assertInertia(fn (Assert $page) => $page
            ->where('review.total', 120000)->has('review.issues', 0));
        $payload = $month + ['fingerprint' => $response->viewData('page')['props']['fingerprint']];
        $this->post($paid, $month)->assertSessionHasErrors('period');
        $this->post($lock, $payload)->assertSessionDoesntHaveErrors();
        $this->post($lock, $payload)->assertSessionHasErrors('period');
        $this->put($rate, ['rate' => 50000])->assertRedirect();
        $this->post($paid, $month)->assertSessionDoesntHaveErrors();
        $this->get($index)->assertInertia(fn (Assert $page) => $page
            ->where('review.total', 120000)->where('locked', true)->has('paidAt'));
    }

    public function test_teacher_can_view_teaching_journals_index_with_props(): void
    {
        $response = $this->actingAs($this->teacher)->get(route('academic.journals.index'));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Academic/Journals/Index')
            ->has('journals')
            ->has('todaySchedules')
            ->has('classrooms')
            ->has('subjects')
            ->has('stats')
        );
    }

    public function test_teacher_can_create_teaching_journal(): void
    {
        $payload = [
            'academic_year_id' => $this->academicYear->id,
            'classroom_id' => $this->classroom->id,
            'subject_id' => $this->subject->id,
            'date' => now()->toDateString(),
            'time_slot' => 'Jam Ke 1 - 2 (07:15 - 08:45)',
            'topic_title' => 'HTML Semantics & Box Model',
            'teaching_method' => 'Praktikum / Eksperimen',
            'learning_activity' => 'Siswa mempraktikkan pembuatan layout CSS Box Model dan Flexbox.',
            'class_notes' => '3 siswa membutuhkan bimbingan intensif selektor CSS.',
            'attendance_present' => 34,
            'attendance_sick' => 1,
            'attendance_permission' => 1,
            'attendance_absent' => 0,
            'status' => 'terlaksana',
        ];

        $response = $this->actingAs($this->teacher)->post(route('academic.journals.store'), $payload);

        $response->assertRedirect();
        $this->assertDatabaseHas('teaching_journals', [
            'classroom_id' => $this->classroom->id,
            'subject_id' => $this->subject->id,
            'teacher_user_id' => $this->teacher->id,
            'topic_title' => 'HTML Semantics & Box Model',
            'status' => 'terlaksana',
            'attendance_present' => 34,
        ]);
    }

    public function test_teacher_can_update_teaching_journal(): void
    {
        $journal = TeachingJournal::create([
            'academic_year_id' => $this->academicYear->id,
            'classroom_id' => $this->classroom->id,
            'subject_id' => $this->subject->id,
            'teacher_user_id' => $this->teacher->id,
            'date' => now()->toDateString(),
            'time_slot' => 'Jam Ke 3 - 4',
            'topic_title' => 'Algoritma Percabangan IF ELSE',
            'teaching_method' => 'Ceramah Interaktif',
            'learning_activity' => 'Penjelasan logika percabangan kondisional.',
            'status' => 'terlaksana',
        ]);

        $updatePayload = [
            'academic_year_id' => $this->academicYear->id,
            'classroom_id' => $this->classroom->id,
            'subject_id' => $this->subject->id,
            'date' => now()->toDateString(),
            'time_slot' => 'Jam Ke 3 - 4',
            'topic_title' => 'Algoritma Percabangan IF ELSE & SWITCH CASE',
            'teaching_method' => 'Problem Based Learning (PBL)',
            'learning_activity' => 'Studi kasus pemecahan studi kasus kasir diskon dengan SWITCH CASE.',
            'class_notes' => 'Semua kelompok berhasil menyelesaikan mini project.',
            'attendance_present' => 36,
            'attendance_sick' => 0,
            'attendance_permission' => 0,
            'attendance_absent' => 0,
            'status' => 'terlaksana',
        ];

        $response = $this->actingAs($this->teacher)->put(
            route('academic.journals.update', $journal->id),
            $updatePayload
        );

        $response->assertRedirect();
        $this->assertDatabaseHas('teaching_journals', [
            'id' => $journal->id,
            'topic_title' => 'Algoritma Percabangan IF ELSE & SWITCH CASE',
            'teaching_method' => 'Problem Based Learning (PBL)',
            'attendance_present' => 36,
        ]);
    }

    public function test_supervisor_can_verify_teaching_journal(): void
    {
        $journal = TeachingJournal::create([
            'academic_year_id' => $this->academicYear->id,
            'classroom_id' => $this->classroom->id,
            'subject_id' => $this->subject->id,
            'teacher_user_id' => $this->teacher->id,
            'date' => now()->toDateString(),
            'topic_title' => 'Database Relasional MySQL',
            'teaching_method' => 'Praktikum',
            'learning_activity' => 'Membuat tabel foreign key & constraints.',
            'status' => 'terlaksana',
        ]);

        $this->assertNull($journal->verified_by_user_id);

        $response = $this->actingAs($this->admin)->post(route('academic.journals.verify', $journal->id));

        $response->assertRedirect();
        $journal->refresh();
        $this->assertEquals($this->admin->id, $journal->verified_by_user_id);
        $this->assertNotNull($journal->verified_at);
    }

    public function test_teacher_can_delete_teaching_journal(): void
    {
        $journal = TeachingJournal::create([
            'academic_year_id' => $this->academicYear->id,
            'classroom_id' => $this->classroom->id,
            'subject_id' => $this->subject->id,
            'teacher_user_id' => $this->teacher->id,
            'date' => now()->toDateString(),
            'topic_title' => 'Jurnal Yang Dibatalkan',
            'teaching_method' => 'Diskusi',
            'learning_activity' => 'Dibatalkan karena upacara.',
            'status' => 'terlaksana',
        ]);

        $response = $this->actingAs($this->teacher)->delete(route('academic.journals.destroy', $journal->id));

        $response->assertRedirect();
        $this->assertDatabaseMissing('teaching_journals', [
            'id' => $journal->id,
        ]);
    }

    public function test_today_schedules_marks_already_filled_correctly(): void
    {
        $dayMap = [
            1 => 'senin',
            2 => 'selasa',
            3 => 'rabu',
            4 => 'kamis',
            5 => 'jumat',
            6 => 'sabtu',
        ];
        $todayDay = $dayMap[now()->dayOfWeek] ?? 'senin';

        LessonSchedule::create([
            'academic_year_id' => $this->academicYear->id,
            'classroom_id' => $this->classroom->id,
            'subject_id' => $this->subject->id,
            'teacher_user_id' => $this->teacher->id,
            'day_of_week' => $todayDay,
            'start_time' => '07:15:00',
            'end_time' => '08:45:00',
            'order' => 1,
            'room' => 'Lab RPL 1',
            'is_active' => true,
        ]);

        // Before journal is filled -> already_filled is false
        $response = $this->actingAs($this->teacher)->get(route('academic.journals.index'));
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Academic/Journals/Index')
            ->where('todaySchedules.0.already_filled', false)
        );

        // Fill the journal for today
        TeachingJournal::create([
            'academic_year_id' => $this->academicYear->id,
            'classroom_id' => $this->classroom->id,
            'subject_id' => $this->subject->id,
            'teacher_user_id' => $this->teacher->id,
            'date' => now()->toDateString(),
            'topic_title' => 'HTML & CSS',
            'teaching_method' => 'Praktikum',
            'learning_activity' => 'Praktikum dasar web.',
            'status' => 'terlaksana',
        ]);

        // After journal is filled -> already_filled is true
        $response = $this->actingAs($this->teacher)->get(route('academic.journals.index'));
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Academic/Journals/Index')
            ->where('todaySchedules.0.already_filled', true)
        );
    }

    public function test_teacher_can_manage_cp_tp_atp_and_link_to_teaching_journal(): void
    {
        // 1. Buat CP
        $this->actingAs($this->teacher)->post(route('academic.curriculum-outcomes.store'), [
            'subject_id' => $this->subject->id,
            'phase' => 'E',
            'code' => 'CP-E-01',
            'element' => 'Pemrograman Web Dasar',
            'description' => 'Peserta didik mampu merancang struktur halaman web semantik.',
        ])->assertRedirect();

        $outcome = CurriculumOutcome::firstOrFail();

        // 2. Buat 2 TP di ATP
        $this->actingAs($this->teacher)->post(route('academic.learning-objectives.store'), [
            'curriculum_outcome_id' => $outcome->id,
            'academic_year_id' => $this->academicYear->id,
            'subject_id' => $this->subject->id,
            'grade_level_id' => $this->classroom->grade_level_id,
            'semester' => 'ganjil',
            'code' => 'TP.10.1',
            'description' => 'Memahami tag semantik HTML5',
            'kktp_criteria' => 'Membuat minimal 5 tag semantik dengan tepat',
            'jp_allocation' => 4,
        ])->assertRedirect();

        $this->actingAs($this->teacher)->post(route('academic.learning-objectives.store'), [
            'curriculum_outcome_id' => $outcome->id,
            'academic_year_id' => $this->academicYear->id,
            'subject_id' => $this->subject->id,
            'grade_level_id' => $this->classroom->grade_level_id,
            'semester' => 'ganjil',
            'code' => 'TP.10.2',
            'description' => 'Menerapkan layouting CSS Flexbox',
            'jp_allocation' => 4,
        ])->assertRedirect();

        $objectives = LearningObjective::orderBy('sequence_order')->get();
        $this->assertCount(2, $objectives);
        $this->assertSame(1, $objectives[0]->sequence_order);
        $this->assertSame(2, $objectives[1]->sequence_order);

        // 3. Reorder ATP
        $this->actingAs($this->teacher)->post(route('academic.learning-objectives.reorder'), [
            'ordered_ids' => [$objectives[1]->id, $objectives[0]->id],
        ])->assertRedirect();

        $this->assertSame(1, $objectives[1]->fresh()->sequence_order);
        $this->assertSame(2, $objectives[0]->fresh()->sequence_order);

        // 4. Tulis Jurnal Mengajar dengan menautkan TP, asesmen & refleksi
        $this->actingAs($this->teacher)->post(route('academic.journals.store'), [
            'academic_year_id' => $this->academicYear->id,
            'classroom_id' => $this->classroom->id,
            'subject_id' => $this->subject->id,
            'date' => now()->toDateString(),
            'meeting_number' => 1,
            'jp_count' => 2,
            'topic_title' => 'Pengenalan HTML5 Semantik',
            'teaching_method' => 'Praktikum / Eksperimen',
            'learning_activity' => 'Praktik menulis struktur header, main, article, dan footer.',
            'assessment_type' => 'formatif',
            'kktp_status' => 'tuntas',
            'teacher_reflection' => 'Sebagian besar siswa cepat memahami konsep semantik.',
            'status' => 'terlaksana',
            'learning_objective_ids' => [$objectives[0]->id],
        ])->assertRedirect();

        $journal = TeachingJournal::firstOrFail();
        $this->assertSame(1, $journal->meeting_number);
        $this->assertSame(2, $journal->jp_count);
        $this->assertSame('formatif', $journal->assessment_type);
        $this->assertSame('tuntas', $journal->kktp_status);
        $this->assertCount(1, $journal->learningObjectives);

        // 5. Pastikan progress TP/ATP muncul di halaman index
        $this->actingAs($this->teacher)
            ->get(route('academic.journals.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Academic/Journals/Index')
                ->has('curriculumOutcomes', 1)
                ->has('learningObjectives', 2)
                ->where('stats.total_cp', 1)
                ->where('stats.total_tp', 2)
                ->where('stats.completed_tp', 1)
            );
    }

    public function test_today_schedules_pulls_real_lesson_attendance_snapshot(): void
    {
        $dayMap = [
            1 => 'senin',
            2 => 'selasa',
            3 => 'rabu',
            4 => 'kamis',
            5 => 'jumat',
            6 => 'sabtu',
        ];
        $todayDay = $dayMap[now()->dayOfWeek] ?? 'senin';

        $schedule = LessonSchedule::create([
            'academic_year_id' => $this->academicYear->id,
            'classroom_id' => $this->classroom->id,
            'subject_id' => $this->subject->id,
            'teacher_user_id' => $this->teacher->id,
            'day_of_week' => $todayDay,
            'start_time' => '07:15:00',
            'end_time' => '08:45:00',
            'order' => 1,
            'is_active' => true,
        ]);

        $student1 = User::factory()->create();
        $student2 = User::factory()->create();

        LessonAttendance::create([
            'classroom_id' => $this->classroom->id,
            'lesson_schedule_id' => $schedule->id,
            'student_user_id' => $student1->id,
            'date' => now()->toDateString(),
            'status' => 'hadir',
        ]);

        LessonAttendance::create([
            'classroom_id' => $this->classroom->id,
            'lesson_schedule_id' => $schedule->id,
            'student_user_id' => $student2->id,
            'date' => now()->toDateString(),
            'status' => 'sakit',
        ]);

        $this->actingAs($this->teacher)
            ->get(route('academic.journals.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Academic/Journals/Index')
                ->where('todaySchedules.0.subject_name', 'Dasar Pemrograman Web')
                ->where('todaySchedules.0.attendance_summary.present', 1)
                ->where('todaySchedules.0.attendance_summary.sick', 1)
                ->where('todaySchedules.0.attendance_summary.absent', 0)
            );
    }

    public function test_teaching_payroll_pdf_export_requires_finance_role_and_streams_pdf(): void
    {
        TeacherProfile::create([
            'user_id' => $this->teacher->id,
            'full_name' => $this->teacher->name,
            'gender' => 'L',
            'teaching_rate_per_jp' => 45000,
        ]);

        $journal = TeachingJournal::create([
            'academic_year_id' => $this->academicYear->id,
            'classroom_id' => $this->classroom->id,
            'subject_id' => $this->subject->id,
            'teacher_user_id' => $this->teacher->id,
            'date' => '2026-12-05',
            'jp_count' => 2,
            'topic_title' => 'Basis Data Relasional',
            'learning_activity' => 'Normalisasi tabel',
        ]);

        $this->actingAs($this->admin)->post(route('academic.journals.verify', $journal->id))->assertRedirect();

        $this->actingAs($this->teacher)
            ->get(route('finance.teaching-payroll.pdf', ['month' => '2026-12']))
            ->assertForbidden();

        $response = $this->actingAs($this->admin)
            ->get(route('finance.teaching-payroll.pdf', ['month' => '2026-12']));

        $response->assertOk();
        $response->assertHeader('content-type', 'application/pdf');
    }

    public function test_teaching_payroll_supports_per_day_attendance_per_jp_and_combined_modes(): void
    {
        $profile = TeacherProfile::create([
            'user_id' => $this->teacher->id,
            'full_name' => $this->teacher->name,
            'gender' => 'L',
        ]);

        // Set kedua komponen tarif: Rp 25.000/datang + Rp 40.000/JP
        $this->actingAs($this->admin)
            ->put(route('finance.teaching-payroll.rate', $profile->id), [
                'attendance_rate_per_day' => 25000,
                'teaching_rate_per_jp' => 40000,
            ])
            ->assertRedirect();

        // 2 hari presensi guru: 1 hadir, 1 terlambat, plus 1 izin (tidak dihitung datang)
        Attendance::create([
            'user_id' => $this->teacher->id,
            'date' => '2026-12-01',
            'time_in' => '06:55:00',
            'status' => 'hadir',
            'method' => 'rfid',
        ]);
        Attendance::create([
            'user_id' => $this->teacher->id,
            'date' => '2026-12-02',
            'time_in' => '07:20:00',
            'status' => 'terlambat',
            'method' => 'gps_mobile',
        ]);
        Attendance::create([
            'user_id' => $this->teacher->id,
            'date' => '2026-12-03',
            'status' => 'izin',
            'method' => 'manual',
        ]);

        // 1 jurnal terverifikasi 2 JP
        $journal = TeachingJournal::create([
            'academic_year_id' => $this->academicYear->id,
            'classroom_id' => $this->classroom->id,
            'subject_id' => $this->subject->id,
            'teacher_user_id' => $this->teacher->id,
            'date' => '2026-12-01',
            'jp_count' => 2,
            'topic_title' => 'Algoritma Pemrograman',
            'learning_activity' => 'Latihan pseudocode',
        ]);
        $this->post(route('academic.journals.verify', $journal->id))->assertRedirect();

        $index = route('finance.teaching-payroll.index', ['month' => '2026-12']);

        // 1. Mode default 'combined' dengan count_late_as_present = true -> 2*25.000 + 2*40.000 = 130.000
        $this->get($index)->assertInertia(fn (Assert $page) => $page
            ->where('review.mode', 'combined')
            ->where('review.attendance_total', 50000)
            ->where('review.teaching_total', 80000)
            ->where('review.total', 130000)
        );

        // 2. Nonaktifkan hitung terlambat -> 1*25.000 + 2*40.000 = 105.000
        $this->put(route('finance.teaching-payroll.settings'), [
            'payroll_mode' => 'combined',
            'count_late_as_present' => false,
        ])->assertRedirect();

        $this->get($index)->assertInertia(fn (Assert $page) => $page
            ->where('review.attendance_total', 25000)
            ->where('review.teaching_total', 80000)
            ->where('review.total', 105000)
        );

        // 3. Mode 'attendance_only' -> hanya hitung datang (2*25.000 = 50.000)
        $this->put(route('finance.teaching-payroll.settings'), [
            'payroll_mode' => 'attendance_only',
            'count_late_as_present' => true,
        ])->assertRedirect();

        $this->get($index)->assertInertia(fn (Assert $page) => $page
            ->where('review.mode', 'attendance_only')
            ->where('review.attendance_total', 50000)
            ->where('review.teaching_total', 0)
            ->where('review.total', 50000)
        );

        // 4. Mode 'teaching_only' -> hanya hitung JP (2*40.000 = 80.000)
        $this->put(route('finance.teaching-payroll.settings'), [
            'payroll_mode' => 'teaching_only',
            'count_late_as_present' => true,
        ])->assertRedirect();

        $this->get($index)->assertInertia(fn (Assert $page) => $page
            ->where('review.mode', 'teaching_only')
            ->where('review.attendance_total', 0)
            ->where('review.teaching_total', 80000)
            ->where('review.total', 80000)
        );

        // 5. PDF tetap valid di mode kombinasi
        $this->put(route('finance.teaching-payroll.settings'), [
            'payroll_mode' => 'combined',
            'count_late_as_present' => true,
        ])->assertRedirect();

        $this->get(route('finance.teaching-payroll.pdf', ['month' => '2026-12']))
            ->assertOk()
            ->assertHeader('content-type', 'application/pdf');
    }
}
