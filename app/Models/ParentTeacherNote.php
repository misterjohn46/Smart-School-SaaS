<?php

declare(strict_types=1);

namespace App\Models;

use App\Models\Concerns\BelongsToSchool;
use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property int $id
 * @property string|null $tenant_id
 * @property int $student_id
 * @property int|null $teacher_id
 * @property int|null $parent_note_id
 * @property string $sender_role
 * @property int|null $sender_user_id
 * @property string $category
 * @property string|null $subject
 * @property string $message
 * @property bool $is_read_by_parent
 * @property bool $is_read_by_teacher
 * @property CarbonInterface|null $read_at
 */
class ParentTeacherNote extends Model
{
    use BelongsToSchool;

    protected $fillable = [
        'tenant_id',
        'student_id',
        'teacher_id',
        'parent_note_id',
        'sender_role',
        'sender_user_id',
        'category',
        'subject',
        'message',
        'is_read_by_parent',
        'is_read_by_teacher',
        'read_at',
    ];

    protected $casts = [
        'is_read_by_parent' => 'boolean',
        'is_read_by_teacher' => 'boolean',
        'read_at' => 'datetime',
    ];

    /** @return BelongsTo<StudentProfile, $this> */
    public function student(): BelongsTo
    {
        return $this->belongsTo(StudentProfile::class, 'student_id');
    }

    /** @return BelongsTo<User, $this> */
    public function teacher(): BelongsTo
    {
        return $this->belongsTo(User::class, 'teacher_id');
    }

    /** @return BelongsTo<User, $this> */
    public function sender(): BelongsTo
    {
        return $this->belongsTo(User::class, 'sender_user_id');
    }

    /** @return HasMany<self, $this> */
    public function replies(): HasMany
    {
        return $this->hasMany(self::class, 'parent_note_id')->oldest('id');
    }
}
