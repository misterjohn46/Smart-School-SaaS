<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Attendance;
use App\Models\Classroom;
use App\Models\LessonAttendance;
use App\Models\SchoolGeofence;
use App\Models\StudentProfile;
use App\Models\TeacherProfile;
use Carbon\Carbon;
use Illuminate\Support\Collection;

class AttendanceRecapService
{
    /** @var array<string, string> */
    public const STATUS_CODES = [
        'hadir' => 'H',
        'terlambat' => 'T',
        'izin' => 'I',
        'sakit' => 'S',
        'alpa' => 'A',
    ];

    /** @var array<string, int> */
    private const STATUS_PRIORITY = [
        'alpa' => 5,
        'sakit' => 4,
        'izin' => 3,
        'terlambat' => 2,
        'hadir' => 1,
    ];

    /**
     * Bangun matriks presensi bulanan tanggal 1 s.d akhir bulan untuk siswa per kelas atau guru & PTK.
     *
     * @return array{
     *     type: string,
     *     month: string,
     *     month_label: string,
     *     days_in_month: int,
     *     days: array<int, array{day: int, date: string, dow_label: string, is_holiday: bool}>,
     *     classroom: array{id: int, name: string, department: string, homeroom_teacher: string}|null,
     *     rows: array<int, array{
     *         no: int,
     *         profile_id: int,
     *         user_id: int,
     *         identifier: string,
     *         name: string,
     *         days: array<int, string|null>,
     *         counts: array{H: int, T: int, I: int, S: int, A: int, total: int, rate: float}
     *     }>,
     *     summary: array{total_people: int, H: int, T: int, I: int, S: int, A: int, average_rate: float}
     * }
     */
    public function buildMonthlyMatrix(string $type, string $month, ?int $classroomId = null, string $search = ''): array
    {
        $normalizedType = $type === 'teachers' ? 'teachers' : 'students';
        $monthStart = Carbon::createFromFormat('!Y-m', $month)?->startOfMonth() ?? Carbon::today()->startOfMonth();
        $monthEnd = $monthStart->copy()->endOfMonth();
        $daysInMonth = $monthStart->daysInMonth;

        $geofence = SchoolGeofence::where('is_active', true)->first();
        $workDays = is_array($geofence?->work_days) && $geofence->work_days !== []
            ? array_map('intval', $geofence->work_days)
            : [1, 2, 3, 4, 5, 6]; // Default Senin-Sabtu (Carbon dayOfWeek: 0=Minggu, 1=Senin..6=Sabtu)

        $dowNames = [0 => 'Min', 1 => 'Sen', 2 => 'Sel', 3 => 'Rab', 4 => 'Kam', 5 => 'Jum', 6 => 'Sab'];

        $days = [];
        for ($d = 1; $d <= $daysInMonth; $d++) {
            $cursor = $monthStart->copy()->day($d);
            $dow = $cursor->dayOfWeek;
            $days[] = [
                'day' => $d,
                'date' => $cursor->toDateString(),
                'dow_label' => $dowNames[$dow] ?? '',
                'is_holiday' => ! in_array($dow, $workDays, true),
            ];
        }

        $classroomInfo = null;
        $people = collect();

        if ($normalizedType === 'teachers') {
            $query = TeacherProfile::orderBy('full_name');
            if ($search !== '') {
                $query->where(function ($q) use ($search): void {
                    $q->where('full_name', 'like', "%{$search}%")
                        ->orWhere('nip', 'like', "%{$search}%");
                });
            }

            $people = $query->get()->map(fn (TeacherProfile $teacher): array => [
                'profile_id' => $teacher->id,
                'user_id' => (int) $teacher->user_id,
                'identifier' => $teacher->nip ?: '-',
                'name' => $teacher->full_name,
            ]);
        } else {
            $classroom = $classroomId
                ? Classroom::with(['department', 'homeroomTeacher'])->find($classroomId)
                : Classroom::with(['department', 'homeroomTeacher'])->orderBy('name')->first();

            if ($classroom) {
                $classroomInfo = [
                    'id' => $classroom->id,
                    'name' => $classroom->name,
                    'department' => $classroom->department?->name ?? 'Umum',
                    'homeroom_teacher' => $classroom->homeroomTeacher?->name ?? 'Belum ditentukan',
                ];

                $query = StudentProfile::where('classroom_id', $classroom->id)
                    ->where(function ($q): void {
                        $q->where('academic_status', 'active')
                            ->orWhereNull('academic_status');
                    })
                    ->orderBy('full_name');

                if ($search !== '') {
                    $query->where(function ($q) use ($search): void {
                        $q->where('full_name', 'like', "%{$search}%")
                            ->orWhere('nisn', 'like', "%{$search}%");
                    });
                }

                $people = $query->get()->map(fn (StudentProfile $student): array => [
                    'profile_id' => $student->id,
                    'user_id' => (int) $student->user_id,
                    'identifier' => $student->nisn ?: '-',
                    'name' => $student->full_name,
                ]);
            }
        }

        $userIds = $people->pluck('user_id')->filter()->values()->all();
        $statusByUserDate = $this->resolveStatusMap($normalizedType, $userIds, $monthStart, $monthEnd, $classroomInfo['id'] ?? null);

        $rows = [];
        $totals = ['H' => 0, 'T' => 0, 'I' => 0, 'S' => 0, 'A' => 0];
        $rateSum = 0.0;

        foreach ($people->values() as $idx => $person) {
            $uid = $person['user_id'];
            $dayCells = [];
            $counts = ['H' => 0, 'T' => 0, 'I' => 0, 'S' => 0, 'A' => 0];

            for ($d = 1; $d <= $daysInMonth; $d++) {
                $status = $statusByUserDate[$uid][$d] ?? null;
                $code = $status ? self::STATUS_CODES[$status] : null;
                $dayCells[$d] = $code;
                if ($code !== null) {
                    $counts[$code]++;
                }
            }

            $recordedTotal = $counts['H'] + $counts['T'] + $counts['I'] + $counts['S'] + $counts['A'];
            $rate = $recordedTotal > 0
                ? round((($counts['H'] + $counts['T']) / $recordedTotal) * 100, 1)
                : 0.0;

            foreach ($counts as $k => $val) {
                $totals[$k] += $val;
            }
            $rateSum += $rate;

            $rows[] = [
                'no' => $idx + 1,
                'profile_id' => $person['profile_id'],
                'user_id' => $uid,
                'identifier' => $person['identifier'],
                'name' => $person['name'],
                'days' => $dayCells,
                'counts' => [
                    ...$counts,
                    'total' => $recordedTotal,
                    'rate' => $rate,
                ],
            ];
        }

        $totalPeople = count($rows);

        return [
            'type' => $normalizedType,
            'month' => $monthStart->format('Y-m'),
            'month_label' => $monthStart->locale('id')->translatedFormat('F Y'),
            'days_in_month' => $daysInMonth,
            'days' => $days,
            'classroom' => $classroomInfo,
            'rows' => $rows,
            'summary' => [
                'total_people' => $totalPeople,
                ...$totals,
                'average_rate' => $totalPeople > 0 ? round($rateSum / $totalPeople, 1) : 0.0,
            ],
        ];
    }

    /**
     * @param  array<int, int>  $userIds
     * @return array<int, array<int, 'hadir'|'terlambat'|'izin'|'sakit'|'alpa'>>
     */
    private function resolveStatusMap(
        string $type,
        array $userIds,
        Carbon $monthStart,
        Carbon $monthEnd,
        ?int $classroomId
    ): array {
        if ($userIds === []) {
            return [];
        }

        $map = [];
        $startStr = $monthStart->toDateString();
        $endStr = $monthEnd->toDateString();

        /** @var Collection<int, Attendance> $dailyRecords */
        $dailyRecords = Attendance::whereIn('user_id', $userIds)
            ->whereBetween('date', [$startStr, $endStr])
            ->get();

        foreach ($dailyRecords as $rec) {
            $day = (int) Carbon::parse($rec->date)->day;
            $map[(int) $rec->user_id][$day] = $rec->status;
        }

        if ($type === 'students' && $classroomId !== null) {
            $lessonRecords = LessonAttendance::where('classroom_id', $classroomId)
                ->whereIn('student_user_id', $userIds)
                ->whereBetween('date', [$startStr, $endStr])
                ->get();

            $lessonMap = [];
            foreach ($lessonRecords as $rec) {
                $uid = (int) $rec->student_user_id;
                $day = (int) Carbon::parse($rec->date)->day;
                if (isset($map[$uid][$day])) {
                    continue;
                }

                $status = $rec->status;
                $existing = $lessonMap[$uid][$day] ?? null;
                if ($existing === null || self::STATUS_PRIORITY[$status] > self::STATUS_PRIORITY[$existing]) {
                    $lessonMap[$uid][$day] = $status;
                }
            }

            foreach ($lessonMap as $uid => $daysMap) {
                foreach ($daysMap as $day => $status) {
                    $map[$uid][$day] = $status;
                }
            }
        }

        return $map;
    }
}
