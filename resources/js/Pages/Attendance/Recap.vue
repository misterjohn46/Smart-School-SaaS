<script setup>
import { computed, ref } from 'vue';
import { Head, router, useForm, usePage } from '@inertiajs/vue3';
import Sidebar from '@/Components/Sidebar.vue';

const props = defineProps({
    matrix: Object,
    classrooms: {
        type: Array,
        default: () => [],
    },
    filters: Object,
    canEditTeachers: Boolean,
});

const page = usePage();

const type = ref(props.filters?.type || 'students');
const month = ref(props.filters?.month || '');
const classroomId = ref(props.filters?.classroom_id || '');
const search = ref(props.filters?.search || '');

const showTeacherModal = ref(false);
const teacherForm = useForm({
    teacher_profile_id: '',
    date: '',
    status: 'hadir',
    notes: '',
});

const applyFilters = (overrideType = null) => {
    const targetType = overrideType ?? type.value;
    type.value = targetType;

    router.get(route('attendance.recap.index'), {
        type: targetType,
        month: month.value || undefined,
        classroom_id: targetType === 'students' ? (classroomId.value || undefined) : undefined,
        search: search.value || undefined,
    }, {
        preserveState: false,
        replace: true,
    });
};

const exportParams = computed(() => ({
    type: type.value,
    month: month.value || undefined,
    classroom_id: type.value === 'students' ? (classroomId.value || undefined) : undefined,
    search: search.value || undefined,
}));

const toSameOriginPath = (raw) => {
    if (typeof window === 'undefined') {
        return raw;
    }
    try {
        const u = new URL(raw, window.location.origin);
        return `${u.pathname}${u.search}`;
    } catch {
        return raw;
    }
};

const csvUrl = computed(() => toSameOriginPath(route('attendance.recap.export-csv', exportParams.value)));
const pdfUrl = computed(() => toSameOriginPath(route('attendance.recap.export-pdf', exportParams.value)));

const isDownloadingPdf = ref(false);
const pdfError = ref('');

const downloadPdf = async () => {
    isDownloadingPdf.value = true;
    pdfError.value = '';

    try {
        const response = await fetch(pdfUrl.value, {
            method: 'GET',
            credentials: 'same-origin',
            headers: {
                Accept: 'application/json, application/pdf',
                'X-Requested-With': 'XMLHttpRequest',
            },
        });

        const contentType = (response.headers.get('content-type') || '').toLowerCase();
        if (!response.ok || !contentType.includes('application/pdf')) {
            if (contentType.includes('application/json')) {
                const payload = await response.json().catch(() => ({}));
                throw new Error(payload?.message || `Gagal membuat PDF (HTTP ${response.status}).`);
            }
            throw new Error(
                response.redirected
                    ? 'Sesi habis atau filter tidak valid. Silakan muat ulang halaman dan coba lagi.'
                    : `Server gagal menghasilkan PDF (HTTP ${response.status}).`
            );
        }

        const disposition = response.headers.get('content-disposition') || '';
        const match = disposition.match(/filename\*?=(?:UTF-8'')?["']?([^"';]+)["']?/i);
        const filename = match?.[1] ? decodeURIComponent(match[1]) : `Rekap_Presensi_${month.value || 'bulanan'}.pdf`;

        const blob = await response.blob();
        const objectUrl = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = objectUrl;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
    } catch (err) {
        pdfError.value = err?.message || 'Gagal mengunduh berkas PDF.';
    } finally {
        isDownloadingPdf.value = false;
    }
};

const cellClass = (code, isHoliday) => {
    switch (code) {
        case 'H':
            return 'bg-emerald-100 text-emerald-800 font-bold';
        case 'T':
            return 'bg-amber-100 text-amber-800 font-bold';
        case 'I':
            return 'bg-blue-100 text-blue-800 font-bold';
        case 'S':
            return 'bg-purple-100 text-purple-800 font-bold';
        case 'A':
            return 'bg-rose-100 text-rose-800 font-bold';
        default:
            return isHoliday ? 'bg-slate-100 text-slate-400' : 'bg-white text-slate-300';
    }
};

const openTeacherMarkModal = (row = null, dayMeta = null) => {
    if (!props.canEditTeachers || props.matrix?.type !== 'teachers') return;
    teacherForm.reset();
    teacherForm.clearErrors();
    teacherForm.teacher_profile_id = row?.profile_id || (props.matrix?.rows?.[0]?.profile_id ?? '');
    teacherForm.date = dayMeta?.date || (props.matrix?.days?.[0]?.date ?? '');

    const currentCode = row && dayMeta ? row.days?.[dayMeta.day] : null;
    const codeToStatus = { H: 'hadir', T: 'terlambat', I: 'izin', S: 'sakit', A: 'alpa' };
    teacherForm.status = codeToStatus[currentCode] || 'hadir';
    showTeacherModal.value = true;
};

const submitTeacherMark = () => {
    teacherForm.post(route('attendance.recap.teacher.store'), {
        preserveScroll: true,
        onSuccess: () => {
            showTeacherModal.value = false;
        },
    });
};
</script>

<template>
    <Head title="Rekap & Cetak Presensi Bulanan" />

    <div class="min-h-screen bg-slate-50 font-sans text-slate-800 flex">
        <Sidebar sectionTitle="Operasional Sekolah" />

        <div class="flex-1 lg:pl-64 flex flex-col min-w-0 pt-14 lg:pt-0">
            <header class="h-auto min-h-16 py-3 border-b border-slate-200 bg-white sticky top-14 lg:top-0 z-20 px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 shadow-sm">
                <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center shrink-0">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                        </svg>
                    </div>
                    <div>
                        <h1 class="text-lg font-bold text-slate-900 leading-tight">Rekap &amp; Cetak Presensi Bulanan (Tanggal 1–{{ matrix.days_in_month }})</h1>
                        <p class="text-xs text-slate-500">
                            Matriks kehadiran harian (H/T/I/S/A) berwarna untuk Siswa dan Guru &amp; PTK · Periode {{ matrix.month_label }}
                        </p>
                    </div>
                </div>

                <div class="flex flex-wrap items-center gap-2">
                    <button
                        v-if="canEditTeachers && matrix.type === 'teachers' && matrix.rows.length > 0"
                        type="button"
                        @click="openTeacherMarkModal()"
                        class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-bold transition"
                    >
                        + Input / Koreksi Absen Guru
                    </button>
                    <a
                        :href="csvUrl"
                        class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-bold transition"
                    >
                        Export CSV
                    </a>
                    <button
                        type="button"
                        @click="downloadPdf"
                        :disabled="isDownloadingPdf"
                        class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-bold shadow-sm transition"
                    >
                        {{ isDownloadingPdf ? 'Menyiapkan PDF...' : 'Unduh / Cetak PDF (1 Lembar)' }}
                    </button>
                </div>
            </header>

            <main class="flex-1 p-4 sm:p-6 space-y-6 max-w-7xl w-full mx-auto">
                <div
                    v-if="page.props.flash?.status"
                    class="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-xs font-bold text-emerald-800"
                >
                    {{ page.props.flash.status }}
                </div>
                <div
                    v-if="pdfError || Object.keys(page.props.errors || {}).length"
                    class="rounded-2xl bg-rose-50 border border-rose-200 p-4 text-xs font-bold text-rose-800"
                >
                    {{ pdfError || Object.values(page.props.errors)[0] }}
                </div>

                <!-- KPI Cards -->
                <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                            {{ matrix.type === 'teachers' ? 'Total Guru & PTK' : 'Total Siswa Kelas' }}
                        </span>
                        <div class="text-2xl font-black text-slate-900 mt-1">{{ matrix.summary.total_people }}</div>
                        <span class="text-[11px] text-slate-500">Rata-rata hadir {{ matrix.summary.average_rate }}%</span>
                    </div>

                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <span class="text-[11px] font-bold uppercase tracking-wider text-emerald-600">Hadir (H)</span>
                        <div class="text-2xl font-black text-emerald-700 mt-1">{{ matrix.summary.H }}</div>
                        <span class="text-[11px] text-slate-500">Kehadiran tepat waktu</span>
                    </div>

                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <span class="text-[11px] font-bold uppercase tracking-wider text-amber-600">Terlambat (T)</span>
                        <div class="text-2xl font-black text-amber-700 mt-1">{{ matrix.summary.T }}</div>
                        <span class="text-[11px] text-slate-500">Masuk lewat jam batas</span>
                    </div>

                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <span class="text-[11px] font-bold uppercase tracking-wider text-blue-600">Izin (I) / Sakit (S)</span>
                        <div class="text-2xl font-black text-blue-700 mt-1">
                            {{ matrix.summary.I }} <span class="text-sm text-purple-700">/ {{ matrix.summary.S }}</span>
                        </div>
                        <span class="text-[11px] text-slate-500">Disetujui / E-Leave</span>
                    </div>

                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm col-span-2 sm:col-span-1">
                        <span class="text-[11px] font-bold uppercase tracking-wider text-rose-600">Alpa (A)</span>
                        <div class="text-2xl font-black text-rose-700 mt-1">{{ matrix.summary.A }}</div>
                        <span class="text-[11px] text-slate-500">Tanpa keterangan</span>
                    </div>
                </div>

                <!-- Tabs + Filter Bar -->
                <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-4">
                    <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                        <div class="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200 text-xs">
                            <button
                                type="button"
                                @click="applyFilters('students')"
                                :class="[
                                    'px-4 py-1.5 rounded-lg font-bold transition',
                                    type === 'students' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                                ]"
                            >
                                Rekap Absen Siswa
                            </button>
                            <button
                                type="button"
                                @click="applyFilters('teachers')"
                                :class="[
                                    'px-4 py-1.5 rounded-lg font-bold transition',
                                    type === 'teachers' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                                ]"
                            >
                                Rekap Absen Guru &amp; PTK
                            </button>
                        </div>

                        <div class="flex flex-wrap items-center gap-2 text-[11px]">
                            <span class="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">H = Hadir</span>
                            <span class="px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-bold">T = Terlambat</span>
                            <span class="px-2 py-0.5 rounded bg-blue-100 text-blue-800 font-bold">I = Izin</span>
                            <span class="px-2 py-0.5 rounded bg-purple-100 text-purple-800 font-bold">S = Sakit</span>
                            <span class="px-2 py-0.5 rounded bg-rose-100 text-rose-800 font-bold">A = Alpa</span>
                        </div>
                    </div>

                    <div class="grid grid-cols-1 sm:grid-cols-12 gap-3 text-xs">
                        <div class="sm:col-span-3">
                            <label class="block font-semibold text-slate-600 mb-1">Bulan Laporan</label>
                            <input
                                v-model="month"
                                type="month"
                                @change="applyFilters()"
                                class="w-full rounded-xl border-slate-200 bg-slate-50 text-xs"
                            />
                        </div>

                        <div v-if="type === 'students'" class="sm:col-span-4">
                            <label class="block font-semibold text-slate-600 mb-1">Rombel / Kelas</label>
                            <select
                                v-model="classroomId"
                                @change="applyFilters()"
                                class="w-full rounded-xl border-slate-200 bg-slate-50 text-xs"
                            >
                                <option v-for="cls in classrooms" :key="cls.id" :value="cls.id">{{ cls.name }}</option>
                            </select>
                        </div>

                        <div :class="type === 'students' ? 'sm:col-span-5' : 'sm:col-span-9'">
                            <label class="block font-semibold text-slate-600 mb-1">Cari Nama / {{ type === 'teachers' ? 'NIP' : 'NISN' }}</label>
                            <div class="flex gap-2">
                                <input
                                    v-model="search"
                                    @keyup.enter="applyFilters()"
                                    type="text"
                                    placeholder="Ketik nama atau nomor induk..."
                                    class="flex-1 rounded-xl border-slate-200 bg-slate-50 text-xs"
                                />
                                <button
                                    type="button"
                                    @click="applyFilters()"
                                    class="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold"
                                >
                                    Tampilkan
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Matrix Table 1..31 -->
                <div class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                    <div class="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div>
                            <span class="font-bold text-slate-900">
                                {{ matrix.type === 'teachers' ? 'Matriks Kehadiran Guru & PTK' : 'Matriks Kehadiran Siswa · ' + (matrix.classroom?.name || '-') }}
                            </span>
                            <span v-if="matrix.classroom?.homeroom_teacher" class="text-slate-500 ml-2">
                                (Wali Kelas: {{ matrix.classroom.homeroom_teacher }})
                            </span>
                        </div>
                        <span v-if="canEditTeachers && matrix.type === 'teachers'" class="text-[11px] text-indigo-600 font-semibold">
                            Tip: Klik sel tanggal pada baris guru untuk mencatat/mengubah status kehadiran.
                        </span>
                    </div>

                    <div class="overflow-x-auto">
                        <table class="w-full border-collapse text-xs">
                            <thead class="bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                                <tr>
                                    <th class="py-2.5 px-2.5 text-center border-r border-slate-200 w-10">No</th>
                                    <th class="py-2.5 px-3 text-left border-r border-slate-200 sticky left-0 z-10 bg-slate-50 min-w-[180px]">
                                        Nama &amp; {{ matrix.type === 'teachers' ? 'NIP' : 'NISN' }}
                                    </th>
                                    <th
                                        v-for="d in matrix.days"
                                        :key="d.day"
                                        :class="[
                                            'py-1.5 px-1 text-center border-r border-slate-200 min-w-[28px]',
                                            d.is_holiday ? 'bg-rose-50 text-rose-700' : ''
                                        ]"
                                        :title="d.date + (d.is_holiday ? ' (Libur)' : '')"
                                    >
                                        <div>{{ d.day }}</div>
                                        <div class="text-[9px] font-normal opacity-75">{{ d.dow_label.slice(0, 1) }}</div>
                                    </th>
                                    <th class="py-2.5 px-2 text-center bg-emerald-50 text-emerald-800 border-r border-slate-200 min-w-[34px]">H</th>
                                    <th class="py-2.5 px-2 text-center bg-amber-50 text-amber-800 border-r border-slate-200 min-w-[34px]">T</th>
                                    <th class="py-2.5 px-2 text-center bg-blue-50 text-blue-800 border-r border-slate-200 min-w-[34px]">I</th>
                                    <th class="py-2.5 px-2 text-center bg-purple-50 text-purple-800 border-r border-slate-200 min-w-[34px]">S</th>
                                    <th class="py-2.5 px-2 text-center bg-rose-50 text-rose-800 border-r border-slate-200 min-w-[34px]">A</th>
                                    <th class="py-2.5 px-2.5 text-center bg-slate-100 text-slate-800 min-w-[52px]">%</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-slate-200">
                                <tr v-for="row in matrix.rows" :key="row.profile_id" class="hover:bg-slate-50/70">
                                    <td class="py-2 px-2 text-center text-slate-500 border-r border-slate-200">{{ row.no }}</td>
                                    <td class="py-2 px-3 border-r border-slate-200 sticky left-0 z-10 bg-white">
                                        <div class="font-bold text-slate-900 truncate max-w-[190px]">{{ row.name }}</div>
                                        <div class="text-[10px] font-mono text-slate-400">{{ row.identifier }}</div>
                                    </td>
                                    <td
                                        v-for="d in matrix.days"
                                        :key="d.day"
                                        @click="openTeacherMarkModal(row, d)"
                                        :class="[
                                            'py-2 px-1 text-center border-r border-slate-200 text-[11px] select-none',
                                            cellClass(row.days[d.day], d.is_holiday),
                                            canEditTeachers && matrix.type === 'teachers' ? 'cursor-pointer hover:ring-2 hover:ring-inset hover:ring-indigo-400' : ''
                                        ]"
                                    >
                                        {{ row.days[d.day] || '-' }}
                                    </td>
                                    <td class="py-2 px-2 text-center font-bold bg-emerald-50/70 text-emerald-800 border-r border-slate-200">{{ row.counts.H }}</td>
                                    <td class="py-2 px-2 text-center font-bold bg-amber-50/70 text-amber-800 border-r border-slate-200">{{ row.counts.T }}</td>
                                    <td class="py-2 px-2 text-center font-bold bg-blue-50/70 text-blue-800 border-r border-slate-200">{{ row.counts.I }}</td>
                                    <td class="py-2 px-2 text-center font-bold bg-purple-50/70 text-purple-800 border-r border-slate-200">{{ row.counts.S }}</td>
                                    <td class="py-2 px-2 text-center font-bold bg-rose-50/70 text-rose-800 border-r border-slate-200">{{ row.counts.A }}</td>
                                    <td class="py-2 px-2.5 text-center font-black bg-slate-50 text-slate-900">{{ row.counts.rate }}%</td>
                                </tr>
                                <tr v-if="matrix.rows.length === 0">
                                    <td :colspan="8 + matrix.days_in_month" class="py-10 text-center text-slate-400">
                                        Belum ada data {{ matrix.type === 'teachers' ? 'guru/PTK' : 'siswa pada kelas ini' }}.
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>
        </div>

        <!-- Modal Input / Koreksi Presensi Guru -->
        <div v-if="showTeacherModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
            <div class="bg-white rounded-2xl max-w-md w-full p-6 border border-slate-200 shadow-xl space-y-4">
                <div class="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h3 class="text-sm font-bold text-slate-900">Catat / Koreksi Presensi Guru</h3>
                    <button type="button" @click="showTeacherModal = false" class="text-slate-400 hover:text-slate-600 font-bold">✕</button>
                </div>

                <form @submit.prevent="submitTeacherMark" class="space-y-3 text-xs">
                    <div>
                        <label class="block font-semibold text-slate-700 mb-1">Guru / PTK</label>
                        <select v-model="teacherForm.teacher_profile_id" required class="w-full rounded-xl border-slate-200 bg-slate-50 text-xs">
                            <option v-for="r in matrix.rows" :key="r.profile_id" :value="r.profile_id">{{ r.name }} ({{ r.identifier }})</option>
                        </select>
                    </div>
                    <div class="grid grid-cols-2 gap-3">
                        <div>
                            <label class="block font-semibold text-slate-700 mb-1">Tanggal</label>
                            <input v-model="teacherForm.date" type="date" required class="w-full rounded-xl border-slate-200 bg-slate-50 text-xs" />
                        </div>
                        <div>
                            <label class="block font-semibold text-slate-700 mb-1">Status</label>
                            <select v-model="teacherForm.status" required class="w-full rounded-xl border-slate-200 bg-slate-50 text-xs">
                                <option value="hadir">H - Hadir</option>
                                <option value="terlambat">T - Terlambat</option>
                                <option value="izin">I - Izin</option>
                                <option value="sakit">S - Sakit</option>
                                <option value="alpa">A - Alpa</option>
                            </select>
                        </div>
                    </div>
                    <div>
                        <label class="block font-semibold text-slate-700 mb-1">Catatan (Opsional)</label>
                        <input v-model="teacherForm.notes" type="text" placeholder="Keterangan tambahan" class="w-full rounded-xl border-slate-200 bg-slate-50 text-xs" />
                    </div>
                    <div class="pt-2 flex justify-end gap-2">
                        <button type="button" @click="showTeacherModal = false" class="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-semibold">Batal</button>
                        <button type="submit" :disabled="teacherForm.processing" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold">
                            {{ teacherForm.processing ? 'Menyimpan...' : 'Simpan Presensi' }}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    </div>
</template>
