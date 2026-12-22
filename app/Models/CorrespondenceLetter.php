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
 * @property string $direction
 * @property string $category
 * @property string $reference_number
 * @property string $subject
 * @property string $counterparty_name
 * @property CarbonInterface $letter_date
 * @property CarbonInterface|null $received_date
 * @property string|null $body
 * @property string $status
 * @property string $priority
 * @property int|null $disposition_to_user_id
 * @property string|null $disposition_note
 * @property CarbonInterface|null $disposition_at
 * @property CarbonInterface|null $completed_at
 * @property int|null $student_id
 * @property int|null $approved_by_user_id
 * @property CarbonInterface|null $approved_at
 * @property string|null $signer_name
 * @property string|null $signer_title
 * @property string|null $attachment_path
 * @property string|null $attachment_name
 * @property string $verification_token
 * @property int|null $created_by_user_id
 */
class CorrespondenceLetter extends Model
{
    use BelongsToSchool;

    protected $fillable = [
        'tenant_id',
        'direction',
        'category',
        'reference_number',
        'subject',
        'counterparty_name',
        'letter_date',
        'received_date',
        'body',
        'status',
        'priority',
        'disposition_to_user_id',
        'disposition_note',
        'disposition_at',
        'completed_at',
        'student_id',
        'approved_by_user_id',
        'approved_at',
        'signer_name',
        'signer_title',
        'attachment_path',
        'attachment_name',
        'verification_token',
        'created_by_user_id',
    ];

    protected $casts = [
        'letter_date' => 'date',
        'received_date' => 'date',
        'disposition_at' => 'datetime',
        'completed_at' => 'datetime',
        'approved_at' => 'datetime',
    ];

    /**
     * @return BelongsTo<User, $this>
     */
    public function dispositionTo(): BelongsTo
    {
        return $this->belongsTo(User::class, 'disposition_to_user_id');
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function approvedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approved_by_user_id');
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by_user_id');
    }

    /**
     * @return BelongsTo<StudentProfile, $this>
     */
    public function student(): BelongsTo
    {
        return $this->belongsTo(StudentProfile::class, 'student_id');
    }

    public static function generateVerificationToken(): string
    {
        do {
            $token = 'SRT-'.strtoupper(substr(bin2hex(random_bytes(8)), 0, 12));
        } while (self::withoutGlobalScopes()->where('verification_token', $token)->exists());

        return $token;
    }
}
