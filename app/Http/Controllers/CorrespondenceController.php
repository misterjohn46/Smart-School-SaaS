<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\ResolvesSchoolIdentity;
use App\Models\CorrespondenceLetter;
use App\Models\SchoolWebsite;
use App\Models\StudentProfile;
use App\Models\Tenant;
use App\Models\User;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class CorrespondenceController extends Controller
{
    use ResolvesSchoolIdentity;

    public function index(Request $request): Response
    {
        $direction = (string) $request->query('direction', 'all');
        $status = (string) $request->query('status', 'all');
        $category = (string) $request->query('category', 'all');
        $search = trim((string) $request->query('search', ''));

        $query = $this->scopedLetters()
            ->with(['dispositionTo:id,name', 'approvedBy:id,name', 'creator:id,name', 'student.user:id,name', 'student.classroom:id,name'])
            ->latest('letter_date')
            ->latest('id');

        if (in_array($direction, ['inbound', 'outbound'], true)) {
            $query->where('direction', $direction);
        }

        if (in_array($status, ['draft', 'pending_approval', 'approved', 'dispatched', 'archived'], true)) {
            $query->where('status', $status);
        }

        if (in_array($category, ['umum', 'keterangan_siswa', 'surat_tugas', 'undangan', 'pindah', 'sk'], true)) {
            $query->where('category', $category);
        }

        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('reference_number', 'like', "%{$search}%")
                    ->orWhere('subject', 'like', "%{$search}%")
                    ->orWhere('counterparty_name', 'like', "%{$search}%")
                    ->orWhere('verification_token', 'like', "%{$search}%");
            });
        }

        $letters = $query->paginate(15)->withQueryString();

        $baseStats = $this->scopedLetters();
        $stats = [
            'total' => (clone $baseStats)->count(),
            'inbound' => (clone $baseStats)->where('direction', 'inbound')->count(),
            'outbound' => (clone $baseStats)->where('direction', 'outbound')->count(),
            'pending_approval' => (clone $baseStats)->where('status', 'pending_approval')->count(),
            'approved' => (clone $baseStats)->whereIn('status', ['approved', 'dispatched'])->count(),
        ];

        $staffList = User::query()
            ->whereHas('roles', fn ($q) => $q->whereIn('name', ['admin', 'kepala_sekolah', 'operator', 'guru', 'staff', 'guru_bk', 'bendahara']))
            ->orderBy('name')
            ->get(['id', 'name']);

        $students = StudentProfile::query()
            ->with(['user:id,name', 'classroom:id,name'])
            ->where('academic_status', 'active')
            ->limit(200)
            ->get()
            ->map(fn (StudentProfile $s): array => [
                'id' => $s->id,
                'name' => (string) ($s->user->name ?? 'Siswa #'.$s->id),
                'nisn' => (string) ($s->nisn ?? '-'),
                'classroom' => (string) ($s->classroom->name ?? '-'),
            ])
            ->values();

        return Inertia::render('FrontOffice/Correspondence/Index', [
            'letters' => $letters,
            'stats' => $stats,
            'staffList' => $staffList,
            'students' => $students,
            'schoolInfo' => $this->resolveSchoolIdentity(),
            'filters' => [
                'direction' => $direction,
                'status' => $status,
                'category' => $category,
                'search' => $search,
            ],
            'flashStatus' => session('status'),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'direction' => ['required', 'in:inbound,outbound'],
            'category' => ['required', 'in:umum,keterangan_siswa,surat_tugas,undangan,pindah,sk'],
            'reference_number' => ['nullable', 'string', 'max:100'],
            'subject' => ['required', 'string', 'max:255'],
            'counterparty_name' => ['required', 'string', 'max:255'],
            'letter_date' => ['required', 'date'],
            'received_date' => ['nullable', 'date'],
            'body' => ['nullable', 'string', 'max:10000'],
            'priority' => ['required', 'in:normal,important,urgent'],
            'student_id' => ['nullable', 'integer'],
            'signer_name' => ['nullable', 'string', 'max:255'],
            'signer_title' => ['nullable', 'string', 'max:255'],
            'attachment' => ['nullable', 'file', 'mimes:pdf,jpg,jpeg,png,webp', 'max:5120'],
        ]);

        $studentId = null;
        if (! empty($validated['student_id'])) {
            $student = StudentProfile::where('id', (int) $validated['student_id'])->first();
            if (! $student) {
                return back()->withErrors(['student_id' => 'Data siswa tidak ditemukan di sekolah ini.']);
            }
            $studentId = $student->id;
        }

        $school = $this->resolveSchoolIdentity();
        $refNumber = trim((string) ($validated['reference_number'] ?? ''));
        if ($refNumber === '') {
            $refNumber = $this->generateReferenceNumber($validated['direction'], $validated['category'], (string) $validated['letter_date']);
        }

        $attachmentPath = null;
        $attachmentName = null;
        if ($request->hasFile('attachment')) {
            $file = $request->file('attachment');
            $tenantSlug = Str::slug((string) (auth()->user()?->tenant_id ?? 'default'));
            $safeName = Str::random(16).'.'.$file->getClientOriginalExtension();
            $attachmentPath = $file->storeAs("correspondence/{$tenantSlug}", $safeName, 'secure');
            $attachmentName = $file->getClientOriginalName();
        }

        $status = $validated['direction'] === 'inbound' ? 'archived' : 'pending_approval';

        CorrespondenceLetter::create([
            'tenant_id' => auth()->user()?->tenant_id ?? (function_exists('tenant') ? tenant('id') : null),
            'direction' => $validated['direction'],
            'category' => $validated['category'],
            'reference_number' => $refNumber,
            'subject' => $validated['subject'],
            'counterparty_name' => $validated['counterparty_name'],
            'letter_date' => $validated['letter_date'],
            'received_date' => $validated['received_date'] ?? ($validated['direction'] === 'inbound' ? now()->toDateString() : null),
            'body' => $validated['body'] ?? null,
            'status' => $status,
            'priority' => $validated['priority'],
            'student_id' => $studentId,
            'signer_name' => trim((string) ($validated['signer_name'] ?? '')) ?: $school['principal_name'],
            'signer_title' => trim((string) ($validated['signer_title'] ?? '')) ?: 'Kepala Sekolah',
            'attachment_path' => $attachmentPath,
            'attachment_name' => $attachmentName,
            'verification_token' => CorrespondenceLetter::generateVerificationToken(),
            'created_by_user_id' => auth()->id(),
        ]);

        return back()->with('status', "Surat \"{$refNumber}\" berhasil dicatat.");
    }

    public function dispose(Request $request, int $id): RedirectResponse
    {
        $letter = $this->scopedLetters()->where('id', $id)->firstOrFail();

        $validated = $request->validate([
            'disposition_to_user_id' => ['required', 'integer'],
            'disposition_note' => ['nullable', 'string', 'max:2000'],
            'mark_completed' => ['nullable', 'boolean'],
        ]);

        $targetUser = User::where('id', (int) $validated['disposition_to_user_id'])->first();
        if (! $targetUser) {
            return back()->withErrors(['disposition_to_user_id' => 'Pegawai tujuan disposisi tidak ditemukan.']);
        }

        $letter->update([
            'disposition_to_user_id' => $targetUser->id,
            'disposition_note' => $validated['disposition_note'] ?? null,
            'disposition_at' => now(),
            'completed_at' => ! empty($validated['mark_completed']) ? now() : $letter->completed_at,
            'status' => ! empty($validated['mark_completed']) ? 'archived' : 'dispatched',
        ]);

        return back()->with('status', "Disposisi surat {$letter->reference_number} berhasil dikirim ke {$targetUser->name}.");
    }

    public function approve(Request $request, int $id): RedirectResponse
    {
        $letter = $this->scopedLetters()->where('id', $id)->firstOrFail();
        $school = $this->resolveSchoolIdentity();

        $letter->update([
            'status' => 'approved',
            'approved_by_user_id' => auth()->id(),
            'approved_at' => now(),
            'signer_name' => $letter->signer_name ?: $school['principal_name'],
            'signer_title' => $letter->signer_title ?: 'Kepala Sekolah',
        ]);

        return back()->with('status', "Surat {$letter->reference_number} telah disetujui & siap dicetak.");
    }

    public function attachment(int $id): StreamedResponse
    {
        $letter = $this->scopedLetters()->where('id', $id)->firstOrFail();

        if (! $letter->attachment_path || ! Storage::disk('secure')->exists($letter->attachment_path)) {
            abort(404, 'Lampiran surat tidak ditemukan.');
        }

        return Storage::disk('secure')->download(
            $letter->attachment_path,
            $letter->attachment_name ?: basename($letter->attachment_path)
        );
    }

    public function exportSinglePdf(int $id): HttpResponse
    {
        $letter = $this->scopedLetters()
            ->with(['student.user', 'student.classroom', 'approvedBy'])
            ->where('id', $id)
            ->firstOrFail();

        $school = $this->resolveSchoolIdentity();
        $verifyUrl = route('correspondence.verify', $letter->verification_token);

        $pdf = Pdf::loadView('pdf.correspondence-letter', [
            'letter' => $letter,
            'school' => $school,
            'verifyUrl' => $verifyUrl,
        ])->setPaper('a4', 'portrait');

        $safeFile = Str::slug($letter->reference_number ?: 'surat').'.pdf';

        return $pdf->stream($safeFile);
    }

    public function exportAgendaPdf(Request $request): HttpResponse
    {
        $direction = (string) $request->query('direction', 'all');
        $query = $this->scopedLetters()
            ->with(['dispositionTo:id,name', 'approvedBy:id,name'])
            ->latest('letter_date')
            ->latest('id');

        if (in_array($direction, ['inbound', 'outbound'], true)) {
            $query->where('direction', $direction);
        }

        $letters = $query->get();
        $school = $this->resolveSchoolIdentity();

        $pdf = Pdf::loadView('pdf.correspondence-agenda', [
            'letters' => $letters,
            'school' => $school,
            'direction' => $direction,
            'printedAt' => now()->format('d M Y, H:i'),
        ])->setPaper('a4', 'landscape');

        return $pdf->stream('buku-agenda-surat.pdf');
    }

    public function destroy(int $id): RedirectResponse
    {
        $letter = $this->scopedLetters()->where('id', $id)->firstOrFail();

        if ($letter->attachment_path && Storage::disk('secure')->exists($letter->attachment_path)) {
            Storage::disk('secure')->delete($letter->attachment_path);
        }

        $letter->delete();

        return back()->with('status', 'Arsip surat berhasil dihapus.');
    }

    /**
     * Halaman publik verifikasi keaslian surat via kode/QR.
     */
    public function verifyPublic(string $token): Response
    {
        $cleanToken = strtoupper(trim($token));
        $letter = CorrespondenceLetter::withoutGlobalScopes()
            ->with(['approvedBy:id,name'])
            ->where('verification_token', $cleanToken)
            ->first();

        $school = null;
        if ($letter) {
            $website = SchoolWebsite::withoutGlobalScopes()->where('tenant_id', $letter->tenant_id)->first();
            $tenant = $letter->tenant_id ? Tenant::find($letter->tenant_id) : null;
            $school = [
                'name' => trim((string) ($website?->school_name ?? '')) ?: (trim((string) ($tenant?->school_name ?? '')) ?: (string) config('app.name', 'SIAKAD')),
                'npsn' => trim((string) ($website?->npsn ?? '')) ?: (trim((string) ($tenant?->npsn ?? '')) ?: '-'),
                'address' => trim((string) ($website?->address ?? '')) ?: '-',
            ];
        }

        return Inertia::render('Public/VerifyLetter', [
            'valid' => $letter !== null,
            'token' => $cleanToken,
            'letter' => $letter ? [
                'reference_number' => $letter->reference_number,
                'direction' => $letter->direction,
                'category' => $letter->category,
                'subject' => $letter->subject,
                'counterparty_name' => $letter->counterparty_name,
                'letter_date' => $letter->letter_date->format('d M Y'),
                'status' => $letter->status,
                'signer_name' => $letter->signer_name,
                'signer_title' => $letter->signer_title,
                'approved_at' => $letter->approved_at?->format('d M Y, H:i'),
                'verification_token' => $letter->verification_token,
            ] : null,
            'school' => $school,
        ]);
    }

    private function generateReferenceNumber(string $direction, string $category, string $letterDate): string
    {
        $year = date('Y', strtotime($letterDate) ?: time());
        $month = (int) date('n', strtotime($letterDate) ?: time());
        $romans = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
        $romanMonth = $romans[$month];

        $code = match ($category) {
            'keterangan_siswa' => 'SKET',
            'surat_tugas' => 'ST',
            'undangan' => 'UND',
            'pindah' => 'SPD',
            'sk' => 'SK',
            default => $direction === 'inbound' ? 'SM' : 'SRT',
        };

        $seq = $this->scopedLetters()
            ->where('direction', $direction)
            ->whereYear('letter_date', (int) $year)
            ->count() + 1;

        return sprintf('%03d/%s/%s/%s', $seq, $code, $romanMonth, $year);
    }

    /**
     * @return Builder<CorrespondenceLetter>
     */
    private function scopedLetters(): Builder
    {
        $query = CorrespondenceLetter::query();
        $tenantId = (function_exists('tenant') && tenant()) ? tenant('id') : auth()->user()?->tenant_id;
        if ($tenantId) {
            $query->where('tenant_id', $tenantId);
        }

        return $query;
    }
}
