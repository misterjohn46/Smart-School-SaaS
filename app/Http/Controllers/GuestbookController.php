<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\SchoolGuestbookEntry;
use App\Models\SchoolWebsite;
use App\Models\Tenant;
use App\Models\User;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class GuestbookController extends Controller
{
    /**
     * Dashboard Resepsionis & Admin Buku Tamu Digital.
     */
    public function index(Request $request): Response
    {
        $search = trim((string) $request->input('search', ''));
        $visitorType = (string) $request->input('visitor_type', 'all');
        $status = (string) $request->input('status', 'all');
        $dateFrom = (string) $request->input('date_from', '');
        $dateTo = (string) $request->input('date_to', '');

        $query = $this->buildFilteredQuery($search, $visitorType, $status, $dateFrom, $dateTo);

        $entries = $query->orderByDesc('checked_in_at')
            ->orderByDesc('id')
            ->paginate(15)
            ->withQueryString()
            ->through(fn (SchoolGuestbookEntry $entry): array => $this->transformEntry($entry));

        $staffList = User::whereHas('roles', function (Builder $q): void {
            $q->whereIn('name', ['admin', 'kepala_sekolah', 'operator', 'guru', 'guru_bk', 'staff', 'bendahara']);
        })
            ->where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name'])
            ->map(fn (User $u): array => [
                'id' => $u->id,
                'name' => $u->name,
            ]);

        $today = now()->toDateString();
        $stats = [
            'today_total' => SchoolGuestbookEntry::whereDate('checked_in_at', $today)->count(),
            'currently_in' => SchoolGuestbookEntry::where('status', 'checked_in')->count(),
            'today_checked_out' => SchoolGuestbookEntry::whereDate('checked_in_at', $today)
                ->where('status', 'checked_out')
                ->count(),
            'month_total' => SchoolGuestbookEntry::whereMonth('checked_in_at', now()->month)
                ->whereYear('checked_in_at', now()->year)
                ->count(),
        ];

        return Inertia::render('FrontOffice/Guestbook/Index', [
            'entries' => $entries,
            'staffList' => $staffList,
            'stats' => $stats,
            'filters' => [
                'search' => $search,
                'visitor_type' => $visitorType,
                'status' => $status,
                'date_from' => $dateFrom,
                'date_to' => $dateTo,
            ],
            'schoolInfo' => $this->resolveSchoolInfo(),
            'flashStatus' => $request->session()->get('status'),
        ]);
    }

    /**
     * Catat Tamu Baru dari Dashboard Admin / Resepsionis.
     */
    public function store(Request $request): RedirectResponse
    {
        $entry = $this->createEntryFromRequest($request, Auth::user()?->id);

        return back()->with('status', "Tamu {$entry->full_name} berhasil dicatat (Kode: {$entry->visitor_code}).");
    }

    /**
     * Proses Check-Out Tamu (Catat Jam Pulang).
     */
    public function checkout(Request $request, string|int $id): RedirectResponse
    {
        $entry = SchoolGuestbookEntry::findOrFail($id);

        if ($entry->status === 'checked_out') {
            return back()->with('status', "Tamu {$entry->full_name} sudah tercatat pulang sebelumnya.");
        }

        $validated = $request->validate([
            'notes' => ['nullable', 'string', 'max:500'],
        ]);

        $entry->update([
            'status' => 'checked_out',
            'checked_out_at' => now(),
            'checked_out_by_user_id' => Auth::user()?->id,
            'notes' => $validated['notes'] ?? $entry->notes,
        ]);

        return back()->with('status', "Check-out tamu {$entry->full_name} berhasil dicatat.");
    }

    /**
     * Hapus Entri Buku Tamu beserta file fotonya.
     */
    public function destroy(string|int $id): RedirectResponse
    {
        $entry = SchoolGuestbookEntry::findOrFail($id);

        if ($entry->photo_path && Storage::disk('local')->exists($entry->photo_path)) {
            Storage::disk('local')->delete($entry->photo_path);
        }

        $entry->delete();

        return back()->with('status', 'Catatan buku tamu berhasil dihapus.');
    }

    /**
     * Sajikan Foto Tamu secara Aman (Tenant-Scoped & Terautentikasi).
     */
    public function photo(string|int $id): StreamedResponse
    {
        $entry = SchoolGuestbookEntry::findOrFail($id);

        if (! $entry->photo_path || str_contains($entry->photo_path, '..') || ! Storage::disk('local')->exists($entry->photo_path)) {
            abort(404);
        }

        return Storage::disk('local')->response($entry->photo_path);
    }

    /**
     * Ekspor Laporan PDF Buku Tamu sesuai filter aktif.
     */
    public function exportPdf(Request $request): HttpResponse
    {
        $search = trim((string) $request->input('search', ''));
        $visitorType = (string) $request->input('visitor_type', 'all');
        $status = (string) $request->input('status', 'all');
        $dateFrom = (string) $request->input('date_from', '');
        $dateTo = (string) $request->input('date_to', '');

        $entries = $this->buildFilteredQuery($search, $visitorType, $status, $dateFrom, $dateTo)
            ->orderByDesc('checked_in_at')
            ->orderByDesc('id')
            ->limit(300)
            ->get();

        $schoolInfo = $this->resolveSchoolInfo();

        $pdf = Pdf::loadView('pdf.guestbook-report', [
            'schoolInfo' => $schoolInfo,
            'entries' => $entries,
            'filters' => [
                'search' => $search,
                'visitor_type' => $visitorType,
                'status' => $status,
                'date_from' => $dateFrom,
                'date_to' => $dateTo,
            ],
            'printedAt' => now(),
        ])->setPaper('a4', 'landscape');

        return $pdf->stream('Laporan_Buku_Tamu_'.now()->format('Y-m-d').'.pdf');
    }

    /**
     * Halaman Mode Kios Lobi Sekolah (Self Check-In & Check-Out Tamu Tanpa Login).
     */
    public function kiosk(Request $request): Response
    {
        $staffHosts = User::whereHas('roles', function (Builder $q): void {
            $q->whereIn('name', ['admin', 'kepala_sekolah', 'operator', 'guru', 'guru_bk', 'staff']);
        })
            ->where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name'])
            ->map(fn (User $u): array => [
                'id' => $u->id,
                'name' => $u->name,
            ]);

        return Inertia::render('Public/GuestbookKiosk', [
            'schoolInfo' => $this->resolveSchoolInfo(),
            'staffHosts' => $staffHosts,
            'currentlyInCount' => SchoolGuestbookEntry::where('status', 'checked_in')->count(),
            'todayCount' => SchoolGuestbookEntry::whereDate('checked_in_at', now()->toDateString())->count(),
            'receipt' => $request->session()->get('guestbook_receipt'),
            'checkoutMessage' => $request->session()->get('guestbook_checkout'),
        ]);
    }

    /**
     * Simpan Kunjungan Tamu dari Kios Lobi Publik.
     */
    public function kioskStore(Request $request): RedirectResponse
    {
        $entry = $this->createEntryFromRequest($request, null);

        return back()->with('guestbook_receipt', [
            'visitor_code' => $entry->visitor_code,
            'full_name' => $entry->full_name,
            'host_name' => $entry->host_name,
            'purpose' => $entry->purpose,
            'badge_number' => $entry->badge_number,
            'checked_in_at' => $entry->checked_in_at?->format('d M Y H:i').' WIB',
        ]);
    }

    /**
     * Self Check-Out Tamu di Kios Lobi berdasarkan Kode Kunjungan.
     */
    public function kioskCheckout(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'visitor_code' => ['required', 'string', 'max:40'],
        ]);

        $code = strtoupper(trim($validated['visitor_code']));
        $entry = SchoolGuestbookEntry::where('visitor_code', $code)->first();

        if (! $entry) {
            throw ValidationException::withMessages([
                'visitor_code' => 'Kode kunjungan tidak ditemukan. Pastikan kode yang dimasukkan sudah benar.',
            ]);
        }

        if ($entry->status === 'checked_out') {
            return back()->with('guestbook_checkout', "Kunjungan atas nama {$entry->full_name} ({$entry->visitor_code}) sudah berstatus selesai.");
        }

        $entry->update([
            'status' => 'checked_out',
            'checked_out_at' => now(),
        ]);

        return back()->with('guestbook_checkout', "Terima kasih {$entry->full_name}, check-out ({$entry->visitor_code}) berhasil dicatat.");
    }

    /**
     * Validasi & Simpan Entri Buku Tamu Baru (Bersama untuk Admin & Kios).
     */
    private function createEntryFromRequest(Request $request, ?int $recordedByUserId): SchoolGuestbookEntry
    {
        $validated = $request->validate([
            'full_name' => ['required', 'string', 'max:150'],
            'visitor_type' => ['required', 'in:wali_murid,tamu_dinas,mitra_industri,calon_siswa,alumni,tamu_umum'],
            'institution' => ['nullable', 'string', 'max:180'],
            'phone' => ['nullable', 'string', 'max:40'],
            'identity_number' => ['nullable', 'string', 'max:60'],
            'vehicle_plate' => ['nullable', 'string', 'max:30'],
            'host_user_id' => ['nullable', 'integer'],
            'host_name' => ['nullable', 'string', 'max:150'],
            'purpose' => ['required', 'string', 'max:1000'],
            'badge_number' => ['nullable', 'string', 'max:30'],
            'notes' => ['nullable', 'string', 'max:500'],
            'photo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
            'photo_data' => ['nullable', 'string', 'max:4200000'],
            'signature' => ['nullable', 'string', 'max:500000'],
        ]);

        $hostUser = ! empty($validated['host_user_id'])
            ? User::where('id', $validated['host_user_id'])->first()
            : null;

        $hostName = trim((string) ($validated['host_name'] ?? ''));
        if ($hostName === '' && $hostUser) {
            $hostName = $hostUser->name;
        }
        if ($hostName === '') {
            throw ValidationException::withMessages([
                'host_name' => 'Tujuan / pihak yang ingin ditemui wajib diisi atau dipilih.',
            ]);
        }

        $signature = $validated['signature'] ?? null;
        if (! empty($signature) && ! str_starts_with($signature, 'data:image/')) {
            throw ValidationException::withMessages([
                'signature' => 'Format tanda tangan digital tidak valid.',
            ]);
        }

        $photoPath = null;
        if ($request->hasFile('photo')) {
            $photoPath = $request->file('photo')->store('guestbook/photos', 'local');
        } elseif (! empty($validated['photo_data'])) {
            $photoPath = $this->storeBase64Photo($validated['photo_data']);
        }

        return SchoolGuestbookEntry::create([
            'visitor_code' => $this->generateVisitorCode(),
            'full_name' => trim($validated['full_name']),
            'visitor_type' => $validated['visitor_type'],
            'institution' => $validated['institution'] ?? null,
            'phone' => $validated['phone'] ?? null,
            'identity_number' => $validated['identity_number'] ?? null,
            'vehicle_plate' => ! empty($validated['vehicle_plate']) ? strtoupper(trim($validated['vehicle_plate'])) : null,
            'host_user_id' => $hostUser?->id,
            'host_name' => $hostName,
            'purpose' => trim($validated['purpose']),
            'badge_number' => $validated['badge_number'] ?? null,
            'photo_path' => $photoPath,
            'signature' => $signature ?: null,
            'status' => 'checked_in',
            'checked_in_at' => now(),
            'recorded_by_user_id' => $recordedByUserId,
            'notes' => $validated['notes'] ?? null,
        ]);
    }

    /**
     * Simpan foto webcam base64 secara aman ke local disk.
     */
    private function storeBase64Photo(string $dataUrl): string
    {
        if (! preg_match('/^data:image\/(png|jpe?g|webp);base64,(.+)$/', $dataUrl, $matches)) {
            throw ValidationException::withMessages([
                'photo_data' => 'Format foto kamera harus berupa PNG, JPG, atau WEBP.',
            ]);
        }

        $binary = base64_decode($matches[2], true);
        if ($binary === false || strlen($binary) > 3 * 1024 * 1024) {
            throw ValidationException::withMessages([
                'photo_data' => 'Data foto kamera tidak valid atau melebihi batas 3 MB.',
            ]);
        }

        $ext = $matches[1] === 'jpeg' ? 'jpg' : $matches[1];
        $path = 'guestbook/photos/'.now()->format('Ymd').'_'.Str::random(16).'.'.$ext;
        Storage::disk('local')->put($path, $binary);

        return $path;
    }

    /**
     * Bangun query terfilter untuk tabel & ekspor PDF.
     *
     * @return Builder<SchoolGuestbookEntry>
     */
    private function buildFilteredQuery(
        string $search,
        string $visitorType,
        string $status,
        string $dateFrom,
        string $dateTo
    ): Builder {
        $query = SchoolGuestbookEntry::with(['hostUser', 'recordedBy', 'checkedOutBy']);

        if ($search !== '') {
            $query->where(function (Builder $q) use ($search): void {
                $q->where('full_name', 'like', "%{$search}%")
                    ->orWhere('visitor_code', 'like', "%{$search}%")
                    ->orWhere('institution', 'like', "%{$search}%")
                    ->orWhere('phone', 'like', "%{$search}%")
                    ->orWhere('host_name', 'like', "%{$search}%")
                    ->orWhere('purpose', 'like', "%{$search}%")
                    ->orWhere('vehicle_plate', 'like', "%{$search}%");
            });
        }

        if ($visitorType !== '' && $visitorType !== 'all') {
            $query->where('visitor_type', $visitorType);
        }

        if ($status !== '' && $status !== 'all') {
            $query->where('status', $status);
        }

        if ($dateFrom !== '') {
            $query->whereDate('checked_in_at', '>=', Carbon::parse($dateFrom)->toDateString());
        }

        if ($dateTo !== '') {
            $query->whereDate('checked_in_at', '<=', Carbon::parse($dateTo)->toDateString());
        }

        return $query;
    }

    /**
     * Generate kode unik kunjungan harian (misal: TM-20261208-A1B2).
     */
    private function generateVisitorCode(): string
    {
        $prefix = 'TM-'.now()->format('Ymd').'-';

        do {
            $code = $prefix.Str::upper(Str::random(4));
        } while (SchoolGuestbookEntry::where('visitor_code', $code)->exists());

        return $code;
    }

    /**
     * Format satu entri tamu untuk frontend Inertia.
     *
     * @return array<string, mixed>
     */
    private function transformEntry(SchoolGuestbookEntry $entry): array
    {
        return [
            'id' => $entry->id,
            'visitor_code' => $entry->visitor_code,
            'full_name' => $entry->full_name,
            'visitor_type' => $entry->visitor_type,
            'institution' => $entry->institution ?: '-',
            'phone' => $entry->phone ?: '-',
            'identity_number' => $entry->identity_number ?: '-',
            'vehicle_plate' => $entry->vehicle_plate ?: '-',
            'host_name' => $entry->host_name,
            'purpose' => $entry->purpose,
            'badge_number' => $entry->badge_number ?: '-',
            'has_photo' => ! empty($entry->photo_path),
            'photo_url' => ! empty($entry->photo_path) ? route('front-office.guestbook.photo', $entry->id) : null,
            'signature' => $entry->signature,
            'status' => $entry->status,
            'checked_in_at' => $entry->checked_in_at?->format('d M Y H:i'),
            'checked_out_at' => $entry->checked_out_at?->format('d M Y H:i'),
            'recorded_by' => $entry->recordedBy?->name ?? 'Kios Lobi Mandiri',
            'checked_out_by' => $entry->checkedOutBy?->name,
            'notes' => $entry->notes,
        ];
    }

    /**
     * Ambil identitas resmi sekolah untuk tampilan lobi & laporan PDF.
     *
     * @return array{name: string, npsn: string, address: string, phone: string, email: string, principal_name: string}
     */
    private function resolveSchoolInfo(): array
    {
        $website = SchoolWebsite::first();
        $tenant = tenant();
        $tenantName = $tenant instanceof Tenant ? (string) ($tenant->name ?? '') : '';
        $tenantNpsn = $tenant instanceof Tenant ? (string) ($tenant->npsn ?? '') : '';

        return [
            'name' => $website?->school_name ?: ($tenantName !== '' ? $tenantName : 'Sekolah'),
            'npsn' => $website?->npsn ?: ($tenantNpsn !== '' ? $tenantNpsn : '-'),
            'address' => $website?->address ?: 'Alamat sekolah belum dikonfigurasi',
            'phone' => $website?->phone ?: ($website?->whatsapp ?: '-'),
            'email' => $website?->email ?: '-',
            'principal_name' => $website?->principal_name ?: 'Kepala Sekolah',
        ];
    }
}
