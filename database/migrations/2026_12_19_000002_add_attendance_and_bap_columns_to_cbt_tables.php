<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('cbt_submissions', function (Blueprint $table): void {
            if (! Schema::hasColumn('cbt_submissions', 'attendance_signature')) {
                $table->longText('attendance_signature')->nullable()->after('last_violation_at');
            }
            if (! Schema::hasColumn('cbt_submissions', 'attendance_signed_at')) {
                $table->timestamp('attendance_signed_at')->nullable()->after('attendance_signature');
            }
        });

        Schema::table('cbt_exams', function (Blueprint $table): void {
            if (! Schema::hasColumn('cbt_exams', 'exam_room')) {
                $table->string('exam_room', 100)->nullable()->after('status');
            }
            if (! Schema::hasColumn('cbt_exams', 'exam_session')) {
                $table->string('exam_session', 60)->nullable()->after('exam_room');
            }
            if (! Schema::hasColumn('cbt_exams', 'proctor_name')) {
                $table->string('proctor_name', 150)->nullable()->after('exam_session');
            }
            if (! Schema::hasColumn('cbt_exams', 'proctor_nip')) {
                $table->string('proctor_nip', 60)->nullable()->after('proctor_name');
            }
            if (! Schema::hasColumn('cbt_exams', 'supervisor_name')) {
                $table->string('supervisor_name', 150)->nullable()->after('proctor_nip');
            }
            if (! Schema::hasColumn('cbt_exams', 'bap_notes')) {
                $table->text('bap_notes')->nullable()->after('supervisor_name');
            }
            if (! Schema::hasColumn('cbt_exams', 'bap_updated_at')) {
                $table->timestamp('bap_updated_at')->nullable()->after('bap_notes');
            }
        });
    }

    public function down(): void
    {
        Schema::table('cbt_submissions', function (Blueprint $table): void {
            $columns = [];
            if (Schema::hasColumn('cbt_submissions', 'attendance_signature')) {
                $columns[] = 'attendance_signature';
            }
            if (Schema::hasColumn('cbt_submissions', 'attendance_signed_at')) {
                $columns[] = 'attendance_signed_at';
            }
            if ($columns !== []) {
                $table->dropColumn($columns);
            }
        });

        Schema::table('cbt_exams', function (Blueprint $table): void {
            $columns = array_values(array_filter([
                Schema::hasColumn('cbt_exams', 'exam_room') ? 'exam_room' : null,
                Schema::hasColumn('cbt_exams', 'exam_session') ? 'exam_session' : null,
                Schema::hasColumn('cbt_exams', 'proctor_name') ? 'proctor_name' : null,
                Schema::hasColumn('cbt_exams', 'proctor_nip') ? 'proctor_nip' : null,
                Schema::hasColumn('cbt_exams', 'supervisor_name') ? 'supervisor_name' : null,
                Schema::hasColumn('cbt_exams', 'bap_notes') ? 'bap_notes' : null,
                Schema::hasColumn('cbt_exams', 'bap_updated_at') ? 'bap_updated_at' : null,
            ]));
            if ($columns !== []) {
                $table->dropColumn($columns);
            }
        });
    }
};
