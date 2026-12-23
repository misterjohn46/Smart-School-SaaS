<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\ExamProctorSchedule;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class ExamProctorTest extends TestCase
{
    use RefreshDatabase;

    private Tenant $tenantA;

    private Tenant $tenantB;

    private User $adminA;

    private User $adminB;

    private User $teacherA1;

    private User $teacherA2;

    private User $teacherA3;

    private User $studentA;

    protected function setUp(): void
    {
        parent::setUp();

        foreach (['admin', 'kepala_sekolah', 'operator', 'guru', 'siswa'] as $role) {
            Role::findOrCreate($role);
        }

        $this->tenantA = Tenant::create(['id' => 'proc-tenant-a', 'school_name' => 'SMA Proctor A']);
        $this->tenantB = Tenant::create(['id' => 'proc-tenant-b', 'school_name' => 'SMA Proctor B']);

        $this->adminA = User::forceCreate([
            'tenant_id' => $this->tenantA->id,
            'name' => 'Admin A',
            'email' => 'admin@proca.test',
            'password' => bcrypt('password'),
            'is_active' => true,
            'email_verified_at' => now(),
        ]);
        $this->adminA->assignRole('admin');

        $this->teacherA1 = User::forceCreate([
            'tenant_id' => $this->tenantA->id,
            'name' => 'Pengawas 1',
            'email' => 'p1@proca.test',
            'password' => bcrypt('password'),
            'is_active' => true,
            'email_verified_at' => now(),
        ]);
        $this->teacherA1->assignRole('guru');

        $this->teacherA2 = User::forceCreate([
            'tenant_id' => $this->tenantA->id,
            'name' => 'Pengawas 2',
            'email' => 'p2@proca.test',
            'password' => bcrypt('password'),
            'is_active' => true,
            'email_verified_at' => now(),
        ]);
        $this->teacherA2->assignRole('guru');

        $this->teacherA3 = User::forceCreate([
            'tenant_id' => $this->tenantA->id,
            'name' => 'Pengawas 3',
            'email' => 'p3@proca.test',
            'password' => bcrypt('password'),
            'is_active' => true,
            'email_verified_at' => now(),
        ]);
        $this->teacherA3->assignRole('guru');

        $this->adminB = User::forceCreate([
            'tenant_id' => $this->tenantB->id,
            'name' => 'Admin B',
            'email' => 'admin@procb.test',
            'password' => bcrypt('password'),
            'is_active' => true,
            'email_verified_at' => now(),
        ]);
        $this->adminB->assignRole('admin');

        $this->studentA = User::forceCreate([
            'tenant_id' => $this->tenantA->id,
            'name' => 'Siswa A',
            'email' => 'siswa@proca.test',
            'password' => bcrypt('password'),
            'is_active' => true,
            'email_verified_at' => now(),
        ]);
        $this->studentA->assignRole('siswa');
    }

    public function test_admin_can_schedule_proctors_prevent_conflicts_replace_and_export_pdf(): void
    {
        $this->actingAs($this->adminA)
            ->post(route('academic.cbt.proctors.store'), [
                'exam_name' => 'PAS Matematika',
                'room_name' => 'Ruang 01',
                'session_label' => 'Sesi 1',
                'exam_date' => '2026-12-28',
                'start_time' => '07:30',
                'end_time' => '09:00',
                'proctor_one_user_id' => $this->teacherA1->id,
                'proctor_two_user_id' => $this->teacherA2->id,
                'notify_wa' => false,
            ])
            ->assertRedirect();

        $schedule = ExamProctorSchedule::withoutGlobalScopes()->firstOrFail();

        // Index renders Inertia component
        $this->actingAs($this->adminA)
            ->get(route('academic.cbt.proctors.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Academic/Cbt/Proctors')
                ->has('schedules.data', 1));

        // Room conflict rejected
        $this->actingAs($this->adminA)
            ->post(route('academic.cbt.proctors.store'), [
                'exam_name' => 'PAS IPA',
                'room_name' => 'Ruang 01',
                'session_label' => 'Sesi 1',
                'exam_date' => '2026-12-28',
                'start_time' => '08:00',
                'end_time' => '09:30',
                'proctor_one_user_id' => $this->teacherA3->id,
                'notify_wa' => false,
            ])
            ->assertSessionHasErrors('room_name');

        // Teacher conflict rejected
        $this->actingAs($this->adminA)
            ->post(route('academic.cbt.proctors.store'), [
                'exam_name' => 'PAS IPA',
                'room_name' => 'Ruang 02',
                'session_label' => 'Sesi 1',
                'exam_date' => '2026-12-28',
                'start_time' => '08:00',
                'end_time' => '09:30',
                'proctor_one_user_id' => $this->teacherA1->id,
                'notify_wa' => false,
            ])
            ->assertSessionHasErrors('proctor_one_user_id');

        // Replace proctor 1 with teacher 3
        $this->actingAs($this->adminA)
            ->post(route('academic.cbt.proctors.replace', $schedule->id), [
                'slot' => '1',
                'new_proctor_user_id' => $this->teacherA3->id,
            ])
            ->assertRedirect();
        $this->assertSame($this->teacherA3->id, $schedule->fresh()->proctor_one_user_id);

        // Toggle attendance
        $this->actingAs($this->teacherA3)
            ->post(route('academic.cbt.proctors.attendance', $schedule->id), [
                'slot' => '1',
                'present' => true,
            ])
            ->assertRedirect();
        $this->assertTrue($schedule->fresh()->proctor_one_present);

        // PDF export
        $this->actingAs($this->adminA)
            ->get(route('academic.cbt.proctors.export-pdf'))
            ->assertOk()
            ->assertHeader('content-type', 'application/pdf');

        // Tenant B isolation
        $this->actingAs($this->adminB)
            ->delete(route('academic.cbt.proctors.destroy', $schedule->id))
            ->assertNotFound();
    }

    public function test_unauthorized_roles_are_forbidden(): void
    {
        $this->actingAs($this->studentA)
            ->get(route('academic.cbt.proctors.index'))
            ->assertForbidden();

        $this->actingAs($this->teacherA1)
            ->post(route('academic.cbt.proctors.store'), [])
            ->assertForbidden();
    }
}
