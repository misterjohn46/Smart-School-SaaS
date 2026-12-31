<?php

declare(strict_types=1);

namespace App\Models;

use App\Models\Concerns\BelongsToSchool;
use Illuminate\Database\Eloquent\Model;

/**
 * @property int $id
 * @property string $path
 * @property string $status
 * @property int $total
 * @property int $imported
 * @property int $skipped
 * @property list<string>|null $errors
 */
class StudentImport extends Model
{
    use BelongsToSchool;

    protected $guarded = [];

    protected $hidden = ['path', 'tenant_id', 'user_id'];

    protected $casts = [
        'total' => 'integer',
        'imported' => 'integer',
        'skipped' => 'integer',
        'errors' => 'array',
    ];
}
