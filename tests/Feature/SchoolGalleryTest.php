<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\SchoolGalleryItem;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class SchoolGalleryTest extends TestCase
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

        foreach (['admin', 'kepala_sekolah', 'operator', 'guru', 'siswa'] as $role) {
            Role::findOrCreate($role);
        }

        $this->tenantA = Tenant::create(['id' => 'gal-tenant-a', 'school_name' => 'SMA Galeri A']);
        $this->tenantB = Tenant::create(['id' => 'gal-tenant-b', 'school_name' => 'SMA Galeri B']);

        $this->adminA = User::forceCreate([
            'tenant_id' => $this->tenantA->id,
            'name' => 'Admin A',
            'email' => 'admin@gala.test',
            'password' => bcrypt('password'),
            'is_active' => true,
            'email_verified_at' => now(),
        ]);
        $this->adminA->assignRole('admin');

        $this->adminB = User::forceCreate([
            'tenant_id' => $this->tenantB->id,
            'name' => 'Admin B',
            'email' => 'admin@galb.test',
            'password' => bcrypt('password'),
            'is_active' => true,
            'email_verified_at' => now(),
        ]);
        $this->adminB->assignRole('admin');

        $this->studentA = User::forceCreate([
            'tenant_id' => $this->tenantA->id,
            'name' => 'Siswa A',
            'email' => 'siswa@gala.test',
            'password' => bcrypt('password'),
            'is_active' => true,
            'email_verified_at' => now(),
        ]);
        $this->studentA->assignRole('siswa');
    }

    public function test_admin_can_upload_view_and_delete_gallery_items_with_tenant_isolation(): void
    {
        Storage::fake('public');

        $this->actingAs($this->adminA)
            ->post(route('academic.website.gallery.store'), [
                'title' => 'Lab Komputer Utama',
                'category' => 'fasilitas',
                'image' => UploadedFile::fake()->image('lab.jpg', 800, 600),
            ])
            ->assertRedirect()
            ->assertSessionHas('status');

        $item = SchoolGalleryItem::withoutGlobalScopes()->firstOrFail();
        $this->assertSame('Lab Komputer Utama', $item->title);
        $this->assertSame($this->tenantA->id, $item->tenant_id);
        Storage::disk('public')->assertExists($item->image_path);

        // Admin index renders galleryItems
        $this->actingAs($this->adminA)
            ->get(route('academic.website.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Academic/Website/Index')
                ->has('galleryItems', 1));

        // Tenant B cannot delete Tenant A's photo
        $this->actingAs($this->adminB)
            ->delete(route('academic.website.gallery.destroy', $item->id))
            ->assertNotFound();

        // Tenant A deletes photo and removes stored file
        $this->actingAs($this->adminA)
            ->delete(route('academic.website.gallery.destroy', $item->id))
            ->assertRedirect();

        $this->assertDatabaseMissing('school_gallery_items', ['id' => $item->id]);
        Storage::disk('public')->assertMissing($item->image_path);
    }

    public function test_student_cannot_manage_gallery(): void
    {
        $this->actingAs($this->studentA)
            ->post(route('academic.website.gallery.store'), [])
            ->assertForbidden();
    }
}
