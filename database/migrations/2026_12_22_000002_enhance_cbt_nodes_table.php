<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('cbt_nodes')) {
            return;
        }

        Schema::table('cbt_nodes', function (Blueprint $table): void {
            if (! Schema::hasColumn('cbt_nodes', 'tenant_id')) {
                $table->string('tenant_id')->nullable()->index()->after('id');
            }
            if (! Schema::hasColumn('cbt_nodes', 'mode')) {
                $table->string('mode', 30)->default('cloud')->after('name'); // cloud | semi_offline_lan
            }
            if (! Schema::hasColumn('cbt_nodes', 'api_token_hash')) {
                $table->string('api_token_hash', 64)->nullable()->index()->after('api_token');
            }
            if (! Schema::hasColumn('cbt_nodes', 'cpu_usage')) {
                $table->decimal('cpu_usage', 5, 2)->nullable()->after('current_active_students');
            }
            if (! Schema::hasColumn('cbt_nodes', 'memory_usage')) {
                $table->decimal('memory_usage', 5, 2)->nullable()->after('cpu_usage');
            }
            if (! Schema::hasColumn('cbt_nodes', 'disk_free_mb')) {
                $table->unsignedInteger('disk_free_mb')->nullable()->after('memory_usage');
            }
            if (! Schema::hasColumn('cbt_nodes', 'notes')) {
                $table->text('notes')->nullable()->after('last_heartbeat_at');
            }
        });
    }

    public function down(): void
    {
        if (! Schema::hasTable('cbt_nodes')) {
            return;
        }

        Schema::table('cbt_nodes', function (Blueprint $table): void {
            $cols = array_values(array_filter([
                Schema::hasColumn('cbt_nodes', 'tenant_id') ? 'tenant_id' : null,
                Schema::hasColumn('cbt_nodes', 'mode') ? 'mode' : null,
                Schema::hasColumn('cbt_nodes', 'api_token_hash') ? 'api_token_hash' : null,
                Schema::hasColumn('cbt_nodes', 'cpu_usage') ? 'cpu_usage' : null,
                Schema::hasColumn('cbt_nodes', 'memory_usage') ? 'memory_usage' : null,
                Schema::hasColumn('cbt_nodes', 'disk_free_mb') ? 'disk_free_mb' : null,
                Schema::hasColumn('cbt_nodes', 'notes') ? 'notes' : null,
            ]));
            if ($cols !== []) {
                $table->dropColumn($cols);
            }
        });
    }
};
