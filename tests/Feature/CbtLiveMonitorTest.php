<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\CbtBank;
use App\Models\CbtExam;
use App\Models\CbtQuestion;
use App\Models\CbtSubmission;
use App\Models\Classroom;
use App\Models\Department;
use App\Models\GradeLevel;
use App\Models\StudentProfile;
use App\Models\Subject;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class CbtLiveMonitorTest extends TestCase
{
    use RefreshDatabase;

    private User $teacherOwner;

    private User $otherTeacher;

    private User $studentActive;

    private User $studentAway;

    private User $studentOffline;

    private User $studentIdle;

    private StudentProfile $profileActive;

    private StudentProfile $profileAway;

    private StudentProfile $profileOffline;

    private StudentProfile $profileIdle;

    private CbtExam $exam;

    private CbtQuestion $q1;

    private CbtQuestion $q2;

    protected function setUp(): void
    {
        parent::setUp();

        foreach (['admin', 'kepala_sekolah', 'operator', 'guru', 'siswa', 'orang_tua'] as $role) {
            Role::findOrCreate($role);
        }

        $year = AcademicYear::create(['name' => '2026/2027', 'semester' => 'ganjil', 'is_active' => true]);
        $dept = Department::create(['name' => 'RPL', 'code' => 'RPL']);
        $grade = GradeLevel::create(['name' => 'Kelas X', 'level_numeric' => 10]);
        $subject = Subject::create(['name' => 'Matematika', 'code' => 'MTK', 'is_active' => true]);

        $classroom = Classroom::create([
            'academic_year_id' => $year->id,
            'department_id' => $dept->id,
            'grade_level_id' => $grade->id,
            'name' => 'X - RPL 1',
            'capacity' => 36,
        ]);

        $this->teacherOwner = User::create([
            'name' => 'Guru Matematika',
            'email' => 'guru.mtk@test.id',
            'password' => bcrypt('password'),
            'is_active' => true,
            'email_verified_at' => now(),
        ]);
        $this->teacherOwner->assignRole('guru');

        $this->otherTeacher = User::create([
            'name' => 'Guru Lain',
            'email' => 'guru.lain@test.id',
            'password' => bcrypt('password'),
            'is_active' => true,
            'email_verified_at' => now(),
        ]);
        $this->otherTeacher->assignRole('guru');

        $bank = CbtBank::create([
            'title' => 'Bank MTK Live',
            'subject_id' => $subject->id,
            'teacher_user_id' => $this->teacherOwner->id,
            'total_questions' => 2,
            'passing_score' => 70,
            'is_active' => true,
        ]);

        $this->q1 = CbtQuestion::create([
            'cbt_bank_id' => $bank->id,
            'question_text' => '1 + 1 = ?',
            'question_type' => 'multiple_choice',
            'options' => [['key' => 'A', 'text' => '2'], ['key' => 'B', 'text' => '3']],
            'correct_answer' => 'A',
            'score_weight' => 50,
        ]);

        $this->q2 = CbtQuestion::create([
            'cbt_bank_id' => $bank->id,
            'question_text' => '2 + 2 = ?',
            'question_type' => 'multiple_choice',
            'options' => [['key' => 'A', 'text' => '3'], ['key' => 'B', 'text' => '4']],
            'correct_answer' => 'B',
            'score_weight' => 50,
        ]);

        $this->exam = CbtExam::create([
            'cbt_bank_id' => $bank->id,
            'classroom_id' => $classroom->id,
            'title' => 'UTS Matematika',
            'token' => 'MTK123',
            'duration_minutes' => 60,
            'status' => 'ongoing',
        ]);

        [$this->studentActive, $this->profileActive] = $this->makeStudent('Andi Aktif', '1001', $classroom->id);
        [$this->studentAway, $this->profileAway] = $this->makeStudent('Budi Pindah Tab', '1002', $classroom->id);
        [$this->studentOffline, $this->profileOffline] = $this->makeStudent('Cici Offline', '1003', $classroom->id);
        [$this->studentIdle, $this->profileIdle] = $this->makeStudent('Dodi Belum Masuk', '1004', $classroom->id);
    }

    /**
     * @return array{0: User, 1: StudentProfile}
     */
    private function makeStudent(string $name, string $nisn, int $classroomId): array
    {
        $user = User::create([
            'name' => $name,
            'email' => "s{$nisn}@test.id",
            'password' => bcrypt('password'),
            'is_active' => true,
            'email_verified_at' => now(),
        ]);
        $user->assignRole('siswa');

        $profile = StudentProfile::create([
            'user_id' => $user->id,
            'classroom_id' => $classroomId,
            'nisn' => $nisn,
            'full_name' => $name,
            'gender' => 'L',
            'academic_status' => 'active',
        ]);

        return [$user, $profile];
    }

    public function test_monitor_shows_all_students_states_progress_and_supports_proctor_actions(): void
    {
        $subActive = CbtSubmission::create([
            'cbt_exam_id' => $this->exam->id,
            'student_profile_id' => $this->profileActive->id,
            'started_at' => now()->subMinutes(10),
            'last_seen_at' => now()->subSeconds(5),
            'is_focused' => true,
            'status' => 'in_progress',
            'answers' => [(string) $this->q1->id => 'A'],
            'violations_count' => 0,
        ]);

        $subAway = CbtSubmission::create([
            'cbt_exam_id' => $this->exam->id,
            'student_profile_id' => $this->profileAway->id,
            'started_at' => now()->subMinutes(10),
            'last_seen_at' => now()->subSeconds(10),
            'is_focused' => true,
            'status' => 'in_progress',
            'answers' => [(string) $this->q1->id => 'A', (string) $this->q2->id => 'B'],
            'violations_count' => 0,
        ]);

        CbtSubmission::create([
            'cbt_exam_id' => $this->exam->id,
            'student_profile_id' => $this->profileOffline->id,
            'started_at' => now()->subMinutes(20),
            'last_seen_at' => now()->subMinutes(3),
            'is_focused' => true,
            'status' => 'in_progress',
            'answers' => [],
            'violations_count' => 0,
        ]);

        // Siswa aktif kirim heartbeat
        $this->actingAs($this->studentActive)
            ->postJson(route('portal.cbt.heartbeat', $this->exam->id), ['focused' => true])
            ->assertOk()
            ->assertJsonPath('status', 'ok');

        // Siswa pindah tab kirim violation beserta alasannya
        $this->actingAs($this->studentAway)
            ->postJson(route('portal.cbt.violation', $this->exam->id), ['reason' => 'Berpindah tab'])
            ->assertOk()
            ->assertJsonPath('violations_count', 1);

        // Guru pemilik membuka halaman monitor Inertia
        $this->actingAs($this->teacherOwner)
            ->get(route('academic.cbt.exams.monitor', $this->exam->hashid))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Academic/Cbt/Monitor')
                ->where('monitor.summary.total_participants', 4)
                ->where('monitor.summary.active', 1)
                ->where('monitor.summary.tab_away', 1)
                ->where('monitor.summary.offline', 1)
                ->where('monitor.summary.not_started', 1));

        // Polling JSON mengembalikan progres akurat
        $data = $this->actingAs($this->teacherOwner)
            ->getJson(route('academic.cbt.exams.monitor.data', $this->exam->hashid))
            ->assertOk()
            ->json();

        $byId = collect($data['participants'])->keyBy('student_profile_id');
        $this->assertSame('active', $byId[$this->profileActive->id]['monitor_state']);
        $this->assertSame(50, $byId[$this->profileActive->id]['progress_percent']);
        $this->assertSame('tab_away', $byId[$this->profileAway->id]['monitor_state']);
        $this->assertSame(100, $byId[$this->profileAway->id]['progress_percent']);
        $this->assertSame('Berpindah tab', $byId[$this->profileAway->id]['last_violation_reason']);
        $this->assertSame('offline', $byId[$this->profileOffline->id]['monitor_state']);
        $this->assertSame('not_started', $byId[$this->profileIdle->id]['monitor_state']);

        // Reset pelanggaran pada siswa yang pindah tab
        $this->actingAs($this->teacherOwner)
            ->postJson(route('academic.cbt.submissions.reset-violations', $subAway->hashid))
            ->assertOk()
            ->assertJsonPath('status', 'reset');

        $subAway->refresh();
        $this->assertSame(0, $subAway->violations_count);
        $this->assertTrue($subAway->is_focused);

        // Paksa selesai pada siswa aktif (1 soal benar dari 2 -> nilai 50)
        $this->actingAs($this->teacherOwner)
            ->postJson(route('academic.cbt.submissions.force-submit', $subActive->hashid))
            ->assertOk()
            ->assertJsonPath('status', 'force_submitted')
            ->assertJsonPath('total_score', 50);

        $subActive->refresh();
        $this->assertSame('graded', $subActive->status);
        $this->assertNotNull($subActive->submitted_at);
    }

    public function test_student_and_unrelated_teacher_cannot_access_live_monitor(): void
    {
        $sub = CbtSubmission::create([
            'cbt_exam_id' => $this->exam->id,
            'student_profile_id' => $this->profileActive->id,
            'started_at' => now(),
            'status' => 'in_progress',
        ]);

        $this->actingAs($this->studentActive)
            ->get(route('academic.cbt.exams.monitor', $this->exam->hashid))
            ->assertForbidden();

        $this->actingAs($this->otherTeacher)
            ->get(route('academic.cbt.exams.monitor', $this->exam->hashid))
            ->assertForbidden();

        $this->actingAs($this->otherTeacher)
            ->postJson(route('academic.cbt.submissions.force-submit', $sub->hashid))
            ->assertForbidden();

        $this->actingAs($this->otherTeacher)
            ->postJson(route('academic.cbt.submissions.reset-violations', $sub->hashid))
            ->assertForbidden();

        $this->actingAs($this->studentActive)
            ->postJson(route('academic.cbt.exams.bap.save', $this->exam->hashid), ['exam_room' => 'Lab 1'])
            ->assertForbidden();

        $this->actingAs($this->otherTeacher)
            ->postJson(route('academic.cbt.exams.bap.save', $this->exam->hashid), ['exam_room' => 'Lab 1'])
            ->assertForbidden();

        $this->actingAs($this->otherTeacher)
            ->get(route('academic.cbt.exams.attendance-pdf', $this->exam->hashid))
            ->assertForbidden();

        $this->actingAs($this->otherTeacher)
            ->get(route('academic.cbt.exams.bap-pdf', $this->exam->hashid))
            ->assertForbidden();

        $this->actingAs($this->studentActive)
            ->get(route('academic.cbt.exams.attendance-pdf', $this->exam->hashid))
            ->assertForbidden();

        $this->actingAs($this->studentActive)
            ->get(route('academic.cbt.exams.bap-pdf', $this->exam->hashid))
            ->assertForbidden();
    }

    public function test_hybrid_attendance_signature_bap_save_and_pdf_exports(): void
    {
        // Generate valid tiny PNG data URL (matches canvas.toDataURL('image/png'))
        $img = imagecreatetruecolor(80, 24);
        $white = imagecolorallocate($img, 255, 255, 255);
        $black = imagecolorallocate($img, 15, 23, 42);
        imagefill($img, 0, 0, $white);
        imageline($img, 8, 16, 70, 8, $black);
        ob_start();
        imagepng($img);
        $png = (string) ob_get_clean();
        $dataUrl = 'data:image/png;base64,'.base64_encode($png);

        // Siswa 1 mulai dengan TTD digital
        $this->actingAs($this->studentActive)
            ->post(route('portal.cbt.start', $this->exam->id), [
                'token' => $this->exam->token,
                'signature' => $dataUrl,
            ])
            ->assertRedirect(route('portal.cbt.arena', $this->exam->id));

        $sub1 = CbtSubmission::where('cbt_exam_id', $this->exam->id)
            ->where('student_profile_id', $this->profileActive->id)
            ->firstOrFail();

        $this->assertNotNull($sub1->attendance_signature);
        $this->assertStringStartsWith('data:image/webp;base64,', (string) $sub1->attendance_signature);
        $this->assertNotNull($sub1->attendance_signed_at);

        // Siswa 2 mulai tanpa TTD digital (opsi hybrid / TTD basah di lab PC)
        $this->actingAs($this->studentAway)
            ->post(route('portal.cbt.start', $this->exam->id), [
                'token' => $this->exam->token,
            ])
            ->assertRedirect(route('portal.cbt.arena', $this->exam->id));

        $sub2 = CbtSubmission::where('cbt_exam_id', $this->exam->id)
            ->where('student_profile_id', $this->profileAway->id)
            ->firstOrFail();

        $this->assertNull($sub2->attendance_signature);
        $this->assertNull($sub2->attendance_signed_at);

        // Guru menyimpan metadata BAP
        $this->actingAs($this->teacherOwner)
            ->postJson(route('academic.cbt.exams.bap.save', $this->exam->hashid), [
                'exam_room' => 'Lab Komputer 1',
                'exam_session' => 'Sesi 1',
                'proctor_name' => 'Budi Santoso, S.Pd.',
                'proctor_nip' => '198501012010011001',
                'supervisor_name' => 'Drs. Ahmad Hidayat',
                'bap_notes' => 'Ujian berjalan lancar dan tertib.',
            ])
            ->assertOk()
            ->assertJsonPath('status', 'saved')
            ->assertJsonPath('bap.exam_room', 'Lab Komputer 1');

        // Monitor JSON melaporkan signed_count = 1
        $monitorData = $this->actingAs($this->teacherOwner)
            ->getJson(route('academic.cbt.exams.monitor.data', $this->exam->hashid))
            ->assertOk()
            ->json();

        $this->assertSame(1, $monitorData['summary']['signed_count']);
        $this->assertSame('Lab Komputer 1', $monitorData['exam']['bap']['exam_room']);

        // Export Daftar Hadir PDF
        $attResponse = $this->actingAs($this->teacherOwner)
            ->get(route('academic.cbt.exams.attendance-pdf', $this->exam->hashid))
            ->assertOk();
        $this->assertStringContainsString('application/pdf', (string) $attResponse->headers->get('content-type'));
        $this->assertStringStartsWith('%PDF', (string) $attResponse->getContent());

        // Export BAP PDF
        $bapResponse = $this->actingAs($this->teacherOwner)
            ->get(route('academic.cbt.exams.bap-pdf', $this->exam->hashid))
            ->assertOk();
        $this->assertStringContainsString('application/pdf', (string) $bapResponse->headers->get('content-type'));
        $this->assertStringStartsWith('%PDF', (string) $bapResponse->getContent());
    }
}
