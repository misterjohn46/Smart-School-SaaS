<script setup>
import { ref } from 'vue';
import { Head, Link, router, useForm } from '@inertiajs/vue3';
import Sidebar from '@/Components/Sidebar.vue';

const props = defineProps({
    sessions: Array,
    assessments: Array,
    students: Array,
    classrooms: Array,
    filters: Object,
    stats: Object,
    flashStatus: String,
});

const activeTab = ref('sessions'); // sessions | assessments
const showSessionModal = ref(false);
const showAssessmentModal = ref(false);
const editingSession = ref(null);
const editingAssessment = ref(null);
const pdfLoading = ref('');
const pdfError = ref('');

const filterState = ref({
    session_type: props.filters?.session_type || '',
    status: props.filters?.status || '',
    search: props.filters?.search || '',
});

const sessionForm = useForm({
    student_profile_id: '',
    session_type: 'individu',
    session_date: new Date().toISOString().slice(0, 10),
    start_time: '09:00',
    location: 'Ruang BK',
    participants_summary: '',
    topic: '',
    summary: '',
    recommendations: '',
    follow_up_date: '',
    is_confidential: true,
    status: 'scheduled',
});

const assessmentForm = useForm({
    student_profile_id: '',
    assessment_date: new Date().toISOString().slice(0, 10),
    assessment_tool: 'RIASEC / Holland',
    dominant_code: '',
    scores: { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 },
    interests: '',
    talents: '',
    career_recommendations: '',
    notes: '',
});

const riasecLabels = {
    R: 'Realistic',
    I: 'Investigative',
    A: 'Artistic',
    S: 'Social',
    E: 'Enterprising',
    C: 'Conventional',
};

const applyFilters = () => {
    router.get(route('counseling.sessions.index'), filterState.value, {
        preserveState: true,
        preserveScroll: true,
        replace: true,
    });
};

const toSameOriginPath = (raw) => {
    if (typeof window === 'undefined') return raw;
    try {
        const u = new URL(raw, window.location.origin);
        return `${u.pathname}${u.search}`;
    } catch {
        return raw;
    }
};

const downloadPdf = async (routeName, id, fallbackName) => {
    if (pdfLoading.value) return;
    pdfLoading.value = `${routeName}-${id}`;
    pdfError.value = '';
    try {
        const url = toSameOriginPath(route(routeName, id));
        const res = await fetch(url, {
            method: 'GET',
            credentials: 'same-origin',
            headers: {
                Accept: 'application/json, application/pdf',
                'X-Requested-With': 'XMLHttpRequest',
            },
        });
        const ct = res.headers.get('content-type') || '';
        if (!res.ok || !ct.includes('pdf')) {
            const errJson = await res.json().catch(() => ({}));
            throw new Error(errJson?.message || 'Gagal mengunduh berkas PDF.');
        }
        const blob = await res.blob();
        const disp = res.headers.get('content-disposition') || '';
        const match = disp.match(/filename="?([^"]+)"?/i);
        const filename = match?.[1] || fallbackName;
        const objectUrl = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = objectUrl;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    } catch (err) {
        pdfError.value = err?.message || 'Terjadi kesalahan saat mengunduh PDF.';
    } finally {
        pdfLoading.value = '';
    }
};

const openCreateSession = () => {
    editingSession.value = null;
    sessionForm.reset();
    sessionForm.clearErrors();
    sessionForm.session_type = 'individu';
    sessionForm.session_date = new Date().toISOString().slice(0, 10);
    sessionForm.start_time = '09:00';
    sessionForm.location = 'Ruang BK';
    sessionForm.is_confidential = true;
    sessionForm.status = 'scheduled';
    showSessionModal.value = true;
};

const openEditSession = (row) => {
    editingSession.value = row;
    sessionForm.clearErrors();
    sessionForm.student_profile_id = row.student_profile_id || '';
    sessionForm.session_type = row.session_type;
    sessionForm.session_date = row.session_date;
    sessionForm.start_time = row.start_time || '';
    sessionForm.location = row.location || '';
    sessionForm.participants_summary = row.participants_summary || '';
    sessionForm.topic = row.topic;
    sessionForm.summary = row.summary;
    sessionForm.recommendations = row.recommendations || '';
    sessionForm.follow_up_date = row.follow_up_date || '';
    sessionForm.is_confidential = Boolean(row.is_confidential);
    sessionForm.status = row.status;
    showSessionModal.value = true;
};

const submitSession = () => {
    if (editingSession.value) {
        sessionForm.put(route('counseling.sessions.update', editingSession.value.hashid), {
            preserveScroll: true,
            onSuccess: () => {
                showSessionModal.value = false;
                sessionForm.reset();
            },
        });
    } else {
        sessionForm.post(route('counseling.sessions.store'), {
            preserveScroll: true,
            onSuccess: () => {
                showSessionModal.value = false;
                sessionForm.reset();
            },
        });
    }
};

const deleteSession = (row) => {
    if (!confirm(`Hapus catatan konseling "${row.topic}"?`)) return;
    router.delete(route('counseling.sessions.destroy', row.hashid), { preserveScroll: true });
};

const openCreateAssessment = () => {
    editingAssessment.value = null;
    assessmentForm.reset();
    assessmentForm.clearErrors();
    assessmentForm.assessment_date = new Date().toISOString().slice(0, 10);
    assessmentForm.assessment_tool = 'RIASEC / Holland';
    assessmentForm.scores = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
    showAssessmentModal.value = true;
};

const openEditAssessment = (row) => {
    editingAssessment.value = row;
    assessmentForm.clearErrors();
    assessmentForm.student_profile_id = row.student_profile_id;
    assessmentForm.assessment_date = row.assessment_date;
    assessmentForm.assessment_tool = row.assessment_tool;
    assessmentForm.dominant_code = row.dominant_code || '';
    assessmentForm.scores = {
        R: Number(row.scores?.R || 0),
        I: Number(row.scores?.I || 0),
        A: Number(row.scores?.A || 0),
        S: Number(row.scores?.S || 0),
        E: Number(row.scores?.E || 0),
        C: Number(row.scores?.C || 0),
    };
    assessmentForm.interests = row.interests || '';
    assessmentForm.talents = row.talents || '';
    assessmentForm.career_recommendations = row.career_recommendations || '';
    assessmentForm.notes = row.notes || '';
    showAssessmentModal.value = true;
};

const submitAssessment = () => {
    if (editingAssessment.value) {
        assessmentForm.put(route('counseling.assessments.update', editingAssessment.value.hashid), {
            preserveScroll: true,
            onSuccess: () => {
                showAssessmentModal.value = false;
                assessmentForm.reset();
            },
        });
    } else {
        assessmentForm.post(route('counseling.assessments.store'), {
            preserveScroll: true,
            onSuccess: () => {
                showAssessmentModal.value = false;
                assessmentForm.reset();
            },
        });
    }
};

const deleteAssessment = (row) => {
    if (!confirm(`Hapus hasil asesmen minat bakat milik ${row.student_name}?`)) return;
    router.delete(route('counseling.assessments.destroy', row.hashid), { preserveScroll: true });
};

const typeBadge = (t) => {
    switch (t) {
        case 'karir':
            return 'bg-indigo-50 text-indigo-700 border-indigo-200';
        case 'kelompok':
            return 'bg-sky-50 text-sky-700 border-sky-200';
        case 'akademik':
            return 'bg-emerald-50 text-emerald-700 border-emerald-200';
        case 'sosial':
            return 'bg-amber-50 text-amber-800 border-amber-200';
        default:
            return 'bg-slate-100 text-slate-700 border-slate-200';
    }
};

const statusBadge = (s) => {
    switch (s) {
        case 'completed':
            return 'bg-emerald-50 text-emerald-700 border-emerald-200';
        case 'follow_up':
            return 'bg-amber-50 text-amber-800 border-amber-200';
        case 'cancelled':
            return 'bg-rose-50 text-rose-700 border-rose-200';
        default:
            return 'bg-sky-50 text-sky-700 border-sky-200';
    }
};
</script>

<template>
    <Head title="Sesi Konseling & Asesmen Minat Bakat (BK)" />

    <div class="min-h-screen bg-slate-50 font-sans text-slate-800 flex">
        <Sidebar sectionTitle="Operasional Sekolah" />

        <div class="flex-1 lg:pl-64 flex flex-col min-w-0 pt-14 lg:pt-0">
            <header class="h-auto min-h-16 py-3 border-b border-slate-200 bg-white sticky top-14 lg:top-0 z-20 px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 shadow-sm">
                <div class="flex items-center gap-3 min-w-0">
                    <div class="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-700 flex items-center justify-center shrink-0">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                    </div>
                    <div class="min-w-0">
                        <h1 class="text-base sm:text-lg font-bold text-slate-900 truncate">
                            Layanan Bimbingan Konseling &amp; Minat Bakat
                        </h1>
                        <p class="text-xs text-slate-500 truncate">
                            Sesi konseling individu, kelompok, karir, dan profil minat bakat (RIASEC) siswa
                        </p>
                    </div>
                </div>

                <div class="flex flex-wrap items-center gap-2">
                    <Link
                        :href="route('counseling.violations.index')"
                        class="px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold"
                    >
                        Pelanggaran &amp; SP
                    </Link>
                    <button
                        type="button"
                        @click="openCreateAssessment"
                        class="px-3 py-2 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold"
                    >
                        + Asesmen Minat Bakat
                    </button>
                    <button
                        type="button"
                        @click="openCreateSession"
                        class="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold"
                    >
                        + Catat Sesi Konseling
                    </button>
                </div>
            </header>

            <main class="flex-1 p-4 sm:p-6 space-y-6 max-w-7xl w-full mx-auto">
                <div v-if="flashStatus" class="rounded-2xl border border-emerald-200 bg-emerald-50 text-emerald-800 px-4 py-3 text-xs font-bold">
                    {{ flashStatus }}
                </div>
                <div v-if="pdfError" class="rounded-2xl border border-rose-200 bg-rose-50 text-rose-800 px-4 py-3 text-xs font-bold">
                    {{ pdfError }}
                </div>

                <!-- 5 KPI Cards -->
                <div class="grid grid-cols-2 lg:grid-cols-5 gap-4">
                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Sesi BK</span>
                        <div class="text-2xl font-black text-slate-900 mt-1">{{ stats.total_sessions }}</div>
                    </div>
                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <span class="text-[11px] font-bold uppercase tracking-wider text-emerald-600">Selesai</span>
                        <div class="text-2xl font-black text-emerald-700 mt-1">{{ stats.completed_sessions }}</div>
                    </div>
                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <span class="text-[11px] font-bold uppercase tracking-wider text-amber-600">Perlu Tindak Lanjut</span>
                        <div class="text-2xl font-black text-amber-700 mt-1">{{ stats.follow_up_sessions }}</div>
                    </div>
                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <span class="text-[11px] font-bold uppercase tracking-wider text-indigo-600">Konseling Karir</span>
                        <div class="text-2xl font-black text-indigo-700 mt-1">{{ stats.career_sessions }}</div>
                    </div>
                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm col-span-2 lg:col-span-1">
                        <span class="text-[11px] font-bold uppercase tracking-wider text-sky-600">Asesmen Bakat</span>
                        <div class="text-2xl font-black text-sky-700 mt-1">{{ stats.total_assessments }}</div>
                    </div>
                </div>

                <!-- Tabs & Filters -->
                <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
                    <div class="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-bold">
                        <button
                            type="button"
                            @click="activeTab = 'sessions'"
                            :class="['px-3.5 py-1.5 rounded-lg transition', activeTab === 'sessions' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600']"
                        >
                            Sesi Konseling ({{ sessions.length }})
                        </button>
                        <button
                            type="button"
                            @click="activeTab = 'assessments'"
                            :class="['px-3.5 py-1.5 rounded-lg transition', activeTab === 'assessments' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600']"
                        >
                            Asesmen Minat &amp; Bakat ({{ assessments.length }})
                        </button>
                    </div>

                    <form @submit.prevent="applyFilters" class="flex flex-wrap items-center gap-2 text-xs">
                        <select v-if="activeTab === 'sessions'" v-model="filterState.session_type" @change="applyFilters" class="rounded-xl border-slate-200 bg-slate-50 text-xs">
                            <option value="">Semua Jenis</option>
                            <option value="individu">Individu</option>
                            <option value="kelompok">Kelompok</option>
                            <option value="karir">Karir</option>
                            <option value="akademik">Akademik</option>
                            <option value="sosial">Sosial</option>
                        </select>
                        <select v-if="activeTab === 'sessions'" v-model="filterState.status" @change="applyFilters" class="rounded-xl border-slate-200 bg-slate-50 text-xs">
                            <option value="">Semua Status</option>
                            <option value="scheduled">Terjadwal</option>
                            <option value="completed">Selesai</option>
                            <option value="follow_up">Tindak Lanjut</option>
                            <option value="cancelled">Dibatalkan</option>
                        </select>
                        <input v-model="filterState.search" type="text" placeholder="Cari siswa / topik..." class="rounded-xl border-slate-200 bg-slate-50 text-xs w-48" />
                        <button type="submit" class="px-3 py-2 rounded-xl bg-slate-900 text-white font-bold">Cari</button>
                    </form>
                </div>

                <!-- Tab 1: Sessions Table -->
                <div v-if="activeTab === 'sessions'" class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                    <div class="overflow-x-auto">
                        <table class="w-full text-left border-collapse">
                            <thead class="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                                <tr>
                                    <th class="py-3 px-4">Tanggal &amp; Nomor</th>
                                    <th class="py-3 px-4">Jenis</th>
                                    <th class="py-3 px-4">Siswa / Peserta</th>
                                    <th class="py-3 px-4">Topik &amp; Ringkasan</th>
                                    <th class="py-3 px-4 text-center">Status</th>
                                    <th class="py-3 px-4 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-slate-100 text-xs">
                                <tr v-for="row in sessions" :key="row.id" class="hover:bg-slate-50/70">
                                    <td class="py-3 px-4 whitespace-nowrap">
                                        <div class="font-bold text-slate-900">{{ row.session_date }}</div>
                                        <div class="font-mono text-[11px] text-slate-500">{{ row.session_number }}</div>
                                    </td>
                                    <td class="py-3 px-4">
                                        <span :class="['inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border', typeBadge(row.session_type)]">
                                            {{ row.session_type }}
                                        </span>
                                    </td>
                                    <td class="py-3 px-4">
                                        <div class="font-bold text-slate-900">{{ row.student_name || row.participants_summary || 'Kelompok' }}</div>
                                        <div v-if="row.classroom_name" class="text-[11px] text-slate-500">{{ row.student_nisn }} &bull; {{ row.classroom_name }}</div>
                                    </td>
                                    <td class="py-3 px-4 max-w-xs">
                                        <div class="font-semibold text-slate-800">{{ row.topic }}</div>
                                        <div class="text-[11px] text-slate-500 truncate">{{ row.summary }}</div>
                                    </td>
                                    <td class="py-3 px-4 text-center">
                                        <span :class="['inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border', statusBadge(row.status)]">
                                            {{ row.status.replace('_', ' ') }}
                                        </span>
                                    </td>
                                    <td class="py-3 px-4 text-right whitespace-nowrap">
                                        <div class="inline-flex gap-1.5">
                                            <button type="button" @click="downloadPdf('counseling.sessions.pdf', row.hashid, 'Catatan_BK.pdf')" class="px-2 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold">PDF</button>
                                            <button type="button" @click="openEditSession(row)" class="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold">Edit</button>
                                            <button type="button" @click="deleteSession(row)" class="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold">Hapus</button>
                                        </div>
                                    </td>
                                </tr>
                                <tr v-if="!sessions.length">
                                    <td colspan="6" class="py-10 text-center text-slate-400">Belum ada catatan sesi konseling.</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>

                <!-- Tab 2: Assessments Table -->
                <div v-else class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                    <div class="overflow-x-auto">
                        <table class="w-full text-left border-collapse">
                            <thead class="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                                <tr>
                                    <th class="py-3 px-4">Tanggal</th>
                                    <th class="py-3 px-4">Siswa &amp; Kelas</th>
                                    <th class="py-3 px-4">Instrumen</th>
                                    <th class="py-3 px-4 text-center">Kode Dominan</th>
                                    <th class="py-3 px-4">Rekomendasi Karir</th>
                                    <th class="py-3 px-4 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-slate-100 text-xs">
                                <tr v-for="row in assessments" :key="row.id" class="hover:bg-slate-50/70">
                                    <td class="py-3 px-4 whitespace-nowrap font-semibold text-slate-700">{{ row.assessment_date }}</td>
                                    <td class="py-3 px-4">
                                        <div class="font-bold text-slate-900">{{ row.student_name }}</div>
                                        <div class="text-[11px] text-slate-500">{{ row.student_nisn }} &bull; {{ row.classroom_name }}</div>
                                    </td>
                                    <td class="py-3 px-4 text-slate-700">{{ row.assessment_tool }}</td>
                                    <td class="py-3 px-4 text-center">
                                        <span class="inline-flex px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 font-mono font-bold text-[11px]">
                                            {{ row.dominant_code || '-' }}
                                        </span>
                                    </td>
                                    <td class="py-3 px-4 max-w-xs truncate text-slate-600">{{ row.career_recommendations || '-' }}</td>
                                    <td class="py-3 px-4 text-right whitespace-nowrap">
                                        <div class="inline-flex gap-1.5">
                                            <button type="button" @click="downloadPdf('counseling.assessments.pdf', row.hashid, 'Asesmen_Minat_Bakat.pdf')" class="px-2 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold">PDF</button>
                                            <button type="button" @click="openEditAssessment(row)" class="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold">Edit</button>
                                            <button type="button" @click="deleteAssessment(row)" class="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold">Hapus</button>
                                        </div>
                                    </td>
                                </tr>
                                <tr v-if="!assessments.length">
                                    <td colspan="6" class="py-10 text-center text-slate-400">Belum ada data asesmen minat &amp; bakat siswa.</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>
        </div>

        <!-- Modal Sesi Konseling -->
        <div v-if="showSessionModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm" @click.self="showSessionModal = false">
            <div class="bg-white border border-slate-200 rounded-2xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-5 space-y-4">
                <div class="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h3 class="text-sm font-bold text-slate-900">{{ editingSession ? 'Edit Sesi Konseling' : 'Catat Sesi Konseling Baru' }}</h3>
                    <button type="button" @click="showSessionModal = false" class="text-slate-400 hover:text-slate-600 text-lg">&times;</button>
                </div>
                <form @submit.prevent="submitSession" class="space-y-3 text-xs">
                    <div class="grid grid-cols-2 gap-3">
                        <div>
                            <label class="block font-semibold text-slate-700 mb-1">Jenis Layanan</label>
                            <select v-model="sessionForm.session_type" class="w-full rounded-xl border-slate-200 text-xs">
                                <option value="individu">Individu</option>
                                <option value="kelompok">Kelompok</option>
                                <option value="karir">Karir</option>
                                <option value="akademik">Akademik</option>
                                <option value="sosial">Sosial</option>
                            </select>
                        </div>
                        <div>
                            <label class="block font-semibold text-slate-700 mb-1">Status</label>
                            <select v-model="sessionForm.status" class="w-full rounded-xl border-slate-200 text-xs">
                                <option value="scheduled">Terjadwal</option>
                                <option value="completed">Selesai</option>
                                <option value="follow_up">Perlu Tindak Lanjut</option>
                                <option value="cancelled">Dibatalkan</option>
                            </select>
                        </div>
                    </div>
                    <div class="grid grid-cols-2 gap-3">
                        <div>
                            <label class="block font-semibold text-slate-700 mb-1">Tanggal</label>
                            <input v-model="sessionForm.session_date" type="date" required class="w-full rounded-xl border-slate-200 text-xs" />
                        </div>
                        <div>
                            <label class="block font-semibold text-slate-700 mb-1">Jam Mulai</label>
                            <input v-model="sessionForm.start_time" type="text" placeholder="09:00" class="w-full rounded-xl border-slate-200 text-xs" />
                        </div>
                    </div>
                    <div>
                        <label class="block font-semibold text-slate-700 mb-1">Siswa (Kosongkan jika kelompok)</label>
                        <select v-model="sessionForm.student_profile_id" class="w-full rounded-xl border-slate-200 text-xs">
                            <option value="">-- Kelompok / Umum --</option>
                            <option v-for="s in students" :key="s.id" :value="s.id">{{ s.name }} ({{ s.classroom_name }})</option>
                        </select>
                    </div>
                    <div>
                        <label class="block font-semibold text-slate-700 mb-1">Ringkasan Peserta Kelompok (Opsional)</label>
                        <input v-model="sessionForm.participants_summary" type="text" placeholder="Misal: Kelas XII RPL 1 (12 siswa)" class="w-full rounded-xl border-slate-200 text-xs" />
                    </div>
                    <div>
                        <label class="block font-semibold text-slate-700 mb-1">Topik Konseling</label>
                        <input v-model="sessionForm.topic" type="text" required placeholder="Misal: Perencanaan karir pasca lulus" class="w-full rounded-xl border-slate-200 text-xs" />
                    </div>
                    <div>
                        <label class="block font-semibold text-slate-700 mb-1">Ringkasan / Hasil Konseling</label>
                        <textarea v-model="sessionForm.summary" rows="3" required class="w-full rounded-xl border-slate-200 text-xs"></textarea>
                    </div>
                    <div>
                        <label class="block font-semibold text-slate-700 mb-1">Rekomendasi &amp; Tindak Lanjut</label>
                        <textarea v-model="sessionForm.recommendations" rows="2" class="w-full rounded-xl border-slate-200 text-xs"></textarea>
                    </div>
                    <div class="grid grid-cols-2 gap-3 items-center">
                        <div>
                            <label class="block font-semibold text-slate-700 mb-1">Jadwal Tindak Lanjut</label>
                            <input v-model="sessionForm.follow_up_date" type="date" class="w-full rounded-xl border-slate-200 text-xs" />
                        </div>
                        <label class="inline-flex items-center gap-2 font-semibold text-slate-700 mt-5">
                            <input v-model="sessionForm.is_confidential" type="checkbox" class="rounded border-slate-300 text-indigo-600" />
                            Bersifat Rahasia
                        </label>
                    </div>
                    <div class="flex justify-end gap-2 pt-2 border-t border-slate-100">
                        <button type="button" @click="showSessionModal = false" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold">Batal</button>
                        <button type="submit" :disabled="sessionForm.processing" class="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold">Simpan</button>
                    </div>
                </form>
            </div>
        </div>

        <!-- Modal Asesmen Minat & Bakat -->
        <div v-if="showAssessmentModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm" @click.self="showAssessmentModal = false">
            <div class="bg-white border border-slate-200 rounded-2xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-5 space-y-4">
                <div class="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h3 class="text-sm font-bold text-slate-900">{{ editingAssessment ? 'Edit Asesmen Minat & Bakat' : 'Input Asesmen Minat & Bakat' }}</h3>
                    <button type="button" @click="showAssessmentModal = false" class="text-slate-400 hover:text-slate-600 text-lg">&times;</button>
                </div>
                <form @submit.prevent="submitAssessment" class="space-y-3 text-xs">
                    <div>
                        <label class="block font-semibold text-slate-700 mb-1">Siswa</label>
                        <select v-model="assessmentForm.student_profile_id" required class="w-full rounded-xl border-slate-200 text-xs">
                            <option value="">-- Pilih Siswa --</option>
                            <option v-for="s in students" :key="s.id" :value="s.id">{{ s.name }} ({{ s.classroom_name }})</option>
                        </select>
                    </div>
                    <div class="grid grid-cols-2 gap-3">
                        <div>
                            <label class="block font-semibold text-slate-700 mb-1">Tanggal Asesmen</label>
                            <input v-model="assessmentForm.assessment_date" type="date" required class="w-full rounded-xl border-slate-200 text-xs" />
                        </div>
                        <div>
                            <label class="block font-semibold text-slate-700 mb-1">Instrumen Tes</label>
                            <input v-model="assessmentForm.assessment_tool" type="text" required class="w-full rounded-xl border-slate-200 text-xs" />
                        </div>
                    </div>
                    <div>
                        <label class="block font-semibold text-slate-700 mb-1.5">Skor Dimensi RIASEC (0–100) — Kode Dominan Otomatis</label>
                        <div class="grid grid-cols-3 gap-2">
                            <div v-for="(label, code) in riasecLabels" :key="code" class="bg-slate-50 border border-slate-200 rounded-xl p-2">
                                <label class="block text-[10px] font-bold text-slate-500">{{ code }} · {{ label }}</label>
                                <input v-model.number="assessmentForm.scores[code]" type="number" min="0" max="100" class="w-full mt-1 rounded-lg border-slate-200 text-xs font-bold" />
                            </div>
                        </div>
                    </div>
                    <div>
                        <label class="block font-semibold text-slate-700 mb-1">Minat Utama</label>
                        <input v-model="assessmentForm.interests" type="text" placeholder="Misal: Teknologi, Desain, Public Speaking" class="w-full rounded-xl border-slate-200 text-xs" />
                    </div>
                    <div>
                        <label class="block font-semibold text-slate-700 mb-1">Bakat Menonjol</label>
                        <input v-model="assessmentForm.talents" type="text" placeholder="Misal: Logika pemrograman, komunikasi" class="w-full rounded-xl border-slate-200 text-xs" />
                    </div>
                    <div>
                        <label class="block font-semibold text-slate-700 mb-1">Rekomendasi Jurusan / Karir</label>
                        <textarea v-model="assessmentForm.career_recommendations" rows="2" class="w-full rounded-xl border-slate-200 text-xs"></textarea>
                    </div>
                    <div>
                        <label class="block font-semibold text-slate-700 mb-1">Catatan Guru BK</label>
                        <textarea v-model="assessmentForm.notes" rows="2" class="w-full rounded-xl border-slate-200 text-xs"></textarea>
                    </div>
                    <div class="flex justify-end gap-2 pt-2 border-t border-slate-100">
                        <button type="button" @click="showAssessmentModal = false" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold">Batal</button>
                        <button type="submit" :disabled="assessmentForm.processing" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold">Simpan Asesmen</button>
                    </div>
                </form>
            </div>
        </div>
    </div>
</template>
