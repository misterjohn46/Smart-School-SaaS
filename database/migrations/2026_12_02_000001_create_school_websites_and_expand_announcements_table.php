<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // 1. Profil Website & Landing Page per Sekolah (Tenant)
        Schema::create('school_websites', function (Blueprint $table) {
            $table->id();
            $table->string('tenant_id')->nullable()->index('school_websites_tenant_id_index');
            $table->string('school_name', 180)->nullable();
            $table->string('npsn', 30)->nullable();
            $table->string('accreditation', 30)->nullable();
            $table->string('tagline', 255)->nullable();
            $table->string('hero_title', 255)->nullable();
            $table->text('hero_subtitle')->nullable();
            $table->string('logo_path', 255)->nullable();
            $table->string('hero_image_path', 255)->nullable();
            $table->string('principal_name', 150)->nullable();
            $table->string('principal_title', 100)->nullable();
            $table->string('principal_photo_path', 255)->nullable();
            $table->text('principal_greeting')->nullable();
            $table->text('vision')->nullable();
            $table->text('mission')->nullable();
            $table->text('address')->nullable();
            $table->string('phone', 50)->nullable();
            $table->string('whatsapp', 50)->nullable();
            $table->string('email', 120)->nullable();
            $table->string('instagram_url', 255)->nullable();
            $table->string('youtube_url', 255)->nullable();
            $table->text('maps_embed_url')->nullable();
            $table->string('primary_color', 20)->default('#0066ff');
            $table->boolean('is_published')->default(true);
            $table->timestamps();
        });

        // 2. Perluasan Tabel Pengumuman agar Mendukung Berita, Kegiatan & Prestasi Publik
        Schema::table('school_announcements', function (Blueprint $table) {
            $table->string('slug', 220)->nullable()->after('title')->index('school_announcements_slug_index');
            $table->string('post_type', 30)->default('pengumuman')->after('slug'); // berita, kegiatan, prestasi, pengumuman
            $table->text('excerpt')->nullable()->after('post_type');
            $table->string('cover_image', 255)->nullable()->after('content');
            $table->enum('visibility', ['public', 'internal'])->default('internal')->after('target_audience');
            $table->date('event_date')->nullable()->after('visibility');
            $table->timestamp('published_at')->nullable()->after('is_published');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('school_announcements', function (Blueprint $table) {
            $table->dropIndex('school_announcements_slug_index');
            $table->dropColumn([
                'slug',
                'post_type',
                'excerpt',
                'cover_image',
                'visibility',
                'event_date',
                'published_at',
            ]);
        });

        Schema::dropIfExists('school_websites');
    }
};
