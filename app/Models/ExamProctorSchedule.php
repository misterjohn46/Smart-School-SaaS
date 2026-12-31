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
 * @property int|null $cbt_exam_id
 * @property string $exam_name
 * @property string $room_name
 * @property string $session_label
 * @property CarbonInterface $exam_date
 * @property string $start_time
 * @property string $end_time
 * @property int $proctor_one_user_id
 * @property int|null $proctor_two_user_id
 * @property bool $proctor_one_present
 * @property bool $proctor_two_present
 * @property string $status
 * @property string|null $notes
 * @property CarbonInterface|null $wa_notified_at
 * @property int|null $created_by_user_id
 */
class ExamProctorSchedule extends Model
{
    use BelongsToSchool;

    protected $fillable = [
        'tenant_id',
        'cbt_exam_id',
        'exam_name',
        'room_name',
        'session_label',
        'exam_date',
        'start_time',
        'end_time',
        'proctor_one_user_id',
        'proctor_two_user_id',
        'proctor_one_present',
        'proctor_two_present',
        'status',
        'notes',
        'wa_notified_at',
        'created_by_user_id',
    ];

    protected $casts = [
        'exam_date' => 'date',
        'proctor_one_present' => 'boolean',
        'proctor_two_present' => 'boolean',
        'wa_notified_at' => 'datetime',
    ];

    /** @return BelongsTo<CbtExam, $this> */
    public function cbtExam(): BelongsTo
    {
        return $this->belongsTo(CbtExam::class, 'cbt_exam_id');
    }

    /** @return BelongsTo<User, $this> */
    public function proctorOne(): BelongsTo
    {
        return $this->belongsTo(User::class, 'proctor_one_user_id');
    }

    /** @return BelongsTo<User, $this> */
    public function proctorTwo(): BelongsTo
    {
        return $this->belongsTo(User::class, 'proctor_two_user_id');
    }
}
