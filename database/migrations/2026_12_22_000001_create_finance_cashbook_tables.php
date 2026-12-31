<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('finance_cash_categories', function (Blueprint $table): void {
            $table->id();
            $table->string('tenant_id')->nullable()->index();
            $table->string('name', 100);
            $table->string('type', 20)->index(); // income | expense
            $table->string('code', 30)->nullable();
            $table->text('description')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('finance_cash_transactions', function (Blueprint $table): void {
            $table->id();
            $table->string('tenant_id')->nullable()->index();
            $table->foreignId('category_id')->nullable()->constrained('finance_cash_categories')->nullOnDelete();
            $table->string('reference_number', 60);
            $table->string('type', 20)->index(); // income | expense
            $table->date('transaction_date')->index();
            $table->decimal('amount', 15, 2);
            $table->string('payment_method', 30)->default('cash'); // cash | transfer | qris
            $table->string('counterparty', 150)->nullable();
            $table->text('description');
            $table->string('proof_path', 255)->nullable();
            $table->foreignId('created_by_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('finance_cash_transactions');
        Schema::dropIfExists('finance_cash_categories');
    }
};
