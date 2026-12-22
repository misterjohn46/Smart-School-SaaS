<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Http\Controllers\Auth\ParentOtpController;
use App\Models\AcademicYear;
use App\Models\Classroom;
use App\Models\CurriculumOutcome;
use App\Models\Department;
use App\Models\Extracurricular;
use App\Models\GradeLevel;
use App\Models\LearningObjective;
use App\Models\SchoolIntegrationSetting;
use App\Models\StudentGrade;
use App\Models\StudentProfile;
use App\Models\Subject;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class ERaportExtracurricularAndOtpTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    private User $teacher;

    private User $student;

    private User $parent;

    private AcademicYear $year;

    private Classroom $classroom;

    private Subject $subject;

    private StudentProfile $studentProfile;

    protected function setUp(): void
    {
        parent::setUp();

        foreach (['admin', 'kepala_sekolah', 'operator', 'guru', 'siswa', 'orang_tua'] as $role) {
            Role::findOrCreate($role);
        }

        $this->admin = User::create([
            'name' => 'Admin Sekolah',
            'email' => 'admin.rapor@test.id',
            'password' => bcrypt('password'),
            'is_active' => true,
            'email_verified_at' => now(),
        ]);
        $this->admin->assignRole('admin');

        $this->teacher = User::create([
            'name' => 'Guru Mapel',
            'email' => 'guru.rapor@test.id',
            'password' => bcrypt('password'),
            'is_active' => true,
            'email_verified_at' => now(),
        ]);
        $this->teacher->assignRole('guru');

        $this->student = User::create([
            'name' => 'Siswa Rapor',
            'email' => 'siswa.rapor@test.id',
            'password' => bcrypt('password'),
            'is_active' => true,
            'email_verified_at' => now(),
        ]);
        $this->student->assignRole('siswa');

        $this->parent = User::create([
            'name' => 'Orang Tua Siswa',
            'email' => 'ortu.rapor@test.id',
            'password' => bcrypt('password123'),
            'is_active' => true,
            'email_verified_at' => now(),
        ]);
        $this->parent->assignRole('orang_tua');

        $this->year = AcademicYear::create(['name' => '2026/2027', 'semester' => 'ganjil', 'is_active' => true]);
        $dept = Department::create(['name' => 'RPL', 'code' => 'RPL']);
        $grade = GradeLevel::create(['name' => 'Kelas X', 'level_numeric' => 10]);
        $this->subject = Subject::create(['name' => 'Pemrograman Web', 'code' => 'PW', 'kkm' => 75, 'is_active' => true]);
        $this->classroom = Classroom::create([
            'academic_year_id' => $this->year->id,
            'department_id' => $dept->id,
            'grade_level_id' => $grade->id,
            'name' => 'X RPL 1',
            'capacity' => 36,
        ]);

        $this->studentProfile = StudentProfile::create([
            'user_id' => $this->student->id,
            'parent_user_id' => $this->parent->id,
            'parent_phone_wa' => '081234567890',
            'classroom_id' => $this->classroom->id,
            'nisn' => '0012345678',
            'full_name' => 'Siswa Rapor',
            'gender' => 'L',
            'academic_status' => 'active',
        ]);
    }

    public function test_extracurricular_crud_and_eraport_pdf_with_kurikulum_merdeka_description(): void
    {
        // Create CP & TP for Kurikulum Merdeka
        $cp = CurriculumOutcome::create([
            'subject_id' => $this->subject->id,
            'phase' => 'E',
            'code' => 'CP-PW-01',
            'element' => 'Pengembangan Web Dasar',
            'description' => 'Memahami HTML, CSS, dan logika dasar frontend.',
            'created_by' => $this->teacher->id,
            'is_active' => true,
        ]);
        LearningObjective::create([
            'curriculum_outcome_id' => $cp->id,
            'subject_id' => $this->subject->id,
            'code' => 'TP-PW-01',
            'description' => 'membangun halaman HTML semantik',
            'created_by' => $this->teacher->id,
        ]);

        StudentGrade::create([
            'academic_year_id' => $this->year->id,
            'classroom_id' => $this->classroom->id,
            'subject_id' => $this->subject->id,
            'student_profile_id' => $this->studentProfile->id,
            'teacher_user_id' => $this->teacher->id,
            'assignment_score' => 92,
            'quiz_score' => 90,
            'midterm_score' => 91,
            'final_score' => 95,
            'overall_score' => 92,
            'letter_grade' => 'A',
            'is_passed' => true,
        ]);

        // Create extracurricular & enroll student
        $this->actingAs($this->admin)
            ->post(route('academic.extracurriculars.store'), [
                'name' => 'Robotik',
                'code' => 'RBT',
                'coach_name' => 'Pak Hendra',
                'is_active' => true,
            ])
            ->assertRedirect();

        $club = Extracurricular::where('name', 'Robotik')->firstOrFail();

        $this->actingAs($this->admin)
            ->post(route('academic.extracurriculars.members.store'), [
                'extracurricular_id' => $club->id,
                'student_profile_id' => $this->studentProfile->id,
                'academic_year_id' => $this->year->id,
                'predicate' => 'Sangat Baik',
                'notes' => 'Juara 1 LKS',
            ])
            ->assertRedirect();

        $this->actingAs($this->admin)
            ->get(route('academic.extracurriculars.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Academic/Extracurriculars/Index')
                ->where('stats.total_clubs', 1)
                ->where('stats.total_members', 1)
                ->where('stats.very_good_count', 1));

        // Student cannot manage extracurriculars
        $this->actingAs($this->student)
            ->get(route('academic.extracurriculars.index'))
            ->assertForbidden();

        // Print e-Raport PDF succeeds with Kurikulum Merdeka CP description & extracurriculars merged
        $pdfRes = $this->actingAs($this->admin)
            ->get(route('academic.reports.pdf', [
                'hashId' => $this->studentProfile->hash_id,
                'academic_year_id' => $this->year->id,
            ]))
            ->assertOk();
        $this->assertStringContainsString('application/pdf', (string) $pdfRes->headers->get('content-type'));
        $this->assertStringStartsWith('%PDF', (string) $pdfRes->getContent());
    }

    public function test_parent_login_triggers_whatsapp_otp_when_starsender_enabled(): void
    {
        Http::fake([
            '*api/send*' => Http::response(['status' => true, 'message' => 'sent'], 200),
        ]);

        SchoolIntegrationSetting::create([
            'starsender_enabled' => true,
            'starsender_api_key' => 'test-starsender-key',
        ]);

        // Login as parent -> redirected to OTP verification page instead of portal directly
        $this->post('/login', [
            'email' => $this->parent->email,
            'password' => 'password123',
        ])->assertRedirect(route('parent-otp.show'));

        $this->assertGuest();

        // Show OTP page
        $this->get(route('parent-otp.show'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Auth/ParentOtp'));

        // Wrong OTP fails
        $this->post(route('parent-otp.verify'), ['otp' => '000000'])
            ->assertSessionHasErrors('otp');
        $this->assertGuest();

        // Put known OTP in cache and verify success
        Cache::put("parent_otp:{$this->parent->id}", [
            'hash' => hash('sha256', '654321'),
            'attempts' => 0,
        ], now()->addMinutes(5));

        $this->withSession([
            ParentOtpController::SESSION_USER_KEY => $this->parent->id,
            ParentOtpController::SESSION_PHONE_KEY => '081234567890',
        ])
            ->post(route('parent-otp.verify'), ['otp' => '654321'])
            ->assertRedirect(route('portal.parent', absolute: false));

        $this->assertAuthenticatedAs($this->parent);
    }
}
