<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Enums\RoleName;
use App\Http\Controllers\Concerns\ResolvesSchoolIdentity;
use App\Models\AcademicYear;
use App\Models\AssignmentSubmission;
use App\Models\Attendance;
use App\Models\AttendanceLeave;
use App\Models\CanteenOrder;
use App\Models\CbtExam;
use App\Models\CbtNode;
use App\Models\Classroom;
use App\Models\LearningMaterial;
use App\Models\LessonAttendance;
use App\Models\LessonSchedule;
use App\Models\Payment;
use App\Models\SchoolMeeting;
use App\Models\StudentBill;
use App\Models\StudentProfile;
use App\Models\StudentWallet;
use App\Models\TeacherProfile;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    use ResolvesSchoolIdentity;

    public function index(Request $request): Response|RedirectResponse
    {
        $user = $request->user();

        // 1. Siswa dan Orang Tua dialihkan langsung ke portal masing-masing
        if ($user->hasRole(RoleName::Student->value)) {
            return redirect()->route('portal.student');
        }

        if ($user->hasRole(RoleName::Parent->value)) {
            return redirect()->route('portal.parent');
        }

        $roles = $user->getRoleNames()->toArray();
        $primaryRole = $roles[0] ?? 'admin';

        // 2. Administrator Sekolah, Kepala Sekolah, Bendahara, Operator, Staf TU
        $isSchoolAdmin = $user->hasAnyRole([
            RoleName::Admin->value,
            RoleName::Headmaster->value,
            RoleName::Treasurer->value,
            RoleName::Operator->value,
            RoleName::Staff->value,
            RoleName::SuperAdmin->value,
        ]);

        if ($isSchoolAdmin || ! $user->hasRole(RoleName::Teacher->value)) {
            return $this->renderSchoolAdminDashboard($user, $primaryRole);
        }

        // 3. Guru Pengajar Murni -> Dashboard Guru SIAKAD & LMS
        return $this->renderTeacherDashboard($user, $primaryRole);
    }

    /**
     * Tampilan Executive Command Center untuk Admin Sekolah (Vue 3 + Inertia SPA)
     */
    protected function renderSchoolAdminDashboard(User $user, string $primaryRole): Response
    {
        // 1. Data Sekolah & Tenant
        $schoolIdentity = $this->resolveSchoolIdentity($user);

        $school = [
            'name' => $schoolIdentity['name'],
            'npsn' => $schoolIdentity['npsn'],
            'email' => $schoolIdentity['email'],
            'phone' => $schoolIdentity['phone'],
            'address' => $schoolIdentity['address'],
            'academic_year' => AcademicYear::where('is_active', true)->first()?->name ?? 'Tahun Ajaran Aktif',
            'system_status' => 'Online',
            'response_time' => 'Realtime',
        ];

        // 2. Agregasi KPI Real-Time
        $totalStudents = StudentProfile::count();
        $totalTeachers = TeacherProfile::count();
        $totalClassrooms = Classroom::count();

        // Presensi Hari Ini
        $todayPresent = Attendance::whereDate('date', today())->whereIn('status', ['present', 'hadir'])->count();
        $todayLate = Attendance::whereDate('date', today())->whereIn('status', ['late', 'terlambat'])->count();
        $todayLeave = Attendance::whereDate('date', today())->whereIn('status', ['sick', 'permission', 'sakit', 'izin'])->count();
        $todayAbsent = Attendance::whereDate('date', today())->whereIn('status', ['absent', 'alpa'])->count();
        $totalAttendanceToday = $todayPresent + $todayLate + $todayLeave + $todayAbsent;

        $attendanceRate = $totalAttendanceToday > 0
            ? number_format((($todayPresent + $todayLate) / $totalAttendanceToday) * 100, 1).'%'
            : '0%';

        // Keuangan SPP Bulan Berjalan
        $collectedThisMonth = (float) Payment::where('status', 'verified')
            ->whereMonth('payment_date', now()->month)
            ->whereYear('payment_date', now()->year)
            ->sum('amount');

        $totalPendingBills = (float) (StudentBill::where('status', '!=', 'paid')->sum('amount')
            - StudentBill::where('status', '!=', 'paid')->sum('paid_amount'));

        // Transaksi Kantin & Dompet
        $todayCanteenTurnover = (float) CanteenOrder::whereDate('created_at', today())
            ->where('order_status', 'completed')
            ->sum('total_amount');

        $totalWalletBalance = (float) StudentWallet::sum('balance');

        $activeExamsCount = CbtExam::whereIn('status', ['published', 'ongoing'])->count();
        $onlineNodesCount = CbtNode::whereIn('status', ['idle', 'active'])->count();

        $kpi = [
            'total_students' => $totalStudents,
            'total_teachers' => $totalTeachers,
            'total_classrooms' => $totalClassrooms,
            'attendance' => [
                'rate' => $attendanceRate,
                'present' => $todayPresent,
                'late' => $todayLate,
                'leave' => $todayLeave,
                'absent' => $todayAbsent,
            ],
            'finance' => [
                'collected' => $collectedThisMonth,
                'formatted_collected' => 'Rp '.number_format($collectedThisMonth, 0, ',', '.'),
                'pending' => max(0, $totalPendingBills),
                'formatted_pending' => 'Rp '.number_format(max(0, $totalPendingBills), 0, ',', '.'),
            ],
            'canteen_and_wallet' => [
                'today_canteen_turnover' => $todayCanteenTurnover,
                'formatted_canteen_turnover' => 'Rp '.number_format($todayCanteenTurnover, 0, ',', '.'),
                'total_wallet_balance' => $totalWalletBalance,
                'formatted_wallet_balance' => 'Rp '.number_format($totalWalletBalance, 0, ',', '.'),
            ],
            'cbt' => [
                'nodes_online' => $onlineNodesCount,
                'active_exams' => $activeExamsCount,
                'system_health' => $activeExamsCount > 0 ? 'Ujian Aktif' : 'Standby',
            ],
        ];

        // 3. Live Activity Feed (Presensi, Pembayaran SPP, Perizinan, Rombel)
        $recentAttendances = Attendance::with(['user', 'classroom'])
            // Kolom jam masuk pada tabel attendances bernama `time_in`, bukan
            // `check_in_time`. Dengan nama lama, ORDER BY diam-diam lolos di SQLite
            // (identifier tak dikenal diperlakukan sebagai literal string) tetapi
            // gagal di MySQL, dan jam yang tampil selalu jatuh ke nilai dummy.
            ->latest('date')
            ->latest('time_in')
            ->take(6)
            ->get()
            ->map(function ($item) {
                return [
                    'id' => $item->id,
                    'name' => $item->user?->name ?? 'Pengguna',
                    'classroom' => $item->classroom?->name ?? '-',
                    'time' => $item->time_in ? substr((string) $item->time_in, 0, 5).' WIB' : '-',
                    'status' => $item->status ?? 'present',
                    'method' => $item->device_id ? 'IoT RFID Gate' : 'GPS Geofence',
                ];
            })->toArray();

        $recentPayments = Payment::with(['studentProfile.user', 'studentProfile.classroom'])
            ->latest('payment_date')
            ->take(6)
            ->get()
            ->map(function ($p) {
                return [
                    'id' => $p->id,
                    'hash_id' => $p->hash_id ?? (string) $p->id,
                    'student_name' => $p->studentProfile?->user?->name ?? $p->studentProfile?->full_name ?? 'Siswa',
                    'classroom' => $p->studentProfile?->classroom?->name ?? '-',
                    'amount' => 'Rp '.number_format((float) $p->amount, 0, ',', '.'),
                    'method' => strtoupper($p->payment_method ?? 'TUNAI'),
                    'date' => $p->payment_date->format('d M H:i'),
                ];
            })->toArray();

        $pendingLeaves = AttendanceLeave::with('user')
            ->where('status', 'pending')
            ->latest('start_date')
            ->take(5)
            ->get()
            ->map(function ($l) {
                return [
                    'id' => $l->id,
                    'user_name' => $l->user?->name ?? 'Pengguna',
                    // Kolom `type` pada attendance_leaves berenum sakit|izin|tugas_luar.
                    // Sebelumnya match ini memakai kunci bahasa Inggris sehingga tidak
                    // satu pun arm pernah cocok dan semua izin tampil sebagai "Izin".
                    'type' => match ($l->type) {
                        'sakit' => 'Sakit (Surat Dokter)',
                        'izin' => 'Izin Kepentingan Keluarga',
                        'tugas_luar' => 'Dispensasi Lomba / Acara',
                        default => 'Izin',
                    },
                    'start_date' => $l->start_date ? $l->start_date->format('d M Y') : '-',
                    'days_count' => $l->start_date && $l->end_date ? $l->start_date->diffInDays($l->end_date) + 1 : 1,
                    'reason' => $l->reason ?? '-',
                ];
            })->toArray();

        $classroomsOverview = Classroom::with('department')
            ->take(6)
            ->get()
            ->map(function ($c) {
                return [
                    'id' => $c->id,
                    'name' => $c->name,
                    'department' => $c->department?->name ?? 'Umum',
                    'students_count' => StudentProfile::where('classroom_id', $c->id)->count(),
                ];
            })->toArray();

        return Inertia::render('Admin/SchoolDashboard', [
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'phone_number' => $user->phone_number,
                'primary_role' => $primaryRole,
                'role_label' => match ($primaryRole) {
                    'super_admin' => 'Super Administrator Platform',
                    'admin' => 'Administrator Sekolah (TU & Operasional)',
                    'kepala_sekolah' => 'Kepala Sekolah',
                    'bendahara' => 'Bendahara & Kasir Sekolah',
                    'operator' => 'Operator Data Sekolah (Dapodik/EMIS)',
                    'staff' => 'Staf Tata Usaha',
                    default => 'Administrator Sekolah',
                },
            ],
            'school' => $school,
            'kpi' => $kpi,
            'recentAttendances' => $recentAttendances,
            'recentPayments' => $recentPayments,
            'pendingLeaves' => $pendingLeaves,
            'classroomsOverview' => $classroomsOverview,
        ]);
    }

    /**
     * Tampilan Dashboard Khusus Guru Pengajar (Jadwal, BAP, Presensi Kelas)
     */
    protected function renderTeacherDashboard(User $user, string $primaryRole): Response
    {
        $teacherProfile = TeacherProfile::where('user_id', $user->id)->first();
        $homeroomClass = Classroom::with('department')->where('homeroom_teacher_id', $user->id)->first();

        $dbSchedules = LessonSchedule::with(['subject', 'classroom'])
            ->where('teacher_user_id', $user->id)
            ->today()
            ->active()
            ->orderBy('start_time')
            ->get();

        $nowHi = now()->format('H:i');

        $todaySchedule = $dbSchedules->map(function (LessonSchedule $s) use ($nowHi) {
            $startHi = substr((string) $s->start_time, 0, 5);
            $endHi = substr((string) $s->end_time, 0, 5);

            $status = 'Mendatang';
            if ($nowHi >= $endHi) {
                $status = 'Selesai';
            } elseif ($nowHi >= $startHi) {
                $status = 'Berlangsung';
            }

            return [
                'id' => $s->id,
                'schedule_id' => $s->id,
                'classroom_id' => $s->classroom_id,
                'time' => $s->time_slot,
                'classroom' => $s->classroom?->name ?? 'Kelas Aktif',
                'subject' => $s->subject?->name ?? 'Mata Pelajaran',
                'room' => $s->room ?: 'Ruang Kelas',
                'status' => $status,
                'students_count' => $s->classroom ? StudentProfile::where('classroom_id', $s->classroom_id)->count() : 0,
                'attended_count' => LessonAttendance::where('lesson_schedule_id', $s->id)->whereDate('date', today())->count(),
            ];
        })->values()->all();

        $allTeacherClassroomCount = LessonSchedule::where('teacher_user_id', $user->id)
            ->active()
            ->distinct('classroom_id')
            ->count('classroom_id');

        $homeroomStudentsCount = $homeroomClass
            ? StudentProfile::where('classroom_id', $homeroomClass->id)->count()
            : 0;

        $teacherMaterialsQuery = LearningMaterial::where('teacher_id', $user->id);
        $latestLearningMaterial = (clone $teacherMaterialsQuery)->latest('id')->first();
        $pendingAssignmentsCount = AssignmentSubmission::whereNull('graded_at')
            ->whereHas('material', fn ($q) => $q->where('teacher_id', $user->id))
            ->count();

        $totalStudentsSchool = StudentProfile::count();
        $presentTodaySchool = Attendance::whereDate('date', today())
            ->whereIn('status', ['present', 'late', 'hadir', 'terlambat'])
            ->count();
        $attendanceRate = ($totalStudentsSchool > 0 && $presentTodaySchool > 0)
            ? number_format(min(100, ($presentTodaySchool / $totalStudentsSchool) * 100), 1).'%'
            : '0%';

        $stats = [
            'total_teaching_hours' => $dbSchedules->count() * 2,
            'classes_count' => $allTeacherClassroomCount,
            'homeroom_class' => $homeroomClass?->name ?? '-',
            'homeroom_department' => $homeroomClass?->department?->name ?? 'Kelas Binaan',
            'homeroom_students' => $homeroomStudentsCount,
            'pending_assignments' => $pendingAssignmentsCount,
            'latest_learning_title' => $latestLearningMaterial?->title ?? 'Belum ada materi/tugas',
            'attendance_rate' => $attendanceRate,
        ];

        $meetings = SchoolMeeting::latest('meeting_date')
            ->latest('id')
            ->limit(3)
            ->get()
            ->map(function (SchoolMeeting $m) use ($user) {
                $isSigned = $m->attendances()
                    ->where('user_id', $user->id)
                    ->whereNotNull('signed_at')
                    ->exists();

                return [
                    'id' => $m->getRouteKey(),
                    'title' => $m->title,
                    'date' => $m->meeting_date->translatedFormat('d M Y').', '.$m->start_time.' WIB',
                    'leader' => $m->type_label,
                    'room' => $m->location,
                    'status' => $m->status === 'completed' ? 'Selesai - BAP Terbit' : ucfirst($m->status),
                    'is_open' => in_array($m->status, ['scheduled', 'ongoing'], true),
                    'is_signed' => $isSigned,
                ];
            })
            ->values()
            ->all();

        $activeExamsQuery = CbtExam::whereIn('status', ['published', 'ongoing'])
            ->whereHas('bank', fn ($q) => $q->where('teacher_user_id', $user->id));
        $activeExamsCount = (clone $activeExamsQuery)->count();
        $latestExam = (clone $activeExamsQuery)
            ->with(['bank'])
            ->withCount('submissions')
            ->latest('id')
            ->first();
        $onlineNode = CbtNode::whereIn('status', ['active', 'idle'])->first() ?? CbtNode::first();

        $cbtOverview = [
            'active_exams_count' => $activeExamsCount,
            'latest_exam_title' => $latestExam?->title ?? 'Belum ada sesi CBT aktif',
            'connected_node' => $onlineNode ? "{$onlineNode->name} ({$onlineNode->status})" : 'CBT Server Terpadu',
            'token' => $latestExam?->token ?? '-',
            'submitted_count' => $latestExam ? (int) $latestExam->submissions_count : 0,
            'total_candidates' => $latestExam?->classroom_id
                ? StudentProfile::where('classroom_id', $latestExam->classroom_id)->count()
                : $totalStudentsSchool,
        ];

        return Inertia::render('Dashboard', [
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'username' => $user->username,
                'phone_number' => $user->phone_number,
                'primary_role' => $primaryRole,
                'role_label' => match ($primaryRole) {
                    'guru' => 'Guru Pengajar',
                    'guru_bk' => 'Guru Bimbingan Konseling (BK)',
                    default => 'Tenaga Pendidik',
                },
                'nip' => $teacherProfile?->nip ?? '-',
                'nuptk' => $teacherProfile?->nuptk ?? '-',
                'homeroom_class' => $homeroomClass?->name ?? '-',
            ],
            'stats' => $stats,
            'schedule' => $todaySchedule,
            'meetings' => $meetings,
            'cbtOverview' => $cbtOverview,
            'academicYear' => AcademicYear::where('is_active', true)->first()?->name ?? 'Tahun Ajaran Aktif',
            'todayLabel' => now()->translatedFormat('l, d M Y'),
        ]);
    }
}
