<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Jobs\SendStarsenderWhatsappJob;
use App\Models\AcademicYear;
use App\Models\AttendanceDevice;
use App\Models\FeeCategory;
use App\Models\Payment;
use App\Models\SchoolIntegrationSetting;
use App\Models\StudentBill;
use App\Models\StudentProfile;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request as HttpClientRequest;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Queue;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class StarsenderAndMidtransIntegrationTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    private User $teacher;

    private User $studentUser;

    private User $parentUser;

    private StudentProfile $studentProfile;

    private StudentBill $bill;

    protected function setUp(): void
    {
        parent::setUp();
        $this->artisan('db:seed-central');

        $this->admin = User::where('email', 'admin@sekolah.id')->firstOrFail();
        $this->teacher = User::where('email', 'guru@sekolah.id')->firstOrFail();
        $this->studentUser = User::where('email', 'siswa@sekolah.id')->firstOrFail();
        $this->parentUser = User::where('email', 'ortu@sekolah.id')->firstOrFail();

        $this->studentProfile = StudentProfile::where('user_id', $this->studentUser->id)->firstOrFail();
        $this->studentProfile->update([
            'parent_user_id' => $this->parentUser->id,
            'parent_phone_wa' => '081234567890',
        ]);

        $year = AcademicYear::where('is_active', true)->first()
            ?? AcademicYear::create([
                'name' => '2026/2027',
                'semester' => 'ganjil',
                'is_active' => true,
            ]);

        $category = FeeCategory::create([
            'code' => 'SPP-TEST',
            'name' => 'SPP Bulanan',
            'default_amount' => 350000,
            'academic_year_id' => $year->id,
            'is_active' => true,
        ]);

        $this->bill = StudentBill::create([
            'student_profile_id' => $this->studentProfile->id,
            'fee_category_id' => $category->id,
            'academic_year_id' => $year->id,
            'bill_number' => 'INV/2026/MDT001',
            'title' => 'SPP Desember 2026',
            'month' => 12,
            'year' => 2026,
            'amount' => 350000,
            'paid_amount' => 0,
            'status' => 'unpaid',
            'due_date' => now()->addDays(10)->toDateString(),
        ]);
    }

    protected function tearDown(): void
    {
        if (tenancy()->initialized) {
            tenancy()->end();
        }

        parent::tearDown();
    }

    public function test_only_authorized_school_admins_can_manage_integrations_and_secrets_are_masked(): void
    {
        $this->actingAs($this->studentUser)->get('/settings/integrations')->assertForbidden();
        $this->actingAs($this->teacher)->get('/settings/integrations')->assertForbidden();
        $this->actingAs($this->parentUser)->get('/settings/integrations')->assertForbidden();

        $this->actingAs($this->admin)
            ->put('/settings/integrations', [
                'starsender_enabled' => true,
                'starsender_api_key' => 'ss-secret-key-987654',
                'starsender_send_attendance_alert' => true,
                'starsender_send_payment_receipt' => true,
                'midtrans_enabled' => true,
                'midtrans_is_production' => false,
                'midtrans_merchant_id' => 'G99887766',
                'midtrans_client_key' => 'SB-Mid-client-TESTKEY',
                'midtrans_server_key' => 'SB-Mid-server-SECRETKEY',
            ])
            ->assertRedirect();

        $setting = SchoolIntegrationSetting::firstOrFail();
        $this->assertTrue($setting->starsender_enabled);
        $this->assertSame('ss-secret-key-987654', $setting->starsender_api_key);
        $this->assertSame('SB-Mid-server-SECRETKEY', $setting->midtrans_server_key);

        $response = $this->actingAs($this->admin)->get('/settings/integrations');
        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Settings/Integrations')
            ->where('settings.starsender_enabled', true)
            ->where('settings.has_starsender_custom_key', true)
            ->where('settings.starsender_source', 'school')
            ->where('settings.midtrans_enabled', true)
            ->where('settings.midtrans_client_key', 'SB-Mid-client-TESTKEY')
            ->where('settings.has_midtrans_custom_key', true)
        );

        $content = $response->getContent();
        $this->assertStringNotContainsString('ss-secret-key-987654', $content);
        $this->assertStringNotContainsString('SB-Mid-server-SECRETKEY', $content);
    }

    public function test_admin_can_send_test_whatsapp_via_starsender_and_rfid_tap_triggers_wa_notification(): void
    {
        Http::fake([
            'https://api.starsender.online/api/send' => Http::response([
                'success' => true,
                'message' => 'Success send message',
            ], 200),
        ]);

        config()->set('services.starsender.api_key', 'platform-fallback-wa-key');

        $this->actingAs($this->admin)
            ->post('/settings/integrations/test-starsender', [
                'phone' => '081299998888',
                'message' => 'Tes integrasi Starsender',
            ])
            ->assertRedirect()
            ->assertSessionHas('status');

        $this->studentProfile->update(['rfid_uid' => 'RFID-WA-001']);
        $device = AttendanceDevice::where('is_active', true)->first();
        if (! $device) {
            AttendanceDevice::create([
                'device_name' => 'Gerbang Utama',
                'location' => 'Lobi Depan',
                'device_token_hash' => AttendanceDevice::hashToken('ESP32-GATE-MAIN-001'),
                'is_active' => true,
            ]);
        }

        $this->withHeaders(['X-Device-Token' => 'ESP32-GATE-MAIN-001'])
            ->postJson('/api/v1/attendance/tap-rfid', ['rfid_uid' => 'RFID-WA-001'])
            ->assertOk()
            ->assertJsonPath('success', true);

        Http::assertSentCount(2);
        Http::assertSent(function (HttpClientRequest $request): bool {
            return $request->url() === 'https://api.starsender.online/api/send'
                && $request->hasHeader('Authorization', 'platform-fallback-wa-key')
                && $request['messageType'] === 'text'
                && $request['to'] === '6281234567890';
        });
    }

    public function test_rfid_tap_queues_starsender_whatsapp_job_without_blocking_request(): void
    {
        Queue::fake();
        Http::fake();

        SchoolIntegrationSetting::withoutTenancy()->updateOrCreate(
            ['tenant_id' => $this->studentProfile->tenant_id],
            [
                'starsender_enabled' => true,
                'starsender_api_key' => 'school-starsender-key',
                'starsender_send_attendance_alert' => true,
            ]
        );

        $this->studentProfile->update(['rfid_uid' => 'RFID-QUEUE-001']);

        if (! AttendanceDevice::where('is_active', true)->exists()) {
            AttendanceDevice::create([
                'device_name' => 'Gerbang Queue Test',
                'location' => 'Gerbang Timur',
                'device_token_hash' => AttendanceDevice::hashToken('ESP32-GATE-MAIN-001'),
                'is_active' => true,
            ]);
        }

        $this->withHeaders(['X-Device-Token' => 'ESP32-GATE-MAIN-001'])
            ->postJson('/api/v1/attendance/tap-rfid', ['rfid_uid' => 'RFID-QUEUE-001'])
            ->assertOk()
            ->assertJsonPath('success', true);

        Queue::assertPushed(SendStarsenderWhatsappJob::class, function (SendStarsenderWhatsappJob $job): bool {
            return $job->phone === '081234567890'
                && str_contains($job->message, 'NOTIFIKASI PRESENSI SEKOLAH');
        });
        Http::assertNothingSent();
    }

    public function test_parent_can_checkout_via_midtrans_snap_and_valid_webhook_settles_bill_idempotently(): void
    {
        $serverKey = 'SB-Mid-server-SCHOOLA-123';
        $clientKey = 'SB-Mid-client-SCHOOLA-123';

        SchoolIntegrationSetting::create([
            'starsender_enabled' => true,
            'starsender_api_key' => 'school-starsender-key',
            'starsender_send_payment_receipt' => true,
            'midtrans_enabled' => true,
            'midtrans_is_production' => false,
            'midtrans_client_key' => $clientKey,
            'midtrans_server_key' => $serverKey,
        ]);

        Http::fake([
            'https://app.sandbox.midtrans.com/snap/v1/transactions' => Http::response([
                'token' => 'snap-token-abc-123',
                'redirect_url' => 'https://app.sandbox.midtrans.com/snap/v2/vtweb/snap-token-abc-123',
            ], 201),
            'https://api.starsender.online/api/send' => Http::response([
                'success' => true,
                'message' => 'Sent',
            ], 200),
        ]);

        $checkoutResponse = $this->actingAs($this->parentUser)
            ->postJson('/finance/midtrans/checkout', [
                'student_profile_id' => $this->studentProfile->id,
                'bill_id' => $this->bill->id,
            ]);

        $checkoutResponse->assertOk()
            ->assertJson([
                'success' => true,
                'snap_token' => 'snap-token-abc-123',
                'client_key' => $clientKey,
            ]);

        $orderId = (string) $checkoutResponse->json('order_id');
        $this->assertDatabaseHas('payments', [
            'payment_number' => $orderId,
            'gateway_provider' => 'midtrans',
            'snap_token' => 'snap-token-abc-123',
            'status' => 'pending',
        ]);

        $grossAmount = '350000.00';
        $statusCode = '200';

        // 1. Signature palsu ditolak 403
        $this->postJson('/api/v1/webhooks/midtrans', [
            'order_id' => $orderId,
            'status_code' => $statusCode,
            'gross_amount' => $grossAmount,
            'transaction_status' => 'settlement',
            'signature_key' => 'forged-signature',
        ])->assertForbidden();

        // 2. Nominal dimanipulasi ditolak 422
        $tamperedAmount = '1000.00';
        $tamperedSig = hash('sha512', $orderId.$statusCode.$tamperedAmount.$serverKey);
        $this->postJson('/api/v1/webhooks/midtrans', [
            'order_id' => $orderId,
            'status_code' => $statusCode,
            'gross_amount' => $tamperedAmount,
            'transaction_status' => 'settlement',
            'signature_key' => $tamperedSig,
        ])->assertUnprocessable();

        $this->bill->refresh();
        $this->assertSame('unpaid', $this->bill->status);

        // 3. Signature sah -> tagihan otomatis lunas & kirim WA konfirmasi
        $validSig = hash('sha512', $orderId.$statusCode.$grossAmount.$serverKey);
        $this->postJson('/api/v1/webhooks/midtrans', [
            'order_id' => $orderId,
            'status_code' => $statusCode,
            'gross_amount' => $grossAmount,
            'transaction_status' => 'settlement',
            'payment_type' => 'qris',
            'transaction_id' => 'midtrans-trx-999',
            'signature_key' => $validSig,
        ])->assertOk()->assertJsonPath('status', 'settled');

        $this->bill->refresh();
        $this->assertSame('paid', $this->bill->status);
        $this->assertSame(350000.0, (float) $this->bill->paid_amount);

        $payment = Payment::where('payment_number', $orderId)->firstOrFail();
        $this->assertSame('verified', $payment->status);
        $this->assertSame('midtrans-trx-999', $payment->gateway_transaction_id);

        // 4. Retry duplikat dari Midtrans bersifat idempoten
        $this->postJson('/api/v1/webhooks/midtrans', [
            'order_id' => $orderId,
            'status_code' => $statusCode,
            'gross_amount' => $grossAmount,
            'transaction_status' => 'settlement',
            'payment_type' => 'qris',
            'transaction_id' => 'midtrans-trx-999',
            'signature_key' => $validSig,
        ])->assertOk()->assertJsonPath('status', 'already_verified');

        $this->bill->refresh();
        $this->assertSame(350000.0, (float) $this->bill->paid_amount);

        Http::assertSent(function (HttpClientRequest $request): bool {
            return $request->url() === 'https://api.starsender.online/api/send'
                && $request->hasHeader('Authorization', 'school-starsender-key')
                && str_contains((string) $request['body'], 'KONFIRMASI PEMBAYARAN');
        });
    }

    public function test_other_student_or_foreign_tenant_cannot_checkout_bill(): void
    {
        Role::findOrCreate('siswa');

        $otherUser = User::factory()->create(['email' => 'siswa.lain@sekolah.id']);
        $otherUser->assignRole('siswa');

        $this->actingAs($otherUser)
            ->postJson('/finance/midtrans/checkout', [
                'student_profile_id' => $this->studentProfile->id,
                'bill_id' => $this->bill->id,
            ])
            ->assertForbidden();

        // Sekolah B tidak boleh memvalidasi atau checkout tagihan Sekolah A.
        $tenantB = Tenant::create([
            'name' => 'SMK B Integrasi',
            'school_name' => 'SMK B Integrasi',
            'npsn' => '88881111',
            'admin_name' => 'Admin B',
            'admin_email' => 'admin.b@integrasi.test',
            'subscription_status' => 'active',
        ]);
        $tenantB->domains()->create(['domain' => 'beta-int.localhost']);

        $adminB = User::withoutTenancy()
            ->where('tenant_id', $tenantB->getTenantKey())
            ->where('email', 'admin.b@integrasi.test')
            ->firstOrFail();

        $this->actingAs($adminB)
            ->postJson('http://beta-int.localhost/finance/midtrans/checkout', [
                'student_profile_id' => $this->studentProfile->id,
                'bill_id' => $this->bill->id,
            ])
            ->assertUnprocessable();
    }
}
