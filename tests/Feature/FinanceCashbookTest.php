<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\Classroom;
use App\Models\Department;
use App\Models\FeeCategory;
use App\Models\FinanceCashCategory;
use App\Models\FinanceCashTransaction;
use App\Models\GradeLevel;
use App\Models\Payment;
use App\Models\StudentBill;
use App\Models\StudentProfile;
use App\Models\StudentWallet;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class FinanceCashbookTest extends TestCase
{
    use RefreshDatabase;

    private User $treasurer;

    private User $teacher;

    private User $student;

    private StudentProfile $studentProfile;

    protected function setUp(): void
    {
        parent::setUp();

        foreach (['admin', 'kepala_sekolah', 'bendahara', 'guru', 'siswa', 'orang_tua'] as $role) {
            Role::findOrCreate($role);
        }

        $this->treasurer = User::create([
            'name' => 'Bendahara Test',
            'email' => 'bendahara@test.id',
            'password' => bcrypt('password'),
            'is_active' => true,
            'email_verified_at' => now(),
        ]);
        $this->treasurer->assignRole('bendahara');

        $this->teacher = User::create([
            'name' => 'Guru Test',
            'email' => 'guru.cashbook@test.id',
            'password' => bcrypt('password'),
            'is_active' => true,
            'email_verified_at' => now(),
        ]);
        $this->teacher->assignRole('guru');

        $this->student = User::create([
            'name' => 'Siswa Test',
            'email' => 'siswa.cashbook@test.id',
            'password' => bcrypt('password'),
            'is_active' => true,
            'email_verified_at' => now(),
        ]);
        $this->student->assignRole('siswa');

        $year = AcademicYear::create(['name' => '2026/2027', 'semester' => 'ganjil', 'is_active' => true]);
        $dept = Department::create(['name' => 'RPL', 'code' => 'RPL']);
        $grade = GradeLevel::create(['name' => 'Kelas X', 'level_numeric' => 10]);
        $classroom = Classroom::create([
            'academic_year_id' => $year->id,
            'department_id' => $dept->id,
            'grade_level_id' => $grade->id,
            'name' => 'X RPL 1',
            'capacity' => 30,
        ]);

        $this->studentProfile = StudentProfile::create([
            'user_id' => $this->student->id,
            'classroom_id' => $classroom->id,
            'nisn' => '0099887766',
            'full_name' => 'Siswa Test',
            'gender' => 'L',
            'academic_status' => 'active',
        ]);
    }

    public function test_treasurer_can_manage_cashbook_and_see_integrated_balance_sheet(): void
    {
        Storage::fake('secure');

        $today = now()->toDateString();

        // Buat kategori
        $this->actingAs($this->treasurer)
            ->post(route('finance.cashbook.categories.store'), [
                'name' => 'Dana BOS',
                'type' => 'income',
            ])
            ->assertRedirect();

        $catIncome = FinanceCashCategory::where('name', 'Dana BOS')->firstOrFail();

        // Catat pemasukan manual dengan bukti PDF
        $this->actingAs($this->treasurer)
            ->post(route('finance.cashbook.store'), [
                'type' => 'income',
                'category_id' => $catIncome->id,
                'transaction_date' => $today,
                'amount' => 1000000,
                'payment_method' => 'transfer',
                'counterparty' => 'Kemendikbud',
                'description' => 'Pencairan Dana BOS Triwulan',
                'proof' => UploadedFile::fake()->create('bos.pdf', 50, 'application/pdf'),
            ])
            ->assertRedirect();

        $trx = FinanceCashTransaction::where('description', 'Pencairan Dana BOS Triwulan')->firstOrFail();
        $this->assertNotNull($trx->proof_path);
        Storage::disk('secure')->assertExists($trx->proof_path);

        // Unduh bukti privat berhasil untuk bendahara
        $this->actingAs($this->treasurer)
            ->get(route('finance.cashbook.proof', $trx->hashid))
            ->assertOk();

        // Catat pengeluaran manual
        $this->actingAs($this->treasurer)
            ->post(route('finance.cashbook.store'), [
                'type' => 'expense',
                'transaction_date' => $today,
                'amount' => 200000,
                'payment_method' => 'cash',
                'description' => 'Pembelian ATK Kantor',
            ])
            ->assertRedirect();

        // Tambahkan pembayaran SPP terverifikasi (500.000)
        Payment::create([
            'student_profile_id' => $this->studentProfile->id,
            'user_id' => $this->treasurer->id,
            'payment_number' => 'PAY-TEST-001',
            'amount' => 500000,
            'payment_method' => 'cash',
            'payment_date' => now(),
            'status' => 'verified',
        ]);

        // Tambahkan honor guru terbayar (300.000)
        DB::table('teaching_payroll_periods')->insert([
            'school_key' => '',
            'month' => now()->startOfMonth()->toDateString(),
            'snapshot' => json_encode(['total' => 300000], JSON_THROW_ON_ERROR),
            'created_at' => now(),
            'paid_at' => now(),
        ]);

        // Tambahkan piutang SPP (400.000)
        $feeCat = FeeCategory::create(['name' => 'SPP', 'code' => 'SPP', 'default_amount' => 400000, 'is_active' => true]);
        $year = AcademicYear::firstOrFail();
        StudentBill::create([
            'student_profile_id' => $this->studentProfile->id,
            'fee_category_id' => $feeCat->id,
            'academic_year_id' => $year->id,
            'bill_number' => 'INV-TEST-001',
            'title' => 'SPP Bulan Ini',
            'year' => (int) now()->year,
            'amount' => 400000,
            'paid_amount' => 0,
            'status' => 'unpaid',
        ]);

        // Tambahkan liabilitas tabungan siswa (150.000)
        StudentWallet::create([
            'student_profile_id' => $this->studentProfile->id,
            'account_number' => 'WLT-TEST-001',
            'pin' => bcrypt('123456'),
            'balance' => 150000,
            'is_active' => true,
        ]);

        // Cek kalkulasi terintegrasi:
        // Total income = 1.000.000 + 500.000 = 1.500.000
        // Total expense = 200.000 + 300.000 = 500.000
        // Net cashflow / Cash & Bank = 1.000.000
        // Receivables = 400.000 -> Total Assets = 1.400.000
        // Wallet Liability = 150.000 -> Net Assets / Equity = 1.250.000
        $this->actingAs($this->treasurer)
            ->get(route('finance.cashbook.index', [
                'start_date' => now()->startOfMonth()->toDateString(),
                'end_date' => now()->endOfMonth()->toDateString(),
            ]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Finance/Cashbook/Index')
                ->where('summary.manual_income', 1000000)
                ->where('summary.spp_income', 500000)
                ->where('summary.total_income', 1500000)
                ->where('summary.manual_expense', 200000)
                ->where('summary.payroll_expense', 300000)
                ->where('summary.total_expense', 500000)
                ->where('summary.net_cashflow', 1000000)
                ->where('balanceSheet.assets.cash_and_bank', 1000000)
                ->where('balanceSheet.assets.student_receivables', 400000)
                ->where('balanceSheet.assets.total', 1400000)
                ->where('balanceSheet.liabilities.student_wallets', 150000)
                ->where('balanceSheet.equity.net_assets', 1250000));

        // Export CSV
        $csvRes = $this->actingAs($this->treasurer)
            ->get(route('finance.cashbook.export-csv'))
            ->assertOk();
        $this->assertStringContainsString('text/csv', (string) $csvRes->headers->get('content-type'));

        // Export PDF
        $pdfRes = $this->actingAs($this->treasurer)
            ->get(route('finance.cashbook.export-pdf'))
            ->assertOk();
        $this->assertStringContainsString('application/pdf', (string) $pdfRes->headers->get('content-type'));
        $this->assertStringStartsWith('%PDF', (string) $pdfRes->getContent());

        // Update transaksi
        $this->actingAs($this->treasurer)
            ->put(route('finance.cashbook.update', $trx->hashid), [
                'type' => 'income',
                'category_id' => $catIncome->id,
                'transaction_date' => $today,
                'amount' => 1200000,
                'payment_method' => 'transfer',
                'description' => 'Pencairan Dana BOS Revisi',
            ])
            ->assertRedirect();

        $this->assertSame('1200000.00', (string) $trx->fresh()?->amount);

        // Hapus transaksi
        $this->actingAs($this->treasurer)
            ->delete(route('finance.cashbook.destroy', $trx->hashid))
            ->assertRedirect();

        $this->assertDatabaseMissing('finance_cash_transactions', ['id' => $trx->id]);
    }

    public function test_unauthorized_roles_cannot_access_cashbook(): void
    {
        $this->actingAs($this->teacher)
            ->get(route('finance.cashbook.index'))
            ->assertForbidden();

        $this->actingAs($this->teacher)
            ->get(route('finance.cashbook.export-pdf'))
            ->assertForbidden();

        $this->actingAs($this->student)
            ->get(route('finance.cashbook.index'))
            ->assertForbidden();

        $this->actingAs($this->student)
            ->post(route('finance.cashbook.store'), [
                'type' => 'income',
                'transaction_date' => now()->toDateString(),
                'amount' => 10000,
                'payment_method' => 'cash',
                'description' => 'Coba ilegal',
            ])
            ->assertForbidden();
    }
}
