<script setup>
import { ref, computed } from 'vue';
import { Head, Link, useForm, usePage, router } from '@inertiajs/vue3';
import Sidebar from '@/Components/Sidebar.vue';

const page = usePage();
const canManage = computed(() => Boolean(page.props.auth?.user?.isAdmin));

const props = defineProps({
    schedules: Object,
    teachers: { type: Array, default: () => [] },
    cbtExams: { type: Array, default: () => [] },
    stats: Object,
    filters: Object,
    flashStatus: String,
});

const filterForm = ref({
    date: props.filters?.date || '',
    search: props.filters?.search || '',
});

const applyFilters = () => {
    router.get(route('academic.cbt.proctors.index'), filterForm.value, { preserveState: true, preserveScroll: true });
};

const statusBadge = (status) => {
    const map = {
        scheduled: { label: 'Terjadwal', cls: 'bg-slate-100 text-slate-700 border-slate-200' },
        active: { label: 'Berlangsung', cls: 'bg-sky-50 text-sky-700 border-sky-200' },
        completed: { label: 'Selesai', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
        cancelled: { label: 'Dibatalkan', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
    };
    return map[status] || map.scheduled;
};

// Modal Tambah Jadwal Pengawas
const showCreateModal = ref(false);
const createForm = useForm({
    cbt_exam_id: '',
    exam_name: '',
    room_name: 'Ruang 01',
    session_label: 'Sesi 1',
    exam_date: new Date().toISOString().slice(0, 10),
    start_time: '07:30',
    end_time: '09:00',
    proctor_one_user_id: '',
    proctor_two_user_id: '',
    notes: '',
    notify_wa: true,
});

const onExamSelect = () => {
    const found = props.cbtExams.find((e) => Number(e.id) === Number(createForm.cbt_exam_id));
    if (!found) return;
    createForm.exam_name = found.title;
    if (found.exam_date) createForm.exam_date = found.exam_date;
    if (found.start_time) createForm.start_time = found.start_time;
    if (found.end_time) createForm.end_time = found.end_time;
};

const submitCreate = () => {
    createForm.post(route('academic.cbt.proctors.store'), {
        preserveScroll: true,
        onSuccess: () => {
            showCreateModal.value = false;
            createForm.reset('cbt_exam_id', 'exam_name', 'proctor_one_user_id', 'proctor_two_user_id', 'notes');
        },
    });
};

// Modal Ganti Pengawas
const replaceTarget = ref(null);
const replaceForm = useForm({ slot: '1', new_proctor_user_id: '' });

const openReplaceModal = (schedule, slot = '1') => {
    replaceTarget.value = schedule;
    replaceForm.slot = String(slot);
    replaceForm.new_proctor_user_id = '';
};

const submitReplace = () => {
    if (!replaceTarget.value) return;
    replaceForm.post(route('academic.cbt.proctors.replace', replaceTarget.value.id), {
        preserveScroll: true,
        onSuccess: () => { replaceTarget.value = null; },
    });
};

const togglePresence = (schedule, slot, current) => {
    router.post(route('academic.cbt.proctors.attendance', schedule.id), {
        slot: String(slot),
        present: !current,
    }, { preserveScroll: true });
};

const deleteSchedule = (id) => {
    if (!confirm('Hapus jadwal pengawas ujian ini?')) return;
    router.delete(route('academic.cbt.proctors.destroy', id), { preserveScroll: true });
};

const monitorUrl = (examId) => {
    const found = props.cbtExams.find((e) => Number(e.id) === Number(examId));
    return found ? route('academic.cbt.exams.monitor', found.obfuscated_id) : null;
};
</script>

<template>
    <Head title="Jadwal Pengawas Ujian" />

    <div class="min-h-screen bg-slate-50 font-sans text-slate-800 flex">
        <Sidebar sectionTitle="Operasional Sekolah" />

        <div class="flex-1 lg:pl-64 flex flex-col min-w-0">
            <header class="h-auto min-h-16 py-3 border-b border-slate-200 bg-white sticky top-0 z-30 px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 shadow-sm">
                <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100 flex items-center justify-center shrink-0">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                        </svg>
                    </div>
                    <div>
                        <h1 class="text-lg font-bold text-slate-900 leading-tight">Jadwal Pengawas Ujian</h1>
                        <p class="text-xs text-slate-500">Penjadwalan khusus PTS/PAS/US/ANBK dengan deteksi bentrok ruang &amp; pengawas otomatis.</p>
                    </div>
                </div>
                <div class="flex flex-wrap items-center gap-2">
                    <a :href="route('academic.cbt.proctors.export-pdf')" target="_blank" class="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold">
                        Cetak PDF Jadwal
                    </a>
                    <button v-if="canManage" type="button" @click="showCreateModal = true" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm">
                        + Tambah Jadwal Pengawas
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
                        <div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Total Jadwal</div>
                        <div class="text-2xl font-bold text-slate-900 mt-1">{{ stats.total }}</div>
                    </div>
                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Sesi Hari Ini</div>
                        <div class="text-2xl font-bold text-indigo-600 mt-1">{{ stats.today }}</div>
                    </div>
                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Pengawas 1 Hadir</div>
                        <div class="text-2xl font-bold text-sky-600 mt-1">{{ stats.present_count }}</div>
                    </div>
                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Selesai</div>
                        <div class="text-2xl font-bold text-emerald-600 mt-1">{{ stats.completed }}</div>
                    </div>
                </div>

                <!-- Filter Bar -->
                <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                    <form @submit.prevent="applyFilters" class="flex flex-wrap items-center gap-2 text-xs">
                        <input v-model="filterForm.date" type="date" class="rounded-xl border-slate-300 text-xs" />
                        <input v-model="filterForm.search" type="text" placeholder="Cari ujian, ruang, atau nama pengawas..." class="rounded-xl border-slate-300 text-xs flex-1 min-w-[200px]" />
                        <button type="submit" class="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold">Filter</button>
                    </form>
                </div>

                <!-- Tabel Data -->
                <div class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                    <div class="overflow-x-auto">
                        <table class="w-full text-left border-collapse">
                            <thead class="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                                <tr>
                                    <th class="py-3 px-4">Tanggal &amp; Jam</th>
                                    <th class="py-3 px-4">Ruang &amp; Ujian</th>
                                    <th class="py-3 px-4">Pengawas 1</th>
                                    <th class="py-3 px-4">Pengawas 2</th>
                                    <th class="py-3 px-4 text-center">Status</th>
                                    <th class="py-3 px-4 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-slate-100 text-xs">
                                <tr v-for="s in schedules.data" :key="s.id" class="hover:bg-slate-50/70">
                                    <td class="py-3 px-4 whitespace-nowrap">
                                        <div class="font-bold text-slate-900">{{ s.exam_date?.slice(0, 10) }}</div>
                                        <div class="font-mono text-[11px] text-slate-500">{{ s.start_time }} - {{ s.end_time }} &bull; {{ s.session_label }}</div>
                                    </td>
                                    <td class="py-3 px-4">
                                        <div class="font-bold text-indigo-700">{{ s.room_name }}</div>
                                        <div class="text-[11px] text-slate-700">{{ s.exam_name }}</div>
                                    </td>
                                    <td class="py-3 px-4">
                                        <div class="flex items-center gap-1.5">
                                            <span class="font-semibold text-slate-800">{{ s.proctor_one?.name || '-' }}</span>
                                            <button type="button" @click="togglePresence(s, 1, s.proctor_one_present)" :class="['px-1.5 py-0.5 rounded text-[10px] font-bold border', s.proctor_one_present ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-100 text-slate-500 border-slate-200']">
                                                {{ s.proctor_one_present ? 'Hadir' : 'Absen?' }}
                                            </button>
                                        </div>
                                    </td>
                                    <td class="py-3 px-4">
                                        <div v-if="s.proctor_two" class="flex items-center gap-1.5">
                                            <span class="font-semibold text-slate-800">{{ s.proctor_two.name }}</span>
                                            <button type="button" @click="togglePresence(s, 2, s.proctor_two_present)" :class="['px-1.5 py-0.5 rounded text-[10px] font-bold border', s.proctor_two_present ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-100 text-slate-500 border-slate-200']">
                                                {{ s.proctor_two_present ? 'Hadir' : 'Absen?' }}
                                            </button>
                                        </div>
                                        <span v-else class="text-slate-400">-</span>
                                    </td>
                                    <td class="py-3 px-4 text-center">
                                        <span :class="['px-2.5 py-0.5 rounded-full text-[10px] font-bold border', statusBadge(s.status).cls]">
                                            {{ statusBadge(s.status).label }}
                                        </span>
                                    </td>
                                    <td class="py-3 px-4 text-right whitespace-nowrap space-x-1.5">
                                        <Link v-if="s.cbt_exam_id && monitorUrl(s.cbt_exam_id)" :href="monitorUrl(s.cbt_exam_id)" class="px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 font-bold">Monitor</Link>
                                        <button v-if="canManage" type="button" @click="openReplaceModal(s, 1)" class="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold">Ganti</button>
                                        <button v-if="canManage" type="button" @click="deleteSchedule(s.id)" class="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold">Hapus</button>
                                    </td>
                                </tr>
                                <tr v-if="!schedules.data.length">
                                    <td colspan="6" class="py-12 text-center text-slate-400">Belum ada jadwal pengawas ujian terdaftar.</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>
        </div>

        <!-- Modal Tambah Jadwal Pengawas -->
        <div v-if="showCreateModal" class="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
            <div class="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-xl max-h-[90vh] overflow-y-auto p-6 space-y-4">
                <div class="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h2 class="text-base font-bold text-slate-900">Tambah Jadwal Pengawas Ujian</h2>
                    <button type="button" @click="showCreateModal = false" class="text-slate-400 hover:text-slate-700 font-bold">&times;</button>
                </div>
                <form @submit.prevent="submitCreate" class="space-y-3 text-xs">
                    <div>
                        <label class="font-bold text-slate-700 block mb-1">Tautkan Ujian CBT (opsional, isi otomatis)</label>
                        <select v-model="createForm.cbt_exam_id" @change="onExamSelect" class="w-full rounded-xl border-slate-300 text-xs">
                            <option value="">-- Input Manual --</option>
                            <option v-for="e in cbtExams" :key="e.id" :value="e.id">{{ e.title }}</option>
                        </select>
                    </div>
                    <div>
                        <label class="font-bold text-slate-700 block mb-1">Nama Ujian / Mata Pelajaran</label>
                        <input v-model="createForm.exam_name" type="text" required placeholder="Contoh: PAS Matematika Wajib" class="w-full rounded-xl border-slate-300 text-xs" />
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label class="font-bold text-slate-700 block mb-1">Ruang Ujian</label>
                            <input v-model="createForm.room_name" type="text" required placeholder="Ruang 01 / Lab Komputer" class="w-full rounded-xl border-slate-300 text-xs" />
                        </div>
                        <div>
                            <label class="font-bold text-slate-700 block mb-1">Sesi</label>
                            <input v-model="createForm.session_label" type="text" required placeholder="Sesi 1" class="w-full rounded-xl border-slate-300 text-xs" />
                        </div>
                    </div>
                    <div class="grid grid-cols-3 gap-3">
                        <div>
                            <label class="font-bold text-slate-700 block mb-1">Tanggal</label>
                            <input v-model="createForm.exam_date" type="date" required class="w-full rounded-xl border-slate-300 text-xs" />
                        </div>
                        <div>
                            <label class="font-bold text-slate-700 block mb-1">Mulai</label>
                            <input v-model="createForm.start_time" type="time" required class="w-full rounded-xl border-slate-300 text-xs" />
                        </div>
                        <div>
                            <label class="font-bold text-slate-700 block mb-1">Selesai</label>
                            <input v-model="createForm.end_time" type="time" required class="w-full rounded-xl border-slate-300 text-xs" />
                        </div>
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label class="font-bold text-slate-700 block mb-1">Pengawas 1</label>
                            <select v-model="createForm.proctor_one_user_id" required class="w-full rounded-xl border-slate-300 text-xs">
                                <option value="">-- Pilih Pengawas 1 --</option>
                                <option v-for="t in teachers" :key="t.id" :value="t.id">{{ t.name }}</option>
                            </select>
                        </div>
                        <div>
                            <label class="font-bold text-slate-700 block mb-1">Pengawas 2 (opsional)</label>
                            <select v-model="createForm.proctor_two_user_id" class="w-full rounded-xl border-slate-300 text-xs">
                                <option value="">-- Tanpa Pengawas 2 --</option>
                                <option v-for="t in teachers" :key="t.id" :value="t.id">{{ t.name }}</option>
                            </select>
                        </div>
                    </div>
                    <div v-if="createForm.errors.room_name" class="text-rose-600 font-bold">{{ createForm.errors.room_name }}</div>
                    <div v-if="createForm.errors.proctor_one_user_id" class="text-rose-600 font-bold">{{ createForm.errors.proctor_one_user_id }}</div>
                    <div v-if="createForm.errors.proctor_two_user_id" class="text-rose-600 font-bold">{{ createForm.errors.proctor_two_user_id }}</div>
                    <label class="flex items-center gap-2 font-semibold text-slate-700">
                        <input v-model="createForm.notify_wa" type="checkbox" class="rounded border-slate-300 text-indigo-600" />
                        Kirim notifikasi WA Starsender ke pengawas
                    </label>
                    <div class="flex justify-end gap-2 pt-2 border-t border-slate-100">
                        <button type="button" @click="showCreateModal = false" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-bold">Batal</button>
                        <button type="submit" :disabled="createForm.processing" class="px-4 py-2 rounded-xl bg-indigo-600 text-white font-bold">Simpan Jadwal</button>
                    </div>
                </form>
            </div>
        </div>

        <!-- Modal Ganti Pengawas -->
        <div v-if="replaceTarget" class="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
            <div class="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md p-6 space-y-4">
                <div class="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h2 class="text-sm font-bold text-slate-900">Ganti Pengawas &mdash; {{ replaceTarget.room_name }}</h2>
                    <button type="button" @click="replaceTarget = null" class="text-slate-400 hover:text-slate-700 font-bold">&times;</button>
                </div>
                <form @submit.prevent="submitReplace" class="space-y-3 text-xs">
                    <div>
                        <label class="font-bold text-slate-700 block mb-1">Slot Pengawas</label>
                        <select v-model="replaceForm.slot" class="w-full rounded-xl border-slate-300 text-xs">
                            <option value="1">Pengawas 1</option>
                            <option value="2">Pengawas 2</option>
                        </select>
                    </div>
                    <div>
                        <label class="font-bold text-slate-700 block mb-1">Guru Pengganti</label>
                        <select v-model="replaceForm.new_proctor_user_id" required class="w-full rounded-xl border-slate-300 text-xs">
                            <option value="">-- Pilih Guru --</option>
                            <option v-for="t in teachers" :key="t.id" :value="t.id">{{ t.name }}</option>
                        </select>
                    </div>
                    <div v-if="replaceForm.errors.new_proctor_user_id" class="text-rose-600 font-bold">{{ replaceForm.errors.new_proctor_user_id }}</div>
                    <div class="flex justify-end gap-2 pt-2">
                        <button type="button" @click="replaceTarget = null" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-bold">Batal</button>
                        <button type="submit" :disabled="replaceForm.processing" class="px-4 py-2 rounded-xl bg-amber-600 text-white font-bold">Simpan Pengganti</button>
                    </div>
                </form>
            </div>
        </div>
    </div>
</template>
