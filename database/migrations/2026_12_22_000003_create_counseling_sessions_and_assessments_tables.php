<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('counseling_sessions', function (Blueprint $table): void {
            $table->id();
            $table->string('tenant_id')->nullable()->index();
            $table->foreignId('student_profile_id')->nullable()->constrained('student_profiles')->nullOnDelete();
            $table->foreignId('counselor_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('session_number', 50);
            $table->string('session_type', 30)->index(); // individu | kelompok | karir | akademik | sosial
            $table->date('session_date')->index();
            $table->string('start_time', 10)->nullable();
            $table->string('location', 120)->nullable();
            $table->string('participants_summary', 255)->nullable();
            $table->string('topic', 200);
            $table->text('summary');
            $table->text('recommendations')->nullable();
            $table->date('follow_up_date')->nullable();
            $table->boolean('is_confidential')->default(true);
            $table->string('status', 30)->default('scheduled')->index(); // scheduled | completed | follow_up | cancelled
            $table->timestamps();
        });

        Schema::create('student_interest_assessments', function (Blueprint $table): void {
            $table->id();
            $table->string('tenant_id')->nullable()->index();
            $table->foreignId('student_profile_id')->constrained('student_profiles')->cascadeOnDelete();
            $table->foreignId('counselor_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->date('assessment_date')->index();
            $table->string('assessment_tool', 100)->default('RIASEC / Holland');
            $table->string('dominant_code', 30)->nullable();
            $table->json('scores')->nullable(); // {"R":80,"I":70,"A":60,"S":50,"E":40,"C":30}
            $table->text('interests')->nullable();
            $table->text('talents')->nullable();
            $table->text('career_recommendations')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('student_interest_assessments');
        Schema::dropIfExists('counseling_sessions');
    }
};
