<script setup>
import { ref, computed } from 'vue';
import { Head, useForm, usePage, router } from '@inertiajs/vue3';
import Sidebar from '@/Components/Sidebar.vue';

const page = usePage();
const canManage = computed(() => Boolean(page.props.auth?.user?.isAdmin));

const props = defineProps({
    duties: { type: Array, default: () => [] },
    substitutes: { type: Array, default: () => [] },
    teachers: { type: Array, default: () => [] },
    classrooms: { type: Array, default: () => [] },
    subjects: { type: Array, default: () => [] },
    lessonSchedules: { type: Array, default: () => [] },
    stats: Object,
    todayKey: String,
    flashStatus: String,
});

const activeTab = ref('duty'); // duty | substitutes

const days = [
    { key: 'senin', label: 'Senin' },
    { key: 'selasa', label: 'Selasa' },
    { key: 'rabu', label: 'Rabu' },
    { key: 'kamis', label: 'Kamis' },
    { key: 'jumat', label: 'Jumat' },
    { key: 'sabtu', label: 'Sabtu' },
];

const dutiesByDay = computed(() =>
    days.map((d) => ({
        ...d,
        items: props.duties.filter((item) => item.day_of_week === d.key),
    }))
);

const statusBadge = (status) => {
    const map = {
        assigned: { label: 'Menunggu Konfirmasi', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
        confirmed: { label: 'Dikonfirmasi', cls: 'bg-sky-50 text-sky-700 border-sky-200' },
        completed: { label: 'Selesai', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
        cancelled: { label: 'Dibatalkan', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
    };
    return map[status] || map.assigned;
};

// Modal Jadwal Piket
const showDutyModal = ref(false);
const dutyForm = useForm({
    teacher_user_id: '',
    day_of_week: props.todayKey || 'senin',
    shift_label: 'Pagi',
    location: 'Gerbang Utama & Ruang Piket',
    notes: '',
});

const submitDuty = () => {
    dutyForm.post(route('academic.duty.store'), {
        preserveScroll: true,
        onSuccess: () => {
            showDutyModal.value = false;
            dutyForm.reset('teacher_user_id', 'notes');
        },
    });
};

const deleteDuty = (id) => {
    if (!confirm('Hapus jadwal piket ini?')) return;
    router.delete(route('academic.duty.destroy', id), { preserveScroll: true });
};

// Modal Guru Pengganti
const showSubModal = ref(false);
const subForm = useForm({
    lesson_schedule_id: '',
    date: new Date().toISOString().slice(0, 10),
    absent_teacher_user_id: '',
    substitute_teacher_user_id: '',
    classroom_id: '',
    subject_id: '',
    time_slot: '',
    reason: '',
    notify_wa: true,
});

const onScheduleSelect = () => {
    const found = props.lessonSchedules.find((s) => Number(s.id) === Number(subForm.lesson_schedule_id));
    if (!found) return;
    subForm.absent_teacher_user_id = found.teacher_user_id || '';
    subForm.classroom_id = found.classroom_id || '';
    subForm.subject_id = found.subject_id || '';
    subForm.time_slot = found.time_slot || '';
};

const submitSub = () => {
    subForm.post(route('academic.duty.substitutes.store'), {
        preserveScroll: true,
        onSuccess: () => {
            showSubModal.value = false;
            activeTab.value = 'substitutes';
            subForm.reset('lesson_schedule_id', 'absent_teacher_user_id', 'substitute_teacher_user_id', 'classroom_id', 'subject_id', 'time_slot', 'reason');
        },
    });
};

const updateStatus = (id, status) => {
    router.post(route('academic.duty.substitutes.status', id), { status }, { preserveScroll: true });
};

const deleteSub = (id) => {
    if (!confirm('Hapus penugasan guru pengganti ini?')) return;
    router.delete(route('academic.duty.substitutes.destroy', id), { preserveScroll: true });
};
</script>

<template>
    <Head title="Jadwal Piket & Guru Pengganti" />

    <div class="min-h-screen bg-slate-50 font-sans text-slate-800 flex">
        <Sidebar sectionTitle="Operasional Sekolah" />

        <div class="flex-1 lg:pl-64 flex flex-col min-w-0">
            <header class="h-auto min-h-16 py-3 border-b border-slate-200 bg-white sticky top-0 z-30 px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 shadow-sm">
                <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 border border-sky-100 flex items-center justify-center shrink-0">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                    </div>
                    <div>
                        <h1 class="text-lg font-bold text-slate-900 leading-tight">Jadwal Piket &amp; Guru Pengganti</h1>
                        <p class="text-xs text-slate-500">Roster piket mingguan guru &amp; penunjukan guru pengganti saat jam kosong (+ notif WA Starsender).</p>
                    </div>
                </div>
                <div class="flex flex-wrap items-center gap-2">
                    <a :href="route('academic.duty.export-pdf')" target="_blank" class="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold">
                        Cetak PDF
                    </a>
                    <button v-if="canManage" type="button" @click="showSubModal = true" class="px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold">
                        + Tunjuk Pengganti
                    </button>
                    <button v-if="canManage" type="button" @click="showDutyModal = true" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold">
                        + Tambah Piket
                    </button>
                </div>
            </header>

            <main class="flex-1 p-4 sm:p-6 space-y-6 max-w-7xl w-full mx-auto">
                <div v-if="flashStatus" class="rounded-2xl border border-emerald-200 bg-emerald-50 text-emerald-800 px-4 py-3 text-xs font-bold">
                    {{ flashStatus }}
                </div>

                <!-- 4 KPI Cards -->
                <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Piket Hari Ini</div>
                        <div class="text-2xl font-bold text-indigo-600 mt-1">{{ stats.duty_today }}</div>
                    </div>
                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Total Roster Piket</div>
                        <div class="text-2xl font-bold text-slate-900 mt-1">{{ stats.total_duties }}</div>
                    </div>
                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Menunggu Konfirmasi</div>
                        <div class="text-2xl font-bold text-amber-600 mt-1">{{ stats.pending_substitutes }}</div>
                    </div>
                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Pengganti Selesai</div>
                        <div class="text-2xl font-bold text-emerald-600 mt-1">{{ stats.completed_substitutes }}</div>
                    </div>
                </div>

                <!-- Tabs -->
                <div class="inline-flex rounded-xl bg-slate-200/70 p-1 text-xs font-bold">
                    <button type="button" @click="activeTab = 'duty'" :class="['px-4 py-1.5 rounded-lg transition', activeTab === 'duty' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600']">
                        Jadwal Piket Mingguan ({{ stats.total_duties }})
                    </button>
                    <button type="button" @click="activeTab = 'substitutes'" :class="['px-4 py-1.5 rounded-lg transition', activeTab === 'substitutes' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600']">
                        Guru Pengganti ({{ substitutes.length }})
                    </button>
                </div>

                <!-- Tab 1: Jadwal Piket -->
                <div v-if="activeTab === 'duty'" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div v-for="day in dutiesByDay" :key="day.key" class="bg-white border rounded-2xl shadow-sm overflow-hidden" :class="day.key === todayKey ? 'border-indigo-300 ring-1 ring-indigo-200' : 'border-slate-200'">
                        <div class="px-4 py-3 border-b border-slate-100 flex items-center justify-between" :class="day.key === todayKey ? 'bg-indigo-50' : 'bg-slate-50'">
                            <span class="text-xs font-bold uppercase tracking-wide" :class="day.key === todayKey ? 'text-indigo-700' : 'text-slate-700'">{{ day.label }}</span>
                            <span v-if="day.key === todayKey" class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-600 text-white">HARI INI</span>
                        </div>
                        <div class="divide-y divide-slate-100 text-xs">
                            <div v-for="d in day.items" :key="d.id" class="px-4 py-3 flex items-start justify-between gap-2">
                                <div>
                                    <div class="font-bold text-slate-900">{{ d.teacher?.name || '-' }}</div>
                                    <div class="text-[11px] text-slate-500">{{ d.shift_label }} &bull; {{ d.location || '-' }}</div>
                                </div>
                                <button v-if="canManage" type="button" @click="deleteDuty(d.id)" class="text-[11px] font-bold text-rose-600 hover:underline">Hapus</button>
                            </div>
                            <div v-if="!day.items.length" class="p-6 text-center text-slate-400 text-xs">Belum ada petugas piket.</div>
                        </div>
                    </div>
                </div>

                <!-- Tab 2: Guru Pengganti -->
                <div v-else class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                    <div class="overflow-x-auto">
                        <table class="w-full text-left border-collapse">
                            <thead class="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                                <tr>
                                    <th class="py-3 px-4">Tanggal &amp; Jam</th>
                                    <th class="py-3 px-4">Kelas &amp; Mapel</th>
                                    <th class="py-3 px-4">Berhalangan &rarr; Pengganti</th>
                                    <th class="py-3 px-4 text-center">Status</th>
                                    <th class="py-3 px-4 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-slate-100 text-xs">
                                <tr v-for="s in substitutes" :key="s.id" class="hover:bg-slate-50/70">
                                    <td class="py-3 px-4 whitespace-nowrap">
                                        <div class="font-bold text-slate-900">{{ s.date?.slice(0, 10) }}</div>
                                        <div class="font-mono text-[11px] text-slate-500">{{ s.time_slot || '-' }}</div>
                                    </td>
                                    <td class="py-3 px-4">
                                        <div class="font-semibold text-slate-800">{{ s.classroom?.name || '-' }}</div>
                                        <div class="text-[11px] text-slate-500">{{ s.subject?.name || '-' }}</div>
                                    </td>
                                    <td class="py-3 px-4">
                                        <div><span class="text-slate-500">{{ s.absent_teacher?.name || '-' }}</span> &rarr; <strong class="text-indigo-700">{{ s.substitute_teacher?.name || '-' }}</strong></div>
                                        <div v-if="s.reason" class="text-[11px] text-slate-500">{{ s.reason }}</div>
                                    </td>
                                    <td class="py-3 px-4 text-center">
                                        <span :class="['px-2.5 py-0.5 rounded-full text-[10px] font-bold border', statusBadge(s.status).cls]">
                                            {{ statusBadge(s.status).label }}
                                        </span>
                                    </td>
                                    <td class="py-3 px-4 text-right whitespace-nowrap space-x-1.5">
                                        <button v-if="s.status === 'assigned'" type="button" @click="updateStatus(s.id, 'confirmed')" class="px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 font-bold">Konfirmasi</button>
                                        <button v-if="s.status === 'confirmed' || s.status === 'assigned'" type="button" @click="updateStatus(s.id, 'completed')" class="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold">Selesai</button>
                                        <button v-if="canManage" type="button" @click="deleteSub(s.id)" class="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold">Hapus</button>
                                    </td>
                                </tr>
                                <tr v-if="!substitutes.length">
                                    <td colspan="5" class="py-12 text-center text-slate-400">Belum ada penugasan guru pengganti.</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>
        </div>

        <!-- Modal Tambah Piket -->
        <div v-if="showDutyModal" class="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
            <div class="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md p-6 space-y-4">
                <div class="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h2 class="text-sm font-bold text-slate-900">Tambah Jadwal Piket Guru</h2>
                    <button type="button" @click="showDutyModal = false" class="text-slate-400 hover:text-slate-700 font-bold">&times;</button>
                </div>
                <form @submit.prevent="submitDuty" class="space-y-3 text-xs">
                    <div>
                        <label class="font-bold text-slate-700 block mb-1">Guru Piket</label>
                        <select v-model="dutyForm.teacher_user_id" required class="w-full rounded-xl border-slate-300 text-xs">
                            <option value="">-- Pilih Guru --</option>
                            <option v-for="t in teachers" :key="t.id" :value="t.id">{{ t.name }}</option>
                        </select>
                    </div>
                    <div class="grid grid-cols-2 gap-3">
                        <div>
                            <label class="font-bold text-slate-700 block mb-1">Hari</label>
                            <select v-model="dutyForm.day_of_week" class="w-full rounded-xl border-slate-300 text-xs">
                                <option v-for="d in days" :key="d.key" :value="d.key">{{ d.label }}</option>
                            </select>
                        </div>
                        <div>
                            <label class="font-bold text-slate-700 block mb-1">Shift</label>
                            <input v-model="dutyForm.shift_label" type="text" required class="w-full rounded-xl border-slate-300 text-xs" />
                        </div>
                    </div>
                    <div>
                        <label class="font-bold text-slate-700 block mb-1">Lokasi Pos Piket</label>
                        <input v-model="dutyForm.location" type="text" class="w-full rounded-xl border-slate-300 text-xs" />
                    </div>
                    <div class="flex justify-end gap-2 pt-2">
                        <button type="button" @click="showDutyModal = false" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-bold">Batal</button>
                        <button type="submit" :disabled="dutyForm.processing" class="px-4 py-2 rounded-xl bg-indigo-600 text-white font-bold">Simpan</button>
                    </div>
                </form>
            </div>
        </div>

        <!-- Modal Tunjuk Guru Pengganti -->
        <div v-if="showSubModal" class="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
            <div class="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-lg p-6 space-y-4">
                <div class="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h2 class="text-sm font-bold text-slate-900">Tunjuk Guru Pengganti</h2>
                    <button type="button" @click="showSubModal = false" class="text-slate-400 hover:text-slate-700 font-bold">&times;</button>
                </div>
                <form @submit.prevent="submitSub" class="space-y-3 text-xs">
                    <div>
                        <label class="font-bold text-slate-700 block mb-1">Pilih dari Jadwal Mengajar (opsional, isi otomatis)</label>
                        <select v-model="subForm.lesson_schedule_id" @change="onScheduleSelect" class="w-full rounded-xl border-slate-300 text-xs">
                            <option value="">-- Input Manual --</option>
                            <option v-for="s in lessonSchedules" :key="s.id" :value="s.id">
                                {{ s.day_of_week }} {{ s.time_slot }} · {{ s.classroom_name }} · {{ s.subject_name }} ({{ s.teacher_name }})
                            </option>
                        </select>
                    </div>
                    <div class="grid grid-cols-2 gap-3">
                        <div>
                            <label class="font-bold text-slate-700 block mb-1">Tanggal</label>
                            <input v-model="subForm.date" type="date" required class="w-full rounded-xl border-slate-300 text-xs" />
                        </div>
                        <div>
                            <label class="font-bold text-slate-700 block mb-1">Jam Pelajaran</label>
                            <input v-model="subForm.time_slot" type="text" placeholder="07:30 - 09:00" class="w-full rounded-xl border-slate-300 text-xs" />
                        </div>
                    </div>
                    <div class="grid grid-cols-2 gap-3">
                        <div>
                            <label class="font-bold text-slate-700 block mb-1">Guru Berhalangan</label>
                            <select v-model="subForm.absent_teacher_user_id" required class="w-full rounded-xl border-slate-300 text-xs">
                                <option value="">-- Pilih Guru --</option>
                                <option v-for="t in teachers" :key="t.id" :value="t.id">{{ t.name }}</option>
                            </select>
                        </div>
                        <div>
                            <label class="font-bold text-slate-700 block mb-1">Guru Pengganti</label>
                            <select v-model="subForm.substitute_teacher_user_id" required class="w-full rounded-xl border-slate-300 text-xs">
                                <option value="">-- Pilih Pengganti --</option>
                                <option v-for="t in teachers" :key="t.id" :value="t.id">{{ t.name }}</option>
                            </select>
                        </div>
                    </div>
                    <div v-if="subForm.errors.substitute_teacher_user_id" class="text-rose-600 font-bold">{{ subForm.errors.substitute_teacher_user_id }}</div>
                    <div v-if="subForm.errors.lesson_schedule_id" class="text-rose-600 font-bold">{{ subForm.errors.lesson_schedule_id }}</div>
                    <div>
                        <label class="font-bold text-slate-700 block mb-1">Alasan / Keterangan Tugas</label>
                        <input v-model="subForm.reason" type="text" placeholder="Contoh: Izin sakit / Lanjutkan tugas halaman 45" class="w-full rounded-xl border-slate-300 text-xs" />
                    </div>
                    <label class="flex items-center gap-2 font-semibold text-slate-700">
                        <input v-model="subForm.notify_wa" type="checkbox" class="rounded border-slate-300 text-indigo-600" />
                        Kirim notifikasi WA Starsender ke guru pengganti (jika nomor &amp; gateway aktif)
                    </label>
                    <div class="flex justify-end gap-2 pt-2">
                        <button type="button" @click="showSubModal = false" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-bold">Batal</button>
                        <button type="submit" :disabled="subForm.processing" class="px-4 py-2 rounded-xl bg-sky-600 text-white font-bold">Tugaskan Pengganti</button>
                    </div>
                </form>
            </div>
        </div>
    </div>
</template>
