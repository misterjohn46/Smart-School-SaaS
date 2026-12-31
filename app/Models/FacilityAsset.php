<?php

declare(strict_types=1);

namespace App\Models;

use App\Models\Concerns\BelongsToSchool;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property int $id
 * @property string|null $tenant_id
 * @property string $asset_code
 * @property string $name
 * @property string $category
 * @property string|null $location
 * @property string $condition
 * @property int $quantity
 * @property string|null $funding_source
 * @property int|null $purchase_year
 * @property int $purchase_price
 * @property bool $is_bookable
 * @property string|null $notes
 */
class FacilityAsset extends Model
{
    use BelongsToSchool;

    protected $fillable = [
        'tenant_id',
        'asset_code',
        'name',
        'category',
        'location',
        'condition',
        'quantity',
        'funding_source',
        'purchase_year',
        'purchase_price',
        'is_bookable',
        'notes',
    ];

    protected $casts = [
        'quantity' => 'integer',
        'purchase_year' => 'integer',
        'purchase_price' => 'integer',
        'is_bookable' => 'boolean',
    ];

    /** @return HasMany<FacilityLoan, $this> */
    public function loans(): HasMany
    {
        return $this->hasMany(FacilityLoan::class, 'asset_id');
    }
}
