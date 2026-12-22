<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Models\Attendance;
use App\Models\LessonSchedule;
use App\Models\SchoolWebsite;
use App\Models\StudentProfile;
use App\Models\TeachingJournal;
use App\Models\Tenant;
use App\Models\User;
use App\Services\AttendanceService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Stancl\Tenancy\Database\Models\Domain;

class MobileController extends Controller
{
    public function school(Request $request): JsonResponse
    {
        abort_if(tenancy()->initialized, 404);
        $data = $request->validate(['school' => ['required', 'string', 'max:253']]);
        $code = strtolower(trim($data['school']));
        $school = ctype_digit($code)
            ? Tenant::where('npsn', $code)->firstOrFail()
            : Tenant::findOrFail(Domain::where('domain', $code)->firstOrFail()->tenant_id);
        $domains = Domain::where('tenant_id', $school->getTenantKey())->get()
            ->filter(fn (Domain $domain): bool => (bool) preg_match('/\A[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?\z/i', (string) $domain->domain)
            );
        $domain = $domains->first(fn (Domain $domain): bool => str_ends_with($domain->domain, '.'.$request->getHost()))
            ?? $domains->first();
        abort_if($domain === null, 404);

        $website = $school->run(fn () => SchoolWebsite::first());

        return response()->json([
            'name' => $website?->school_name ?: $school->school_name,
            'origin' => 'https://'.$domain->domain,
            'logo' => $website?->logo_path ? route('school.media', ['path' => 'image', 'file' => $website->logo_path], false) : null,
            'color' => $website?->primary_color,
        ]);
    }

    public function login(LoginRequest $request): JsonResponse
    {
        abort_unless(tenancy()->initialized, 404);
        $expectedRole = match ($request->input('login_type', 'staff')) {
            'parent' => 'orang_tua',
            'student' => 'siswa',
            default => 'guru',
        };
        if ($expectedRole === 'orang_tua') {
            $request->validate(['birth_date' => ['required', 'date_format:Y-m-d']]);
        }
        $request->merge(['remember' => false]);
        $request->authenticate();
        $user = $request->user();
        $role = $this->role($user);
        abort_unless($role === $expectedRole && $user->hasVerifiedEmail(), 403);

        return response()->json([
            'token' => $user->createToken('android', ['mobile'], now()->addHours(12))->plainTextToken,
            'role' => $role,
        ]);
    }

    public function home(Request $request): JsonResponse
    {
        $user = $this->mobileUser($request);
        $role = $this->role($user);
        $data = ['name' => $user->name, 'role' => $role];
        if ($role === 'orang_tua') {
            $data['children'] = StudentProfile::with(['classroom', 'bills'])
                ->where('parent_user_id', $user->id)->orderBy('full_name')->get()
                ->map(fn (StudentProfile $child): array => [
                    'id' => $child->id,
                    'name' => $child->full_name,
                    'classroom' => $child->classroom?->name,
                    'attendance' => $this->attendance($child->user_id),
                    'bills' => $child->bills->whereIn('status', ['unpaid', 'partial'])
                        ->map(fn ($bill): array => ['title' => $bill->title, 'remaining' => (float) $bill->remaining_amount])
                        ->values(),
                ]);
        } else {
            $student = $role === 'siswa' ? $user->studentProfile : null;
            $data['classroom'] = $student?->classroom?->name;
            $data['nisn'] = $student?->nisn;
            $data['attendance'] = $this->attendance($user->id);
            $day = $this->day();
            $data['schedule'] = LessonSchedule::with(['classroom', 'subject'])->active()
                ->where('day_of_week', $day)
                ->when($role === 'guru', fn ($query) => $query->where('teacher_user_id', $user->id),
                    fn ($query) => $query->where('classroom_id', $student?->classroom_id ?? 0))
                ->orderBy('start_time')->get()
                ->map(fn (LessonSchedule $lesson): array => [
                    'id' => $lesson->id,
                    'subject' => $lesson->subject?->name,
                    'classroom' => $lesson->classroom?->name,
                    'time' => $lesson->time_slot,
                ]);
            if ($role === 'guru') {
                $data['journals'] = TeachingJournal::where('teacher_user_id', $user->id)->latest('date')->limit(10)
                    ->get(['topic_title', 'date'])->map(fn (TeachingJournal $journal): array => [
                        'title' => $journal->topic_title,
                        'date' => $journal->date->toDateString(),
                    ]);
            }
        }

        return response()->json($data);
    }

    public function checkIn(Request $request, AttendanceService $attendance): JsonResponse
    {
        $user = $this->mobileUser($request);
        abort_unless($this->role($user) === 'guru', 403);
        $position = $request->validate([
            'latitude' => ['required', 'numeric', 'between:-90,90'],
            'longitude' => ['required', 'numeric', 'between:-180,180'],
        ]);
        $result = $attendance->recordGpsAttendance($user, (float) $position['latitude'], (float) $position['longitude']);

        return response()->json($result, $result['success'] ? 200 : 422);
    }

    public function journal(Request $request): JsonResponse
    {
        $user = $this->mobileUser($request);
        abort_unless($this->role($user) === 'guru', 403);
        $data = $request->validate([
            'schedule_id' => ['required', 'integer'],
            'topic_title' => ['required', 'string', 'max:255'],
            'learning_activity' => ['required', 'string', 'max:5000'],
            'jp_count' => ['required', 'integer', 'between:1,20'],
        ]);

        DB::transaction(function () use ($user, $data): void {
            $lesson = LessonSchedule::active()->where('teacher_user_id', $user->id)
                ->where('day_of_week', $this->day())->lockForUpdate()->findOrFail($data['schedule_id']);

            $existing = TeachingJournal::where('teacher_user_id', $user->id)
                ->where('lesson_schedule_id', $lesson->id)->whereDate('date', today())->exists();
            abort_if($existing, 409, 'Jurnal untuk jadwal ini sudah tercatat.');

            TeachingJournal::create([
                'teacher_user_id' => $user->id,
                'lesson_schedule_id' => $lesson->id,
                'date' => today()->toDateString(),
                'academic_year_id' => $lesson->academic_year_id,
                'classroom_id' => $lesson->classroom_id,
                'subject_id' => $lesson->subject_id,
                'time_slot' => $lesson->time_slot,
                'topic_title' => $data['topic_title'],
                'learning_activity' => $data['learning_activity'],
                'teaching_method' => 'pembelajaran',
                'status' => 'terlaksana',
                'jp_count' => $data['jp_count'],
            ]);
        });

        return response()->json(['message' => 'Jurnal berhasil disimpan.'], 201);
    }

    public function cbtTicket(Request $request): JsonResponse
    {
        $user = $this->mobileUser($request);
        abort_unless($this->role($user) === 'siswa' && $user->studentProfile, 403);
        $ticket = Str::random(64);
        Cache::put($this->ticketKey($ticket), $user->id, now()->addMinute());

        return response()->json(['path' => route('mobile.cbt.open', ['ticket' => $ticket], false)])
            ->header('Cache-Control', 'no-store');
    }

    public function openCbt(Request $request, string $ticket): RedirectResponse
    {
        abort_unless(tenancy()->initialized, 404);
        $key = $this->ticketKey($ticket);
        $lock = Cache::lock($key.':lock', 5);
        abort_unless($lock->get(), 404);
        try {
            $id = Cache::pull($key);
        } finally {
            $lock->release();
        }
        abort_unless(is_int($id), 404);
        $user = User::findOrFail($id);
        abort_unless($user->is_active && ! $user->isLockedOut() && $user->hasVerifiedEmail() && $user->hasRole('siswa'), 403);
        Auth::guard('web')->login($user);
        $request->session()->regenerate();

        return redirect()->route('portal.cbt.index')
            ->header('Cache-Control', 'no-store')->header('Referrer-Policy', 'no-referrer');
    }

    /**
     * Terbitkan tiket SSO sekali pakai (60 detik) agar APK Android dapat membuka
     * halaman portal web terautentikasi (E-Raport, Perpustakaan, Kantin, LMS, dll).
     */
    public function portalTicket(Request $request): JsonResponse
    {
        $user = $this->mobileUser($request);
        $role = $this->role($user);
        abort_unless($role !== null, 403);

        $target = (string) $request->input('target', 'home');
        $allowedTargets = [
            'home' => match ($role) {
                'guru' => route('dashboard', absolute: false),
                'siswa' => route('portal.student', absolute: false),
                default => route('portal.parent', absolute: false),
            },
            'library' => route('portal.library.index', absolute: false),
            'canteen' => route('canteen.index', absolute: false),
            'wallet' => route('wallet.index', absolute: false),
            'learning' => route('academic.learning.index', absolute: false),
            'grades' => route('academic.grades.index', absolute: false),
            'reports' => route('academic.reports.index', absolute: false),
            'leave' => route('attendance.leave.index', absolute: false),
            'meetings' => route('academic.meetings.index', absolute: false),
            'attendance_recap' => route('attendance.recap.index', absolute: false),
        ];

        $redirectTo = $allowedTargets[$target] ?? $allowedTargets['home'];
        $ticket = Str::random(64);
        Cache::put($this->portalTicketKey($ticket), [
            'user_id' => $user->id,
            'redirect' => $redirectTo,
        ], now()->addMinute());

        return response()->json(['path' => route('mobile.portal.open', ['ticket' => $ticket], false)])
            ->header('Cache-Control', 'no-store');
    }

    public function openPortal(Request $request, string $ticket): RedirectResponse
    {
        $key = $this->portalTicketKey($ticket);
        $lock = Cache::lock($key.':lock', 5);
        abort_unless($lock->get(), 404);
        try {
            $payload = Cache::pull($key);
        } finally {
            $lock->release();
        }
        abort_unless(is_array($payload) && isset($payload['user_id'], $payload['redirect']), 404);
        $user = User::findOrFail((int) $payload['user_id']);
        abort_unless($user->is_active && ! $user->isLockedOut() && $user->hasVerifiedEmail() && $this->role($user) !== null, 403);
        Auth::guard('web')->login($user);
        $request->session()->regenerate();

        $redirect = (string) $payload['redirect'];
        abort_unless(str_starts_with($redirect, '/') && ! str_starts_with($redirect, '//'), 400);

        return redirect($redirect)
            ->header('Cache-Control', 'no-store')
            ->header('Referrer-Policy', 'no-referrer');
    }

    private function portalTicketKey(string $ticket): string
    {
        return 'mobile-portal-ticket:'.hash('sha256', $ticket);
    }

    private function role(User $user): ?string
    {
        foreach (['guru', 'siswa', 'orang_tua'] as $role) {
            if ($user->hasRole($role)) {
                return $role;
            }
        }

        return null;
    }

    private function mobileUser(Request $request): User
    {
        $user = $request->user();
        abort_unless(tenancy()->initialized && $user->tenant_id === (string) tenant()->getTenantKey()
            && $user->is_active && ! $user->isLockedOut() && $this->role($user), 403);

        return $user;
    }

    private function attendance(int $userId): string
    {
        return (string) (Attendance::where('user_id', $userId)->whereDate('date', today())->value('status') ?? 'Belum presensi');
    }

    private function ticketKey(string $ticket): string
    {
        return 'mobile-cbt:'.tenant()->getTenantKey().':'.hash('sha256', $ticket);
    }

    private function day(): string
    {
        return [1 => 'senin', 2 => 'selasa', 3 => 'rabu', 4 => 'kamis', 5 => 'jumat', 6 => 'sabtu'][now()->dayOfWeek] ?? '';
    }
}
