<script setup>
import { Head, Link } from '@inertiajs/vue3';
import { ref } from 'vue';
import Sidebar from '@/Components/Sidebar.vue';

const props = defineProps({
    student: Object,
    wallet: Object,
    transactions: Array,
});

const isChangingPin = ref(false);
const currentPin = ref('');
const newPin = ref('');
const confirmPin = ref('');
const pinMessage = ref('');
const pinError = ref('');
const isSubmittingPin = ref(false);

const formatRupiah = (val) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0
    }).format(val || 0);
};

const handleChangePin = async () => {
    pinMessage.value = '';
    pinError.value = '';

    if (newPin.value.length !== 6 || !/^\d+$/.test(newPin.value)) {
        pinError.value = 'PIN baru harus tepat 6 digit angka.';
        return;
    }

    if (newPin.value !== confirmPin.value) {
        pinError.value = 'Konfirmasi PIN tidak cocok.';
        return;
    }

    isSubmittingPin.value = true;

    try {
        const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
        const res = await fetch('/wallet/change-pin', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'X-CSRF-TOKEN': csrfToken,
            },
            body: JSON.stringify({
                wallet_id: props.wallet.id,
                current_pin: currentPin.value,
                new_pin: newPin.value,
            })
        });

        const data = await res.json();
        if (data.success) {
            pinMessage.value = data.message;
            currentPin.value = '';
            newPin.value = '';
            confirmPin.value = '';
            setTimeout(() => {
                isChangingPin.value = false;
                pinMessage.value = '';
            }, 2000);
        } else {
            pinError.value = data.message || 'Gagal mengubah PIN.';
        }
    } catch (e) {
        pinError.value = 'Terjadi kesalahan sistem.';
    } finally {
        isSubmittingPin.value = false;
    }
};
</script>

<template>
    <Head title="Tabungan & Dompet Digital Siswa (E-Wallet)" />

    <div class="min-h-screen bg-slate-50 font-sans text-slate-800 flex">
        <Sidebar v-if="!$page.props.auth?.user?.isStudent" sectionTitle="Operasional Sekolah" />

        <div :class="['flex-1 flex flex-col min-w-0', !$page.props.auth?.user?.isStudent ? 'lg:pl-64' : '']">
            <!-- Top Header Navigation -->
            <header class="h-auto min-h-16 py-3 border-b border-slate-200 bg-white sticky top-0 z-30 px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 shadow-sm">
                <div class="flex items-center gap-3 min-w-0">
                    <Link
                        :href="route('portal.student')"
                        class="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 border border-slate-200 transition shrink-0"
                    >
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                    </Link>
                    <div class="min-w-0">
                        <h1 class="text-base sm:text-lg font-bold text-slate-900 leading-tight truncate">Dompet Digital &amp; Tabungan Siswa</h1>
                        <p class="text-xs text-slate-500 truncate">Cashless Smart School • {{ $page.props.tenant?.name || 'Portal Dompet Siswa' }}</p>
                    </div>
                </div>

                <div class="flex items-center gap-2 shrink-0">
                    <Link
                        :href="route('canteen.index')"
                        class="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-xs font-bold text-white shadow-sm transition inline-flex items-center gap-1.5"
                    >
                        🛒 Jajan E-Kantin
                    </Link>
                </div>
            </header>

            <main class="flex-1 p-4 sm:p-6 space-y-6 max-w-7xl w-full mx-auto">
                <!-- Virtual Debit Card (Decorative Smart Card Widget) -->
                <div class="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-700 via-indigo-900 to-slate-900 text-white p-6 md:p-8 shadow-lg">
                    <div class="absolute -right-8 -top-8 w-44 h-44 bg-amber-400/15 rounded-full blur-3xl"></div>
                    <div class="absolute right-10 bottom-4 opacity-10 text-8xl font-black select-none">
                        KTS
                    </div>

                    <div class="flex justify-between items-start mb-6">
                        <div>
                            <div class="flex items-center gap-2">
                                <span class="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
                                <span class="text-xs font-mono font-bold tracking-widest text-indigo-200 uppercase">SMART CARD DEBIT</span>
                            </div>
                            <h2 class="text-xl font-black text-white mt-1 uppercase">{{ $page.props.tenant?.name || 'Kartu Pelajar Digital' }}</h2>
                        </div>

                        <div class="w-12 h-10 rounded-lg bg-amber-400/20 border border-amber-300/40 flex items-center justify-center">
                            <div class="w-8 h-6 rounded border border-amber-300/60 bg-amber-500/30 grid grid-cols-2 gap-0.5 p-0.5">
                                <div class="bg-amber-300/60 rounded-xs"></div>
                                <div class="bg-amber-300/60 rounded-xs"></div>
                            </div>
                        </div>
                    </div>

                    <!-- Balance Display -->
                    <div class="space-y-1 mb-8">
                        <span class="text-xs text-indigo-200 uppercase font-semibold">Total Saldo Tabungan Aktif</span>
                        <div class="text-3xl md:text-4xl font-black text-white font-mono tracking-tight">
                            {{ formatRupiah(wallet?.balance) }}
                        </div>
                    </div>

                    <!-- Account & Student Details -->
                    <div class="pt-4 border-t border-white/15 flex flex-wrap justify-between items-end gap-4">
                        <div>
                            <div class="text-[10px] text-indigo-200 font-mono uppercase">Nomor Rekening Tabungan</div>
                            <div class="text-sm font-mono font-bold text-white tracking-wider">{{ wallet?.account_number }}</div>
                        </div>

                        <div>
                            <div class="text-[10px] text-indigo-200 uppercase">Nama Pemilik Rekening</div>
                            <div class="text-sm font-bold text-white">{{ student?.name }} ({{ student?.classroom }})</div>
                        </div>

                        <button
                            type="button"
                            @click="isChangingPin = !isChangingPin"
                            class="px-3.5 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs text-white font-semibold border border-white/20 backdrop-blur-sm transition flex items-center gap-1.5"
                        >
                            🔒 {{ isChangingPin ? 'Tutup Ubah PIN' : 'Ubah PIN 6-Digit' }}
                        </button>
                    </div>
                </div>

                <!-- Daily Limit & Spending Stats -->
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <!-- Limit Card -->
                    <div class="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
                        <div class="flex items-center justify-between">
                            <span class="text-xs font-bold uppercase tracking-wider text-slate-500">Batas Jajan Harian</span>
                            <span class="text-xs font-mono font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                                Sisa: {{ formatRupiah(wallet?.remaining_limit) }}
                            </span>
                        </div>

                        <!-- Progress Bar -->
                        <div class="w-full h-3 bg-slate-100 border border-slate-200 rounded-full overflow-hidden">
                            <div
                                class="h-full bg-gradient-to-r from-emerald-500 to-amber-500 rounded-full transition-all duration-500"
                                :style="{ width: Math.min(100, ((wallet?.spent_today || 0) / (wallet?.daily_limit || 1)) * 100) + '%' }"
                            ></div>
                        </div>

                        <div class="flex justify-between text-[11px] text-slate-500">
                            <span>Terpakai: <strong class="text-slate-700">{{ formatRupiah(wallet?.spent_today) }}</strong></span>
                            <span>Maks: <strong class="text-slate-700">{{ formatRupiah(wallet?.daily_limit) }}</strong> / hari</span>
                        </div>
                    </div>

                    <!-- Info Security Card -->
                    <div class="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex items-center gap-4">
                        <div class="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600 shrink-0">
                            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                            </svg>
                        </div>
                        <div class="text-xs">
                            <h3 class="font-bold text-slate-900 mb-0.5">Keamanan Transaksi Terproteksi</h3>
                            <p class="text-slate-500 leading-relaxed">
                                Semua transaksi di kasir dan kantin dilindungi oleh enkripsi 6-digit PIN dan batas harian yang terpantau langsung oleh orang tua.
                            </p>
                        </div>
                    </div>
                </div>

                <!-- PIN Change Form (Collapsible) -->
                <div v-if="isChangingPin" class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
                    <h3 class="text-sm font-bold text-slate-900 flex items-center gap-2">
                        <span>🔒</span> Form Perubahan PIN 6-Digit Dompet
                    </h3>

                    <div v-if="pinMessage" class="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-700 text-xs font-medium">
                        {{ pinMessage }}
                    </div>
                    <div v-if="pinError" class="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs font-medium">
                        {{ pinError }}
                    </div>

                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                            <label class="block text-xs font-semibold text-slate-700 mb-1">PIN Lama</label>
                            <input
                                type="password"
                                v-model="currentPin"
                                maxlength="6"
                                placeholder="******"
                                class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-center text-sm font-mono tracking-widest text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                            />
                        </div>
                        <div>
                            <label class="block text-xs font-semibold text-slate-700 mb-1">PIN Baru (6 Digit)</label>
                            <input
                                type="password"
                                v-model="newPin"
                                maxlength="6"
                                placeholder="******"
                                class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-center text-sm font-mono tracking-widest text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                            />
                        </div>
                        <div>
                            <label class="block text-xs font-semibold text-slate-700 mb-1">Konfirmasi PIN Baru</label>
                            <input
                                type="password"
                                v-model="confirmPin"
                                maxlength="6"
                                placeholder="******"
                                class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-center text-sm font-mono tracking-widest text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                            />
                        </div>
                    </div>

                    <div class="flex justify-end gap-2 pt-2 border-t border-slate-200">
                        <button
                            type="button"
                            @click="isChangingPin = false"
                            class="px-4 py-2 rounded-xl bg-slate-100 text-xs font-semibold text-slate-700 hover:bg-slate-200 border border-slate-200 transition"
                        >
                            Batal
                        </button>
                        <button
                            type="button"
                            @click="handleChangePin"
                            :disabled="isSubmittingPin"
                            class="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-xs font-bold text-white shadow-sm transition disabled:opacity-50"
                        >
                            Simpan PIN Baru
                        </button>
                    </div>
                </div>

                <!-- Transaction Ledger History -->
                <div class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                    <div class="px-6 py-4 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between">
                        <h3 class="text-xs font-bold uppercase tracking-wider text-slate-600">Riwayat Mutasi Saldo Terakhir</h3>
                        <span class="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                            {{ transactions?.length || 0 }} transaksi
                        </span>
                    </div>

                    <div v-if="!transactions || transactions.length === 0" class="text-center py-10 text-slate-500 text-xs">
                        Belum ada riwayat transaksi dompet digital.
                    </div>

                    <div v-else class="overflow-x-auto">
                        <table class="w-full text-left text-sm text-slate-700">
                            <thead class="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                                <tr>
                                    <th class="px-6 py-3.5">Jenis &amp; Deskripsi Transaksi</th>
                                    <th class="px-6 py-3.5">No. Transaksi &amp; Waktu</th>
                                    <th class="px-6 py-3.5 text-right">Mutasi</th>
                                    <th class="px-6 py-3.5 text-right">Saldo Akhir</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-slate-100 bg-white">
                                <tr
                                    v-for="trx in transactions"
                                    :key="trx.id"
                                    class="hover:bg-slate-50/80 transition-colors"
                                >
                                    <td class="px-6 py-3.5">
                                        <div class="flex items-center gap-3">
                                            <div
                                                :class="[
                                                    'w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 border',
                                                    trx.type === 'topup' || trx.type === 'refund'
                                                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                                        : 'bg-rose-50 text-rose-700 border-rose-200'
                                                ]"
                                            >
                                                {{ trx.type === 'topup' || trx.type === 'refund' ? '↓' : '↑' }}
                                            </div>
                                            <div class="text-xs font-bold text-slate-900">{{ trx.description }}</div>
                                        </div>
                                    </td>
                                    <td class="px-6 py-3.5 whitespace-nowrap">
                                        <div class="text-xs font-mono text-indigo-600 font-semibold">{{ trx.transaction_number }}</div>
                                        <div class="text-[11px] text-slate-500">{{ trx.created_at }}</div>
                                    </td>
                                    <td class="px-6 py-3.5 text-right whitespace-nowrap">
                                        <span
                                            :class="[
                                                'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold font-mono border',
                                                trx.type === 'topup' || trx.type === 'refund'
                                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                                    : 'bg-rose-50 text-rose-700 border-rose-200'
                                            ]"
                                        >
                                            {{ trx.type === 'topup' || trx.type === 'refund' ? '+' : '-' }}{{ formatRupiah(trx.amount) }}
                                        </span>
                                    </td>
                                    <td class="px-6 py-3.5 text-right whitespace-nowrap text-xs font-mono font-semibold text-slate-700">
                                        {{ formatRupiah(trx.balance_after) }}
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>
        </div>
    </div>
</template>
