<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\ParentTeacherNote;
use App\Models\StudentProfile;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ParentBookController extends Controller
{
    public function index(Request $request): Response
    {
        $category = (string) $request->query('category', 'all');
        $search = trim((string) $request->query('search', ''));
        $unreadOnly = $request->boolean('unread');

        $query = $this->scopedNotes()
            ->whereNull('parent_note_id')
            ->with([
                'student.user:id,name',
                'student.classroom:id,name',
                'teacher:id,name',
                'replies.sender:id,name',
            ])
            ->latest('updated_at')
            ->latest('id');

        if (in_array($category, ['akademik', 'perilaku', 'kehadiran', 'umum'], true)) {
            $query->where('category', $category);
        }

        if ($unreadOnly) {
            $query->where('is_read_by_teacher', false);
        }

        if ($search !== '') {
            $query->where(function (Builder $q) use ($search) {
                $q->where('subject', 'like', "%{$search}%")
                    ->orWhere('message', 'like', "%{$search}%")
                    ->orWhereHas('student.user', fn (Builder $u) => $u->where('name', 'like', "%{$search}%"));
            });
        }

        $threads = $query->paginate(15)->withQueryString();

        $base = $this->scopedNotes()->whereNull('parent_note_id');
        $stats = [
            'total_threads' => (clone $base)->count(),
            'unread_by_teacher' => (clone $base)->where('is_read_by_teacher', false)->count(),
            'unread_by_parent' => (clone $base)->where('is_read_by_parent', false)->count(),
            'with_replies' => (clone $base)->has('replies')->count(),
        ];

        $studentsQuery = StudentProfile::query()
            ->with(['user:id,name', 'classroom:id,name'])
            ->where('academic_status', 'active')
            ->limit(250);

        $tenantId = $this->currentTenantId();
        if ($tenantId) {
            $studentsQuery->where('tenant_id', $tenantId);
        }

        $students = $studentsQuery->get()
            ->map(fn (StudentProfile $s): array => [
                'id' => $s->id,
                'name' => (string) ($s->user->name ?? 'Siswa #'.$s->id),
                'nisn' => (string) ($s->nisn ?? '-'),
                'classroom' => (string) ($s->classroom->name ?? '-'),
            ])
            ->values();

        return Inertia::render('Counseling/ParentBook/Index', [
            'threads' => $threads,
            'stats' => $stats,
            'students' => $students,
            'filters' => [
                'category' => $category,
                'search' => $search,
                'unread' => $unreadOnly,
            ],
            'flashStatus' => session('status'),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'student_id' => ['required', 'integer'],
            'category' => ['required', 'in:akademik,perilaku,kehadiran,umum'],
            'subject' => ['required', 'string', 'max:255'],
            'message' => ['required', 'string', 'max:5000'],
        ]);

        $studentQuery = StudentProfile::query()->where('id', (int) $validated['student_id']);
        $tenantId = $this->currentTenantId();
        if ($tenantId) {
            $studentQuery->where('tenant_id', $tenantId);
        }
        $student = $studentQuery->first();

        if (! $student) {
            return back()->withErrors(['student_id' => 'Data siswa tidak ditemukan di sekolah ini.']);
        }

        ParentTeacherNote::create([
            'tenant_id' => $tenantId ?? $student->tenant_id,
            'student_id' => $student->id,
            'teacher_id' => auth()->id(),
            'sender_role' => 'teacher',
            'sender_user_id' => auth()->id(),
            'category' => $validated['category'],
            'subject' => $validated['subject'],
            'message' => $validated['message'],
            'is_read_by_teacher' => true,
            'is_read_by_parent' => false,
        ]);

        return back()->with('status', 'Catatan Buku Penghubung berhasil dikirim ke orang tua.');
    }

    public function reply(Request $request, int $id): RedirectResponse
    {
        $thread = $this->scopedNotes()->whereNull('parent_note_id')->where('id', $id)->firstOrFail();

        $validated = $request->validate([
            'message' => ['required', 'string', 'max:5000'],
        ]);

        ParentTeacherNote::create([
            'tenant_id' => $thread->tenant_id,
            'student_id' => $thread->student_id,
            'teacher_id' => $thread->teacher_id ?? auth()->id(),
            'parent_note_id' => $thread->id,
            'sender_role' => 'teacher',
            'sender_user_id' => auth()->id(),
            'category' => $thread->category,
            'message' => $validated['message'],
            'is_read_by_teacher' => true,
            'is_read_by_parent' => false,
        ]);

        $thread->update([
            'is_read_by_teacher' => true,
            'is_read_by_parent' => false,
        ]);

        return back()->with('status', 'Balasan berhasil dikirim.');
    }

    public function markRead(int $id): RedirectResponse
    {
        $thread = $this->scopedNotes()->whereNull('parent_note_id')->where('id', $id)->firstOrFail();
        $thread->update([
            'is_read_by_teacher' => true,
            'read_at' => $thread->read_at ?? now(),
        ]);

        return back();
    }

    public function destroy(int $id): RedirectResponse
    {
        $thread = $this->scopedNotes()->whereNull('parent_note_id')->where('id', $id)->firstOrFail();
        $thread->delete();

        return back()->with('status', 'Catatan Buku Penghubung berhasil dihapus.');
    }

    /**
     * Halaman Buku Penghubung di Portal Orang Tua (khusus anak yang terhubung).
     */
    public function parentIndex(Request $request): Response
    {
        $user = auth()->user();
        $childrenQuery = StudentProfile::query()
            ->with(['user:id,name', 'classroom:id,name']);

        $tenantId = $this->currentTenantId();
        if ($tenantId) {
            $childrenQuery->where('tenant_id', $tenantId);
        }

        if ($user && ! $user->hasAnyRole(['admin', 'kepala_sekolah'])) {
            $childrenQuery->where('parent_user_id', $user->id);
        }

        $children = $childrenQuery->get();
        $childIds = $children->pluck('id')->all();

        $threads = $childIds === []
            ? []
            : $this->scopedNotes()
                ->whereNull('parent_note_id')
                ->whereIn('student_id', $childIds)
                ->with(['student.user:id,name', 'student.classroom:id,name', 'teacher:id,name', 'replies.sender:id,name'])
                ->latest('updated_at')
                ->latest('id')
                ->get();

        return Inertia::render('Portal/ParentBook', [
            'threads' => $threads,
            'children' => $children->map(fn (StudentProfile $c): array => [
                'id' => $c->id,
                'name' => (string) ($c->user->name ?? 'Siswa #'.$c->id),
                'classroom' => (string) ($c->classroom->name ?? '-'),
            ])->values(),
            'flashStatus' => session('status'),
        ]);
    }

    public function parentReply(Request $request, int $id): RedirectResponse
    {
        $thread = $this->findAuthorizedParentThread($id);

        $validated = $request->validate([
            'message' => ['required', 'string', 'max:5000'],
        ]);

        ParentTeacherNote::create([
            'tenant_id' => $thread->tenant_id,
            'student_id' => $thread->student_id,
            'teacher_id' => $thread->teacher_id,
            'parent_note_id' => $thread->id,
            'sender_role' => 'parent',
            'sender_user_id' => auth()->id(),
            'category' => $thread->category,
            'message' => $validated['message'],
            'is_read_by_parent' => true,
            'is_read_by_teacher' => false,
        ]);

        $thread->update([
            'is_read_by_parent' => true,
            'is_read_by_teacher' => false,
            'read_at' => $thread->read_at ?? now(),
        ]);

        return back()->with('status', 'Balasan berhasil dikirim ke wali kelas.');
    }

    public function parentMarkRead(int $id): RedirectResponse
    {
        $thread = $this->findAuthorizedParentThread($id);
        $thread->update([
            'is_read_by_parent' => true,
            'read_at' => $thread->read_at ?? now(),
        ]);

        return back();
    }

    private function findAuthorizedParentThread(int $id): ParentTeacherNote
    {
        $query = $this->scopedNotes()->whereNull('parent_note_id')->where('id', $id);
        $user = auth()->user();

        if ($user && ! $user->hasAnyRole(['admin', 'kepala_sekolah'])) {
            $query->whereHas('student', fn (Builder $q) => $q->where('parent_user_id', $user->id));
        }

        return $query->firstOrFail();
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
     * @return Builder<ParentTeacherNote>
     */
    private function scopedNotes(): Builder
    {
        $query = ParentTeacherNote::query();
        $tenantId = $this->currentTenantId();
        if ($tenantId) {
            $query->where('tenant_id', $tenantId);
        }

        return $query;
    }
}
