<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\LibraryBook;
use App\Models\LibraryLoan;
use App\Models\StudentProfile;
use App\Rules\TenantExists;
use App\Services\TenantSubscriptionService;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class LibraryController extends Controller
{
    private const FINE_PER_DAY = 1000;

    public function index(Request $request): Response
    {
        $search = trim((string) $request->input('search', ''));
        $category = trim((string) $request->input('category', ''));
        $loanStatus = trim((string) $request->input('loan_status', ''));

        $booksQuery = LibraryBook::query()->orderBy('title');
        if ($search !== '') {
            $booksQuery->where(function ($q) use ($search): void {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('code', 'like', "%{$search}%")
                    ->orWhere('author', 'like', "%{$search}%")
                    ->orWhere('isbn', 'like', "%{$search}%");
            });
        }
        if ($category !== '') {
            $booksQuery->where('category', $category);
        }

        $books = $booksQuery->take(250)->get()->map(fn (LibraryBook $b): array => [
            'id' => $b->id,
            'hashid' => $b->hashid,
            'code' => $b->code,
            'isbn' => $b->isbn,
            'title' => $b->title,
            'author' => $b->author,
            'publisher' => $b->publisher,
            'publish_year' => $b->publish_year,
            'category' => $b->category,
            'shelf_location' => $b->shelf_location,
            'total_copies' => (int) $b->total_copies,
            'available_copies' => (int) $b->available_copies,
            'has_ebook' => ! empty($b->ebook_path),
            'ebook_title' => $b->ebook_title ?: $b->title,
            'ebook_url' => ! empty($b->ebook_path) ? route('library.ebook', $b->hashid) : null,
            'description' => $b->description,
            'is_active' => $b->is_active,
        ])->values()->all();

        $loansQuery = LibraryLoan::with(['book', 'studentProfile.classroom', 'processor'])
            ->orderByDesc('borrowed_at')
            ->orderByDesc('id');

        if (in_array($loanStatus, ['borrowed', 'returned', 'lost'], true)) {
            $loansQuery->where('status', $loanStatus);
        }

        $today = Carbon::today();
        $loans = $loansQuery->take(200)->get()->map(function (LibraryLoan $l) use ($today): array {
            $isOverdue = $l->status === 'borrowed' && $l->due_date->lt($today);
            $lateDays = $isOverdue ? (int) $l->due_date->diffInDays($today) : 0;

            return [
                'id' => $l->id,
                'hashid' => $l->hashid,
                'loan_number' => $l->loan_number,
                'book_id' => $l->library_book_id,
                'book_code' => $l->book?->code ?? '-',
                'book_title' => $l->book?->title ?? 'Buku',
                'student_name' => $l->studentProfile?->full_name ?? 'Siswa',
                'student_nisn' => $l->studentProfile?->nisn ?? '-',
                'classroom_name' => $l->studentProfile?->classroom?->name ?? '-',
                'borrow_method' => $l->borrow_method,
                'borrowed_at' => $l->borrowed_at->format('Y-m-d H:i'),
                'due_date' => $l->due_date->toDateString(),
                'returned_at' => $l->returned_at?->format('Y-m-d H:i'),
                'fine_amount' => (float) $l->fine_amount,
                'estimated_fine' => $l->status === 'borrowed' ? $lateDays * self::FINE_PER_DAY : (float) $l->fine_amount,
                'is_overdue' => $isOverdue,
                'status' => $l->status,
                'notes' => $l->notes,
            ];
        })->values()->all();

        $categories = LibraryBook::query()
            ->distinct()
            ->orderBy('category')
            ->pluck('category')
            ->filter()
            ->values()
            ->all();

        $students = StudentProfile::with('classroom')
            ->orderBy('full_name')
            ->get()
            ->map(fn (StudentProfile $s): array => [
                'id' => $s->id,
                'name' => $s->full_name ?: '-',
                'nisn' => $s->nisn ?: '-',
                'rfid_uid' => $s->rfid_uid,
                'classroom_name' => $s->classroom?->name ?? '-',
            ])->values()->all();

        return Inertia::render('Library/Index', [
            'books' => $books,
            'loans' => $loans,
            'categories' => $categories,
            'students' => $students,
            'filters' => [
                'search' => $search,
                'category' => $category,
                'loan_status' => $loanStatus,
            ],
            'stats' => [
                'total_titles' => LibraryBook::count(),
                'available_copies' => (int) LibraryBook::sum('available_copies'),
                'active_loans' => LibraryLoan::where('status', 'borrowed')->count(),
                'overdue_loans' => LibraryLoan::where('status', 'borrowed')->whereDate('due_date', '<', $today)->count(),
                'total_ebooks' => LibraryBook::whereNotNull('ebook_path')->count(),
            ],
            'finePerDay' => self::FINE_PER_DAY,
            'flashStatus' => session('status'),
        ]);
    }

    public function studentCatalog(Request $request): Response
    {
        $search = trim((string) $request->input('search', ''));
        $query = LibraryBook::query()->where('is_active', true)->orderBy('title');

        if ($search !== '') {
            $query->where(function ($q) use ($search): void {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('author', 'like', "%{$search}%")
                    ->orWhere('category', 'like', "%{$search}%");
            });
        }

        $books = $query->take(200)->get()->map(fn (LibraryBook $b): array => [
            'id' => $b->id,
            'hashid' => $b->hashid,
            'code' => $b->code,
            'title' => $b->title,
            'author' => $b->author,
            'category' => $b->category,
            'shelf_location' => $b->shelf_location,
            'available_copies' => (int) $b->available_copies,
            'has_ebook' => ! empty($b->ebook_path),
            'ebook_url' => ! empty($b->ebook_path) ? route('library.ebook', $b->hashid) : null,
            'description' => $b->description,
        ])->values()->all();

        return Inertia::render('Library/Catalog', [
            'books' => $books,
            'search' => $search,
        ]);
    }

    public function storeBook(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'code' => ['nullable', 'string', 'max:50'],
            'isbn' => ['nullable', 'string', 'max:30'],
            'title' => ['required', 'string', 'max:200'],
            'author' => ['nullable', 'string', 'max:150'],
            'publisher' => ['nullable', 'string', 'max:150'],
            'publish_year' => ['nullable', 'integer', 'min:1900', 'max:2100'],
            'category' => ['required', 'string', 'max:80'],
            'shelf_location' => ['nullable', 'string', 'max:80'],
            'total_copies' => ['required', 'integer', 'min:0', 'max:10000'],
            'ebook' => ['nullable', 'file', 'mimes:pdf', 'max:20480'],
            'description' => ['nullable', 'string', 'max:2000'],
        ]);

        $ebookPath = null;
        $ebookTitle = null;
        if ($request->hasFile('ebook')) {
            $file = $request->file('ebook');
            app(TenantSubscriptionService::class)->assertCanStoreBytes((int) ($file->getSize() ?: 0), 'ebook');
            $stored = $file->store('library_ebooks', 'secure');
            $ebookPath = $stored !== false ? $stored : null;
            $ebookTitle = $file->getClientOriginalName();
        }

        $code = trim((string) ($validated['code'] ?? ''));
        if ($code === '') {
            $code = 'BK-'.strtoupper(Str::random(6));
        }

        LibraryBook::create([
            'code' => strtoupper($code),
            'isbn' => $validated['isbn'] ?? null,
            'title' => $validated['title'],
            'author' => $validated['author'] ?? null,
            'publisher' => $validated['publisher'] ?? null,
            'publish_year' => $validated['publish_year'] ?? null,
            'category' => $validated['category'],
            'shelf_location' => $validated['shelf_location'] ?? null,
            'total_copies' => (int) $validated['total_copies'],
            'available_copies' => (int) $validated['total_copies'],
            'ebook_path' => $ebookPath,
            'ebook_title' => $ebookTitle,
            'description' => $validated['description'] ?? null,
            'is_active' => true,
        ]);

        return back()->with('status', "Buku '{$validated['title']}' berhasil ditambahkan ke katalog perpustakaan.");
    }

    public function updateBook(Request $request, string|int $id): RedirectResponse
    {
        $book = $this->resolveBook($id);

        $validated = $request->validate([
            'code' => ['required', 'string', 'max:50'],
            'isbn' => ['nullable', 'string', 'max:30'],
            'title' => ['required', 'string', 'max:200'],
            'author' => ['nullable', 'string', 'max:150'],
            'publisher' => ['nullable', 'string', 'max:150'],
            'publish_year' => ['nullable', 'integer', 'min:1900', 'max:2100'],
            'category' => ['required', 'string', 'max:80'],
            'shelf_location' => ['nullable', 'string', 'max:80'],
            'total_copies' => ['required', 'integer', 'min:0', 'max:10000'],
            'ebook' => ['nullable', 'file', 'mimes:pdf', 'max:20480'],
            'description' => ['nullable', 'string', 'max:2000'],
        ]);

        $ebookPath = $book->ebook_path;
        $ebookTitle = $book->ebook_title;
        if ($request->hasFile('ebook')) {
            $file = $request->file('ebook');
            app(TenantSubscriptionService::class)->assertCanStoreBytes((int) ($file->getSize() ?: 0), 'ebook');
            $stored = $file->store('library_ebooks', 'secure');
            if ($stored !== false) {
                if ($book->ebook_path && Storage::disk('secure')->exists($book->ebook_path)) {
                    Storage::disk('secure')->delete($book->ebook_path);
                }
                $ebookPath = $stored;
                $ebookTitle = $file->getClientOriginalName();
            }
        }

        $borrowedCount = $book->loans()->where('status', 'borrowed')->count();
        $newTotal = (int) $validated['total_copies'];
        $newAvailable = max(0, $newTotal - $borrowedCount);

        $book->update([
            'code' => strtoupper(trim($validated['code'])),
            'isbn' => $validated['isbn'] ?? null,
            'title' => $validated['title'],
            'author' => $validated['author'] ?? null,
            'publisher' => $validated['publisher'] ?? null,
            'publish_year' => $validated['publish_year'] ?? null,
            'category' => $validated['category'],
            'shelf_location' => $validated['shelf_location'] ?? null,
            'total_copies' => $newTotal,
            'available_copies' => $newAvailable,
            'ebook_path' => $ebookPath,
            'ebook_title' => $ebookTitle,
            'description' => $validated['description'] ?? null,
        ]);

        return back()->with('status', "Data buku '{$book->title}' berhasil diperbarui.");
    }

    public function destroyBook(string|int $id): RedirectResponse
    {
        $book = $this->resolveBook($id);
        if ($book->ebook_path && Storage::disk('secure')->exists($book->ebook_path)) {
            Storage::disk('secure')->delete($book->ebook_path);
        }
        $book->delete();

        return back()->with('status', 'Buku berhasil dihapus dari katalog.');
    }

    public function ebook(string $hashId): StreamedResponse
    {
        $book = LibraryBook::findByHashId($hashId);
        if (! $book || ! $book->ebook_path || ! Storage::disk('secure')->exists($book->ebook_path)) {
            abort(404, 'Berkas e-book PDF tidak ditemukan.');
        }

        $filename = Str::slug($book->title).'.pdf';

        return Storage::disk('secure')->response($book->ebook_path, $filename, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'inline; filename="'.$filename.'"',
        ]);
    }

    public function lookupRfid(Request $request): JsonResponse
    {
        $code = trim((string) $request->input('rfid_uid', ''));
        if ($code === '') {
            return response()->json(['message' => 'Masukkan atau tap kartu RFID / NISN siswa.'], 422);
        }

        $student = StudentProfile::with('classroom')
            ->where('rfid_uid', $code)
            ->orWhere('nisn', $code)
            ->first();

        if (! $student) {
            return response()->json(['message' => 'Siswa dengan kartu RFID / NISN tersebut tidak ditemukan.'], 404);
        }

        $activeLoans = LibraryLoan::with('book')
            ->where('student_profile_id', $student->id)
            ->where('status', 'borrowed')
            ->orderBy('due_date')
            ->get()
            ->map(fn (LibraryLoan $l): array => [
                'id' => $l->id,
                'hashid' => $l->hashid,
                'loan_number' => $l->loan_number,
                'book_code' => $l->book?->code ?? '-',
                'book_title' => $l->book?->title ?? 'Buku',
                'due_date' => $l->due_date->toDateString(),
            ])->values()->all();

        return response()->json([
            'student' => [
                'id' => $student->id,
                'name' => $student->full_name ?: '-',
                'nisn' => $student->nisn ?: '-',
                'rfid_uid' => $student->rfid_uid,
                'classroom_name' => $student->classroom?->name ?? '-',
            ],
            'active_loans' => $activeLoans,
        ]);
    }

    public function borrowBook(Request $request): RedirectResponse|JsonResponse
    {
        $validated = $request->validate([
            'student_profile_id' => ['nullable', TenantExists::make('student_profiles')],
            'rfid_uid' => ['nullable', 'string', 'max:60'],
            'library_book_id' => ['nullable', TenantExists::make('library_books')],
            'book_code' => ['nullable', 'string', 'max:50'],
            'due_date' => ['nullable', 'date'],
            'notes' => ['nullable', 'string', 'max:255'],
        ]);

        $student = ! empty($validated['student_profile_id'])
            ? StudentProfile::find((int) $validated['student_profile_id'])
            : (! empty($validated['rfid_uid'])
                ? StudentProfile::where('rfid_uid', trim($validated['rfid_uid']))
                    ->orWhere('nisn', trim($validated['rfid_uid']))
                    ->first()
                : null);

        if (! $student) {
            throw ValidationException::withMessages(['student_profile_id' => 'Data siswa peminjam tidak ditemukan.']);
        }

        $method = ! empty($validated['rfid_uid']) ? 'rfid' : 'manual';
        $dueDate = ! empty($validated['due_date'])
            ? Carbon::parse($validated['due_date'])->toDateString()
            : Carbon::today()->addDays(7)->toDateString();

        $loan = DB::transaction(function () use ($validated, $student, $method, $dueDate, $request): LibraryLoan {
            $bookQuery = LibraryBook::query()->lockForUpdate();
            if (! empty($validated['library_book_id'])) {
                $bookQuery->where('id', (int) $validated['library_book_id']);
            } elseif (! empty($validated['book_code'])) {
                $bookQuery->where('code', strtoupper(trim($validated['book_code'])));
            } else {
                throw ValidationException::withMessages(['library_book_id' => 'Pilih buku atau scan kode katalog buku.']);
            }

            /** @var LibraryBook|null $book */
            $book = $bookQuery->first();
            if (! $book) {
                throw ValidationException::withMessages(['book_code' => 'Buku dengan kode tersebut tidak ditemukan.']);
            }
            if ($book->available_copies <= 0) {
                throw ValidationException::withMessages(['library_book_id' => "Stok fisik buku '{$book->title}' sedang habis."]);
            }

            $book->decrement('available_copies');

            return LibraryLoan::create([
                'loan_number' => 'PJM-'.Carbon::now()->format('Ymd').'-'.strtoupper(Str::random(4)),
                'library_book_id' => $book->id,
                'student_profile_id' => $student->id,
                'processed_by_user_id' => $request->user()?->id,
                'borrow_method' => $method,
                'borrowed_at' => Carbon::now(),
                'due_date' => $dueDate,
                'fine_amount' => 0,
                'status' => 'borrowed',
                'notes' => $validated['notes'] ?? null,
            ]);
        });

        $message = "Peminjaman {$loan->loan_number} untuk {$student->full_name} berhasil dicatat.";
        if ($request->expectsJson()) {
            return response()->json(['status' => 'borrowed', 'message' => $message, 'loan_number' => $loan->loan_number]);
        }

        return back()->with('status', $message);
    }

    public function returnBook(Request $request, string|int $id): RedirectResponse|JsonResponse
    {
        $loan = $this->resolveLoan($id);

        $fine = DB::transaction(function () use ($loan): float {
            /** @var LibraryLoan $locked */
            $locked = LibraryLoan::where('id', $loan->id)->lockForUpdate()->firstOrFail();
            if ($locked->status === 'returned') {
                return (float) $locked->fine_amount;
            }

            $today = Carbon::today();
            $lateDays = $locked->due_date->lt($today) ? (int) $locked->due_date->diffInDays($today) : 0;
            $fineAmount = (float) ($lateDays * self::FINE_PER_DAY);

            $locked->update([
                'status' => 'returned',
                'returned_at' => Carbon::now(),
                'fine_amount' => $fineAmount,
            ]);

            $book = LibraryBook::where('id', $locked->library_book_id)->lockForUpdate()->first();
            if ($book && $book->available_copies < $book->total_copies) {
                $book->increment('available_copies');
            }

            return $fineAmount;
        });

        $fineMsg = $fine > 0 ? ' Denda keterlambatan: Rp '.number_format($fine, 0, ',', '.').'.' : '';
        $message = "Buku berhasil dikembalikan.{$fineMsg}";

        if ($request->expectsJson()) {
            return response()->json(['status' => 'returned', 'fine_amount' => $fine, 'message' => $message]);
        }

        return back()->with('status', $message);
    }

    public function exportCsv(): StreamedResponse
    {
        $books = LibraryBook::orderBy('title')->get();

        return response()->streamDownload(function () use ($books): void {
            $out = fopen('php://output', 'w');
            if ($out === false) {
                return;
            }
            fwrite($out, "\xEF\xBB\xBF");
            fputcsv($out, ['Kode', 'ISBN', 'Judul', 'Penulis', 'Penerbit', 'Tahun', 'Kategori', 'Rak', 'Total', 'Tersedia', 'E-Book PDF']);
            foreach ($books as $b) {
                fputcsv($out, [
                    $this->safeCsv($b->code),
                    $this->safeCsv((string) ($b->isbn ?? '')),
                    $this->safeCsv($b->title),
                    $this->safeCsv((string) ($b->author ?? '')),
                    $this->safeCsv((string) ($b->publisher ?? '')),
                    $b->publish_year ?? '',
                    $this->safeCsv($b->category),
                    $this->safeCsv((string) ($b->shelf_location ?? '')),
                    $b->total_copies,
                    $b->available_copies,
                    $b->ebook_path ? 'Ya' : 'Tidak',
                ]);
            }
            fclose($out);
        }, 'Katalog_Perpustakaan.csv', ['Content-Type' => 'text/csv; charset=UTF-8']);
    }

    private function safeCsv(string $value): string
    {
        if ($value !== '' && in_array($value[0], ['=', '+', '-', '@', "\t", "\r"], true)) {
            return "'".$value;
        }

        return $value;
    }

    private function resolveBook(string|int $id): LibraryBook
    {
        if (is_numeric($id)) {
            return LibraryBook::findOrFail((int) $id);
        }

        return LibraryBook::findByHashId((string) $id) ?? LibraryBook::findOrFail($id);
    }

    private function resolveLoan(string|int $id): LibraryLoan
    {
        if (is_numeric($id)) {
            return LibraryLoan::findOrFail((int) $id);
        }

        return LibraryLoan::findByHashId((string) $id) ?? LibraryLoan::findOrFail($id);
    }
}
