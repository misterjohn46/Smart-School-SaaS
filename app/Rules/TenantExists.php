<?php

declare(strict_types=1);

namespace App\Rules;

use Illuminate\Database\Query\Builder;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Exists;

/**
 * Aturan validasi `exists` yang dibatasi tenant aktif.
 *
 * Diperlukan karena aturan `exists` bawaan Laravel mengeksekusi query lewat query
 * builder, bukan Eloquent, sehingga global scope TenantScope tidak ikut berlaku.
 * Tanpa pembatas ini, request dari sekolah A dapat memvalidasi atau merujuk ID
 * milik sekolah B.
 */
final class TenantExists
{
    public static function make(string $table, string $column = 'id'): Exists
    {
        $tenantKey = tenancy()->initialized
            ? tenant()->getTenantKey()
            : auth()->user()?->tenant_id;

        if ($tenantKey === null) {
            return Rule::exists($table, $column);
        }

        return Rule::exists($table, $column)->where(
            static fn (Builder $query): Builder => $query->where('tenant_id', $tenantKey)
        );
    }
}
