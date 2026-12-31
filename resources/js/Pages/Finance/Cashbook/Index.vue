<script setup>
import { computed, ref } from 'vue';
import { Head, router, useForm } from '@inertiajs/vue3';
import Sidebar from '@/Components/Sidebar.vue';

const props = defineProps({
    filters: Object,
    summary: Object,
    balanceSheet: Object,
    categoryBreakdown: Object,
    entries: Array,
    categories: Array,
    flashStatus: String,
});

const activeTab = ref('cashbook'); // cashbook | balance
const showTrxModal = ref(false);
const showCategoryModal = ref(false);
const editingTrx = ref(null);
const pdfLoading = ref(false);
const pdfError = ref('');

const filterState = ref({
    start_date: props.filters?.start_date || '',
    end_date: props.filters?.end_date || '',
    type: props.filters?.type || 'all',
    category_id: props.filters?.category_id || '',
    search: props.filters?.search || '',
    include_auto: props.filters?.include_auto ? '1' : '0',
});

const trxForm = useForm({
    type: 'expense',
    category_id: '',
    transaction_date: props.filters?.end_date || new Date().toISOString().slice(0, 10),
    amount: '',
    payment_method: 'cash',
    counterparty: '',
    description: '',
    proof: null,
});

const categoryForm = useForm({
    name: '',
    type: 'expense',
    code: '',
    description: '',
});

const filteredCategoriesForForm = computed(() =>
    (props.categories || []).filter((c) => c.type === trxForm.type)
);

const formatRupiah = (value) => {
    const num = Number(value || 0);
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(num);
};

const applyFilters = () => {
    router.get(route('finance.cashbook.index'), filterState.value, {
        preserveState: true,
        preserveScroll: true,
        replace: true,
    });
};

const buildQueryString = () => {
    const params = new URLSearchParams();
    Object.entries(filterState.value).forEach(([k, v]) => {
        if (v !== '' && v !== null && v !== undefined) {
            params.set(k, String(v));
        }
    });
    return params.toString();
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

const downloadPdf = async () => {
    if (pdfLoading.value) return;
    pdfLoading.value = true;
    pdfError.value = '';
    try {
        const base = toSameOriginPath(route('finance.cashbook.export-pdf'));
        const url = `${base}?${buildQueryString()}`;
        const response = await fetch(url, {
            method: 'GET',
            credentials: 'same-origin',
            headers: {
                Accept: 'application/json, application/pdf',
                'X-Requested-With': 'XMLHttpRequest',
            },
        });
        const contentType = response.headers.get('content-type') || '';
        if (!response.ok || !contentType.includes('pdf')) {
            const errJson = await response.json().catch(() => ({}));
            throw new Error(errJson?.message || 'Gagal mengunduh laporan PDF.');
        }
        const blob = await response.blob();
        const disposition = response.headers.get('content-disposition') || '';
        const match = disposition.match(/filename="?([^"]+)"?/i);
        const filename = match?.[1] || 'Laporan_Kas_Neraca.pdf';
        const objectUrl = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = objectUrl;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    } catch (err) {
        pdfError.value = err?.message || 'Terjadi kesalahan saat membuat PDF.';
    } finally {
        pdfLoading.value = false;
    }
};

const csvUrl = computed(() => `${toSameOriginPath(route('finance.cashbook.export-csv'))}?${buildQueryString()}`);

const openCreateModal = (type = 'expense') => {
    editingTrx.value = null;
    trxForm.reset();
    trxForm.clearErrors();
    trxForm.type = type;
    trxForm.transaction_date = props.filters?.end_date || new Date().toISOString().slice(0, 10);
    trxForm.payment_method = 'cash';
    showTrxModal.value = true;
};

const openEditModal = (entry) => {
    editingTrx.value = entry;
    trxForm.clearErrors();
    trxForm.type = entry.type;
    trxForm.category_id = entry.category_id || '';
    trxForm.transaction_date = entry.date;
    trxForm.amount = entry.amount;
    trxForm.payment_method = entry.payment_method || 'cash';
    trxForm.counterparty = entry.counterparty || '';
    trxForm.description = entry.description || '';
    trxForm.proof = null;
    showTrxModal.value = true;
};

const submitTrx = () => {
    if (editingTrx.value) {
        trxForm
            .transform((data) => ({ ...data, _method: 'put' }))
            .post(route('finance.cashbook.update', editingTrx.value.hashid), {
                forceFormData: true,
                onSuccess: () => {
                    showTrxModal.value = false;
                    trxForm.reset();
                },
            });
    } else {
        trxForm
            .transform((data) => data)
            .post(route('finance.cashbook.store'), {
                forceFormData: true,
                onSuccess: () => {
                    showTrxModal.value = false;
                    trxForm.reset();
                },
            });
    }
};

const deleteTrx = (entry) => {
    if (!confirm(`Hapus transaksi ${entry.reference} (${formatRupiah(entry.amount)})?`)) return;
    router.delete(route('finance.cashbook.destroy', entry.hashid), { preserveScroll: true });
};

const submitCategory = () => {
    categoryForm.post(route('finance.cashbook.categories.store'), {
        preserveScroll: true,
        onSuccess: () => {
            categoryForm.reset();
        },
    });
};

const deleteCategory = (cat) => {
    if (!confirm(`Hapus kategori "${cat.name}"?`)) return;
    router.delete(route('finance.cashbook.categories.destroy', cat.hashid), { preserveScroll: true });
};

const sourceBadgeClass = (source) => {
    if (source === 'spp') return 'bg-sky-50 text-sky-700 border-sky-200';
    if (source === 'payroll') return 'bg-amber-50 text-amber-800 border-amber-200';
    return 'bg-slate-100 text-slate-700 border-slate-200';
};
</script>

<template>
    <Head title="Buku Kas, Arus Kas & Neraca Keuangan" />

    <div class="min-h-screen bg-slate-50 font-sans text-slate-800 flex">
        <Sidebar sectionTitle="Operasional Sekolah" />

        <div class="flex-1 lg:pl-64 flex flex-col min-w-0 pt-14 lg:pt-0">
            <header class="h-auto min-h-16 py-3 border-b border-slate-200 bg-white sticky top-14 lg:top-0 z-20 px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 shadow-sm">
                <div class="flex items-center gap-3 min-w-0">
                    <div class="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                    </div>
                    <div class="min-w-0">
                        <h1 class="text-base sm:text-lg font-bold text-slate-900 truncate">
                            Buku Kas, Arus Kas &amp; Neraca Keuangan
                        </h1>
                        <p class="text-xs text-slate-500 truncate">
                            Terintegrasi otomatis dengan SPP terverifikasi, Honor Guru, Piutang Siswa &amp; Dompet Digital
                        </p>
                    </div>
                </div>

                <div class="flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        @click="showCategoryModal = true"
                        class="px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold"
                    >
                        Kategori Kas
                    </button>
                    <a
                        :href="csvUrl"
                        class="px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold"
                    >
                        Export CSV
                    </a>
                    <button
                        type="button"
                        @click="downloadPdf"
                        :disabled="pdfLoading"
                        class="px-3 py-2 rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 disabled:opacity-60 text-indigo-700 text-xs font-bold"
                    >
                        {{ pdfLoading ? 'Menyiapkan PDF...' : 'Cetak PDF' }}
                    </button>
                    <button
                        type="button"
                        @click="openCreateModal('income')"
                        class="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                    >
                        + Kas Masuk
                    </button>
                    <button
                        type="button"
                        @click="openCreateModal('expense')"
                        class="px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold"
                    >
                        + Kas Keluar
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
                        <span class="text-[11px] font-bold uppercase tracking-wider text-emerald-600">Total Pemasukan</span>
                        <div class="text-lg sm:text-xl font-black text-emerald-700 mt-1">{{ formatRupiah(summary.total_income) }}</div>
                        <span class="text-[11px] text-slate-500">SPP: {{ formatRupiah(summary.spp_income) }}</span>
                    </div>

                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <span class="text-[11px] font-bold uppercase tracking-wider text-rose-600">Total Pengeluaran</span>
                        <div class="text-lg sm:text-xl font-black text-rose-700 mt-1">{{ formatRupiah(summary.total_expense) }}</div>
                        <span class="text-[11px] text-slate-500">Honor: {{ formatRupiah(summary.payroll_expense) }}</span>
                    </div>

                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <span class="text-[11px] font-bold uppercase tracking-wider text-slate-500">Surplus / Defisit</span>
                        <div :class="['text-lg sm:text-xl font-black mt-1', summary.net_cashflow >= 0 ? 'text-indigo-700' : 'text-rose-700']">
                            {{ formatRupiah(summary.net_cashflow) }}
                        </div>
                        <span class="text-[11px] text-slate-500">Periode terpilih</span>
                    </div>

                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <span class="text-[11px] font-bold uppercase tracking-wider text-sky-600">Saldo Kas &amp; Bank</span>
                        <div class="text-lg sm:text-xl font-black text-slate-900 mt-1">{{ formatRupiah(balanceSheet.assets.cash_and_bank) }}</div>
                        <span class="text-[11px] text-slate-500">Kumulatif s.d. {{ balanceSheet.as_of }}</span>
                    </div>

                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm col-span-2 lg:col-span-1">
                        <span class="text-[11px] font-bold uppercase tracking-wider text-amber-600">Dana Bersih / Ekuitas</span>
                        <div class="text-lg sm:text-xl font-black text-slate-900 mt-1">{{ formatRupiah(balanceSheet.equity.net_assets) }}</div>
                        <span class="text-[11px] text-slate-500">Piutang: {{ formatRupiah(balanceSheet.assets.student_receivables) }}</span>
                    </div>
                </div>

                <!-- Tabs + Filter Bar -->
                <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-4">
                    <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                        <div class="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-bold">
                            <button
                                type="button"
                                @click="activeTab = 'cashbook'"
                                :class="['px-3.5 py-1.5 rounded-lg transition', activeTab === 'cashbook' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600']"
                            >
                                Buku Kas &amp; Arus Kas ({{ entries.length }})
                            </button>
                            <button
                                type="button"
                                @click="activeTab = 'balance'"
                                :class="['px-3.5 py-1.5 rounded-lg transition', activeTab === 'balance' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600']"
                            >
                                Neraca Keuangan Ringkas
                            </button>
                        </div>

                        <label class="inline-flex items-center gap-2 text-xs text-slate-600 font-semibold cursor-pointer">
                            <input
                                type="checkbox"
                                :checked="filterState.include_auto === '1'"
                                @change="filterState.include_auto = $event.target.checked ? '1' : '0'; applyFilters()"
                                class="rounded border-slate-300 text-indigo-600"
                            />
                            Sertakan SPP &amp; Honor Guru otomatis
                        </label>
                    </div>

                    <form @submit.prevent="applyFilters" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 text-xs">
                        <div>
                            <label class="block font-semibold text-slate-500 mb-1">Dari Tanggal</label>
                            <input v-model="filterState.start_date" type="date" class="w-full rounded-xl border-slate-200 bg-slate-50 text-xs" />
                        </div>
                        <div>
                            <label class="block font-semibold text-slate-500 mb-1">Sampai Tanggal</label>
                            <input v-model="filterState.end_date" type="date" class="w-full rounded-xl border-slate-200 bg-slate-50 text-xs" />
                        </div>
                        <div>
                            <label class="block font-semibold text-slate-500 mb-1">Jenis</label>
                            <select v-model="filterState.type" class="w-full rounded-xl border-slate-200 bg-slate-50 text-xs">
                                <option value="all">Semua Jenis</option>
                                <option value="income">Pemasukan</option>
                                <option value="expense">Pengeluaran</option>
                            </select>
                        </div>
                        <div>
                            <label class="block font-semibold text-slate-500 mb-1">Kategori Manual</label>
                            <select v-model="filterState.category_id" class="w-full rounded-xl border-slate-200 bg-slate-50 text-xs">
                                <option value="">Semua Kategori</option>
                                <option v-for="cat in categories" :key="cat.id" :value="cat.id">
                                    {{ cat.type === 'income' ? '[Masuk]' : '[Keluar]' }} {{ cat.name }}
                                </option>
                            </select>
                        </div>
                        <div>
                            <label class="block font-semibold text-slate-500 mb-1">Cari</label>
                            <input v-model="filterState.search" type="text" placeholder="Ref, uraian, pihak..." class="w-full rounded-xl border-slate-200 bg-slate-50 text-xs" />
                        </div>
                        <div class="flex items-end">
                            <button type="submit" class="w-full py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold">
                                Terapkan Filter
                            </button>
                        </div>
                    </form>
                </div>

                <!-- Tab 1: Cashbook Ledger -->
                <div v-if="activeTab === 'cashbook'" class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                    <div class="overflow-x-auto">
                        <table class="w-full text-left border-collapse">
                            <thead class="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                                <tr>
                                    <th class="py-3 px-4">Tanggal &amp; Ref</th>
                                    <th class="py-3 px-4">Sumber &amp; Kategori</th>
                                    <th class="py-3 px-4">Uraian &amp; Pihak</th>
                                    <th class="py-3 px-4 text-center">Metode</th>
                                    <th class="py-3 px-4 text-right">Pemasukan</th>
                                    <th class="py-3 px-4 text-right">Pengeluaran</th>
                                    <th class="py-3 px-4 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-slate-100 text-xs">
                                <tr v-for="row in entries" :key="row.key" class="hover:bg-slate-50/70">
                                    <td class="py-3 px-4 whitespace-nowrap">
                                        <div class="font-bold text-slate-900">{{ row.date }}</div>
                                        <div class="text-[11px] font-mono text-slate-500">{{ row.reference }}</div>
                                    </td>
                                    <td class="py-3 px-4">
                                        <span :class="['inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold border', sourceBadgeClass(row.source)]">
                                            {{ row.source_label }}
                                        </span>
                                        <div class="font-semibold text-slate-800 mt-1">{{ row.category_name }}</div>
                                    </td>
                                    <td class="py-3 px-4">
                                        <div class="text-slate-800 font-medium">{{ row.description }}</div>
                                        <div v-if="row.counterparty" class="text-[11px] text-slate-500">Pihak: {{ row.counterparty }}</div>
                                    </td>
                                    <td class="py-3 px-4 text-center uppercase text-[11px] font-semibold text-slate-600">
                                        {{ row.payment_method }}
                                    </td>
                                    <td class="py-3 px-4 text-right font-mono font-bold text-emerald-700 whitespace-nowrap">
                                        {{ row.type === 'income' ? formatRupiah(row.amount) : '-' }}
                                    </td>
                                    <td class="py-3 px-4 text-right font-mono font-bold text-rose-700 whitespace-nowrap">
                                        {{ row.type === 'expense' ? formatRupiah(row.amount) : '-' }}
                                    </td>
                                    <td class="py-3 px-4 text-right whitespace-nowrap">
                                        <div class="inline-flex items-center gap-1.5">
                                            <a
                                                v-if="row.has_proof && row.proof_url"
                                                :href="row.proof_url"
                                                target="_blank"
                                                class="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold"
                                            >
                                                Bukti
                                            </a>
                                            <button
                                                v-if="row.source === 'manual'"
                                                type="button"
                                                @click="openEditModal(row)"
                                                class="px-2 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                v-if="row.source === 'manual'"
                                                type="button"
                                                @click="deleteTrx(row)"
                                                class="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold"
                                            >
                                                Hapus
                                            </button>
                                            <span v-else class="text-[11px] text-slate-400">Otomatis</span>
                                        </div>
                                    </td>
                                </tr>
                                <tr v-if="entries.length === 0">
                                    <td colspan="7" class="py-10 text-center text-slate-400">
                                        Belum ada transaksi buku kas pada periode yang dipilih.
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>

                <!-- Tab 2: Balance Sheet & Breakdown -->
                <div v-else class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <!-- Aset -->
                    <div class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                        <div class="px-5 py-3.5 bg-slate-50 border-b border-slate-200">
                            <h3 class="text-xs font-bold uppercase tracking-wider text-slate-700">Aset Sekolah (per {{ balanceSheet.as_of }})</h3>
                        </div>
                        <div class="p-5 space-y-3 text-sm">
                            <div class="flex items-center justify-between py-2 border-b border-slate-100">
                                <div>
                                    <div class="font-semibold text-slate-800">Kas &amp; Bank (Saldo Kumulatif)</div>
                                    <div class="text-[11px] text-slate-500">Total kas masuk dikurangi kas keluar s.d. akhir periode</div>
                                </div>
                                <span class="font-mono font-bold text-slate-900">{{ formatRupiah(balanceSheet.assets.cash_and_bank) }}</span>
                            </div>
                            <div class="flex items-center justify-between py-2 border-b border-slate-100">
                                <div>
                                    <div class="font-semibold text-slate-800">Piutang Tagihan Siswa / SPP</div>
                                    <div class="text-[11px] text-slate-500">Total sisa tagihan berstatus belum lunas / sebagian</div>
                                </div>
                                <span class="font-mono font-bold text-slate-900">{{ formatRupiah(balanceSheet.assets.student_receivables) }}</span>
                            </div>
                            <div class="flex items-center justify-between pt-2 text-base font-black text-emerald-700">
                                <span>Total Aset</span>
                                <span class="font-mono">{{ formatRupiah(balanceSheet.assets.total) }}</span>
                            </div>
                        </div>
                    </div>

                    <!-- Liabilitas & Ekuitas -->
                    <div class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                        <div class="px-5 py-3.5 bg-slate-50 border-b border-slate-200">
                            <h3 class="text-xs font-bold uppercase tracking-wider text-slate-700">Liabilitas &amp; Ekuitas (Dana Bersih)</h3>
                        </div>
                        <div class="p-5 space-y-3 text-sm">
                            <div class="flex items-center justify-between py-2 border-b border-slate-100">
                                <div>
                                    <div class="font-semibold text-slate-800">Titipan Tabungan / Dompet Siswa</div>
                                    <div class="text-[11px] text-slate-500">Saldo aktif milik siswa yang dikelola sekolah</div>
                                </div>
                                <span class="font-mono font-bold text-amber-700">{{ formatRupiah(balanceSheet.liabilities.student_wallets) }}</span>
                            </div>
                            <div class="flex items-center justify-between py-2 border-b border-slate-100">
                                <div>
                                    <div class="font-semibold text-slate-800">Dana Bersih / Ekuitas Sekolah</div>
                                    <div class="text-[11px] text-slate-500">Selisih Total Aset dikurangi Total Liabilitas</div>
                                </div>
                                <span class="font-mono font-bold text-indigo-700">{{ formatRupiah(balanceSheet.equity.net_assets) }}</span>
                            </div>
                            <div class="flex items-center justify-between pt-2 text-base font-black text-slate-900">
                                <span>Total Liabilitas &amp; Ekuitas</span>
                                <span class="font-mono">{{ formatRupiah(balanceSheet.liabilities.total + balanceSheet.equity.net_assets) }}</span>
                            </div>
                        </div>
                    </div>

                    <!-- Breakdown Pemasukan -->
                    <div class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                        <div class="px-5 py-3.5 bg-emerald-50 border-b border-emerald-100">
                            <h3 class="text-xs font-bold uppercase tracking-wider text-emerald-800">Rincian Pemasukan per Pos</h3>
                        </div>
                        <div class="divide-y divide-slate-100 text-xs">
                            <div v-for="item in categoryBreakdown.income" :key="item.name" class="px-5 py-3 flex items-center justify-between">
                                <span class="font-semibold text-slate-700">{{ item.name }}</span>
                                <span class="font-mono font-bold text-emerald-700">{{ formatRupiah(item.amount) }}</span>
                            </div>
                            <div v-if="!categoryBreakdown.income.length" class="px-5 py-6 text-center text-slate-400">
                                Belum ada pemasukan pada periode ini.
                            </div>
                        </div>
                    </div>

                    <!-- Breakdown Pengeluaran -->
                    <div class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                        <div class="px-5 py-3.5 bg-rose-50 border-b border-rose-100">
                            <h3 class="text-xs font-bold uppercase tracking-wider text-rose-800">Rincian Pengeluaran per Pos</h3>
                        </div>
                        <div class="divide-y divide-slate-100 text-xs">
                            <div v-for="item in categoryBreakdown.expense" :key="item.name" class="px-5 py-3 flex items-center justify-between">
                                <span class="font-semibold text-slate-700">{{ item.name }}</span>
                                <span class="font-mono font-bold text-rose-700">{{ formatRupiah(item.amount) }}</span>
                            </div>
                            <div v-if="!categoryBreakdown.expense.length" class="px-5 py-6 text-center text-slate-400">
                                Belum ada pengeluaran pada periode ini.
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>

        <!-- Modal Tambah / Edit Transaksi Buku Kas -->
        <div
            v-if="showTrxModal"
            class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"
            @click.self="showTrxModal = false"
        >
            <div class="bg-white border border-slate-200 rounded-2xl shadow-xl max-w-lg w-full p-5 space-y-4">
                <div class="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h3 class="text-sm font-bold text-slate-900">
                        {{ editingTrx ? 'Edit Transaksi Buku Kas' : (trxForm.type === 'income' ? 'Catat Kas Masuk (Non-SPP)' : 'Catat Kas Keluar / Operasional') }}
                    </h3>
                    <button type="button" @click="showTrxModal = false" class="text-slate-400 hover:text-slate-600 text-lg leading-none px-1">&times;</button>
                </div>

                <form @submit.prevent="submitTrx" class="space-y-3 text-xs">
                    <div class="grid grid-cols-2 gap-3">
                        <div>
                            <label class="block font-semibold text-slate-700 mb-1">Jenis Transaksi</label>
                            <select v-model="trxForm.type" @change="trxForm.category_id = ''" class="w-full rounded-xl border-slate-200 text-xs">
                                <option value="income">Pemasukan (Kas Masuk)</option>
                                <option value="expense">Pengeluaran (Kas Keluar)</option>
                            </select>
                        </div>
                        <div>
                            <label class="block font-semibold text-slate-700 mb-1">Tanggal</label>
                            <input v-model="trxForm.transaction_date" type="date" required class="w-full rounded-xl border-slate-200 text-xs" />
                        </div>
                    </div>

                    <div class="grid grid-cols-2 gap-3">
                        <div>
                            <label class="block font-semibold text-slate-700 mb-1">Kategori</label>
                            <select v-model="trxForm.category_id" class="w-full rounded-xl border-slate-200 text-xs">
                                <option value="">Tanpa Kategori</option>
                                <option v-for="cat in filteredCategoriesForForm" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
                            </select>
                        </div>
                        <div>
                            <label class="block font-semibold text-slate-700 mb-1">Metode Pembayaran</label>
                            <select v-model="trxForm.payment_method" class="w-full rounded-xl border-slate-200 text-xs">
                                <option value="cash">Tunai (Cash)</option>
                                <option value="transfer">Transfer Bank</option>
                                <option value="qris">QRIS</option>
                            </select>
                        </div>
                    </div>

                    <div class="grid grid-cols-2 gap-3">
                        <div>
                            <label class="block font-semibold text-slate-700 mb-1">Nominal (Rp)</label>
                            <input v-model="trxForm.amount" type="number" min="1" step="1" required placeholder="Contoh: 250000" class="w-full rounded-xl border-slate-200 text-xs" />
                        </div>
                        <div>
                            <label class="block font-semibold text-slate-700 mb-1">Pihak Terkait</label>
                            <input v-model="trxForm.counterparty" type="text" maxlength="150" placeholder="Misal: PLN / Donatur / Toko ATK" class="w-full rounded-xl border-slate-200 text-xs" />
                        </div>
                    </div>

                    <div>
                        <label class="block font-semibold text-slate-700 mb-1">Uraian Transaksi</label>
                        <textarea v-model="trxForm.description" rows="2" required placeholder="Jelaskan keperluan atau sumber transaksi..." class="w-full rounded-xl border-slate-200 text-xs"></textarea>
                    </div>

                    <div>
                        <label class="block font-semibold text-slate-700 mb-1">Bukti Nota / Kwitansi <span class="font-normal text-slate-400">(JPG/PNG/WebP/PDF, maks 5 MB)</span></label>
                        <input type="file" accept=".jpg,.jpeg,.png,.webp,.pdf" @input="trxForm.proof = $event.target.files[0] || null" class="w-full text-xs text-slate-600" />
                    </div>

                    <div v-if="Object.keys(trxForm.errors).length" class="rounded-xl bg-rose-50 border border-rose-200 p-2.5 text-rose-700 text-[11px]">
                        <div v-for="(msg, field) in trxForm.errors" :key="field">{{ msg }}</div>
                    </div>

                    <div class="flex justify-end gap-2 pt-2 border-t border-slate-100">
                        <button type="button" @click="showTrxModal = false" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold">Batal</button>
                        <button type="submit" :disabled="trxForm.processing" class="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white font-bold">
                            {{ trxForm.processing ? 'Menyimpan...' : 'Simpan Transaksi' }}
                        </button>
                    </div>
                </form>
            </div>
        </div>

        <!-- Modal Kelola Kategori Kas -->
        <div
            v-if="showCategoryModal"
            class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"
            @click.self="showCategoryModal = false"
        >
            <div class="bg-white border border-slate-200 rounded-2xl shadow-xl max-w-lg w-full p-5 space-y-4">
                <div class="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h3 class="text-sm font-bold text-slate-900">Kelola Kategori Buku Kas</h3>
                    <button type="button" @click="showCategoryModal = false" class="text-slate-400 hover:text-slate-600 text-lg leading-none px-1">&times;</button>
                </div>

                <form @submit.prevent="submitCategory" class="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                    <select v-model="categoryForm.type" class="rounded-xl border-slate-200 text-xs">
                        <option value="income">Pemasukan</option>
                        <option value="expense">Pengeluaran</option>
                    </select>
                    <input v-model="categoryForm.name" type="text" required placeholder="Nama kategori (mis: BOS / ATK)" class="rounded-xl border-slate-200 text-xs" />
                    <button type="submit" :disabled="categoryForm.processing" class="rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold py-2">
                        + Tambah
                    </button>
                </form>

                <div class="max-h-60 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-xl text-xs">
                    <div v-for="cat in categories" :key="cat.id" class="px-3 py-2 flex items-center justify-between">
                        <div>
                            <span :class="['inline-flex px-1.5 py-0.5 rounded text-[10px] font-bold mr-2', cat.type === 'income' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700']">
                                {{ cat.type === 'income' ? 'MASUK' : 'KELUAR' }}
                            </span>
                            <span class="font-semibold text-slate-800">{{ cat.name }}</span>
                        </div>
                        <button type="button" @click="deleteCategory(cat)" class="text-rose-600 hover:underline font-semibold">Hapus</button>
                    </div>
                    <div v-if="!categories.length" class="p-4 text-center text-slate-400">Belum ada kategori kas khusus.</div>
                </div>
            </div>
        </div>
    </div>
</template>
