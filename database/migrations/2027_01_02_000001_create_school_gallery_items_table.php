<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('school_gallery_items', function (Blueprint $table) {
            $table->id();
            $table->string('tenant_id')->index();
            $table->string('title', 160);
            $table->string('category', 60)->default('fasilitas'); // fasilitas | kegiatan | prestasi | lingkungan
            $table->string('image_path');
            $table->boolean('is_published')->default(true);
            $table->timestamps();

            $table->index(['tenant_id', 'is_published', 'id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('school_gallery_items');
    }
};
