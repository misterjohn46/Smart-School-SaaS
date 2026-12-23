<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\DutySchedule;
use App\Models\SubstituteAssignment;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class DutyScheduleTest extends TestCase
{
    use RefreshDatabase;

    private Tenant $tenantA;

    private Tenant $tenantB;

    private User $adminA;

    private User $adminB;

    private User $teacherA1;

    private User $teacherA2;

    private User $studentA;

    protected function setUp(): void
    {
        parent::setUp();

        foreach (['admin', 'kepala_sekolah', 'operator', 'guru', 'siswa'] as $role) {
            Role::findOrCreate($role);
        }

        $this->tenantA = Tenant::create(['id' => 'duty-tenant-a', 'school_name' => 'SMA Duty A']);
        $this->tenantB = Tenant::create(['id' => 'duty-tenant-b', 'school_name' => 'SMA Duty B']);

        $this->adminA = User::forceCreate([
            'tenant_id' => $this->tenantA->id,
            'name' => 'Admin A',
            'email' => 'admin@dutya.test',
            'password' => bcrypt('password'),
            'is_active' => true,
            'email_verified_at' => now(),
        ]);
        $this->adminA->assignRole('admin');

        $this->teacherA1 = User::forceCreate([
            'tenant_id' => $this->tenantA->id,
            'name' => 'Guru Satu',
            'email' => 'g1@dutya.test',
            'password' => bcrypt('password'),
            'is_active' => true,
            'email_verified_at' => now(),
        ]);
        $this->teacherA1->assignRole('guru');

        $this->teacherA2 = User::forceCreate([
            'tenant_id' => $this->tenantA->id,
            'name' => 'Guru Dua',
            'email' => 'g2@dutya.test',
            'password' => bcrypt('password'),
            'is_active' => true,
            'email_verified_at' => now(),
        ]);
        $this->teacherA2->assignRole('guru');

        $this->adminB = User::forceCreate([
            'tenant_id' => $this->tenantB->id,
            'name' => 'Admin B',
            'email' => 'admin@dutyb.test',
            'password' => bcrypt('password'),
            'is_active' => true,
            'email_verified_at' => now(),
        ]);
        $this->adminB->assignRole('admin');

        $this->studentA = User::forceCreate([
            'tenant_id' => $this->tenantA->id,
            'name' => 'Siswa A',
            'email' => 'siswa@dutya.test',
            'password' => bcrypt('password'),
            'is_active' => true,
            'email_verified_at' => now(),
        ]);
        $this->studentA->assignRole('siswa');
    }

    public function test_admin_can_manage_duty_schedules_substitutes_and_pdf(): void
    {
        $this->actingAs($this->adminA)
            ->post(route('academic.duty.store'), [
                'teacher_user_id' => $this->teacherA1->id,
                'day_of_week' => 'senin',
                'shift_label' => 'Pagi',
                'location' => 'Gerbang Utama',
            ])
            ->assertRedirect();

        $duty = DutySchedule::withoutGlobalScopes()->firstOrFail();

        $this->actingAs($this->adminA)
            ->get(route('academic.duty.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Academic/Duty/Index')
                ->has('duties', 1));

        // Same absent & substitute teacher must fail validation
        $this->actingAs($this->adminA)
            ->post(route('academic.duty.substitutes.store'), [
                'date' => '2026-12-23',
                'absent_teacher_user_id' => $this->teacherA1->id,
                'substitute_teacher_user_id' => $this->teacherA1->id,
            ])
            ->assertSessionHasErrors('substitute_teacher_user_id');

        // Assign substitute teacher
        $this->actingAs($this->adminA)
            ->post(route('academic.duty.substitutes.store'), [
                'date' => '2026-12-23',
                'absent_teacher_user_id' => $this->teacherA1->id,
                'substitute_teacher_user_id' => $this->teacherA2->id,
                'time_slot' => '07:30 - 09:00',
                'reason' => 'Izin dinas',
                'notify_wa' => false,
            ])
            ->assertRedirect();

        $sub = SubstituteAssignment::withoutGlobalScopes()->firstOrFail();
        $this->assertSame('assigned', $sub->status);

        // Teacher confirms assignment
        $this->actingAs($this->teacherA2)
            ->post(route('academic.duty.substitutes.status', $sub->id), ['status' => 'confirmed'])
            ->assertRedirect();
        $this->assertSame('confirmed', $sub->fresh()->status);

        // PDF export
        $this->actingAs($this->adminA)
            ->get(route('academic.duty.export-pdf'))
            ->assertOk()
            ->assertHeader('content-type', 'application/pdf');

        // Tenant B isolation
        $this->actingAs($this->adminB)
            ->delete(route('academic.duty.destroy', $duty->id))
            ->assertNotFound();

        $this->actingAs($this->adminB)
            ->delete(route('academic.duty.substitutes.destroy', $sub->id))
            ->assertNotFound();
    }

    public function test_student_cannot_access_duty_and_teacher_cannot_create_duty(): void
    {
        $this->actingAs($this->studentA)
            ->get(route('academic.duty.index'))
            ->assertForbidden();

        $this->actingAs($this->teacherA1)
            ->post(route('academic.duty.store'), [])
            ->assertForbidden();
    }
}
