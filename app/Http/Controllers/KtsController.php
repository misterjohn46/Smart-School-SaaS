<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\ResolvesSchoolIdentity;
use App\Models\Classroom;
use App\Models\KtsTemplate;
use App\Models\StudentProfile;
use App\Rules\TenantExists;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Inertia\Inertia;
use Inertia\Response;

class KtsController extends Controller
{
    use ResolvesSchoolIdentity;

    /**
     * Preview Kartu Tanda Siswa (KTS) Digital format ISO CR-80
     */
    public function preview(Request $request, ?string $hashId = null): Response
    {
        $user = $request->user();

        // Hanya petugas kartu yang boleh melihat KTS siswa lain. Siswa & orang tua
        // dibatasi pada kartu miliknya sendiri; hash ID bukan pengganti otorisasi.
        $isCardOperator = $user->hasAnyRole(['admin', 'kepala_sekolah', 'operator']);

        if ($hashId) {
            $student = StudentProfile::with(['classroom.department', 'user'])->whereHashId($hashId)->first();

            if (! $student) {
                abort(404, 'Data siswa tidak ditemukan.');
            }

            $isOwnCard = $student->user_id === $user->id || $student->parent_user_id === $user->id;

            if (! $isCardOperator && ! $isOwnCard) {
                abort(403, 'Anda hanya dapat melihat Kartu Tanda Siswa milik sendiri.');
            }
        } else {
            $student = StudentProfile::with(['classroom.department', 'user'])
                ->where(function ($query) use ($user) {
                    $query->where('user_id', $user->id)
                        ->orWhere('parent_user_id', $user->id);
                })
                ->first();

            // Petugas kartu tanpa hash ID mendapat contoh kartu untuk pengecekan template.
            if (! $student && $isCardOperator) {
                $student = StudentProfile::with(['classroom.department', 'user'])->first();
            }

            if (! $student) {
                abort(404, 'Belum ada Kartu Tanda Siswa yang terhubung dengan akun Anda.');
            }
        }

        $schoolIdentity = $this->resolveSchoolIdentity($user);

        $template = KtsTemplate::where('is_active', true)->first() ?? (object) [
            'template_name' => 'Standar ISO CR-80',
            'primary_color' => '#4f46e5',
            'secondary_color' => '#f59e0b',
            'background_pattern' => 'geometric',
            'show_rfid_chip' => true,
            'show_barcode' => true,
            'show_school_logo' => true,
            'signatory_name' => $schoolIdentity['principal_name'],
            'signatory_title' => 'Kepala Sekolah',
        ];

        return Inertia::render('Attendance/KtsCardPreview', [
            'student' => [
                'id' => $student->id,
                'hash_id' => $student->hash_id,
                'name' => $student->full_name,
                'nisn' => $student->nisn,
                'nik' => $student->nik ?? '-',
                'classroom' => $student->classroom?->name ?? '-',
                'department' => $student->classroom?->department?->name ?? '-',
                'birth_place' => $student->birth_place ?? '-',
                'birth_date' => $student->birth_date?->format('d F Y') ?? '-',
                'rfid_uid' => $student->rfid_uid ?? '-',
                'address' => $student->address ?? '-',
            ],
            'template' => $template,
            'school' => [
                'name' => $schoolIdentity['name'],
                'npsn' => $schoolIdentity['npsn'],
                'address' => $schoolIdentity['address'],
            ],
        ]);
    }

    /**
     * Cetak Massal (Batch Print) KTS Digital format kertas A4
     */
    public function batchPrint(Request $request): Response
    {
        $classroomId = $request->input('classroom_id');

        $query = StudentProfile::with(['classroom.department', 'user']);

        if ($classroomId) {
            $query->where('classroom_id', $classroomId);
        }

        $students = $query->take(8)->get()->map(function ($s) {
            return [
                'name' => $s->full_name,
                'nisn' => $s->nisn,
                'classroom' => $s->classroom?->name ?? '-',
                'department' => $s->classroom?->department?->name ?? '-',
                'rfid_uid' => $s->rfid_uid ?? '-',
            ];
        });

        $template = KtsTemplate::where('is_active', true)->first();

        return Inertia::render('Attendance/KtsBatchPrint', [
            'students' => $students,
            'template' => $template,
            'classrooms' => Classroom::select('id', 'name')->get(),
        ]);
    }

    /**
     * Cetak massal KTS sebagai berkas PDF A4 (8 kartu per halaman).
     *
     * Dibuat di sisi server dengan satuan milimeter supaya ukuran kartu benar-benar
     * 85.6mm x 54mm (ISO/IEC 7810 ID-1 / CR-80). Halaman cetak browser tidak dapat
     * menjamin ini karena bergantung pada skala dan margin pada dialog cetak.
     */
    public function batchPrintPdf(Request $request): HttpResponse
    {
        $validated = $request->validate([
            'classroom_id' => ['nullable', 'integer', TenantExists::make('classrooms')],
        ]);

        $query = StudentProfile::with(['classroom.department', 'user'])->orderBy('full_name');

        if (! empty($validated['classroom_id'])) {
            $query->where('classroom_id', (int) $validated['classroom_id']);
        }

        $students = $query->get();

        if ($students->isEmpty()) {
            abort(404, 'Tidak ada data siswa untuk dicetak.');
        }

        $classroom = ! empty($validated['classroom_id'])
            ? Classroom::find((int) $validated['classroom_id'])
            : null;

        $pdf = Pdf::loadView('pdf.kts-batch', [
            'pages' => $students->chunk(8),
            'template' => KtsTemplate::where('is_active', true)->first(),
            'schoolName' => tenancy()->initialized ? (string) tenant()->school_name : config('app.name'),
            'printedAt' => now(),
        ])->setPaper('a4', 'portrait');

        $slug = $classroom ? str($classroom->name)->slug()->value() : 'semua-kelas';

        return $pdf->stream('kts-'.$slug.'-'.now()->format('Ymd-His').'.pdf');
    }
}
