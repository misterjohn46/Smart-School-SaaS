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
 * @property string|null $code
 * @property string|null $coach_name
 * @property string|null $schedule
 * @property string|null $location
 * @property string|null $description
 * @property bool $is_active
 */
class Extracurricular extends Model
{
    use BelongsToSchool;
    use HasFactory, HasObfuscatedId;

    protected $guarded = [];

    protected $casts = [
        'is_active' => 'boolean',
    ];

    /** @return HasMany<ExtracurricularMember, $this> */
    public function members(): HasMany
    {
        return $this->hasMany(ExtracurricularMember::class);
    }
}
