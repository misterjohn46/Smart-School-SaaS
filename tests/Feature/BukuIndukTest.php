<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\Classroom;
use App\Models\StudentGrade;
use App\Models\StudentProfile;
use App\Models\Subject;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Tests\TestCase;

class BukuIndukTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    private User $teacher;

    private User $studentUser;

    private StudentProfile $student;

    protected function setUp(): void
    {
        parent::setUp();
        $this->artisan('db:seed-central');

        $this->admin = User::where('email', 'admin@sekolah.id')->firstOrFail();
        $this->teacher = User::where('email', 'guru@sekolah.id')->firstOrFail();
        $this->studentUser = User::where('email', 'siswa@sekolah.id')->firstOrFail();
        $this->student = StudentProfile::where('user_id', $this->studentUser->id)->firstOrFail();
    }

    protected function tearDown(): void
    {
        if (tenancy()->initialized) {
            tenancy()->end();
        }

        parent::tearDown();
    }

    public function test_non_admin_roles_cannot_access_buku_induk_routes(): void
    {
        $hashId = $this->student->hash_id;

        foreach ([$this->studentUser, $this->teacher] as $unauthorized) {
            $this->actingAs($unauthorized)->get('/academic/buku-induk')->assertForbidden();
            $this->actingAs($unauthorized)->get('/academic/buku-induk/export')->assertForbidden();
            $this->actingAs($unauthorized)->get("/academic/buku-induk/{$hashId}")->assertForbidden();
            $this->actingAs($unauthorized)->get("/academic/buku-induk/{$hashId}/pdf")->assertForbidden();
            $this->actingAs($unauthorized)->post("/academic/buku-induk/{$hashId}/mutations")->assertForbidden();
        }
    }

    public function test_admin_can_view_update_biodata_upload_private_photo_and_print_pdf(): void
    {
        Storage::fake('local');
        Storage::fake('public');

        $year = AcademicYear::where('is_active', true)->firstOrFail();
        $classroom = Classroom::firstOrFail();
        $subject = Subject::firstOrFail();

        StudentGrade::create([
            'academic_year_id' => $year->id,
            'classroom_id' => $classroom->id,
            'subject_id' => $subject->id,
            'student_profile_id' => $this->student->id,
            'teacher_user_id' => $this->teacher->id,
            'assignment_score' => 90,
            'quiz_score' => 88,
            'midterm_score' => 86,
            'final_score' => 92,
            'overall_score' => 89.2,
            'letter_grade' => 'A',
            'is_passed' => true,
        ]);

        $this->actingAs($this->admin)
            ->get('/academic/buku-induk')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Academic/BukuInduk/Index')
                ->has('students.data')
                ->has('stats')
            );

        $photo = UploadedFile::fake()->image('pas_foto.jpg', 300, 400);

        $this->actingAs($this->admin)
            ->post("/academic/buku-induk/{$this->student->hash_id}", [
                'nis' => '20260001',
                'nisn' => $this->student->nisn,
                'full_name' => $this->student->full_name,
                'gender' => 'L',
                'birth_place' => 'Yogyakarta',
                'birth_date' => '2009-05-10',
                'religion' => 'Islam',
                'child_order' => 1,
                'siblings_count' => 2,
                'blood_type' => 'O',
                'height_cm' => 168,
                'weight_kg' => 56,
                'previous_school' => 'SMPN 2 Yogyakarta',
                'previous_diploma_number' => 'DN-01-998877',
                'admission_date' => '2025-07-14',
                'admission_classroom' => 'X - RPL 1',
                'father_name' => 'Hendra Kusuma',
                'father_occupation' => 'Pegawai Negeri',
                'mother_name' => 'Sri Wahyuni',
                'mother_occupation' => 'Guru',
                'photo' => $photo,
            ])
            ->assertRedirect()
            ->assertSessionHas('status');

        $this->student->refresh();
        $this->assertSame('20260001', $this->student->nis);
        $this->assertSame('SMPN 2 Yogyakarta', $this->student->previous_school);
        $this->assertNotEmpty($this->student->photo_path);
        $this->assertStringEndsWith('.webp', (string) $this->student->photo_path);
        Storage::disk('local')->assertExists((string) $this->student->photo_path);
        Storage::disk('public')->assertMissing((string) $this->student->photo_path);

        $this->actingAs($this->admin)
            ->get("/academic/buku-induk/{$this->student->hash_id}/photo")
            ->assertOk();

        $this->actingAs($this->admin)
            ->get("/academic/buku-induk/{$this->student->hash_id}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Academic/BukuInduk/Show')
                ->where('student.nis', '20260001')
                ->has('academicHistory', 1)
            );

        $pdfResponse = $this->actingAs($this->admin)
            ->get("/academic/buku-induk/{$this->student->hash_id}/pdf");
        $pdfResponse->assertOk();
        $this->assertSame('application/pdf', $pdfResponse->headers->get('Content-Type'));

        $csvResponse = $this->actingAs($this->admin)->get('/academic/buku-induk/export');
        $csvResponse->assertOk();
        $this->assertInstanceOf(StreamedResponse::class, $csvResponse->baseResponse);
        $this->assertStringContainsString('20260001', $csvResponse->streamedContent());

        $this->actingAs($this->studentUser)->get('/portal/siswa')->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Portal/StudentDashboard')
                ->where('student.photo_url', '/portal/siswa/foto')
                ->missing('student.photo_path'));
        $this->get('/portal/siswa/foto')->assertOk()->assertHeader('Content-Type', 'image/webp');
        $this->actingAs($this->teacher)->get('/portal/siswa/foto')->assertForbidden();

        $otherStudent = User::factory()->create()->assignRole('siswa');
        $this->actingAs($otherStudent)->get('/portal/siswa/foto?student_id='.$this->student->id)->assertNotFound();
    }

    public function test_admin_can_record_mutation_and_cross_tenant_buku_induk_is_isolated(): void
    {
        $this->actingAs($this->admin)
            ->post("/academic/buku-induk/{$this->student->hash_id}/mutations", [
                'mutation_type' => 'pindah_keluar',
                'effective_date' => '2026-12-10',
                'destination_school' => 'SMKN 1 Surakarta',
                'certificate_number' => 'SKP-2026-099',
                'reason' => 'Mengikuti kepindahan tugas orang tua',
            ])
            ->assertRedirect();

        $this->student->refresh();
        $this->assertSame('mutated', $this->student->academic_status);
        $this->assertNull($this->student->classroom_id);
        $this->assertSame('SMKN 1 Surakarta', $this->student->leaving_destination);
        $this->assertDatabaseHas('student_mutations', [
            'student_profile_id' => $this->student->id,
            'mutation_type' => 'pindah_keluar',
            'destination_school' => 'SMKN 1 Surakarta',
        ]);

        // Sekolah lain tidak boleh mengakses arsip Buku Induk milik sekolah ini.
        $tenantB = Tenant::create([
            'name' => 'SMA Induk Lain',
            'school_name' => 'SMA Induk Lain',
            'npsn' => '66554433',
            'admin_name' => 'Admin Lain',
            'admin_email' => 'admin.induk@lain.test',
            'subscription_status' => 'active',
        ]);
        $tenantB->domains()->create(['domain' => 'induk-lain.localhost']);
        $adminB = User::withoutTenancy()
            ->where('tenant_id', $tenantB->getTenantKey())
            ->where('email', 'admin.induk@lain.test')
            ->firstOrFail();

        $this->actingAs($adminB)
            ->get("http://induk-lain.localhost/academic/buku-induk/{$this->student->hash_id}")
            ->assertNotFound();
    }
}
