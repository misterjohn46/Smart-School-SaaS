<?php

declare(strict_types=1);

namespace App\Models;

use App\Models\Concerns\BelongsToSchool;
use App\Traits\HasObfuscatedId;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property int $id
 * @property string|null $tenant_id
 * @property string $name
 * @property string $type
 * @property string|null $code
 * @property string|null $description
 * @property bool $is_active
 */
class FinanceCashCategory extends Model
{
    use BelongsToSchool;
    use HasFactory, HasObfuscatedId;

    protected $guarded = [];

    protected $casts = [
        'is_active' => 'boolean',
    ];

    /** @return HasMany<FinanceCashTransaction, $this> */
    public function transactions(): HasMany
    {
        return $this->hasMany(FinanceCashTransaction::class, 'category_id');
    }
}
