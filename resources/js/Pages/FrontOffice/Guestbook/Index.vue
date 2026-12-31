<script setup>
import { ref, computed, watch, nextTick, onUnmounted } from 'vue';
import { Head, Link, useForm, router } from '@inertiajs/vue3';
import Sidebar from '@/Components/Sidebar.vue';

const props = defineProps({
    entries: Object,
    staffList: {
        type: Array,
        default: () => [],
    },
    stats: Object,
    filters: Object,
    schoolInfo: {
        type: Object,
        default: () => ({
            name: 'Sekolah',
            npsn: '-',
            address: '-',
            phone: '-',
            email: '-',
        }),
    },
    flashStatus: String,
});

const visitorTypeOptions = [
    { value: 'wali_murid', label: 'Wali Murid' },
    { value: 'tamu_dinas', label: 'Tamu Dinas' },
    { value: 'mitra_industri', label: 'Mitra / DUDI' },
    { value: 'calon_siswa', label: 'Calon Siswa / PPDB' },
    { value: 'alumni', label: 'Alumni' },
    { value: 'tamu_umum', label: 'Tamu Umum' },
];

const visitorTypeLabel = (type) => {
    const found = visitorTypeOptions.find((t) => t.value === type);
    return found ? found.label : type;
};

const visitorTypeBadgeClass = (type) => {
    const map = {
        wali_murid: 'bg-sky-50 text-sky-700 border-sky-200',
        tamu_dinas: 'bg-indigo-50 text-indigo-700 border-indigo-200',
        mitra_industri: 'bg-purple-50 text-purple-700 border-purple-200',
        calon_siswa: 'bg-amber-50 text-amber-700 border-amber-200',
        alumni: 'bg-teal-50 text-teal-700 border-teal-200',
        tamu_umum: 'bg-slate-100 text-slate-700 border-slate-200',
    };
    return map[type] || 'bg-slate-100 text-slate-700 border-slate-200';
};

// Filter
const filterForm = ref({
    search: props.filters?.search || '',
    visitor_type: props.filters?.visitor_type || 'all',
    status: props.filters?.status || 'all',
    date_from: props.filters?.date_from || '',
    date_to: props.filters?.date_to || '',
});

const applyFilters = () => {
    router.get(route('front-office.guestbook.index'), filterForm.value, {
        preserveState: true,
        preserveScroll: true,
    });
};

const resetFilters = () => {
    filterForm.value = {
        search: '',
        visitor_type: 'all',
        status: 'all',
        date_from: '',
        date_to: '',
    };
    applyFilters();
};

const exportPdfUrl = computed(() => route('front-office.guestbook.export-pdf', filterForm.value));

const copiedKiosk = ref(false);
const copyKioskLink = async () => {
    try {
        await navigator.clipboard.writeText(route('guestbook.kiosk'));
        copiedKiosk.value = true;
        setTimeout(() => {
            copiedKiosk.value = false;
        }, 2000);
    } catch {
        // Fallback jika clipboard API dibatasi browser
    }
};

// Modal Catat Tamu Baru
const showCreateModal = ref(false);
const form = useForm({
    full_name: '',
    visitor_type: 'wali_murid',
    institution: '',
    phone: '',
    identity_number: '',
    vehicle_plate: '',
    host_user_id: '',
    host_name: '',
    purpose: '',
    badge_number: '',
    notes: '',
    photo: null,
    photo_data: '',
    signature: '',
});

watch(
    () => form.host_user_id,
    (newId) => {
        if (!newId) return;
        const staff = props.staffList.find((s) => Number(s.id) === Number(newId));
        if (staff) {
            form.host_name = staff.name;
        }
    }
);

// Webcam Capture
const videoRef = ref(null);
const cameraActive = ref(false);
const cameraError = ref('');
const capturedPreview = ref('');
let mediaStream = null;

const stopCamera = () => {
    if (mediaStream) {
        mediaStream.getTracks().forEach((track) => track.stop());
        mediaStream = null;
    }
    cameraActive.value = false;
};

const startCamera = async () => {
    cameraError.value = '';
    if (!navigator.mediaDevices?.getUserMedia) {
        cameraError.value = 'Browser tidak mendukung akses kamera. Gunakan unggah foto di bawah.';
        return;
    }
    try {
        mediaStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
        cameraActive.value = true;
        await nextTick();
        if (videoRef.value) {
            videoRef.value.srcObject = mediaStream;
        }
    } catch {
        cameraError.value = 'Izin kamera ditolak atau kamera tidak tersedia.';
    }
};

const takeSnapshot = () => {
    const video = videoRef.value;
    if (!video) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    form.photo_data = dataUrl;
    form.photo = null;
    capturedPreview.value = dataUrl;
    stopCamera();
};

const onPhotoFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    form.photo = file;
    form.photo_data = '';
    capturedPreview.value = URL.createObjectURL(file);
    stopCamera();
};

const clearPhoto = () => {
    form.photo = null;
    form.photo_data = '';
    capturedPreview.value = '';
};

// Signature Pad (Pointer Events)
const sigCanvasRef = ref(null);
let isDrawing = false;
let hasSigned = false;

const initSigCanvas = () => {
    const canvas = sigCanvasRef.value;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    hasSigned = false;
    form.signature = '';
};

const getPointerPos = (e) => {
    const canvas = sigCanvasRef.value;
    const rect = canvas.getBoundingClientRect();
    return {
        x: ((e.clientX - rect.left) * canvas.width) / rect.width,
        y: ((e.clientY - rect.top) * canvas.height) / rect.height,
    };
};

const startSign = (e) => {
    const canvas = sigCanvasRef.value;
    if (!canvas) return;
    isDrawing = true;
    hasSigned = true;
    const ctx = canvas.getContext('2d');
    const pos = getPointerPos(e);
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
};

const moveSign = (e) => {
    if (!isDrawing) return;
    const canvas = sigCanvasRef.value;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const pos = getPointerPos(e);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
};

const endSign = () => {
    if (!isDrawing) return;
    isDrawing = false;
    const canvas = sigCanvasRef.value;
    if (canvas && hasSigned) {
        form.signature = canvas.toDataURL('image/png');
    }
};

const openCreateModal = async () => {
    form.reset();
    form.clearErrors();
    capturedPreview.value = '';
    cameraError.value = '';
    showCreateModal.value = true;
    await nextTick();
    initSigCanvas();
};

const closeCreateModal = () => {
    stopCamera();
    showCreateModal.value = false;
};

const submitEntry = () => {
    form.post(route('front-office.guestbook.store'), {
        preserveScroll: true,
        forceFormData: true,
        onSuccess: () => {
            closeCreateModal();
        },
    });
};

// Aksi Check-Out & Detail & Hapus
const detailEntry = ref(null);

const openDetail = (entry) => {
    detailEntry.value = entry;
};

const checkoutEntry = (entry) => {
    if (confirm(`Catat jam pulang (Check-Out) untuk tamu ${entry.full_name} (${entry.visitor_code})?`)) {
        router.post(route('front-office.guestbook.checkout', entry.id), {}, {
            preserveScroll: true,
            onSuccess: () => {
                if (detailEntry.value?.id === entry.id) {
                    detailEntry.value = null;
                }
            },
        });
    }
};

const deleteEntry = (entry) => {
    if (confirm(`Hapus catatan buku tamu atas nama ${entry.full_name} (${entry.visitor_code})?`)) {
        router.delete(route('front-office.guestbook.destroy', entry.id), {
            preserveScroll: true,
        });
    }
};

onUnmounted(() => {
    stopCamera();
});
</script>

<template>
    <Head title="Buku Tamu Digital & Front Office" />

    <div class="min-h-screen bg-slate-50 font-sans text-slate-800 flex">
        <Sidebar sectionTitle="Operasional Sekolah" />

        <div class="flex-1 lg:pl-64 flex flex-col min-w-0">
            <!-- Topbar -->
            <header class="h-16 border-b border-slate-200 bg-white sticky top-0 z-30 px-4 sm:px-6 flex items-center justify-between gap-4 shadow-sm">
                <div class="flex items-center gap-3 min-w-0">
                    <div class="p-2 rounded-xl bg-sky-50 text-sky-600 border border-sky-100 shrink-0">
                        <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" />
                        </svg>
                    </div>
                    <div class="min-w-0">
                        <h1 class="font-bold text-base sm:text-lg text-slate-900 leading-tight truncate">
                            Buku Tamu Digital &amp; Front Office
                        </h1>
                        <p class="text-xs text-slate-500 truncate">
                            {{ schoolInfo.name }} &bull; Pencatatan Tamu, Kios Lobi &amp; Laporan Kunjungan
                        </p>
                    </div>
                </div>

                <div class="flex items-center gap-2 shrink-0">
                    <a
                        :href="route('guestbook.kiosk')"
                        target="_blank"
                        rel="noopener"
                        class="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-xs sm:text-sm font-semibold transition"
                    >
                        <span>Mode Kios Lobi</span>
                        <svg class="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                        </svg>
                    </a>
                    <a
                        :href="exportPdfUrl"
                        target="_blank"
                        rel="noopener"
                        class="hidden md:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-xs sm:text-sm font-semibold transition"
                    >
                        <span>Unduh PDF</span>
                    </a>
                    <button
                        type="button"
                        @click="openCreateModal"
                        class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold transition shadow-sm inline-flex items-center gap-1.5"
                    >
                        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
                        </svg>
                        <span>Catat Tamu</span>
                    </button>
                </div>
            </header>

            <main class="flex-1 p-4 sm:p-6 space-y-6 max-w-7xl w-full mx-auto">
                <!-- Banner Status -->
                <div
                    v-if="flashStatus"
                    class="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800"
                >
                    {{ flashStatus }}
                </div>

                <!-- Banner Kios Lobi -->
                <div class="bg-indigo-50 border border-indigo-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div class="text-xs sm:text-sm text-indigo-900">
                        <span class="font-bold">Tautan Tablet Kios Lobi Sekolah:</span>
                        <span class="ml-1 text-indigo-700">Tamu dapat mengisi daftar hadir &amp; tanda tangan mandiri di resepsionis melalui URL</span>
                        <code class="ml-1 px-2 py-0.5 rounded bg-white border border-indigo-200 text-xs font-mono text-indigo-700">/buku-tamu</code>
                    </div>
                    <div class="flex items-center gap-2 shrink-0">
                        <button
                            type="button"
                            @click="copyKioskLink"
                            class="px-3 py-1.5 rounded-lg bg-white hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-semibold transition"
                        >
                            {{ copiedKiosk ? 'Tersalin!' : 'Salin Link Kios' }}
                        </button>
                        <a
                            :href="route('guestbook.kiosk')"
                            target="_blank"
                            rel="noopener"
                            class="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition"
                        >
                            Buka Kios
                        </a>
                    </div>
                </div>

                <!-- 4 KPI Cards -->
                <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <div class="text-xs font-medium text-slate-500">Tamu Hari Ini</div>
                        <div class="mt-2 flex items-baseline justify-between">
                            <span class="text-2xl font-bold text-slate-900">{{ stats?.today_total ?? 0 }}</span>
                            <span class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-sky-50 text-sky-700">Hari Ini</span>
                        </div>
                    </div>

                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <div class="text-xs font-medium text-slate-500">Sedang Di Sekolah</div>
                        <div class="mt-2 flex items-baseline justify-between">
                            <span class="text-2xl font-bold text-amber-600">{{ stats?.currently_in ?? 0 }}</span>
                            <span class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700">Aktif</span>
                        </div>
                    </div>

                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <div class="text-xs font-medium text-slate-500">Sudah Check-Out Hari Ini</div>
                        <div class="mt-2 flex items-baseline justify-between">
                            <span class="text-2xl font-bold text-emerald-600">{{ stats?.today_checked_out ?? 0 }}</span>
                            <span class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">Selesai</span>
                        </div>
                    </div>

                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <div class="text-xs font-medium text-slate-500">Total Kunjungan Bulan Ini</div>
                        <div class="mt-2 flex items-baseline justify-between">
                            <span class="text-2xl font-bold text-indigo-600">{{ stats?.month_total ?? 0 }}</span>
                            <span class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700">Bulanan</span>
                        </div>
                    </div>
                </div>

                <!-- Filter Bar -->
                <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                    <form @submit.prevent="applyFilters" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
                        <input
                            v-model="filterForm.search"
                            type="text"
                            placeholder="Cari nama, kode, instansi, HP, tujuan..."
                            class="lg:col-span-2 rounded-xl border-slate-300 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                        />

                        <select
                            v-model="filterForm.visitor_type"
                            class="rounded-xl border-slate-300 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                        >
                            <option value="all">Semua Kategori Tamu</option>
                            <option v-for="opt in visitorTypeOptions" :key="opt.value" :value="opt.value">
                                {{ opt.label }}
                            </option>
                        </select>

                        <select
                            v-model="filterForm.status"
                            class="rounded-xl border-slate-300 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                        >
                            <option value="all">Semua Status</option>
                            <option value="checked_in">Sedang Berkunjung</option>
                            <option value="checked_out">Sudah Pulang</option>
                        </select>

                        <input
                            v-model="filterForm.date_from"
                            type="date"
                            title="Dari Tanggal"
                            class="rounded-xl border-slate-300 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                        />

                        <div class="flex items-center gap-2">
                            <button
                                type="submit"
                                class="flex-1 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition"
                            >
                                Filter
                            </button>
                            <button
                                type="button"
                                @click="resetFilters"
                                class="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium transition"
                            >
                                Reset
                            </button>
                        </div>
                    </form>
                </div>

                <!-- Tabel Buku Tamu -->
                <div class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                    <div class="overflow-x-auto">
                        <table class="min-w-full divide-y divide-slate-200 text-sm">
                            <thead class="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                                <tr>
                                    <th class="px-4 py-3 text-left">Kode &amp; Waktu</th>
                                    <th class="px-4 py-3 text-left">Identitas Tamu</th>
                                    <th class="px-4 py-3 text-left">Kategori</th>
                                    <th class="px-4 py-3 text-left">Tujuan &amp; Keperluan</th>
                                    <th class="px-4 py-3 text-center">Status</th>
                                    <th class="px-4 py-3 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-slate-100 bg-white">
                                <tr v-for="item in entries?.data || []" :key="item.id" class="hover:bg-slate-50/80 transition">
                                    <td class="px-4 py-3.5 whitespace-nowrap">
                                        <div class="font-mono text-xs font-bold text-indigo-700">{{ item.visitor_code }}</div>
                                        <div class="text-xs text-slate-600 mt-0.5">Masuk: {{ item.checked_in_at }}</div>
                                        <div v-if="item.checked_out_at" class="text-[11px] text-emerald-600">
                                            Pulang: {{ item.checked_out_at }}
                                        </div>
                                    </td>
                                    <td class="px-4 py-3.5">
                                        <div class="flex items-center gap-3">
                                            <img
                                                v-if="item.has_photo"
                                                :src="item.photo_url"
                                                alt="Foto tamu"
                                                class="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0"
                                            />
                                            <div
                                                v-else
                                                class="w-10 h-10 rounded-full bg-slate-100 text-slate-600 font-bold flex items-center justify-center shrink-0"
                                            >
                                                {{ item.full_name.charAt(0).toUpperCase() }}
                                            </div>
                                            <div>
                                                <div class="font-semibold text-slate-900">{{ item.full_name }}</div>
                                                <div class="text-xs text-slate-500">
                                                    {{ item.institution }}
                                                    <span v-if="item.phone !== '-'">&bull; {{ item.phone }}</span>
                                                </div>
                                                <div v-if="item.vehicle_plate !== '-'" class="text-[11px] text-slate-400">
                                                    Nopol: {{ item.vehicle_plate }}
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td class="px-4 py-3.5 whitespace-nowrap">
                                        <span
                                            class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border"
                                            :class="visitorTypeBadgeClass(item.visitor_type)"
                                        >
                                            {{ visitorTypeLabel(item.visitor_type) }}
                                        </span>
                                        <div v-if="item.badge_number !== '-'" class="text-[11px] text-slate-500 mt-1">
                                            Kartu Tamu: <strong>{{ item.badge_number }}</strong>
                                        </div>
                                    </td>
                                    <td class="px-4 py-3.5 max-w-sm">
                                        <div class="font-medium text-slate-900">Bertemu: {{ item.host_name }}</div>
                                        <div class="text-xs text-slate-600 mt-0.5 line-clamp-2">{{ item.purpose }}</div>
                                        <div class="text-[11px] text-slate-400 mt-1">Dicatat oleh: {{ item.recorded_by }}</div>
                                    </td>
                                    <td class="px-4 py-3.5 text-center whitespace-nowrap">
                                        <span
                                            class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border"
                                            :class="item.status === 'checked_out'
                                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                                : 'bg-amber-50 text-amber-700 border-amber-200'"
                                        >
                                            {{ item.status === 'checked_out' ? 'Sudah Pulang' : 'Sedang Berkunjung' }}
                                        </span>
                                    </td>
                                    <td class="px-4 py-3.5 text-right whitespace-nowrap">
                                        <div class="inline-flex items-center gap-1.5">
                                            <button
                                                type="button"
                                                @click="openDetail(item)"
                                                class="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                                            >
                                                Detail
                                            </button>
                                            <button
                                                v-if="item.status === 'checked_in'"
                                                type="button"
                                                @click="checkoutEntry(item)"
                                                class="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 transition"
                                            >
                                                Check-Out
                                            </button>
                                            <button
                                                type="button"
                                                @click="deleteEntry(item)"
                                                class="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 transition"
                                            >
                                                Hapus
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                                <tr v-if="!entries?.data?.length">
                                    <td colspan="6" class="px-4 py-12 text-center text-slate-500">
                                        Belum ada data kunjungan tamu yang tercatat.
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    <!-- Pagination -->
                    <div
                        v-if="entries?.links?.length > 3"
                        class="px-4 py-3 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600"
                    >
                        <span>Menampilkan {{ entries.from || 0 }} - {{ entries.to || 0 }} dari {{ entries.total || 0 }} kunjungan</span>
                        <div class="flex flex-wrap gap-1">
                            <template v-for="(link, idx) in entries.links" :key="idx">
                                <Link
                                    v-if="link.url"
                                    :href="link.url"
                                    preserve-scroll
                                    class="px-3 py-1.5 rounded-lg border text-xs font-medium transition"
                                    :class="link.active
                                        ? 'bg-indigo-600 text-white border-indigo-600'
                                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'"
                                    v-html="link.label"
                                />
                                <span
                                    v-else
                                    class="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-100 text-slate-400 text-xs"
                                    v-html="link.label"
                                />
                            </template>
                        </div>
                    </div>
                </div>
            </main>
        </div>

        <!-- MODAL CATAT TAMU BARU -->
        <div v-if="showCreateModal" class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
            <div class="bg-white border border-slate-200 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[92vh] overflow-y-auto">
                <div class="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                    <h3 class="text-base font-bold text-slate-900">Catat Kunjungan Tamu Baru</h3>
                    <button type="button" @click="closeCreateModal" class="text-slate-400 hover:text-slate-600 text-xl leading-none">&times;</button>
                </div>

                <form @submit.prevent="submitEntry" class="p-6 space-y-4 text-sm">
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label class="block text-xs font-semibold text-slate-700 mb-1">Nama Lengkap Tamu *</label>
                            <input v-model="form.full_name" type="text" required class="w-full rounded-xl border-slate-300 text-sm" />
                            <p v-if="form.errors.full_name" class="text-xs text-rose-600 mt-1">{{ form.errors.full_name }}</p>
                        </div>

                        <div>
                            <label class="block text-xs font-semibold text-slate-700 mb-1">Kategori Tamu *</label>
                            <select v-model="form.visitor_type" required class="w-full rounded-xl border-slate-300 text-sm">
                                <option v-for="opt in visitorTypeOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
                            </select>
                        </div>

                        <div>
                            <label class="block text-xs font-semibold text-slate-700 mb-1">Asal Instansi / Alamat / Kelas Siswa</label>
                            <input v-model="form.institution" type="text" placeholder="Contoh: Wali dari Budi (X RPL 1) / Dinas Pendidikan" class="w-full rounded-xl border-slate-300 text-sm" />
                        </div>

                        <div>
                            <label class="block text-xs font-semibold text-slate-700 mb-1">No. HP / WhatsApp</label>
                            <input v-model="form.phone" type="text" placeholder="0812..." class="w-full rounded-xl border-slate-300 text-sm" />
                        </div>

                        <div>
                            <label class="block text-xs font-semibold text-slate-700 mb-1">No. Identitas (KTP/SIM - Opsional)</label>
                            <input v-model="form.identity_number" type="text" class="w-full rounded-xl border-slate-300 text-sm" />
                        </div>

                        <div class="grid grid-cols-2 gap-2">
                            <div>
                                <label class="block text-xs font-semibold text-slate-700 mb-1">Nopol Kendaraan</label>
                                <input v-model="form.vehicle_plate" type="text" placeholder="B 1234 XYZ" class="w-full rounded-xl border-slate-300 text-sm uppercase" />
                            </div>
                            <div>
                                <label class="block text-xs font-semibold text-slate-700 mb-1">No. Kartu Tamu</label>
                                <input v-model="form.badge_number" type="text" placeholder="VIS-01" class="w-full rounded-xl border-slate-300 text-sm" />
                            </div>
                        </div>

                        <div>
                            <label class="block text-xs font-semibold text-slate-700 mb-1">Pilih Guru / Staf Tujuan</label>
                            <select v-model="form.host_user_id" class="w-full rounded-xl border-slate-300 text-sm">
                                <option value="">-- Pilih atau ketik manual --</option>
                                <option v-for="st in staffList" :key="st.id" :value="st.id">{{ st.name }}</option>
                            </select>
                        </div>

                        <div>
                            <label class="block text-xs font-semibold text-slate-700 mb-1">Bertemu Dengan *</label>
                            <input v-model="form.host_name" type="text" required placeholder="Contoh: Kepala Sekolah / Staf TU / Guru BK" class="w-full rounded-xl border-slate-300 text-sm" />
                            <p v-if="form.errors.host_name" class="text-xs text-rose-600 mt-1">{{ form.errors.host_name }}</p>
                        </div>

                        <div class="sm:col-span-2">
                            <label class="block text-xs font-semibold text-slate-700 mb-1">Keperluan Kunjungan *</label>
                            <textarea v-model="form.purpose" rows="2" required placeholder="Jelaskan maksud kunjungan..." class="w-full rounded-xl border-slate-300 text-sm"></textarea>
                            <p v-if="form.errors.purpose" class="text-xs text-rose-600 mt-1">{{ form.errors.purpose }}</p>
                        </div>

                        <!-- Foto Tamu (Webcam atau File) -->
                        <div class="sm:col-span-2 rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2">
                            <div class="flex flex-wrap items-center justify-between gap-2">
                                <span class="text-xs font-semibold text-slate-700">Foto Tamu (Opsional)</span>
                                <div class="flex items-center gap-2">
                                    <button
                                        v-if="!cameraActive"
                                        type="button"
                                        @click="startCamera"
                                        class="px-3 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
                                    >
                                        Buka Kamera
                                    </button>
                                    <button
                                        v-else
                                        type="button"
                                        @click="takeSnapshot"
                                        class="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                                    >
                                        Ambil Foto
                                    </button>
                                    <button
                                        v-if="cameraActive"
                                        type="button"
                                        @click="stopCamera"
                                        class="px-3 py-1 rounded-lg bg-slate-200 text-slate-700 text-xs font-semibold"
                                    >
                                        Tutup Kamera
                                    </button>
                                    <label class="px-3 py-1 rounded-lg bg-white border border-slate-300 text-slate-700 text-xs font-semibold cursor-pointer hover:bg-slate-100">
                                        Unggah File
                                        <input type="file" accept="image/*" class="hidden" @change="onPhotoFileChange" />
                                    </label>
                                </div>
                            </div>

                            <p v-if="cameraError" class="text-xs text-rose-600">{{ cameraError }}</p>
                            <video v-if="cameraActive" ref="videoRef" autoplay playsinline class="w-full max-h-48 rounded-lg bg-black object-cover"></video>
                            <div v-if="capturedPreview" class="flex items-center gap-3">
                                <img :src="capturedPreview" alt="Preview Foto Tamu" class="w-20 h-20 rounded-lg object-cover border border-slate-300" />
                                <button type="button" @click="clearPhoto" class="text-xs text-rose-600 hover:underline font-semibold">Hapus Foto</button>
                            </div>
                        </div>

                        <!-- Tanda Tangan Digital -->
                        <div class="sm:col-span-2">
                            <div class="flex items-center justify-between mb-1">
                                <label class="text-xs font-semibold text-slate-700">Tanda Tangan Digital Tamu</label>
                                <button type="button" @click="initSigCanvas" class="text-xs font-semibold text-indigo-600 hover:underline">
                                    Bersihkan TTD
                                </button>
                            </div>
                            <canvas
                                ref="sigCanvasRef"
                                width="560"
                                height="140"
                                class="w-full h-32 rounded-xl border border-slate-300 bg-white cursor-crosshair touch-none"
                                @pointerdown="startSign"
                                @pointermove="moveSign"
                                @pointerup="endSign"
                                @pointerleave="endSign"
                            ></canvas>
                        </div>
                    </div>

                    <div class="pt-3 border-t border-slate-200 flex justify-end gap-2">
                        <button type="button" @click="closeCreateModal" class="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium">
                            Batal
                        </button>
                        <button type="submit" :disabled="form.processing" class="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold disabled:opacity-50">
                            {{ form.processing ? 'Menyimpan...' : 'Simpan Check-In Tamu' }}
                        </button>
                    </div>
                </form>
            </div>
        </div>

        <!-- MODAL DETAIL TAMU -->
        <div v-if="detailEntry" class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
            <div class="bg-white border border-slate-200 rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
                <div class="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                    <div>
                        <div class="text-xs font-mono font-bold text-indigo-600">{{ detailEntry.visitor_code }}</div>
                        <h3 class="text-base font-bold text-slate-900">{{ detailEntry.full_name }}</h3>
                    </div>
                    <button type="button" @click="detailEntry = null" class="text-slate-400 hover:text-slate-600 text-xl leading-none">&times;</button>
                </div>

                <div class="p-6 space-y-4 text-sm">
                    <div v-if="detailEntry.has_photo" class="flex justify-center">
                        <img :src="detailEntry.photo_url" alt="Foto Tamu" class="w-40 h-40 rounded-xl object-cover border border-slate-200 shadow-sm" />
                    </div>

                    <div class="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
                        <div>
                            <div class="text-slate-400">Kategori</div>
                            <div class="font-semibold text-slate-800">{{ visitorTypeLabel(detailEntry.visitor_type) }}</div>
                        </div>
                        <div>
                            <div class="text-slate-400">Instansi / Asal</div>
                            <div class="font-semibold text-slate-800">{{ detailEntry.institution }}</div>
                        </div>
                        <div>
                            <div class="text-slate-400">No. HP / WhatsApp</div>
                            <div class="font-semibold text-slate-800">{{ detailEntry.phone }}</div>
                        </div>
                        <div>
                            <div class="text-slate-400">Identitas / Nopol</div>
                            <div class="font-semibold text-slate-800">{{ detailEntry.identity_number }} / {{ detailEntry.vehicle_plate }}</div>
                        </div>
                        <div>
                            <div class="text-slate-400">Bertemu Dengan</div>
                            <div class="font-semibold text-slate-800">{{ detailEntry.host_name }}</div>
                        </div>
                        <div>
                            <div class="text-slate-400">No. Kartu Tamu</div>
                            <div class="font-semibold text-slate-800">{{ detailEntry.badge_number }}</div>
                        </div>
                        <div>
                            <div class="text-slate-400">Check-In</div>
                            <div class="font-semibold text-slate-800">{{ detailEntry.checked_in_at }}</div>
                        </div>
                        <div>
                            <div class="text-slate-400">Check-Out</div>
                            <div class="font-semibold text-slate-800">{{ detailEntry.checked_out_at || 'Belum Pulang' }}</div>
                        </div>
                    </div>

                    <div>
                        <div class="text-xs font-semibold text-slate-500 mb-1">Keperluan</div>
                        <p class="text-sm text-slate-800 bg-slate-50 p-3 rounded-xl border border-slate-200">{{ detailEntry.purpose }}</p>
                    </div>

                    <div v-if="detailEntry.signature">
                        <div class="text-xs font-semibold text-slate-500 mb-1">Tanda Tangan Tamu</div>
                        <div class="p-3 rounded-xl border border-slate-200 bg-white flex justify-center">
                            <img :src="detailEntry.signature" alt="Tanda tangan tamu" class="max-h-24" />
                        </div>
                    </div>

                    <div class="pt-3 border-t border-slate-200 flex justify-end gap-2">
                        <button
                            v-if="detailEntry.status === 'checked_in'"
                            type="button"
                            @click="checkoutEntry(detailEntry)"
                            class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                        >
                            Proses Check-Out Sekarang
                        </button>
                        <button type="button" @click="detailEntry = null" class="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold">
                            Tutup
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>
