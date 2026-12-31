<script setup>
import { Head, Link } from '@inertiajs/vue3';
import { computed, ref, watch } from 'vue';
import TransferProofModal from '@/Components/TransferProofModal.vue';
import { useMidtransSnap } from '@/Composables/useMidtransSnap';

const props = defineProps({
    student: Object,
    attendance: Object,
    schedule: {
        type: Array,
        default: () => [],
    },
    weeklySchedule: {
        type: Object,
        default: () => ({}),
    },
    todayKey: {
        type: String,
        default: 'senin',
    },
    todayLabel: {
        type: String,
        default: '',
    },
    wallet: Object,
    cbtExam: Object,
    bkNotes: {
        type: Array,
        default: () => [],
    },
    finances: {
        type: Object,
        default: () => ({ unpaid_count: 0, total_arrears: 0, bills: [], recent_proofs: [] }),
    },
    midtrans: {
        type: Object,
        default: () => ({ enabled: false, client_key: '', snap_js_url: '' }),
    },
    flashStatus: {
        type: String,
        default: '',
    },
});

const activeNav = ref('home');
const selectedDay = ref(props.todayKey || 'senin');
const showBillDetails = ref(false);
const showProofModal = ref(false);
const selectedBillId = ref(null);
const photoFailed = ref(false);
const showPhoto = computed(() => props.student.photo_url && !photoFailed.value);
watch(() => props.student.photo_url, () => { photoFailed.value = false; });
const { isPayingOnline, paymentFeedback, payBillOnline } = useMidtransSnap();

const openProofModal = (billId = null) => {
    selectedBillId.value = billId;
    showProofModal.value = true;
};

const firstUnpaidBill = computed(() =>
    (props.finances?.bills || []).find((bill) => bill.status !== 'paid' && Number(bill.remaining ?? bill.amount ?? 0) > 0) || null,
);

const payFirstOrSelectedOnline = (bill = null) => {
    const target = bill || firstUnpaidBill.value;
    if (!target || !props.student?.id) {
        return;
    }

    payBillOnline({
        studentProfileId: props.student.id,
        billId: target.id,
        amount: Number(target.remaining ?? target.amount ?? 0),
        midtransConfig: props.midtrans,
    });
};

const hasUnpaidBills = computed(() =>
    (props.finances?.bills || []).some((bill) => bill.status !== 'paid' && Number(bill.remaining ?? bill.amount ?? 0) > 0),
);

const proofStatusLabel = (status) => {
    if (status === 'verified') return 'Terverifikasi';
    if (status === 'rejected') return 'Ditolak';
    return 'Menunggu Verifikasi';
};

const dayTabs = [
    { key: 'senin', label: 'Senin' },
    { key: 'selasa', label: 'Selasa' },
    { key: 'rabu', label: 'Rabu' },
    { key: 'kamis', label: 'Kamis' },
    { key: 'jumat', label: 'Jumat' },
    { key: 'sabtu', label: 'Sabtu' },
];

const selectedDayLessons = computed(() => props.weeklySchedule?.[selectedDay.value] ?? []);
const formatRupiah = (amount) => Number(amount ?? 0).toLocaleString('id-ID');
</script>

<template>
    <div class="min-h-screen bg-slate-900 text-slate-100 pb-24">
        <Head title="Portal Siswa - Kartu Pelajar Digital & LMS" />

        <!-- Top App Bar -->
        <header class="sticky top-0 z-30 backdrop-blur-md bg-slate-900/80 border-b border-slate-800/80 px-4 py-3">
            <div class="max-w-md mx-auto flex items-center justify-between">
                <div class="flex items-center gap-3">
                    <div class="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-tr from-amber-500 to-indigo-600 font-bold text-white shadow-lg">
                        <img v-if="showPhoto" :src="student.photo_url" alt="" class="size-full object-cover" @error="photoFailed = true" />
                        <span v-else>{{ student.name.charAt(0) }}</span>
                    </div>
                    <div>
                        <h1 class="text-sm font-bold text-white leading-tight">{{ student.name }}</h1>
                        <p class="text-xs text-slate-400">{{ student.classroom }} • NISN: {{ student.nisn }}</p>
                    </div>
                </div>

                <div class="flex items-center gap-2">
                    <Link
                        :href="route('logout')"
                        method="post"
                        as="button"
                        class="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white transition text-xs flex items-center gap-1"
                    >
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                        </svg>
                        Keluar
                    </Link>
                </div>
            </div>
        </header>

        <!-- Main Content Area -->
        <main class="max-w-md mx-auto px-4 py-4 space-y-4">
            <div v-if="flashStatus" class="p-3 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-xs font-medium text-emerald-200">
                {{ flashStatus }}
            </div>

            <template v-if="activeNav === 'home'">
            <!-- 1. Digital Student ID Card (Glassmorphism) -->
            <div class="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-600 via-indigo-800 to-slate-900 p-5 shadow-2xl border border-indigo-400/20">
                <div class="absolute -right-6 -bottom-6 w-32 h-32 bg-indigo-500/20 rounded-full blur-2xl"></div>
                <div class="absolute top-0 right-0 p-4 opacity-15 text-6xl font-black">
                    ID
                </div>

                <div class="flex justify-between items-start mb-4">
                    <div>
                        <span class="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/20 text-white backdrop-blur-sm">
                            Kartu Pelajar Digital
                        </span>
                        <h2 class="text-lg font-black text-white mt-1 uppercase">{{ student.school_name || 'Portal Sekolah' }}</h2>
                    </div>
                    <div class="text-right">
                        <span class="text-[11px] font-mono text-indigo-200">RFID SYNC</span>
                        <div class="flex items-center gap-1 text-[10px] text-emerald-300 font-semibold justify-end">
                            <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                            {{ attendance.rfid_uid }}
                        </div>
                    </div>
                </div>

                <div class="mb-4 flex items-center gap-3">
                    <img v-if="showPhoto" :src="student.photo_url" alt="Pas foto siswa"
                        class="h-20 w-[3.75rem] shrink-0 rounded-lg border border-indigo-300/40 object-cover"
                        @error="photoFailed = true" />
                    <div class="min-w-0 space-y-1">
                        <div class="break-words text-xl font-bold tracking-wide text-white">{{ student.name }}</div>
                        <div class="text-xs text-indigo-200">Jurusan: {{ student.department }}</div>
                        <div class="text-xs text-indigo-200">Wali Kelas: {{ student.homeroom_teacher }}</div>
                    </div>
                </div>

                <div class="pt-3 border-t border-indigo-400/20 flex justify-between items-center text-xs">
                    <div>
                        <div class="text-[10px] text-indigo-300 uppercase">NISN Siswa</div>
                        <div class="font-mono font-bold text-white text-sm tracking-wider">{{ student.nisn }}</div>
                    </div>
                    <div class="bg-white/10 backdrop-blur-sm px-3 py-1.5 rounded-lg text-right font-mono text-xs text-indigo-100">
                        STATUS: AKTIF
                    </div>
                </div>
            </div>

            <!-- 2. Attendance & E-Wallet Quick Widgets -->
            <div class="grid grid-cols-2 gap-3">
                <!-- Status Kehadiran IoT -->
                <div class="rounded-2xl bg-slate-800/60 backdrop-blur-md p-4 border border-slate-700/60 flex flex-col justify-between">
                    <div>
                        <div class="flex items-center justify-between mb-2">
                            <span class="text-xs text-slate-400 font-medium">Presensi Hari Ini</span>
                            <span class="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </span>
                        </div>
                        <div class="text-base font-bold text-emerald-400">{{ attendance.status }}</div>
                        <div class="text-[11px] text-slate-400 mt-0.5">Tap In: {{ attendance.check_in_time }}</div>
                    </div>
                    <div class="mt-3 pt-2 border-t border-slate-700/40 text-[10px] text-slate-500 flex items-center gap-1">
                        <span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                        IoT RFID Standalone
                    </div>
                </div>

                <!-- E-Kantin Digital Balance -->
                <div class="rounded-2xl bg-slate-800/60 backdrop-blur-md p-4 border border-slate-700/60 flex flex-col justify-between">
                    <div>
                        <div class="flex items-center justify-between mb-2">
                            <span class="text-xs text-slate-400 font-medium">Dompet E-Kantin</span>
                            <span class="p-1.5 rounded-lg bg-amber-500/10 text-amber-400">
                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                                </svg>
                            </span>
                        </div>
                        <div class="text-base font-bold text-amber-400">Rp {{ formatRupiah(wallet?.balance) }}</div>
                        <div class="text-[11px] text-slate-400 mt-0.5">Limit/hari: Rp {{ formatRupiah(wallet?.daily_limit) }}</div>
                    </div>
                    <div class="mt-3 pt-2 border-t border-slate-700/40 flex justify-between items-center text-[10px]">
                        <span class="text-slate-400">PIN 6-Digit</span>
                        <Link :href="route('wallet.index')" class="text-amber-400 hover:text-amber-300 font-semibold">
                            Dompet &amp; QR &rarr;
                        </Link>
                    </div>
                </div>
            </div>

            <!-- 2b. Menu Cepat Layanan Mandiri Siswa -->
            <div class="grid grid-cols-4 gap-2.5">
                <Link
                    :href="route('academic.learning.index')"
                    class="rounded-2xl bg-slate-800/70 hover:bg-indigo-600/20 border border-slate-700/60 hover:border-indigo-500/40 p-3 flex flex-col items-center text-center gap-1.5 transition"
                >
                    <span class="text-lg">📚</span>
                    <span class="text-[11px] font-bold text-slate-200 leading-tight">Materi & Tugas</span>
                </Link>
                <Link
                    :href="route('canteen.index')"
                    class="rounded-2xl bg-slate-800/70 hover:bg-emerald-600/20 border border-slate-700/60 hover:border-emerald-500/40 p-3 flex flex-col items-center text-center gap-1.5 transition"
                >
                    <span class="text-lg">🍔</span>
                    <span class="text-[11px] font-bold text-slate-200 leading-tight">E-Kantin</span>
                </Link>
                <Link
                    :href="route('wallet.index')"
                    class="rounded-2xl bg-slate-800/70 hover:bg-amber-600/20 border border-slate-700/60 hover:border-amber-500/40 p-3 flex flex-col items-center text-center gap-1.5 transition"
                >
                    <span class="text-lg">💳</span>
                    <span class="text-[11px] font-bold text-slate-200 leading-tight">Dompet KTS</span>
                </Link>
                <Link
                    :href="route('attendance.leave.index')"
                    class="rounded-2xl bg-slate-800/70 hover:bg-rose-600/20 border border-slate-700/60 hover:border-rose-500/40 p-3 flex flex-col items-center text-center gap-1.5 transition"
                >
                    <span class="text-lg">📝</span>
                    <span class="text-[11px] font-bold text-slate-200 leading-tight">Izin / Sakit</span>
                </Link>
            </div>

            <!-- 3. CBT Ujian Aktif Banner (Semi-Offline ANBK & Exambro APK) -->
            <div v-if="cbtExam.is_active" class="rounded-2xl bg-gradient-to-r from-rose-900/80 via-purple-900/70 to-slate-800 p-4 border border-rose-500/30 relative overflow-hidden">
                <div class="flex items-start gap-3">
                    <div class="p-2.5 rounded-xl bg-rose-500/20 text-rose-400 shrink-0">
                        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                        </svg>
                    </div>
                    <div class="flex-1">
                        <div class="flex items-center gap-2">
                            <span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-rose-500 text-white animate-pulse">
                                CBT LIVE
                            </span>
                            <span class="text-[11px] text-rose-300 font-medium">{{ cbtExam.mode }}</span>
                        </div>
                        <h3 class="text-sm font-bold text-white mt-1">{{ cbtExam.title }}</h3>
                        <p class="text-xs text-slate-300 mt-0.5">Mapel: {{ cbtExam.subject }} • Durasi: {{ cbtExam.duration_minutes }} Menit</p>

                        <div class="mt-3 flex items-center justify-between pt-2 border-t border-rose-500/20">
                            <div class="text-xs font-mono font-bold text-amber-300">
                                TOKEN: {{ cbtExam.token }}
                            </div>
                            <Link
                                :href="route('portal.cbt.index')"
                                class="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs transition shadow-lg flex items-center gap-1.5"
                            >
                                <span>Buka Ujian</span>
                                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                                </svg>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 4. Today's Timetable Schedule -->
            <div class="rounded-2xl bg-slate-800/60 backdrop-blur-md p-4 border border-slate-700/60">
                <div class="flex items-center justify-between mb-3">
                    <h3 class="text-sm font-bold text-white flex items-center gap-2">
                        <svg class="w-4 h-4 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        Jadwal Belajar Hari Ini
                    </h3>
                    <button
                        type="button"
                        @click="activeNav = 'schedule'"
                        class="text-xs font-semibold text-indigo-400 hover:text-indigo-300"
                    >
                        {{ todayLabel || 'Semua Hari' }} &rarr;
                    </button>
                </div>

                <div v-if="schedule.length" class="space-y-2.5">
                    <div
                        v-for="(item, idx) in schedule"
                        :key="item.id || idx"
                        class="p-3 rounded-xl bg-slate-900/60 border border-slate-700/40 flex items-center justify-between"
                    >
                        <div class="flex-1 min-w-0">
                            <div class="flex items-center gap-2">
                                <span class="font-mono text-xs font-bold text-indigo-300">{{ item.time }}</span>
                                <span
                                    class="text-[10px] px-1.5 py-0.5 rounded font-semibold"
                                    :class="{
                                        'bg-emerald-500/20 text-emerald-400': item.status === 'Selesai',
                                        'bg-amber-500/20 text-amber-400': item.status === 'Berlangsung',
                                        'bg-slate-700 text-slate-300': item.status === 'Mendatang'
                                    }"
                                >
                                    {{ item.status }}
                                </span>
                            </div>
                            <div class="text-xs font-bold text-white mt-1 truncate">{{ item.subject }}</div>
                            <div class="text-[11px] text-slate-400 mt-0.5 truncate">{{ item.teacher }} &bull; {{ item.room }}</div>
                        </div>
                    </div>
                </div>
                <div v-else class="p-3 rounded-xl bg-slate-900/40 border border-slate-700/40 text-xs text-slate-400">
                    Tidak ada jadwal pelajaran untuk hari ini. Ketuk tab <strong class="text-indigo-300">Jadwal</strong> di bawah untuk melihat jadwal mingguan.
                </div>
            </div>

            <!-- 4b. Ringkasan Tagihan SPP Siswa -->
            <div class="rounded-2xl bg-slate-800/60 backdrop-blur-md p-4 border border-slate-700/60">
                <div class="flex items-center justify-between mb-3">
                    <h3 class="text-sm font-bold text-white flex items-center gap-2">
                        <svg class="w-4 h-4 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2z" />
                        </svg>
                        Status Tagihan &amp; SPP
                    </h3>
                    <span
                        class="text-[10px] px-2 py-0.5 rounded-full font-bold"
                        :class="finances.unpaid_count > 0 ? 'bg-amber-500/20 text-amber-300' : 'bg-emerald-500/20 text-emerald-300'"
                    >
                        {{ finances.unpaid_count > 0 ? `${finances.unpaid_count} Belum Lunas` : 'Lunas' }}
                    </span>
                </div>

                <div class="flex items-center justify-between gap-2 rounded-xl bg-slate-900/60 border border-slate-700/40 p-3">
                    <div>
                        <div class="text-[11px] text-slate-400">Total Tunggakan Aktif</div>
                        <div class="text-base font-bold text-white mt-0.5">Rp {{ formatRupiah(finances.total_arrears) }}</div>
                    </div>
                    <div class="flex flex-wrap items-center justify-end gap-1.5">
                        <button
                            v-if="student?.id && hasUnpaidBills && midtrans?.enabled"
                            type="button"
                            :disabled="isPayingOnline"
                            @click="payFirstOrSelectedOnline()"
                            class="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-xs font-semibold text-white transition"
                        >
                            {{ isPayingOnline ? 'Memproses...' : 'Bayar Online' }}
                        </button>
                        <button
                            v-if="student?.id && hasUnpaidBills"
                            type="button"
                            @click="openProofModal()"
                            class="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white transition"
                        >
                            Upload Bukti
                        </button>
                        <button
                            v-if="finances.bills?.length"
                            type="button"
                            @click="showBillDetails = !showBillDetails"
                            class="px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-xs font-semibold text-slate-100 transition"
                        >
                            {{ showBillDetails ? 'Tutup' : 'Rincian' }}
                        </button>
                        <Link
                            v-else
                            :href="route('wallet.index')"
                            class="px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-xs font-semibold text-slate-100 transition"
                        >
                            Lihat Dompet
                        </Link>
                    </div>
                </div>

                <div
                    v-if="paymentFeedback.text"
                    class="mt-2.5 p-2.5 rounded-xl border text-xs font-medium"
                    :class="{
                        'bg-emerald-500/15 border-emerald-500/40 text-emerald-200': paymentFeedback.type === 'success',
                        'bg-rose-500/15 border-rose-500/40 text-rose-200': paymentFeedback.type === 'error',
                        'bg-sky-500/15 border-sky-500/40 text-sky-200': paymentFeedback.type === 'info',
                    }"
                >
                    {{ paymentFeedback.text }}
                </div>

                <div v-if="showBillDetails && finances.bills?.length" class="mt-2.5 space-y-2">
                    <div
                        v-for="bill in finances.bills"
                        :key="bill.id"
                        class="p-2.5 rounded-xl bg-slate-900/70 border border-slate-700/50 flex items-center justify-between gap-2 text-xs"
                    >
                        <div class="min-w-0">
                            <div class="font-semibold text-white truncate">{{ bill.title }}</div>
                            <div class="text-[11px] text-slate-400">
                                {{ bill.due_date ? `Jatuh tempo: ${bill.due_date}` : 'Tagihan sekolah' }}
                            </div>
                        </div>
                        <div class="text-right shrink-0 space-y-1">
                            <div class="font-bold text-slate-100">Rp {{ formatRupiah(bill.remaining || bill.amount) }}</div>
                            <div class="flex items-center justify-end gap-1.5">
                                <span
                                    class="text-[10px] font-bold uppercase"
                                    :class="bill.status === 'paid' ? 'text-emerald-400' : 'text-amber-400'"
                                >
                                    {{ bill.status === 'paid' ? 'Lunas' : 'Belum Lunas' }}
                                </span>
                                <button
                                    v-if="student?.id && bill.status !== 'paid' && Number(bill.remaining ?? bill.amount ?? 0) > 0 && midtrans?.enabled"
                                    type="button"
                                    :disabled="isPayingOnline"
                                    @click="payFirstOrSelectedOnline(bill)"
                                    class="px-2 py-0.5 rounded bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-[10px] font-semibold text-white"
                                >
                                    Online
                                </button>
                                <button
                                    v-if="student?.id && bill.status !== 'paid' && Number(bill.remaining ?? bill.amount ?? 0) > 0"
                                    type="button"
                                    @click="openProofModal(bill.id)"
                                    class="px-2 py-0.5 rounded bg-indigo-600 hover:bg-indigo-500 text-[10px] font-semibold text-white"
                                >
                                    {{ midtrans?.enabled ? 'Bukti' : 'Bayar' }}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <div v-if="finances.recent_proofs?.length" class="mt-2.5 pt-2.5 border-t border-slate-700/50 space-y-1.5">
                    <div class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Riwayat Bukti Transfer</div>
                    <div
                        v-for="proof in finances.recent_proofs"
                        :key="proof.id"
                        class="p-2.5 rounded-xl bg-slate-900/50 border border-slate-700/40 flex items-center justify-between gap-2 text-xs"
                    >
                        <div class="min-w-0">
                            <div class="font-semibold text-slate-200 truncate">
                                Rp {{ formatRupiah(proof.amount) }} &bull; {{ proof.reference_number || proof.payment_number }}
                            </div>
                            <div class="text-[10px] text-slate-400">{{ proof.date }}</div>
                        </div>
                        <div class="flex items-center gap-2 shrink-0">
                            <span
                                class="px-2 py-0.5 rounded text-[10px] font-bold"
                                :class="{
                                    'bg-emerald-500/20 text-emerald-300': proof.status === 'verified',
                                    'bg-rose-500/20 text-rose-300': proof.status === 'rejected',
                                    'bg-amber-500/20 text-amber-300': proof.status === 'pending',
                                }"
                            >
                                {{ proofStatusLabel(proof.status) }}
                            </span>
                            <a
                                v-if="proof.proof_url"
                                :href="proof.proof_url"
                                target="_blank"
                                rel="noopener"
                                class="text-[11px] font-semibold text-indigo-400 hover:text-indigo-300"
                            >
                                Bukti
                            </a>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 5. Catatan Tata Tertib & Prestasi BK -->
            <div class="rounded-2xl bg-slate-800/60 backdrop-blur-md p-4 border border-slate-700/60">
                <div class="flex items-center justify-between mb-3">
                    <h3 class="text-sm font-bold text-white flex items-center gap-2">
                        <svg class="w-4 h-4 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Catatan Tata Tertib &amp; Prestasi BK
                    </h3>
                    <span class="text-[11px] text-slate-400">{{ bkNotes.length }} Catatan</span>
                </div>

                <div v-if="bkNotes.length" class="space-y-2">
                    <div
                        v-for="note in bkNotes"
                        :key="note.id"
                        class="p-3 rounded-xl bg-slate-900/60 border"
                        :class="note.type === 'prestasi' ? 'border-emerald-500/30' : 'border-rose-500/30'"
                    >
                        <div class="flex items-center justify-between gap-2">
                            <span
                                class="text-xs font-bold"
                                :class="note.type === 'prestasi' ? 'text-emerald-400' : 'text-rose-400'"
                            >
                                {{ note.category }}
                            </span>
                            <span class="text-[10px] font-mono text-slate-400 shrink-0">{{ note.date }}</span>
                        </div>
                        <p class="text-xs text-slate-200 mt-1">{{ note.note }}</p>
                        <div class="mt-2 flex items-center justify-between text-[11px]">
                            <span :class="note.type === 'prestasi' ? 'text-emerald-300 font-semibold' : 'text-rose-300 font-semibold'">
                                {{ note.points }}
                            </span>
                            <span v-if="note.sanction" class="text-slate-400 truncate max-w-[60%]">{{ note.sanction }}</span>
                        </div>
                    </div>
                </div>
                <div v-else class="p-3 rounded-xl bg-slate-900/40 border border-slate-700/40 text-xs text-slate-400">
                    Tidak ada catatan pelanggaran. Pertahankan kedisiplinan dan prestasimu!
                </div>
            </div>
            </template>

            <!-- TAB JADWAL: Jadwal Pelajaran Mingguan (Senin - Sabtu) -->
            <template v-else-if="activeNav === 'schedule'">
                <div class="rounded-2xl bg-slate-800/60 backdrop-blur-md p-4 border border-slate-700/60 space-y-4">
                    <div class="flex items-center justify-between gap-2">
                        <div>
                            <h2 class="text-base font-bold text-white">Jadwal Pelajaran Kelas</h2>
                            <p class="text-xs text-slate-400">{{ student.classroom }} &bull; {{ todayLabel }}</p>
                        </div>
                        <button
                            type="button"
                            @click="activeNav = 'home'"
                            class="px-3 py-1.5 rounded-xl bg-slate-700/80 hover:bg-slate-700 text-xs font-semibold text-slate-200"
                        >
                            Kembali
                        </button>
                    </div>

                    <div class="flex gap-1.5 overflow-x-auto pb-1">
                        <button
                            v-for="tab in dayTabs"
                            :key="tab.key"
                            type="button"
                            @click="selectedDay = tab.key"
                            class="px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition"
                            :class="selectedDay === tab.key
                                ? 'bg-indigo-600 text-white shadow'
                                : 'bg-slate-900/70 text-slate-400 hover:text-white border border-slate-700/60'"
                        >
                            {{ tab.label }}
                        </button>
                    </div>

                    <div v-if="selectedDayLessons.length" class="space-y-2.5">
                        <div
                            v-for="(item, idx) in selectedDayLessons"
                            :key="item.id || idx"
                            class="p-3.5 rounded-xl bg-slate-900/70 border border-slate-700/50 space-y-1"
                        >
                            <div class="flex items-center justify-between gap-2">
                                <span class="font-mono text-xs font-bold text-indigo-300">{{ item.time }}</span>
                                <span class="text-[11px] text-slate-400">{{ item.room }}</span>
                            </div>
                            <div class="text-sm font-bold text-white">{{ item.subject }}</div>
                            <div class="text-xs text-slate-400">{{ item.teacher }}</div>
                        </div>
                    </div>
                    <div v-else class="p-4 rounded-xl bg-slate-900/40 border border-slate-700/40 text-xs text-slate-400 text-center">
                        Belum ada jadwal pelajaran untuk hari {{ dayTabs.find((d) => d.key === selectedDay)?.label }}.
                    </div>
                </div>
            </template>
        </main>

        <!-- Bottom Navigation Bar (Mobile Native Look) -->
        <nav class="fixed bottom-0 left-0 right-0 z-40 bg-slate-900/95 backdrop-blur-lg border-t border-slate-800 px-4 py-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))]">
            <div class="max-w-md mx-auto flex justify-around items-center">
                <button
                    type="button"
                    @click="activeNav = 'home'"
                    :class="['flex flex-col items-center py-1 px-3 rounded-lg transition', activeNav === 'home' ? 'text-indigo-400' : 'text-slate-400 hover:text-slate-200']"
                >
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                    </svg>
                    <span class="text-[10px] font-medium mt-1">Beranda</span>
                </button>

                <button
                    type="button"
                    @click="activeNav = 'schedule'"
                    :class="['flex flex-col items-center py-1 px-3 rounded-lg transition', activeNav === 'schedule' ? 'text-indigo-400' : 'text-slate-400 hover:text-slate-200']"
                >
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span class="text-[10px] font-medium mt-1">Jadwal</span>
                </button>

                <Link
                    :href="route('portal.cbt.index')"
                    class="flex flex-col items-center py-1 px-3 rounded-lg text-slate-400 hover:text-indigo-400 transition"
                >
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                    </svg>
                    <span class="text-[10px] font-medium mt-1">CBT Ujian</span>
                </Link>

                <Link
                    :href="route('canteen.index')"
                    class="flex flex-col items-center py-1 px-3 rounded-lg text-slate-400 hover:text-indigo-400 transition"
                >
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                    </svg>
                    <span class="text-[10px] font-medium mt-1">E-Kantin</span>
                </Link>
            </div>
        </nav>
        <TransferProofModal
            :show="showProofModal"
            :student-profile-id="student?.id || null"
            :bills="finances?.bills || []"
            :preselected-bill-id="selectedBillId"
            @close="showProofModal = false"
        />
    </div>
</template>
