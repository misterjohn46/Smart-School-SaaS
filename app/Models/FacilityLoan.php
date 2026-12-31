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
 * @property int $asset_id
 * @property int|null $borrower_user_id
 * @property int $quantity
 * @property CarbonInterface $start_at
 * @property CarbonInterface $end_at
 * @property string $purpose
 * @property string $status
 * @property string|null $return_condition
 * @property string|null $return_notes
 * @property int|null $approved_by_user_id
 * @property CarbonInterface|null $returned_at
 */
class FacilityLoan extends Model
{
    use BelongsToSchool;

    protected $fillable = [
        'tenant_id',
        'asset_id',
        'borrower_user_id',
        'quantity',
        'start_at',
        'end_at',
        'purpose',
        'status',
        'return_condition',
        'return_notes',
        'approved_by_user_id',
        'returned_at',
    ];

    protected $casts = [
        'quantity' => 'integer',
        'start_at' => 'datetime',
        'end_at' => 'datetime',
        'returned_at' => 'datetime',
    ];

    /** @return BelongsTo<FacilityAsset, $this> */
    public function asset(): BelongsTo
    {
        return $this->belongsTo(FacilityAsset::class, 'asset_id');
    }

    /** @return BelongsTo<User, $this> */
    public function borrower(): BelongsTo
    {
        return $this->belongsTo(User::class, 'borrower_user_id');
    }

    /** @return BelongsTo<User, $this> */
    public function approvedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approved_by_user_id');
    }
}
