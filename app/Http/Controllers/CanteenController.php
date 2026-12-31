<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\CanteenMenu;
use App\Models\CanteenOrder;
use App\Models\CanteenStand;
use App\Models\CanteenWithdrawal;
use App\Models\StudentProfile;
use App\Rules\TenantExists;
use App\Services\CanteenService;
use App\Services\WalletService;
use Carbon\Carbon;
use Exception;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class CanteenController extends Controller
{
    public function __construct(
        protected CanteenService $canteenService,
        protected WalletService $walletService
    ) {}

    /**
     * Marketplace Jajanan E-Kantin Siswa & Guru + Manajemen Stand & Menu (Admin/Vendor).
     */
    public function index(Request $request): Response
    {
        $user = $request->user();
        $canManage = (bool) $user?->hasAnyRole(['admin', 'kepala_sekolah', 'kantin', 'vendor_kantin', 'kasir_kantin']);

        $student = StudentProfile::with('wallet')
            ->where('user_id', $user->id)
            ->orWhere('parent_user_id', $user->id)
            ->first();

        $stands = CanteenStand::with(['menus' => function ($q) {
            $q->where('is_available', true);
        }])->where('is_active', true)->get();

        $today = now()->toDateString();
        $wallet = $student ? $this->walletService->getOrCreateWallet($student->id) : null;
        $spentToday = ($wallet && $wallet->last_spent_date?->toDateString() === $today) ? (float) $wallet->spent_today : 0.0;
        $dailyLimit = $wallet ? (float) $wallet->daily_limit : 50000.0;

        // Riwayat pesanan terakhir siswa
        $recentOrders = CanteenOrder::with(['stand', 'items.menu'])
            ->where('user_id', $user->id)
            ->latest()
            ->take(10)
            ->get()
            ->map(function ($ord) {
                return [
                    'id' => $ord->id,
                    'order_number' => $ord->order_number,
                    'stand_name' => $ord->stand?->name ?? 'Stand Kantin',
                    'total_amount' => (float) $ord->total_amount,
                    'order_status' => $ord->order_status,
                    'order_date' => $ord->order_date->format('d M Y, H:i'),
                    'items_count' => $ord->items->sum('quantity'),
                ];
            });

        $allStands = [];
        $canteenStats = [
            'total_stands' => 0,
            'active_stands' => 0,
            'total_menus' => 0,
            'total_revenue' => 0.0,
        ];

        if ($canManage) {
            $allStands = CanteenStand::with(['user', 'menus' => function ($q) {
                $q->orderBy('name');
            }])
                ->withCount('orders')
                ->orderBy('stand_number')
                ->get()
                ->map(fn (CanteenStand $s) => [
                    'id' => $s->id,
                    'name' => $s->name,
                    'stand_number' => $s->stand_number,
                    'phone' => $s->phone,
                    'description' => $s->description,
                    'is_active' => (bool) $s->is_active,
                    'total_revenue' => (float) $s->total_revenue,
                    'orders_count' => $s->orders_count,
                    'vendor_name' => $s->user?->name ?? 'Pengelola Stand',
                    'menus' => $s->menus->map(fn (CanteenMenu $m) => [
                        'id' => $m->id,
                        'canteen_stand_id' => $m->canteen_stand_id,
                        'name' => $m->name,
                        'category' => $m->category,
                        'price' => (float) $m->price,
                        'cost_price' => (float) $m->cost_price,
                        'stock' => (int) $m->stock,
                        'is_available' => (bool) $m->is_available,
                        'description' => $m->description,
                    ]),
                ]);

            $canteenStats = [
                'total_stands' => CanteenStand::count(),
                'active_stands' => CanteenStand::where('is_active', true)->count(),
                'total_menus' => CanteenMenu::count(),
                'total_revenue' => (float) CanteenStand::sum('total_revenue'),
            ];
        }

        return Inertia::render('Canteen/Index', [
            'stands' => $stands,
            'canManage' => $canManage,
            'allStands' => $allStands,
            'canteenStats' => $canteenStats,
            'student' => $student ? [
                'id' => $student->id,
                'name' => $student->full_name,
                'nisn' => $student->nisn,
                'classroom' => $student->classroom?->name ?? '-',
            ] : null,
            'wallet' => $wallet ? [
                'balance' => (float) $wallet->balance,
                'daily_limit' => $dailyLimit,
                'spent_today' => $spentToday,
                'remaining_limit' => max(0, $dailyLimit - $spentToday),
            ] : null,
            'recentOrders' => $recentOrders,
        ]);
    }

    /**
     * Layar POS Kasir Stand Kantin (Untuk Vendor Stand).
     */
    public function standPos(Request $request, int $standId): Response
    {
        $stand = CanteenStand::with(['menus' => function ($q) {
            $q->orderBy('name');
        }])->findOrFail($standId);

        $todayOrders = CanteenOrder::with(['items.menu', 'studentProfile.user'])
            ->where('canteen_stand_id', $stand->id)
            ->whereDate('order_date', now()->toDateString())
            ->latest()
            ->get()
            ->map(function ($order) {
                return [
                    'id' => $order->id,
                    'order_number' => $order->order_number,
                    'buyer_name' => $order->studentProfile?->full_name ?? $order->user?->name ?? 'Pembeli Umum',
                    'buyer_nisn' => $order->studentProfile?->nisn ?? '-',
                    'total_amount' => (float) $order->total_amount,
                    'payment_method' => $order->payment_method,
                    'order_status' => $order->order_status,
                    'order_date' => $order->order_date->format('H:i:s'),
                    'items' => $order->items->map(fn ($item) => [
                        'name' => $item->menu?->name ?? 'Item',
                        'qty' => $item->quantity,
                        'subtotal' => (float) $item->subtotal,
                        'special_request' => $item->special_request,
                    ]),
                ];
            });

        $todayRevenue = (float) CanteenOrder::where('canteen_stand_id', $stand->id)
            ->whereDate('order_date', now()->toDateString())
            ->where('order_status', '!=', 'cancelled')
            ->sum('total_amount');

        $reservedWithdrawals = (float) CanteenWithdrawal::where('canteen_stand_id', $stand->id)
            ->whereIn('status', ['pending', 'approved'])
            ->sum('amount');
        $availableBalance = max(0.0, (float) $stand->total_revenue - $reservedWithdrawals);

        $withdrawals = CanteenWithdrawal::with(['requester', 'approver'])
            ->where('canteen_stand_id', $stand->id)
            ->latest('id')
            ->take(50)
            ->get()
            ->map(fn (CanteenWithdrawal $w): array => [
                'id' => $w->id,
                'hashid' => $w->hashid,
                'withdrawal_number' => $w->withdrawal_number,
                'amount' => (float) $w->amount,
                'bank_account' => $w->bank_account,
                'status' => $w->status,
                'notes' => $w->notes,
                'requester_name' => $w->requester?->name ?? '-',
                'approver_name' => $w->approver?->name,
                'created_at' => $w->created_at?->format('d M Y, H:i'),
                'processed_at' => $w->processed_at?->format('d M Y, H:i'),
            ])
            ->values()
            ->all();

        $canApprove = (bool) $request->user()?->hasAnyRole(['admin', 'kepala_sekolah', 'bendahara']);

        return Inertia::render('Canteen/StandPos', [
            'stand' => [
                'id' => $stand->id,
                'name' => $stand->name,
                'stand_number' => $stand->stand_number,
                'is_active' => (bool) $stand->is_active,
                'total_revenue' => (float) $stand->total_revenue,
                'today_revenue' => $todayRevenue,
                'available_balance' => $availableBalance,
            ],
            'menus' => $stand->menus->map(fn ($menu) => [
                'id' => $menu->id,
                'name' => $menu->name,
                'category' => $menu->category,
                'price' => (float) $menu->price,
                'stock' => $menu->stock,
                'is_available' => (bool) $menu->is_available,
            ]),
            'todayOrders' => $todayOrders,
            'withdrawals' => $withdrawals,
            'canApproveWithdrawals' => $canApprove,
        ]);
    }

    /**
     * Sakelar status stand Buka / Tutup real-time oleh vendor/pengelola.
     */
    public function toggleStandStatus(Request $request, int $standId): JsonResponse|RedirectResponse
    {
        $stand = CanteenStand::findOrFail($standId);
        $nextStatus = $request->has('is_active')
            ? $request->boolean('is_active')
            : ! (bool) $stand->is_active;

        $stand->update(['is_active' => $nextStatus]);
        $label = $nextStatus ? 'BUKA' : 'TUTUP';

        if ($request->expectsJson()) {
            return response()->json([
                'success' => true,
                'is_active' => $nextStatus,
                'message' => "Status stand {$stand->name} diubah menjadi {$label}.",
            ]);
        }

        return back()->with('status', "Status stand {$stand->name} diubah menjadi {$label}.");
    }

    /**
     * Cari pembeli siswa via tap kartu RFID atau NISN untuk kasir kantin.
     */
    public function lookupRfidBuyer(Request $request): JsonResponse
    {
        $code = trim((string) $request->input('identifier', ''));
        if ($code === '') {
            return response()->json(['success' => false, 'message' => 'Tap kartu RFID atau masukkan NISN siswa.'], 422);
        }

        $student = StudentProfile::with('classroom')
            ->where('rfid_uid', $code)
            ->orWhere('nisn', $code)
            ->first();

        if (! $student) {
            return response()->json(['success' => false, 'message' => 'Siswa dengan kartu RFID / NISN tersebut tidak ditemukan.'], 404);
        }

        $wallet = $this->walletService->getOrCreateWallet($student->id);
        $today = now()->toDateString();
        $spentToday = $wallet->last_spent_date?->toDateString() === $today ? (float) $wallet->spent_today : 0.0;
        $dailyLimit = (float) $wallet->daily_limit;

        return response()->json([
            'success' => true,
            'student' => [
                'id' => $student->id,
                'name' => $student->full_name ?: '-',
                'nisn' => $student->nisn ?: '-',
                'rfid_uid' => $student->rfid_uid,
                'classroom' => $student->classroom?->name ?? '-',
                'wallet_balance' => (float) $wallet->balance,
                'daily_limit' => $dailyLimit,
                'spent_today' => $spentToday,
                'remaining_limit' => max(0.0, $dailyLimit - $spentToday),
            ],
        ]);
    }

    /**
     * Verifikasi QR kupon makanan / nomor pesanan dan selesaikan pesanan.
     */
    public function verifyOrderQr(Request $request, int $standId): JsonResponse
    {
        $code = strtoupper(trim((string) $request->input('order_number', '')));
        if ($code === '') {
            return response()->json(['success' => false, 'message' => 'Masukkan atau scan kode QR kupon pesanan.'], 422);
        }

        $order = CanteenOrder::with(['items.menu', 'studentProfile'])
            ->where('canteen_stand_id', $standId)
            ->where('order_number', $code)
            ->first();

        if (! $order) {
            return response()->json(['success' => false, 'message' => "Pesanan {$code} tidak ditemukan di stand ini."], 404);
        }

        if ($request->boolean('complete', true) && $order->order_status !== 'cancelled' && $order->order_status !== 'completed') {
            $order = $this->canteenService->updateOrderStatus((int) $order->id, 'completed');
        }

        return response()->json([
            'success' => true,
            'message' => "Pesanan {$order->order_number} berhasil diverifikasi ({$order->order_status}).",
            'order' => [
                'id' => $order->id,
                'order_number' => $order->order_number,
                'buyer_name' => $order->studentProfile?->full_name ?? 'Pembeli',
                'total_amount' => (float) $order->total_amount,
                'order_status' => $order->order_status,
            ],
        ]);
    }

    /**
     * Ajukan penarikan saldo (withdrawal) omzet vendor kantin.
     */
    public function requestWithdrawal(Request $request, int $standId): JsonResponse|RedirectResponse
    {
        $stand = CanteenStand::findOrFail($standId);
        $validated = $request->validate([
            'amount' => ['required', 'numeric', 'min:10000'],
            'bank_account' => ['nullable', 'string', 'max:150'],
            'notes' => ['nullable', 'string', 'max:255'],
        ]);

        $reserved = (float) CanteenWithdrawal::where('canteen_stand_id', $stand->id)
            ->whereIn('status', ['pending', 'approved'])
            ->sum('amount');
        $available = max(0.0, (float) $stand->total_revenue - $reserved);

        $amount = (float) $validated['amount'];
        if ($amount > $available) {
            $msg = 'Saldo omzet tersedia tidak mencukupi (tersedia: Rp '.number_format($available, 0, ',', '.').').';

            return $request->expectsJson()
                ? response()->json(['success' => false, 'message' => $msg], 422)
                : back()->withErrors(['amount' => $msg]);
        }

        $withdrawal = CanteenWithdrawal::create([
            'canteen_stand_id' => $stand->id,
            'requested_by_user_id' => $request->user()?->id,
            'withdrawal_number' => 'WD-'.Carbon::now()->format('Ymd').'-'.strtoupper(Str::random(4)),
            'amount' => $amount,
            'bank_account' => $validated['bank_account'] ?? null,
            'status' => 'pending',
            'notes' => $validated['notes'] ?? null,
        ]);

        $msg = "Pengajuan penarikan saldo {$withdrawal->withdrawal_number} berhasil dikirim.";

        return $request->expectsJson()
            ? response()->json(['success' => true, 'message' => $msg, 'withdrawal' => $withdrawal])
            : back()->with('status', $msg);
    }

    /**
     * Setujui atau tolak penarikan saldo vendor (Admin / Kepsek / Bendahara).
     */
    public function processWithdrawal(Request $request, int $id): JsonResponse|RedirectResponse
    {
        if (! $request->user()?->hasAnyRole(['admin', 'kepala_sekolah', 'bendahara'])) {
            abort(403, 'Hanya admin atau bendahara yang berwenang memproses penarikan saldo.');
        }

        $validated = $request->validate([
            'status' => ['required', 'in:approved,rejected'],
            'notes' => ['nullable', 'string', 'max:255'],
        ]);

        $withdrawal = CanteenWithdrawal::findOrFail($id);
        $withdrawal->update([
            'status' => $validated['status'],
            'approved_by_user_id' => $request->user()?->id,
            'processed_at' => Carbon::now(),
            'notes' => $validated['notes'] ?? $withdrawal->notes,
        ]);

        $label = $validated['status'] === 'approved' ? 'disetujui' : 'ditolak';
        $msg = "Penarikan saldo {$withdrawal->withdrawal_number} {$label}.";

        return $request->expectsJson()
            ? response()->json(['success' => true, 'message' => $msg])
            : back()->with('status', $msg);
    }

    /**
     * Buat Pesanan Jajanan Kantin Baru.
     */
    public function storeOrder(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'canteen_stand_id' => ['required', 'integer', TenantExists::make('canteen_stands')],
            'student_profile_id' => ['nullable', 'integer', TenantExists::make('student_profiles')],
            'items' => 'required|array|min:1',
            'items.*.menu_id' => ['required', 'integer', TenantExists::make('canteen_menus')],
            'items.*.quantity' => 'required|integer|min:1',
            'items.*.special_request' => 'nullable|string|max:100',
            'payment_method' => 'required|in:wallet,cash',
            'pin' => 'nullable|string',
            'notes' => 'nullable|string|max:255',
        ]);

        $user = $request->user();
        $studentProfileId = $validated['student_profile_id'] ?? null;

        // Jika tidak dikirim explicitly, coba ambil dari profil siswa yang login
        if (! $studentProfileId) {
            $student = StudentProfile::where('user_id', $user->id)->first();
            $studentProfileId = $student?->id;
        }

        try {
            $order = $this->canteenService->createOrder(
                (int) $validated['canteen_stand_id'],
                (int) $user->id,
                $studentProfileId ? (int) $studentProfileId : null,
                $validated['items'],
                $validated['payment_method'],
                $validated['pin'] ?? null,
                $validated['notes'] ?? null
            );

            return response()->json([
                'success' => true,
                'message' => 'Pesanan berhasil dibuat! Silakan tunggu makanan disiapkan.',
                'order' => [
                    'id' => $order->id,
                    'order_number' => $order->order_number,
                    'total_amount' => (float) $order->total_amount,
                    'order_status' => $order->order_status,
                ],
            ]);
        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 422);
        }
    }

    /**
     * Update Status Pesanan oleh Vendor (Cooking, Ready, Completed, Cancelled).
     */
    public function updateStatus(Request $request, int $orderId): JsonResponse
    {
        $validated = $request->validate([
            'status' => 'required|in:pending,cooking,ready,completed,cancelled',
        ]);

        try {
            $order = $this->canteenService->updateOrderStatus($orderId, $validated['status']);

            return response()->json([
                'success' => true,
                'message' => "Status pesanan diubah menjadi: {$validated['status']}",
                'order' => [
                    'id' => $order->id,
                    'order_number' => $order->order_number,
                    'order_status' => $order->order_status,
                    'payment_status' => $order->payment_status,
                ],
            ]);
        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 422);
        }
    }

    /**
     * Tambah Stand Kantin Baru
     */
    public function storeStand(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'stand_number' => ['required', 'string', 'max:20'],
            'phone' => ['nullable', 'string', 'max:30'],
            'description' => ['nullable', 'string', 'max:500'],
            'is_active' => ['boolean'],
        ]);

        CanteenStand::create([
            'user_id' => $request->user()->id,
            'name' => $validated['name'],
            'stand_number' => $validated['stand_number'],
            'phone' => $validated['phone'] ?? null,
            'description' => $validated['description'] ?? null,
            'is_active' => $validated['is_active'] ?? true,
        ]);

        return back()->with('status', "Stand kantin '{$validated['name']}' berhasil ditambahkan.");
    }

    /**
     * Perbarui Stand Kantin
     */
    public function updateStand(Request $request, int|string $id): RedirectResponse
    {
        $stand = CanteenStand::findOrFail($id);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'stand_number' => ['required', 'string', 'max:20'],
            'phone' => ['nullable', 'string', 'max:30'],
            'description' => ['nullable', 'string', 'max:500'],
            'is_active' => ['boolean'],
        ]);

        $stand->update($validated);

        return back()->with('status', "Stand kantin '{$stand->name}' berhasil diperbarui.");
    }

    /**
     * Hapus Stand Kantin
     */
    public function destroyStand(int|string $id): RedirectResponse
    {
        $stand = CanteenStand::withCount('orders')->findOrFail($id);

        if ($stand->orders_count > 0) {
            return back()->withErrors([
                'error' => "Stand '{$stand->name}' tidak dapat dihapus karena sudah memiliki {$stand->orders_count} riwayat transaksi.",
            ]);
        }

        $name = $stand->name;
        $stand->delete();

        return back()->with('status', "Stand kantin '{$name}' berhasil dihapus.");
    }

    /**
     * Tambah Menu Makanan/Minuman Baru ke Stand Kantin
     */
    public function storeMenu(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'canteen_stand_id' => ['required', 'integer', TenantExists::make('canteen_stands')],
            'name' => ['required', 'string', 'max:100'],
            'category' => ['required', 'in:food,drink,snack,dessert'],
            'price' => ['required', 'numeric', 'min:0'],
            'cost_price' => ['nullable', 'numeric', 'min:0'],
            'stock' => ['required', 'integer', 'min:0'],
            'is_available' => ['boolean'],
            'description' => ['nullable', 'string', 'max:500'],
        ]);

        $stand = CanteenStand::findOrFail($validated['canteen_stand_id']);

        CanteenMenu::create([
            'canteen_stand_id' => $stand->id,
            'name' => $validated['name'],
            'category' => $validated['category'],
            'price' => $validated['price'],
            'cost_price' => $validated['cost_price'] ?? 0,
            'stock' => $validated['stock'],
            'is_available' => $validated['is_available'] ?? true,
            'description' => $validated['description'] ?? null,
        ]);

        return back()->with('status', "Menu '{$validated['name']}' berhasil ditambahkan ke {$stand->name}.");
    }

    /**
     * Perbarui Menu Makanan/Minuman Kantin
     */
    public function updateMenu(Request $request, int|string $id): RedirectResponse
    {
        $menu = CanteenMenu::findOrFail($id);

        $validated = $request->validate([
            'canteen_stand_id' => ['required', 'integer', TenantExists::make('canteen_stands')],
            'name' => ['required', 'string', 'max:100'],
            'category' => ['required', 'in:food,drink,snack,dessert'],
            'price' => ['required', 'numeric', 'min:0'],
            'cost_price' => ['nullable', 'numeric', 'min:0'],
            'stock' => ['required', 'integer', 'min:0'],
            'is_available' => ['boolean'],
            'description' => ['nullable', 'string', 'max:500'],
        ]);

        $menu->update([
            'canteen_stand_id' => $validated['canteen_stand_id'],
            'name' => $validated['name'],
            'category' => $validated['category'],
            'price' => $validated['price'],
            'cost_price' => $validated['cost_price'] ?? 0,
            'stock' => $validated['stock'],
            'is_available' => $validated['is_available'] ?? true,
            'description' => $validated['description'] ?? null,
        ]);

        return back()->with('status', "Menu '{$menu->name}' berhasil diperbarui.");
    }

    /**
     * Hapus Menu Makanan/Minuman Kantin
     */
    public function destroyMenu(int|string $id): RedirectResponse
    {
        $menu = CanteenMenu::withCount('orderItems')->findOrFail($id);

        if ($menu->order_items_count > 0) {
            return back()->withErrors([
                'error' => "Menu '{$menu->name}' tidak dapat dihapus karena sudah tercatat dalam {$menu->order_items_count} item pesanan. Nonaktifkan ketersediaan menu sebagai gantinya.",
            ]);
        }

        $name = $menu->name;
        $menu->delete();

        return back()->with('status', "Menu '{$name}' berhasil dihapus.");
    }
}
