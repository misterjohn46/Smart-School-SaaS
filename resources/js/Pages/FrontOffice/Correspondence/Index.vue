<script setup>
import { ref, computed } from 'vue';
import { Head, useForm, router } from '@inertiajs/vue3';
import Sidebar from '@/Components/Sidebar.vue';

const props = defineProps({
    letters: Object,
    stats: Object,
    staffList: { type: Array, default: () => [] },
    students: { type: Array, default: () => [] },
    schoolInfo: { type: Object, default: () => ({}) },
    filters: Object,
    flashStatus: String,
});

const categoryLabels = {
    umum: 'Surat Umum',
    keterangan_siswa: 'Surat Keterangan Siswa',
    surat_tugas: 'Surat Tugas',
    undangan: 'Undangan Resmi',
    pindah: 'Surat Pindah / Mutasi',
    sk: 'Surat Keputusan (SK)',
};

const statusBadge = (status) => {
    const map = {
        draft: { label: 'Draf', cls: 'bg-slate-100 text-slate-700 border-slate-200' },
        pending_approval: { label: 'Menunggu Acc', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
        approved: { label: 'Disetujui', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
        dispatched: { label: 'Didisposisikan', cls: 'bg-sky-50 text-sky-700 border-sky-200' },
        archived: { label: 'Diarsipkan', cls: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
    };
    return map[status] || map.draft;
};

const filterForm = ref({
    direction: props.filters?.direction || 'all',
    status: props.filters?.status || 'all',
    category: props.filters?.category || 'all',
    search: props.filters?.search || '',
});

const applyFilters = () => {
    router.get(route('front-office.correspondence.index'), filterForm.value, {
        preserveState: true,
        preserveScroll: true,
    });
};

const setDirectionTab = (dir) => {
    filterForm.value.direction = dir;
    applyFilters();
};

const resetFilters = () => {
    filterForm.value = { direction: 'all', status: 'all', category: 'all', search: '' };
    applyFilters();
};

const exportAgendaUrl = computed(() => route('front-office.correspondence.export-pdf', { direction: filterForm.value.direction }));

// Modal Tambah Surat
const showCreateModal = ref(false);
const createForm = useForm({
    direction: 'outbound',
    category: 'keterangan_siswa',
    reference_number: '',
    subject: '',
    counterparty_name: '',
    letter_date: new Date().toISOString().slice(0, 10),
    received_date: '',
    body: '',
    priority: 'normal',
    student_id: '',
    signer_name: props.schoolInfo?.principal_name || '',
    signer_title: 'Kepala Sekolah',
    attachment: null,
});

const applyTemplate = () => {
    if (createForm.direction !== 'outbound') return;
    if (createForm.category === 'keterangan_siswa') {
        createForm.subject = 'Surat Keterangan Siswa Aktif';
        createForm.body = 'Yang bertanda tangan di bawah ini menerangkan bahwa nama siswa tersebut di atas benar tercatat sebagai peserta didik aktif pada tahun ajaran berjalan dan berkelakuan baik.\n\nDemikian surat keterangan ini dibuat untuk dapat dipergunakan sebagaimana mestinya.';
    } else if (createForm.category === 'surat_tugas') {
        createForm.subject = 'Surat Tugas Kegiatan';
        createForm.body = 'Kepala Sekolah menugaskan kepada nama yang tercantum untuk melaksanakan tugas resmi sekolah sesuai jadwal yang ditetapkan serta melaporkan hasilnya setelah kegiatan selesai.';
    } else if (createForm.category === 'undangan') {
        createForm.subject = 'Undangan Resmi';
        createForm.body = 'Dengan hormat, kami mengundang Bapak/Ibu untuk hadir pada kegiatan resmi sekolah yang akan dilaksanakan sesuai jadwal terlampir. Atas perhatian dan kehadirannya kami ucapkan terima kasih.';
    }
};

const submitCreate = () => {
    createForm.post(route('front-office.correspondence.store'), {
        forceFormData: true,
        preserveScroll: true,
        onSuccess: () => {
            showCreateModal.value = false;
            createForm.reset('reference_number', 'subject', 'counterparty_name', 'body', 'student_id', 'attachment');
        },
    });
};

// Modal Disposisi
const activeLetter = ref(null);
const showDisposeModal = ref(false);
const disposeForm = useForm({
    disposition_to_user_id: '',
    disposition_note: '',
    mark_completed: false,
});

const openDisposeModal = (letter) => {
    activeLetter.value = letter;
    disposeForm.disposition_to_user_id = letter.disposition_to_user_id || '';
    disposeForm.disposition_note = letter.disposition_note || '';
    disposeForm.mark_completed = letter.status === 'archived';
    showDisposeModal.value = true;
};

const submitDispose = () => {
    if (!activeLetter.value) return;
    disposeForm.post(route('front-office.correspondence.dispose', activeLetter.value.id), {
        preserveScroll: true,
        onSuccess: () => {
            showDisposeModal.value = false;
            activeLetter.value = null;
        },
    });
};

const approveLetter = (letter) => {
    if (!confirm(`Setujui & verifikasi surat "${letter.reference_number}"?`)) return;
    router.post(route('front-office.correspondence.approve', letter.id), {}, { preserveScroll: true });
};

const deleteLetter = (letter) => {
    if (!confirm(`Hapus arsip surat "${letter.reference_number}"?`)) return;
    router.delete(route('front-office.correspondence.destroy', letter.id), { preserveScroll: true });
};

const copiedToken = ref('');
const copyVerifyLink = async (token) => {
    try {
        await navigator.clipboard.writeText(route('correspondence.verify', token));
        copiedToken.value = token;
        setTimeout(() => { copiedToken.value = ''; }, 1800);
    } catch {
        // ignore clipboard error
    }
};
</script>

<template>
    <Head title="Persuratan Digital & Verifikasi QR" />

    <div class="min-h-screen bg-slate-50 font-sans text-slate-800 flex">
        <Sidebar sectionTitle="Operasional Sekolah" />

        <div class="flex-1 lg:pl-64 flex flex-col min-w-0">
            <header class="h-auto min-h-16 py-3 border-b border-slate-200 bg-white sticky top-0 z-30 px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 shadow-sm">
                <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100 flex items-center justify-center shrink-0">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                    </div>
                    <div>
                        <h1 class="text-lg font-bold text-slate-900 leading-tight">Persuratan Digital &amp; Verifikasi QR</h1>
                        <p class="text-xs text-slate-500">Buku agenda surat masuk/keluar, disposisi, arsip privat, dan verifikasi keaslian dokumen.</p>
                    </div>
                </div>
                <div class="flex flex-wrap items-center gap-2">
                    <a :href="exportAgendaUrl" target="_blank" class="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold">
                        Cetak Buku Agenda PDF
                    </a>
                    <button type="button" @click="showCreateModal = true" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm">
                        + Catat / Buat Surat
                    </button>
                </div>
            </header>

            <main class="flex-1 p-4 sm:p-6 space-y-6 max-w-7xl w-full mx-auto">
                <div v-if="flashStatus" class="rounded-2xl border border-emerald-200 bg-emerald-50 text-emerald-800 px-4 py-3 text-xs font-bold">
                    {{ flashStatus }}
                </div>

                <!-- 5 KPI Cards -->
                <div class="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Total Arsip</div>
                        <div class="text-2xl font-bold text-slate-900 mt-1">{{ stats.total }}</div>
                    </div>
                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Surat Masuk</div>
                        <div class="text-2xl font-bold text-sky-600 mt-1">{{ stats.inbound }}</div>
                    </div>
                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Surat Keluar</div>
                        <div class="text-2xl font-bold text-indigo-600 mt-1">{{ stats.outbound }}</div>
                    </div>
                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Menunggu Acc</div>
                        <div class="text-2xl font-bold text-amber-600 mt-1">{{ stats.pending_approval }}</div>
                    </div>
                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Terverifikasi</div>
                        <div class="text-2xl font-bold text-emerald-600 mt-1">{{ stats.approved }}</div>
                    </div>
                </div>

                <!-- Tabs + Filter Bar -->
                <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
                    <div class="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-bold">
                        <button type="button" @click="setDirectionTab('all')" :class="['px-3.5 py-1.5 rounded-lg transition', filterForm.direction === 'all' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600']">Semua</button>
                        <button type="button" @click="setDirectionTab('inbound')" :class="['px-3.5 py-1.5 rounded-lg transition', filterForm.direction === 'inbound' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600']">Surat Masuk</button>
                        <button type="button" @click="setDirectionTab('outbound')" :class="['px-3.5 py-1.5 rounded-lg transition', filterForm.direction === 'outbound' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600']">Surat Keluar</button>
                    </div>
                    <form @submit.prevent="applyFilters" class="flex flex-wrap items-center gap-2 text-xs">
                        <select v-model="filterForm.status" @change="applyFilters" class="rounded-xl border-slate-300 text-xs">
                            <option value="all">Semua Status</option>
                            <option value="pending_approval">Menunggu Acc</option>
                            <option value="approved">Disetujui</option>
                            <option value="dispatched">Didisposisikan</option>
                            <option value="archived">Diarsipkan</option>
                        </select>
                        <input v-model="filterForm.search" type="text" placeholder="Cari nomor, perihal, kode..." class="rounded-xl border-slate-300 text-xs w-52" />
                        <button type="submit" class="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold">Cari</button>
                        <button type="button" @click="resetFilters" class="px-3 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-semibold">Reset</button>
                    </form>
                </div>

                <!-- Tabel Data -->
                <div class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                    <div class="overflow-x-auto">
                        <table class="w-full text-left border-collapse">
                            <thead class="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                                <tr>
                                    <th class="py-3 px-4">Nomor &amp; Tanggal</th>
                                    <th class="py-3 px-4">Perihal &amp; Kategori</th>
                                    <th class="py-3 px-4">Pengirim / Tujuan</th>
                                    <th class="py-3 px-4 text-center">Status</th>
                                    <th class="py-3 px-4 text-center">Verifikasi</th>
                                    <th class="py-3 px-4 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-slate-100 text-xs">
                                <tr v-for="l in letters.data" :key="l.id" class="hover:bg-slate-50/70">
                                    <td class="py-3 px-4 whitespace-nowrap">
                                        <div class="font-mono font-bold text-slate-900">{{ l.reference_number }}</div>
                                        <div class="text-[11px] text-slate-500">{{ l.direction === 'inbound' ? 'Masuk' : 'Keluar' }} &bull; {{ l.letter_date?.slice(0, 10) }}</div>
                                    </td>
                                    <td class="py-3 px-4">
                                        <div class="font-bold text-slate-900">{{ l.subject }}</div>
                                        <div class="text-[11px] text-slate-500">{{ categoryLabels[l.category] || l.category }}</div>
                                        <div v-if="l.disposition_to" class="text-[11px] text-sky-700 mt-0.5">Disposisi ke: {{ l.disposition_to.name }}</div>
                                    </td>
                                    <td class="py-3 px-4 text-slate-700">{{ l.counterparty_name }}</td>
                                    <td class="py-3 px-4 text-center">
                                        <span :class="['px-2.5 py-0.5 rounded-full text-[10px] font-bold border', statusBadge(l.status).cls]">
                                            {{ statusBadge(l.status).label }}
                                        </span>
                                    </td>
                                    <td class="py-3 px-4 text-center whitespace-nowrap">
                                        <button type="button" @click="copyVerifyLink(l.verification_token)" class="font-mono text-[11px] font-bold text-teal-700 hover:underline">
                                            {{ copiedToken === l.verification_token ? 'Disalin!' : l.verification_token }}
                                        </button>
                                    </td>
                                    <td class="py-3 px-4 text-right whitespace-nowrap space-x-1.5">
                                        <button v-if="l.direction === 'outbound' && l.status === 'pending_approval'" type="button" @click="approveLetter(l)" class="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold">Acc</button>
                                        <button v-if="l.direction === 'inbound'" type="button" @click="openDisposeModal(l)" class="px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 font-bold">Disposisi</button>
                                        <a :href="route('front-office.correspondence.pdf', l.id)" target="_blank" class="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold">PDF</a>
                                        <a v-if="l.attachment_path" :href="route('front-office.correspondence.attachment', l.id)" class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold">Lampiran</a>
                                        <button type="button" @click="deleteLetter(l)" class="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold">Hapus</button>
                                    </td>
                                </tr>
                                <tr v-if="!letters.data.length">
                                    <td colspan="6" class="py-12 text-center text-slate-400">Belum ada arsip surat yang cocok dengan filter.</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>
        </div>

        <!-- Modal Tambah / Buat Surat -->
        <div v-if="showCreateModal" class="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
            <div class="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-4">
                <div class="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h2 class="text-base font-bold text-slate-900">Catat Surat Masuk / Buat Surat Keluar</h2>
                    <button type="button" @click="showCreateModal = false" class="text-slate-400 hover:text-slate-700 font-bold">&times;</button>
                </div>

                <form @submit.prevent="submitCreate" class="space-y-3 text-xs">
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label class="font-bold text-slate-700 block mb-1">Arah Surat</label>
                            <select v-model="createForm.direction" class="w-full rounded-xl border-slate-300 text-xs">
                                <option value="outbound">Surat Keluar (Resmi Sekolah)</option>
                                <option value="inbound">Surat Masuk (Arsip &amp; Disposisi)</option>
                            </select>
                        </div>
                        <div>
                            <label class="font-bold text-slate-700 block mb-1">Kategori</label>
                            <select v-model="createForm.category" @change="applyTemplate" class="w-full rounded-xl border-slate-300 text-xs">
                                <option v-for="(label, val) in categoryLabels" :key="val" :value="val">{{ label }}</option>
                            </select>
                        </div>
                    </div>

                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label class="font-bold text-slate-700 block mb-1">Nomor Surat <span class="font-normal text-slate-400">(kosong = otomatis)</span></label>
                            <input v-model="createForm.reference_number" type="text" placeholder="001/SKET/XII/2026" class="w-full rounded-xl border-slate-300 text-xs font-mono" />
                        </div>
                        <div>
                            <label class="font-bold text-slate-700 block mb-1">Tanggal Surat</label>
                            <input v-model="createForm.letter_date" type="date" required class="w-full rounded-xl border-slate-300 text-xs" />
                        </div>
                    </div>

                    <div>
                        <label class="font-bold text-slate-700 block mb-1">Perihal</label>
                        <input v-model="createForm.subject" type="text" required placeholder="Contoh: Surat Keterangan Siswa Aktif" class="w-full rounded-xl border-slate-300 text-xs" />
                    </div>

                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label class="font-bold text-slate-700 block mb-1">{{ createForm.direction === 'inbound' ? 'Instansi / Pengirim' : 'Tujuan Surat' }}</label>
                            <input v-model="createForm.counterparty_name" type="text" required class="w-full rounded-xl border-slate-300 text-xs" />
                        </div>
                        <div>
                            <label class="font-bold text-slate-700 block mb-1">Prioritas</label>
                            <select v-model="createForm.priority" class="w-full rounded-xl border-slate-300 text-xs">
                                <option value="normal">Normal</option>
                                <option value="important">Penting</option>
                                <option value="urgent">Segera / Mendesak</option>
                            </select>
                        </div>
                    </div>

                    <div v-if="createForm.direction === 'outbound'" class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label class="font-bold text-slate-700 block mb-1">Tautkan Siswa (opsional)</label>
                            <select v-model="createForm.student_id" class="w-full rounded-xl border-slate-300 text-xs">
                                <option value="">-- Tidak terkait siswa --</option>
                                <option v-for="s in students" :key="s.id" :value="s.id">{{ s.name }} ({{ s.classroom }})</option>
                            </select>
                        </div>
                        <div>
                            <label class="font-bold text-slate-700 block mb-1">Penandatangan</label>
                            <input v-model="createForm.signer_name" type="text" class="w-full rounded-xl border-slate-300 text-xs" />
                        </div>
                    </div>

                    <div>
                        <label class="font-bold text-slate-700 block mb-1">Isi / Ringkasan Surat</label>
                        <textarea v-model="createForm.body" rows="4" class="w-full rounded-xl border-slate-300 text-xs"></textarea>
                    </div>

                    <div>
                        <label class="font-bold text-slate-700 block mb-1">Lampiran Scan PDF/Gambar (opsional, maks 5 MB)</label>
                        <input type="file" accept=".pdf,.jpg,.jpeg,.png,.webp" @change="(e) => createForm.attachment = e.target.files[0] || null" class="w-full text-xs" />
                    </div>

                    <div class="flex justify-end gap-2 pt-2 border-t border-slate-100">
                        <button type="button" @click="showCreateModal = false" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-bold">Batal</button>
                        <button type="submit" :disabled="createForm.processing" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold">
                            {{ createForm.processing ? 'Menyimpan...' : 'Simpan Surat' }}
                        </button>
                    </div>
                </form>
            </div>
        </div>

        <!-- Modal Disposisi -->
        <div v-if="showDisposeModal" class="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
            <div class="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md p-6 space-y-4">
                <div class="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h2 class="text-sm font-bold text-slate-900">Disposisi Surat Masuk</h2>
                    <button type="button" @click="showDisposeModal = false" class="text-slate-400 hover:text-slate-700 font-bold">&times;</button>
                </div>
                <form @submit.prevent="submitDispose" class="space-y-3 text-xs">
                    <div>
                        <label class="font-bold text-slate-700 block mb-1">Diteruskan Kepada</label>
                        <select v-model="disposeForm.disposition_to_user_id" required class="w-full rounded-xl border-slate-300 text-xs">
                            <option value="">-- Pilih Pejabat / Pegawai --</option>
                            <option v-for="u in staffList" :key="u.id" :value="u.id">{{ u.name }}</option>
                        </select>
                    </div>
                    <div>
                        <label class="font-bold text-slate-700 block mb-1">Catatan Disposisi</label>
                        <textarea v-model="disposeForm.disposition_note" rows="3" class="w-full rounded-xl border-slate-300 text-xs" placeholder="Mohon ditindaklanjuti sesuai jadwal..."></textarea>
                    </div>
                    <label class="flex items-center gap-2 text-slate-700 font-semibold">
                        <input type="checkbox" v-model="disposeForm.mark_completed" class="rounded border-slate-300 text-indigo-600" />
                        Tandai selesai &amp; arsipkan
                    </label>
                    <div class="flex justify-end gap-2 pt-2">
                        <button type="button" @click="showDisposeModal = false" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-bold">Batal</button>
                        <button type="submit" :disabled="disposeForm.processing" class="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold">Kirim Disposisi</button>
                    </div>
                </form>
            </div>
        </div>
    </div>
</template>
