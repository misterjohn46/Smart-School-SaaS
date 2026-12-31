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
            $table->string('academic_status', 20)->default('active')->after('address');
            $table->timestamp('graduated_at')->nullable()->after('academic_status');
            $table->index(['tenant_id', 'academic_status']);
        });
    }

    public function down(): void
    {
        Schema::table('student_profiles', function (Blueprint $table) {
            $table->dropIndex(['tenant_id', 'academic_status']);
            $table->dropColumn(['academic_status', 'graduated_at']);
        });
    }
};
