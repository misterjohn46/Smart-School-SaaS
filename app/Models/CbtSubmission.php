<?php

declare(strict_types=1);

namespace App\Models;

use App\Models\Concerns\BelongsToSchool;
use App\Traits\HasObfuscatedId;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CbtSubmission extends Model
{
    use BelongsToSchool;
    use HasFactory, HasObfuscatedId;

    protected $guarded = [];

    protected $casts = [
        'answers' => 'array',
        'doubtful_answers' => 'array',
        'essay_scores' => 'array',
        'total_score' => 'float',
        'is_passed' => 'boolean',
        'is_focused' => 'boolean',
        'violations_count' => 'integer',
        'started_at' => 'datetime',
        'submitted_at' => 'datetime',
        'last_seen_at' => 'datetime',
        'last_violation_at' => 'datetime',
        'attendance_signed_at' => 'datetime',
    ];

    /** @return BelongsTo<CbtExam, $this> */
    public function exam(): BelongsTo
    {
        return $this->belongsTo(CbtExam::class, 'cbt_exam_id');
    }

    /** @return BelongsTo<StudentProfile, $this> */
    public function studentProfile(): BelongsTo
    {
        return $this->belongsTo(StudentProfile::class);
    }
}
