<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\Foundation;
use App\Models\StudentProfile;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class FoundationDashboardTest extends TestCase
{
    use RefreshDatabase;

    private User $superAdmin;

    private User $schoolAdmin;

    private Tenant $tenantA;

    private Tenant $tenantB;

    protected function setUp(): void
    {
        parent::setUp();

        foreach (['super_admin', 'admin', 'guru', 'siswa'] as $role) {
            Role::findOrCreate($role);
        }

        $this->superAdmin = User::forceCreate([
            'name' => 'Super Admin',
            'email' => 'super@yayasan.test',
            'password' => bcrypt('password'),
            'is_active' => true,
            'email_verified_at' => now(),
        ]);
        $this->superAdmin->assignRole('super_admin');

        $this->schoolAdmin = User::forceCreate([
            'name' => 'Admin Sekolah',
            'email' => 'admin@yayasan.test',
            'password' => bcrypt('password'),
            'is_active' => true,
            'email_verified_at' => now(),
        ]);
        $this->schoolAdmin->assignRole('admin');

        $this->tenantA = Tenant::create(['id' => 'fdn-tenant-a', 'school_name' => 'SMP Harapan']);
        $this->tenantB = Tenant::create(['id' => 'fdn-tenant-b', 'school_name' => 'SMK Harapan']);

        $studentUserA = User::forceCreate([
            'tenant_id' => $this->tenantA->id,
            'name' => 'Siswa A',
            'email' => 's1@fdna.test',
            'password' => bcrypt('password'),
            'is_active' => true,
        ]);
        StudentProfile::forceCreate([
            'tenant_id' => $this->tenantA->id,
            'user_id' => $studentUserA->id,
            'full_name' => 'Siswa A',
            'nisn' => '0011223344',
            'academic_status' => 'active',
        ]);

        $studentUserB = User::forceCreate([
            'tenant_id' => $this->tenantB->id,
            'name' => 'Siswa B',
            'email' => 's1@fdnb.test',
            'password' => bcrypt('password'),
            'is_active' => true,
        ]);
        StudentProfile::forceCreate([
            'tenant_id' => $this->tenantB->id,
            'user_id' => $studentUserB->id,
            'full_name' => 'Siswa B',
            'nisn' => '0011223355',
            'academic_status' => 'active',
        ]);
    }

    public function test_super_admin_can_create_foundation_aggregate_kpis_and_export_pdf(): void
    {
        $this->actingAs($this->superAdmin)
            ->post(route('central.foundations.store'), [
                'name' => 'Yayasan Harapan Bangsa',
                'code' => 'YHB-01',
                'head_name' => 'Dr. Hendra',
                'tenant_ids' => [$this->tenantA->id, $this->tenantB->id],
            ])
            ->assertRedirect();

        $foundation = Foundation::firstOrFail();
        $this->assertSame(2, $foundation->tenants()->count());

        $this->actingAs($this->superAdmin)
            ->get(route('central.foundations.index', ['foundation_id' => $foundation->id]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Central/Foundations/Index')
                ->where('summary.schools', 2)
                ->where('summary.students', 2)
                ->has('unitReports', 2));

        // Sync down to 1 school
        $this->actingAs($this->superAdmin)
            ->put(route('central.foundations.tenants.sync', $foundation->id), [
                'tenant_ids' => [$this->tenantA->id],
            ])
            ->assertRedirect();
        $this->assertSame(1, $foundation->fresh()->tenants()->count());

        // Export PDF report
        $this->actingAs($this->superAdmin)
            ->get(route('central.foundations.export-pdf', $foundation->id))
            ->assertOk()
            ->assertHeader('content-type', 'application/pdf');

        // Deleting foundation keeps tenants intact
        $this->actingAs($this->superAdmin)
            ->delete(route('central.foundations.destroy', $foundation->id))
            ->assertRedirect();
        $this->assertDatabaseHas('tenants', ['id' => $this->tenantA->id]);
    }

    public function test_non_super_admin_cannot_access_foundation_dashboard(): void
    {
        $this->actingAs($this->schoolAdmin)
            ->get(route('central.foundations.index'))
            ->assertForbidden();

        $this->actingAs($this->schoolAdmin)
            ->post(route('central.foundations.store'), ['name' => 'Ilegal'])
            ->assertForbidden();
    }
}
