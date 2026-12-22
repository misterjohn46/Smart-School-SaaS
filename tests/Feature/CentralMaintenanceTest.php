<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Role;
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
    }
}
