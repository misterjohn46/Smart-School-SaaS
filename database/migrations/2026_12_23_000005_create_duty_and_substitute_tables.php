<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('duty_schedules', function (Blueprint $table) {
            $table->id();
            $table->string('tenant_id')->index();
            $table->foreignId('teacher_user_id')->constrained('users')->cascadeOnDelete();
            $table->string('day_of_week', 20); // senin | selasa | rabu | kamis | jumat | sabtu
            $table->string('shift_label', 40)->default('Pagi');
            $table->string('location')->nullable();
            $table->text('notes')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index(['tenant_id', 'day_of_week', 'is_active']);
        });

        Schema::create('substitute_assignments', function (Blueprint $table) {
            $table->id();
            $table->string('tenant_id')->index();
            $table->foreignId('lesson_schedule_id')->nullable()->constrained('lesson_schedules')->nullOnDelete();
            $table->date('date');
            $table->foreignId('absent_teacher_user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('substitute_teacher_user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('classroom_id')->nullable()->constrained('classrooms')->nullOnDelete();
            $table->foreignId('subject_id')->nullable()->constrained('subjects')->nullOnDelete();
            $table->string('time_slot', 60)->nullable();
            $table->string('reason')->nullable();
            $table->string('status', 20)->default('assigned'); // assigned | confirmed | completed | cancelled
            $table->timestamp('wa_notified_at')->nullable();
            $table->foreignId('created_by_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['tenant_id', 'date', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('substitute_assignments');
        Schema::dropIfExists('duty_schedules');
    }
};
