<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Jobs\ImportStudents;
use App\Models\AcademicYear;
use App\Models\Classroom;
use App\Models\Department;
use App\Models\GradeLevel;
use App\Models\Plan;
use App\Models\PpdbBatch;
use App\Models\PpdbRegistration;
use App\Models\StudentImport;
use App\Models\StudentProfile;
use App\Models\Subscription;
use App\Models\TeacherProfile;
use App\Models\Tenant;
use App\Models\User;
use App\Services\SpreadsheetService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class SaasQuotaAndSubscriptionTest extends TestCase
{
    use RefreshDatabase;

    private Tenant $school;

    private User $schoolAdmin;

    private User $superAdmin;

    private Plan $miniPlan;

    private Plan $proPlan;

    private Classroom $classroom;

    private PpdbBatch $ppdbBatch;

    protected function setUp(): void
    {
        parent::setUp();

        foreach (['super_admin', 'admin', 'guru', 'siswa', 'orang_tua'] as $role) {
            Role::findOrCreate($role);
        }

        $this->miniPlan = Plan::create([
            'name' => 'Paket Uji Mini',
            'slug' => 'uji-mini',
            'description' => 'Kuota uji kecil',
            'price_monthly' => 100000,
            'price_yearly' => 1000000,
            'max_students' => 2,
            'max_teachers' => 1,
            'max_storage_mb' => 1024,
            'features' => ['SIAKAD'],
            'is_active' => true,
            'is_popular' => false,
        ]);

        $this->proPlan = Plan::create([
            'name' => 'Paket Uji Pro',
            'slug' => 'uji-pro',
            'description' => 'Kuota uji besar',
            'price_monthly' => 500000,
            'price_yearly' => 5000000,
            'max_students' => 100,
            'max_teachers' => 25,
            'max_storage_mb' => 10240,
            'features' => ['SIAKAD', 'CBT'],
            'is_active' => true,
            'is_popular' => true,
        ]);

        $this->superAdmin = User::create([
            'name' => 'Super Admin SaaS',
            'email' => 'superadmin@platform.test',
            'password' => bcrypt('password'),
            'is_active' => true,
            'email_verified_at' => now(),
        ]);
        $this->superAdmin->assignRole('super_admin');

        $this->school = Tenant::create([
            'id' => 'school-quota-'.Str::lower(Str::random(6)),
            'school_name' => 'SMK Kuota Test',
            'npsn' => '99887766',
            'admin_name' => 'Admin Kuota',
            'admin_email' => 'admin.kuota@sekolah.test',
            'plan_id' => $this->miniPlan->id,
            'trial_ends_at' => now()->addDays(14),
        ]);
        $this->school->domains()->create(['domain' => 'kuota.localhost']);

        Subscription::create([
            'tenant_id' => $this->school->getTenantKey(),
            'plan_id' => $this->miniPlan->id,
            'status' => 'trial',
            'billing_cycle' => 'monthly',
            'trial_ends_at' => now()->addDays(14),
            'starts_at' => now(),
            'ends_at' => now()->addDays(14),
        ]);

        tenancy()->initialize($this->school);

        $this->schoolAdmin = User::withoutTenancy()
            ->where('tenant_id', $this->school->getTenantKey())
            ->where('email', 'admin.kuota@sekolah.test')
            ->firstOrFail();

        $year = AcademicYear::create([
            'name' => '2026/2027',
            'semester' => 'ganjil',
            'is_active' => true,
        ]);
        $dept = Department::create(['name' => 'RPL', 'code' => 'RPL']);
        $level = GradeLevel::create(['name' => 'Kelas X', 'level_numeric' => 10]);
        $this->classroom = Classroom::create([
            'academic_year_id' => $year->id,
            'grade_level_id' => $level->id,
            'department_id' => $dept->id,
            'name' => 'X - RPL 1',
            'capacity' => 36,
        ]);
        $this->ppdbBatch = PpdbBatch::create([
            'academic_year_id' => $year->id,
            'name' => 'Gelombang 1',
            'start_date' => now()->subDays(5)->toDateString(),
            'end_date' => now()->addDays(30)->toDateString(),
            'quota' => 50,
            'is_active' => true,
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

    public function test_expired_subscription_blocks_tenant_portal_until_central_admin_reactivates(): void
    {
        $tenantUrl = 'http://kuota.localhost';

        // Aktif saat trial masih berlaku
        $this->actingAs($this->schoolAdmin)
            ->get("{$tenantUrl}/dashboard")
            ->assertOk();

        // Kedaluwarsakan masa trial
        $subscription = Subscription::where('tenant_id', $this->school->getTenantKey())->firstOrFail();
        $subscription->update([
            'status' => 'expired',
            'trial_ends_at' => now()->subDay(),
            'ends_at' => now()->subDay(),
        ]);
        $this->school->update(['trial_ends_at' => now()->subDay()]);

        // Web / Inertia diarahkan ke halaman info langganan berakhir
        $this->actingAs($this->schoolAdmin)
            ->get("{$tenantUrl}/dashboard")
            ->assertRedirect("{$tenantUrl}/langganan-berakhir");

        // JSON request mendapat 403 terstruktur
        $this->actingAs($this->schoolAdmin)
            ->getJson("{$tenantUrl}/academic/students")
            ->assertStatus(403)
            ->assertJsonPath('subscription_state', 'expired');

        // Halaman /langganan-berakhir dapat dirender
        $this->actingAs($this->schoolAdmin)
            ->get("{$tenantUrl}/langganan-berakhir")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Subscription/Expired')
                ->where('tenantSubscription.active', false)
                ->where('subscription.state', 'expired'));

        // Super Admin tetap bebas dan bisa mengaktifkan kembali sekolah dari central
        $centralDomain = (string) config('tenancy.central_domains.0', 'localhost');
        $this->actingAs($this->superAdmin)
            ->put("http://{$centralDomain}/central/tenants/{$this->school->getTenantKey()}", [
                'school_name' => $this->school->school_name,
                'admin_name' => $this->school->admin_name,
                'admin_phone' => '081234567890',
                'plan_id' => $this->proPlan->id,
                'subscription_status' => 'active',
                'ends_at' => now()->addMonth()->toDateString(),
            ])
            ->assertRedirect("http://{$centralDomain}/central/tenants");

        // Setelah diaktifkan ulang, admin sekolah langsung bisa masuk dashboard
        $this->actingAs($this->schoolAdmin)
            ->get("{$tenantUrl}/dashboard")
            ->assertOk();

        // /langganan-berakhir mengarahkan balik ke dashboard bila sudah aktif
        $this->actingAs($this->schoolAdmin)
            ->get("{$tenantUrl}/langganan-berakhir")
            ->assertRedirect("{$tenantUrl}/dashboard");
    }

    public function test_non_super_admin_cannot_manage_central_tenant_subscription(): void
    {
        $centralDomain = (string) config('tenancy.central_domains.0', 'localhost');

        $this->actingAs($this->schoolAdmin)
            ->put("http://{$centralDomain}/central/tenants/{$this->school->getTenantKey()}", [
                'school_name' => 'Hack Name',
                'admin_name' => 'Hacker',
                'plan_id' => $this->proPlan->id,
                'subscription_status' => 'active',
            ])
            ->assertForbidden();
    }

    public function test_student_quota_enforced_across_manual_create_graduation_ppdb_and_import(): void
    {
        $tenantUrl = 'http://kuota.localhost';

        // Tambah siswa ke-1 (sukses, limit = 2)
        $this->actingAs($this->schoolAdmin)
            ->post("{$tenantUrl}/academic/students", [
                'full_name' => 'Siswa Satu',
                'email' => 'siswa1@sekolah.test',
                'nisn' => '1000000001',
                'classroom_id' => $this->classroom->id,
                'gender' => 'L',
            ])
            ->assertSessionHasNoErrors();

        // Tambah siswa ke-2 (sukses, limit = 2)
        $this->actingAs($this->schoolAdmin)
            ->post("{$tenantUrl}/academic/students", [
                'full_name' => 'Siswa Dua',
                'email' => 'siswa2@sekolah.test',
                'nisn' => '1000000002',
                'classroom_id' => $this->classroom->id,
                'gender' => 'P',
            ])
            ->assertSessionHasNoErrors();

        // Tambah siswa ke-3 ditolak karena kuota penuh (2/2)
        $this->actingAs($this->schoolAdmin)
            ->post("{$tenantUrl}/academic/students", [
                'full_name' => 'Siswa Tiga',
                'email' => 'siswa3@sekolah.test',
                'nisn' => '1000000003',
                'classroom_id' => $this->classroom->id,
                'gender' => 'L',
            ])
            ->assertSessionHasErrors('quota');

        $this->assertSame(2, StudentProfile::withoutTenancy()->where('tenant_id', $this->school->getTenantKey())->count());

        // PPDB enroll saat kuota penuh juga ditolak
        tenancy()->initialize($this->school);
        $ppdbReg = PpdbRegistration::create([
            'ppdb_batch_id' => $this->ppdbBatch->id,
            'registration_number' => 'PPDB-2026-001',
            'full_name' => 'Calon Siswa PPDB',
            'nisn' => '1000000099',
            'email' => 'ppdb1@sekolah.test',
            'gender' => 'P',
            'status' => 'accepted',
        ]);
        tenancy()->end();

        $this->actingAs($this->schoolAdmin)
            ->post("{$tenantUrl}/academic/ppdb/registrations/{$ppdbReg->id}/enroll", [
                'classroom_id' => $this->classroom->id,
            ])
            ->assertSessionHasErrors('classroom_id');

        // Luluskan siswa pertama agar slot aktif terbuka 1
        $studentOne = StudentProfile::withoutTenancy()->where('nisn', '1000000001')->firstOrFail();
        $this->actingAs($this->schoolAdmin)
            ->post("{$tenantUrl}/academic/students/batch-promote", [
                'action' => 'graduate',
                'student_ids' => [$studentOne->id],
                'clear_classroom_on_graduate' => false,
            ])
            ->assertSessionHasNoErrors();

        // Sekarang impor CSV 2 siswa: hanya baris 1 yang masuk, baris 2 dilewati karena kuota penuh kembali
        Storage::fake('secure');
        $csvContent = "full_name,email,nisn,classroom_name,gender\n"
            ."Siswa Import 1,import1@sekolah.test,1000000004,X - RPL 1,L\n"
            ."Siswa Import 2,import2@sekolah.test,1000000005,X - RPL 1,P\n";
        $path = 'student-imports/quota-test.csv';
        Storage::disk('secure')->put($path, $csvContent);

        tenancy()->initialize($this->school);
        $import = StudentImport::create([
            'tenant_id' => $this->school->getTenantKey(),
            'user_id' => $this->schoolAdmin->id,
            'path' => $path,
        ]);
        (new ImportStudents($import->id, (string) $this->school->getTenantKey()))
            ->handle(app(SpreadsheetService::class));
        $import->refresh();
        tenancy()->end();

        $this->assertSame(1, $import->imported);
        $this->assertSame(1, $import->skipped);
        $this->assertStringContainsString('kuota siswa aktif', (string) ($import->errors[0] ?? ''));
    }

    public function test_teacher_quota_enforced_on_create_and_import(): void
    {
        $tenantUrl = 'http://kuota.localhost';

        // Guru ke-1 berhasil (limit = 1)
        $this->actingAs($this->schoolAdmin)
            ->post("{$tenantUrl}/academic/teachers", [
                'full_name' => 'Guru Pertama',
                'email' => 'guru1@sekolah.test',
                'gender' => 'L',
            ])
            ->assertSessionHasNoErrors();

        // Guru ke-2 ditolak karena kuota penuh (1/1)
        $this->actingAs($this->schoolAdmin)
            ->post("{$tenantUrl}/academic/teachers", [
                'full_name' => 'Guru Kedua',
                'email' => 'guru2@sekolah.test',
                'gender' => 'P',
            ])
            ->assertSessionHasErrors('quota');

        // Import guru saat penuh juga ditolak
        $file = UploadedFile::fake()->createWithContent(
            'guru.csv',
            "full_name,email,gender\nGuru Import,guru.import@sekolah.test,P\n"
        );
        $this->actingAs($this->schoolAdmin)
            ->post("{$tenantUrl}/academic/teachers/import", ['file' => $file])
            ->assertSessionHasErrors('quota');

        $this->assertSame(1, TeacherProfile::withoutTenancy()->where('tenant_id', $this->school->getTenantKey())->count());
    }
}
