<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\Classroom;
use App\Models\Department;
use App\Models\GradeLevel;
use App\Models\LibraryBook;
use App\Models\LibraryLoan;
use App\Models\StudentProfile;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class LibraryTest extends TestCase
{
    use RefreshDatabase;

    private User $staff;

    private User $student;

    private StudentProfile $studentProfile;

    protected function setUp(): void
    {
        parent::setUp();

        foreach (['admin', 'kepala_sekolah', 'operator', 'staff', 'guru', 'siswa', 'orang_tua'] as $role) {
            Role::findOrCreate($role);
        }

        $this->staff = User::create([
            'name' => 'Pustakawan',
            'email' => 'library.staff@test.id',
            'password' => bcrypt('password'),
            'is_active' => true,
            'email_verified_at' => now(),
        ]);
        $this->staff->assignRole('staff');

        $this->student = User::create([
            'name' => 'Siswa Pembaca',
            'email' => 'library.siswa@test.id',
            'password' => bcrypt('password'),
            'is_active' => true,
            'email_verified_at' => now(),
        ]);
        $this->student->assignRole('siswa');

        $year = AcademicYear::create(['name' => '2026/2027', 'semester' => 'ganjil', 'is_active' => true]);
        $dept = Department::create(['name' => 'IPA', 'code' => 'IPA']);
        $grade = GradeLevel::create(['name' => 'Kelas X', 'level_numeric' => 10]);
        $classroom = Classroom::create([
            'academic_year_id' => $year->id,
            'department_id' => $dept->id,
            'grade_level_id' => $grade->id,
            'name' => 'X IPA 1',
            'capacity' => 30,
        ]);

        $this->studentProfile = StudentProfile::create([
            'user_id' => $this->student->id,
            'classroom_id' => $classroom->id,
            'nisn' => '0077889900',
            'rfid_uid' => 'RFID-LIB-001',
            'full_name' => 'Siswa Pembaca',
            'gender' => 'L',
            'academic_status' => 'active',
        ]);
    }

    public function test_staff_can_manage_books_ebooks_and_rfid_circulation(): void
    {
        Storage::fake('secure');

        // Create book with PDF e-book
        $this->actingAs($this->staff)
            ->post(route('library.books.store'), [
                'code' => 'BK-ALGO-01',
                'title' => 'Algoritma Pemrograman',
                'author' => 'Rinaldi Munir',
                'category' => 'Teknologi',
                'shelf_location' => 'Rak B-2',
                'total_copies' => 2,
                'ebook' => UploadedFile::fake()->create('algoritma.pdf', 120, 'application/pdf'),
            ])
            ->assertRedirect();

        $book = LibraryBook::where('code', 'BK-ALGO-01')->firstOrFail();
        $this->assertNotNull($book->ebook_path);
        Storage::disk('secure')->assertExists($book->ebook_path);

        // Staff index shows stats
        $this->actingAs($this->staff)
            ->get(route('library.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Library/Index')
                ->where('stats.total_titles', 1)
                ->where('stats.available_copies', 2)
                ->where('stats.total_ebooks', 1));

        // Student can browse catalog and stream PDF e-book inline
        $this->actingAs($this->student)
            ->get(route('portal.library.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Library/Catalog'));

        $ebookRes = $this->actingAs($this->student)
            ->get(route('library.ebook', $book->hashid))
            ->assertOk();
        $this->assertStringContainsString('application/pdf', (string) $ebookRes->headers->get('content-type'));

        // RFID lookup
        $this->actingAs($this->staff)
            ->postJson(route('library.rfid.lookup'), ['rfid_uid' => 'RFID-LIB-001'])
            ->assertOk()
            ->assertJsonPath('student.name', 'Siswa Pembaca');

        // Borrow via RFID (overdue 3 days to test fine calculation on return)
        $this->actingAs($this->staff)
            ->postJson(route('library.loans.borrow'), [
                'rfid_uid' => 'RFID-LIB-001',
                'book_code' => 'BK-ALGO-01',
                'due_date' => now()->subDays(3)->toDateString(),
            ])
            ->assertOk()
            ->assertJsonPath('status', 'borrowed');

        $this->assertSame(1, $book->fresh()?->available_copies);
        $loan = LibraryLoan::firstOrFail();

        // Return book -> fine = 3 * 1000 = 3000, stock restored to 2
        $this->actingAs($this->staff)
            ->postJson(route('library.loans.return', $loan->hashid))
            ->assertOk()
            ->assertJsonPath('status', 'returned')
            ->assertJsonPath('fine_amount', 3000);

        $this->assertSame(2, $book->fresh()?->available_copies);

        // Export CSV
        $csvRes = $this->actingAs($this->staff)
            ->get(route('library.export-csv'))
            ->assertOk();
        $this->assertStringContainsString('text/csv', (string) $csvRes->headers->get('content-type'));
    }

    public function test_student_cannot_access_library_management_routes(): void
    {
        $this->actingAs($this->student)
            ->get(route('library.index'))
            ->assertForbidden();

        $this->actingAs($this->student)
            ->post(route('library.books.store'), [
                'title' => 'Buku Ilegal',
                'category' => 'Umum',
                'total_copies' => 1,
            ])
            ->assertForbidden();

        $this->actingAs($this->student)
            ->postJson(route('library.rfid.lookup'), ['rfid_uid' => 'RFID-LIB-001'])
            ->assertForbidden();
    }
}
