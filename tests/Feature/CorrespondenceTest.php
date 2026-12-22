<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\CorrespondenceLetter;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class CorrespondenceTest extends TestCase
{
    use RefreshDatabase;

    private Tenant $tenantA;

    private Tenant $tenantB;

    private User $adminA;

    private User $adminB;

    private User $studentA;

    private User $teacherA;

    protected function setUp(): void
    {
        parent::setUp();

        foreach (['admin', 'kepala_sekolah', 'operator', 'staff', 'guru', 'siswa'] as $role) {
            Role::findOrCreate($role);
        }

        $this->tenantA = Tenant::create(['id' => 'corr-tenant-a', 'school_name' => 'SMA Negeri A']);
        $this->tenantB = Tenant::create(['id' => 'corr-tenant-b', 'school_name' => 'SMA Negeri B']);

        $this->adminA = User::forceCreate([
            'tenant_id' => $this->tenantA->id,
            'name' => 'Admin A',
            'email' => 'admin@corra.test',
            'password' => bcrypt('password'),
            'is_active' => true,
            'email_verified_at' => now(),
        ]);
        $this->adminA->assignRole('admin');

        $this->teacherA = User::forceCreate([
            'tenant_id' => $this->tenantA->id,
            'name' => 'Guru A',
            'email' => 'guru@corra.test',
            'password' => bcrypt('password'),
            'is_active' => true,
            'email_verified_at' => now(),
        ]);
        $this->teacherA->assignRole('guru');

        $this->studentA = User::forceCreate([
            'tenant_id' => $this->tenantA->id,
            'name' => 'Siswa A',
            'email' => 'siswa@corra.test',
            'password' => bcrypt('password'),
            'is_active' => true,
            'email_verified_at' => now(),
        ]);
        $this->studentA->assignRole('siswa');

        $this->adminB = User::forceCreate([
            'tenant_id' => $this->tenantB->id,
            'name' => 'Admin B',
            'email' => 'admin@corrb.test',
            'password' => bcrypt('password'),
            'is_active' => true,
            'email_verified_at' => now(),
        ]);
        $this->adminB->assignRole('admin');
    }

    public function test_admin_can_manage_correspondence_pdf_attachment_and_public_verification(): void
    {
        Storage::fake('secure');

        // Create outbound letter with auto reference number & private attachment
        $this->actingAs($this->adminA)
            ->post(route('front-office.correspondence.store'), [
                'direction' => 'outbound',
                'category' => 'keterangan_siswa',
                'subject' => 'Surat Keterangan Siswa Aktif',
                'counterparty_name' => 'Dinas Pendidikan',
                'letter_date' => '2026-12-23',
                'body' => 'Menerangkan siswa aktif.',
                'priority' => 'normal',
                'attachment' => UploadedFile::fake()->create('lampiran.pdf', 120, 'application/pdf'),
            ])
            ->assertRedirect()
            ->assertSessionHas('status');

        $outbound = CorrespondenceLetter::withoutGlobalScopes()->where('direction', 'outbound')->firstOrFail();
        $this->assertStringContainsString('/SKET/', $outbound->reference_number);
        $this->assertSame('pending_approval', $outbound->status);
        $this->assertNotNull($outbound->attachment_path);

        // Index renders Inertia component
        $this->actingAs($this->adminA)
            ->get(route('front-office.correspondence.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('FrontOffice/Correspondence/Index')
                ->has('letters.data', 1)
                ->where('stats.outbound', 1));

        // Approve outbound letter
        $this->actingAs($this->adminA)
            ->post(route('front-office.correspondence.approve', $outbound->id))
            ->assertRedirect();
        $this->assertSame('approved', $outbound->fresh()->status);

        // Download private attachment
        $this->actingAs($this->adminA)
            ->get(route('front-office.correspondence.attachment', $outbound->id))
            ->assertOk();

        // Export single PDF and agenda PDF
        $this->actingAs($this->adminA)
            ->get(route('front-office.correspondence.pdf', $outbound->id))
            ->assertOk()
            ->assertHeader('content-type', 'application/pdf');

        $this->actingAs($this->adminA)
            ->get(route('front-office.correspondence.export-pdf'))
            ->assertOk()
            ->assertHeader('content-type', 'application/pdf');

        // Public verification works for valid token and fails gracefully for invalid token
        $this->get(route('correspondence.verify', $outbound->verification_token))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Public/VerifyLetter')
                ->where('valid', true)
                ->where('letter.reference_number', $outbound->reference_number));

        $this->get(route('correspondence.verify', 'SRT-TIDAKADA0000'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Public/VerifyLetter')
                ->where('valid', false));

        // Create inbound letter & dispose
        $this->actingAs($this->adminA)
            ->post(route('front-office.correspondence.store'), [
                'direction' => 'inbound',
                'category' => 'undangan',
                'subject' => 'Undangan Rapat Koordinasi',
                'counterparty_name' => 'Kemdikbud',
                'letter_date' => '2026-12-23',
                'priority' => 'important',
            ])
            ->assertRedirect();

        $inbound = CorrespondenceLetter::withoutGlobalScopes()->where('direction', 'inbound')->firstOrFail();
        $this->actingAs($this->adminA)
            ->post(route('front-office.correspondence.dispose', $inbound->id), [
                'disposition_to_user_id' => $this->teacherA->id,
                'disposition_note' => 'Mohon hadir tepat waktu.',
            ])
            ->assertRedirect();
        $this->assertSame('dispatched', $inbound->fresh()->status);

        // Tenant B cannot access Tenant A's letter
        $this->actingAs($this->adminB)
            ->get(route('front-office.correspondence.attachment', $outbound->id))
            ->assertNotFound();

        $this->actingAs($this->adminB)
            ->delete(route('front-office.correspondence.destroy', $outbound->id))
            ->assertNotFound();

        // Delete outbound letter
        $this->actingAs($this->adminA)
            ->delete(route('front-office.correspondence.destroy', $outbound->id))
            ->assertRedirect();
    }

    public function test_unauthorized_role_cannot_access_correspondence_routes(): void
    {
        $this->actingAs($this->studentA)
            ->get(route('front-office.correspondence.index'))
            ->assertForbidden();

        $this->actingAs($this->studentA)
            ->post(route('front-office.correspondence.store'), [])
            ->assertForbidden();
    }
}
