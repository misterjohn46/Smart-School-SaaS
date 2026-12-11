<?php

declare(strict_types=1);

namespace App\Models;

use App\Models\Concerns\BelongsToSchool;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * Riwayat mutasi akademik siswa dalam Buku Induk (masuk, naik kelas, pindah, lulus, keluar).
 *
 * @property int $id
 * @property string|null $tenant_id
 * @property int $student_profile_id
 * @property int|null $academic_year_id
 * @property string $mutation_type
 * @property Carbon $effective_date
 * @property string|null $from_classroom
 * @property string|null $to_classroom
 * @property string|null $destination_school
 * @property string|null $certificate_number
 * @property string|null $reason
 * @property int|null $recorded_by_user_id
 */
class StudentMutation extends Model
{
    use BelongsToSchool;
    use HasFactory;

    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'effective_date' => 'date',
        ];
    }

    /** @return BelongsTo<StudentProfile, $this> */
    public function studentProfile(): BelongsTo
    {
        return $this->belongsTo(StudentProfile::class);
    }

    /** @return BelongsTo<AcademicYear, $this> */
    public function academicYear(): BelongsTo
    {
        return $this->belongsTo(AcademicYear::class);
    }

    /** @return BelongsTo<User, $this> */
    public function recordedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'recorded_by_user_id');
    }
}
