<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\CbtBank;
use App\Models\CbtExam;
use App\Models\CbtNode;
use App\Models\CbtQuestion;
use App\Models\CbtSubmission;
use App\Models\Classroom;
use App\Models\Department;
use App\Models\GradeLevel;
use App\Models\StudentProfile;
use App\Models\Subject;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Role;
use Tests\TestCase;
use ZipArchive;

class CbtScaleAndLanTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    private User $teacher;

    private User $student;

    private StudentProfile $studentProfile;

    private CbtBank $bank;

    private CbtExam $exam;

    private CbtQuestion $q1;

    protected function setUp(): void
    {
        parent::setUp();

        foreach (['admin', 'kepala_sekolah', 'operator', 'guru', 'siswa', 'orang_tua'] as $role) {
            Role::findOrCreate($role);
        }

        $this->admin = User::create([
            'name' => 'Admin Sekolah',
            'email' => 'admin.cbt@test.id',
            'password' => bcrypt('password'),
            'is_active' => true,
            'email_verified_at' => now(),
        ]);
        $this->admin->assignRole('admin');

        $this->teacher = User::create([
            'name' => 'Guru CBT',
            'email' => 'guru.cbt@test.id',
            'password' => bcrypt('password'),
            'is_active' => true,
            'email_verified_at' => now(),
        ]);
        $this->teacher->assignRole('guru');

        $this->student = User::create([
            'name' => 'Siswa CBT',
            'email' => 'siswa.cbt@test.id',
            'password' => bcrypt('password'),
            'is_active' => true,
            'email_verified_at' => now(),
        ]);
        $this->student->assignRole('siswa');

        $year = AcademicYear::create(['name' => '2026/2027', 'semester' => 'ganjil', 'is_active' => true]);
        $dept = Department::create(['name' => 'TKJ', 'code' => 'TKJ']);
        $grade = GradeLevel::create(['name' => 'Kelas XI', 'level_numeric' => 11]);
        $subject = Subject::create(['name' => 'Informatika', 'code' => 'INF', 'is_active' => true]);
        $classroom = Classroom::create([
            'academic_year_id' => $year->id,
            'department_id' => $dept->id,
            'grade_level_id' => $grade->id,
            'name' => 'XI TKJ 1',
            'capacity' => 36,
        ]);

        $this->studentProfile = StudentProfile::create([
            'user_id' => $this->student->id,
            'classroom_id' => $classroom->id,
            'nisn' => '0011223344',
            'full_name' => 'Siswa CBT',
            'gender' => 'L',
            'academic_status' => 'active',
        ]);

        $this->bank = CbtBank::create([
            'title' => 'Bank Informatika',
            'subject_id' => $subject->id,
            'teacher_user_id' => $this->admin->id,
            'total_questions' => 1,
            'passing_score' => 75,
            'is_active' => true,
        ]);

        $this->q1 = CbtQuestion::create([
            'cbt_bank_id' => $this->bank->id,
            'question_text' => 'Protokol HTTP berjalan di port berapa?',
            'question_type' => 'multiple_choice',
            'options' => [
                ['key' => 'A', 'text' => '21'],
                ['key' => 'B', 'text' => '80'],
            ],
            'correct_answer' => 'B',
            'score_weight' => 100,
        ]);

        $this->exam = CbtExam::create([
            'cbt_bank_id' => $this->bank->id,
            'classroom_id' => $classroom->id,
            'title' => 'PAS Informatika',
            'token' => 'INF999',
            'duration_minutes' => 60,
            'status' => 'ongoing',
        ]);
    }

    public function test_xlsx_template_export_and_import_questions(): void
    {
        $templateRes = $this->actingAs($this->admin)
            ->get(route('academic.cbt.template-xlsx'))
            ->assertOk();
        $this->assertStringContainsString(
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            (string) $templateRes->headers->get('content-type')
        );

        $exportRes = $this->actingAs($this->admin)
            ->get(route('academic.cbt.banks.export-xlsx', $this->bank->hashid))
            ->assertOk();
        $this->assertStringContainsString(
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            (string) $exportRes->headers->get('content-type')
        );

        // Build minimal real .xlsx file with 2 questions
        $xlsxPath = tempnam(sys_get_temp_dir(), 'cbt-import-').'.xlsx';
        $ns = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
        $rows = [
            ['question_text', 'question_type', 'option_a', 'option_b', 'correct_answer', 'explanation', 'score_weight'],
            ['Siapa penemu WWW?', 'multiple_choice', 'Tim Berners-Lee', 'Linus Torvalds', 'A', 'Ditemukan tahun 1989.', '10'],
            ['RAM bersifat volatile.', 'true_false', '', '', 'BENAR', 'Data hilang saat mati listrik.', '5'],
        ];
        $sheetXml = '<worksheet xmlns="'.$ns.'"><sheetData>';
        foreach ($rows as $i => $row) {
            $sheetXml .= '<row r="'.($i + 1).'">';
            foreach ($row as $cell) {
                $sheetXml .= '<c t="inlineStr"><is><t>'.htmlspecialchars($cell, ENT_XML1 | ENT_QUOTES, 'UTF-8').'</t></is></c>';
            }
            $sheetXml .= '</row>';
        }
        $sheetXml .= '</sheetData></worksheet>';

        $zip = new ZipArchive;
        $zip->open($xlsxPath, ZipArchive::OVERWRITE | ZipArchive::CREATE);
        $zip->addFromString('xl/worksheets/sheet1.xml', $sheetXml);
        $zip->close();

        $upload = new UploadedFile(
            $xlsxPath,
            'soal_informatika.xlsx',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            null,
            true
        );

        $this->actingAs($this->admin)
            ->post(route('academic.cbt.banks.import-questions', $this->bank->hashid), [
                'file' => $upload,
            ])
            ->assertRedirect()
            ->assertSessionHas('success');

        @unlink($xlsxPath);

        $this->assertSame(3, $this->bank->questions()->count());
        $this->assertDatabaseHas('cbt_questions', [
            'cbt_bank_id' => $this->bank->id,
            'question_text' => 'Siapa penemu WWW?',
            'correct_answer' => 'A',
        ]);
    }

    public function test_diagnostics_nodes_sync_api_and_lan_package(): void
    {
        // Diagnostics page ok for admin
        $this->actingAs($this->admin)
            ->get(route('academic.cbt.diagnostics.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Academic/Cbt/Diagnostics')
                ->has('diagnostics.php_version')
                ->has('diagnostics.db_latency_ms'));

        // Unauthorized roles blocked
        $this->actingAs($this->teacher)
            ->get(route('academic.cbt.diagnostics.index'))
            ->assertForbidden();
        $this->actingAs($this->student)
            ->get(route('academic.cbt.diagnostics.index'))
            ->assertForbidden();

        // Register a Semi-Offline LAN node
        $storeRes = $this->actingAs($this->admin)
            ->post(route('academic.cbt.diagnostics.nodes.store'), [
                'name' => 'Lab LAN 1',
                'mode' => 'semi_offline_lan',
                'api_domain' => 'http://192.168.10.2',
                'ip_address' => '192.168.10.2',
                'max_concurrent_students' => 100,
            ])
            ->assertRedirect();

        $plainToken = (string) session('new_node_token');
        $this->assertStringStartsWith('cbt_', $plainToken);

        $node = CbtNode::where('name', 'Lab LAN 1')->firstOrFail();
        $this->assertSame(hash('sha256', $plainToken), $node->api_token_hash);
        $this->assertNotSame($plainToken, $node->api_token);

        // Invalid token rejected
        $this->postJson('/api/v1/cbt/sync/heartbeat', ['active_students' => 10], ['X-Cbt-Node-Token' => 'wrong'])
            ->assertUnauthorized();

        // Valid token heartbeat
        $this->postJson('/api/v1/cbt/sync/heartbeat', [
            'active_students' => 25,
            'cpu_usage' => 32.5,
            'memory_usage' => 48.0,
        ], ['X-Cbt-Node-Token' => $plainToken])
            ->assertOk()
            ->assertJsonPath('status', 'ok');

        $node->refresh();
        $this->assertSame(25, $node->current_active_students);
        $this->assertSame('active', $node->status);

        // Deploy exam package via API
        $this->postJson('/api/v1/cbt/sync/deploy-exam', [
            'exam_id' => $this->exam->id,
        ], ['X-Cbt-Node-Token' => $plainToken])
            ->assertOk()
            ->assertJsonPath('status', 'ready')
            ->assertJsonPath('exam.title', 'PAS Informatika');

        // Push results back via API
        $this->postJson('/api/v1/cbt/sync/pull-results', [
            'exam_id' => $this->exam->id,
            'results' => [
                [
                    'student_profile_id' => $this->studentProfile->id,
                    'answers' => [(string) $this->q1->id => 'B'],
                    'total_score' => 100,
                    'violations_count' => 1,
                ],
            ],
        ], ['X-Cbt-Node-Token' => $plainToken])
            ->assertOk()
            ->assertJsonPath('synced_count', 1);

        $sub = CbtSubmission::where('cbt_exam_id', $this->exam->id)
            ->where('student_profile_id', $this->studentProfile->id)
            ->firstOrFail();
        $this->assertSame(100.0, (float) $sub->total_score);
        $this->assertTrue((bool) $sub->is_passed);

        // Export LAN JSON package
        $lanRes = $this->actingAs($this->admin)
            ->get(route('academic.cbt.exams.export-lan-package', $this->exam->hashid))
            ->assertOk();
        $this->assertStringContainsString('application/json', (string) $lanRes->headers->get('content-type'));

        // Import LAN JSON results
        $jsonFile = UploadedFile::fake()->createWithContent('hasil_lan.json', (string) json_encode([
            'results' => [
                [
                    'student_profile_id' => $this->studentProfile->id,
                    'answers' => [(string) $this->q1->id => 'B'],
                    'violations_count' => 0,
                ],
            ],
        ]));

        $this->actingAs($this->admin)
            ->post(route('academic.cbt.exams.import-lan-results', $this->exam->hashid), [
                'file' => $jsonFile,
            ])
            ->assertRedirect()
            ->assertSessionHas('success');
    }
}
