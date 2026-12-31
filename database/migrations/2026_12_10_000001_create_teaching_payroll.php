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
            $table->unsignedInteger('teaching_rate_per_jp')->default(0);
        });

        Schema::create('teaching_payroll_periods', function (Blueprint $table) {
            $table->id();
            $table->string('school_key');
            $table->date('month');
            $table->json('snapshot');
            $table->foreignId('locked_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('paid_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('created_at');
            $table->timestamp('paid_at')->nullable();
            $table->unique(['school_key', 'month']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('teaching_payroll_periods');
        Schema::table('teacher_profiles', function (Blueprint $table) {
            $table->dropColumn('teaching_rate_per_jp');
        });
    }
};
