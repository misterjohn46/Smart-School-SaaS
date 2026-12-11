<?php

declare(strict_types=1);

namespace App\Models;

use App\Models\Concerns\BelongsToSchool;
use App\Traits\HasObfuscatedId;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string|null $tenant_id
 * @property string $academic_status
 * @property Carbon|null $graduated_at
 * @property Carbon|null $admission_date
 * @property Carbon|null $leaving_date
 */
class StudentProfile extends Model
{
    use BelongsToSchool;
    use HasFactory, HasObfuscatedId;

    protected $guarded = [];

    protected $casts = [
        'birth_date' => 'date',
        'admission_date' => 'date',
        'leaving_date' => 'date',
        'face_descriptor' => 'array',
        'graduated_at' => 'datetime',
    ];

    /** @return BelongsTo<User, $this> */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /** @return BelongsTo<Classroom, $this> */
    public function classroom(): BelongsTo
    {
        return $this->belongsTo(Classroom::class);
    }

    /** @return BelongsTo<User, $this> */
    public function parentUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'parent_user_id');
    }

    /** @return HasOne<StudentWallet, $this> */
    public function wallet(): HasOne
    {
        return $this->hasOne(StudentWallet::class);
    }

    /** @return HasMany<StudentBill, $this> */
    public function bills(): HasMany
    {
        return $this->hasMany(StudentBill::class);
    }

    /** @return HasMany<Payment, $this> */
    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }

    /** @return HasMany<CanteenOrder, $this> */
    public function canteenOrders(): HasMany
    {
        return $this->hasMany(CanteenOrder::class);
    }

    /** @return HasMany<StudentViolation, $this> */
    public function studentViolations(): HasMany
    {
        return $this->hasMany(StudentViolation::class, 'student_id');
    }

    /** @return HasMany<StudentMutation, $this> */
    public function mutations(): HasMany
    {
        return $this->hasMany(StudentMutation::class)->orderByDesc('effective_date')->orderByDesc('id');
    }

    /** @return HasMany<StudentGrade, $this> */
    public function grades(): HasMany
    {
        return $this->hasMany(StudentGrade::class);
    }

    /** @return HasMany<StudentReportRemark, $this> */
    public function reportRemarks(): HasMany
    {
        return $this->hasMany(StudentReportRemark::class);
    }
}
