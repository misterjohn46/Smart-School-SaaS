<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\Attendance;
use App\Models\Classroom;
use App\Models\Department;
use App\Models\GradeLevel;
use App\Models\LessonAttendance;
use App\Models\StudentProfile;
use App\Models\TeacherProfile;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class AttendanceRecapTest extends TestCase
{
    use RefreshDatabase;

    private Tenant $schoolA;

    private Tenant $schoolB;

    private User $adminA;

    private User $teacherUserA;

    private User $studentUserA;

    private Classroom $classroomA;

    private Classroom $classroomB;

    private TeacherProfile $teacherProfileA;

    private TeacherProfile $teacherProfileB;

    private StudentProfile $studentProfileA;

    protected function setUp(): void
    {
        parent::setUp();

        foreach (['super_admin', 'admin', 'kepala_sekolah', 'operator', 'guru', 'siswa', 'orang_tua'] as $role) {
            Role::findOrCreate($role);
        }

        $this->schoolA = Tenant::create([
            'id' => 'recap-a-'.Str::lower(Str::random(5)),
            'school_name' => 'SMK Rekap Alpha',
            'npsn' => '77112233',
            'admin_name' => 'Admin Alpha',
            'admin_email' => 'admin.alpha@recap.test',
        ]);
        $this->schoolA->domains()->create(['domain' => 'recap-a.localhost']);

        $this->schoolB = Tenant::create([
            'id' => 'recap-b-'.Str::lower(Str::random(5)),
            'school_name' => 'SMA Rekap Beta',
            'npsn' => '77112244',
            'admin_name' => 'Admin Beta',
            'admin_email' => 'admin.beta@recap.test',
        ]);
        $this->schoolB->domains()->create(['domain' => 'recap-b.localhost']);

        $this->adminA = User::withoutTenancy()
            ->where('tenant_id', $this->schoolA->getTenantKey())
            ->where('email', 'admin.alpha@recap.test')
            ->firstOrFail();

        tenancy()->initialize($this->schoolA);
        $yearA = AcademicYear::create(['name' => '2026/2027', 'semester' => 'ganjil', 'is_active' => true]);
        $deptA = Department::create(['name' => 'RPL', 'code' => 'RPL']);
        $gradeA = GradeLevel::create(['name' => 'Kelas X', 'level_numeric' => 10]);

        $this->teacherUserA = User::create([
            'name' => 'Budi Pengajar',
            'email' => 'budi.guru@recap.test',
            'password' => bcrypt('password'),
            'is_active' => true,
            'email_verified_at' => now(),
        ]);
        $this->teacherUserA->assignRole('guru');

        $this->teacherProfileA = TeacherProfile::create([
            'user_id' => $this->teacherUserA->id,
            'nip' => '198501012010011001',
            'full_name' => 'Budi Pengajar, S.Pd',
            'gender' => 'L',
        ]);

        $this->classroomA = Classroom::create([
            'academic_year_id' => $yearA->id,
            'department_id' => $deptA->id,
            'grade_level_id' => $gradeA->id,
            'homeroom_teacher_id' => $this->teacherUserA->id,
            'name' => 'X - RPL 1',
            'capacity' => 36,
        ]);

        $this->studentUserA = User::create([
            'name' => 'Siti Pelajar',
            'email' => 'siti.siswa@recap.test',
            'password' => bcrypt('password'),
            'is_active' => true,
            'email_verified_at' => now(),
        ]);
        $this->studentUserA->assignRole('siswa');

        $this->studentProfileA = StudentProfile::create([
            'user_id' => $this->studentUserA->id,
            'classroom_id' => $this->classroomA->id,
            'nisn' => '0099887766',
            'full_name' => 'Siti Pelajar',
            'gender' => 'P',
            'academic_status' => 'active',
        ]);
        tenancy()->end();

        tenancy()->initialize($this->schoolB);
        $yearB = AcademicYear::create(['name' => '2026/2027', 'semester' => 'ganjil', 'is_active' => true]);
        $deptB = Department::create(['name' => 'TKJ', 'code' => 'TKJ']);
        $gradeB = GradeLevel::create(['name' => 'Kelas X', 'level_numeric' => 10]);

        $teacherUserB = User::create([
            'name' => 'Guru Beta',
            'email' => 'guru.beta@recap.test',
            'password' => bcrypt('password'),
            'is_active' => true,
            'email_verified_at' => now(),
        ]);
        $teacherUserB->assignRole('guru');

        $this->teacherProfileB = TeacherProfile::create([
            'user_id' => $teacherUserB->id,
            'nip' => '199001012015011002',
            'full_name' => 'Guru Beta, M.Pd',
            'gender' => 'L',
        ]);

        $this->classroomB = Classroom::create([
            'academic_year_id' => $yearB->id,
            'department_id' => $deptB->id,
            'grade_level_id' => $gradeB->id,
            'name' => 'X - TKJ 1',
            'capacity' => 36,
        ]);
        tenancy()->end();
    }

    protected function tearDown(): void
    {
        if (tenancy()->initialized) {
            tenancy()->end();
        }

        parent::tearDown();
    }

    public function test_role_authorization_and_tenant_isolation_on_attendance_recap(): void
    {
        $urlA = 'http://recap-a.localhost';

        $this->actingAs($this->studentUserA)->get("{$urlA}/attendance/recap")->assertForbidden();
        $this->actingAs($this->studentUserA)->get("{$urlA}/attendance/recap/export-csv")->assertForbidden();
        $this->actingAs($this->studentUserA)->get("{$urlA}/attendance/recap/export-pdf")->assertForbidden();

        // Guru boleh lihat rekap, tetapi tidak boleh input/koreksi presensi guru lewat endpoint admin
        $this->actingAs($this->teacherUserA)->get("{$urlA}/attendance/recap")->assertOk();
        $this->actingAs($this->teacherUserA)->post("{$urlA}/attendance/recap/teacher", [
            'teacher_profile_id' => $this->teacherProfileA->id,
            'date' => '2026-12-01',
            'status' => 'hadir',
        ])->assertForbidden();

        // Isolasi tenant: tidak boleh akses classroom atau teacher dari sekolah B
        $this->actingAs($this->adminA)->get("{$urlA}/attendance/recap?classroom_id={$this->classroomB->id}")
            ->assertSessionHasErrors('classroom_id');

        $this->actingAs($this->adminA)->post("{$urlA}/attendance/recap/teacher", [
            'teacher_profile_id' => $this->teacherProfileB->id,
            'date' => '2026-12-01',
            'status' => 'hadir',
        ])->assertSessionHasErrors('teacher_profile_id');
    }

    public function test_student_monthly_recap_builds_1_to_31_matrix_with_totals_csv_and_pdf(): void
    {
        tenancy()->initialize($this->schoolA);
        Attendance::create([
            'user_id' => $this->studentUserA->id,
            'classroom_id' => $this->classroomA->id,
            'date' => '2026-12-01',
            'status' => 'hadir',
            'method' => 'rfid',
        ]);
        Attendance::create([
            'user_id' => $this->studentUserA->id,
            'classroom_id' => $this->classroomA->id,
            'date' => '2026-12-02',
            'status' => 'terlambat',
            'method' => 'rfid',
        ]);
        Attendance::create([
            'user_id' => $this->studentUserA->id,
            'classroom_id' => $this->classroomA->id,
            'date' => '2026-12-03',
            'status' => 'izin',
            'method' => 'manual',
        ]);
        Attendance::create([
            'user_id' => $this->studentUserA->id,
            'classroom_id' => $this->classroomA->id,
            'date' => '2026-12-04',
            'status' => 'sakit',
            'method' => 'manual',
        ]);
        // Simulasikan fallback LessonAttendance ganda di hari sama (alpa menang atas hadir)
        LessonAttendance::create([
            'classroom_id' => $this->classroomA->id,
            'student_user_id' => $this->studentUserA->id,
            'recorded_by_user_id' => $this->teacherUserA->id,
            'date' => '2026-12-05',
            'status' => 'hadir',
        ]);
        LessonAttendance::create([
            'classroom_id' => $this->classroomA->id,
            'student_user_id' => $this->studentUserA->id,
            'recorded_by_user_id' => $this->teacherUserA->id,
            'date' => '2026-12-05',
            'status' => 'alpa',
        ]);
        tenancy()->end();

        $urlA = 'http://recap-a.localhost';

        $this->actingAs($this->adminA)
            ->get("{$urlA}/attendance/recap?type=students&month=2026-12&classroom_id={$this->classroomA->id}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Attendance/Recap')
                ->where('matrix.days_in_month', 31)
                ->where('matrix.rows.0.name', 'Siti Pelajar')
                ->where('matrix.rows.0.days.1', 'H')
                ->where('matrix.rows.0.days.2', 'T')
                ->where('matrix.rows.0.days.3', 'I')
                ->where('matrix.rows.0.days.4', 'S')
                ->where('matrix.rows.0.days.5', 'A')
                ->where('matrix.rows.0.counts.H', 1)
                ->where('matrix.rows.0.counts.T', 1)
                ->where('matrix.rows.0.counts.I', 1)
                ->where('matrix.rows.0.counts.S', 1)
                ->where('matrix.rows.0.counts.A', 1)
                ->where('matrix.rows.0.counts.rate', 40));

        $csvResponse = $this->actingAs($this->adminA)
            ->get("{$urlA}/attendance/recap/export-csv?type=students&month=2026-12&classroom_id={$this->classroomA->id}")
            ->assertOk();

        $csvContent = $csvResponse->streamedContent();
        $this->assertStringContainsString('Siti Pelajar', $csvContent);
        $this->assertStringContainsString(',31,H,T,I,S,A,', $csvContent);

        $pdfResponse = $this->actingAs($this->adminA)
            ->get("{$urlA}/attendance/recap/export-pdf?type=students&month=2026-12&classroom_id={$this->classroomA->id}")
            ->assertOk();

        $this->assertStringContainsString('application/pdf', (string) $pdfResponse->headers->get('content-type'));
        $this->assertStringContainsString('attachment;', (string) $pdfResponse->headers->get('content-disposition'));
        $this->assertStringStartsWith('%PDF-', (string) $pdfResponse->getContent());
    }

    public function test_teacher_monthly_recap_manual_input_and_pdf_export(): void
    {
        $urlA = 'http://recap-a.localhost';

        $this->actingAs($this->adminA)->post("{$urlA}/attendance/recap/teacher", [
            'teacher_profile_id' => $this->teacherProfileA->id,
            'date' => '2026-12-10',
            'status' => 'hadir',
        ])->assertRedirect();

        $this->actingAs($this->adminA)->post("{$urlA}/attendance/recap/teacher", [
            'teacher_profile_id' => $this->teacherProfileA->id,
            'date' => '2026-12-11',
            'status' => 'alpa',
            'notes' => 'Tidak hadir tanpa keterangan',
        ])->assertRedirect();

        $this->actingAs($this->adminA)
            ->get("{$urlA}/attendance/recap?type=teachers&month=2026-12")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Attendance/Recap')
                ->where('matrix.type', 'teachers')
                ->where('matrix.rows.0.name', 'Budi Pengajar, S.Pd')
                ->where('matrix.rows.0.days.10', 'H')
                ->where('matrix.rows.0.days.11', 'A')
                ->where('matrix.rows.0.counts.H', 1)
                ->where('matrix.rows.0.counts.A', 1));

        $pdfResponse = $this->actingAs($this->adminA)
            ->get("{$urlA}/attendance/recap/export-pdf?type=teachers&month=2026-12")
            ->assertOk();

        $this->assertStringContainsString('application/pdf', (string) $pdfResponse->headers->get('content-type'));
        $this->assertStringContainsString('attachment;', (string) $pdfResponse->headers->get('content-disposition'));
        $this->assertStringStartsWith('%PDF-', (string) $pdfResponse->getContent());
    }

    public function test_central_domain_user_can_export_pdf_for_adopted_classroom(): void
    {
        $centralDomain = (string) config('tenancy.central_domains.0', 'localhost');
        $superAdmin = User::create([
            'name' => 'Super Admin Central',
            'email' => 'super.recap@platform.test',
            'password' => bcrypt('password'),
            'is_active' => true,
            'email_verified_at' => now(),
        ]);
        $superAdmin->assignRole('admin');

        $pdfResponse = $this->actingAs($superAdmin)
            ->get("http://{$centralDomain}/attendance/recap/export-pdf?type=students&month=2026-12&classroom_id={$this->classroomA->id}")
            ->assertOk();

        $this->assertStringContainsString('application/pdf', (string) $pdfResponse->headers->get('content-type'));
        $this->assertStringStartsWith('%PDF-', (string) $pdfResponse->getContent());
    }
}
