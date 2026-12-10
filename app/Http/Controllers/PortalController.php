<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\AcademicYear;
use App\Models\Attendance;
use App\Models\SchoolMeeting;
use App\Models\StudentBill;
use App\Models\StudentProfile;
use App\Models\StudentViolation;
use App\Models\StudentWallet;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PortalController extends Controller
{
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

        // Data dummy dinamis untuk demonstrasi interaktif
        $todaySchedule = [
            [
                'time' => '07:15 - 08:45',
                'subject' => 'Pemrograman Web & Mobile Devices',
                'teacher' => 'Bpk. Ahmad Fauzi, S.Pd',
                'room' => 'Lab Komputer RPL 1',
                'status' => 'Selesai',
            ],
            [
                'time' => '09:00 - 10:30',
                'subject' => 'Basis Data & Big Data Analysis',
                'teacher' => 'Ibu Sri Wahyuni, M.Kom',
                'room' => 'Lab Komputer RPL 2',
                'status' => 'Berlangsung',
            ],
            [
                'time' => '10:45 - 12:15',
                'subject' => 'Matematika Terapan & Diskrit',
                'teacher' => 'Drs. H. Mulyono',
                'room' => 'Ruang Teori X-1',
                'status' => 'Mendatang',
            ],
        ];

        $todayAttendance = Attendance::where('user_id', $user->id)
            ->whereDate('date', now()->toDateString())
            ->first();

        $attendanceToday = [
            'status' => $todayAttendance ? ucfirst($todayAttendance->status) : 'Belum Presensi',
            'check_in_time' => $todayAttendance?->time_in ? date('H:i', strtotime($todayAttendance->time_in)).' WIB' : '-',
            'method' => $todayAttendance?->method ? strtoupper($todayAttendance->method) : 'RFID Gate Standalone (ESP32)',
            'rfid_uid' => $profile?->rfid_uid ?? 'RFID-SISWA-001',
        ];

        // Ambil Dompet Siswa dari database
        $studentWallet = $profile ? StudentWallet::where('student_profile_id', $profile->id)->first() : null;
        $wallet = [
            'balance' => (float) ($studentWallet?->balance ?? 85000),
            'daily_limit' => (float) ($studentWallet?->daily_limit ?? 50000),
            'spent_today' => (float) ($studentWallet?->spent_today ?? 0),
            'account_number' => $studentWallet?->account_number ?? 'WAL-0051234567',
        ];

        // Ambil Tagihan SPP Siswa dari database
        $studentBills = $profile ? StudentBill::where('student_profile_id', $profile->id)->with('feeCategory')->get() : collect();
        $unpaidBillsCount = $studentBills->whereIn('status', ['unpaid', 'partial'])->count();
        $totalArrears = $studentBills->whereIn('status', ['unpaid', 'partial'])->sum(fn ($b) => $b->remaining_amount);

        $cbtExam = [
            'is_active' => true,
            'title' => 'Simulasi Penilaian Akhir Semester (PAS)',
            'subject' => 'Pemrograman Web',
            'duration_minutes' => 90,
            'token' => 'SMK-BISA',
            'mode' => 'Semi-Offline ANBK & Exambro APK',
        ];

        $activeYear = AcademicYear::where('is_active', true)->first();
        $bkNotes = $this->resolveStudentBkNotes($profile, $activeYear);

        return Inertia::render('Portal/StudentDashboard', [
            'student' => [
                'id' => $profile?->id,
                'name' => $user->name,
                'email' => $user->email,
                'nisn' => $profile?->nisn ?? $user->nisn ?? '0051234567',
                'classroom' => $profile?->classroom?->name ?? 'X - RPL 1',
                'department' => $profile?->classroom?->department?->name ?? 'Rekayasa Perangkat Lunak',
                'homeroom_teacher' => $profile?->classroom?->homeroomTeacher?->name ?? 'Bpk. Ahmad Fauzi, S.Pd',
            ],
            'attendance' => $attendanceToday,
            'schedule' => $todaySchedule,
            'wallet' => $wallet,
            'cbtExam' => $cbtExam,
            'bkNotes' => $bkNotes,
            'finances' => [
                'unpaid_count' => $unpaidBillsCount,
                'total_arrears' => (float) $totalArrears,
                'bills' => $studentBills->map(fn ($b) => [
                    'title' => $b->title,
                    'amount' => (float) $b->amount,
                    'paid_amount' => (float) $b->paid_amount,
                    'remaining' => (float) $b->remaining_amount,
                    'status' => $b->status,
                ]),
            ],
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
            'flashStatus' => $request->session()->get('status'),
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
}
