<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('cbt_submissions', function (Blueprint $table) {
            if (! Schema::hasColumn('cbt_submissions', 'last_seen_at')) {
                $table->timestamp('last_seen_at')->nullable()->after('submitted_at');
            }
            if (! Schema::hasColumn('cbt_submissions', 'is_focused')) {
                $table->boolean('is_focused')->default(true)->after('last_seen_at');
            }
            if (! Schema::hasColumn('cbt_submissions', 'last_violation_reason')) {
                $table->string('last_violation_reason', 180)->nullable()->after('violations_count');
            }
            if (! Schema::hasColumn('cbt_submissions', 'last_violation_at')) {
                $table->timestamp('last_violation_at')->nullable()->after('last_violation_reason');
            }
        });
    }

    public function down(): void
    {
        Schema::table('cbt_submissions', function (Blueprint $table) {
            $cols = array_values(array_filter(
                ['last_seen_at', 'is_focused', 'last_violation_reason', 'last_violation_at'],
                fn (string $c): bool => Schema::hasColumn('cbt_submissions', $c)
            ));
            if ($cols !== []) {
                $table->dropColumn($cols);
            }
        });
    }
};
