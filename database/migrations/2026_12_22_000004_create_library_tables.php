<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('library_books', function (Blueprint $table): void {
            $table->id();
            $table->string('tenant_id')->nullable()->index();
            $table->string('code', 50)->index();
            $table->string('isbn', 30)->nullable();
            $table->string('title', 200);
            $table->string('author', 150)->nullable();
            $table->string('publisher', 150)->nullable();
            $table->unsignedSmallInteger('publish_year')->nullable();
            $table->string('category', 80)->default('Umum')->index();
            $table->string('shelf_location', 80)->nullable();
            $table->unsignedInteger('total_copies')->default(1);
            $table->unsignedInteger('available_copies')->default(1);
            $table->string('ebook_path', 255)->nullable();
            $table->string('ebook_title', 200)->nullable();
            $table->text('description')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('library_loans', function (Blueprint $table): void {
            $table->id();
            $table->string('tenant_id')->nullable()->index();
            $table->string('loan_number', 50)->index();
            $table->foreignId('library_book_id')->constrained('library_books')->cascadeOnDelete();
            $table->foreignId('student_profile_id')->constrained('student_profiles')->cascadeOnDelete();
            $table->foreignId('processed_by_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('borrow_method', 20)->default('manual'); // manual | rfid
            $table->dateTime('borrowed_at');
            $table->date('due_date')->index();
            $table->dateTime('returned_at')->nullable();
            $table->decimal('fine_amount', 10, 2)->default(0);
            $table->string('status', 20)->default('borrowed')->index(); // borrowed | returned | lost
            $table->string('notes', 255)->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('library_loans');
        Schema::dropIfExists('library_books');
    }
};
