<script setup>
import { Head, Link, router } from '@inertiajs/vue3';
import { ref, computed } from 'vue';
import Sidebar from '@/Components/Sidebar.vue';

const props = defineProps({
    stand: Object,
    menus: Array,
    todayOrders: Array,
    withdrawals: {
        type: Array,
        default: () => [],
    },
    canApproveWithdrawals: {
        type: Boolean,
        default: false,
    },
});

const activeTab = ref('pos'); // 'pos' | 'orders' | 'finance'
const standIsOpen = ref(Boolean(props.stand?.is_active));
const cart = ref([]);
const buyerIdentifier = ref('');
const rfidStudent = ref(null);
const buyerPin = ref('');
const paymentMethod = ref('wallet');
const isSubmitting = ref(false);
const statusMessage = ref('');
const errorMessage = ref('');

const qrInput = ref('');
const qrFeedback = ref('');
const wdAmount = ref('');
const wdBank = ref('');
const wdNotes = ref('');
const wdSubmitting = ref(false);

const csrfToken = () => document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';

const toggleStandStatus = async () => {
    try {
        const res = await fetch(route('canteen.stand.toggle-status', props.stand.id), {
            method: 'POST',
            headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN': csrfToken(),
            },
            body: JSON.stringify({ is_active: !standIsOpen.value }),
        });
        const data = await res.json();
        if (data.success) {
            standIsOpen.value = Boolean(data.is_active);
            statusMessage.value = data.message;
        }
    } catch {
        errorMessage.value = 'Gagal mengubah status stand.';
    }
};

const lookupBuyerRfid = async () => {
    if (!buyerIdentifier.value.trim()) return;
    errorMessage.value = '';
    statusMessage.value = '';
    try {
        const res = await fetch(route('canteen.rfid.lookup'), {
            method: 'POST',
            headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN': csrfToken(),
            },
            body: JSON.stringify({ identifier: buyerIdentifier.value.trim() }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) throw new Error(data.message || 'Siswa tidak ditemukan.');
        rfidStudent.value = data.student;
        statusMessage.value = `Kartu terdeteksi: ${data.student.name} (Saldo ${formatRupiah(data.student.wallet_balance)})`;
    } catch (err) {
        rfidStudent.value = null;
        errorMessage.value = err?.message || 'Gagal membaca kartu RFID.';
    }
};

const verifyQrOrder = async () => {
    if (!qrInput.value.trim()) return;
    qrFeedback.value = '';
    errorMessage.value = '';
    try {
        const res = await fetch(route('canteen.stand.verify-qr', props.stand.id), {
            method: 'POST',
            headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN': csrfToken(),
            },
            body: JSON.stringify({ order_number: qrInput.value.trim(), complete: true }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) throw new Error(data.message || 'Kupon QR tidak ditemukan.');
        qrFeedback.value = data.message;
        qrInput.value = '';
        const idx = ordersList.value.findIndex((o) => o.id === data.order.id);
        if (idx >= 0) ordersList.value[idx].order_status = data.order.order_status;
    } catch (err) {
        errorMessage.value = err?.message || 'Gagal memverifikasi QR pesanan.';
    }
};

const submitWithdrawal = async () => {
    if (!wdAmount.value) return;
    wdSubmitting.value = true;
    errorMessage.value = '';
    statusMessage.value = '';
    try {
        const res = await fetch(route('canteen.stand.withdrawals.store', props.stand.id), {
            method: 'POST',
            headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN': csrfToken(),
            },
            body: JSON.stringify({
                amount: Number(wdAmount.value),
                bank_account: wdBank.value,
                notes: wdNotes.value,
            }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) throw new Error(data.message || 'Gagal mengajukan penarikan saldo.');
        statusMessage.value = data.message;
        wdAmount.value = '';
        wdNotes.value = '';
        router.reload({ only: ['stand', 'withdrawals'] });
    } catch (err) {
        errorMessage.value = err?.message || 'Gagal mengajukan penarikan saldo.';
    } finally {
        wdSubmitting.value = false;
    }
};

const processWd = async (id, status) => {
    try {
        const res = await fetch(route('canteen.withdrawals.process', id), {
            method: 'POST',
            headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN': csrfToken(),
            },
            body: JSON.stringify({ status }),
        });
        const data = await res.json();
        if (data.success) {
            statusMessage.value = data.message;
            router.reload({ only: ['stand', 'withdrawals'] });
        }
    } catch {
        errorMessage.value = 'Gagal memproses penarikan saldo.';
    }
};

const ordersList = ref([...props.todayOrders]);

const formatRupiah = (val) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0
    }).format(val || 0);
};

const addToCart = (menu) => {
    const existing = cart.value.find(i => i.menu_id === menu.id);
    if (existing) {
        if (existing.quantity < menu.stock) {
            existing.quantity++;
        }
    } else {
        cart.value.push({
            menu_id: menu.id,
            name: menu.name,
            price: parseFloat(menu.price),
            quantity: 1,
            stock: menu.stock,
        });
    }
};

const updateQty = (item, delta) => {
    item.quantity += delta;
    if (item.quantity <= 0) {
        cart.value = cart.value.filter(i => i.menu_id !== item.menu_id);
    }
};

const totalAmount = computed(() => {
    return cart.value.reduce((sum, i) => sum + (i.price * i.quantity), 0);
});

const submitOrder = async () => {
    if (cart.value.length === 0) return;

    isSubmitting.value = true;
    statusMessage.value = '';
    errorMessage.value = '';

    try {
        const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
        const res = await fetch('/canteen/order', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'X-CSRF-TOKEN': csrfToken,
            },
            body: JSON.stringify({
                canteen_stand_id: props.stand.id,
                student_profile_id: rfidStudent.value?.id || null,
                items: cart.value.map(i => ({
                    menu_id: i.menu_id,
                    quantity: i.quantity,
                })),
                payment_method: paymentMethod.value,
                pin: paymentMethod.value === 'wallet' ? buyerPin.value : null,
            })
        });

        const data = await res.json();
        if (data.success) {
            statusMessage.value = `Pesanan ${data.order.order_number} berhasil dicatat!`;
            ordersList.value.unshift({
                id: data.order.id,
                order_number: data.order.order_number,
                buyer_name: 'Siswa / Pembeli',
                total_amount: data.order.total_amount,
                payment_method: paymentMethod.value,
                order_status: data.order.order_status,
                order_date: 'Baru Saja',
                items: [...cart.value.map(c => ({ name: c.name, qty: c.quantity, subtotal: c.price * c.quantity }))],
            });
            cart.value = [];
        } else {
            errorMessage.value = data.message || 'Gagal memproses pesanan.';
        }
    } catch (e) {
        errorMessage.value = 'Terjadi kesalahan sistem.';
    } finally {
        isSubmitting.value = false;
    }
};

const updateOrderStatus = async (orderId, newStatus) => {
    try {
        const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
        const res = await fetch(`/canteen/orders/${orderId}/status`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'X-CSRF-TOKEN': csrfToken,
            },
            body: JSON.stringify({ status: newStatus })
        });

        const data = await res.json();
        if (data.success) {
            const order = ordersList.value.find(o => o.id === orderId);
            if (order) {
                order.order_status = newStatus;
            }
        }
    } catch (e) {
        alert('Gagal memperbarui status order.');
    }
};
</script>

<template>
    <Head :title="'POS Kasir Stand - ' + stand.name" />

    <div class="min-h-screen bg-slate-50 font-sans text-slate-800 flex">
        <Sidebar sectionTitle="Operasional Sekolah" />

        <div class="flex-1 lg:pl-64 flex flex-col min-w-0">
            <!-- Header -->
            <header class="h-auto min-h-16 py-3 border-b border-slate-200 bg-white sticky top-0 z-30 px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 shadow-sm">
                <div class="flex items-center gap-3 min-w-0">
                    <Link
                        :href="route('canteen.index')"
                        class="p-2 rounded-xl bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 border border-slate-200 transition shrink-0"
                        title="Kembali ke Manajemen Kantin"
                    >
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                    </Link>
                    <div class="p-2 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100 shrink-0">
                        <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                    </div>
                    <div class="min-w-0">
                        <h1 class="text-base sm:text-lg font-bold text-slate-900 leading-tight truncate">
                            {{ stand.name }} ({{ stand.stand_number }})
                        </h1>
                        <p class="text-xs text-slate-500 truncate">
                            Terminal Kasir Vendor • Omset Hari Ini: <span class="text-emerald-600 font-bold font-mono">{{ formatRupiah(stand.total_revenue) }}</span>
                        </p>
                    </div>
                </div>

                <!-- Tab Switcher & Status Toggle -->
                <div class="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                        type="button"
                        @click="toggleStandStatus"
                        :class="[
                            'px-3 py-1.5 rounded-xl text-xs font-bold border transition',
                            standIsOpen
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                                : 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
                        ]"
                    >
                        {{ standIsOpen ? '● Stand BUKA' : '○ Stand TUTUP' }}
                    </button>
                    <div class="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200">
                        <button
                            type="button"
                            @click="activeTab = 'pos'"
                            :class="[
                                'px-3.5 py-1.5 rounded-lg text-xs font-bold transition',
                                activeTab === 'pos'
                                    ? 'bg-indigo-600 text-white shadow-sm'
                                    : 'text-slate-600 hover:text-slate-900'
                            ]"
                        >
                            Kasir Baru
                        </button>
                        <button
                            type="button"
                            @click="activeTab = 'orders'"
                            :class="[
                                'px-3.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5',
                                activeTab === 'orders'
                                    ? 'bg-indigo-600 text-white shadow-sm'
                                    : 'text-slate-600 hover:text-slate-900'
                            ]"
                        >
                            <span>Antrean Pesanan</span>
                            <span
                                :class="[
                                    'px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold',
                                    activeTab === 'orders'
                                        ? 'bg-white text-indigo-700'
                                        : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                ]"
                            >
                                {{ ordersList.length }}
                            </span>
                        </button>
                        <button
                            type="button"
                            @click="activeTab = 'finance'"
                            :class="[
                                'px-3.5 py-1.5 rounded-lg text-xs font-bold transition',
                                activeTab === 'finance'
                                    ? 'bg-indigo-600 text-white shadow-sm'
                                    : 'text-slate-600 hover:text-slate-900'
                            ]"
                        >
                            Omzet &amp; Tarik Saldo
                        </button>
                    </div>
                </div>
            </header>

            <main class="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
                <!-- POS Tab Layout -->
                <div v-if="activeTab === 'pos'" class="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <!-- Left: Touch Menu Buttons (7 Cols) -->
                    <div class="lg:col-span-7 space-y-4">
                        <div class="flex items-center justify-between">
                            <span class="text-xs font-bold uppercase tracking-wider text-slate-500">Katalog Menu Stand</span>
                            <span class="text-xs text-slate-500">{{ menus.length }} Menu Tersedia</span>
                        </div>

                        <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
                            <button
                                v-for="m in menus"
                                :key="m.id"
                                type="button"
                                @click="addToCart(m)"
                                :disabled="m.stock <= 0"
                                class="p-4 rounded-2xl bg-white border border-slate-200 hover:border-indigo-400 hover:shadow-md text-left transition shadow-sm flex flex-col justify-between h-32 active:scale-95 disabled:opacity-40"
                            >
                                <div>
                                    <span class="text-[9px] px-2 py-0.5 rounded-full uppercase font-bold bg-slate-100 text-slate-600 border border-slate-200">{{ m.category }}</span>
                                    <div class="text-xs font-bold text-slate-900 mt-1.5 line-clamp-2">{{ m.name }}</div>
                                </div>

                                <div class="flex items-center justify-between pt-2 border-t border-slate-100">
                                    <span class="text-xs font-bold text-emerald-600 font-mono">{{ formatRupiah(m.price) }}</span>
                                    <span class="text-[10px] text-slate-500">Stok: {{ m.stock }}</span>
                                </div>
                            </button>
                        </div>
                    </div>

                    <!-- Right: Cart & Quick Checkout (5 Cols) -->
                    <div class="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col justify-between space-y-4">
                        <div>
                            <div class="flex items-center justify-between border-b border-slate-200 pb-3 mb-3">
                                <h2 class="text-sm font-bold text-slate-900">Struk Pesanan Aktif</h2>
                                <button
                                    v-if="cart.length > 0"
                                    type="button"
                                    @click="cart = []"
                                    class="text-xs font-semibold text-rose-600 hover:text-rose-700"
                                >
                                    Kosongkan
                                </button>
                            </div>

                            <!-- Banners -->
                            <div v-if="statusMessage" class="p-3 mb-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs">
                                {{ statusMessage }}
                            </div>
                            <div v-if="errorMessage" class="p-3 mb-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs">
                                {{ errorMessage }}
                            </div>

                            <!-- Tap Kartu RFID / NISN Pembeli -->
                            <form @submit.prevent="lookupBuyerRfid" class="mb-3 p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                                <label class="block text-[11px] font-bold text-slate-600">Tap Kartu RFID / NISN Pembeli</label>
                                <div class="flex gap-1.5">
                                    <input v-model="buyerIdentifier" type="text" placeholder="Scan kartu RFID atau NISN..." class="flex-1 rounded-lg border-slate-300 text-xs font-mono" />
                                    <button type="submit" class="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold">Cek</button>
                                </div>
                                <div v-if="rfidStudent" class="text-[11px] text-emerald-700 font-semibold">
                                    {{ rfidStudent.name }} ({{ rfidStudent.classroom }}) &bull; Saldo: {{ formatRupiah(rfidStudent.wallet_balance) }} &bull; Sisa limit: {{ formatRupiah(rfidStudent.remaining_limit) }}
                                </div>
                            </form>

                            <!-- Cart Items -->
                            <div v-if="cart.length === 0" class="text-center py-12 text-slate-500 text-xs">
                                Klik menu di samping untuk menambahkan ke struk pesanan.
                            </div>

                            <div v-else class="space-y-2 max-h-64 overflow-y-auto pr-1">
                                <div
                                    v-for="item in cart"
                                    :key="item.menu_id"
                                    class="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs"
                                >
                                    <div>
                                        <div class="font-bold text-slate-900">{{ item.name }}</div>
                                        <div class="text-slate-500 font-mono">{{ formatRupiah(item.price) }} x {{ item.quantity }}</div>
                                    </div>

                                    <div class="flex items-center gap-2">
                                        <span class="font-bold font-mono text-emerald-600">{{ formatRupiah(item.price * item.quantity) }}</span>
                                        <button
                                            type="button"
                                            @click="updateQty(item, -1)"
                                            class="w-6 h-6 rounded-lg bg-white text-slate-700 border border-slate-300 font-bold flex items-center justify-center hover:bg-slate-100"
                                        >
                                            -
                                        </button>
                                        <button
                                            type="button"
                                            @click="updateQty(item, 1)"
                                            class="w-6 h-6 rounded-lg bg-white text-slate-700 border border-slate-300 font-bold flex items-center justify-center hover:bg-slate-100"
                                        >
                                            +
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Payment Form -->
                        <div class="border-t border-slate-200 pt-4 space-y-3">
                            <div class="flex justify-between items-center text-sm font-bold">
                                <span class="text-slate-700">Total Tagihan:</span>
                                <span class="text-2xl font-black text-emerald-600 font-mono">{{ formatRupiah(totalAmount) }}</span>
                            </div>

                            <div class="grid grid-cols-2 gap-2">
                                <button
                                    type="button"
                                    @click="paymentMethod = 'wallet'"
                                    :class="[
                                        'py-2 rounded-xl text-xs font-bold border transition',
                                        paymentMethod === 'wallet'
                                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                                            : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                                    ]"
                                >
                                    💳 Tap KTS / Wallet
                                </button>
                                <button
                                    type="button"
                                    @click="paymentMethod = 'cash'"
                                    :class="[
                                        'py-2 rounded-xl text-xs font-bold border transition',
                                        paymentMethod === 'cash'
                                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                                            : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                                    ]"
                                >
                                    💵 Tunai (Kasir)
                                </button>
                            </div>

                            <div v-if="paymentMethod === 'wallet'" class="grid grid-cols-2 gap-2">
                                <input
                                    type="text"
                                    v-model="buyerIdentifier"
                                    placeholder="NISN Siswa..."
                                    class="bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                                />
                                <input
                                    type="password"
                                    v-model="buyerPin"
                                    maxlength="6"
                                    placeholder="PIN Siswa..."
                                    class="bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono text-center tracking-widest text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                                />
                            </div>

                            <button
                                type="button"
                                @click="submitOrder"
                                :disabled="isSubmitting || cart.length === 0"
                                class="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs shadow-sm transition flex items-center justify-center gap-2 disabled:opacity-40"
                            >
                                {{ isSubmitting ? 'Memproses Pesanan...' : 'SIMPAN & SELESAIKAN PESANAN' }}
                            </button>
                        </div>
                    </div>
                </div>

                <!-- Orders Queue Tab Layout -->
                <div v-else-if="activeTab === 'orders'" class="space-y-4">
                    <div class="flex flex-wrap items-center justify-between gap-3">
                        <h2 class="text-sm font-bold text-slate-900">Antrean Pesanan Masuk Hari Ini ({{ ordersList.length }})</h2>
                        <form @submit.prevent="verifyQrOrder" class="flex items-center gap-2">
                            <input v-model="qrInput" type="text" placeholder="Scan QR kupon / No. pesanan..." class="rounded-xl border-slate-300 text-xs font-mono w-56" />
                            <button type="submit" class="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold">Verifikasi QR</button>
                        </form>
                    </div>
                    <div v-if="qrFeedback" class="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs font-bold text-emerald-700">{{ qrFeedback }}</div>

                    <div v-if="ordersList.length === 0" class="bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-500 text-xs shadow-sm">
                        Belum ada pesanan masuk pada stand ini hari ini.
                    </div>

                    <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div
                            v-for="ord in ordersList"
                            :key="ord.id"
                            class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-3"
                        >
                            <div class="flex items-center justify-between border-b border-slate-100 pb-2">
                                <div>
                                    <div class="text-xs font-bold text-slate-900">{{ ord.buyer_name }}</div>
                                    <div class="text-[10px] text-slate-500 font-mono">{{ ord.order_number }} • {{ ord.order_date }}</div>
                                </div>
                                <span
                                    :class="[
                                        'px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase font-mono border',
                                        ord.order_status === 'ready' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                                        ord.order_status === 'cooking' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                                        ord.order_status === 'completed' ? 'bg-slate-100 text-slate-600 border-slate-200' : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                                    ]"
                                >
                                    {{ ord.order_status }}
                                </span>
                            </div>

                            <!-- Items -->
                            <div class="space-y-1 text-xs text-slate-700">
                                <div v-for="(it, idx) in ord.items" :key="idx" class="flex justify-between">
                                    <span>{{ it.qty }}x {{ it.name }}</span>
                                    <span class="font-mono text-slate-500">{{ formatRupiah(it.subtotal) }}</span>
                                </div>
                            </div>

                            <div class="flex items-center justify-between pt-2 border-t border-slate-100">
                                <span class="text-xs font-bold font-mono text-emerald-600">{{ formatRupiah(ord.total_amount) }} ({{ ord.payment_method }})</span>

                                <!-- Action Buttons -->
                                <div class="flex items-center gap-1.5">
                                    <button
                                        v-if="ord.order_status === 'pending'"
                                        type="button"
                                        @click="updateOrderStatus(ord.id, 'cooking')"
                                        class="px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-bold transition shadow-sm"
                                    >
                                        🍳 Masak
                                    </button>
                                    <button
                                        v-if="ord.order_status === 'cooking'"
                                        type="button"
                                        @click="updateOrderStatus(ord.id, 'ready')"
                                        class="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold transition shadow-sm"
                                    >
                                        🔔 Siap Ambil
                                    </button>
                                    <button
                                        v-if="ord.order_status === 'ready'"
                                        type="button"
                                        @click="updateOrderStatus(ord.id, 'completed')"
                                        class="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold transition shadow-sm"
                                    >
                                        ✓ Selesai
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Tab 3: Omzet & Penarikan Saldo Vendor -->
                <div v-else-if="activeTab === 'finance'" class="space-y-6">
                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                            <span class="text-[11px] font-bold uppercase text-slate-400">Omzet Hari Ini</span>
                            <div class="text-2xl font-black text-emerald-700 mt-1">{{ formatRupiah(stand.today_revenue) }}</div>
                        </div>
                        <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                            <span class="text-[11px] font-bold uppercase text-slate-400">Total Omzet Akumulasi</span>
                            <div class="text-2xl font-black text-slate-900 mt-1">{{ formatRupiah(stand.total_revenue) }}</div>
                        </div>
                        <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                            <span class="text-[11px] font-bold uppercase text-indigo-600">Saldo Tersedia Ditarik</span>
                            <div class="text-2xl font-black text-indigo-700 mt-1">{{ formatRupiah(stand.available_balance) }}</div>
                        </div>
                    </div>

                    <div class="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
                        <h3 class="text-sm font-bold text-slate-900">Ajukan Penarikan Saldo (Withdrawal)</h3>
                        <form @submit.prevent="submitWithdrawal" class="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                            <input v-model="wdAmount" type="number" min="10000" required placeholder="Nominal (Rp, min 10.000)" class="rounded-xl border-slate-200 text-xs" />
                            <input v-model="wdBank" type="text" placeholder="Rekening / E-Wallet tujuan" class="rounded-xl border-slate-200 text-xs" />
                            <input v-model="wdNotes" type="text" placeholder="Catatan (opsional)" class="rounded-xl border-slate-200 text-xs" />
                            <button type="submit" :disabled="wdSubmitting" class="rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2">
                                {{ wdSubmitting ? 'Mengirim...' : 'Ajukan Tarik Saldo' }}
                            </button>
                        </form>
                    </div>

                    <div class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                        <div class="overflow-x-auto">
                            <table class="w-full text-left border-collapse">
                                <thead class="bg-slate-50 text-xs font-semibold uppercase text-slate-500 border-b border-slate-200">
                                    <tr>
                                        <th class="py-3 px-4">No Pengajuan</th>
                                        <th class="py-3 px-4">Rekening Tujuan</th>
                                        <th class="py-3 px-4 text-right">Nominal</th>
                                        <th class="py-3 px-4 text-center">Status</th>
                                        <th class="py-3 px-4 text-right">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody class="divide-y divide-slate-100 text-xs">
                                    <tr v-for="w in withdrawals" :key="w.id">
                                        <td class="py-3 px-4 font-mono font-bold">{{ w.withdrawal_number }}<div class="text-[10px] font-sans text-slate-400">{{ w.created_at }}</div></td>
                                        <td class="py-3 px-4 text-slate-700">{{ w.bank_account || '-' }}</td>
                                        <td class="py-3 px-4 text-right font-mono font-bold">{{ formatRupiah(w.amount) }}</td>
                                        <td class="py-3 px-4 text-center uppercase text-[10px] font-bold">
                                            <span :class="['px-2 py-0.5 rounded-full border', w.status === 'approved' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : w.status === 'rejected' ? 'bg-rose-50 text-rose-700 border-rose-200' : 'bg-amber-50 text-amber-800 border-amber-200']">
                                                {{ w.status }}
                                            </span>
                                        </td>
                                        <td class="py-3 px-4 text-right whitespace-nowrap">
                                            <div v-if="canApproveWithdrawals && w.status === 'pending'" class="inline-flex gap-1.5">
                                                <button type="button" @click="processWd(w.id, 'approved')" class="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold">Setujui</button>
                                                <button type="button" @click="processWd(w.id, 'rejected')" class="px-2.5 py-1 rounded-lg bg-rose-600 text-white font-bold">Tolak</button>
                                            </div>
                                            <span v-else class="text-slate-400 text-[11px]">{{ w.processed_at || 'Menunggu' }}</span>
                                        </td>
                                    </tr>
                                    <tr v-if="!withdrawals.length">
                                        <td colspan="5" class="py-8 text-center text-slate-400">Belum ada riwayat penarikan saldo.</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    </div>
</template>
