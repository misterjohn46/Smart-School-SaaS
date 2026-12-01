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
        // 1. Master Capaian Pembelajaran (CP) per Mapel & Fase
        Schema::create('curriculum_outcomes', function (Blueprint $table) {
            $table->id();
            $table->string('tenant_id')->nullable()->index('curriculum_outcomes_tenant_id_index');
            $table->foreignId('subject_id')->constrained('subjects')->cascadeOnDelete();
            $table->string('phase', 10)->default('E'); // Fase A, B, C, D, E, F
            $table->string('code', 30);
            $table->string('element', 150);
            $table->text('description');
            $table->boolean('is_active')->default(true);
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['subject_id', 'phase'], 'curriculum_outcomes_subject_phase_idx');
        });

        // 2. Bank Tujuan Pembelajaran (TP) yang Terurut sebagai Alur Tujuan Pembelajaran (ATP)
        Schema::create('learning_objectives', function (Blueprint $table) {
            $table->id();
            $table->string('tenant_id')->nullable()->index('learning_objectives_tenant_id_index');
            $table->foreignId('curriculum_outcome_id')->nullable()->constrained('curriculum_outcomes')->nullOnDelete();
            $table->foreignId('academic_year_id')->nullable()->constrained('academic_years')->nullOnDelete();
            $table->foreignId('subject_id')->constrained('subjects')->cascadeOnDelete();
            $table->foreignId('grade_level_id')->nullable()->constrained('grade_levels')->nullOnDelete();
            $table->enum('semester', ['ganjil', 'genap'])->default('ganjil');
            $table->string('code', 30);
            $table->text('description');
            $table->text('kktp_criteria')->nullable();
            $table->unsignedSmallInteger('sequence_order')->default(1);
            $table->unsignedSmallInteger('jp_allocation')->default(2);
            $table->boolean('is_active')->default(true);
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(
                ['subject_id', 'grade_level_id', 'semester', 'sequence_order'],
                'learning_objectives_atp_order_idx'
            );
        });

        // 3. Relasi Many-to-Many Jurnal Mengajar <-> TP/ATP
        Schema::create('teaching_journal_objectives', function (Blueprint $table) {
            $table->id();
            $table->foreignId('teaching_journal_id')->constrained('teaching_journals')->cascadeOnDelete();
            $table->foreignId('learning_objective_id')->constrained('learning_objectives')->cascadeOnDelete();
            $table->timestamps();

            $table->unique(['teaching_journal_id', 'learning_objective_id'], 'journal_objective_unique');
        });

        // 4. Perluasan Kolom Pedagogis Kurikulum Merdeka pada Jurnal Mengajar
        Schema::table('teaching_journals', function (Blueprint $table) {
            $table->foreignId('learning_material_id')->nullable()->after('lesson_schedule_id')->constrained('learning_materials')->nullOnDelete();
            $table->unsignedSmallInteger('meeting_number')->nullable()->after('time_slot');
            $table->unsignedSmallInteger('jp_count')->default(2)->after('meeting_number');
            $table->string('assessment_type', 40)->nullable()->after('learning_activity');
            $table->string('kktp_status', 40)->nullable()->after('assessment_type');
            $table->text('teacher_reflection')->nullable()->after('class_notes');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('teaching_journals', function (Blueprint $table) {
            $table->dropConstrainedForeignId('learning_material_id');
            $table->dropColumn([
                'meeting_number',
                'jp_count',
                'assessment_type',
                'kktp_status',
                'teacher_reflection',
            ]);
        });

        Schema::dropIfExists('teaching_journal_objectives');
        Schema::dropIfExists('learning_objectives');
        Schema::dropIfExists('curriculum_outcomes');
    }
};
