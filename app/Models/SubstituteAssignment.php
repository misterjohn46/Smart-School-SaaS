<?php

declare(strict_types=1);

namespace App\Models;

use App\Models\Concerns\BelongsToSchool;
use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property int $id
 * @property string|null $tenant_id
 * @property int|null $lesson_schedule_id
 * @property CarbonInterface $date
 * @property int $absent_teacher_user_id
 * @property int $substitute_teacher_user_id
 * @property int|null $classroom_id
 * @property int|null $subject_id
 * @property string|null $time_slot
 * @property string|null $reason
 * @property string $status
 * @property CarbonInterface|null $wa_notified_at
 * @property int|null $created_by_user_id
 */
class SubstituteAssignment extends Model
{
    use BelongsToSchool;

    protected $fillable = [
        'tenant_id',
        'lesson_schedule_id',
        'date',
        'absent_teacher_user_id',
        'substitute_teacher_user_id',
        'classroom_id',
        'subject_id',
        'time_slot',
        'reason',
        'status',
        'wa_notified_at',
        'created_by_user_id',
    ];

    protected $casts = [
        'date' => 'date',
        'wa_notified_at' => 'datetime',
    ];

    /** @return BelongsTo<LessonSchedule, $this> */
    public function lessonSchedule(): BelongsTo
    {
        return $this->belongsTo(LessonSchedule::class, 'lesson_schedule_id');
    }

    /** @return BelongsTo<User, $this> */
    public function absentTeacher(): BelongsTo
    {
        return $this->belongsTo(User::class, 'absent_teacher_user_id');
    }

    /** @return BelongsTo<User, $this> */
    public function substituteTeacher(): BelongsTo
    {
        return $this->belongsTo(User::class, 'substitute_teacher_user_id');
    }

    /** @return BelongsTo<Classroom, $this> */
    public function classroom(): BelongsTo
    {
        return $this->belongsTo(Classroom::class, 'classroom_id');
    }

    /** @return BelongsTo<Subject, $this> */
    public function subject(): BelongsTo
    {
        return $this->belongsTo(Subject::class, 'subject_id');
    }
}
