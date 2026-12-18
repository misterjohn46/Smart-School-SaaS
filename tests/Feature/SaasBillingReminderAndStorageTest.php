<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Jobs\SendStarsenderWhatsappJob;
use App\Models\Invoice;
use App\Models\Plan;
use App\Models\SchoolAnnouncement;
use App\Models\Subscription;
use App\Models\Tenant;
use App\Models\User;
use App\Services\TenantSubscriptionService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Queue;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class SaasBillingReminderAndStorageTest extends TestCase
{
    use RefreshDatabase;

    private Tenant $schoolA;

    private Tenant $schoolB;

    private User $adminA;

    private User $teacherA;

    private User $adminB;

    private User $superAdmin;

    private Plan $starterPlan;

    private Plan $proPlan;

    protected function setUp(): void
    {
        parent::setUp();

        foreach (['super_admin', 'admin', 'guru', 'siswa'] as $role) {
            Role::findOrCreate($role);
        }

        $this->starterPlan = Plan::create([
            'name' => 'Starter Test',
            'slug' => 'starter-test',
            'price_monthly' => 250000,
            'price_yearly' => 2500000,
            'max_students' => 100,
            'max_teachers' => 15,
            'max_storage_mb' => 1,
            'is_active' => true,
        ]);

        $this->proPlan = Plan::create([
            'name' => 'Pro Test',
            'slug' => 'pro-test',
            'price_monthly' => 750000,
            'price_yearly' => 7500000,
            'max_students' => 1000,
            'max_teachers' => 100,
            'max_storage_mb' => 10240,
            'is_active' => true,
        ]);

        $this->superAdmin = User::create([
            'name' => 'Super Admin Platform',
            'email' => 'root@platform.test',
            'password' => bcrypt('password'),
            'is_active' => true,
            'email_verified_at' => now(),
        ]);
        $this->superAdmin->assignRole('super_admin');

        $this->schoolA = Tenant::create([
            'id' => 'billing-a-'.Str::lower(Str::random(5)),
            'school_name' => 'SMK Billing Alpha',
            'npsn' => '55112233',
            'admin_name' => 'Admin Alpha',
            'admin_email' => 'admin.alpha@billing.test',
            'admin_phone' => '081234560001',
            'plan_id' => $this->starterPlan->id,
            'trial_ends_at' => now()->subDay(),
        ]);
        $this->schoolA->domains()->create(['domain' => 'billing-a.localhost']);

        Subscription::create([
            'tenant_id' => $this->schoolA->getTenantKey(),
            'plan_id' => $this->starterPlan->id,
            'status' => 'expired',
            'billing_cycle' => 'monthly',
            'trial_ends_at' => now()->subDay(),
            'starts_at' => now()->subDays(15),
            'ends_at' => now()->subDay(),
        ]);

        $this->adminA = User::withoutTenancy()
            ->where('tenant_id', $this->schoolA->getTenantKey())
            ->where('email', 'admin.alpha@billing.test')
            ->firstOrFail();

        tenancy()->initialize($this->schoolA);
        $this->teacherA = User::create([
            'name' => 'Guru Alpha',
            'email' => 'guru.alpha@billing.test',
            'password' => bcrypt('password'),
            'is_active' => true,
            'email_verified_at' => now(),
        ]);
        $this->teacherA->assignRole('guru');
        tenancy()->end();

        $this->schoolB = Tenant::create([
            'id' => 'billing-b-'.Str::lower(Str::random(5)),
            'school_name' => 'SMA Billing Beta',
            'npsn' => '55112244',
            'admin_name' => 'Admin Beta',
            'admin_email' => 'admin.beta@billing.test',
            'admin_phone' => '081234560002',
            'plan_id' => $this->starterPlan->id,
            'trial_ends_at' => now()->addDays(10),
        ]);
        $this->schoolB->domains()->create(['domain' => 'billing-b.localhost']);

        Subscription::create([
            'tenant_id' => $this->schoolB->getTenantKey(),
            'plan_id' => $this->starterPlan->id,
            'status' => 'trial',
            'billing_cycle' => 'monthly',
            'trial_ends_at' => now()->addDays(10),
            'starts_at' => now(),
            'ends_at' => now()->addDays(10),
        ]);

        $this->adminB = User::withoutTenancy()
            ->where('tenant_id', $this->schoolB->getTenantKey())
            ->where('email', 'admin.beta@billing.test')
            ->firstOrFail();
    }

    protected function tearDown(): void
    {
        if (tenancy()->initialized) {
            tenancy()->end();
        }

        parent::tearDown();
    }

    public function test_expired_school_can_self_service_order_upload_proof_and_get_activated_by_central_admin(): void
    {
        Storage::fake('secure');

        $urlA = 'http://billing-a.localhost';
        $urlB = 'http://billing-b.localhost';
        $centralDomain = (string) config('tenancy.central_domains.0', 'localhost');

        // Dashboard diblokir karena expired
        $this->actingAs($this->adminA)
            ->get("{$urlA}/dashboard")
            ->assertRedirect("{$urlA}/langganan-berakhir");

        // Tetapi halaman /langganan tetap dapat diakses oleh Admin Sekolah walau expired
        $this->actingAs($this->adminA)
            ->get("{$urlA}/langganan")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Subscription/Index'));

        // Guru tidak berhak mengakses /langganan atau /central/invoices
        $this->actingAs($this->teacherA)->get("{$urlA}/langganan")->assertForbidden();
        $this->actingAs($this->adminA)->get("http://{$centralDomain}/central/invoices")->assertForbidden();

        // Buat tagihan perpanjangan tahunan Paket Pro
        $this->actingAs($this->adminA)
            ->post("{$urlA}/langganan/invoices", [
                'plan_id' => $this->proPlan->id,
                'billing_cycle' => 'yearly',
            ])
            ->assertRedirect()
            ->assertSessionHas('status');

        $invoice = Invoice::where('tenant_id', $this->schoolA->getTenantKey())->firstOrFail();
        $this->assertSame(7500000, $invoice->amount);
        $this->assertSame('unpaid', $invoice->status);

        // Unggah bukti transfer (PDF valid)
        $proofFile = UploadedFile::fake()->create('bukti-transfer.pdf', 120, 'application/pdf');
        $this->actingAs($this->adminA)
            ->post("{$urlA}/langganan/invoices/{$invoice->id}/upload-proof", [
                'proof_file' => $proofFile,
                'payment_method' => 'Transfer BCA',
                'notes' => 'Transfer oleh Bendahara Alpha',
            ])
            ->assertRedirect()
            ->assertSessionHas('status');

        $invoice->refresh();
        $this->assertSame('MENUNGGU_VERIFIKASI', $invoice->payment_reference);
        $this->assertNotEmpty($invoice->proof_path);

        // Tenant lain tidak bisa melihat bukti atau mengunggah bukti ke invoice sekolah A
        $this->actingAs($this->adminB)
            ->get("{$urlB}/langganan/invoices/{$invoice->id}/proof")
            ->assertNotFound();

        // Super Admin memverifikasi bukti di /central/invoices, dapat melihat bukti, & menyetujui
        $this->actingAs($this->superAdmin)
            ->get("http://{$centralDomain}/central/invoices")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Central/Invoices/Index')
                ->where('stats.pending_verification_count', 1));

        $this->actingAs($this->superAdmin)
            ->get("http://{$centralDomain}/central/invoices/{$invoice->id}/proof")
            ->assertOk();

        $this->actingAs($this->superAdmin)
            ->post("http://{$centralDomain}/central/invoices/{$invoice->id}/mark-paid")
            ->assertRedirect("http://{$centralDomain}/central/invoices");

        $invoice->refresh();
        $this->assertSame('paid', $invoice->status);
        $this->assertNotNull($invoice->paid_at);

        $this->schoolA->refresh();
        $this->assertSame($this->proPlan->id, $this->schoolA->plan_id);

        $activeSub = Subscription::where('tenant_id', $this->schoolA->getTenantKey())->firstOrFail();
        $this->assertSame('active', $activeSub->status);
        $this->assertTrue($activeSub->ends_at->isFuture());

        // Portal sekolah A otomatis aktif kembali
        $this->actingAs($this->adminA)
            ->get("{$urlA}/dashboard")
            ->assertOk();
    }

    public function test_saas_invoice_can_be_settled_via_platform_midtrans_webhook_idempotently(): void
    {
        config()->set('services.midtrans.server_key', 'SB-Mid-server-PLATFORM-001');
        config()->set('services.midtrans.client_key', 'SB-Mid-client-PLATFORM-001');
        config()->set('services.midtrans.is_production', false);

        Http::fake([
            'https://app.sandbox.midtrans.com/snap/v1/transactions' => Http::response([
                'token' => 'snap-saas-token-999',
                'redirect_url' => 'https://app.sandbox.midtrans.com/snap/v2/vtweb/snap-saas-token-999',
            ], 201),
        ]);

        $invoice = Invoice::create([
            'invoice_number' => 'INV-SAAS-TEST-999',
            'tenant_id' => $this->schoolA->getTenantKey(),
            'plan_id' => $this->proPlan->id,
            'billing_cycle' => 'monthly',
            'amount' => 750000,
            'status' => 'unpaid',
        ]);

        $urlA = 'http://billing-a.localhost';
        $this->actingAs($this->adminA)
            ->postJson("{$urlA}/langganan/invoices/{$invoice->id}/midtrans")
            ->assertOk()
            ->assertJsonPath('snap_token', 'snap-saas-token-999');

        $grossAmount = '750000.00';
        $statusCode = '200';
        $badSig = hash('sha512', 'wrong');

        $this->postJson('/api/v1/webhooks/saas-midtrans', [
            'order_id' => $invoice->invoice_number,
            'status_code' => $statusCode,
            'gross_amount' => $grossAmount,
            'signature_key' => $badSig,
            'transaction_status' => 'settlement',
        ])->assertStatus(403);

        $validSig = hash('sha512', $invoice->invoice_number.$statusCode.$grossAmount.'SB-Mid-server-PLATFORM-001');
        $this->postJson('/api/v1/webhooks/saas-midtrans', [
            'order_id' => $invoice->invoice_number,
            'status_code' => $statusCode,
            'gross_amount' => $grossAmount,
            'signature_key' => $validSig,
            'transaction_status' => 'settlement',
            'payment_type' => 'qris',
            'transaction_id' => 'trx-mid-001',
        ])->assertOk();

        $invoice->refresh();
        $this->assertSame('paid', $invoice->status);
        $sub = Subscription::where('tenant_id', $this->schoolA->getTenantKey())->firstOrFail();
        $this->assertSame('active', $sub->status);
        $this->assertSame($this->proPlan->id, $sub->plan_id);
    }

    public function test_storage_quota_blocks_upload_when_school_reaches_plan_limit(): void
    {
        // Starter plan memiliki batas max_storage_mb = 1 MB
        // Simulasikan sekolah B sudah memakai ~950 KB pada berita website di disk tenant
        tenancy()->initialize($this->schoolB);
        Storage::fake('public');
        Storage::disk('public')->put('website/news/existing-big.webp', str_repeat('a', 950 * 1024));

        SchoolAnnouncement::create([
            'author_id' => $this->adminB->id,
            'title' => 'Berita Lama',
            'slug' => 'berita-lama-'.Str::random(5),
            'post_type' => 'berita',
            'category' => 'akademik',
            'visibility' => 'public',
            'target_audience' => 'semua',
            'content' => 'Konten berita.',
            'cover_image' => 'website/news/existing-big.webp',
            'is_published' => true,
        ]);

        $usage = app(TenantSubscriptionService::class)->storageUsage($this->schoolB);
        $this->assertGreaterThan(0.9, $usage['used_mb']);
        $this->assertSame(1, $usage['max_storage_mb']);

        // Unggahan baru sebesar 200 KB (> 1 MB total) harus ditolak ValidationException
        try {
            $this->expectException(ValidationException::class);
            app(TenantSubscriptionService::class)->assertCanStoreBytes(200 * 1024, 'cover_image', $this->schoolB);
        } finally {
            tenancy()->end();
        }
    }

    public function test_scheduled_command_marks_expired_subscriptions_and_queues_deduplicated_wa_reminders(): void
    {
        Queue::fake();
        config()->set('services.starsender.api_key', 'platform-reminder-wa-key');

        // Ubah schoolB menjadi sisa 3 hari (H-3) dan buat schoolA berstatus 'trial' yg sudah lewat agar otomatis ditandai 'expired'
        $subA = Subscription::where('tenant_id', $this->schoolA->getTenantKey())->firstOrFail();
        $subA->update([
            'status' => 'trial',
            'trial_ends_at' => now()->subHours(2),
            'ends_at' => now()->subHours(2),
        ]);

        $subB = Subscription::where('tenant_id', $this->schoolB->getTenantKey())->firstOrFail();
        $expiry3Days = now()->startOfDay()->addDays(3)->endOfDay();
        $this->schoolB->update(['trial_ends_at' => $expiry3Days]);
        $subB->update([
            'status' => 'trial',
            'trial_ends_at' => $expiry3Days,
            'ends_at' => $expiry3Days,
        ]);

        $this->artisan('saas:check-subscriptions')->assertExitCode(0);

        $subA->refresh();
        $this->assertSame('expired', $subA->status);

        // Kedua sekolah menerima masing-masing 1 antrean WA (H-0 & H-3)
        Queue::assertPushed(SendStarsenderWhatsappJob::class, 2);
        Queue::assertPushed(SendStarsenderWhatsappJob::class, fn (SendStarsenderWhatsappJob $job): bool => $job->phone === '081234560002'
            && str_contains($job->message, 'H-3')
            && $job->tenantId === null);

        // Jalankan ulang di hari yang sama: tidak boleh mengirim pengingat duplikat
        $this->artisan('saas:check-subscriptions')->assertExitCode(0);
        Queue::assertPushed(SendStarsenderWhatsappJob::class, 2);
    }
}
