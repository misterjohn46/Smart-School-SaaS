<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\CanteenOrder;
use App\Models\CanteenStand;
use App\Models\CanteenWithdrawal;
use App\Models\Classroom;
use App\Models\Department;
use App\Models\GradeLevel;
use App\Models\StudentProfile;
use App\Models\StudentWallet;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class CanteenVendorTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    private User $vendor;

    private User $student;

    private StudentProfile $studentProfile;

    private CanteenStand $stand;

    protected function setUp(): void
    {
        parent::setUp();

        foreach (['admin', 'kepala_sekolah', 'bendahara', 'vendor_kantin', 'siswa', 'orang_tua'] as $role) {
            Role::findOrCreate($role);
        }

        $this->admin = User::create([
            'name' => 'Admin Kantin',
            'email' => 'admin.kantin@test.id',
            'password' => bcrypt('password'),
            'is_active' => true,
            'email_verified_at' => now(),
        ]);
        $this->admin->assignRole('admin');

        $this->vendor = User::create([
            'name' => 'Vendor Stand',
            'email' => 'vendor.kantin@test.id',
            'password' => bcrypt('password'),
            'is_active' => true,
            'email_verified_at' => now(),
        ]);
        $this->vendor->assignRole('vendor_kantin');

        $this->student = User::create([
            'name' => 'Siswa Kantin',
            'email' => 'siswa.kantin@test.id',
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
            'nisn' => '0033445566',
            'rfid_uid' => 'RFID-KTN-01',
            'full_name' => 'Siswa Kantin',
            'gender' => 'L',
            'academic_status' => 'active',
        ]);

        StudentWallet::create([
            'student_profile_id' => $this->studentProfile->id,
            'account_number' => 'WLT-KTN-001',
            'pin' => bcrypt('123456'),
            'balance' => 75000,
            'daily_limit' => 50000,
            'is_active' => true,
        ]);

        $this->stand = CanteenStand::create([
            'user_id' => $this->vendor->id,
            'name' => 'Stand Nusantara',
            'stand_number' => 'S-01',
            'is_active' => true,
            'total_revenue' => 200000,
        ]);
    }

    public function test_vendor_can_toggle_stand_lookup_rfid_verify_qr_and_request_withdrawal(): void
    {
        // Stand POS renders with available balance
        $this->actingAs($this->vendor)
            ->get(route('canteen.stand.pos', $this->stand->id))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Canteen/StandPos')
                ->where('stand.available_balance', 200000));

        // Toggle close & open
        $this->actingAs($this->vendor)
            ->postJson(route('canteen.stand.toggle-status', $this->stand->id), ['is_active' => false])
            ->assertOk()
            ->assertJsonPath('is_active', false);
        $this->assertFalse((bool) $this->stand->fresh()?->is_active);

        $this->actingAs($this->vendor)
            ->postJson(route('canteen.stand.toggle-status', $this->stand->id), ['is_active' => true])
            ->assertOk()
            ->assertJsonPath('is_active', true);

        // RFID buyer lookup
        $this->actingAs($this->vendor)
            ->postJson(route('canteen.rfid.lookup'), ['identifier' => 'RFID-KTN-01'])
            ->assertOk()
            ->assertJsonPath('student.name', 'Siswa Kantin')
            ->assertJsonPath('student.wallet_balance', 75000);

        // Verify QR coupon order & complete
        $order = CanteenOrder::create([
            'canteen_stand_id' => $this->stand->id,
            'user_id' => $this->student->id,
            'student_profile_id' => $this->studentProfile->id,
            'order_number' => 'KNT-QR-999',
            'total_amount' => 15000,
            'payment_method' => 'wallet',
            'payment_status' => 'paid',
            'order_status' => 'ready',
            'order_date' => now(),
        ]);

        $this->actingAs($this->vendor)
            ->postJson(route('canteen.stand.verify-qr', $this->stand->id), [
                'order_number' => 'KNT-QR-999',
                'complete' => true,
            ])
            ->assertOk()
            ->assertJsonPath('order.order_status', 'completed');

        // Withdrawal over available balance rejected
        $this->actingAs($this->vendor)
            ->postJson(route('canteen.stand.withdrawals.store', $this->stand->id), [
                'amount' => 300000,
                'bank_account' => 'BCA 123456',
            ])
            ->assertStatus(422);

        // Valid withdrawal request succeeds
        $this->actingAs($this->vendor)
            ->postJson(route('canteen.stand.withdrawals.store', $this->stand->id), [
                'amount' => 100000,
                'bank_account' => 'BCA 123456',
            ])
            ->assertOk()
            ->assertJsonPath('success', true);

        $withdrawal = CanteenWithdrawal::firstOrFail();

        // Vendor cannot self-approve withdrawal
        $this->actingAs($this->vendor)
            ->postJson(route('canteen.withdrawals.process', $withdrawal->id), ['status' => 'approved'])
            ->assertForbidden();

        // Admin approves withdrawal
        $this->actingAs($this->admin)
            ->postJson(route('canteen.withdrawals.process', $withdrawal->id), ['status' => 'approved'])
            ->assertOk()
            ->assertJsonPath('success', true);

        $this->assertSame('approved', $withdrawal->fresh()?->status);
    }

    public function test_student_cannot_access_vendor_controls(): void
    {
        $this->actingAs($this->student)
            ->postJson(route('canteen.stand.toggle-status', $this->stand->id))
            ->assertForbidden();

        $this->actingAs($this->student)
            ->postJson(route('canteen.rfid.lookup'), ['identifier' => 'RFID-KTN-01'])
            ->assertForbidden();
    }
}
