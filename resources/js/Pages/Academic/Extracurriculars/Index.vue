<script setup>
import { ref } from 'vue';
import { Head, router, useForm } from '@inertiajs/vue3';
import Sidebar from '@/Components/Sidebar.vue';

const props = defineProps({
    extracurriculars: Array,
    members: Array,
    students: Array,
    academicYears: Array,
    activeYearId: Number,
    selectedExtId: Number,
    stats: Object,
    flashStatus: String,
});

const activeTab = ref('clubs'); // clubs | members
const showClubModal = ref(false);
const showMemberModal = ref(false);
const editingClub = ref(null);
const filterExtId = ref(props.selectedExtId || '');

const clubForm = useForm({
    name: '',
    code: '',
    coach_name: '',
    schedule: '',
    location: '',
    description: '',
    is_active: true,
});

const memberForm = useForm({
    extracurricular_id: '',
    student_profile_id: '',
    academic_year_id: props.activeYearId || '',
    predicate: 'Baik',
    notes: '',
});

const applyFilter = () => {
    router.get(route('academic.extracurriculars.index'), {
        extracurricular_id: filterExtId.value || undefined,
    }, { preserveState: true, replace: true });
};

const openCreateClub = () => {
    editingClub.value = null;
    clubForm.reset();
    clubForm.clearErrors();
    clubForm.is_active = true;
    showClubModal.value = true;
};

const openEditClub = (c) => {
    editingClub.value = c;
    clubForm.clearErrors();
    clubForm.name = c.name;
    clubForm.code = c.code || '';
    clubForm.coach_name = c.coach_name || '';
    clubForm.schedule = c.schedule || '';
    clubForm.location = c.location || '';
    clubForm.description = c.description || '';
    clubForm.is_active = Boolean(c.is_active);
    showClubModal.value = true;
};

const submitClub = () => {
    if (editingClub.value) {
        clubForm.put(route('academic.extracurriculars.update', editingClub.value.hashid), {
            preserveScroll: true,
            onSuccess: () => {
                showClubModal.value = false;
                clubForm.reset();
            },
        });
    } else {
        clubForm.post(route('academic.extracurriculars.store'), {
            preserveScroll: true,
            onSuccess: () => {
                showClubModal.value = false;
                clubForm.reset();
            },
        });
    }
};

const deleteClub = (c) => {
    if (!confirm(`Hapus ekstrakurikuler "${c.name}" beserta seluruh anggotanya?`)) return;
    router.delete(route('academic.extracurriculars.destroy', c.hashid), { preserveScroll: true });
};

const openCreateMember = (club = null) => {
    memberForm.reset();
    memberForm.clearErrors();
    memberForm.extracurricular_id = club ? club.id : (props.extracurriculars?.[0]?.id || '');
    memberForm.academic_year_id = props.activeYearId || '';
    memberForm.predicate = 'Baik';
    showMemberModal.value = true;
};

const submitMember = () => {
    memberForm.post(route('academic.extracurriculars.members.store'), {
        preserveScroll: true,
        onSuccess: () => {
            showMemberModal.value = false;
            memberForm.reset();
        },
    });
};

const deleteMember = (m) => {
    if (!confirm(`Hapus ${m.student_name} dari ${m.extracurricular_name}?`)) return;
    router.delete(route('academic.extracurriculars.members.destroy', m.hashid), { preserveScroll: true });
};
</script>

<template>
    <Head title="Modul Ekstrakurikuler & Integrasi e-Raport" />

    <div class="min-h-screen bg-slate-50 font-sans text-slate-800 flex">
        <Sidebar sectionTitle="Operasional Sekolah" />

        <div class="flex-1 lg:pl-64 flex flex-col min-w-0 pt-14 lg:pt-0">
            <header class="h-auto min-h-16 py-3 border-b border-slate-200 bg-white sticky top-14 lg:top-0 z-20 px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 shadow-sm">
                <div class="flex items-center gap-3 min-w-0">
                    <div class="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center shrink-0">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                        </svg>
                    </div>
                    <div class="min-w-0">
                        <h1 class="text-base sm:text-lg font-bold text-slate-900 truncate">Ekstrakurikuler Siswa</h1>
                        <p class="text-xs text-slate-500 truncate">
                            Data anggota &amp; predikat otomatis masuk ke cetak e-Raport PDF
                        </p>
                    </div>
                </div>

                <div class="flex flex-wrap items-center gap-2">
                    <button type="button" @click="openCreateMember()" class="px-3 py-2 rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold">
                        + Tambah Anggota &amp; Nilai
                    </button>
                    <button type="button" @click="openCreateClub" class="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold">
                        + Tambah Ekstrakurikuler
                    </button>
                </div>
            </header>

            <main class="flex-1 p-4 sm:p-6 space-y-6 max-w-7xl w-full mx-auto">
                <div v-if="flashStatus" class="rounded-2xl border border-emerald-200 bg-emerald-50 text-emerald-800 px-4 py-3 text-xs font-bold">
                    {{ flashStatus }}
                </div>

                <!-- 4 KPI Cards -->
                <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Ekskul</span>
                        <div class="text-2xl font-black text-slate-900 mt-1">{{ stats.total_clubs }}</div>
                    </div>
                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <span class="text-[11px] font-bold uppercase tracking-wider text-emerald-600">Aktif</span>
                        <div class="text-2xl font-black text-emerald-700 mt-1">{{ stats.active_clubs }}</div>
                    </div>
                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <span class="text-[11px] font-bold uppercase tracking-wider text-sky-600">Total Anggota</span>
                        <div class="text-2xl font-black text-sky-700 mt-1">{{ stats.total_members }}</div>
                    </div>
                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <span class="text-[11px] font-bold uppercase tracking-wider text-amber-600">Predikat Sangat Baik</span>
                        <div class="text-2xl font-black text-amber-700 mt-1">{{ stats.very_good_count }}</div>
                    </div>
                </div>

                <!-- Tabs -->
                <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
                    <div class="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-bold">
                        <button type="button" @click="activeTab = 'clubs'" :class="['px-3.5 py-1.5 rounded-lg transition', activeTab === 'clubs' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600']">
                            Daftar Ekskul ({{ extracurriculars.length }})
                        </button>
                        <button type="button" @click="activeTab = 'members'" :class="['px-3.5 py-1.5 rounded-lg transition', activeTab === 'members' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600']">
                            Anggota &amp; Predikat ({{ members.length }})
                        </button>
                    </div>

                    <select v-if="activeTab === 'members'" v-model="filterExtId" @change="applyFilter" class="rounded-xl border-slate-200 bg-slate-50 text-xs">
                        <option value="">Semua Ekstrakurikuler</option>
                        <option v-for="c in extracurriculars" :key="c.id" :value="c.id">{{ c.name }}</option>
                    </select>
                </div>

                <!-- Tab 1: Clubs Table -->
                <div v-if="activeTab === 'clubs'" class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                    <div class="overflow-x-auto">
                        <table class="w-full text-left border-collapse">
                            <thead class="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                                <tr>
                                    <th class="py-3 px-4">Nama Ekstrakurikuler</th>
                                    <th class="py-3 px-4">Pembina</th>
                                    <th class="py-3 px-4">Jadwal &amp; Lokasi</th>
                                    <th class="py-3 px-4 text-center">Anggota</th>
                                    <th class="py-3 px-4 text-center">Status</th>
                                    <th class="py-3 px-4 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-slate-100 text-xs">
                                <tr v-for="c in extracurriculars" :key="c.id" class="hover:bg-slate-50/70">
                                    <td class="py-3 px-4">
                                        <div class="font-bold text-slate-900">{{ c.name }}</div>
                                        <div v-if="c.code" class="text-[11px] font-mono text-slate-400">{{ c.code }}</div>
                                    </td>
                                    <td class="py-3 px-4 text-slate-700">{{ c.coach_name || '-' }}</td>
                                    <td class="py-3 px-4 text-slate-600">{{ c.schedule || '-' }}<div v-if="c.location" class="text-[11px] text-slate-400">{{ c.location }}</div></td>
                                    <td class="py-3 px-4 text-center font-bold text-slate-800">{{ c.members_count }}</td>
                                    <td class="py-3 px-4 text-center">
                                        <span :class="['px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border', c.is_active ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-100 text-slate-500 border-slate-200']">
                                            {{ c.is_active ? 'Aktif' : 'Nonaktif' }}
                                        </span>
                                    </td>
                                    <td class="py-3 px-4 text-right whitespace-nowrap">
                                        <div class="inline-flex gap-1.5">
                                            <button type="button" @click="openCreateMember(c)" class="px-2 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold">+ Anggota</button>
                                            <button type="button" @click="openEditClub(c)" class="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold">Edit</button>
                                            <button type="button" @click="deleteClub(c)" class="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold">Hapus</button>
                                        </div>
                                    </td>
                                </tr>
                                <tr v-if="!extracurriculars.length">
                                    <td colspan="6" class="py-10 text-center text-slate-400">Belum ada ekstrakurikuler terdaftar.</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>

                <!-- Tab 2: Members Table -->
                <div v-else class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                    <div class="overflow-x-auto">
                        <table class="w-full text-left border-collapse">
                            <thead class="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                                <tr>
                                    <th class="py-3 px-4">Siswa &amp; Kelas</th>
                                    <th class="py-3 px-4">Ekstrakurikuler</th>
                                    <th class="py-3 px-4">Tahun Ajaran</th>
                                    <th class="py-3 px-4 text-center">Predikat</th>
                                    <th class="py-3 px-4">Catatan</th>
                                    <th class="py-3 px-4 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-slate-100 text-xs">
                                <tr v-for="m in members" :key="m.id" class="hover:bg-slate-50/70">
                                    <td class="py-3 px-4">
                                        <div class="font-bold text-slate-900">{{ m.student_name }}</div>
                                        <div class="text-[11px] text-slate-500">{{ m.student_nisn }} &bull; {{ m.classroom_name }}</div>
                                    </td>
                                    <td class="py-3 px-4 font-semibold text-slate-800">{{ m.extracurricular_name }}</td>
                                    <td class="py-3 px-4 text-slate-600">{{ m.academic_year_label }}</td>
                                    <td class="py-3 px-4 text-center">
                                        <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">{{ m.predicate }}</span>
                                    </td>
                                    <td class="py-3 px-4 text-slate-600">{{ m.notes || '-' }}</td>
                                    <td class="py-3 px-4 text-right">
                                        <button type="button" @click="deleteMember(m)" class="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold">Hapus</button>
                                    </td>
                                </tr>
                                <tr v-if="!members.length">
                                    <td colspan="6" class="py-10 text-center text-slate-400">Belum ada anggota ekstrakurikuler tercatat.</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>
        </div>

        <!-- Modal Ekskul -->
        <div v-if="showClubModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm" @click.self="showClubModal = false">
            <div class="bg-white border border-slate-200 rounded-2xl shadow-xl max-w-md w-full p-5 space-y-4">
                <div class="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h3 class="text-sm font-bold text-slate-900">{{ editingClub ? 'Edit Ekstrakurikuler' : 'Tambah Ekstrakurikuler' }}</h3>
                    <button type="button" @click="showClubModal = false" class="text-slate-400 hover:text-slate-600 text-lg">&times;</button>
                </div>
                <form @submit.prevent="submitClub" class="space-y-3 text-xs">
                    <div>
                        <label class="block font-semibold text-slate-700 mb-1">Nama Ekstrakurikuler</label>
                        <input v-model="clubForm.name" type="text" required placeholder="Misal: Pramuka / Futsal / Robotik" class="w-full rounded-xl border-slate-200 text-xs" />
                    </div>
                    <div class="grid grid-cols-2 gap-3">
                        <div>
                            <label class="block font-semibold text-slate-700 mb-1">Kode</label>
                            <input v-model="clubForm.code" type="text" placeholder="PRAMUKA" class="w-full rounded-xl border-slate-200 text-xs" />
                        </div>
                        <div>
                            <label class="block font-semibold text-slate-700 mb-1">Pembina</label>
                            <input v-model="clubForm.coach_name" type="text" class="w-full rounded-xl border-slate-200 text-xs" />
                        </div>
                    </div>
                    <div class="grid grid-cols-2 gap-3">
                        <div>
                            <label class="block font-semibold text-slate-700 mb-1">Jadwal</label>
                            <input v-model="clubForm.schedule" type="text" placeholder="Jumat, 15:00" class="w-full rounded-xl border-slate-200 text-xs" />
                        </div>
                        <div>
                            <label class="block font-semibold text-slate-700 mb-1">Lokasi</label>
                            <input v-model="clubForm.location" type="text" placeholder="Lapangan Utama" class="w-full rounded-xl border-slate-200 text-xs" />
                        </div>
                    </div>
                    <label class="inline-flex items-center gap-2 font-semibold text-slate-700">
                        <input v-model="clubForm.is_active" type="checkbox" class="rounded border-slate-300 text-indigo-600" />
                        Status Aktif
                    </label>
                    <div class="flex justify-end gap-2 pt-2">
                        <button type="button" @click="showClubModal = false" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold">Batal</button>
                        <button type="submit" :disabled="clubForm.processing" class="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold">Simpan</button>
                    </div>
                </form>
            </div>
        </div>

        <!-- Modal Anggota -->
        <div v-if="showMemberModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm" @click.self="showMemberModal = false">
            <div class="bg-white border border-slate-200 rounded-2xl shadow-xl max-w-md w-full p-5 space-y-4">
                <div class="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h3 class="text-sm font-bold text-slate-900">Input Anggota &amp; Predikat</h3>
                    <button type="button" @click="showMemberModal = false" class="text-slate-400 hover:text-slate-600 text-lg">&times;</button>
                </div>
                <form @submit.prevent="submitMember" class="space-y-3 text-xs">
                    <div>
                        <label class="block font-semibold text-slate-700 mb-1">Ekstrakurikuler</label>
                        <select v-model="memberForm.extracurricular_id" required class="w-full rounded-xl border-slate-200 text-xs">
                            <option v-for="c in extracurriculars" :key="c.id" :value="c.id">{{ c.name }}</option>
                        </select>
                    </div>
                    <div>
                        <label class="block font-semibold text-slate-700 mb-1">Siswa</label>
                        <select v-model="memberForm.student_profile_id" required class="w-full rounded-xl border-slate-200 text-xs">
                            <option value="">-- Pilih Siswa --</option>
                            <option v-for="s in students" :key="s.id" :value="s.id">{{ s.name }} ({{ s.classroom_name }})</option>
                        </select>
                    </div>
                    <div class="grid grid-cols-2 gap-3">
                        <div>
                            <label class="block font-semibold text-slate-700 mb-1">Tahun Ajaran</label>
                            <select v-model="memberForm.academic_year_id" class="w-full rounded-xl border-slate-200 text-xs">
                                <option value="">Semua</option>
                                <option v-for="y in academicYears" :key="y.id" :value="y.id">{{ y.name }} ({{ y.semester }})</option>
                            </select>
                        </div>
                        <div>
                            <label class="block font-semibold text-slate-700 mb-1">Predikat</label>
                            <select v-model="memberForm.predicate" class="w-full rounded-xl border-slate-200 text-xs">
                                <option value="Sangat Baik">Sangat Baik</option>
                                <option value="Baik">Baik</option>
                                <option value="Cukup">Cukup</option>
                                <option value="Kurang">Kurang</option>
                            </select>
                        </div>
                    </div>
                    <div>
                        <label class="block font-semibold text-slate-700 mb-1">Catatan (Muncul di e-Raport)</label>
                        <input v-model="memberForm.notes" type="text" placeholder="Misal: Aktif sebagai koordinator lomba" class="w-full rounded-xl border-slate-200 text-xs" />
                    </div>
                    <div class="flex justify-end gap-2 pt-2">
                        <button type="button" @click="showMemberModal = false" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold">Batal</button>
                        <button type="submit" :disabled="memberForm.processing" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold">Simpan</button>
                    </div>
                </form>
            </div>
        </div>
    </div>
</template>
