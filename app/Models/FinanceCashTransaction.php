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
 * @property int|null $category_id
 * @property string $reference_number
 * @property string $type
 * @property Carbon $transaction_date
 * @property string $amount
 * @property string $payment_method
 * @property string|null $counterparty
 * @property string $description
 * @property string|null $proof_path
 * @property int|null $created_by_user_id
 */
class FinanceCashTransaction extends Model
{
    use BelongsToSchool;
    use HasFactory, HasObfuscatedId;

    protected $guarded = [];

    protected $casts = [
        'transaction_date' => 'date',
        'amount' => 'decimal:2',
    ];

    /** @return BelongsTo<FinanceCashCategory, $this> */
    public function category(): BelongsTo
    {
        return $this->belongsTo(FinanceCashCategory::class, 'category_id');
    }

    /** @return BelongsTo<User, $this> */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by_user_id');
    }
}
