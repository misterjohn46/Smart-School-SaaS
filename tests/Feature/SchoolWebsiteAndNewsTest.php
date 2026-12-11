<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\Department;
use App\Models\SchoolAnnouncement;
use App\Models\SchoolWebsite;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class SchoolWebsiteAndNewsTest extends TestCase
{
    use RefreshDatabase;

    private Tenant $schoolA;

    private Tenant $schoolB;

    protected function setUp(): void
    {
        parent::setUp();

        Role::findOrCreate('admin');
        Role::findOrCreate('siswa');

        $this->schoolA = $this->createSchool('SMK Negeri 1 Alpha', 'alpha.sch.id', 'admin@alpha.sch.id');
        $this->schoolB = $this->createSchool('SMA Harapan Beta', 'beta.sch.id', 'admin@beta.sch.id');
    }

    protected function tearDown(): void
    {
        tenancy()->end();

        parent::tearDown();
    }

    private function createSchool(string $name, string $domain, string $adminEmail): Tenant
    {
        $tenant = new Tenant([
            'id' => (string) Str::uuid(),
            'school_name' => $name,
            'npsn' => (string) random_int(10000000, 99999999),
            'admin_name' => 'Kepsek '.$name,
            'admin_email' => $adminEmail,
            'admin_phone' => '08120000001',
        ]);
        $tenant->requestedDomain = $domain;
        $tenant->save();

        $admin = User::withoutTenancy()->where('email', $adminEmail)->firstOrFail();
        $admin->assignRole('admin');

        return $tenant->fresh();
    }

    private function adminOf(Tenant $tenant): User
    {
        return User::withoutTenancy()
            ->where('tenant_id', $tenant->getTenantKey())
            ->where('email', $tenant->admin_email)
            ->firstOrFail();
    }

    public function test_central_domain_still_renders_saas_landing_page(): void
    {
        $centralHost = (string) config('tenancy.central_domains.0', '127.0.0.1');

        $this->get("http://{$centralHost}/")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('LandingPage'));
    }

    public function test_school_landing_serves_images_through_an_extensionless_url(): void
    {
        tenancy()->initialize($this->schoolA);
        Storage::fake('public');
        $logo = 'website/logos/school.png';
        $banner = 'website/heroes/banner.png';
        Storage::disk('public')->put($logo, 'school logo');
        Storage::disk('public')->put($banner, 'school banner');

        SchoolWebsite::query()->updateOrCreate([], [
            'school_name' => $this->schoolA->school_name,
            'logo_path' => $logo,
            'hero_image_path' => $banner,
        ]);

        $base = 'http://alpha.sch.id';
        $logoUrl = '/school-media/image?file='.rawurlencode($logo);
        $bannerUrl = '/school-media/image?file='.rawurlencode($banner);

        $this->get($base.'/')->assertInertia(fn (Assert $page) => $page
            ->where('website.logo_url', $logoUrl)
            ->where('website.hero_image_url', $bannerUrl));
        $this->get($base.$logoUrl)->assertOk()->assertStreamedContent('school logo');
        $this->get($base.$bannerUrl)->assertOk()->assertStreamedContent('school banner');
    }

    public function test_school_profile_upload_stores_and_serves_real_webp_images(): void
    {
        tenancy()->initialize($this->schoolA);
        Storage::fake('public');
        $base = 'http://alpha.sch.id';
        $endpoint = $base.'/academic/website/profile';
        $payload = [
            'school_name' => $this->schoolA->school_name,
            'logo' => UploadedFile::fake()->image('logo.png'),
            'hero_image' => UploadedFile::fake()->image('banner.jpg'),
        ];

        $this->actingAs(User::factory()->create()->assignRole('siswa'))->post($endpoint, $payload)->assertForbidden();
        $this->actingAs($this->adminOf($this->schoolA))->post($endpoint, $payload)
            ->assertRedirect()->assertSessionHasNoErrors();

        $website = SchoolWebsite::firstOrFail();
        foreach ([$website->logo_path, $website->hero_image_path] as $path) {
            $this->assertStringEndsWith('.webp', $path);
            $image = Storage::disk('public')->get($path);
            $this->assertStringStartsWith('RIFF', $image);
            $this->assertSame('WEBP', substr($image, 8, 4));
            $this->get($base.'/school-media/image?file='.rawurlencode($path))
                ->assertOk()->assertHeader('Content-Type', 'image/webp');
        }
    }

    public function test_custom_domain_serves_isolated_school_landing_page_with_public_news(): void
    {
        tenancy()->initialize($this->schoolA);
        Department::create(['code' => 'RPL', 'name' => 'Rekayasa Perangkat Lunak', 'is_active' => true]);
        SchoolAnnouncement::create([
            'author_id' => $this->adminOf($this->schoolA)->id,
            'title' => 'Juara 1 LKS Nasional',
            'slug' => 'juara-1-lks-nasional',
            'post_type' => 'prestasi',
            'category' => 'kegiatan',
            'visibility' => 'public',
            'target_audience' => 'semua',
            'content' => 'Siswa RPL meraih juara 1 nasional.',
            'is_published' => true,
            'published_at' => now(),
        ]);
        SchoolAnnouncement::create([
            'author_id' => $this->adminOf($this->schoolA)->id,
            'title' => 'Rapat Internal Dewan Guru',
            'slug' => 'rapat-internal-dewan-guru',
            'post_type' => 'pengumuman',
            'category' => 'akademik',
            'visibility' => 'internal',
            'target_audience' => 'guru',
            'content' => 'Khusus guru dan staf.',
            'is_published' => true,
            'published_at' => now(),
        ]);
        tenancy()->end();

        tenancy()->initialize($this->schoolB);
        SchoolAnnouncement::create([
            'author_id' => $this->adminOf($this->schoolB)->id,
            'title' => 'Berita Sekolah Beta',
            'slug' => 'berita-sekolah-beta',
            'post_type' => 'berita',
            'category' => 'kegiatan',
            'visibility' => 'public',
            'target_audience' => 'semua',
            'content' => 'Berita khusus sekolah Beta.',
            'is_published' => true,
            'published_at' => now(),
        ]);
        tenancy()->end();

        // Akses domain sekolah A
        $response = $this->get('http://alpha.sch.id/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Public/SchoolLanding')
                ->where('website.school_name', 'SMK Negeri 1 Alpha')
                ->has('departments', 1)
                ->has('announcements', 1)
                ->where('announcements.0.title', 'Juara 1 LKS Nasional')
            );

        // Pastikan URL asset Vite tidak diarahkan ke /tenancy/assets/build/
        $this->assertStringNotContainsString('/tenancy/assets/build/', (string) $response->getContent());

        // Berita publik sekolah A dapat dibaca, pengumuman internal tidak dapat diakses publik (404)
        $this->get('http://alpha.sch.id/berita/juara-1-lks-nasional')->assertOk();
        $this->get('http://alpha.sch.id/berita/rapat-internal-dewan-guru')->assertNotFound();

        // Berita sekolah B tidak bocor ke domain sekolah A
        $this->get('http://alpha.sch.id/berita/berita-sekolah-beta')->assertNotFound();
    }

    public function test_school_admin_can_update_website_profile_and_manage_news_posts(): void
    {
        $admin = $this->adminOf($this->schoolA);

        $this->actingAs($admin)
            ->post('http://alpha.sch.id/academic/website/profile', [
                'school_name' => 'SMK Negeri 1 Alpha Unggul',
                'npsn' => $this->schoolA->npsn,
                'accreditation' => 'Terakreditasi A+',
                'tagline' => 'Siap Kerja, Santun, Mandiri',
                'hero_title' => 'Portal Resmi SMK Negeri 1 Alpha Unggul',
                'principal_name' => 'Drs. Budi Santoso, M.Pd',
                'vision' => 'Unggul dalam teknologi dan akhlak.',
                'mission' => "Mendidik siswa berkarakter\nMenguasai teknologi modern",
                'primary_color' => '#0066ff',
                'is_published' => true,
            ])->assertRedirect();

        $this->actingAs($admin)
            ->post('http://alpha.sch.id/academic/website/posts', [
                'title' => 'Kegiatan MPLS Tahun Ajaran Baru',
                'post_type' => 'kegiatan',
                'category' => 'kegiatan',
                'visibility' => 'public',
                'target_audience' => 'semua',
                'content' => 'Pelaksanaan MPLS berjalan lancar dan kondusif.',
                'is_published' => true,
                'is_pinned' => true,
            ])->assertRedirect();

        $this->get('http://alpha.sch.id/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Public/SchoolLanding')
                ->where('website.school_name', 'SMK Negeri 1 Alpha Unggul')
                ->where('website.accreditation', 'Terakreditasi A+')
                ->where('announcements.0.title', 'Kegiatan MPLS Tahun Ajaran Baru')
            );

        $this->get('http://alpha.sch.id/berita')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Public/NewsIndex')
                ->has('posts.data', 1)
            );
    }
}
