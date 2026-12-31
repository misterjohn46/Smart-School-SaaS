<?php

declare(strict_types=1);

namespace App\Models;

use App\Models\Concerns\BelongsToSchool;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property int $id
 * @property string|null $tenant_id
 * @property int $teacher_user_id
 * @property string $day_of_week
 * @property string $shift_label
 * @property string|null $location
 * @property string|null $notes
 * @property bool $is_active
 */
class DutySchedule extends Model
{
    use BelongsToSchool;

    protected $fillable = [
        'tenant_id',
        'teacher_user_id',
        'day_of_week',
        'shift_label',
        'location',
        'notes',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];

    /** @return BelongsTo<User, $this> */
    public function teacher(): BelongsTo
    {
        return $this->belongsTo(User::class, 'teacher_user_id');
    }
}
