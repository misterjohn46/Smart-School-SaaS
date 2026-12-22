<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\ParentTeacherNote;
use App\Models\StudentProfile;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class ParentBookTest extends TestCase
{
    use RefreshDatabase;

    private Tenant $tenantA;

    private Tenant $tenantB;

    private User $teacherA;

    private User $parentA;

    private User $otherParentA;

    private User $studentUserA;

    private User $adminB;

    private StudentProfile $studentA;

    protected function setUp(): void
    {
        parent::setUp();

        foreach (['admin', 'kepala_sekolah', 'guru', 'guru_bk', 'orang_tua', 'siswa'] as $role) {
            Role::findOrCreate($role);
        }

        $this->tenantA = Tenant::create(['id' => 'pb-tenant-a', 'school_name' => 'SMP Negeri A']);
        $this->tenantB = Tenant::create(['id' => 'pb-tenant-b', 'school_name' => 'SMP Negeri B']);

        $this->teacherA = User::forceCreate([
            'tenant_id' => $this->tenantA->id,
            'name' => 'Wali Kelas A',
            'email' => 'guru@pba.test',
            'password' => bcrypt('password'),
            'is_active' => true,
            'email_verified_at' => now(),
        ]);
        $this->teacherA->assignRole('guru');

        $this->parentA = User::forceCreate([
            'tenant_id' => $this->tenantA->id,
            'name' => 'Orang Tua A',
            'email' => 'ortu@pba.test',
            'password' => bcrypt('password'),
            'is_active' => true,
            'email_verified_at' => now(),
        ]);
        $this->parentA->assignRole('orang_tua');

        $this->otherParentA = User::forceCreate([
            'tenant_id' => $this->tenantA->id,
            'name' => 'Orang Tua Lain',
            'email' => 'ortu2@pba.test',
            'password' => bcrypt('password'),
            'is_active' => true,
            'email_verified_at' => now(),
        ]);
        $this->otherParentA->assignRole('orang_tua');

        $this->studentUserA = User::forceCreate([
            'tenant_id' => $this->tenantA->id,
            'name' => 'Budi Santoso',
            'email' => 'budi@pba.test',
            'password' => bcrypt('password'),
            'is_active' => true,
            'email_verified_at' => now(),
        ]);
        $this->studentUserA->assignRole('siswa');

        $this->studentA = StudentProfile::forceCreate([
            'tenant_id' => $this->tenantA->id,
            'user_id' => $this->studentUserA->id,
            'parent_user_id' => $this->parentA->id,
            'full_name' => 'Budi Santoso',
            'nisn' => '0099887766',
            'academic_status' => 'active',
        ]);

        $this->adminB = User::forceCreate([
            'tenant_id' => $this->tenantB->id,
            'name' => 'Admin B',
            'email' => 'admin@pbb.test',
            'password' => bcrypt('password'),
            'is_active' => true,
            'email_verified_at' => now(),
        ]);
        $this->adminB->assignRole('admin');
    }

    public function test_teacher_and_parent_can_exchange_notes_with_strict_isolation(): void
    {
        // Teacher creates note
        $this->actingAs($this->teacherA)
            ->post(route('parent-book.store'), [
                'student_id' => $this->studentA->id,
                'category' => 'akademik',
                'subject' => 'Perkembangan Tugas IPA',
                'message' => 'Ananda aktif berdiskusi di kelas minggu ini.',
            ])
            ->assertRedirect()
            ->assertSessionHas('status');

        $thread = ParentTeacherNote::withoutGlobalScopes()->whereNull('parent_note_id')->firstOrFail();
        $this->assertFalse($thread->is_read_by_parent);

        // Teacher index renders
        $this->actingAs($this->teacherA)
            ->get(route('parent-book.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Counseling/ParentBook/Index')
                ->has('threads.data', 1)
                ->where('stats.unread_by_parent', 1));

        // Linked parent sees note and replies
        $this->actingAs($this->parentA)
            ->get(route('portal.parent-book.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Portal/ParentBook')
                ->has('threads', 1));

        $this->actingAs($this->parentA)
            ->post(route('portal.parent-book.reply', $thread->id), [
                'message' => 'Terima kasih atas kabarnya, Pak/Bu.',
            ])
            ->assertRedirect();

        $thread->refresh();
        $this->assertTrue($thread->is_read_by_parent);
        $this->assertFalse($thread->is_read_by_teacher);
        $this->assertSame(1, $thread->replies()->count());

        // Unlinked parent cannot reply
        $this->actingAs($this->otherParentA)
            ->post(route('portal.parent-book.reply', $thread->id), ['message' => 'Intip'])
            ->assertNotFound();

        // Teacher replies back
        $this->actingAs($this->teacherA)
            ->post(route('parent-book.reply', $thread->id), ['message' => 'Sama-sama, siap berkoordinasi.'])
            ->assertRedirect();
        $this->assertSame(2, $thread->fresh()->replies()->count());

        // Tenant B admin cannot access or delete Tenant A's thread
        $this->actingAs($this->adminB)
            ->delete(route('parent-book.destroy', $thread->id))
            ->assertNotFound();

        // Teacher deletes thread
        $this->actingAs($this->teacherA)
            ->delete(route('parent-book.destroy', $thread->id))
            ->assertRedirect();
    }

    public function test_student_cannot_access_parent_book_management(): void
    {
        $this->actingAs($this->studentUserA)
            ->get(route('parent-book.index'))
            ->assertForbidden();

        $this->actingAs($this->studentUserA)
            ->post(route('parent-book.store'), [])
            ->assertForbidden();
    }
}
