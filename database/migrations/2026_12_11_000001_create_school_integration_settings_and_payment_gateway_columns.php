<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('school_integration_settings', function (Blueprint $table) {
            $table->id();
            $table->string('tenant_id')->nullable()->unique();

            // Konfigurasi WhatsApp Gateway (Starsender V3) per sekolah
            $table->boolean('starsender_enabled')->default(false);
            $table->text('starsender_api_key')->nullable();
            $table->boolean('starsender_send_attendance_alert')->default(true);
            $table->boolean('starsender_send_payment_receipt')->default(true);

            // Konfigurasi Payment Gateway (Midtrans Snap) per sekolah
            $table->boolean('midtrans_enabled')->default(false);
            $table->boolean('midtrans_is_production')->default(false);
            $table->string('midtrans_merchant_id', 80)->nullable();
            $table->string('midtrans_client_key', 120)->nullable();
            $table->text('midtrans_server_key')->nullable();

            $table->timestamps();
        });

        Schema::table('payments', function (Blueprint $table) {
            $table->string('gateway_provider', 30)->nullable()->after('payment_method');
            $table->string('snap_token', 255)->nullable()->after('proof_document');
            $table->string('gateway_transaction_id', 100)->nullable()->after('snap_token');
            $table->string('gateway_payment_type', 50)->nullable()->after('gateway_transaction_id');

            $table->index(['gateway_provider', 'payment_number']);
        });
    }

    public function down(): void
    {
        Schema::table('payments', function (Blueprint $table) {
            $table->dropIndex(['gateway_provider', 'payment_number']);
            $table->dropColumn([
                'gateway_provider',
                'snap_token',
                'gateway_transaction_id',
                'gateway_payment_type',
            ]);
        });

        Schema::dropIfExists('school_integration_settings');
    }
};
