<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('correspondence_letters', function (Blueprint $table) {
            $table->id();
            $table->string('tenant_id')->index();
            $table->string('direction', 20)->default('outbound')->index(); // inbound | outbound
            $table->string('category', 60)->default('umum'); // umum | keterangan_siswa | surat_tugas | undangan | pindah | sk
            $table->string('reference_number', 100);
            $table->string('subject');
            $table->string('counterparty_name'); // pengirim (inbound) atau tujuan (outbound)
            $table->date('letter_date');
            $table->date('received_date')->nullable();
            $table->text('body')->nullable();
            $table->string('status', 30)->default('draft')->index(); // draft | pending_approval | approved | dispatched | archived
            $table->string('priority', 20)->default('normal'); // normal | important | urgent

            // Disposisi (untuk surat masuk)
            $table->foreignId('disposition_to_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->text('disposition_note')->nullable();
            $table->timestamp('disposition_at')->nullable();
            $table->timestamp('completed_at')->nullable();

            // Persetujuan & Penandatangan (untuk surat keluar)
            $table->foreignId('student_id')->nullable()->constrained('student_profiles')->nullOnDelete();
            $table->foreignId('approved_by_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('approved_at')->nullable();
            $table->string('signer_name')->nullable();
            $table->string('signer_title')->nullable();

            // Arsip privat & Verifikasi Publik
            $table->string('attachment_path')->nullable();
            $table->string('attachment_name')->nullable();
            $table->string('verification_token', 32)->unique();
            $table->foreignId('created_by_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['tenant_id', 'direction', 'letter_date']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('correspondence_letters');
    }
};
