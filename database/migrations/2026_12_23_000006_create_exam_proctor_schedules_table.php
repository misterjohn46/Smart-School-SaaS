<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('exam_proctor_schedules', function (Blueprint $table) {
            $table->id();
            $table->string('tenant_id')->index();
            $table->foreignId('cbt_exam_id')->nullable()->constrained('cbt_exams')->nullOnDelete();
            $table->string('exam_name');
            $table->string('room_name', 100);
            $table->string('session_label', 40)->default('Sesi 1');
            $table->date('exam_date');
            $table->string('start_time', 10); // HH:MM
            $table->string('end_time', 10); // HH:MM
            $table->foreignId('proctor_one_user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('proctor_two_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->boolean('proctor_one_present')->default(false);
            $table->boolean('proctor_two_present')->default(false);
            $table->string('status', 20)->default('scheduled'); // scheduled | active | completed | cancelled
            $table->text('notes')->nullable();
            $table->timestamp('wa_notified_at')->nullable();
            $table->foreignId('created_by_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['tenant_id', 'exam_date', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('exam_proctor_schedules');
    }
};
