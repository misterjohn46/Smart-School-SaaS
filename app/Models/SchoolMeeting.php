<?php

declare(strict_types=1);

namespace App\Models;

use App\Models\Concerns\BelongsToSchool;
use App\Traits\HasObfuscatedId;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string|null $tenant_id
 * @property string $title
 * @property string $meeting_type
 * @property string|null $meeting_number
 * @property Carbon $meeting_date
 * @property string $start_time
 * @property string|null $end_time
 * @property string $location
 * @property string|null $meeting_link
 * @property int|null $leader_user_id
 * @property string|null $leader_name
 * @property int|null $secretary_user_id
 * @property string|null $secretary_name
 * @property string|null $agenda
 * @property string|null $target_audience
 * @property string $status
 * @property string|null $notes
 * @property string|null $decisions
 * @property array<int, array{task?: string, pic?: string, due_date?: string|null, is_done?: bool}>|null $action_items
 * @property array<int, array{title?: string, path?: string, name?: string, size?: string, uploaded_at?: string}>|null $attachments
 * @property array<int, string>|null $photos
 * @property string|null $leader_signature
 * @property Carbon|null $bap_generated_at
 * @property-read string $type_label
 */
class SchoolMeeting extends Model
{
    use BelongsToSchool;
    use HasFactory, HasObfuscatedId;

    protected $guarded = [];

    protected $appends = ['type_label'];

    protected function casts(): array
    {
        return [
            'meeting_date' => 'date',
            'action_items' => 'array',
            'attachments' => 'array',
            'photos' => 'array',
            'bap_generated_at' => 'datetime',
        ];
    }

    /**
     * Relasi ke Pimpinan Rapat (Kepala Sekolah / Guru Senior)
     *
     * @return BelongsTo<User, $this>
     */
    public function leaderUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'leader_user_id');
    }

    /**
     * Relasi ke Notulis / Sekretaris Rapat
     *
     * @return BelongsTo<User, $this>
     */
    public function secretaryUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'secretary_user_id');
    }

    /**
     * Relasi ke Seluruh Daftar Hadir Presensi Peserta Rapat
     *
     * @return HasMany<MeetingAttendance, $this>
     */
    public function attendances(): HasMany
    {
        return $this->hasMany(MeetingAttendance::class);
    }

    /**
     * Helper Label Tipe Rapat
     */
    public function getTypeLabelAttribute(): string
    {
        return match ($this->meeting_type) {
            'dewan_guru' => 'Rapat Dewan Guru',
            'pleno' => 'Rapat Pleno Sekolah',
            'wali_murid' => 'Rapat Pertemuan Orang Tua / Wali',
            'komite' => 'Rapat Komite Sekolah',
            'koordinasi_jurusan' => 'Rapat Koordinasi Jurusan / KKG',
            'kedisiplinan' => 'Rapat Evaluasi & Kedisiplinan',
            default => 'Rapat Umum / Lainnya',
        };
    }
}
