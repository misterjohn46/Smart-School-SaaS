<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\Classroom;
use App\Models\CounselingSession;
use App\Models\Department;
use App\Models\GradeLevel;
use App\Models\StudentInterestAssessment;
use App\Models\StudentProfile;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class CounselingSessionTest extends TestCase
{
    use RefreshDatabase;

    private User $counselor;

    private User $teacher;

    private User $student;

    private StudentProfile $studentProfile;

    protected function setUp(): void
    {
        parent::setUp();

        foreach (['admin', 'kepala_sekolah', 'guru_bk', 'guru', 'siswa', 'orang_tua'] as $role) {
            Role::findOrCreate($role);
        }

        $this->counselor = User::create([
            'name' => 'Guru BK',
            'email' => 'bk@test.id',
            'password' => bcrypt('password'),
            'is_active' => true,
            'email_verified_at' => now(),
        ]);
        $this->counselor->assignRole('guru_bk');

        $this->teacher = User::create([
            'name' => 'Guru Mapel',
            'email' => 'guru.bktest@test.id',
            'password' => bcrypt('password'),
            'is_active' => true,
            'email_verified_at' => now(),
        ]);
        $this->teacher->assignRole('guru');

        $this->student = User::create([
            'name' => 'Siswa Konseling',
            'email' => 'siswa.bk@test.id',
            'password' => bcrypt('password'),
            'is_active' => true,
            'email_verified_at' => now(),
        ]);
        $this->student->assignRole('siswa');

        $year = AcademicYear::create(['name' => '2026/2027', 'semester' => 'ganjil', 'is_active' => true]);
        $dept = Department::create(['name' => 'RPL', 'code' => 'RPL']);
        $grade = GradeLevel::create(['name' => 'Kelas XII', 'level_numeric' => 12]);
        $classroom = Classroom::create([
            'academic_year_id' => $year->id,
            'department_id' => $dept->id,
            'grade_level_id' => $grade->id,
            'name' => 'XII RPL 1',
            'capacity' => 30,
        ]);

        $this->studentProfile = StudentProfile::create([
            'user_id' => $this->student->id,
            'classroom_id' => $classroom->id,
            'nisn' => '0055667788',
            'full_name' => 'Siswa Konseling',
            'gender' => 'P',
            'academic_status' => 'active',
        ]);
    }

    public function test_counselor_can_manage_sessions_assessments_and_export_pdfs(): void
    {
        $this->actingAs($this->counselor)
            ->post(route('counseling.sessions.store'), [
                'student_profile_id' => $this->studentProfile->id,
                'session_type' => 'karir',
                'session_date' => now()->toDateString(),
                'start_time' => '10:00',
                'location' => 'Ruang BK',
                'topic' => 'Rencana Kuliah & Karir',
                'summary' => 'Siswa tertarik bidang rekayasa perangkat lunak.',
                'recommendations' => 'Mengikuti bimbingan SNBP & portofolio.',
                'is_confidential' => true,
                'status' => 'completed',
            ])
            ->assertRedirect();

        $session = CounselingSession::firstOrFail();

        $this->actingAs($this->counselor)
            ->post(route('counseling.assessments.store'), [
                'student_profile_id' => $this->studentProfile->id,
                'assessment_date' => now()->toDateString(),
                'assessment_tool' => 'RIASEC / Holland',
                'scores' => ['R' => 60, 'I' => 92, 'A' => 85, 'S' => 40, 'E' => 55, 'C' => 78],
                'interests' => 'Pemrograman & Desain UI',
                'talents' => 'Pemecahan masalah logis',
                'career_recommendations' => 'Teknik Informatika, Desain Komunikasi Visual',
            ])
            ->assertRedirect();

        $assessment = StudentInterestAssessment::firstOrFail();
        $this->assertSame('I-A-C', $assessment->dominant_code);

        $this->actingAs($this->counselor)
            ->get(route('counseling.sessions.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Counseling/Sessions/Index')
                ->where('stats.total_sessions', 1)
                ->where('stats.career_sessions', 1)
                ->where('stats.total_assessments', 1));

        $sessionPdf = $this->actingAs($this->counselor)
            ->get(route('counseling.sessions.pdf', $session->hashid))
            ->assertOk();
        $this->assertStringContainsString('application/pdf', (string) $sessionPdf->headers->get('content-type'));
        $this->assertStringStartsWith('%PDF', (string) $sessionPdf->getContent());

        $assessmentPdf = $this->actingAs($this->counselor)
            ->get(route('counseling.assessments.pdf', $assessment->hashid))
            ->assertOk();
        $this->assertStringContainsString('application/pdf', (string) $assessmentPdf->headers->get('content-type'));
        $this->assertStringStartsWith('%PDF', (string) $assessmentPdf->getContent());

        $this->actingAs($this->counselor)
            ->put(route('counseling.sessions.update', $session->hashid), [
                'student_profile_id' => $this->studentProfile->id,
                'session_type' => 'individu',
                'session_date' => now()->toDateString(),
                'topic' => 'Rencana Kuliah Revisi',
                'summary' => 'Update ringkasan konseling.',
                'status' => 'follow_up',
            ])
            ->assertRedirect();
        $this->assertSame('follow_up', $session->fresh()?->status);

        $this->actingAs($this->counselor)
            ->delete(route('counseling.assessments.destroy', $assessment->hashid))
            ->assertRedirect();
        $this->actingAs($this->counselor)
            ->delete(route('counseling.sessions.destroy', $session->hashid))
            ->assertRedirect();
    }

    public function test_unauthorized_roles_cannot_access_counseling_sessions(): void
    {
        $this->actingAs($this->teacher)
            ->get(route('counseling.sessions.index'))
            ->assertForbidden();

        $this->actingAs($this->student)
            ->get(route('counseling.sessions.index'))
            ->assertForbidden();

        $this->actingAs($this->teacher)
            ->post(route('counseling.sessions.store'), [
                'session_type' => 'individu',
                'session_date' => now()->toDateString(),
                'topic' => 'Ilegal',
                'summary' => 'Tidak berhak',
                'status' => 'scheduled',
            ])
            ->assertForbidden();
    }
}
