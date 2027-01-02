<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\Classroom;
use App\Models\Department;
use App\Models\Extracurricular;
use App\Models\PpdbBatch;
use App\Models\SchoolAnnouncement;
use App\Models\SchoolGalleryItem;
use App\Models\SchoolWebsite;
use App\Models\StudentProfile;
use App\Models\TeacherProfile;
use App\Models\Tenant;
use App\Services\WebpImage;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class SchoolWebsiteController extends Controller
{
    /**
     * Halaman Landing Page Publik Sekolah (Domain / Subdomain / Custom Domain Sekolah).
     */
    public function landing(): Response
    {
        $website = $this->resolveWebsitePayload();

        $departments = Department::where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'code', 'name', 'description']);

        $activePpdbBatches = PpdbBatch::where('is_active', true)
            ->orderBy('start_date')
            ->get()
            ->filter(fn (PpdbBatch $b): bool => $b->isOpen())
            ->values()
            ->map(fn (PpdbBatch $b): array => [
                'id' => $b->id,
                'name' => $b->name,
                'start_date_formatted' => Carbon::parse($b->start_date)->translatedFormat('d M Y'),
                'end_date_formatted' => Carbon::parse($b->end_date)->translatedFormat('d M Y'),
                'quota' => $b->quota,
            ])
            ->all();

        $announcements = SchoolAnnouncement::with('author')
            ->where('visibility', 'public')
            ->where('is_published', true)
            ->orderByDesc('is_pinned')
            ->orderByDesc('published_at')
            ->orderByDesc('id')
            ->limit(6)
            ->get()
            ->map(fn (SchoolAnnouncement $post): array => $this->transformPublicPost($post));

        $achievements = SchoolAnnouncement::with('author')
            ->where('visibility', 'public')
            ->where('is_published', true)
            ->where('post_type', 'prestasi')
            ->orderByDesc('published_at')
            ->orderByDesc('id')
            ->limit(4)
            ->get()
            ->map(fn (SchoolAnnouncement $post): array => $this->transformPublicPost($post));

        $achievementsCount = SchoolAnnouncement::where('visibility', 'public')
            ->where('is_published', true)
            ->where('post_type', 'prestasi')
            ->count();

        $upcomingAgenda = SchoolAnnouncement::where('visibility', 'public')
            ->where('is_published', true)
            ->whereNotNull('event_date')
            ->whereDate('event_date', '>=', now()->toDateString())
            ->orderBy('event_date')
            ->limit(4)
            ->get()
            ->map(fn (SchoolAnnouncement $post): array => [
                'id' => $post->id,
                'title' => $post->title,
                'slug' => $post->slug,
                'event_date_formatted' => $post->event_date?->translatedFormat('d M Y') ?? '-',
                'event_day' => $post->event_date?->format('d') ?? '--',
                'event_month' => $post->event_date?->translatedFormat('M') ?? '',
                'post_type' => $post->post_type ?: 'pengumuman',
            ])
            ->values();

        $extracurriculars = Extracurricular::where('is_active', true)
            ->withCount('members')
            ->orderBy('name')
            ->limit(8)
            ->get(['id', 'name', 'code', 'coach_name', 'schedule', 'description']);

        $galleryItems = collect();
        SchoolGalleryItem::where('is_published', true)
            ->latest('id')
            ->limit(12)
            ->get()
            ->each(function (SchoolGalleryItem $item) use ($galleryItems): void {
                $url = $this->mediaUrl($item->image_path);
                if ($url) {
                    $galleryItems->push([
                        'title' => $item->title,
                        'category' => ucfirst($item->category),
                        'image_url' => $url,
                    ]);
                }
            });

        if ($galleryItems->count() < 8 && ! empty($website['hero_image_url'])) {
            $galleryItems->push([
                'title' => $website['school_name'],
                'category' => 'Lingkungan Sekolah',
                'image_url' => $website['hero_image_url'],
            ]);
        }
        if ($galleryItems->count() < 8) {
            SchoolAnnouncement::where('visibility', 'public')
                ->where('is_published', true)
                ->whereNotNull('cover_image')
                ->orderByDesc('published_at')
                ->limit(8)
                ->get()
                ->each(function (SchoolAnnouncement $post) use ($galleryItems): void {
                    $url = $this->mediaUrl($post->cover_image);
                    if ($url) {
                        $galleryItems->push([
                            'title' => $post->title,
                            'category' => ucfirst($post->post_type ?: 'kegiatan'),
                            'image_url' => $url,
                        ]);
                    }
                });
        }

        $stats = [
            'students_count' => StudentProfile::count(),
            'teachers_count' => TeacherProfile::count(),
            'departments_count' => $departments->count(),
            'classrooms_count' => Classroom::count(),
            'achievements_count' => $achievementsCount,
            'extracurriculars_count' => $extracurriculars->count(),
        ];

        return Inertia::render('Public/SchoolLanding', [
            'website' => $website,
            'stats' => $stats,
            'departments' => $departments,
            'extracurriculars' => $extracurriculars,
            'activePpdbBatches' => $activePpdbBatches,
            'announcements' => $announcements,
            'achievements' => $achievements,
            'upcomingAgenda' => $upcomingAgenda,
            'gallery' => $galleryItems->take(8)->values()->all(),
            'canLogin' => Route::has('login'),
        ]);
    }

    /**
     * Daftar Semua Berita, Kegiatan, Prestasi & Pengumuman Publik Sekolah.
     */
    public function newsIndex(Request $request): Response
    {
        $website = $this->resolveWebsitePayload();
        $postType = (string) $request->input('type', '');
        $search = (string) $request->input('search', '');

        $query = SchoolAnnouncement::with('author')
            ->where('visibility', 'public')
            ->where('is_published', true);

        if ($postType !== '' && in_array($postType, ['berita', 'kegiatan', 'prestasi', 'pengumuman'], true)) {
            $query->where('post_type', $postType);
        }

        if ($search !== '') {
            $query->where(function ($q) use ($search): void {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('excerpt', 'like', "%{$search}%")
                    ->orWhere('content', 'like', "%{$search}%");
            });
        }

        $posts = $query->orderByDesc('is_pinned')
            ->orderByDesc('published_at')
            ->orderByDesc('id')
            ->paginate(9)
            ->withQueryString();

        $posts->getCollection()->transform(
            fn (SchoolAnnouncement $post): array => $this->transformPublicPost($post)
        );

        return Inertia::render('Public/NewsIndex', [
            'website' => $website,
            'posts' => $posts,
            'filters' => [
                'type' => $postType,
                'search' => $search,
            ],
            'canLogin' => Route::has('login'),
        ]);
    }

    /**
     * Halaman Detail Berita / Kegiatan / Pengumuman Sekolah.
     */
    public function newsShow(string $slug): Response
    {
        $website = $this->resolveWebsitePayload();

        $post = SchoolAnnouncement::with('author')
            ->where('visibility', 'public')
            ->where('is_published', true)
            ->where('slug', $slug)
            ->firstOrFail();

        $relatedPosts = SchoolAnnouncement::with('author')
            ->where('visibility', 'public')
            ->where('is_published', true)
            ->where('id', '!=', $post->id)
            ->orderByDesc('published_at')
            ->orderByDesc('id')
            ->limit(3)
            ->get()
            ->map(fn (SchoolAnnouncement $item): array => $this->transformPublicPost($item));

        return Inertia::render('Public/NewsShow', [
            'website' => $website,
            'post' => $this->transformPublicPost($post, true),
            'relatedPosts' => $relatedPosts,
            'canLogin' => Route::has('login'),
        ]);
    }

    /**
     * Sajikan Berkas Media Publik Website Sekolah secara Aman Lintas Tenant.
     */
    public function media(Request $request, string $path): StreamedResponse
    {
        if ($path === 'image') {
            $path = $request->query('file');
        }

        if (! is_string($path) || str_contains($path, '..') || ! preg_match('~^website/[a-zA-Z0-9/_.-]+$~D', $path)) {
            abort(404);
        }

        if (! Storage::disk('public')->exists($path)) {
            abort(404);
        }

        return Storage::disk('public')->response($path);
    }

    /**
     * Halaman CMS Admin Sekolah: Kelola Profil Website, Info Domain & Berita/Pengumuman.
     */
    public function adminIndex(Request $request): Response
    {
        $website = $this->resolveWebsitePayload();
        $tenant = tenant();
        $domains = $tenant instanceof Tenant
            ? $tenant->domains()->pluck('domain')->all()
            : [$request->getHost()];

        $posts = SchoolAnnouncement::with('author')
            ->orderByDesc('is_pinned')
            ->orderByDesc('id')
            ->get()
            ->map(fn (SchoolAnnouncement $post): array => [
                'id' => $post->id,
                'title' => $post->title,
                'slug' => $post->slug,
                'post_type' => $post->post_type ?: 'pengumuman',
                'category' => $post->category,
                'visibility' => $post->visibility,
                'target_audience' => $post->target_audience,
                'excerpt' => $post->excerpt ?? '',
                'content' => $post->content,
                'cover_image_url' => $this->mediaUrl($post->cover_image),
                'event_date' => $post->event_date?->format('Y-m-d') ?? '',
                'event_date_formatted' => $post->event_date?->translatedFormat('d M Y'),
                'is_pinned' => (bool) $post->is_pinned,
                'is_published' => (bool) $post->is_published,
                'author_name' => $post->author?->name ?? 'Humas Sekolah',
                'published_at_formatted' => ($post->published_at ?? $post->created_at)?->translatedFormat('d M Y, H:i') ?? '-',
            ]);

        $stats = [
            'total_posts' => $posts->count(),
            'public_posts' => $posts->where('visibility', 'public')->where('is_published', true)->count(),
            'internal_posts' => $posts->where('visibility', 'internal')->count(),
            'news_count' => $posts->whereIn('post_type', ['berita', 'kegiatan', 'prestasi'])->count(),
        ];

        $galleryItems = SchoolGalleryItem::latest('id')
            ->get()
            ->map(fn (SchoolGalleryItem $item): array => [
                'id' => $item->id,
                'title' => $item->title,
                'category' => $item->category,
                'image_url' => $this->mediaUrl($item->image_path),
                'is_published' => (bool) $item->is_published,
            ]);

        return Inertia::render('Academic/Website/Index', [
            'website' => $website,
            'domains' => $domains,
            'vpsIp' => (string) (config('app.vps_ip') ?: $request->server('SERVER_ADDR') ?: '38.47.176.199'),
            'posts' => $posts,
            'galleryItems' => $galleryItems,
            'stats' => $stats,
        ]);
    }

    /**
     * Simpan Pembaruan Profil Website & Identitas Sekolah.
     */
    public function updateProfile(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'school_name' => ['required', 'string', 'max:180'],
            'npsn' => ['nullable', 'string', 'max:30'],
            'accreditation' => ['nullable', 'string', 'max:30'],
            'tagline' => ['nullable', 'string', 'max:255'],
            'hero_title' => ['nullable', 'string', 'max:255'],
            'hero_subtitle' => ['nullable', 'string', 'max:2000'],
            'principal_name' => ['nullable', 'string', 'max:150'],
            'principal_title' => ['nullable', 'string', 'max:100'],
            'principal_greeting' => ['nullable', 'string', 'max:5000'],
            'vision' => ['nullable', 'string', 'max:3000'],
            'mission' => ['nullable', 'string', 'max:5000'],
            'address' => ['nullable', 'string', 'max:1000'],
            'phone' => ['nullable', 'string', 'max:50'],
            'whatsapp' => ['nullable', 'string', 'max:50'],
            'email' => ['nullable', 'email', 'max:120'],
            'instagram_url' => ['nullable', 'string', 'max:255'],
            'youtube_url' => ['nullable', 'string', 'max:255'],
            'maps_embed_url' => ['nullable', 'string', 'max:2000'],
            'primary_color' => ['nullable', 'string', 'max:20'],
            'is_published' => ['boolean'],
            'logo' => ['nullable', 'image', 'max:2048'],
            'hero_image' => ['nullable', 'image', 'max:4096'],
            'principal_photo' => ['nullable', 'image', 'max:3072'],
        ]);

        $website = SchoolWebsite::first() ?? new SchoolWebsite;

        $data = collect($validated)->except(['logo', 'hero_image', 'principal_photo'])->all();

        $imageMap = [
            'logo' => ['column' => 'logo_path', 'folder' => 'website/logos'],
            'hero_image' => ['column' => 'hero_image_path', 'folder' => 'website/heroes'],
            'principal_photo' => ['column' => 'principal_photo_path', 'folder' => 'website/principals'],
        ];

        $oldPaths = [];
        foreach ($imageMap as $input => $meta) {
            if ($request->hasFile($input)) {
                $oldPath = $website->{$meta['column']};
                if (is_string($oldPath) && $oldPath !== '') {
                    $oldPaths[] = $oldPath;
                }
                $data[$meta['column']] = WebpImage::storeUpload($request->file($input), $meta['folder'], 'public', $input);
            }
        }

        $website->fill($data);
        $website->save();
        Storage::disk('public')->delete($oldPaths);

        return back()->with('status', 'Profil website sekolah berhasil diperbarui!');
    }

    /**
     * Buat Berita, Kegiatan, Prestasi, atau Pengumuman Baru.
     */
    public function storePost(Request $request): RedirectResponse
    {
        $validated = $this->validatePost($request);

        $coverPath = null;
        if ($request->hasFile('cover_image')) {
            $coverPath = WebpImage::storeUpload($request->file('cover_image'), 'website/news', 'public', 'cover_image');
        }

        $isPublished = (bool) ($validated['is_published'] ?? true);

        SchoolAnnouncement::create([
            'author_id' => $request->user()->id,
            'title' => $validated['title'],
            'slug' => $this->generateUniqueSlug($validated['title']),
            'post_type' => $validated['post_type'],
            'category' => $validated['category'],
            'visibility' => $validated['visibility'],
            'target_audience' => $validated['target_audience'],
            'excerpt' => ($validated['excerpt'] ?? null) ?: Str::limit(strip_tags($validated['content']), 160),
            'content' => $validated['content'],
            'cover_image' => $coverPath,
            'event_date' => ($validated['event_date'] ?? null) ?: null,
            'is_pinned' => (bool) ($validated['is_pinned'] ?? false),
            'is_published' => $isPublished,
            'published_at' => $isPublished ? now() : null,
        ]);

        return back()->with('status', "Publikasi '{$validated['title']}' berhasil disimpan!");
    }

    /**
     * Perbarui Berita / Kegiatan / Pengumuman.
     */
    public function updatePost(Request $request, int|string $id): RedirectResponse
    {
        $post = SchoolAnnouncement::findOrFail($id);
        $validated = $this->validatePost($request);

        $oldCoverPath = $post->cover_image;
        $coverPath = $oldCoverPath;
        if ($request->hasFile('cover_image')) {
            $coverPath = WebpImage::storeUpload($request->file('cover_image'), 'website/news', 'public', 'cover_image');
        }

        $isPublished = (bool) ($validated['is_published'] ?? true);
        $slug = $post->slug ?: $this->generateUniqueSlug($validated['title'], $post->id);
        if ($post->title !== $validated['title']) {
            $slug = $this->generateUniqueSlug($validated['title'], $post->id);
        }

        $post->update([
            'title' => $validated['title'],
            'slug' => $slug,
            'post_type' => $validated['post_type'],
            'category' => $validated['category'],
            'visibility' => $validated['visibility'],
            'target_audience' => $validated['target_audience'],
            'excerpt' => ($validated['excerpt'] ?? null) ?: Str::limit(strip_tags($validated['content']), 160),
            'content' => $validated['content'],
            'cover_image' => $coverPath,
            'event_date' => ($validated['event_date'] ?? null) ?: null,
            'is_pinned' => (bool) ($validated['is_pinned'] ?? false),
            'is_published' => $isPublished,
            'published_at' => $isPublished ? ($post->published_at ?? now()) : null,
        ]);

        if ($oldCoverPath && $oldCoverPath !== $coverPath) {
            Storage::disk('public')->delete($oldCoverPath);
        }

        return back()->with('status', "Publikasi '{$post->title}' berhasil diperbarui!");
    }

    /**
     * Hapus Berita / Kegiatan / Pengumuman.
     */
    public function destroyPost(int|string $id): RedirectResponse
    {
        $post = SchoolAnnouncement::findOrFail($id);
        if (is_string($post->cover_image) && $post->cover_image !== '' && Storage::disk('public')->exists($post->cover_image)) {
            Storage::disk('public')->delete($post->cover_image);
        }
        $title = $post->title;
        $post->delete();

        return back()->with('status', "Publikasi '{$title}' berhasil dihapus.");
    }

    /**
     * Validasi Input CMS Berita & Pengumuman.
     *
     * @return array<string, mixed>
     */
    private function validatePost(Request $request): array
    {
        return $request->validate([
            'title' => ['required', 'string', 'max:180'],
            'post_type' => ['required', 'in:berita,kegiatan,prestasi,pengumuman'],
            'category' => ['required', 'in:akademik,keuangan,kegiatan,penting'],
            'visibility' => ['required', 'in:public,internal'],
            'target_audience' => ['required', 'in:semua,siswa,guru,orang_tua'],
            'excerpt' => ['nullable', 'string', 'max:500'],
            'content' => ['required', 'string', 'max:20000'],
            'event_date' => ['nullable', 'date'],
            'is_pinned' => ['boolean'],
            'is_published' => ['boolean'],
            'cover_image' => ['nullable', 'image', 'max:4096'],
        ]);
    }

    private function generateUniqueSlug(string $title, ?int $ignoreId = null): string
    {
        $base = Str::slug($title) ?: 'berita-sekolah';
        $slug = $base;
        $counter = 1;

        while (
            SchoolAnnouncement::where('slug', $slug)
                ->when($ignoreId, fn ($q, $id) => $q->where('id', '!=', $id))
                ->exists()
        ) {
            $slug = $base.'-'.$counter;
            $counter++;
        }

        return $slug;
    }

    /**
     * Susun Profil Website Sekolah dengan Nilai Bawaan dari Tenant / Aplikasi.
     *
     * @return array<string, mixed>
     */
    private function resolveWebsitePayload(): array
    {
        $record = SchoolWebsite::first();
        $tenant = tenant();

        $defaultSchoolName = ($tenant instanceof Tenant ? $tenant->school_name : null)
            ?: (string) config('app.name', 'Portal Resmi Sekolah');
        $defaultNpsn = $tenant instanceof Tenant ? $tenant->npsn : null;
        $defaultPhone = $tenant instanceof Tenant ? $tenant->admin_phone : null;
        $defaultEmail = $tenant instanceof Tenant ? $tenant->admin_email : null;

        return [
            'school_name' => $record?->school_name ?: $defaultSchoolName,
            'npsn' => $record?->npsn ?: $defaultNpsn,
            'accreditation' => $record?->accreditation ?: 'Terakreditasi A',
            'tagline' => $record?->tagline ?: 'Mewujudkan Generasi Unggul, Berkarakter, dan Siap Masa Depan',
            'hero_title' => $record?->hero_title ?: "Selamat Datang di Portal Resmi {$defaultSchoolName}",
            'hero_subtitle' => $record?->hero_subtitle ?: 'Sistem informasi terpadu untuk layanan akademik, PPDB online, berita kegiatan sekolah, serta portal siswa dan orang tua.',
            'logo_url' => $this->mediaUrl($record?->logo_path),
            'hero_image_url' => $this->mediaUrl($record?->hero_image_path),
            'principal_name' => $record?->principal_name ?: ($tenant instanceof Tenant ? $tenant->admin_name : 'Kepala Sekolah'),
            'principal_title' => $record?->principal_title ?: 'Kepala Sekolah',
            'principal_photo_url' => $this->mediaUrl($record?->principal_photo_path),
            'principal_greeting' => $record?->principal_greeting ?: "Assalamu'alaikum Warahmatullahi Wabarakatuh. Selamat datang di portal informasi resmi {$defaultSchoolName}. Melalui website dan sistem akademik terpadu ini, kami berkomitmen menghadirkan layanan pendidikan yang transparan, adaptif, dan berkualitas bagi peserta didik serta orang tua.",
            'vision' => $record?->vision ?: 'Menjadi lembaga pendidikan unggulan yang berlandaskan iman, ilmu pengetahuan, teknologi, dan karakter mulia.',
            'mission' => $record?->mission ?: "Menyelenggarakan pembelajaran aktif dan inovatif berbasis Kurikulum Merdeka.\nMembentuk karakter disiplin, jujur, serta berdaya saing global.\nMengoptimalkan layanan digital sekolah untuk transparansi akademik kepada orang tua.",
            'address' => $record?->address ?: 'Jl. Pendidikan No. 1, Indonesia',
            'phone' => $record?->phone ?: $defaultPhone,
            'whatsapp' => $record?->whatsapp ?: $defaultPhone,
            'email' => $record?->email ?: $defaultEmail,
            'instagram_url' => $record?->instagram_url,
            'youtube_url' => $record?->youtube_url,
            'maps_embed_url' => $record?->maps_embed_url,
            'primary_color' => $record?->primary_color ?: '#0066ff',
            'is_published' => $record ? (bool) $record->is_published : true,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function transformPublicPost(SchoolAnnouncement $post, bool $includeContent = false): array
    {
        $payload = [
            'id' => $post->id,
            'title' => $post->title,
            'slug' => $post->slug ?: (string) $post->id,
            'post_type' => $post->post_type ?: 'pengumuman',
            'category' => $post->category,
            'excerpt' => $post->excerpt ?: Str::limit(strip_tags($post->content), 150),
            'cover_image_url' => $this->mediaUrl($post->cover_image),
            'event_date_formatted' => $post->event_date?->translatedFormat('d M Y'),
            'is_pinned' => (bool) $post->is_pinned,
            'author_name' => $post->author?->name ?? 'Humas Sekolah',
            'published_at_formatted' => ($post->published_at ?? $post->created_at)?->translatedFormat('d M Y') ?? '-',
        ];

        if ($includeContent) {
            $payload['content'] = $post->content;
        }

        return $payload;
    }

    /**
     * Upload Foto Galeri Fasilitas / Kegiatan Sekolah.
     */
    public function storeGalleryItem(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:160'],
            'category' => ['required', 'in:fasilitas,kegiatan,prestasi,lingkungan'],
            'image' => ['required', 'image', 'max:4096'],
        ]);

        $path = WebpImage::storeUpload($request->file('image'), 'website/gallery', 'public', 'image');

        $tenantId = (function_exists('tenant') && tenant())
            ? (string) tenant('id')
            : (auth()->user()?->tenant_id ? (string) auth()->user()->tenant_id : null);

        SchoolGalleryItem::create([
            'tenant_id' => $tenantId,
            'title' => $validated['title'],
            'category' => $validated['category'],
            'image_path' => $path,
            'is_published' => true,
        ]);

        return back()->with('status', 'Foto galeri berhasil diunggah!');
    }

    /**
     * Hapus Foto Galeri Sekolah.
     */
    public function destroyGalleryItem(int|string $id): RedirectResponse
    {
        $tenantId = (function_exists('tenant') && tenant())
            ? (string) tenant('id')
            : (auth()->user()?->tenant_id ? (string) auth()->user()->tenant_id : null);

        $item = SchoolGalleryItem::query()
            ->when($tenantId, fn ($q) => $q->where('tenant_id', $tenantId))
            ->where('id', $id)
            ->firstOrFail();

        if ($item->image_path !== '') {
            Storage::disk('public')->delete($item->image_path);
        }

        $item->delete();

        return back()->with('status', 'Foto galeri berhasil dihapus.');
    }

    private function mediaUrl(?string $path): ?string
    {
        if (! $path) {
            return null;
        }

        // Keep the extension out of the URI path so Nginx sends it to Laravel.
        return route('school.media', ['path' => 'image', 'file' => $path], false);
    }
}
