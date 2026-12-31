<script setup>
import { ref } from 'vue';
import { Head, useForm, router } from '@inertiajs/vue3';
import Sidebar from '@/Components/Sidebar.vue';

const props = defineProps({
    assets: Object,
    loans: { type: Array, default: () => [] },
    bookableAssets: { type: Array, default: () => [] },
    stats: Object,
    filters: Object,
    flashStatus: String,
});

const activeTab = ref('assets'); // assets | loans

const categoryLabels = {
    elektronik: 'Elektronik / IT',
    mebel: 'Mebel / Furnitur',
    lab: 'Alat Laboratorium',
    ruangan: 'Ruangan / Aula',
    olahraga: 'Olahraga',
    atk: 'ATK / Habis Pakai',
    lainnya: 'Lainnya',
};

const conditionBadge = (cond) => {
    const map = {
        baik: { label: 'Baik', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
        rusak_ringan: { label: 'Rusak Ringan', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
        rusak_berat: { label: 'Rusak Berat', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
    };
    return map[cond] || map.baik;
};

const loanBadge = (status) => {
    const map = {
        pending: { label: 'Menunggu', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
        approved: { label: 'Disetujui', cls: 'bg-sky-50 text-sky-700 border-sky-200' },
        rejected: { label: 'Ditolak', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
        returned: { label: 'Dikembalikan', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    };
    return map[status] || map.pending;
};

const formatRupiah = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Number(n || 0));

const filterForm = ref({
    category: props.filters?.category || 'all',
    condition: props.filters?.condition || 'all',
    search: props.filters?.search || '',
});

const applyFilters = () => {
    router.get(route('front-office.facilities.index'), filterForm.value, { preserveState: true, preserveScroll: true });
};

// Modal Tambah Aset
const showAssetModal = ref(false);
const assetForm = useForm({
    asset_code: '',
    name: '',
    category: 'elektronik',
    location: '',
    condition: 'baik',
    quantity: 1,
    funding_source: 'BOS',
    purchase_year: new Date().getFullYear(),
    purchase_price: 0,
    is_bookable: false,
    notes: '',
});

const submitAsset = () => {
    assetForm.post(route('front-office.facilities.assets.store'), {
        preserveScroll: true,
        onSuccess: () => {
            showAssetModal.value = false;
            assetForm.reset('asset_code', 'name', 'location', 'notes');
            assetForm.quantity = 1;
            assetForm.purchase_price = 0;
        },
    });
};

const deleteAsset = (asset) => {
    if (!confirm(`Hapus aset "${asset.name}"?`)) return;
    router.delete(route('front-office.facilities.assets.destroy', asset.id), { preserveScroll: true });
};

// Modal Pinjam Ruang/Alat
const showLoanModal = ref(false);
const loanForm = useForm({
    asset_id: '',
    quantity: 1,
    start_at: '',
    end_at: '',
    purpose: '',
});

const submitLoan = () => {
    loanForm.post(route('front-office.facilities.loans.store'), {
        preserveScroll: true,
        onSuccess: () => {
            showLoanModal.value = false;
            activeTab.value = 'loans';
            loanForm.reset('asset_id', 'start_at', 'end_at', 'purpose');
        },
    });
};

const approveLoan = (id) => router.post(route('front-office.facilities.loans.approve', id), {}, { preserveScroll: true });
const rejectLoan = (id) => router.post(route('front-office.facilities.loans.reject', id), {}, { preserveScroll: true });

// Modal Pengembalian
const returnTarget = ref(null);
const returnForm = useForm({ return_condition: 'baik', return_notes: '' });
const openReturnModal = (loan) => {
    returnTarget.value = loan;
    returnForm.return_condition = 'baik';
    returnForm.return_notes = '';
};
const submitReturn = () => {
    if (!returnTarget.value) return;
    returnForm.post(route('front-office.facilities.loans.return', returnTarget.value.id), {
        preserveScroll: true,
        onSuccess: () => { returnTarget.value = null; },
    });
};
</script>

<template>
    <Head title="Sarpras, Inventaris & Peminjaman Ruang" />

    <div class="min-h-screen bg-slate-50 font-sans text-slate-800 flex">
        <Sidebar sectionTitle="Operasional Sekolah" />

        <div class="flex-1 lg:pl-64 flex flex-col min-w-0">
            <header class="h-auto min-h-16 py-3 border-b border-slate-200 bg-white sticky top-0 z-30 px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 shadow-sm">
                <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 border border-amber-100 flex items-center justify-center shrink-0">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                        </svg>
                    </div>
                    <div>
                        <h1 class="text-lg font-bold text-slate-900 leading-tight">Sarpras &amp; Inventaris</h1>
                        <p class="text-xs text-slate-500">Pendataan aset BOS/Yayasan, status kerusakan, dan peminjaman ruang/alat anti-bentrok.</p>
                    </div>
                </div>
                <div class="flex flex-wrap items-center gap-2">
                    <a :href="route('front-office.facilities.export-pdf')" target="_blank" class="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold">
                        Cetak PDF Audit
                    </a>
                    <button type="button" @click="showLoanModal = true" class="px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold">
                        + Pinjam Ruang/Alat
                    </button>
                    <button type="button" @click="showAssetModal = true" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold">
                        + Tambah Aset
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
                        <div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Jenis Aset</div>
                        <div class="text-2xl font-bold text-slate-900 mt-1">{{ stats.total_assets }}</div>
                    </div>
                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Total Unit</div>
                        <div class="text-2xl font-bold text-indigo-600 mt-1">{{ stats.total_units }}</div>
                    </div>
                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Perlu Perbaikan</div>
                        <div class="text-2xl font-bold text-rose-600 mt-1">{{ stats.damaged }}</div>
                    </div>
                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Peminjaman Aktif</div>
                        <div class="text-2xl font-bold text-sky-600 mt-1">{{ stats.active_loans }}</div>
                    </div>
                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Nilai Perolehan</div>
                        <div class="text-base font-bold text-emerald-700 mt-2 truncate">{{ formatRupiah(stats.total_value) }}</div>
                    </div>
                </div>

                <!-- Tabs -->
                <div class="inline-flex rounded-xl bg-slate-200/70 p-1 text-xs font-bold">
                    <button type="button" @click="activeTab = 'assets'" :class="['px-4 py-1.5 rounded-lg transition', activeTab === 'assets' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600']">
                        Inventaris Aset ({{ stats.total_assets }})
                    </button>
                    <button type="button" @click="activeTab = 'loans'" :class="['px-4 py-1.5 rounded-lg transition', activeTab === 'loans' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600']">
                        Peminjaman Ruang &amp; Alat ({{ loans.length }})
                    </button>
                </div>

                <!-- Tab 1: Aset -->
                <div v-if="activeTab === 'assets'" class="space-y-4">
                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <form @submit.prevent="applyFilters" class="flex flex-wrap items-center gap-2 text-xs">
                            <select v-model="filterForm.category" @change="applyFilters" class="rounded-xl border-slate-300 text-xs">
                                <option value="all">Semua Kategori</option>
                                <option v-for="(label, val) in categoryLabels" :key="val" :value="val">{{ label }}</option>
                            </select>
                            <select v-model="filterForm.condition" @change="applyFilters" class="rounded-xl border-slate-300 text-xs">
                                <option value="all">Semua Kondisi</option>
                                <option value="baik">Baik</option>
                                <option value="rusak_ringan">Rusak Ringan</option>
                                <option value="rusak_berat">Rusak Berat</option>
                            </select>
                            <input v-model="filterForm.search" type="text" placeholder="Cari kode, nama barang, lokasi..." class="rounded-xl border-slate-300 text-xs flex-1 min-w-[200px]" />
                            <button type="submit" class="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold">Filter</button>
                        </form>
                    </div>

                    <div class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                        <div class="overflow-x-auto">
                            <table class="w-full text-left border-collapse">
                                <thead class="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                                    <tr>
                                        <th class="py-3 px-4">Kode &amp; Nama Aset</th>
                                        <th class="py-3 px-4">Kategori &amp; Lokasi</th>
                                        <th class="py-3 px-4 text-center">Jml</th>
                                        <th class="py-3 px-4 text-center">Kondisi</th>
                                        <th class="py-3 px-4 text-right">Nilai</th>
                                        <th class="py-3 px-4 text-right">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody class="divide-y divide-slate-100 text-xs">
                                    <tr v-for="a in assets.data" :key="a.id" class="hover:bg-slate-50/70">
                                        <td class="py-3 px-4">
                                            <div class="font-bold text-slate-900">{{ a.name }}</div>
                                            <div class="font-mono text-[11px] text-slate-500">{{ a.asset_code }} <span v-if="a.is_bookable" class="ml-1 text-sky-600 font-sans font-semibold">&bull; Dapat Dipinjam</span></div>
                                        </td>
                                        <td class="py-3 px-4">
                                            <div>{{ categoryLabels[a.category] || a.category }}</div>
                                            <div class="text-[11px] text-slate-500">{{ a.location || '-' }} &bull; {{ a.funding_source || '-' }}</div>
                                        </td>
                                        <td class="py-3 px-4 text-center font-bold">{{ a.quantity }}</td>
                                        <td class="py-3 px-4 text-center">
                                            <span :class="['px-2.5 py-0.5 rounded-full text-[10px] font-bold border', conditionBadge(a.condition).cls]">
                                                {{ conditionBadge(a.condition).label }}
                                            </span>
                                        </td>
                                        <td class="py-3 px-4 text-right font-mono">{{ formatRupiah(a.purchase_price) }}</td>
                                        <td class="py-3 px-4 text-right whitespace-nowrap">
                                            <button type="button" @click="deleteAsset(a)" class="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold">Hapus</button>
                                        </td>
                                    </tr>
                                    <tr v-if="!assets.data.length">
                                        <td colspan="6" class="py-12 text-center text-slate-400">Belum ada aset sarpras terdaftar.</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <!-- Tab 2: Peminjaman -->
                <div v-else class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                    <div class="overflow-x-auto">
                        <table class="w-full text-left border-collapse">
                            <thead class="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                                <tr>
                                    <th class="py-3 px-4">Ruang / Alat</th>
                                    <th class="py-3 px-4">Peminjam &amp; Keperluan</th>
                                    <th class="py-3 px-4">Jadwal Pakai</th>
                                    <th class="py-3 px-4 text-center">Status</th>
                                    <th class="py-3 px-4 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-slate-100 text-xs">
                                <tr v-for="l in loans" :key="l.id" class="hover:bg-slate-50/70">
                                    <td class="py-3 px-4">
                                        <div class="font-bold text-slate-900">{{ l.asset?.name || '-' }}</div>
                                        <div class="text-[11px] text-slate-500">{{ l.asset?.asset_code }} &bull; Qty: {{ l.quantity }}</div>
                                    </td>
                                    <td class="py-3 px-4">
                                        <div class="font-semibold text-slate-800">{{ l.borrower?.name || '-' }}</div>
                                        <div class="text-[11px] text-slate-500">{{ l.purpose }}</div>
                                    </td>
                                    <td class="py-3 px-4 font-mono text-[11px] text-slate-600">
                                        <div>{{ l.start_at?.slice(0, 16).replace('T', ' ') }}</div>
                                        <div>s.d. {{ l.end_at?.slice(0, 16).replace('T', ' ') }}</div>
                                    </td>
                                    <td class="py-3 px-4 text-center">
                                        <span :class="['px-2.5 py-0.5 rounded-full text-[10px] font-bold border', loanBadge(l.status).cls]">
                                            {{ loanBadge(l.status).label }}
                                        </span>
                                    </td>
                                    <td class="py-3 px-4 text-right whitespace-nowrap space-x-1.5">
                                        <button v-if="l.status === 'pending'" type="button" @click="approveLoan(l.id)" class="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold">Setujui</button>
                                        <button v-if="l.status === 'pending'" type="button" @click="rejectLoan(l.id)" class="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold">Tolak</button>
                                        <button v-if="l.status === 'approved'" type="button" @click="openReturnModal(l)" class="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold">Kembalikan</button>
                                    </td>
                                </tr>
                                <tr v-if="!loans.length">
                                    <td colspan="5" class="py-12 text-center text-slate-400">Belum ada riwayat peminjaman ruang atau alat.</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>
        </div>

        <!-- Modal Tambah Aset -->
        <div v-if="showAssetModal" class="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
            <div class="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-xl max-h-[90vh] overflow-y-auto p-6 space-y-4">
                <div class="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h2 class="text-base font-bold text-slate-900">Tambah Aset / Ruangan</h2>
                    <button type="button" @click="showAssetModal = false" class="text-slate-400 hover:text-slate-700 font-bold">&times;</button>
                </div>
                <form @submit.prevent="submitAsset" class="space-y-3 text-xs">
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label class="font-bold text-slate-700 block mb-1">Kode Aset <span class="font-normal text-slate-400">(kosong = otomatis)</span></label>
                            <input v-model="assetForm.asset_code" type="text" placeholder="AST-2026-0001" class="w-full rounded-xl border-slate-300 text-xs font-mono" />
                        </div>
                        <div>
                            <label class="font-bold text-slate-700 block mb-1">Kategori</label>
                            <select v-model="assetForm.category" class="w-full rounded-xl border-slate-300 text-xs">
                                <option v-for="(label, val) in categoryLabels" :key="val" :value="val">{{ label }}</option>
                            </select>
                        </div>
                    </div>
                    <div>
                        <label class="font-bold text-slate-700 block mb-1">Nama Barang / Ruangan</label>
                        <input v-model="assetForm.name" type="text" required placeholder="Contoh: Proyektor Epson Lab Komputer" class="w-full rounded-xl border-slate-300 text-xs" />
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                            <label class="font-bold text-slate-700 block mb-1">Lokasi</label>
                            <input v-model="assetForm.location" type="text" placeholder="Lab RPL 1" class="w-full rounded-xl border-slate-300 text-xs" />
                        </div>
                        <div>
                            <label class="font-bold text-slate-700 block mb-1">Jumlah</label>
                            <input v-model.number="assetForm.quantity" type="number" min="1" required class="w-full rounded-xl border-slate-300 text-xs" />
                        </div>
                        <div>
                            <label class="font-bold text-slate-700 block mb-1">Kondisi</label>
                            <select v-model="assetForm.condition" class="w-full rounded-xl border-slate-300 text-xs">
                                <option value="baik">Baik</option>
                                <option value="rusak_ringan">Rusak Ringan</option>
                                <option value="rusak_berat">Rusak Berat</option>
                            </select>
                        </div>
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                            <label class="font-bold text-slate-700 block mb-1">Sumber Dana</label>
                            <select v-model="assetForm.funding_source" class="w-full rounded-xl border-slate-300 text-xs">
                                <option value="BOS">BOS</option>
                                <option value="Yayasan">Yayasan</option>
                                <option value="Komite">Komite</option>
                                <option value="Hibah">Hibah</option>
                            </select>
                        </div>
                        <div>
                            <label class="font-bold text-slate-700 block mb-1">Tahun</label>
                            <input v-model.number="assetForm.purchase_year" type="number" min="1990" max="2100" class="w-full rounded-xl border-slate-300 text-xs" />
                        </div>
                        <div>
                            <label class="font-bold text-slate-700 block mb-1">Harga Perolehan (Rp)</label>
                            <input v-model.number="assetForm.purchase_price" type="number" min="0" class="w-full rounded-xl border-slate-300 text-xs" />
                        </div>
                    </div>
                    <label class="flex items-center gap-2 font-semibold text-slate-700">
                        <input v-model="assetForm.is_bookable" type="checkbox" class="rounded border-slate-300 text-indigo-600" />
                        Izinkan aset/ruangan ini dipinjam lewat menu peminjaman
                    </label>
                    <div class="flex justify-end gap-2 pt-2 border-t border-slate-100">
                        <button type="button" @click="showAssetModal = false" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-bold">Batal</button>
                        <button type="submit" :disabled="assetForm.processing" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold">Simpan Aset</button>
                    </div>
                </form>
            </div>
        </div>

        <!-- Modal Pinjam -->
        <div v-if="showLoanModal" class="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
            <div class="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md p-6 space-y-4">
                <div class="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h2 class="text-sm font-bold text-slate-900">Ajukan Peminjaman Ruang / Alat</h2>
                    <button type="button" @click="showLoanModal = false" class="text-slate-400 hover:text-slate-700 font-bold">&times;</button>
                </div>
                <form @submit.prevent="submitLoan" class="space-y-3 text-xs">
                    <div>
                        <label class="font-bold text-slate-700 block mb-1">Pilih Aset / Ruangan</label>
                        <select v-model="loanForm.asset_id" required class="w-full rounded-xl border-slate-300 text-xs">
                            <option value="">-- Pilih yang tersedia --</option>
                            <option v-for="b in bookableAssets" :key="b.id" :value="b.id">{{ b.name }} ({{ b.asset_code }})</option>
                        </select>
                    </div>
                    <div v-if="loanForm.errors.start_at" class="rounded-lg bg-rose-50 border border-rose-200 p-2 text-rose-700 font-bold">{{ loanForm.errors.start_at }}</div>
                    <div class="grid grid-cols-2 gap-3">
                        <div>
                            <label class="font-bold text-slate-700 block mb-1">Mulai</label>
                            <input v-model="loanForm.start_at" type="datetime-local" required class="w-full rounded-xl border-slate-300 text-xs" />
                        </div>
                        <div>
                            <label class="font-bold text-slate-700 block mb-1">Selesai</label>
                            <input v-model="loanForm.end_at" type="datetime-local" required class="w-full rounded-xl border-slate-300 text-xs" />
                        </div>
                    </div>
                    <div>
                        <label class="font-bold text-slate-700 block mb-1">Keperluan</label>
                        <input v-model="loanForm.purpose" type="text" required placeholder="Contoh: Rapat MGMP / Praktikum Jaringan" class="w-full rounded-xl border-slate-300 text-xs" />
                    </div>
                    <div class="flex justify-end gap-2 pt-2">
                        <button type="button" @click="showLoanModal = false" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-bold">Batal</button>
                        <button type="submit" :disabled="loanForm.processing" class="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold">Ajukan Pinjam</button>
                    </div>
                </form>
            </div>
        </div>

        <!-- Modal Pengembalian -->
        <div v-if="returnTarget" class="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
            <div class="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md p-6 space-y-4">
                <div class="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h2 class="text-sm font-bold text-slate-900">Catat Pengembalian Aset</h2>
                    <button type="button" @click="returnTarget = null" class="text-slate-400 hover:text-slate-700 font-bold">&times;</button>
                </div>
                <form @submit.prevent="submitReturn" class="space-y-3 text-xs">
                    <div>
                        <label class="font-bold text-slate-700 block mb-1">Kondisi Saat Dikembalikan</label>
                        <select v-model="returnForm.return_condition" class="w-full rounded-xl border-slate-300 text-xs">
                            <option value="baik">Baik</option>
                            <option value="rusak_ringan">Rusak Ringan (otomatis perbarui status aset)</option>
                            <option value="rusak_berat">Rusak Berat (otomatis perbarui status aset)</option>
                        </select>
                    </div>
                    <div>
                        <label class="font-bold text-slate-700 block mb-1">Catatan</label>
                        <textarea v-model="returnForm.return_notes" rows="2" class="w-full rounded-xl border-slate-300 text-xs"></textarea>
                    </div>
                    <div class="flex justify-end gap-2 pt-2">
                        <button type="button" @click="returnTarget = null" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-bold">Batal</button>
                        <button type="submit" :disabled="returnForm.processing" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold">Simpan Pengembalian</button>
                    </div>
                </form>
            </div>
        </div>
    </div>
</template>
