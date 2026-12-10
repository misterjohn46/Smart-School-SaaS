<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Enums\RoleName;
use App\Models\StudentProfile;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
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
}
