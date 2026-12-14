<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\Classroom;
use App\Models\Department;
use App\Models\GradeLevel;
use App\Models\LessonAttendance;
use App\Models\LessonSchedule;
use App\Models\StudentGrade;
use App\Models\StudentImport;
use App\Models\StudentProfile;
use App\Models\Subject;
use App\Models\Tenant;
use App\Models\User;
use App\Services\SpreadsheetService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Tests\TestCase;
use ZipArchive;

class AdminOperationalToolsTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    private User $teacher;

    private User $studentUser;

    private AcademicYear $academicYear;

    private Classroom $classroomA;

    private Classroom $classroomB;

    private Subject $subject;

    protected function setUp(): void
    {
        parent::setUp();
        $this->artisan('db:seed-central');

        $this->admin = User::where('email', 'admin@sekolah.id')->firstOrFail();
        $this->teacher = User::where('email', 'guru@sekolah.id')->firstOrFail();
        $this->studentUser = User::where('email', 'siswa@sekolah.id')->firstOrFail();

        $this->academicYear = AcademicYear::where('is_active', true)->first()
            ?? AcademicYear::create([
                'name' => '2026/2027',
                'semester' => 'ganjil',
                'is_active' => true,
            ]);

        $dept = Department::first() ?? Department::create(['code' => 'RPL', 'name' => 'RPL']);
        $gradeX = GradeLevel::first() ?? GradeLevel::create(['name' => 'Tingkat X', 'level_numeric' => 10]);
        $gradeXI = GradeLevel::create(['name' => 'Tingkat XI', 'level_numeric' => 11]);

        $this->classroomA = Classroom::first() ?? Classroom::create([
            'name' => 'X - RPL 1',
            'academic_year_id' => $this->academicYear->id,
            'department_id' => $dept->id,
            'grade_level_id' => $gradeX->id,
        ]);

        $this->classroomB = Classroom::create([
            'name' => 'XI - RPL 1',
            'academic_year_id' => $this->academicYear->id,
            'department_id' => $dept->id,
            'grade_level_id' => $gradeXI->id,
        ]);

        $this->subject = Subject::first() ?? Subject::create([
            'code' => 'MTK-01',
            'name' => 'Matematika',
            'kkm' => 75,
            'type' => 'umum',
            'is_active' => true,
        ]);
    }

    protected function tearDown(): void
    {
        if (tenancy()->initialized) {
            tenancy()->end();
        }

        parent::tearDown();
    }

    public function test_admin_can_download_templates_and_students_or_teachers_cannot_import(): void
    {
        $this->actingAs($this->studentUser)->get('/academic/students/template')->assertForbidden();
        $this->actingAs($this->teacher)->get('/academic/teachers/template')->assertForbidden();
        $this->actingAs($this->studentUser)->get('/academic/schedules/template')->assertForbidden();

        foreach ([
            '/academic/students/template',
            '/academic/teachers/template',
            '/academic/schedules/template',
        ] as $uri) {
            $resp = $this->actingAs($this->admin)->get($uri);
            $resp->assertOk();
            $this->assertInstanceOf(StreamedResponse::class, $resp->baseResponse);
        }
    }

    public function test_student_template_is_an_excel_file_that_the_importer_can_read(): void
    {
        $response = $this->actingAs($this->admin)->get('/academic/students/template')
            ->assertOk()
            ->assertDownload('template_import_siswa.xlsx')
            ->assertHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        $path = tempnam(sys_get_temp_dir(), 'student-xlsx-test-');
        $this->assertNotFalse($path);
        try {
            file_put_contents($path, $response->streamedContent());
            $file = new UploadedFile($path, 'template_import_siswa.xlsx', test: true);
            $rows = app(SpreadsheetService::class)->parseRows($file);
            $this->assertSame('0091122334', $rows[0]['nisn']);
            $this->assertSame('3201010101010001', $rows[0]['nik']);
            $this->assertSame('081234567890', $rows[0]['parent_phone_wa']);
        } finally {
            unlink($path);
        }
    }

    public function test_admin_can_bulk_import_students_from_csv_and_xlsx(): void
    {
        Storage::fake('secure');
        $csvContent = "full_name;email;nisn;classroom_name;gender;parent_name\n"
            ."Sari Dewi;sari.dewi@sekolah.id;0099112201;{$this->classroomA->name};P;Ibu Dewi\n"
            .str_repeat("Baris Invalid;;0099112202;{$this->classroomA->name};L;Ortu\n", 1000)
            ."Baris Terakhir;terakhir@sekolah.id;0099112210;{$this->classroomA->name};L;Ortu\n";

        $csvFile = UploadedFile::fake()->createWithContent('siswa.csv', $csvContent);

        $this->actingAs($this->studentUser)->post('/academic/students/import', ['file' => $csvFile])->assertForbidden();
        $this->actingAs($this->admin)
            ->post('/academic/students/import', ['file' => $csvFile])
            ->assertRedirect()->assertSessionHasNoErrors();
        $import = StudentImport::latest('id')->firstOrFail();
        $this->assertSame('queued', $import->status);
        $this->assertDatabaseMissing('student_profiles', ['nisn' => '0099112201']);
        $this->artisan('queue:work', ['connection' => 'database', '--once' => true])->assertSuccessful();
        $this->assertSame('running', $import->refresh()->status);
        $this->assertSame(19, $import->skipped);
        $this->artisan('queue:work', ['connection' => 'database', '--stop-when-empty' => true, '--sleep' => 0])->assertSuccessful();
        $this->assertSame('completed', $import->refresh()->status);
        $this->assertSame(1000, $import->skipped);
        Storage::disk('secure')->assertMissing($import->path);
        $this->get('/academic/students')->assertInertia(fn (Assert $page) => $page
            ->where('studentImports.0.status', 'completed')
            ->where('studentImports.0.imported', 2)
            ->where('studentImports.0.skipped', 1000)
            ->missing('studentImports.0.path'));

        $this->assertDatabaseHas('student_profiles', [
            'nisn' => '0099112201',
            'full_name' => 'Sari Dewi',
            'classroom_id' => $this->classroomA->id,
        ]);
        $this->assertDatabaseHas('student_profiles', ['nisn' => '0099112210']);

        // Juga dukung upload file Excel (.xlsx) asli berbasis ZipArchive.
        $xlsxPath = sys_get_temp_dir().'/import_siswa_'.uniqid().'.xlsx';
        $this->createMinimalXlsx($xlsxPath, [
            ['full_name', 'email', 'nisn', 'classroom_name', 'gender'],
            ['Raka Putra', 'raka.putra@sekolah.id', '0099112209', $this->classroomA->name, 'L'],
        ]);

        $xlsxFile = new UploadedFile($xlsxPath, 'siswa.xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', null, true);

        $this->actingAs($this->admin)
            ->post('/academic/students/import', ['file' => $xlsxFile])
            ->assertRedirect()->assertSessionHasNoErrors();
        $this->artisan('queue:work', ['connection' => 'database', '--once' => true])->assertSuccessful();
        $this->assertDatabaseHas('student_imports', ['status' => 'completed', 'imported' => 1, 'skipped' => 0]);

        @unlink($xlsxPath);

        $this->assertDatabaseHas('student_profiles', [
            'nisn' => '0099112209',
            'full_name' => 'Raka Putra',
        ]);
    }

    public function test_import_rejects_a_file_over_the_limit_without_creating_any_students(): void
    {
        Storage::fake('secure');
        $file = UploadedFile::fake()->createWithContent('too-many.csv', "full_name,email,nisn,classroom_name\n"
            .str_repeat("Siswa,lebih@sekolah.id,0099112211,{$this->classroomA->name}\n", 3001));

        $this->actingAs($this->admin)->post('/academic/students/import', ['file' => $file])->assertRedirect();
        $this->artisan('queue:work', ['connection' => 'database', '--once' => true])->assertSuccessful();
        $import = StudentImport::latest('id')->firstOrFail();
        $this->assertSame('failed', $import->status);
        $this->assertStringContainsString('3000', $import->failure);
        $this->assertDatabaseMissing('student_profiles', ['nisn' => '0099112211']);
        Storage::disk('secure')->assertMissing($import->path);
    }

    public function test_student_import_worker_restores_the_uploading_school_context(): void
    {
        Storage::fake('secure');
        $tenant = Tenant::create([
            'school_name' => 'Sekolah Impor',
            'npsn' => '11223344',
            'admin_name' => 'Admin Impor',
            'admin_email' => 'admin.impor@sekolah.test',
            'subscription_status' => 'active',
        ]);
        $tenant->domains()->create(['domain' => 'impor.localhost']);
        $admin = User::withoutTenancy()
            ->where('tenant_id', $tenant->getTenantKey())
            ->where('email', 'admin.impor@sekolah.test')->firstOrFail();

        $classroom = $tenant->run(function (): Classroom {
            $year = AcademicYear::create(['name' => '2026/2027', 'semester' => 'ganjil', 'is_active' => true]);
            $department = Department::create(['name' => 'RPL', 'code' => 'RPL']);
            $grade = GradeLevel::create(['name' => 'Tingkat X', 'level_numeric' => 10]);

            return Classroom::create([
                'name' => 'X - Impor',
                'academic_year_id' => $year->id,
                'department_id' => $department->id,
                'grade_level_id' => $grade->id,
            ]);
        });

        $file = UploadedFile::fake()->createWithContent('siswa.csv', "full_name,email,nisn,classroom_name\n"
            ."Siswa Tenant,siswa.impor@sekolah.test,0099112233,{$classroom->name}\n");
        $this->actingAs($admin)->post('http://impor.localhost/academic/students/import', ['file' => $file])
            ->assertRedirect()->assertSessionHasNoErrors();
        tenancy()->end();

        $this->artisan('queue:work', ['connection' => 'database', '--once' => true])->assertSuccessful();
        $this->assertDatabaseHas('student_profiles', [
            'tenant_id' => $tenant->getTenantKey(),
            'nisn' => '0099112233',
            'classroom_id' => $classroom->id,
        ]);
        $this->actingAs($this->admin)->get('/academic/students')
            ->assertInertia(fn (Assert $page) => $page->has('studentImports', 0));
    }

    public function test_admin_can_bulk_import_teachers_and_schedules(): void
    {
        $teacherCsv = UploadedFile::fake()->createWithContent(
            'guru.csv',
            "full_name,email,gender,nip\n"
            ."Drs. Hendra Wijaya,hendra.wijaya@sekolah.id,L,198001012009011005\n"
        );

        $this->actingAs($this->admin)
            ->post('/academic/teachers/import', ['file' => $teacherCsv])
            ->assertRedirect()
            ->assertSessionHas('import_summary', fn (array $s): bool => $s['imported'] === 1 && $s['skipped'] === 0);

        $this->assertDatabaseHas('teacher_profiles', [
            'full_name' => 'Drs. Hendra Wijaya',
            'nip' => '198001012009011005',
        ]);

        $scheduleCsv = UploadedFile::fake()->createWithContent(
            'jadwal.csv',
            "classroom_name,day_of_week,start_time,end_time,subject_code,teacher_email,room,order\n"
            ."{$this->classroomA->name},selasa,07:15,08:45,{$this->subject->code},hendra.wijaya@sekolah.id,Lab 1,1\n"
        );

        $this->actingAs($this->admin)
            ->post('/academic/schedules/import', ['file' => $scheduleCsv])
            ->assertRedirect()
            ->assertSessionHas('import_summary', fn (array $s): bool => $s['imported'] === 1 && $s['skipped'] === 0);

        $hendra = User::where('email', 'hendra.wijaya@sekolah.id')->firstOrFail();
        $this->assertTrue(LessonSchedule::where([
            'classroom_id' => $this->classroomA->id,
            'subject_id' => $this->subject->id,
            'teacher_user_id' => $hendra->id,
            'day_of_week' => 'selasa',
        ])->exists());
    }

    public function test_admin_can_batch_promote_and_graduate_students_with_tenant_isolation(): void
    {
        $studentProfile = StudentProfile::where('user_id', $this->studentUser->id)->firstOrFail();
        $studentProfile->update(['classroom_id' => $this->classroomA->id]);

        // 1. Naik kelas massal ke XI - RPL 1
        $this->actingAs($this->admin)
            ->post('/academic/students/batch-promote', [
                'action' => 'promote',
                'source_classroom_id' => $this->classroomA->id,
                'target_classroom_id' => $this->classroomB->id,
            ])
            ->assertRedirect();

        $studentProfile->refresh();
        $this->assertSame($this->classroomB->id, $studentProfile->classroom_id);
        $this->assertSame('active', $studentProfile->academic_status);

        // 2. Luluskan massal (Alumni)
        $this->actingAs($this->admin)
            ->post('/academic/students/batch-promote', [
                'action' => 'graduate',
                'source_classroom_id' => $this->classroomB->id,
                'clear_classroom_on_graduate' => true,
            ])
            ->assertRedirect();

        $studentProfile->refresh();
        $this->assertSame('graduated', $studentProfile->academic_status);
        $this->assertNull($studentProfile->classroom_id);
        $this->assertNotNull($studentProfile->graduated_at);

        // 3. Tenant lain tidak boleh memindahkan siswa menggunakan kelas sekolah ini
        $tenantB = Tenant::create([
            'name' => 'SMK Lain',
            'school_name' => 'SMK Lain',
            'npsn' => '77776666',
            'admin_name' => 'Admin Lain',
            'admin_email' => 'admin.lain@sekolah.test',
            'subscription_status' => 'active',
        ]);
        $tenantB->domains()->create(['domain' => 'lain.localhost']);
        $adminB = User::withoutTenancy()
            ->where('tenant_id', $tenantB->getTenantKey())
            ->where('email', 'admin.lain@sekolah.test')
            ->firstOrFail();

        $this->actingAs($adminB)
            ->post('http://lain.localhost/academic/students/batch-promote', [
                'action' => 'promote',
                'source_classroom_id' => $this->classroomA->id,
                'target_classroom_id' => $this->classroomB->id,
            ])
            ->assertSessionHasErrors(['source_classroom_id', 'target_classroom_id']);
    }

    public function test_staff_can_export_monthly_attendance_and_grade_ledger_csv(): void
    {
        $studentProfile = StudentProfile::where('user_id', $this->studentUser->id)->firstOrFail();
        $studentProfile->update(['classroom_id' => $this->classroomA->id]);

        LessonAttendance::create([
            'classroom_id' => $this->classroomA->id,
            'student_user_id' => $this->studentUser->id,
            'recorded_by_user_id' => $this->teacher->id,
            'date' => now()->toDateString(),
            'status' => 'hadir',
        ]);

        StudentGrade::create([
            'academic_year_id' => $this->academicYear->id,
            'classroom_id' => $this->classroomA->id,
            'subject_id' => $this->subject->id,
            'student_profile_id' => $studentProfile->id,
            'teacher_user_id' => $this->teacher->id,
            'assignment_score' => 85,
            'quiz_score' => 85,
            'midterm_score' => 85,
            'final_score' => 85,
            'overall_score' => 85,
            'letter_grade' => 'B',
            'is_passed' => true,
        ]);

        $this->actingAs($this->studentUser)->get('/attendance/classroom/export')->assertForbidden();
        $this->actingAs($this->studentUser)->get('/academic/reports/export')->assertForbidden();

        $attendanceResp = $this->actingAs($this->teacher)->get('/attendance/classroom/export?classroom_id='.$this->classroomA->id.'&month='.now()->format('Y-m'));
        $attendanceResp->assertOk();
        $this->assertStringContainsString($studentProfile->full_name, $attendanceResp->streamedContent());

        $ledgerResp = $this->actingAs($this->teacher)->get('/academic/reports/export?academic_year_id='.$this->academicYear->id.'&classroom_id='.$this->classroomA->id);
        $ledgerResp->assertOk();
        $ledgerContent = $ledgerResp->streamedContent();
        $this->assertStringContainsString($studentProfile->full_name, $ledgerContent);
        $this->assertStringContainsString('85', $ledgerContent);
    }

    /**
     * @param  list<list<string>>  $rows
     */
    private function createMinimalXlsx(string $path, array $rows): void
    {
        $zip = new ZipArchive;
        $this->assertTrue($zip->open($path, ZipArchive::CREATE | ZipArchive::OVERWRITE) === true);

        $zip->addFromString('[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>');
        $zip->addFromString('_rels/.rels', '<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>');
        $zip->addFromString('xl/workbook.xml', '<?xml version="1.0" encoding="UTF-8"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Sheet1" sheetId="1" r:id="rId1"/></sheets></workbook>');
        $zip->addFromString('xl/_rels/workbook.xml.rels', '<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>');

        $rowsXml = '';
        foreach ($rows as $rIdx => $row) {
            $rNum = $rIdx + 1;
            $rowsXml .= "<row r=\"{$rNum}\">";
            foreach ($row as $cIdx => $val) {
                $colLetter = chr(ord('A') + $cIdx);
                $escaped = htmlspecialchars($val, ENT_XML1);
                $rowsXml .= "<c r=\"{$colLetter}{$rNum}\" t=\"inlineStr\"><is><t>{$escaped}</t></is></c>";
            }
            $rowsXml .= '</row>';
        }

        $zip->addFromString('xl/worksheets/sheet1.xml', '<?xml version="1.0" encoding="UTF-8"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>'.$rowsXml.'</sheetData></worksheet>');
        $zip->close();
    }
}
