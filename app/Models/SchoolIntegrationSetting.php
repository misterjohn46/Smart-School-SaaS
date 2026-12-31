<?php

declare(strict_types=1);

namespace App\Models;

use App\Models\Concerns\BelongsToSchool;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Pengaturan integrasi pihak ketiga (Starsender WA & Midtrans Snap) per sekolah.
 *
 * @property int $id
 * @property string|null $tenant_id
 * @property bool $starsender_enabled
 * @property string|null $starsender_api_key
 * @property bool $starsender_send_attendance_alert
 * @property bool $starsender_send_payment_receipt
 * @property bool $midtrans_enabled
 * @property bool $midtrans_is_production
 * @property string|null $midtrans_merchant_id
 * @property string|null $midtrans_client_key
 * @property string|null $midtrans_server_key
 */
class SchoolIntegrationSetting extends Model
{
    use BelongsToSchool;
    use HasFactory;

    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'starsender_enabled' => 'boolean',
            'starsender_api_key' => 'encrypted',
            'starsender_send_attendance_alert' => 'boolean',
            'starsender_send_payment_receipt' => 'boolean',
            'midtrans_enabled' => 'boolean',
            'midtrans_is_production' => 'boolean',
            'midtrans_server_key' => 'encrypted',
        ];
    }
}
