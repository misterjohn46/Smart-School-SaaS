<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\Classroom;
use App\Models\Department;
use App\Models\GradeLevel;
use App\Models\LessonSchedule;
use App\Models\SchoolGeofence;
use App\Models\StudentProfile;
use App\Models\Subject;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Auth;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class MobileSchoolAppTest extends TestCase
{
    use RefreshDatabase;

    protected function tearDown(): void
    {
        tenancy()->end();

        parent::tearDown();
    }

    public function test_directory_resolves_custom_domain_to_the_registered_school_origin(): void
    {
        config(['tenancy.central_domains' => ['localhost']]);
        $school = $this->school();
        $school->domains()->create(['domain' => 'sekolah.example']);

        foreach (['12345678', 'sekolah.example'] as $identifier) {
            $this->getJson('/api/v1/mobile/school?school='.$identifier)
                ->assertOk()->assertJsonPath('origin', 'https://sekolah.localhost');
        }
        $this->getJson('/api/v1/mobile/school?school=unknown.example')->assertNotFound();
    }

    public function test_student_login_home_and_single_use_cbt_session(): void
    {
        $school = $this->school();
        Role::findOrCreate('siswa');
        $school->run(function (): void {
            $user = User::factory()->create(['email' => 'siswa.mobile@example.com', 'is_active' => true]);
            $user->assignRole('siswa');
            StudentProfile::create([
                'user_id' => $user->id,
                'nisn' => '0123456789',
                'full_name' => $user->name,
                'gender' => 'P',
            ]);
        });
        $base = 'http://sekolah.localhost';
        $this->assertGuest();
        $login = $this->postJson($base.'/api/v1/mobile/login', [
            'login_type' => 'student',
            'identifier' => 'siswa.mobile@example.com',
            'password' => 'password',
        ])->assertOk()->assertJsonPath('role', 'siswa');
        Auth::forgetGuards();
        $headers = ['Authorization' => 'Bearer '.$login->json('token')];
        $this->getJson($base.'/api/v1/mobile/home', $headers)
            ->assertOk()->assertJsonPath('nisn', '0123456789');
        $this->postJson($base.'/api/v1/mobile/attendance', [], $headers)->assertForbidden();
        $this->postJson($base.'/api/v1/mobile/journals', [], $headers)->assertForbidden();
        $ticket = $this->postJson($base.'/api/v1/mobile/cbt', [], $headers)->assertOk()->json('path');
        $this->get($base.$ticket)->assertRedirect($base.'/portal/cbt');
        $this->get($base.$ticket)->assertNotFound();
    }

    public function test_teacher_can_record_gps_and_save_one_journal_for_their_class(): void
    {
        $this->travelTo(now()->parse('2026-12-14 09:00:00'));
        $school = $this->school();
        Role::findOrCreate('guru');
        [$teacher, $lesson] = $school->run(function (): array {
            $teacher = User::factory()->create(['is_active' => true])->assignRole('guru');
            $year = AcademicYear::create(['name' => '2026/2027', 'semester' => 'ganjil', 'is_active' => true]);
            $department = Department::create(['name' => 'Umum', 'code' => 'UM']);
            $grade = GradeLevel::create(['name' => 'Kelas 7', 'level_numeric' => 7]);
            $class = Classroom::create(['academic_year_id' => $year->id, 'department_id' => $department->id, 'grade_level_id' => $grade->id, 'name' => 'VII A']);
            $subject = Subject::create(['name' => 'Matematika', 'code' => 'MTK', 'type' => 'umum']);
            $lesson = LessonSchedule::create([
                'academic_year_id' => $year->id,
                'classroom_id' => $class->id,
                'subject_id' => $subject->id,
                'teacher_user_id' => $teacher->id,
                'day_of_week' => 'senin',
                'start_time' => '08:00:00',
                'end_time' => '09:30:00',
            ]);
            SchoolGeofence::create(['name' => 'Sekolah', 'latitude' => -6.2, 'longitude' => 106.8, 'is_active' => true]);

            return [$teacher, $lesson];
        });
        $base = 'http://sekolah.localhost';
        $login = $this->postJson($base.'/api/v1/mobile/login', [
            'login_type' => 'staff', 'identifier' => $teacher->email, 'password' => 'password',
        ])->assertOk();
        Auth::forgetGuards();
        $headers = ['Authorization' => 'Bearer '.$login->json('token')];
        $this->getJson($base.'/api/v1/mobile/home', $headers)->assertOk()->assertJsonPath('schedule.0.id', $lesson->id);
        $this->postJson($base.'/api/v1/mobile/attendance', [
            'latitude' => -6.2, 'longitude' => 106.8,
        ], $headers)->assertOk()->assertJsonPath('success', true);

        $payload = ['schedule_id' => $lesson->id, 'topic_title' => 'Pecahan', 'learning_activity' => 'Latihan pecahan', 'jp_count' => 2];
        $this->postJson($base.'/api/v1/mobile/journals', $payload, $headers)->assertCreated();
        $this->postJson($base.'/api/v1/mobile/journals', $payload, $headers)->assertConflict();
        $this->postJson($base.'/api/v1/mobile/cbt', [], $headers)->assertForbidden();
        $this->assertDatabaseHas('teaching_journals', ['tenant_id' => $school->id, 'topic_title' => 'Pecahan', 'jp_count' => 2]);
    }

    private function school(): Tenant
    {
        $school = new Tenant(['school_name' => 'Sekolah Mobile', 'npsn' => '12345678']);
        $school->requestedDomain = 'sekolah.localhost';
        $school->save();

        return $school;
    }
}
