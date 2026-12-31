<script setup>
import { ref, computed, watch } from 'vue';
import { Head, Link, useForm, router, usePage } from '@inertiajs/vue3';
import Sidebar from '@/Components/Sidebar.vue';

const props = defineProps({
    violations: Object,
    radarStudents: {
        type: Array,
        default: () => [],
    },
    categories: {
        type: Array,
        default: () => [],
    },
    categoriesList: {
        type: Array,
        default: () => [],
    },
    classrooms: {
        type: Array,
        default: () => [],
    },
    students: {
        type: Array,
        default: () => [],
    },
    activeYear: Object,
    filters: Object,
    stats: Object,
    schoolInfo: {
        type: Object,
        default: () => ({
            name: 'Sekolah',
            npsn: '-',
            address: '-',
            phone: '-',
            email: '-',
            principal_name: 'Kepala Sekolah',
        }),
    },
});

const page = usePage();

const canManageCounseling = computed(() => {
    const roles = page.props.auth?.user?.roles || [];
    return roles.some((r) => ['admin', 'kepala_sekolah', 'guru_bk'].includes(r));
});

// Tab aktif: 'log' | 'radar' | 'categories'
const activeTab = ref('log');

// Filter Form
const filterForm = ref({
    search: props.filters?.search || '',
    classroom_id: props.filters?.classroom_id || '',
    severity: props.filters?.severity || '',
    status: props.filters?.status || '',
    date_from: props.filters?.date_from || '',
    date_to: props.filters?.date_to || '',
});

const applyFilters = () => {
    router.get(route('counseling.violations.index'), filterForm.value, {
        preserveState: true,
        preserveScroll: true,
    });
};

const resetFilters = () => {
    filterForm.value = {
        search: '',
        classroom_id: '',
        severity: '',
        status: '',
        date_from: '',
        date_to: '',
    };
    applyFilters();
};

// Modal 1: Catat / Edit Pelanggaran atau Prestasi
const todayDate = new Date().toISOString().split('T')[0];
const showViolationModal = ref(false);
const isEditingViolation = ref(false);
const editingViolationId = ref(null);

const violationForm = useForm({
    student_id: '',
    violation_category_id: '',
    date: todayDate,
    time: '',
    notes: '',
    sanction: '',
    follow_up: '',
    status: 'tercatat',
    points: null,
});

watch(
    () => violationForm.violation_category_id,
    (newCatId) => {
        if (!newCatId || isEditingViolation.value) return;
        const found = props.categoriesList.find((c) => Number(c.id) === Number(newCatId));
        if (found) {
            violationForm.points = found.points;
            if (!violationForm.sanction && found.action_recommendation) {
                violationForm.sanction = found.action_recommendation;
            }
        }
    }
);

const openCreateViolation = () => {
    isEditingViolation.value = false;
    editingViolationId.value = null;
    violationForm.reset();
    violationForm.clearErrors();
    violationForm.date = todayDate;
    violationForm.status = 'tercatat';
    showViolationModal.value = true;
};

const openEditViolation = (item) => {
    isEditingViolation.value = true;
    editingViolationId.value = item.id;
    violationForm.clearErrors();
    violationForm.student_id = item.student_id;
    violationForm.violation_category_id = item.category_id;
    violationForm.date = item.date;
    violationForm.time = item.time === '-' ? '' : item.time;
    violationForm.notes = item.notes || '';
    violationForm.sanction = item.sanction === '-' ? '' : item.sanction;
    violationForm.follow_up = item.follow_up === '-' ? '' : item.follow_up;
    violationForm.status = item.status;
    violationForm.points = item.points;
    showViolationModal.value = true;
};

const submitViolation = () => {
    if (isEditingViolation.value) {
        violationForm.put(route('counseling.violations.update', editingViolationId.value), {
            preserveScroll: true,
            onSuccess: () => {
                showViolationModal.value = false;
            },
        });
    } else {
        violationForm.post(route('counseling.violations.store'), {
            preserveScroll: true,
            onSuccess: () => {
                showViolationModal.value = false;
            },
        });
    }
};

const deleteViolation = (item) => {
    if (confirm(`Hapus catatan tata tertib siswa: ${item.student_name} (${item.category_name})?`)) {
        router.delete(route('counseling.violations.destroy', item.id), {
            preserveScroll: true,
        });
    }
};

const resolveViolation = (item) => {
    if (confirm(`Tandai kasus pembinaan untuk ${item.student_name} telah selesai?`)) {
        router.post(route('counseling.violations.resolve', item.id), {}, {
            preserveScroll: true,
        });
    }
};

const notifyParent = (item) => {
    if (confirm(`Kirimkan surat panggilan / notifikasi orang tua untuk siswa ${item.student_name}?`)) {
        router.post(route('counseling.violations.notify-parent', item.id), {}, {
            preserveScroll: true,
        });
    }
};

// Modal 2: Master Aturan Tata Tertib
const showCategoryModal = ref(false);
const isEditingCategory = ref(false);
const editingCategoryId = ref(null);

const categoryForm = useForm({
    code: '',
    name: '',
    type: 'pelanggaran',
    severity: 'ringan',
    points: 5,
    action_recommendation: '',
    is_active: true,
});

const openCreateCategory = () => {
    isEditingCategory.value = false;
    editingCategoryId.value = null;
    categoryForm.reset();
    categoryForm.clearErrors();
    categoryForm.type = 'pelanggaran';
    categoryForm.severity = 'ringan';
    categoryForm.points = 5;
    categoryForm.is_active = true;
    showCategoryModal.value = true;
};

const openEditCategory = (item) => {
    isEditingCategory.value = true;
    editingCategoryId.value = item.id;
    categoryForm.clearErrors();
    categoryForm.code = item.code;
    categoryForm.name = item.name;
    categoryForm.type = item.type;
    categoryForm.severity = item.severity;
    categoryForm.points = item.points;
    categoryForm.action_recommendation = item.action_recommendation === '-' ? '' : item.action_recommendation;
    categoryForm.is_active = item.is_active;
    showCategoryModal.value = true;
};

const submitCategory = () => {
    if (isEditingCategory.value) {
        categoryForm.put(route('counseling.categories.update', editingCategoryId.value), {
            preserveScroll: true,
            onSuccess: () => {
                showCategoryModal.value = false;
            },
        });
    } else {
        categoryForm.post(route('counseling.categories.store'), {
            preserveScroll: true,
            onSuccess: () => {
                showCategoryModal.value = false;
            },
        });
    }
};

const deleteCategory = (item) => {
    if (confirm(`Hapus aturan tata tertib: "${item.name} (${item.code})"?`)) {
        router.delete(route('counseling.categories.destroy', item.id), {
            preserveScroll: true,
        });
    }
};

// Modal 3: Pratinjau Surat Panggilan Orang Tua
const showLetterModal = ref(false);
const selectedStudentLetter = ref(null);

const openParentLetter = (student) => {
    selectedStudentLetter.value = student;
    showLetterModal.value = true;
};

const printBrowserLetter = () => {
    window.print();
};

// Badge styling helpers (Clean Light Mode)
const severityBadgeClass = (severity) => {
    const map = {
        ringan: 'bg-sky-50 text-sky-700 border-sky-200',
        sedang: 'bg-amber-50 text-amber-700 border-amber-200',
        berat: 'bg-orange-50 text-orange-700 border-orange-200',
        sangat_berat: 'bg-rose-50 text-rose-700 border-rose-200',
        prestasi: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    };
    return map[severity] || 'bg-slate-100 text-slate-700 border-slate-200';
};

const severityLabel = (severity) => {
    const map = {
        ringan: 'Ringan',
        sedang: 'Sedang',
        berat: 'Berat',
        sangat_berat: 'Sangat Berat',
        prestasi: 'Prestasi',
    };
    return map[severity] || severity;
};

const statusBadgeClass = (status) => {
    const map = {
        tercatat: 'bg-slate-100 text-slate-700 border-slate-200',
        dalam_pembinaan: 'bg-amber-50 text-amber-700 border-amber-200',
        panggilan_orang_tua: 'bg-rose-50 text-rose-700 border-rose-200',
        selesai: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    };
    return map[status] || 'bg-slate-100 text-slate-700 border-slate-200';
};

const statusLabel = (status) => {
    const map = {
        tercatat: 'Tercatat',
        dalam_pembinaan: 'Dalam Pembinaan',
        panggilan_orang_tua: 'Panggilan Orang Tua',
        selesai: 'Selesai',
    };
    return map[status] || status;
};

const warningBadgeClass = (level) => {
    const map = {
        sp3: 'bg-rose-50 text-rose-700 border-rose-200',
        sp2: 'bg-amber-50 text-amber-700 border-amber-200',
        sp1: 'bg-yellow-50 text-yellow-700 border-yellow-200',
        aman: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    };
    return map[level] || 'bg-slate-100 text-slate-700 border-slate-200';
};

const todayFormatted = computed(() =>
    new Date().toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    })
);
</script>

<template>
    <Head title="Tata Tertib, Kedisiplinan & Konseling BK" />

    <div class="min-h-screen bg-slate-50 font-sans text-slate-800 flex">
        <Sidebar class="no-print" :sectionTitle="canManageCounseling ? 'Operasional Sekolah' : 'Navigasi Guru'" />

        <div :class="['flex-1 lg:pl-64 flex flex-col min-w-0 pt-14 lg:pt-0 print:pt-0', $page.props.auth?.user?.isTeacher ? 'pb-20 lg:pb-0 print:pb-0' : '']">
            <!-- Header Atas -->
            <header class="no-print h-auto min-h-16 py-2.5 border-b border-slate-200 bg-white sticky top-14 lg:top-0 z-20 lg:z-30 px-4 sm:px-6 flex flex-wrap items-center justify-between gap-3 shadow-sm">
                <div class="flex items-center gap-3 min-w-0">
                    <div class="p-2 rounded-xl bg-rose-50 text-rose-600 border border-rose-100 shrink-0">
                        <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                        </svg>
                    </div>
                    <div class="min-w-0">
                        <h1 class="font-bold text-base sm:text-lg text-slate-900 leading-tight truncate">
                            Tata Tertib, Kedisiplinan &amp; Konseling (BK)
                        </h1>
                        <p class="text-xs text-slate-500 truncate">
                            {{ schoolInfo?.name }} &bull;
                            <span v-if="activeYear">Tahun Ajaran {{ activeYear.name }} ({{ activeYear.semester }})</span>
                            <span v-else>Belum ada Tahun Ajaran Aktif</span>
                        </p>
                    </div>
                </div>

                <div class="flex items-center gap-2 shrink-0">
                    <button
                        v-if="canManageCounseling && activeTab === 'categories'"
                        type="button"
                        @click="openCreateCategory"
                        class="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-xs sm:text-sm font-semibold transition inline-flex items-center gap-1.5"
                    >
                        <span>+ Aturan Baru</span>
                    </button>
                    <button
                        type="button"
                        @click="openCreateViolation"
                        class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold transition shadow-sm inline-flex items-center gap-1.5"
                    >
                        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
                        </svg>
                        <span>Catat Kasus / Prestasi</span>
                    </button>
                </div>
            </header>

            <!-- Konten Utama -->
            <main class="no-print flex-1 p-4 sm:p-6 space-y-6 max-w-7xl w-full min-w-0 mx-auto">
                <!-- Flash Alert -->
                <div
                    v-if="$page.props.flash?.status"
                    class="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800 flex items-center justify-between"
                >
                    <span>{{ $page.props.flash.status }}</span>
                </div>
                <div
                    v-if="$page.props.errors?.error"
                    class="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-800"
                >
                    {{ $page.props.errors.error }}
                </div>

                <!-- 5 KPI Ringkasan -->
                <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <div class="text-xs font-medium text-slate-500">Total Catatan</div>
                        <div class="mt-2 flex items-baseline justify-between">
                            <span class="text-2xl font-bold text-slate-900">{{ stats?.total_cases ?? 0 }}</span>
                            <span class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">Semua</span>
                        </div>
                    </div>

                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <div class="text-xs font-medium text-slate-500">Dalam Pembinaan</div>
                        <div class="mt-2 flex items-baseline justify-between">
                            <span class="text-2xl font-bold text-amber-600">{{ stats?.active_cases ?? 0 }}</span>
                            <span class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700">Aktif</span>
                        </div>
                    </div>

                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <div class="text-xs font-medium text-slate-500">Kasus Selesai</div>
                        <div class="mt-2 flex items-baseline justify-between">
                            <span class="text-2xl font-bold text-emerald-600">{{ stats?.resolved_cases ?? 0 }}</span>
                            <span class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">Tuntas</span>
                        </div>
                    </div>

                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <div class="text-xs font-medium text-slate-500">Panggilan Orang Tua</div>
                        <div class="mt-2 flex items-baseline justify-between">
                            <span class="text-2xl font-bold text-indigo-600">{{ stats?.parent_calls ?? 0 }}</span>
                            <span class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700">Terkirim</span>
                        </div>
                    </div>

                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm col-span-2 sm:col-span-1">
                        <div class="text-xs font-medium text-slate-500">Siswa Status SP</div>
                        <div class="mt-2 flex items-baseline justify-between">
                            <span class="text-2xl font-bold text-rose-600">{{ stats?.sp_students_count ?? 0 }}</span>
                            <span class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-rose-50 text-rose-700">SP 1–3</span>
                        </div>
                    </div>
                </div>

                <!-- Navigasi Tab -->
                <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
                    <div class="flex flex-wrap gap-2">
                        <button
                            type="button"
                            @click="activeTab = 'log'"
                            :class="[
                                'px-4 py-2 rounded-xl text-sm font-semibold transition border',
                                activeTab === 'log'
                                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                            ]"
                        >
                            Buku Catatan Kasus
                        </button>
                        <button
                            type="button"
                            @click="activeTab = 'radar'"
                            :class="[
                                'px-4 py-2 rounded-xl text-sm font-semibold transition border inline-flex items-center gap-2',
                                activeTab === 'radar'
                                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                            ]"
                        >
                            <span>Radar Disiplin &amp; SP</span>
                            <span
                                v-if="(stats?.sp_students_count ?? 0) > 0"
                                class="px-1.5 py-0.5 text-[11px] rounded-full font-bold"
                                :class="activeTab === 'radar' ? 'bg-white/20 text-white' : 'bg-rose-100 text-rose-700'"
                            >
                                {{ stats.sp_students_count }}
                            </span>
                        </button>
                        <button
                            type="button"
                            @click="activeTab = 'categories'"
                            :class="[
                                'px-4 py-2 rounded-xl text-sm font-semibold transition border',
                                activeTab === 'categories'
                                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                            ]"
                        >
                            Master Aturan Tata Tertib
                        </button>
                    </div>
                </div>

                <!-- TAB 1: BUKU CATATAN KASUS -->
                <section v-if="activeTab === 'log'" class="space-y-4">
                    <!-- Filter Bar -->
                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <form @submit.prevent="applyFilters" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
                            <input
                                v-model="filterForm.search"
                                type="text"
                                placeholder="Cari nama siswa / NISN / catatan..."
                                class="lg:col-span-2 rounded-xl border-slate-300 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                            />

                            <select
                                v-model="filterForm.classroom_id"
                                class="rounded-xl border-slate-300 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                            >
                                <option value="">Semua Kelas</option>
                                <option v-for="cls in classrooms" :key="cls.id" :value="cls.id">{{ cls.name }}</option>
                            </select>

                            <select
                                v-model="filterForm.severity"
                                class="rounded-xl border-slate-300 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                            >
                                <option value="">Semua Kategori</option>
                                <option value="ringan">Ringan</option>
                                <option value="sedang">Sedang</option>
                                <option value="berat">Berat</option>
                                <option value="sangat_berat">Sangat Berat</option>
                                <option value="prestasi">Prestasi</option>
                            </select>

                            <select
                                v-model="filterForm.status"
                                class="rounded-xl border-slate-300 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                            >
                                <option value="">Semua Status</option>
                                <option value="tercatat">Tercatat</option>
                                <option value="dalam_pembinaan">Dalam Pembinaan</option>
                                <option value="panggilan_orang_tua">Panggilan Orang Tua</option>
                                <option value="selesai">Selesai</option>
                            </select>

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

                    <!-- Tabel Log Pelanggaran & Prestasi -->
                    <div class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                        <div class="overflow-x-auto">
                            <table class="min-w-full divide-y divide-slate-200 text-sm">
                                <thead class="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                                    <tr>
                                        <th class="px-4 py-3 text-left">Tanggal</th>
                                        <th class="px-4 py-3 text-left">Siswa &amp; Kelas</th>
                                        <th class="px-4 py-3 text-left">Aturan / Prestasi</th>
                                        <th class="px-4 py-3 text-center">Poin</th>
                                        <th class="px-4 py-3 text-left">Status &amp; Tindak Lanjut</th>
                                        <th v-if="canManageCounseling" class="px-4 py-3 text-right">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody class="divide-y divide-slate-100 bg-white">
                                    <tr
                                        v-for="item in violations?.data || []"
                                        :key="item.id"
                                        class="hover:bg-slate-50/80 transition"
                                    >
                                        <td class="px-4 py-3.5 whitespace-nowrap">
                                            <div class="font-semibold text-slate-900">{{ item.date_formatted }}</div>
                                            <div class="text-xs text-slate-500">{{ item.time }} WIB</div>
                                        </td>
                                        <td class="px-4 py-3.5">
                                            <div class="font-semibold text-slate-900">{{ item.student_name }}</div>
                                            <div class="text-xs text-slate-500">{{ item.classroom_name }} &bull; NISN {{ item.nisn }}</div>
                                        </td>
                                        <td class="px-4 py-3.5 max-w-md">
                                            <div class="flex flex-wrap items-center gap-1.5 mb-1">
                                                <span class="font-mono text-[11px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                                                    {{ item.category_code }}
                                                </span>
                                                <span
                                                    class="text-[11px] font-semibold px-2 py-0.5 rounded-full border"
                                                    :class="severityBadgeClass(item.severity)"
                                                >
                                                    {{ severityLabel(item.severity) }}
                                                </span>
                                            </div>
                                            <div class="font-medium text-slate-900">{{ item.category_name }}</div>
                                            <div v-if="item.notes" class="text-xs text-slate-600 mt-0.5 line-clamp-2">{{ item.notes }}</div>
                                            <div class="text-[11px] text-slate-400 mt-1">Pelapor: {{ item.reporter_name }}</div>
                                        </td>
                                        <td class="px-4 py-3.5 text-center whitespace-nowrap">
                                            <span
                                                class="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold border"
                                                :class="item.category_type === 'prestasi'
                                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                                    : 'bg-rose-50 text-rose-700 border-rose-200'"
                                            >
                                                {{ item.category_type === 'prestasi' ? '+' : '-' }}{{ item.points }} Poin
                                            </span>
                                        </td>
                                        <td class="px-4 py-3.5">
                                            <span
                                                class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border"
                                                :class="statusBadgeClass(item.status)"
                                            >
                                                {{ statusLabel(item.status) }}
                                            </span>
                                            <div v-if="item.sanction && item.sanction !== '-'" class="text-xs text-slate-600 mt-1">
                                                Sanksi: {{ item.sanction }}
                                            </div>
                                            <div v-if="item.parent_notified" class="text-[11px] text-indigo-600 font-medium mt-0.5">
                                                Ortu diberitahu ({{ item.parent_notified_at }})
                                            </div>
                                        </td>
                                        <td v-if="canManageCounseling" class="px-4 py-3.5 text-right whitespace-nowrap">
                                            <div class="inline-flex items-center gap-1.5">
                                                <button
                                                    type="button"
                                                    @click="openEditViolation(item)"
                                                    class="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    v-if="item.status !== 'selesai'"
                                                    type="button"
                                                    @click="resolveViolation(item)"
                                                    class="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 transition"
                                                >
                                                    Selesai
                                                </button>
                                                <button
                                                    v-if="!item.parent_notified && item.category_type !== 'prestasi'"
                                                    type="button"
                                                    @click="notifyParent(item)"
                                                    class="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 transition"
                                                >
                                                    Panggil Ortu
                                                </button>
                                                <button
                                                    type="button"
                                                    @click="deleteViolation(item)"
                                                    class="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 transition"
                                                >
                                                    Hapus
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                    <tr v-if="!violations?.data?.length">
                                        <td :colspan="canManageCounseling ? 6 : 5" class="px-4 py-12 text-center text-slate-500">
                                            Belum ada catatan pelanggaran atau prestasi yang sesuai filter.
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>

                        <!-- Pagination -->
                        <div
                            v-if="violations?.links?.length > 3"
                            class="px-4 py-3 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600"
                        >
                            <span>Menampilkan {{ violations.from || 0 }} - {{ violations.to || 0 }} dari {{ violations.total || 0 }} data</span>
                            <div class="flex flex-wrap gap-1">
                                <template v-for="(link, idx) in violations.links" :key="idx">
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
                </section>

                <!-- TAB 2: RADAR DISIPLIN & SP -->
                <section v-if="activeTab === 'radar'" class="space-y-4">
                    <div class="bg-indigo-50 border border-indigo-200 rounded-2xl p-4 text-xs sm:text-sm text-indigo-900 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                            <span class="font-bold">Ambang Batas Pembinaan BK (Khusus Poin Pelanggaran):</span>
                            <span class="ml-1">0–20 Aman &bull; 21–40 SP 1 &bull; 41–74 SP 2 (Panggilan Ortu) &bull; ≥ 75 SP 3 (Skorsing). Poin Prestasi dicatat terpisah dan tidak memicu SP.</span>
                        </div>
                    </div>

                    <div class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                        <div class="overflow-x-auto">
                            <table class="min-w-full divide-y divide-slate-200 text-sm">
                                <thead class="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                                    <tr>
                                        <th class="px-4 py-3 text-left">Siswa</th>
                                        <th class="px-4 py-3 text-left">Kelas &amp; NISN</th>
                                        <th class="px-4 py-3 text-center">Kasus Pelanggaran</th>
                                        <th class="px-4 py-3 text-center">Poin Pelanggaran</th>
                                        <th class="px-4 py-3 text-center">Poin Prestasi</th>
                                        <th class="px-4 py-3 text-left">Status Pembinaan</th>
                                        <th v-if="canManageCounseling" class="px-4 py-3 text-right">Surat Panggilan</th>
                                    </tr>
                                </thead>
                                <tbody class="divide-y divide-slate-100 bg-white">
                                    <tr v-for="s in radarStudents" :key="s.id" class="hover:bg-slate-50/80 transition">
                                        <td class="px-4 py-3.5 font-semibold text-slate-900">{{ s.name }}</td>
                                        <td class="px-4 py-3.5 text-slate-600">
                                            <div>{{ s.classroom_name }}</div>
                                            <div class="text-xs text-slate-400">NISN: {{ s.nisn || '-' }}</div>
                                        </td>
                                        <td class="px-4 py-3.5 text-center font-semibold text-slate-700">{{ s.total_violations }}</td>
                                        <td class="px-4 py-3.5 text-center">
                                            <span class="inline-flex items-center px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold">
                                                {{ s.total_points }} Poin
                                            </span>
                                        </td>
                                        <td class="px-4 py-3.5 text-center">
                                            <span
                                                v-if="(s.achievement_points ?? 0) > 0"
                                                class="inline-flex items-center px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold"
                                            >
                                                +{{ s.achievement_points }} Poin ({{ s.total_achievements }})
                                            </span>
                                            <span v-else class="text-xs text-slate-400">-</span>
                                        </td>
                                        <td class="px-4 py-3.5">
                                            <span
                                                class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border"
                                                :class="warningBadgeClass(s.warning_level)"
                                            >
                                                {{ s.warning_label }}
                                            </span>
                                        </td>
                                        <td v-if="canManageCounseling" class="px-4 py-3.5 text-right whitespace-nowrap">
                                            <div class="inline-flex items-center gap-1.5">
                                                <button
                                                    type="button"
                                                    @click="openParentLetter(s)"
                                                    class="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                                                >
                                                    Pratinjau
                                                </button>
                                                <a
                                                    :href="route('counseling.violations.letter-pdf', s.id)"
                                                    target="_blank"
                                                    rel="noopener"
                                                    class="px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition"
                                                >
                                                    Unduh PDF
                                                </a>
                                            </div>
                                        </td>
                                    </tr>
                                    <tr v-if="!radarStudents.length">
                                        <td :colspan="canManageCounseling ? 7 : 6" class="px-4 py-12 text-center text-slate-500">
                                            Belum ada data akumulasi poin pelanggaran atau prestasi pada tahun ajaran aktif.
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </section>

                <!-- TAB 3: MASTER ATURAN TATA TERTIB -->
                <section v-if="activeTab === 'categories'" class="space-y-4">
                    <div class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                        <div class="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
                            <div>
                                <h2 class="text-sm font-bold text-slate-900">Katalog Aturan Tata Tertib &amp; Bobot Poin</h2>
                                <p class="text-xs text-slate-500">Digunakan sebagai acuan standar saat mencatat pelanggaran maupun prestasi siswa.</p>
                            </div>
                            <button
                                v-if="canManageCounseling"
                                type="button"
                                @click="openCreateCategory"
                                class="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition"
                            >
                                + Tambah Aturan
                            </button>
                        </div>
                        <div class="overflow-x-auto">
                            <table class="min-w-full divide-y divide-slate-200 text-sm">
                                <thead class="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                                    <tr>
                                        <th class="px-4 py-3 text-left">Kode</th>
                                        <th class="px-4 py-3 text-left">Nama Aturan / Prestasi</th>
                                        <th class="px-4 py-3 text-left">Jenis &amp; Level</th>
                                        <th class="px-4 py-3 text-center">Poin</th>
                                        <th class="px-4 py-3 text-left">Rekomendasi Tindak Lanjut</th>
                                        <th class="px-4 py-3 text-center">Dipakai</th>
                                        <th v-if="canManageCounseling" class="px-4 py-3 text-right">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody class="divide-y divide-slate-100 bg-white">
                                    <tr v-for="cat in categories" :key="cat.id" class="hover:bg-slate-50/80 transition">
                                        <td class="px-4 py-3 font-mono text-xs font-bold text-slate-700">{{ cat.code }}</td>
                                        <td class="px-4 py-3 font-semibold text-slate-900">
                                            {{ cat.name }}
                                            <span v-if="!cat.is_active" class="ml-2 text-[10px] px-2 py-0.5 rounded bg-slate-100 text-slate-500">Nonaktif</span>
                                        </td>
                                        <td class="px-4 py-3">
                                            <span
                                                class="text-xs font-semibold px-2.5 py-0.5 rounded-full border"
                                                :class="severityBadgeClass(cat.severity)"
                                            >
                                                {{ cat.type === 'prestasi' ? 'Prestasi' : severityLabel(cat.severity) }}
                                            </span>
                                        </td>
                                        <td class="px-4 py-3 text-center font-bold" :class="cat.type === 'prestasi' ? 'text-emerald-600' : 'text-rose-600'">
                                            {{ cat.type === 'prestasi' ? '+' : '' }}{{ cat.points }}
                                        </td>
                                        <td class="px-4 py-3 text-xs text-slate-600 max-w-xs">{{ cat.action_recommendation }}</td>
                                        <td class="px-4 py-3 text-center text-xs font-semibold text-slate-600">{{ cat.cases_count }}x</td>
                                        <td v-if="canManageCounseling" class="px-4 py-3 text-right whitespace-nowrap">
                                            <div class="inline-flex items-center gap-1.5">
                                                <button
                                                    type="button"
                                                    @click="openEditCategory(cat)"
                                                    class="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    type="button"
                                                    @click="deleteCategory(cat)"
                                                    class="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 transition"
                                                >
                                                    Hapus
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                    <tr v-if="!categories.length">
                                        <td :colspan="canManageCounseling ? 7 : 6" class="px-4 py-12 text-center text-slate-500">
                                            Belum ada aturan tata tertib terdaftar.
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </section>
            </main>
        </div>

        <!-- MODAL 1: FORM CATATAN PELANGGARAN / PRESTASI -->
        <div v-if="showViolationModal" class="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
            <div class="bg-white border border-slate-200 rounded-2xl shadow-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto">
                <div class="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                    <h3 class="text-base font-bold text-slate-900">
                        {{ isEditingViolation ? 'Edit Catatan Kasus / Prestasi' : 'Catat Pelanggaran atau Prestasi Siswa' }}
                    </h3>
                    <button type="button" @click="showViolationModal = false" class="text-slate-400 hover:text-slate-600 text-xl leading-none">&times;</button>
                </div>

                <form @submit.prevent="submitViolation" class="p-6 space-y-4 text-sm">
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div class="sm:col-span-2">
                            <label class="block text-xs font-semibold text-slate-700 mb-1">Siswa</label>
                            <select v-model="violationForm.student_id" required class="w-full rounded-xl border-slate-300 text-sm">
                                <option value="">-- Pilih Siswa --</option>
                                <option v-for="st in students" :key="st.id" :value="st.id">
                                    {{ st.name }} ({{ st.classroom_name }} - {{ st.nisn }})
                                </option>
                            </select>
                            <p v-if="violationForm.errors.student_id" class="text-xs text-rose-600 mt-1">{{ violationForm.errors.student_id }}</p>
                        </div>

                        <div class="sm:col-span-2">
                            <label class="block text-xs font-semibold text-slate-700 mb-1">Kategori Tata Tertib / Prestasi</label>
                            <select v-model="violationForm.violation_category_id" required class="w-full rounded-xl border-slate-300 text-sm">
                                <option value="">-- Pilih Kategori --</option>
                                <option v-for="cat in categoriesList" :key="cat.id" :value="cat.id">
                                    [{{ cat.code }}] {{ cat.name }} ({{ cat.type === 'prestasi' ? '+' : '-' }}{{ cat.points }} poin)
                                </option>
                            </select>
                            <p v-if="violationForm.errors.violation_category_id" class="text-xs text-rose-600 mt-1">{{ violationForm.errors.violation_category_id }}</p>
                        </div>

                        <div>
                            <label class="block text-xs font-semibold text-slate-700 mb-1">Tanggal Kejadian</label>
                            <input v-model="violationForm.date" type="date" required class="w-full rounded-xl border-slate-300 text-sm" />
                        </div>

                        <div>
                            <label class="block text-xs font-semibold text-slate-700 mb-1">Waktu (Opsional)</label>
                            <input v-model="violationForm.time" type="time" class="w-full rounded-xl border-slate-300 text-sm" />
                        </div>

                        <div>
                            <label class="block text-xs font-semibold text-slate-700 mb-1">Bobot Poin</label>
                            <input v-model="violationForm.points" type="number" min="0" class="w-full rounded-xl border-slate-300 text-sm" />
                        </div>

                        <div v-if="isEditingViolation">
                            <label class="block text-xs font-semibold text-slate-700 mb-1">Status Penanganan</label>
                            <select v-model="violationForm.status" class="w-full rounded-xl border-slate-300 text-sm">
                                <option value="tercatat">Tercatat</option>
                                <option value="dalam_pembinaan">Dalam Pembinaan</option>
                                <option value="panggilan_orang_tua">Panggilan Orang Tua</option>
                                <option value="selesai">Selesai</option>
                            </select>
                        </div>

                        <div class="sm:col-span-2">
                            <label class="block text-xs font-semibold text-slate-700 mb-1">Kronologi / Catatan Kejadian</label>
                            <textarea v-model="violationForm.notes" rows="3" placeholder="Jelaskan kronologi kejadian atau detail prestasi..." class="w-full rounded-xl border-slate-300 text-sm"></textarea>
                        </div>

                        <div class="sm:col-span-2">
                            <label class="block text-xs font-semibold text-slate-700 mb-1">Sanksi / Pembinaan / Penghargaan</label>
                            <input v-model="violationForm.sanction" type="text" placeholder="Contoh: Teguran tertulis & surat pernyataan" class="w-full rounded-xl border-slate-300 text-sm" />
                        </div>

                        <div v-if="isEditingViolation" class="sm:col-span-2">
                            <label class="block text-xs font-semibold text-slate-700 mb-1">Catatan Tindak Lanjut BK</label>
                            <textarea v-model="violationForm.follow_up" rows="2" class="w-full rounded-xl border-slate-300 text-sm"></textarea>
                        </div>
                    </div>

                    <div class="pt-3 border-t border-slate-200 flex justify-end gap-2">
                        <button type="button" @click="showViolationModal = false" class="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium">
                            Batal
                        </button>
                        <button type="submit" :disabled="violationForm.processing" class="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold disabled:opacity-50">
                            {{ violationForm.processing ? 'Menyimpan...' : (isEditingViolation ? 'Simpan Perubahan' : 'Simpan Catatan') }}
                        </button>
                    </div>
                </form>
            </div>
        </div>

        <!-- MODAL 2: FORM MASTER ATURAN TATA TERTIB -->
        <div v-if="showCategoryModal" class="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
            <div class="bg-white border border-slate-200 rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
                <div class="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                    <h3 class="text-base font-bold text-slate-900">
                        {{ isEditingCategory ? 'Edit Aturan Tata Tertib' : 'Tambah Aturan Tata Tertib Baru' }}
                    </h3>
                    <button type="button" @click="showCategoryModal = false" class="text-slate-400 hover:text-slate-600 text-xl leading-none">&times;</button>
                </div>

                <form @submit.prevent="submitCategory" class="p-6 space-y-4 text-sm">
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label class="block text-xs font-semibold text-slate-700 mb-1">Kode Aturan</label>
                            <input v-model="categoryForm.code" type="text" required placeholder="Contoh: R-01" class="w-full rounded-xl border-slate-300 text-sm" />
                            <p v-if="categoryForm.errors.code" class="text-xs text-rose-600 mt-1">{{ categoryForm.errors.code }}</p>
                        </div>

                        <div>
                            <label class="block text-xs font-semibold text-slate-700 mb-1">Jenis</label>
                            <select v-model="categoryForm.type" class="w-full rounded-xl border-slate-300 text-sm">
                                <option value="pelanggaran">Pelanggaran</option>
                                <option value="prestasi">Prestasi</option>
                            </select>
                        </div>

                        <div class="sm:col-span-2">
                            <label class="block text-xs font-semibold text-slate-700 mb-1">Nama Aturan / Kriteria</label>
                            <input v-model="categoryForm.name" type="text" required class="w-full rounded-xl border-slate-300 text-sm" />
                        </div>

                        <div>
                            <label class="block text-xs font-semibold text-slate-700 mb-1">Tingkat Keparahan</label>
                            <select v-model="categoryForm.severity" class="w-full rounded-xl border-slate-300 text-sm">
                                <option value="ringan">Ringan</option>
                                <option value="sedang">Sedang</option>
                                <option value="berat">Berat</option>
                                <option value="sangat_berat">Sangat Berat</option>
                                <option value="prestasi">Prestasi</option>
                            </select>
                        </div>

                        <div>
                            <label class="block text-xs font-semibold text-slate-700 mb-1">Bobot Poin</label>
                            <input v-model="categoryForm.points" type="number" min="0" required class="w-full rounded-xl border-slate-300 text-sm" />
                        </div>

                        <div class="sm:col-span-2">
                            <label class="block text-xs font-semibold text-slate-700 mb-1">Rekomendasi Tindak Lanjut</label>
                            <textarea v-model="categoryForm.action_recommendation" rows="2" class="w-full rounded-xl border-slate-300 text-sm"></textarea>
                        </div>

                        <div class="sm:col-span-2 flex items-center gap-2">
                            <input id="cat-active" v-model="categoryForm.is_active" type="checkbox" class="rounded border-slate-300 text-indigo-600" />
                            <label for="cat-active" class="text-xs font-medium text-slate-700">Aktifkan aturan ini di form pencatatan</label>
                        </div>
                    </div>

                    <div class="pt-3 border-t border-slate-200 flex justify-end gap-2">
                        <button type="button" @click="showCategoryModal = false" class="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium">
                            Batal
                        </button>
                        <button type="submit" :disabled="categoryForm.processing" class="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold disabled:opacity-50">
                            {{ categoryForm.processing ? 'Menyimpan...' : 'Simpan Aturan' }}
                        </button>
                    </div>
                </form>
            </div>
        </div>

        <!-- MODAL 3: PRATINJAU SURAT PANGGILAN ORANG TUA (PRINT & PDF) -->
        <div v-if="showLetterModal && selectedStudentLetter" class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 print:static print:bg-white print:p-0">
            <div class="bg-white text-slate-900 border border-slate-200 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[92vh] overflow-y-auto p-6 sm:p-8 print:shadow-none print:border-0 print:max-h-none">
                <div class="no-print flex items-center justify-between gap-3 border-b border-slate-200 pb-4 mb-6">
                    <div>
                        <h3 class="text-base font-bold text-slate-900">Pratinjau Surat Panggilan Orang Tua / SP</h3>
                        <p class="text-xs text-slate-500">Gunakan Unduh PDF Resmi untuk dokumen A4 berstempel kop sekolah.</p>
                    </div>
                    <div class="flex items-center gap-2">
                        <a
                            :href="route('counseling.violations.letter-pdf', selectedStudentLetter.id)"
                            target="_blank"
                            rel="noopener"
                            class="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition"
                        >
                            Unduh PDF Resmi
                        </a>
                        <button
                            type="button"
                            @click="printBrowserLetter"
                            class="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition"
                        >
                            Cetak
                        </button>
                        <button
                            type="button"
                            @click="showLetterModal = false"
                            class="px-2.5 py-1.5 rounded-lg text-slate-400 hover:text-slate-700 text-lg leading-none"
                        >
                            &times;
                        </button>
                    </div>
                </div>

                <!-- Kop Surat Resmi Dinamis -->
                <div class="text-center border-b-4 border-double border-slate-900 pb-4 mb-5">
                    <div class="text-[11px] font-bold uppercase tracking-widest text-slate-600">
                        Unit Bimbingan &amp; Konseling (BK) / Kesiswaan
                    </div>
                    <h1 class="text-xl font-black uppercase text-slate-900 mt-0.5">{{ schoolInfo.name }}</h1>
                    <p class="text-xs text-slate-600 mt-1">
                        NPSN: {{ schoolInfo.npsn }} &bull; {{ schoolInfo.address }}
                    </p>
                    <p v-if="schoolInfo.phone !== '-' || schoolInfo.email !== '-'" class="text-xs text-slate-500">
                        Telp: {{ schoolInfo.phone }} &bull; Email: {{ schoolInfo.email }}
                    </p>
                </div>

                <div class="flex justify-between text-xs mb-4">
                    <div>
                        <div>Perihal: <strong>Panggilan Orang Tua / Wali &amp; Pembinaan Kedisiplinan</strong></div>
                    </div>
                    <div>{{ todayFormatted }}</div>
                </div>

                <div class="text-sm space-y-3 leading-relaxed">
                    <p>
                        Kepada Yth.<br />
                        <strong>Bapak/Ibu Orang Tua / Wali Murid dari {{ selectedStudentLetter.name }}</strong><br />
                        Di Tempat
                    </p>
                    <p>
                        Dengan hormat, berdasarkan catatan pemantauan kedisiplinan siswa pada Tahun Ajaran
                        <strong>{{ activeYear?.name || '-' }}</strong>, kami informasikan akumulasi poin tata tertib putra/putri Bapak/Ibu:
                    </p>

                    <div class="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs space-y-1.5">
                        <div><strong>Nama Siswa:</strong> {{ selectedStudentLetter.name }}</div>
                        <div><strong>NISN / Kelas:</strong> {{ selectedStudentLetter.nisn || '-' }} &bull; {{ selectedStudentLetter.classroom_name }}</div>
                        <div><strong>Total Akumulasi Poin Pelanggaran:</strong> {{ selectedStudentLetter.total_points }} Poin ({{ selectedStudentLetter.total_violations }} Kasus)</div>
                        <div><strong>Status Pembinaan:</strong> {{ selectedStudentLetter.warning_label }}</div>
                    </div>

                    <p>
                        Mohon kehadiran Bapak/Ibu untuk berkonsultasi bersama Guru BK dan Wali Kelas di Ruang BK
                        <strong>{{ schoolInfo.name }}</strong> pada hari kerja (08.00 – 14.00 WIB).
                    </p>

                    <div class="grid grid-cols-2 gap-6 pt-8 text-xs">
                        <div>
                            <div>Mengetahui,</div>
                            <div>Kepala {{ schoolInfo.name }}</div>
                            <div class="h-14"></div>
                            <div class="font-bold underline">{{ schoolInfo.principal_name }}</div>
                        </div>
                        <div class="text-right">
                            <div>Hormat kami,</div>
                            <div>Koordinator Guru BK</div>
                            <div class="h-14"></div>
                            <div class="font-bold underline">________________________</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
@media print {
    .no-print {
        display: none !important;
    }
}
</style>
