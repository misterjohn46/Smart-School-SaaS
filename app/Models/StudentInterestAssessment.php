<?php

declare(strict_types=1);

namespace App\Models;

use App\Models\Concerns\BelongsToSchool;
use App\Traits\HasObfuscatedId;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string|null $tenant_id
 * @property int $student_profile_id
 * @property int|null $counselor_user_id
 * @property Carbon $assessment_date
 * @property string $assessment_tool
 * @property string|null $dominant_code
 * @property array<string, int>|null $scores
 * @property string|null $interests
 * @property string|null $talents
 * @property string|null $career_recommendations
 * @property string|null $notes
 */
class StudentInterestAssessment extends Model
{
    use BelongsToSchool;
    use HasFactory, HasObfuscatedId;

    protected $guarded = [];

    protected $casts = [
        'assessment_date' => 'date',
        'scores' => 'array',
    ];

    /** @return BelongsTo<StudentProfile, $this> */
    public function studentProfile(): BelongsTo
    {
        return $this->belongsTo(StudentProfile::class);
    }

    /** @return BelongsTo<User, $this> */
    public function counselor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'counselor_user_id');
    }
}
