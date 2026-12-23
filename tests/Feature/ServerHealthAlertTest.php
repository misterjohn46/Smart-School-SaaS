<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Http;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class ServerHealthAlertTest extends TestCase
{
    use RefreshDatabase;

    private User $superAdmin;

    private User $schoolAdmin;

    protected function setUp(): void
    {
        parent::setUp();

        foreach (['super_admin', 'admin'] as $role) {
            Role::findOrCreate($role);
        }

        $this->superAdmin = User::forceCreate([
            'name' => 'Super Admin',
            'email' => 'super@monitor.test',
            'password' => bcrypt('password'),
            'is_active' => true,
            'email_verified_at' => now(),
        ]);
        $this->superAdmin->assignRole('super_admin');

        $this->schoolAdmin = User::forceCreate([
            'name' => 'Admin Sekolah',
            'email' => 'admin@monitor.test',
            'password' => bcrypt('password'),
            'is_active' => true,
            'email_verified_at' => now(),
        ]);
        $this->schoolAdmin->assignRole('admin');
    }

    public function test_super_admin_can_view_health_report_and_send_test_alert(): void
    {
        config([
            'monitoring.enabled' => true,
            'monitoring.telegram.bot_token' => '12345:secret-token',
            'monitoring.telegram.chat_id' => '99999',
            'monitoring.whatsapp.to' => '',
            'monitoring.whatsapp.api_key' => '',
        ]);

        // Index exposes healthReport and boolean channel status (never raw tokens)
        $this->actingAs($this->superAdmin)
            ->get(route('central.maintenance.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Central/Maintenance/Index')
                ->has('healthReport.checks')
                ->where('alertChannels.telegram_configured', true)
                ->where('alertChannels.whatsapp_configured', false));

        Http::fake([
            'https://api.telegram.org/*' => Http::response(['ok' => true], 200),
        ]);

        $this->actingAs($this->superAdmin)
            ->postJson(route('central.maintenance.health.test-alert'))
            ->assertOk()
            ->assertJsonPath('sent', true)
            ->assertJsonPath('results.telegram.sent', true);

        $exitCode = Artisan::call('monitor:health', ['--test' => true]);
        $this->assertSame(0, $exitCode);

        Http::assertSentCount(2);
    }

    public function test_test_alert_returns_409_when_no_channel_configured_and_forbids_non_super_admin(): void
    {
        config([
            'monitoring.telegram.bot_token' => '',
            'monitoring.telegram.chat_id' => '',
            'monitoring.whatsapp.to' => '',
            'monitoring.whatsapp.api_key' => '',
        ]);

        $this->actingAs($this->superAdmin)
            ->postJson(route('central.maintenance.health.test-alert'))
            ->assertStatus(409)
            ->assertJsonPath('sent', false);

        $this->actingAs($this->schoolAdmin)
            ->postJson(route('central.maintenance.health.test-alert'))
            ->assertForbidden();
    }
}
