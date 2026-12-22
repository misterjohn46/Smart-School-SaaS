<?php

declare(strict_types=1);

namespace App\Http\Controllers\Central;

use App\Http\Controllers\Controller;
use App\Models\CorrespondenceLetter;
use App\Models\FacilityAsset;
use App\Models\Foundation;
use App\Models\StudentBill;
use App\Models\StudentProfile;
use App\Models\Tenant;
use App\Models\User;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class FoundationDashboardController extends Controller
{
    public function index(Request $request): Response
    {
        $foundations = Foundation::query()
            ->with(['tenants:id,school_name'])
            ->orderBy('name')
            ->get();

        $selectedId = (int) $request->query('foundation_id', 0);
        $selectedFoundation = $foundations->firstWhere('id', $selectedId) ?? $foundations->first();

        $unitReports = [];
        $summary = [
            'schools' => 0,
            'students' => 0,
            'teachers' => 0,
            'billed' => 0.0,
            'collected' => 0.0,
            'outstanding' => 0.0,
            'asset_value' => 0,
        ];

        if ($selectedFoundation) {
            $built = $this->buildFoundationReport($selectedFoundation);
            $unitReports = $built['units'];
            $summary = $built['summary'];
        }

        $allTenants = Tenant::query()
            ->orderBy('school_name')
            ->get()
            ->map(fn ($t): array => [
                'id' => (string) $t->getKey(),
                'name' => (string) ($t->getAttribute('school_name') ?: $t->getKey()),
            ])
            ->values();

        return Inertia::render('Central/Foundations/Index', [
            'foundations' => $foundations->map(fn (Foundation $f): array => [
                'id' => $f->id,
                'name' => $f->name,
                'code' => $f->code,
                'head_name' => $f->head_name,
                'phone' => $f->phone,
                'email' => $f->email,
                'address' => $f->address,
                'is_active' => $f->is_active,
                'tenant_ids' => $f->tenants->pluck('id')->values()->all(),
                'tenants_count' => $f->tenants->count(),
            ])->values(),
            'selectedFoundationId' => $selectedFoundation?->id,
            'summary' => $summary,
            'unitReports' => $unitReports,
            'allTenants' => $allTenants,
            'flashStatus' => session('status'),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'code' => ['nullable', 'string', 'max:40', 'unique:foundations,code'],
            'head_name' => ['nullable', 'string', 'max:255'],
            'phone' => ['nullable', 'string', 'max:40'],
            'email' => ['nullable', 'email', 'max:255'],
            'address' => ['nullable', 'string', 'max:1000'],
            'tenant_ids' => ['nullable', 'array'],
            'tenant_ids.*' => ['string'],
        ]);

        $foundation = Foundation::create([
            'name' => $validated['name'],
            'code' => trim((string) ($validated['code'] ?? '')) ?: null,
            'head_name' => $validated['head_name'] ?? null,
            'phone' => $validated['phone'] ?? null,
            'email' => $validated['email'] ?? null,
            'address' => $validated['address'] ?? null,
            'is_active' => true,
        ]);

        if (! empty($validated['tenant_ids'])) {
            $validIds = Tenant::query()->whereIn('id', $validated['tenant_ids'])->pluck('id')->all();
            $foundation->tenants()->sync($validIds);
        }

        return redirect()->route('central.foundations.index', ['foundation_id' => $foundation->id])
            ->with('status', "Yayasan \"{$foundation->name}\" berhasil dibuat.");
    }

    public function syncTenants(Request $request, int $id): RedirectResponse
    {
        $foundation = Foundation::findOrFail($id);

        $validated = $request->validate([
            'tenant_ids' => ['nullable', 'array'],
            'tenant_ids.*' => ['string'],
        ]);

        $validIds = empty($validated['tenant_ids'])
            ? []
            : Tenant::query()->whereIn('id', $validated['tenant_ids'])->pluck('id')->all();

        $foundation->tenants()->sync($validIds);

        return back()->with('status', "Daftar unit sekolah untuk \"{$foundation->name}\" diperbarui.");
    }

    public function destroy(int $id): RedirectResponse
    {
        $foundation = Foundation::findOrFail($id);
        $name = $foundation->name;
        $foundation->delete();

        return redirect()->route('central.foundations.index')
            ->with('status', "Grup yayasan \"{$name}\" berhasil dihapus (data sekolah tetap aman).");
    }

    public function exportPdf(int $id): HttpResponse
    {
        $foundation = Foundation::with('tenants:id,school_name')->findOrFail($id);
        $report = $this->buildFoundationReport($foundation);

        $pdf = Pdf::loadView('pdf.foundation-report', [
            'foundation' => $foundation,
            'summary' => $report['summary'],
            'units' => $report['units'],
            'printedAt' => now()->format('d M Y, H:i'),
        ])->setPaper('a4', 'landscape');

        return $pdf->stream('laporan-yayasan-'.Str::slug($foundation->name).'.pdf');
    }

    /**
     * @return array{summary: array<string, int|float>, units: list<array<string, mixed>>}
     */
    private function buildFoundationReport(Foundation $foundation): array
    {
        $units = [];
        $totalStudents = 0;
        $totalTeachers = 0;
        $totalBilled = 0.0;
        $totalCollected = 0.0;
        $totalAssetValue = 0;

        foreach ($foundation->tenants as $tenant) {
            $tenantId = (string) $tenant->getKey();

            $students = StudentProfile::withoutTenancy()
                ->where('tenant_id', $tenantId)
                ->where('academic_status', 'active')
                ->count();

            $teachers = User::query()
                ->where('tenant_id', $tenantId)
                ->whereHas('roles', fn ($q) => $q->whereIn('name', ['guru', 'kepala_sekolah']))
                ->count();

            $billed = (float) StudentBill::withoutTenancy()->where('tenant_id', $tenantId)->sum('amount');
            $collected = (float) StudentBill::withoutTenancy()->where('tenant_id', $tenantId)->sum('paid_amount');
            $outstanding = max(0.0, $billed - $collected);

            $assetValue = (int) FacilityAsset::withoutTenancy()->where('tenant_id', $tenantId)->sum('purchase_price');
            $lettersCount = CorrespondenceLetter::withoutTenancy()->where('tenant_id', $tenantId)->count();

            $collectionRate = $billed > 0 ? (int) round(($collected / $billed) * 100) : 0;

            $units[] = [
                'tenant_id' => $tenantId,
                'name' => (string) ($tenant->getAttribute('school_name') ?: $tenantId),
                'students' => $students,
                'teachers' => $teachers,
                'billed' => $billed,
                'collected' => $collected,
                'outstanding' => $outstanding,
                'collection_rate' => $collectionRate,
                'asset_value' => $assetValue,
                'letters' => $lettersCount,
            ];

            $totalStudents += $students;
            $totalTeachers += $teachers;
            $totalBilled += $billed;
            $totalCollected += $collected;
            $totalAssetValue += $assetValue;
        }

        return [
            'summary' => [
                'schools' => count($units),
                'students' => $totalStudents,
                'teachers' => $totalTeachers,
                'billed' => $totalBilled,
                'collected' => $totalCollected,
                'outstanding' => max(0.0, $totalBilled - $totalCollected),
                'asset_value' => $totalAssetValue,
            ],
            'units' => $units,
        ];
    }
}
