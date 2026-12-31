<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\ResolvesSchoolIdentity;
use App\Models\AcademicYear;
use App\Models\Attendance;
use App\Models\CbtExam;
use App\Models\LessonSchedule;
use App\Models\Payment;
use App\Models\SchoolMeeting;
use App\Models\StudentBill;
use App\Models\StudentProfile;
use App\Models\StudentViolation;
use App\Models\StudentWallet;
use App\Services\IntegrationConfigService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class PortalController extends Controller
{
    use ResolvesSchoolIdentity;

    /**
     * Dashboard Portal Siswa (Mobile-First)
     */
    public function student(Request $request): Response
    {
        $user = $request->user();

        // Ambil profil siswa terhubung
        $profile = StudentProfile::with(['classroom.homeroomTeacher', 'classroom.department', 'classroom.academicYear'])
            ->where('user_id', $user->id)
            ->first();

        $dayMap = [
            1 => 'senin',
            2 => 'selasa',
            3 => 'rabu',
            4 => 'kamis',
            5 => 'jumat',
            6 => 'sabtu',
        ];
        $todayKey = $dayMap[now()->dayOfWeek] ?? null;
        $nowHi = now()->format('H:i');

        $weeklySchedule = array_fill_keys(array_values($dayMap), []);
        $todaySchedule = [];

        if ($profile?->classroom_id) {
            $classroomSchedules = LessonSchedule::with(['subject', 'teacher'])
                ->where('classroom_id', $profile->classroom_id)
                ->active()
                ->orderBy('order')
                ->orderBy('start_time')
                ->get();

            foreach ($classroomSchedules as $lesson) {
                $dayKey = strtolower((string) $lesson->day_of_week);
                if (! array_key_exists($dayKey, $weeklySchedule)) {
                    continue;
                }

                $startHi = substr((string) $lesson->start_time, 0, 5);
                $endHi = substr((string) $lesson->end_time, 0, 5);

                $status = 'Mendatang';
                if ($dayKey === $todayKey) {
                    if ($nowHi >= $endHi) {
                        $status = 'Selesai';
                    } elseif ($nowHi >= $startHi) {
                        $status = 'Berlangsung';
                    }
                }

                $item = [
                    'id' => $lesson->id,
                    'time' => $lesson->time_slot,
                    'subject' => $lesson->subject?->name ?? 'Mata Pelajaran',
                    'teacher' => $lesson->teacher?->name ?? 'Guru Pengajar',
                    'room' => $lesson->room ?: 'Ruang Kelas',
                    'status' => $status,
                ];

                $weeklySchedule[$dayKey][] = $item;
                if ($dayKey === $todayKey) {
                    $todaySchedule[] = $item;
                }
            }
        }

        $todayAttendance = Attendance::where('user_id', $user->id)
            ->whereDate('date', now()->toDateString())
            ->first();

        $attendanceToday = [
            'status' => $todayAttendance ? ucfirst($todayAttendance->status) : 'Belum Presensi',
            'check_in_time' => $todayAttendance?->time_in ? date('H:i', strtotime($todayAttendance->time_in)).' WIB' : '-',
            'method' => $todayAttendance?->method ? strtoupper($todayAttendance->method) : 'RFID / GPS Presensi',
            'rfid_uid' => $profile?->rfid_uid ?? '-',
        ];

        // Ambil Dompet Siswa dari database
        $studentWallet = $profile ? StudentWallet::where('student_profile_id', $profile->id)->first() : null;
        $wallet = [
            'balance' => (float) ($studentWallet?->balance ?? 0),
            'daily_limit' => (float) ($studentWallet?->daily_limit ?? 0),
            'spent_today' => (float) ($studentWallet?->spent_today ?? 0),
            'account_number' => $studentWallet?->account_number ?? '-',
        ];

        // Ambil Tagihan SPP Siswa dari database
        $studentBills = $profile ? StudentBill::where('student_profile_id', $profile->id)->with('feeCategory')->get() : collect();
        $unpaidBillsCount = $studentBills->whereIn('status', ['unpaid', 'partial'])->count();
        $totalArrears = $studentBills->whereIn('status', ['unpaid', 'partial'])->sum(fn ($b) => $b->remaining_amount);
        $recentProofs = $this->resolveTransferProofs($profile?->id);

        // Ambil ujian CBT aktif / terjadwal untuk kelas siswa
        $activeExam = $profile ? CbtExam::where(function ($q) use ($profile) {
            $q->whereNull('classroom_id')
                ->orWhere('classroom_id', $profile->classroom_id);
        })
            ->whereIn('status', ['published', 'ongoing'])
            ->with(['bank.subject', 'submissions' => fn ($q) => $q->where('student_profile_id', $profile->id)])
            ->orderByRaw("CASE WHEN status = 'ongoing' THEN 0 ELSE 1 END")
            ->latest('id')
            ->first() : null;

        $activeExamSub = $activeExam?->submissions->first();
        $cbtExam = $activeExam ? [
            'is_active' => true,
            'id' => $activeExam->id,
            'title' => $activeExam->title,
            'subject' => $activeExam->bank?->subject?->name ?? 'Mata Pelajaran',
            'duration_minutes' => $activeExam->duration_minutes,
            'token' => $activeExam->token,
            'mode' => $activeExam->status === 'ongoing' ? 'Sedang Berlangsung' : 'Siap Dikerjakan',
            'student_status' => $activeExamSub ? ($activeExamSub->status === 'in_progress' ? 'in_progress' : 'completed') : 'ready',
        ] : [
            'is_active' => false,
            'id' => null,
            'title' => null,
            'subject' => null,
            'duration_minutes' => 0,
            'token' => null,
            'mode' => null,
            'student_status' => null,
        ];

        $activeYear = AcademicYear::where('is_active', true)->first();
        $bkNotes = $this->resolveStudentBkNotes($profile, $activeYear);
        $midtransProp = $this->resolveMidtransPortalProp();

        return Inertia::render('Portal/StudentDashboard', [
            'student' => [
                'id' => $profile?->id,
                'name' => $user->name,
                'photo_url' => $profile?->photo_path ? route('portal.student.photo', absolute: false) : null,
                'email' => $user->email,
                'nisn' => $profile?->nisn ?? $user->nisn ?? '-',
                'classroom' => $profile?->classroom?->name ?? 'Belum Ditempatkan',
                'department' => $profile?->classroom?->department?->name ?? '-',
                'homeroom_teacher' => $profile?->classroom?->homeroomTeacher?->name ?? 'Belum Ditentukan',
                'school_name' => $this->resolveSchoolIdentity($user)['name'],
            ],
            'attendance' => $attendanceToday,
            'schedule' => $todaySchedule,
            'weeklySchedule' => $weeklySchedule,
            'todayKey' => $todayKey ?? 'senin',
            'todayLabel' => now()->translatedFormat('l, d M Y'),
            'wallet' => $wallet,
            'cbtExam' => $cbtExam,
            'bkNotes' => $bkNotes,
            'midtrans' => $midtransProp,
            'flashStatus' => $request->session()->get('status') ?? $request->session()->get('success'),
            'finances' => [
                'unpaid_count' => $unpaidBillsCount,
                'total_arrears' => (float) $totalArrears,
                'bills' => $studentBills->map(fn ($b) => [
                    'id' => $b->id,
                    'title' => $b->title,
                    'amount' => (float) $b->amount,
                    'paid_amount' => (float) $b->paid_amount,
                    'remaining' => (float) $b->remaining_amount,
                    'status' => $b->status,
                    'due_date' => $b->due_date?->format('d M Y'),
                ]),
                'recent_proofs' => $recentProofs,
            ],
        ]);
    }

    public function studentPhoto(Request $request): StreamedResponse
    {
        $user = $request->user();
        $profile = StudentProfile::where('user_id', $user->id)
            ->where('tenant_id', $user->tenant_id)
            ->firstOrFail();
        $path = $profile->photo_path;

        abort_unless(is_string($path) && str_starts_with($path, 'buku_induk/photos/') && ! str_contains($path, '..'), 404);

        $disk = Storage::disk('local');
        abort_unless($disk->exists($path), 404);
        $mime = $disk->mimeType($path);
        abort_unless(in_array($mime, ['image/jpeg', 'image/png', 'image/webp'], true), 404);

        return $disk->response($path, headers: [
            'Content-Type' => $mime,
            'Cache-Control' => 'private, no-store',
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }

    /**
     * Dashboard Portal Orang Tua / Wali
     */
    public function parent(Request $request): Response
    {
        $user = $request->user();
        $activeYear = AcademicYear::where('is_active', true)->first();

        // Ambil data putra/putri yang terhubung dengan orang tua ini
        $children = StudentProfile::with(['classroom.homeroomTeacher', 'classroom.department', 'user', 'wallet', 'bills.feeCategory'])
            ->where('parent_user_id', $user->id)
            ->get()
            ->map(function (StudentProfile $child) use ($activeYear) {
                $todayAttendance = Attendance::where('user_id', $child->user_id)
                    ->whereDate('date', now()->toDateString())
                    ->first();

                $unpaidBills = $child->bills->whereIn('status', ['unpaid', 'partial']);
                $totalTunggakan = $unpaidBills->sum(fn ($b) => $b->remaining_amount);
                $homeroomPhoneRaw = preg_replace('/\D+/', '', (string) ($child->classroom?->homeroomTeacher?->phone_number ?? ''));
                $homeroomWhatsapp = $homeroomPhoneRaw !== ''
                    ? (str_starts_with($homeroomPhoneRaw, '0') ? '62'.substr($homeroomPhoneRaw, 1) : $homeroomPhoneRaw)
                    : null;

                return [
                    'id' => $child->id,
                    'name' => $child->full_name,
                    'nisn' => $child->nisn,
                    'classroom' => $child->classroom?->name ?? 'Belum Ditempatkan',
                    'homeroom_teacher' => $child->classroom?->homeroomTeacher?->name ?? 'Belum Ditentukan',
                    'homeroom_whatsapp' => $homeroomWhatsapp,
                    'rfid_uid' => $child->rfid_uid ?? '-',
                    'attendance_today' => [
                        'status' => $todayAttendance ? ucfirst($todayAttendance->status) : 'Belum Presensi',
                        'time' => $todayAttendance?->time_in ? date('H:i', strtotime($todayAttendance->time_in)).' WIB' : '-',
                        'gate' => 'Gerbang Utama Siswa',
                    ],
                    'bills' => [
                        'spp_status' => $unpaidBills->isEmpty() ? 'Lunas (Bulan Berjalan)' : 'Ada '.$unpaidBills->count().' Tunggakan',
                        'total_arrears' => (float) $totalTunggakan,
                        'spp_amount' => (float) $totalTunggakan,
                        'savings_balance' => (float) ($child->wallet?->balance ?? 0),
                        'daily_limit' => (float) ($child->wallet?->daily_limit ?? 0),
                    ],
                    'bill_items' => $child->bills->map(fn ($b) => [
                        'id' => $b->id,
                        'title' => $b->title,
                        'amount' => (float) $b->amount,
                        'paid_amount' => (float) $b->paid_amount,
                        'remaining' => (float) $b->remaining_amount,
                        'status' => $b->status,
                        'due_date' => $b->due_date?->format('d M Y'),
                    ])->values(),
                    'recent_proofs' => $this->resolveTransferProofs($child->id),
                    'bk_notes' => $this->resolveStudentBkNotes($child, $activeYear),
                ];
            });

        $meetingInvitations = SchoolMeeting::with(['attendances' => fn ($q) => $q->where('user_id', $user->id)])
            ->whereIn('meeting_type', ['wali_murid', 'komite', 'pleno'])
            ->where('status', '!=', 'cancelled')
            ->orderByDesc('meeting_date')
            ->orderByDesc('id')
            ->limit(5)
            ->get()
            ->map(function (SchoolMeeting $m) {
                $myAtt = $m->attendances->first();

                return [
                    'id' => $m->id,
                    'title' => $m->title,
                    'type_label' => $m->type_label,
                    'meeting_date_formatted' => $m->meeting_date->translatedFormat('l, d M Y'),
                    'start_time' => $m->start_time,
                    'end_time' => $m->end_time,
                    'location' => $m->location,
                    'meeting_link' => $m->meeting_link,
                    'agenda' => $m->agenda,
                    'status' => $m->status,
                    'rsvp_status' => $myAtt?->signed_at ? $myAtt->status : null,
                ];
            })
            ->values();

        return Inertia::render('Portal/ParentDashboard', [
            'parent' => [
                'name' => $user->name,
                'email' => $user->email,
                'phone' => $user->phone_number ?? '-',
            ],
            'children' => $children,
            'academicYear' => $activeYear?->name ?? 'Tahun Ajaran Aktif',
            'meetingInvitations' => $meetingInvitations,
            'midtrans' => $this->resolveMidtransPortalProp(),
            'flashStatus' => $request->session()->get('status') ?? $request->session()->get('success'),
        ]);
    }

    /**
     * Ambil catatan pelanggaran & prestasi BK siswa untuk portal siswa / orang tua.
     *
     * @return list<array{id: int, date: string, type: string, category: string, note: string, points: string, sanction: string|null, status: string}>
     */
    private function resolveStudentBkNotes(?StudentProfile $student, ?AcademicYear $activeYear): array
    {
        if (! $student) {
            return [];
        }

        $query = StudentViolation::with('category')
            ->where('student_id', $student->id)
            ->orderByDesc('date')
            ->orderByDesc('id')
            ->limit(15);

        if ($activeYear) {
            $query->where('academic_year_id', $activeYear->id);
        }

        return $query->get()->map(function (StudentViolation $v) {
            $isPrestasi = $v->category?->type === 'prestasi';

            return [
                'id' => $v->id,
                'date' => $v->date->format('d M Y'),
                'type' => $isPrestasi ? 'prestasi' : 'pelanggaran',
                'category' => $v->category?->name ?? 'Catatan BK',
                'note' => $v->notes ?: ($v->sanction ?: 'Tercatat di sistem Bimbingan Konseling'),
                'points' => ($isPrestasi ? '+' : '-').$v->points.' Poin '.($isPrestasi ? 'Prestasi' : 'Pelanggaran'),
                'sanction' => $v->sanction,
                'status' => $v->status,
            ];
        })->values()->all();
    }

    /**
     * Ambil riwayat unggahan bukti transfer bank siswa untuk transparansi status verifikasi.
     *
     * @return list<array{id: int, payment_number: string, amount: float, reference_number: string|null, status: string, date: string, proof_url: string|null}>
     */
    private function resolveTransferProofs(?int $studentProfileId): array
    {
        if (! $studentProfileId) {
            return [];
        }

        return Payment::where('student_profile_id', $studentProfileId)
            ->where(function ($q): void {
                $q->where('payment_method', 'bank_transfer')
                    ->orWhere('gateway_provider', 'midtrans');
            })
            ->latest('id')
            ->limit(5)
            ->get()
            ->map(function (Payment $p) {
                return [
                    'id' => $p->id,
                    'payment_number' => $p->payment_number,
                    'amount' => (float) $p->amount,
                    'reference_number' => $p->reference_number,
                    'gateway_provider' => $p->gateway_provider,
                    'status' => $p->status,
                    'date' => $p->payment_date->format('d M Y H:i'),
                    'proof_url' => $p->proof_document ? route('finance.proof', $p->hash_id) : null,
                ];
            })
            ->values()
            ->all();
    }

    /**
     * @return array{enabled: bool, client_key: string, snap_js_url: string}
     */
    private function resolveMidtransPortalProp(): array
    {
        $cfg = app(IntegrationConfigService::class)->midtrans();

        return [
            'enabled' => $cfg['enabled'],
            'client_key' => $cfg['enabled'] ? $cfg['client_key'] : '',
            'snap_js_url' => $cfg['snap_js_url'],
        ];
    }
}
