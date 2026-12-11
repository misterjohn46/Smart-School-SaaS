<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('student_profiles', function (Blueprint $table) {
            $table->string('nis', 30)->nullable()->after('classroom_id');
            $table->string('religion', 30)->nullable()->after('birth_date');
            $table->string('citizenship', 40)->default('Indonesia')->after('religion');
            $table->unsignedTinyInteger('child_order')->nullable()->after('citizenship');
            $table->unsignedTinyInteger('siblings_count')->nullable()->after('child_order');
            $table->string('blood_type', 5)->nullable()->after('siblings_count');
            $table->unsignedSmallInteger('height_cm')->nullable()->after('blood_type');
            $table->unsignedSmallInteger('weight_kg')->nullable()->after('height_cm');

            $table->string('previous_school', 150)->nullable()->after('weight_kg');
            $table->string('previous_diploma_number', 60)->nullable()->after('previous_school');
            $table->date('admission_date')->nullable()->after('previous_diploma_number');
            $table->string('admission_classroom', 50)->nullable()->after('admission_date');

            $table->string('father_name', 150)->nullable()->after('parent_phone_wa');
            $table->string('father_nik', 20)->nullable()->after('father_name');
            $table->string('father_education', 50)->nullable()->after('father_nik');
            $table->string('father_occupation', 80)->nullable()->after('father_education');
            $table->string('father_income', 60)->nullable()->after('father_occupation');

            $table->string('mother_name', 150)->nullable()->after('father_income');
            $table->string('mother_nik', 20)->nullable()->after('mother_name');
            $table->string('mother_education', 50)->nullable()->after('mother_nik');
            $table->string('mother_occupation', 80)->nullable()->after('mother_education');
            $table->string('mother_income', 60)->nullable()->after('mother_occupation');

            $table->string('guardian_name', 150)->nullable()->after('mother_income');
            $table->string('guardian_relation', 50)->nullable()->after('guardian_name');
            $table->string('guardian_occupation', 80)->nullable()->after('guardian_relation');
            $table->string('guardian_phone', 25)->nullable()->after('guardian_occupation');

            $table->string('graduation_diploma_number', 60)->nullable()->after('graduated_at');
            $table->string('graduation_skhu_number', 60)->nullable()->after('graduation_diploma_number');
            $table->date('leaving_date')->nullable()->after('graduation_skhu_number');
            $table->string('leaving_reason', 255)->nullable()->after('leaving_date');
            $table->string('leaving_destination', 150)->nullable()->after('leaving_reason');

            $table->unique(['tenant_id', 'nis'], 'student_profiles_tenant_nis_unique');
        });

        Schema::create('student_mutations', function (Blueprint $table) {
            $table->id();
            $table->string('tenant_id')->nullable()->index();
            $table->foreignId('student_profile_id')->constrained('student_profiles')->cascadeOnDelete();
            $table->foreignId('academic_year_id')->nullable()->constrained('academic_years')->nullOnDelete();
            $table->string('mutation_type', 30); // masuk, naik_kelas, tinggal_kelas, pindah_keluar, lulus, keluar
            $table->date('effective_date');
            $table->string('from_classroom', 60)->nullable();
            $table->string('to_classroom', 60)->nullable();
            $table->string('destination_school', 150)->nullable();
            $table->string('certificate_number', 80)->nullable();
            $table->text('reason')->nullable();
            $table->foreignId('recorded_by_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['student_profile_id', 'effective_date']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('student_mutations');

        Schema::table('student_profiles', function (Blueprint $table) {
            $table->dropUnique('student_profiles_tenant_nis_unique');
            $table->dropColumn([
                'nis',
                'religion',
                'citizenship',
                'child_order',
                'siblings_count',
                'blood_type',
                'height_cm',
                'weight_kg',
                'previous_school',
                'previous_diploma_number',
                'admission_date',
                'admission_classroom',
                'father_name',
                'father_nik',
                'father_education',
                'father_occupation',
                'father_income',
                'mother_name',
                'mother_nik',
                'mother_education',
                'mother_occupation',
                'mother_income',
                'guardian_name',
                'guardian_relation',
                'guardian_occupation',
                'guardian_phone',
                'graduation_diploma_number',
                'graduation_skhu_number',
                'leaving_date',
                'leaving_reason',
                'leaving_destination',
            ]);
        });
    }
};
