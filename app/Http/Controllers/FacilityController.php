<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\ResolvesSchoolIdentity;
use App\Models\FacilityAsset;
use App\Models\FacilityLoan;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Inertia\Inertia;
use Inertia\Response;

class FacilityController extends Controller
{
    use ResolvesSchoolIdentity;

    public function index(Request $request): Response
    {
        $category = (string) $request->query('category', 'all');
        $condition = (string) $request->query('condition', 'all');
        $search = trim((string) $request->query('search', ''));

        $assetsQuery = $this->scopedAssets()->latest('id');

        if (in_array($category, ['elektronik', 'mebel', 'lab', 'ruangan', 'olahraga', 'atk', 'lainnya'], true)) {
            $assetsQuery->where('category', $category);
        }

        if (in_array($condition, ['baik', 'rusak_ringan', 'rusak_berat'], true)) {
            $assetsQuery->where('condition', $condition);
        }

        if ($search !== '') {
            $assetsQuery->where(function (Builder $q) use ($search) {
                $q->where('asset_code', 'like', "%{$search}%")
                    ->orWhere('name', 'like', "%{$search}%")
                    ->orWhere('location', 'like', "%{$search}%");
            });
        }

        $assets = $assetsQuery->paginate(15)->withQueryString();

        $loans = $this->scopedLoans()
            ->with(['asset:id,asset_code,name,location', 'borrower:id,name', 'approvedBy:id,name'])
            ->latest('start_at')
            ->limit(50)
            ->get();

        $bookableAssets = $this->scopedAssets()
            ->where('is_bookable', true)
            ->orderBy('name')
            ->get(['id', 'asset_code', 'name', 'location', 'quantity', 'condition']);

        $baseAssets = $this->scopedAssets();
        $stats = [
            'total_assets' => (clone $baseAssets)->count(),
            'total_units' => (int) (clone $baseAssets)->sum('quantity'),
            'damaged' => (clone $baseAssets)->whereIn('condition', ['rusak_ringan', 'rusak_berat'])->count(),
            'active_loans' => $this->scopedLoans()->whereIn('status', ['pending', 'approved'])->count(),
            'total_value' => (int) (clone $baseAssets)->sum('purchase_price'),
        ];

        return Inertia::render('FrontOffice/Facilities/Index', [
            'assets' => $assets,
            'loans' => $loans,
            'bookableAssets' => $bookableAssets,
            'stats' => $stats,
            'filters' => [
                'category' => $category,
                'condition' => $condition,
                'search' => $search,
            ],
            'flashStatus' => session('status'),
        ]);
    }

    public function storeAsset(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'asset_code' => ['nullable', 'string', 'max:60'],
            'name' => ['required', 'string', 'max:255'],
            'category' => ['required', 'in:elektronik,mebel,lab,ruangan,olahraga,atk,lainnya'],
            'location' => ['nullable', 'string', 'max:255'],
            'condition' => ['required', 'in:baik,rusak_ringan,rusak_berat'],
            'quantity' => ['required', 'integer', 'min:1', 'max:100000'],
            'funding_source' => ['nullable', 'string', 'max:40'],
            'purchase_year' => ['nullable', 'integer', 'min:1990', 'max:2100'],
            'purchase_price' => ['nullable', 'integer', 'min:0'],
            'is_bookable' => ['nullable', 'boolean'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ]);

        $code = trim((string) ($validated['asset_code'] ?? ''));
        if ($code === '') {
            $seq = $this->scopedAssets()->count() + 1;
            $code = sprintf('AST-%s-%04d', date('Y'), $seq);
        }

        FacilityAsset::create([
            'tenant_id' => $this->currentTenantId(),
            'asset_code' => $code,
            'name' => $validated['name'],
            'category' => $validated['category'],
            'location' => $validated['location'] ?? null,
            'condition' => $validated['condition'],
            'quantity' => (int) $validated['quantity'],
            'funding_source' => $validated['funding_source'] ?? null,
            'purchase_year' => $validated['purchase_year'] ?? null,
            'purchase_price' => (int) ($validated['purchase_price'] ?? 0),
            'is_bookable' => (bool) ($validated['is_bookable'] ?? false),
            'notes' => $validated['notes'] ?? null,
        ]);

        return back()->with('status', "Aset \"{$validated['name']}\" ({$code}) berhasil ditambahkan.");
    }

    public function updateAsset(Request $request, int $id): RedirectResponse
    {
        $asset = $this->scopedAssets()->where('id', $id)->firstOrFail();

        $validated = $request->validate([
            'condition' => ['required', 'in:baik,rusak_ringan,rusak_berat'],
            'quantity' => ['required', 'integer', 'min:1', 'max:100000'],
            'location' => ['nullable', 'string', 'max:255'],
            'is_bookable' => ['nullable', 'boolean'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ]);

        $asset->update([
            'condition' => $validated['condition'],
            'quantity' => (int) $validated['quantity'],
            'location' => $validated['location'] ?? $asset->location,
            'is_bookable' => (bool) ($validated['is_bookable'] ?? $asset->is_bookable),
            'notes' => $validated['notes'] ?? $asset->notes,
        ]);

        return back()->with('status', "Data aset \"{$asset->name}\" diperbarui.");
    }

    public function destroyAsset(int $id): RedirectResponse
    {
        $asset = $this->scopedAssets()->where('id', $id)->firstOrFail();
        $asset->delete();

        return back()->with('status', 'Data aset berhasil dihapus.');
    }

    public function storeLoan(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'asset_id' => ['required', 'integer'],
            'quantity' => ['required', 'integer', 'min:1', 'max:1000'],
            'start_at' => ['required', 'date'],
            'end_at' => ['required', 'date', 'after:start_at'],
            'purpose' => ['required', 'string', 'max:255'],
        ]);

        $asset = $this->scopedAssets()->where('id', (int) $validated['asset_id'])->first();
        if (! $asset) {
            return back()->withErrors(['asset_id' => 'Aset/ruangan tidak ditemukan di sekolah ini.']);
        }

        // Cek bentrok jadwal untuk ruangan/aset yang sudah disetujui
        $hasConflict = $this->scopedLoans()
            ->where('asset_id', $asset->id)
            ->where('status', 'approved')
            ->where('start_at', '<', $validated['end_at'])
            ->where('end_at', '>', $validated['start_at'])
            ->exists();

        if ($hasConflict) {
            return back()->withErrors(['start_at' => "Jadwal peminjaman \"{$asset->name}\" bentrok dengan peminjaman lain yang sudah disetujui."]);
        }

        FacilityLoan::create([
            'tenant_id' => $this->currentTenantId() ?? $asset->tenant_id,
            'asset_id' => $asset->id,
            'borrower_user_id' => auth()->id(),
            'quantity' => (int) $validated['quantity'],
            'start_at' => $validated['start_at'],
            'end_at' => $validated['end_at'],
            'purpose' => $validated['purpose'],
            'status' => 'pending',
        ]);

        return back()->with('status', "Pengajuan peminjaman \"{$asset->name}\" berhasil dikirim.");
    }

    public function approveLoan(int $id): RedirectResponse
    {
        $loan = $this->scopedLoans()->where('id', $id)->firstOrFail();

        $hasConflict = $this->scopedLoans()
            ->where('asset_id', $loan->asset_id)
            ->where('id', '!=', $loan->id)
            ->where('status', 'approved')
            ->where('start_at', '<', $loan->end_at)
            ->where('end_at', '>', $loan->start_at)
            ->exists();

        if ($hasConflict) {
            return back()->withErrors(['start_at' => 'Tidak dapat menyetujui karena jadwal bentrok dengan peminjaman lain.']);
        }

        $loan->update([
            'status' => 'approved',
            'approved_by_user_id' => auth()->id(),
        ]);

        return back()->with('status', 'Peminjaman berhasil disetujui.');
    }

    public function rejectLoan(int $id): RedirectResponse
    {
        $loan = $this->scopedLoans()->where('id', $id)->firstOrFail();
        $loan->update([
            'status' => 'rejected',
            'approved_by_user_id' => auth()->id(),
        ]);

        return back()->with('status', 'Peminjaman ditolak.');
    }

    public function returnLoan(Request $request, int $id): RedirectResponse
    {
        $loan = $this->scopedLoans()->with('asset')->where('id', $id)->firstOrFail();

        $validated = $request->validate([
            'return_condition' => ['required', 'in:baik,rusak_ringan,rusak_berat'],
            'return_notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $loan->update([
            'status' => 'returned',
            'return_condition' => $validated['return_condition'],
            'return_notes' => $validated['return_notes'] ?? null,
            'returned_at' => now(),
        ]);

        if ($loan->asset && $validated['return_condition'] !== 'baik') {
            $loan->asset->update(['condition' => $validated['return_condition']]);
        }

        return back()->with('status', 'Pengembalian aset berhasil dicatat.');
    }

    public function exportPdf(): HttpResponse
    {
        $assets = $this->scopedAssets()->orderBy('category')->orderBy('asset_code')->get();
        $school = $this->resolveSchoolIdentity();

        $pdf = Pdf::loadView('pdf.facility-assets', [
            'assets' => $assets,
            'school' => $school,
            'totalValue' => (int) $assets->sum('purchase_price'),
            'printedAt' => now()->format('d M Y, H:i'),
        ])->setPaper('a4', 'landscape');

        return $pdf->stream('inventaris-sarpras.pdf');
    }

    private function currentTenantId(): ?string
    {
        if (function_exists('tenant') && tenant()) {
            return (string) tenant('id');
        }

        $userTenant = auth()->user()?->tenant_id;

        return $userTenant ? (string) $userTenant : null;
    }

    /**
     * @return Builder<FacilityAsset>
     */
    private function scopedAssets(): Builder
    {
        $query = FacilityAsset::query();
        $tenantId = $this->currentTenantId();
        if ($tenantId) {
            $query->where('tenant_id', $tenantId);
        }

        return $query;
    }

    /**
     * @return Builder<FacilityLoan>
     */
    private function scopedLoans(): Builder
    {
        $query = FacilityLoan::query();
        $tenantId = $this->currentTenantId();
        if ($tenantId) {
            $query->where('tenant_id', $tenantId);
        }

        return $query;
    }
}
