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
 * @property int|null $student_profile_id
 * @property int|null $counselor_user_id
 * @property string $session_number
 * @property string $session_type
 * @property Carbon $session_date
 * @property string|null $start_time
 * @property string|null $location
 * @property string|null $participants_summary
 * @property string $topic
 * @property string $summary
 * @property string|null $recommendations
 * @property Carbon|null $follow_up_date
 * @property bool $is_confidential
 * @property string $status
 */
class CounselingSession extends Model
{
    use BelongsToSchool;
    use HasFactory, HasObfuscatedId;

    protected $guarded = [];

    protected $casts = [
        'session_date' => 'date',
        'follow_up_date' => 'date',
        'is_confidential' => 'boolean',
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
