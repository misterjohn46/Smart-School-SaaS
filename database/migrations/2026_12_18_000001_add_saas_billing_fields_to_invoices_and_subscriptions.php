<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('invoices', function (Blueprint $table) {
            if (! Schema::hasColumn('invoices', 'billing_cycle')) {
                $table->string('billing_cycle', 20)->default('monthly')->after('plan_id');
            }
            if (! Schema::hasColumn('invoices', 'proof_path')) {
                $table->string('proof_path')->nullable()->after('payment_url');
            }
            if (! Schema::hasColumn('invoices', 'notes')) {
                $table->text('notes')->nullable()->after('proof_path');
            }
            if (! Schema::hasColumn('invoices', 'due_date')) {
                $table->timestamp('due_date')->nullable()->after('notes');
            }
            if (! Schema::hasColumn('invoices', 'verified_by')) {
                $table->unsignedBigInteger('verified_by')->nullable()->after('paid_at');
            }
        });

        Schema::table('subscriptions', function (Blueprint $table) {
            if (! Schema::hasColumn('subscriptions', 'last_reminder_sent_at')) {
                $table->timestamp('last_reminder_sent_at')->nullable()->after('cancelled_at');
            }
            if (! Schema::hasColumn('subscriptions', 'last_reminder_days')) {
                $table->integer('last_reminder_days')->nullable()->after('last_reminder_sent_at');
            }
        });
    }

    public function down(): void
    {
        Schema::table('invoices', function (Blueprint $table) {
            $cols = array_values(array_filter(
                ['billing_cycle', 'proof_path', 'notes', 'due_date', 'verified_by'],
                fn (string $c): bool => Schema::hasColumn('invoices', $c)
            ));
            if ($cols !== []) {
                $table->dropColumn($cols);
            }
        });

        Schema::table('subscriptions', function (Blueprint $table) {
            $cols = array_values(array_filter(
                ['last_reminder_sent_at', 'last_reminder_days'],
                fn (string $c): bool => Schema::hasColumn('subscriptions', $c)
            ));
            if ($cols !== []) {
                $table->dropColumn($cols);
            }
        });
    }
};
