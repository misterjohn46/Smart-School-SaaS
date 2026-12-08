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
        Schema::create('school_guestbook_entries', function (Blueprint $table) {
            $table->id();
            $table->string('tenant_id')->nullable()->index('guestbook_tenant_id_index');
            $table->string('visitor_code', 40)->index('guestbook_visitor_code_index');
            $table->string('full_name', 150);
            $table->enum('visitor_type', [
                'wali_murid',
                'tamu_dinas',
                'mitra_industri',
                'calon_siswa',
                'alumni',
                'tamu_umum',
            ])->default('tamu_umum');
            $table->string('institution', 180)->nullable();
            $table->string('phone', 40)->nullable();
            $table->string('identity_number', 60)->nullable();
            $table->string('vehicle_plate', 30)->nullable();
            $table->string('host_name', 150);
            $table->foreignId('host_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->text('purpose');
            $table->string('badge_number', 30)->nullable();
            $table->string('photo_path', 255)->nullable();
            $table->longText('signature')->nullable();
            $table->enum('status', ['checked_in', 'checked_out'])->default('checked_in');
            $table->timestamp('checked_in_at');
            $table->timestamp('checked_out_at')->nullable();
            $table->foreignId('recorded_by_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('checked_out_by_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->unique(['tenant_id', 'visitor_code'], 'guestbook_tenant_visitor_code_unique');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('school_guestbook_entries');
    }
};
