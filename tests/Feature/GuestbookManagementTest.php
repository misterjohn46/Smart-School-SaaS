<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\SchoolGuestbookEntry;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class GuestbookManagementTest extends TestCase
{
    use RefreshDatabase;

    protected User $admin;

    protected User $staff;

    protected User $teacher;

    protected User $student;

    protected function setUp(): void
    {
        parent::setUp();

        Role::firstOrCreate(['name' => 'admin']);
        Role::firstOrCreate(['name' => 'staff']);
        Role::firstOrCreate(['name' => 'guru']);
        Role::firstOrCreate(['name' => 'siswa']);

        $this->admin = User::factory()->create(['name' => 'Admin Sekolah']);
        $this->admin->assignRole('admin');

        $this->staff = User::factory()->create(['name' => 'Petugas Resepsionis TU']);
        $this->staff->assignRole('staff');

        $this->teacher = User::factory()->create(['name' => 'Guru Piket']);
        $this->teacher->assignRole('guru');

        $this->student = User::factory()->create(['name' => 'Siswa Uji']);
        $this->student->assignRole('siswa');
    }

    public function test_front_office_guestbook_authorization(): void
    {
        $this->actingAs($this->student)
            ->get(route('front-office.guestbook.index'))
            ->assertForbidden();

        $this->actingAs($this->teacher)
            ->get(route('front-office.guestbook.index'))
            ->assertForbidden();

        $this->actingAs($this->admin)
            ->get(route('front-office.guestbook.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('FrontOffice/Guestbook/Index'));

        $this->actingAs($this->staff)
            ->get(route('front-office.guestbook.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('FrontOffice/Guestbook/Index'));
    }

    public function test_staff_can_record_photo_signature_checkout_and_delete_guestbook_entry(): void
    {
        Storage::fake('local');

        $tinyPng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
        $photo = UploadedFile::fake()->image('tamu.jpg', 200, 200);

        $response = $this->actingAs($this->staff)->post(route('front-office.guestbook.store'), [
            'full_name' => 'Bapak H. Ahmad',
            'visitor_type' => 'wali_murid',
            'institution' => 'Wali dari Andi (X RPL 1)',
            'phone' => '081234567890',
            'vehicle_plate' => 'b 1234 cd',
            'host_user_id' => $this->teacher->id,
            'host_name' => 'Guru Piket',
            'purpose' => 'Konsultasi hasil belajar siswa',
            'badge_number' => 'VIS-01',
            'photo' => $photo,
            'signature' => $tinyPng,
        ]);

        $response->assertRedirect();

        $entry = SchoolGuestbookEntry::where('full_name', 'Bapak H. Ahmad')->firstOrFail();
        $this->assertSame('checked_in', $entry->status);
        $this->assertSame('B 1234 CD', $entry->vehicle_plate);
        $this->assertSame($this->teacher->id, $entry->host_user_id);
        $this->assertNotNull($entry->photo_path);
        Storage::disk('local')->assertExists($entry->photo_path);

        // Foto hanya bisa diakses user front-office, tidak bisa diakses siswa
        $this->actingAs($this->student)
            ->get(route('front-office.guestbook.photo', $entry->id))
            ->assertForbidden();

        $this->actingAs($this->staff)
            ->get(route('front-office.guestbook.photo', $entry->id))
            ->assertOk();

        // Check-Out
        $this->actingAs($this->staff)
            ->post(route('front-office.guestbook.checkout', $entry->id))
            ->assertRedirect();

        $entry->refresh();
        $this->assertSame('checked_out', $entry->status);
        $this->assertNotNull($entry->checked_out_at);
        $this->assertSame($this->staff->id, $entry->checked_out_by_user_id);

        // Delete juga menghapus foto dari storage
        $storedPath = $entry->photo_path;
        $this->actingAs($this->admin)
            ->delete(route('front-office.guestbook.destroy', $entry->id))
            ->assertRedirect();

        $this->assertDatabaseMissing('school_guestbook_entries', ['id' => $entry->id]);
        Storage::disk('local')->assertMissing($storedPath);
    }

    public function test_public_kiosk_supports_self_checkin_and_checkout(): void
    {
        $this->get(route('guestbook.kiosk'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Public/GuestbookKiosk'));

        $response = $this->post(route('guestbook.kiosk.store'), [
            'full_name' => 'Pengawas Dinas Pendidikan',
            'visitor_type' => 'tamu_dinas',
            'institution' => 'Cabang Dinas Pendidikan Provinsi',
            'phone' => '081398765432',
            'host_name' => 'Kepala Sekolah',
            'purpose' => 'Monitoring & Evaluasi Asesmen Nasional',
        ]);

        $response->assertRedirect();
        $response->assertSessionHas('guestbook_receipt');

        $entry = SchoolGuestbookEntry::where('full_name', 'Pengawas Dinas Pendidikan')->firstOrFail();
        $this->assertSame('checked_in', $entry->status);
        $this->assertStringStartsWith('TM-', $entry->visitor_code);

        // Self check-out via kode kunjungan
        $checkoutResponse = $this->post(route('guestbook.kiosk.checkout'), [
            'visitor_code' => strtolower($entry->visitor_code),
        ]);

        $checkoutResponse->assertRedirect();
        $checkoutResponse->assertSessionHas('guestbook_checkout');

        $entry->refresh();
        $this->assertSame('checked_out', $entry->status);
        $this->assertNotNull($entry->checked_out_at);
    }

    public function test_admin_can_export_guestbook_pdf(): void
    {
        SchoolGuestbookEntry::create([
            'visitor_code' => 'TM-20261208-PDF1',
            'full_name' => 'Mitra Industri DUDI',
            'visitor_type' => 'mitra_industri',
            'institution' => 'PT Teknologi Nusantara',
            'host_name' => 'Waka Humas',
            'purpose' => 'Penjajakan MoU Prakerin Siswa',
            'status' => 'checked_in',
            'checked_in_at' => now(),
        ]);

        $response = $this->actingAs($this->admin)
            ->get(route('front-office.guestbook.export-pdf'));

        $response->assertOk();
        $response->assertHeader('content-type', 'application/pdf');
    }
}
