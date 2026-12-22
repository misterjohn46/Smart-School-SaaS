<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('facility_assets', function (Blueprint $table) {
            $table->id();
            $table->string('tenant_id')->index();
            $table->string('asset_code', 60);
            $table->string('name');
            $table->string('category', 40)->default('elektronik'); // elektronik | mebel | lab | ruangan | olahraga | atk | lainnya
            $table->string('location')->nullable();
            $table->string('condition', 30)->default('baik'); // baik | rusak_ringan | rusak_berat
            $table->unsignedInteger('quantity')->default(1);
            $table->string('funding_source', 40)->nullable(); // BOS | Yayasan | Komite | Hibah
            $table->unsignedSmallInteger('purchase_year')->nullable();
            $table->unsignedBigInteger('purchase_price')->default(0);
            $table->boolean('is_bookable')->default(false);
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index(['tenant_id', 'category', 'condition']);
        });

        Schema::create('facility_loans', function (Blueprint $table) {
            $table->id();
            $table->string('tenant_id')->index();
            $table->foreignId('asset_id')->constrained('facility_assets')->cascadeOnDelete();
            $table->foreignId('borrower_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->unsignedInteger('quantity')->default(1);
            $table->dateTime('start_at');
            $table->dateTime('end_at');
            $table->string('purpose');
            $table->string('status', 20)->default('pending'); // pending | approved | rejected | returned
            $table->string('return_condition', 30)->nullable();
            $table->text('return_notes')->nullable();
            $table->foreignId('approved_by_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('returned_at')->nullable();
            $table->timestamps();

            $table->index(['tenant_id', 'asset_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('facility_loans');
        Schema::dropIfExists('facility_assets');
    }
};
