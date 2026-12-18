<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\ResolvesSchoolIdentity;
use App\Models\Attendance;
use App\Models\Classroom;
use App\Models\TeacherProfile;
use App\Rules\TenantExists;
use App\Services\AttendanceRecapService;
use App\Services\SpreadsheetService;
use Barryvdh\DomPDF\Facade\Pdf;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AttendanceRecapController extends Controller
{
    use ResolvesSchoolIdentity;

    public function index(Request $request, AttendanceRecapService $recapService): Response
    {
        $filters = $this->validatedFilters($request);
        $classrooms = Classroom::orderBy('name')->get(['id', 'name', 'homeroom_teacher_id']);

        $classroomId = $filters['classroom_id'];
        if ($filters['type'] === 'students' && $classroomId === null && $classrooms->isNotEmpty()) {
            $homeroom = $classrooms->firstWhere('homeroom_teacher_id', $request->user()?->id);
            $classroomId = $homeroom ? (int) $homeroom->id : (int) $classrooms->first()->id;
        }

        $matrix = $recapService->buildMonthlyMatrix(
            $filters['type'],
            $filters['month'],
            $classroomId,
            $filters['search']
        );

        return Inertia::render('Attendance/Recap', [
            'matrix' => $matrix,
            'classrooms' => $classrooms->map(fn (Classroom $c): array => [
                'id' => $c->id,
                'name' => $c->name,
            ])->values(),
            'filters' => [
                'type' => $matrix['type'],
                'month' => $matrix['month'],
                'classroom_id' => $matrix['classroom']['id'] ?? $classroomId,
                'search' => $filters['search'],
            ],
            'canEditTeachers' => (bool) $request->user()?->hasAnyRole(['admin', 'kepala_sekolah', 'operator']),
        ]);
    }

    public function exportCsv(
        Request $request,
        AttendanceRecapService $recapService,
        SpreadsheetService $spreadsheet
    ): StreamedResponse {
        $filters = $this->validatedFilters($request);
        $matrix = $recapService->buildMonthlyMatrix(
            $filters['type'],
            $filters['month'],
            $filters['classroom_id'],
            $filters['search']
        );

        $headers = [
            'No',
            $matrix['type'] === 'teachers' ? 'NIP' : 'NISN',
            'Nama Lengkap',
        ];
        foreach ($matrix['days'] as $dayMeta) {
            $headers[] = (string) $dayMeta['day'];
        }
        array_push($headers, 'H', 'T', 'I', 'S', 'A', 'Persentase (%)');

        $csvRows = [];
        foreach ($matrix['rows'] as $row) {
            $line = [
                $row['no'],
                $row['identifier'],
                $row['name'],
            ];
            foreach ($matrix['days'] as $dayMeta) {
                $line[] = $row['days'][$dayMeta['day']] ?? '-';
            }
            array_push(
                $line,
                $row['counts']['H'],
                $row['counts']['T'],
                $row['counts']['I'],
                $row['counts']['S'],
                $row['counts']['A'],
                $row['counts']['rate'].'%'
            );
            $csvRows[] = $line;
        }

        $scopeSlug = $matrix['type'] === 'teachers'
            ? 'guru-ptk'
            : Str::slug($matrix['classroom']['name'] ?? 'siswa');

        return $spreadsheet->streamCsv(
            "Rekap_Matriks_Presensi_{$scopeSlug}_{$matrix['month']}.csv",
            $headers,
            $csvRows
        );
    }

    public function exportPdf(Request $request, AttendanceRecapService $recapService): HttpResponse
    {
        $filters = $this->validatedFilters($request);
        $matrix = $recapService->buildMonthlyMatrix(
            $filters['type'],
            $filters['month'],
            $filters['classroom_id'],
            $filters['search']
        );

        $schoolInfo = $this->resolveSchoolIdentity($request->user());
        $scopeSlug = $matrix['type'] === 'teachers'
            ? 'guru-ptk'
            : Str::slug($matrix['classroom']['name'] ?? 'siswa');

        $pdf = Pdf::loadView('pdf.attendance-recap', [
            'schoolInfo' => $schoolInfo,
            'matrix' => $matrix,
            'printedAt' => Carbon::now()->locale('id')->translatedFormat('d F Y'),
        ])->setPaper('a4', 'landscape');

        $filename = "Rekap_Presensi_{$scopeSlug}_{$matrix['month']}.pdf";

        if ($request->boolean('preview')) {
            return $pdf->stream($filename);
        }

        return $pdf->download($filename);
    }

    public function storeTeacherAttendance(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'teacher_profile_id' => ['required', 'integer', TenantExists::make('teacher_profiles')],
            'date' => ['required', 'date'],
            'status' => ['required', 'in:hadir,terlambat,izin,sakit,alpa'],
            'notes' => ['nullable', 'string', 'max:255'],
        ]);

        $teacher = TeacherProfile::findOrFail((int) $validated['teacher_profile_id']);
        $status = (string) $validated['status'];
        $existing = Attendance::where('user_id', $teacher->user_id)
            ->whereDate('date', $validated['date'])
            ->first();

        Attendance::updateOrCreate(
            [
                'user_id' => $teacher->user_id,
                'date' => $validated['date'],
            ],
            [
                'status' => $status,
                'method' => 'manual',
                'time_in' => in_array($status, ['hadir', 'terlambat'], true)
                    ? ($existing?->time_in ?? '07:00:00')
                    : null,
                'notes' => $validated['notes'] ?? "Dicatat manual oleh {$request->user()?->name}",
            ]
        );

        return back()->with('status', "Presensi {$teacher->full_name} tanggal ".Carbon::parse($validated['date'])->translatedFormat('d F Y').' berhasil disimpan.');
    }

    /**
     * @return array{type: string, month: string, classroom_id: int|null, search: string}
     */
    private function validatedFilters(Request $request): array
    {
        $validated = $request->validate([
            'type' => ['nullable', 'in:students,teachers'],
            'month' => ['nullable', 'date_format:Y-m'],
            'classroom_id' => ['nullable', 'integer', TenantExists::make('classrooms')],
            'search' => ['nullable', 'string', 'max:80'],
        ]);

        return [
            'type' => (string) ($validated['type'] ?? 'students'),
            'month' => (string) ($validated['month'] ?? Carbon::today()->format('Y-m')),
            'classroom_id' => isset($validated['classroom_id']) ? (int) $validated['classroom_id'] : null,
            'search' => trim((string) ($validated['search'] ?? '')),
        ];
    }
}
