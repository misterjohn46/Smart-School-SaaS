<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\Tenant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Role;
use Stancl\Tenancy\Database\Models\Domain;
use Tests\TestCase;

class CentralMaintenanceTest extends TestCase
{
    use RefreshDatabase;

    private User $superAdmin;

    private User $schoolAdmin;

    protected function setUp(): void
    {
        parent::setUp();

        foreach (['super_admin', 'admin', 'guru', 'siswa'] as $role) {
            Role::findOrCreate($role);
        }

        $this->superAdmin = User::create([
            'name' => 'Super Admin',
            'email' => 'super@platform.id',
            'password' => bcrypt('password'),
            'is_active' => true,
            'email_verified_at' => now(),
        ]);
        $this->superAdmin->assignRole('super_admin');

        $this->schoolAdmin = User::create([
            'name' => 'Admin Sekolah',
            'email' => 'admin@school.id',
            'password' => bcrypt('password'),
            'is_active' => true,
            'email_verified_at' => now(),
        ]);
        $this->schoolAdmin->assignRole('admin');
    }

    public function test_super_admin_can_manage_backups_installer_and_verify_domain(): void
    {
        Storage::fake('secure');

        // Create backup
        $this->actingAs($this->superAdmin)
            ->post(route('central.maintenance.backups.store'))
            ->assertRedirect()
            ->assertSessionHas('status');

        $files = Storage::disk('secure')->files('backups');
        $this->assertNotEmpty($files);
        $filename = basename($files[0]);

        // Index renders backups and installer checks
        $this->actingAs($this->superAdmin)
            ->get(route('central.maintenance.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Central/Maintenance/Index')
                ->has('backups', 1)
                ->has('installerChecks.items'));

        // Download backup
        $this->actingAs($this->superAdmin)
            ->get(route('central.maintenance.backups.download', $filename))
            ->assertOk();

        // Reject invalid filename
        $this->actingAs($this->superAdmin)
            ->get('/central/maintenance/backups/bad..name.sql')
            ->assertStatus(400);

        // Delete backup
        $this->actingAs($this->superAdmin)
            ->delete(route('central.maintenance.backups.destroy', $filename))
            ->assertRedirect();
        $this->assertEmpty(Storage::disk('secure')->files('backups'));

        // Installer action
        $this->actingAs($this->superAdmin)
            ->post(route('central.maintenance.installer.action'), ['action' => 'optimize_clear'])
            ->assertRedirect()
            ->assertSessionHas('status');

        // Domain validation rejects malformed input
        $this->actingAs($this->superAdmin)
            ->postJson(route('central.maintenance.domains.verify'), ['domain' => 'invalid;ls'])
            ->assertStatus(422);
    }

    public function test_non_super_admin_cannot_access_maintenance_routes(): void
    {
        $this->actingAs($this->schoolAdmin)
            ->get(route('central.maintenance.index'))
            ->assertForbidden();

        $this->actingAs($this->schoolAdmin)
            ->post(route('central.maintenance.backups.store'))
            ->assertForbidden();

        $this->actingAs($this->schoolAdmin)
            ->postJson(route('central.maintenance.domains.verify'), ['domain' => 'example.com'])
            ->assertForbidden();

        $this->actingAs($this->schoolAdmin)
            ->postJson(route('central.maintenance.domains.provision-ssl'), ['domain' => 'example.com'])
            ->assertForbidden();
    }

    public function test_auto_ssl_provision_validates_domain_and_respects_enabled_flag(): void
    {
        $tenant = Tenant::create([
            'id' => 'ssl-test-tenant',
            'school_name' => 'SMA Uji SSL',
        ]);
        Domain::create([
            'domain' => 'portal.uji-ssl.sch.id',
            'tenant_id' => $tenant->id,
        ]);

        // Reject invalid domain
        $this->actingAs($this->superAdmin)
            ->postJson(route('central.maintenance.domains.provision-ssl'), ['domain' => 'bad;rm -rf /'])
            ->assertStatus(422);

        // Reject unregistered domain
        $this->actingAs($this->superAdmin)
            ->postJson(route('central.maintenance.domains.provision-ssl'), ['domain' => 'not-registered.sch.id'])
            ->assertStatus(422);

        // Disabled mode returns 409 with certbot & sudoers guidance
        config(['ssl.enabled' => false]);
        $this->actingAs($this->superAdmin)
            ->postJson(route('central.maintenance.domains.provision-ssl'), ['domain' => 'portal.uji-ssl.sch.id'])
            ->assertStatus(409)
            ->assertJsonPath('provisioned', false)
            ->assertJsonStructure(['message', 'certbot_command', 'sudoers_hint']);

        // Artisan dry-run succeeds for registered domain
        $exitCode = Artisan::call('ssl:provision', [
            'domain' => 'portal.uji-ssl.sch.id',
            '--dry-run' => true,
        ]);
        $this->assertSame(0, $exitCode);
        $this->assertStringContainsString('[DRY-RUN]', Artisan::output());
    }
}
