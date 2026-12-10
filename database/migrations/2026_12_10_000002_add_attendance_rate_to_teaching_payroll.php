<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('teacher_profiles', function (Blueprint $table) {
            $table->unsignedInteger('attendance_rate_per_day')->default(0)->after('teaching_rate_per_jp');
        });

        Schema::create('teaching_payroll_settings', function (Blueprint $table) {
            $table->id();
            $table->string('school_key')->unique();
            $table->enum('payroll_mode', ['combined', 'attendance_only', 'teaching_only'])->default('combined');
            $table->boolean('count_late_as_present')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('teaching_payroll_settings');
        Schema::table('teacher_profiles', function (Blueprint $table) {
            $table->dropColumn('attendance_rate_per_day');
        });
    }
};
