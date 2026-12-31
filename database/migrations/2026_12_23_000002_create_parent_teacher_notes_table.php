<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('parent_teacher_notes', function (Blueprint $table) {
            $table->id();
            $table->string('tenant_id')->index();
            $table->foreignId('student_id')->constrained('student_profiles')->cascadeOnDelete();
            $table->foreignId('teacher_id')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('parent_note_id')->nullable()->constrained('parent_teacher_notes')->cascadeOnDelete();
            $table->string('sender_role', 20)->default('teacher'); // teacher | parent
            $table->foreignId('sender_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('category', 30)->default('umum'); // akademik | perilaku | kehadiran | umum
            $table->string('subject')->nullable();
            $table->text('message');
            $table->boolean('is_read_by_parent')->default(false);
            $table->boolean('is_read_by_teacher')->default(false);
            $table->timestamp('read_at')->nullable();
            $table->timestamps();

            $table->index(['tenant_id', 'student_id', 'parent_note_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('parent_teacher_notes');
    }
};
