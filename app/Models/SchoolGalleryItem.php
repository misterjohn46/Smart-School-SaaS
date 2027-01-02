<?php

declare(strict_types=1);

namespace App\Models;

use App\Models\Concerns\BelongsToSchool;
use Illuminate\Database\Eloquent\Model;

/**
 * @property int $id
 * @property string|null $tenant_id
 * @property string $title
 * @property string $category
 * @property string $image_path
 * @property bool $is_published
 */
class SchoolGalleryItem extends Model
{
    use BelongsToSchool;

    protected $fillable = [
        'tenant_id',
        'title',
        'category',
        'image_path',
        'is_published',
    ];

    protected $casts = [
        'is_published' => 'boolean',
    ];
}
