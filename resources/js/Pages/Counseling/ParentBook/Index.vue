<script setup>
import { ref } from 'vue';
import { Head, useForm, router } from '@inertiajs/vue3';
import Sidebar from '@/Components/Sidebar.vue';

const props = defineProps({
    threads: Object,
    stats: Object,
    students: { type: Array, default: () => [] },
    filters: Object,
    flashStatus: String,
});

const categoryOptions = {
    akademik: { label: 'Akademik', cls: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
    perilaku: { label: 'Perilaku & Karakter', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
    kehadiran: { label: 'Kehadiran', cls: 'bg-sky-50 text-sky-700 border-sky-200' },
    umum: { label: 'Umum / Info', cls: 'bg-slate-100 text-slate-700 border-slate-200' },
};

const filterForm = ref({
    category: props.filters?.category || 'all',
    search: props.filters?.search || '',
    unread: Boolean(props.filters?.unread),
});

const applyFilters = () => {
    router.get(route('parent-book.index'), filterForm.value, { preserveState: true, preserveScroll: true });
};

const showCreateModal = ref(false);
const createForm = useForm({
    student_id: '',
    category: 'akademik',
    subject: '',
    message: '',
});

const submitCreate = () => {
    createForm.post(route('parent-book.store'), {
        preserveScroll: true,
        onSuccess: () => {
            showCreateModal.value = false;
            createForm.reset('student_id', 'subject', 'message');
        },
    });
};

const activeReplyId = ref(null);
const replyForm = useForm({ message: '' });

const toggleReply = (thread) => {
    if (activeReplyId.value === thread.id) {
        activeReplyId.value = null;
        return;
    }
    activeReplyId.value = thread.id;
    replyForm.reset();
    if (!thread.is_read_by_teacher) {
        router.post(route('parent-book.read', thread.id), {}, { preserveScroll: true });
    }
};

const submitReply = (threadId) => {
    replyForm.post(route('parent-book.reply', threadId), {
        preserveScroll: true,
        onSuccess: () => {
            replyForm.reset();
            activeReplyId.value = null;
        },
    });
};

const deleteThread = (thread) => {
    if (!confirm(`Hapus catatan "${thread.subject}"?`)) return;
    router.delete(route('parent-book.destroy', thread.id), { preserveScroll: true });
};
</script>

<template>
    <Head title="Buku Penghubung Wali Kelas & Orang Tua" />

    <div class="min-h-screen bg-slate-50 font-sans text-slate-800 flex">
        <Sidebar sectionTitle="Operasional Sekolah" />

        <div class="flex-1 lg:pl-64 flex flex-col min-w-0">
            <header class="h-auto min-h-16 py-3 border-b border-slate-200 bg-white sticky top-0 z-30 px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 shadow-sm">
                <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 border border-teal-100 flex items-center justify-center shrink-0">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                        </svg>
                    </div>
                    <div>
                        <h1 class="text-lg font-bold text-slate-900 leading-tight">Buku Penghubung</h1>
                        <p class="text-xs text-slate-500">Komunikasi resmi Wali Kelas &amp; Guru BK dengan Orang Tua per siswa.</p>
                    </div>
                </div>
                <button type="button" @click="showCreateModal = true" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm">
                    + Tulis Catatan Baru
                </button>
            </header>

            <main class="flex-1 p-4 sm:p-6 space-y-6 max-w-7xl w-full mx-auto">
                <div v-if="flashStatus" class="rounded-2xl border border-emerald-200 bg-emerald-50 text-emerald-800 px-4 py-3 text-xs font-bold">
                    {{ flashStatus }}
                </div>

                <!-- 4 KPI Cards -->
                <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Total Catatan</div>
                        <div class="text-2xl font-bold text-slate-900 mt-1">{{ stats.total_threads }}</div>
                    </div>
                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Perlu Dibaca Guru</div>
                        <div class="text-2xl font-bold text-rose-600 mt-1">{{ stats.unread_by_teacher }}</div>
                    </div>
                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Menunggu Dibaca Ortu</div>
                        <div class="text-2xl font-bold text-amber-600 mt-1">{{ stats.unread_by_parent }}</div>
                    </div>
                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Sudah Ada Balasan</div>
                        <div class="text-2xl font-bold text-emerald-600 mt-1">{{ stats.with_replies }}</div>
                    </div>
                </div>

                <!-- Filter Bar -->
                <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
                    <form @submit.prevent="applyFilters" class="flex flex-wrap items-center gap-2 text-xs w-full">
                        <select v-model="filterForm.category" @change="applyFilters" class="rounded-xl border-slate-300 text-xs">
                            <option value="all">Semua Kategori</option>
                            <option v-for="(meta, key) in categoryOptions" :key="key" :value="key">{{ meta.label }}</option>
                        </select>
                        <input v-model="filterForm.search" type="text" placeholder="Cari siswa, judul, isi catatan..." class="rounded-xl border-slate-300 text-xs flex-1 min-w-[200px]" />
                        <label class="inline-flex items-center gap-1.5 text-slate-700 font-semibold px-2">
                            <input type="checkbox" v-model="filterForm.unread" @change="applyFilters" class="rounded border-slate-300 text-indigo-600" />
                            Belum dibaca
                        </label>
                        <button type="submit" class="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold">Filter</button>
                    </form>
                </div>

                <!-- Daftar Thread -->
                <div class="space-y-3">
                    <div v-for="t in threads.data" :key="t.id" class="bg-white border rounded-2xl p-5 shadow-sm space-y-3" :class="!t.is_read_by_teacher ? 'border-rose-300' : 'border-slate-200'">
                        <div class="flex flex-wrap items-start justify-between gap-2">
                            <div class="space-y-1">
                                <div class="flex flex-wrap items-center gap-2">
                                    <span :class="['px-2.5 py-0.5 rounded-full text-[10px] font-bold border', (categoryOptions[t.category] || categoryOptions.umum).cls]">
                                        {{ (categoryOptions[t.category] || categoryOptions.umum).label }}
                                    </span>
                                    <span v-if="!t.is_read_by_teacher" class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">Balasan Baru</span>
                                    <span v-else-if="t.is_read_by_parent" class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">Dibaca Orang Tua</span>
                                    <span v-else class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">Belum Dibaca Orang Tua</span>
                                </div>
                                <h2 class="text-sm font-bold text-slate-900">{{ t.subject }}</h2>
                                <div class="text-[11px] text-slate-500">
                                    Siswa: <strong class="text-slate-700">{{ t.student?.user?.name || '-' }}</strong>
                                    ({{ t.student?.classroom?.name || '-' }}) &bull;
                                    Oleh: {{ t.teacher?.name || 'Guru' }}
                                </div>
                            </div>
                            <div class="flex items-center gap-1.5 text-xs">
                                <button type="button" @click="toggleReply(t)" class="px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold">
                                    {{ activeReplyId === t.id ? 'Tutup' : `Balas (${t.replies?.length || 0})` }}
                                </button>
                                <button type="button" @click="deleteThread(t)" class="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold">Hapus</button>
                            </div>
                        </div>

                        <p class="text-xs text-slate-700 whitespace-pre-line bg-slate-50 border border-slate-100 rounded-xl p-3">{{ t.message }}</p>

                        <!-- Balasan -->
                        <div v-if="t.replies?.length" class="pl-4 border-l-2 border-slate-200 space-y-2">
                            <div v-for="r in t.replies" :key="r.id" class="rounded-xl p-3 text-xs" :class="r.sender_role === 'parent' ? 'bg-teal-50 border border-teal-100' : 'bg-indigo-50 border border-indigo-100'">
                                <div class="font-bold text-[11px] mb-1" :class="r.sender_role === 'parent' ? 'text-teal-800' : 'text-indigo-800'">
                                    {{ r.sender_role === 'parent' ? 'Orang Tua / Wali' : (r.sender?.name || 'Guru') }}
                                </div>
                                <div class="text-slate-700 whitespace-pre-line">{{ r.message }}</div>
                            </div>
                        </div>

                        <form v-if="activeReplyId === t.id" @submit.prevent="submitReply(t.id)" class="flex flex-col sm:flex-row gap-2 pt-1">
                            <input v-model="replyForm.message" type="text" required placeholder="Tulis balasan untuk orang tua..." class="flex-1 rounded-xl border-slate-300 text-xs" />
                            <button type="submit" :disabled="replyForm.processing" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold">
                                Kirim Balasan
                            </button>
                        </form>
                    </div>

                    <div v-if="!threads.data.length" class="bg-white border border-slate-200 rounded-2xl p-12 text-center text-xs text-slate-400">
                        Belum ada catatan Buku Penghubung. Klik <strong>+ Tulis Catatan Baru</strong> untuk memulai komunikasi dengan orang tua.
                    </div>
                </div>
            </main>
        </div>

        <!-- Modal Buat Catatan Baru -->
        <div v-if="showCreateModal" class="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
            <div class="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-lg p-6 space-y-4">
                <div class="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h2 class="text-base font-bold text-slate-900">Tulis Catatan Buku Penghubung</h2>
                    <button type="button" @click="showCreateModal = false" class="text-slate-400 hover:text-slate-700 font-bold">&times;</button>
                </div>
                <form @submit.prevent="submitCreate" class="space-y-3 text-xs">
                    <div>
                        <label class="font-bold text-slate-700 block mb-1">Pilih Siswa</label>
                        <select v-model="createForm.student_id" required class="w-full rounded-xl border-slate-300 text-xs">
                            <option value="">-- Pilih Siswa --</option>
                            <option v-for="s in students" :key="s.id" :value="s.id">{{ s.name }} ({{ s.classroom }})</option>
                        </select>
                    </div>
                    <div>
                        <label class="font-bold text-slate-700 block mb-1">Kategori</label>
                        <select v-model="createForm.category" class="w-full rounded-xl border-slate-300 text-xs">
                            <option v-for="(meta, key) in categoryOptions" :key="key" :value="key">{{ meta.label }}</option>
                        </select>
                    </div>
                    <div>
                        <label class="font-bold text-slate-700 block mb-1">Judul / Topik</label>
                        <input v-model="createForm.subject" type="text" required placeholder="Contoh: Perkembangan Tugas Matematika" class="w-full rounded-xl border-slate-300 text-xs" />
                    </div>
                    <div>
                        <label class="font-bold text-slate-700 block mb-1">Isi Catatan</label>
                        <textarea v-model="createForm.message" rows="4" required class="w-full rounded-xl border-slate-300 text-xs" placeholder="Tulis pesan resmi untuk orang tua siswa..."></textarea>
                    </div>
                    <div class="flex justify-end gap-2 pt-2 border-t border-slate-100">
                        <button type="button" @click="showCreateModal = false" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-bold">Batal</button>
                        <button type="submit" :disabled="createForm.processing" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold">
                            {{ createForm.processing ? 'Mengirim...' : 'Kirim Catatan' }}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    </div>
</template>
