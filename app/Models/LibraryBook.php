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
 * @property string $code
 * @property string|null $isbn
 * @property string $title
 * @property string|null $author
 * @property string|null $publisher
 * @property int|null $publish_year
 * @property string $category
 * @property string|null $shelf_location
 * @property int $total_copies
 * @property int $available_copies
 * @property string|null $ebook_path
 * @property string|null $ebook_title
 * @property string|null $description
 * @property bool $is_active
 */
class LibraryBook extends Model
{
    use BelongsToSchool;
    use HasFactory, HasObfuscatedId;

    protected $guarded = [];

    protected $casts = [
        'publish_year' => 'integer',
        'total_copies' => 'integer',
        'available_copies' => 'integer',
        'is_active' => 'boolean',
    ];

    /** @return HasMany<LibraryLoan, $this> */
    public function loans(): HasMany
    {
        return $this->hasMany(LibraryLoan::class);
    }
}
