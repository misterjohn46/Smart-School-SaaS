<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Enums\RoleName;
use App\Http\Controllers\FinanceController;
use App\Models\AcademicYear;
use App\Models\CbtBank;
use App\Models\CbtExam;
use App\Models\Classroom;
use App\Models\Department;
use App\Models\FeeCategory;
use App\Models\GradeLevel;
use App\Models\LessonSchedule;
use App\Models\Payment;
use App\Models\SchoolWebsite;
use App\Models\StudentBill;
use App\Models\StudentProfile;
use App\Models\Subject;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class TeacherMobileAndPwaTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        Role::firstOrCreate(['name' => RoleName::Admin->value]);
        Role::firstOrCreate(['name' => RoleName::Teacher->value]);
        Role::firstOrCreate(['name' => RoleName::Parent->value]);
        Role::firstOrCreate(['name' => RoleName::Student->value]);
    }

    public function test_pwa_manifest_service_worker_and_icons_are_available(): void
    {
        $manifestPath = public_path('manifest.webmanifest');
        $serviceWorkerPath = public_path('sw.js');

        $this->assertFileExists($manifestPath);
        $this->assertFileExists($serviceWorkerPath);

        $decoded = json_decode((string) file_get_contents($manifestPath), true);
        $this->assertIsArray($decoded);
        $this->assertSame('standalone', $decoded['display'] ?? null);
        $this->assertSame('/dashboard', $decoded['start_url'] ?? null);
        $this->assertNotEmpty($decoded['icons'] ?? []);

        foreach ($decoded['icons'] as $icon) {
            $src = ltrim((string) ($icon['src'] ?? ''), '/');
            $this->assertNotSame('', $src);
            $this->assertFileExists(public_path($src));
        }

        $this->assertFileExists(public_path('icons/apple-touch-icon.png'));
    }

    public function test_app_shell_exposes_pwa_metadata_and_teacher_flags(): void
    {
        $teacher = User::factory()->create();
        $teacher->assignRole(RoleName::Teacher->value);

        $dashboardResponse = $this->actingAs($teacher)->get(route('dashboard'));
        $dashboardResponse->assertOk();
        $dashboardResponse->assertSee('<link rel="manifest" href="/manifest.webmanifest">', false);
        $dashboardResponse->assertSee('viewport-fit=cover', false);
        $dashboardResponse->assertInertia(fn (Assert $page) => $page
            ->component('Dashboard')
            ->where('auth.user.isTeacher', true)
            ->where('auth.user.isAdmin', false)
        );

        $scheduleResponse = $this->actingAs($teacher)->get(route('academic.schedules'));
        $scheduleResponse->assertOk();
        $scheduleResponse->assertInertia(fn (Assert $page) => $page
            ->component('Academic/Schedules')
            ->where('auth.user.isTeacher', true)
        );
    }

    public function test_dual_role_school_admin_keeps_admin_navigation_flag(): void
    {
        $adminWithTeacherRole = User::factory()->create();
        $adminWithTeacherRole->assignRole([
            RoleName::Admin->value,
            RoleName::Teacher->value,
        ]);

        $response = $this->actingAs($adminWithTeacherRole)->get(route('academic.schedules'));
        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Academic/Schedules')
            ->where('auth.user.isAdmin', true)
            ->where('auth.user.isTeacher', false)
        );
    }

    public function test_parent_portal_provides_consistent_bill_fields_and_handles_empty_children(): void
    {
        $parent = User::factory()->create();
        $parent->assignRole(RoleName::Parent->value);

        $emptyResponse = $this->actingAs($parent)->get(route('portal.parent'));
        $emptyResponse->assertOk();
        $emptyResponse->assertInertia(fn (Assert $page) => $page
            ->component('Portal/ParentDashboard')
            ->has('children', 0)
            ->has('academicYear')
        );

        $studentUser = User::factory()->create();
        $studentUser->assignRole(RoleName::Student->value);

        StudentProfile::create([
            'user_id' => $studentUser->id,
            'parent_user_id' => $parent->id,
            'nisn' => '0099887766',
            'full_name' => 'Siswa Uji Wali',
            'gender' => 'L',
        ]);

        $response = $this->actingAs($parent)->get(route('portal.parent'));
        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Portal/ParentDashboard')
            ->has('children', 1)
            ->has('children.0.bills.total_arrears')
            ->has('children.0.bills.spp_amount')
            ->has('children.0.bills.savings_balance')
            ->has('children.0.bill_items')
        );
    }

    public function test_student_portal_loads_real_schedule_cbt_and_school_name(): void
    {
        $studentUser = User::factory()->create(['name' => 'Siswa Uji Nyata']);
        $studentUser->assignRole(RoleName::Student->value);

        // Saat belum ada data jadwal atau CBT aktif, portal tidak menampilkan data dummy palsu
        $emptyResponse = $this->actingAs($studentUser)->get(route('portal.student'));
        $emptyResponse->assertOk();
        $emptyResponse->assertInertia(fn (Assert $page) => $page
            ->component('Portal/StudentDashboard')
            ->has('schedule', 0)
            ->where('cbtExam.is_active', false)
            ->where('wallet.balance', 0)
        );

        SchoolWebsite::create([
            'school_name' => 'SMA Harapan Bangsa',
            'npsn' => '20201122',
        ]);

        $teacher = User::factory()->create(['name' => 'Guru Matematika']);
        $teacher->assignRole(RoleName::Teacher->value);

        $year = AcademicYear::create([
            'name' => '2026/2027',
            'semester' => 'ganjil',
            'is_active' => true,
        ]);

        $dept = Department::create([
            'code' => 'IPA',
            'name' => 'Ilmu Pengetahuan Alam',
        ]);

        $level = GradeLevel::create([
            'name' => 'Tingkat X',
            'level_numeric' => 10,
        ]);

        $classroom = Classroom::create([
            'name' => 'X - IPA 1',
            'academic_year_id' => $year->id,
            'department_id' => $dept->id,
            'grade_level_id' => $level->id,
            'homeroom_teacher_id' => $teacher->id,
        ]);

        StudentProfile::create([
            'user_id' => $studentUser->id,
            'classroom_id' => $classroom->id,
            'nisn' => '0055443322',
            'full_name' => 'Siswa Uji Nyata',
            'gender' => 'P',
        ]);

        $subject = Subject::create([
            'code' => 'MAT-10',
            'name' => 'Matematika Wajib',
            'kkm' => 75,
            'type' => 'umum',
            'is_active' => true,
        ]);

        LessonSchedule::create([
            'academic_year_id' => $year->id,
            'classroom_id' => $classroom->id,
            'subject_id' => $subject->id,
            'teacher_user_id' => $teacher->id,
            'day_of_week' => 'senin',
            'start_time' => '07:30',
            'end_time' => '09:00',
            'room' => 'Ruang X-IPA-1',
            'order' => 1,
            'is_active' => true,
        ]);

        $bank = CbtBank::create([
            'title' => 'Bank Soal Matematika',
            'subject_id' => $subject->id,
            'teacher_user_id' => $teacher->id,
            'passing_score' => 75.0,
            'total_questions' => 10,
        ]);

        CbtExam::create([
            'cbt_bank_id' => $bank->id,
            'classroom_id' => $classroom->id,
            'title' => 'UH 1 Aljabar',
            'token' => 'MAT999',
            'duration_minutes' => 45,
            'status' => 'ongoing',
        ]);

        $populatedResponse = $this->actingAs($studentUser)->get(route('portal.student'));
        $populatedResponse->assertOk();
        $populatedResponse->assertInertia(fn (Assert $page) => $page
            ->component('Portal/StudentDashboard')
            ->where('student.school_name', 'SMA Harapan Bangsa')
            ->where('weeklySchedule.senin.0.subject', 'Matematika Wajib')
            ->where('weeklySchedule.senin.0.teacher', 'Guru Matematika')
            ->where('cbtExam.is_active', true)
            ->where('cbtExam.title', 'UH 1 Aljabar')
            ->where('cbtExam.token', 'MAT999')
        );
    }

    public function test_parent_and_student_can_upload_transfer_proof_and_view_pending_status(): void
    {
        Storage::fake(FinanceController::PROOF_DISK);

        $parent = User::factory()->create(['name' => 'Wali Murid Uji']);
        $parent->assignRole(RoleName::Parent->value);

        $studentUser = User::factory()->create(['name' => 'Anak Uji']);
        $studentUser->assignRole(RoleName::Student->value);

        $otherStudentUser = User::factory()->create(['name' => 'Siswa Lain']);
        $otherStudentUser->assignRole(RoleName::Student->value);

        $year = AcademicYear::create([
            'name' => '2026/2027',
            'semester' => 'ganjil',
            'is_active' => true,
        ]);

        $category = FeeCategory::create([
            'name' => 'SPP Bulanan',
            'code' => 'SPP-TEST',
            'default_amount' => 300000,
        ]);

        $studentProfile = StudentProfile::create([
            'user_id' => $studentUser->id,
            'parent_user_id' => $parent->id,
            'nisn' => '0011223344',
            'full_name' => 'Anak Uji',
            'gender' => 'L',
        ]);

        $otherProfile = StudentProfile::create([
            'user_id' => $otherStudentUser->id,
            'nisn' => '0099112233',
            'full_name' => 'Siswa Lain',
            'gender' => 'P',
        ]);

        $bill = StudentBill::create([
            'student_profile_id' => $studentProfile->id,
            'fee_category_id' => $category->id,
            'academic_year_id' => $year->id,
            'bill_number' => 'INV/TEST/001',
            'title' => 'SPP Desember 2026',
            'month' => 12,
            'year' => 2026,
            'amount' => 300000,
            'paid_amount' => 0,
            'due_date' => now()->addDays(10),
            'status' => 'unpaid',
        ]);

        $otherBill = StudentBill::create([
            'student_profile_id' => $otherProfile->id,
            'fee_category_id' => $category->id,
            'academic_year_id' => $year->id,
            'bill_number' => 'INV/TEST/002',
            'title' => 'SPP Siswa Lain',
            'month' => 12,
            'year' => 2026,
            'amount' => 300000,
            'paid_amount' => 0,
            'due_date' => now()->addDays(10),
            'status' => 'unpaid',
        ]);

        // Tagihan milik siswa lain tidak boleh bisa dipakai untuk student_profile_id anak sendiri
        $this->actingAs($parent)->post(route('finance.upload-proof'), [
            'student_profile_id' => $studentProfile->id,
            'bill_id' => $otherBill->id,
            'amount' => 300000,
            'reference_number' => 'TRF-MISMATCH',
            'proof_file' => UploadedFile::fake()->image('bukti.jpg'),
        ])->assertSessionHasErrors('bill_id');

        // Upload bukti transfer valid dari akun orang tua
        $this->actingAs($parent)->post(route('finance.upload-proof'), [
            'student_profile_id' => $studentProfile->id,
            'bill_id' => $bill->id,
            'amount' => 300000,
            'reference_number' => 'TRF-BRI-556677',
            'proof_file' => UploadedFile::fake()->image('bukti-spp.jpg'),
            'notes' => 'Transfer SPP Desember',
        ])->assertRedirect();

        $payment = Payment::where('reference_number', 'TRF-BRI-556677')->firstOrFail();
        $this->assertSame('pending', $payment->status);

        // Orang tua & siswa melihat riwayat bukti transfer pending beserta URL terproteksi
        $this->actingAs($parent)->get(route('portal.parent'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Portal/ParentDashboard')
                ->where('children.0.recent_proofs.0.reference_number', 'TRF-BRI-556677')
                ->where('children.0.recent_proofs.0.status', 'pending')
                ->where('children.0.recent_proofs.0.proof_url', route('finance.proof', $payment->hash_id))
            );

        $this->actingAs($studentUser)->get(route('portal.student'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Portal/StudentDashboard')
                ->where('finances.recent_proofs.0.reference_number', 'TRF-BRI-556677')
                ->where('finances.recent_proofs.0.status', 'pending')
            );
    }

    public function test_gps_attendance_requires_configured_geofence_and_dashboards_do_not_expose_fake_metrics(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole(RoleName::Admin->value);

        $teacher = User::factory()->create();
        $teacher->assignRole(RoleName::Teacher->value);

        $studentUser = User::factory()->create(['name' => 'Siswa KTS']);
        $studentUser->assignRole(RoleName::Student->value);

        SchoolWebsite::create([
            'school_name' => 'SMK Negeri Merdeka',
            'npsn' => '20209988',
            'address' => 'Jl. Merdeka No. 1',
            'principal_name' => 'Dra. Sri Lestari, M.Pd',
        ]);

        // 1. GPS presensi saat geofence belum dikonfigurasi harus ditolak bersih tanpa koordinat default Jakarta
        $this->actingAs($teacher)->get(route('attendance.gps.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Attendance/GpsFaceAttendance')
                ->where('geofence.is_configured', false)
            );

        $this->actingAs($teacher)->post(route('attendance.gps.store'), [
            'latitude' => -6.2088,
            'longitude' => 106.8456,
        ])->assertSessionHasErrors('location');

        // 2. Dashboard Admin & Guru memakai data nyata (0/kosong saat belum ada data) dan nama sekolah dinamis
        $this->actingAs($admin)->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/SchoolDashboard')
                ->where('school.name', 'SMK Negeri Merdeka')
                ->where('school.npsn', '20209988')
                ->where('kpi.total_students', 0)
                ->where('kpi.finance.collected', 0)
                ->has('recentAttendances', 0)
                ->has('recentPayments', 0)
            );

        $this->actingAs($teacher)->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard')
                ->where('stats.total_teaching_hours', 0)
                ->where('cbtOverview.active_exams_count', 0)
                ->has('schedule', 0)
            );

        // 3. KTS Preview memakai identitas sekolah dinamis dari SchoolWebsite
        StudentProfile::create([
            'user_id' => $studentUser->id,
            'nisn' => '0011229900',
            'full_name' => 'Siswa KTS',
            'gender' => 'L',
        ]);

        $this->actingAs($studentUser)->get(route('kts.preview'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Attendance/KtsCardPreview')
                ->where('school.name', 'SMK Negeri Merdeka')
                ->where('school.npsn', '20209988')
                ->where('template.signatory_name', 'Dra. Sri Lestari, M.Pd')
            );
    }
}
