<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\FacilityAsset;
use App\Models\FacilityLoan;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class FacilityTest extends TestCase
{
    use RefreshDatabase;

    private Tenant $tenantA;

    private Tenant $tenantB;

    private User $adminA;

    private User $adminB;

    private User $studentA;

    protected function setUp(): void
    {
        parent::setUp();

        foreach (['admin', 'kepala_sekolah', 'operator', 'staff', 'guru_bk', 'siswa'] as $role) {
            Role::findOrCreate($role);
        }

        $this->tenantA = Tenant::create(['id' => 'fac-tenant-a', 'school_name' => 'SMK A']);
        $this->tenantB = Tenant::create(['id' => 'fac-tenant-b', 'school_name' => 'SMK B']);

        $this->adminA = User::forceCreate([
            'tenant_id' => $this->tenantA->id,
            'name' => 'Admin A',
            'email' => 'admin@faca.test',
            'password' => bcrypt('password'),
            'is_active' => true,
            'email_verified_at' => now(),
        ]);
        $this->adminA->assignRole('admin');

        $this->adminB = User::forceCreate([
            'tenant_id' => $this->tenantB->id,
            'name' => 'Admin B',
            'email' => 'admin@facb.test',
            'password' => bcrypt('password'),
            'is_active' => true,
            'email_verified_at' => now(),
        ]);
        $this->adminB->assignRole('admin');

        $this->studentA = User::forceCreate([
            'tenant_id' => $this->tenantA->id,
            'name' => 'Siswa A',
            'email' => 'siswa@faca.test',
            'password' => bcrypt('password'),
            'is_active' => true,
            'email_verified_at' => now(),
        ]);
        $this->studentA->assignRole('siswa');
    }

    public function test_admin_can_manage_assets_loans_conflicts_returns_and_pdf(): void
    {
        // Create asset with auto code
        $this->actingAs($this->adminA)
            ->post(route('front-office.facilities.assets.store'), [
                'name' => 'Lab Komputer 1',
                'category' => 'ruangan',
                'location' => 'Gedung B Lt. 2',
                'condition' => 'baik',
                'quantity' => 1,
                'funding_source' => 'BOS',
                'purchase_year' => 2025,
                'purchase_price' => 150000000,
                'is_bookable' => true,
            ])
            ->assertRedirect()
            ->assertSessionHas('status');

        $asset = FacilityAsset::withoutGlobalScopes()->firstOrFail();
        $this->assertStringStartsWith('AST-', $asset->asset_code);

        // Index renders Inertia component
        $this->actingAs($this->adminA)
            ->get(route('front-office.facilities.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('FrontOffice/Facilities/Index')
                ->has('assets.data', 1)
                ->where('stats.total_units', 1));

        // Create & approve first loan
        $this->actingAs($this->adminA)
            ->post(route('front-office.facilities.loans.store'), [
                'asset_id' => $asset->id,
                'quantity' => 1,
                'start_at' => '2026-12-24 08:00:00',
                'end_at' => '2026-12-24 10:00:00',
                'purpose' => 'Praktikum RPL',
            ])
            ->assertRedirect();

        $loan = FacilityLoan::withoutGlobalScopes()->firstOrFail();
        $this->actingAs($this->adminA)
            ->post(route('front-office.facilities.loans.approve', $loan->id))
            ->assertRedirect();
        $this->assertSame('approved', $loan->fresh()->status);

        // Overlapping loan is rejected
        $this->actingAs($this->adminA)
            ->post(route('front-office.facilities.loans.store'), [
                'asset_id' => $asset->id,
                'quantity' => 1,
                'start_at' => '2026-12-24 09:00:00',
                'end_at' => '2026-12-24 11:00:00',
                'purpose' => 'Rapat Bentrok',
            ])
            ->assertSessionHasErrors('start_at');

        // Return with damaged condition updates asset condition
        $this->actingAs($this->adminA)
            ->post(route('front-office.facilities.loans.return', $loan->id), [
                'return_condition' => 'rusak_ringan',
                'return_notes' => '1 proyektor redup',
            ])
            ->assertRedirect();
        $this->assertSame('returned', $loan->fresh()->status);
        $this->assertSame('rusak_ringan', $asset->fresh()->condition);

        // Export PDF audit
        $this->actingAs($this->adminA)
            ->get(route('front-office.facilities.export-pdf'))
            ->assertOk()
            ->assertHeader('content-type', 'application/pdf');

        // Tenant B cannot delete Tenant A's asset
        $this->actingAs($this->adminB)
            ->delete(route('front-office.facilities.assets.destroy', $asset->id))
            ->assertNotFound();
    }

    public function test_unauthorized_role_cannot_access_facilities(): void
    {
        $this->actingAs($this->studentA)
            ->get(route('front-office.facilities.index'))
            ->assertForbidden();

        $this->actingAs($this->studentA)
            ->post(route('front-office.facilities.assets.store'), [])
            ->assertForbidden();
    }
}
