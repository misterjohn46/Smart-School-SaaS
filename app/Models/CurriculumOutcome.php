<?php

declare(strict_types=1);

namespace App\Models;

use App\Models\Concerns\BelongsToSchool;
use App\Traits\HasObfuscatedId;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class CurriculumOutcome extends Model
{
    use BelongsToSchool;
    use HasFactory, HasObfuscatedId;

    protected $guarded = [];

    protected $casts = [
        'is_active' => 'boolean',
    ];

    /**
     * Petakan tingkat kelas numerik ke Fase Kurikulum Merdeka (A-F).
     */
    public static function phaseFromGradeLevel(?int $levelNumeric): string
    {
        return match (true) {
            $levelNumeric === null => 'E',
            $levelNumeric <= 2 => 'A',
            $levelNumeric <= 4 => 'B',
            $levelNumeric <= 6 => 'C',
            $levelNumeric <= 9 => 'D',
            $levelNumeric === 10 => 'E',
            default => 'F',
        };
    }

    /** @return BelongsTo<Subject, $this> */
    public function subject(): BelongsTo
    {
        return $this->belongsTo(Subject::class);
    }

    /** @return BelongsTo<User, $this> */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /** @return HasMany<LearningObjective, $this> */
    public function learningObjectives(): HasMany
    {
        return $this->hasMany(LearningObjective::class);
    }
}
