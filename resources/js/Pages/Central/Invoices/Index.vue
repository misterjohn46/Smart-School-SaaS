<script setup>
import { ref } from 'vue';
import { Head, router, useForm, usePage } from '@inertiajs/vue3';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout.vue';

const props = defineProps({
    invoices: Object,
    tenants: {
        type: Array,
        default: () => [],
    },
    plans: {
        type: Array,
        default: () => [],
    },
    filters: Object,
    stats: Object,
});

const page = usePage();

const menus = [
    { label: 'Sekolah Mitra (Tenants)', route: 'central.tenants.index', icon: 'database' },
    { label: 'Paket Langganan SaaS', route: 'central.plans.index', icon: 'rectangle-stack' },
    { label: 'Tagihan SaaS (Invoices)', route: 'central.invoices.index', icon: 'credit-card' },
    { label: 'Dashboard Operasional', route: 'dashboard', icon: 'home' },
];

const search = ref(props.filters?.search || '');
const status = ref(props.filters?.status || '');
const showCreateModal = ref(false);
const showRejectModal = ref(false);
const selectedInvoice = ref(null);

const createForm = useForm({
    tenant_id: '',
    plan_id: '',
    billing_cycle: 'monthly',
    amount: '',
    due_date: '',
    notes: '',
});

const rejectForm = useForm({
    notes: '',
});

const formatCurrency = (val) => new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
}).format(Number(val || 0));

const applyFilters = () => {
    router.get(route('central.invoices.index'), {
        search: search.value || undefined,
        status: status.value || undefined,
    }, {
        preserveState: true,
        replace: true,
    });
};

const submitCreate = () => {
    createForm.post(route('central.invoices.store'), {
        onSuccess: () => {
            showCreateModal.value = false;
            createForm.reset();
        },
    });
};

const approveInvoice = (inv) => {
    if (!confirm(`Verifikasi lunas & aktifkan paket untuk ${inv.school_name} (${inv.invoice_number})?`)) return;
    router.post(route('central.invoices.mark-paid', inv.id), {}, { preserveScroll: true });
};

const openRejectModal = (inv) => {
    selectedInvoice.value = inv;
    rejectForm.reset();
    rejectForm.clearErrors();
    showRejectModal.value = true;
};

const submitReject = () => {
    if (!selectedInvoice.value) return;
    rejectForm.post(route('central.invoices.reject', selectedInvoice.value.id), {
        preserveScroll: true,
        onSuccess: () => {
            showRejectModal.value = false;
        },
    });
};

const statusBadge = (inv) => {
    if (inv.status === 'paid') return { text: 'LUNAS', cls: 'bg-emerald-100 text-emerald-700' };
    if (inv.payment_reference === 'MENUNGGU_VERIFIKASI') return { text: 'BUTUH VERIFIKASI', cls: 'bg-amber-100 text-amber-800' };
    if (inv.payment_reference === 'DITOLAK') return { text: 'DITOLAK', cls: 'bg-rose-100 text-rose-700' };
    if (inv.status === 'expired' || inv.status === 'failed') return { text: inv.status.toUpperCase(), cls: 'bg-rose-100 text-rose-700' };
    return { text: 'BELUM BAYAR', cls: 'bg-slate-100 text-slate-700' };
};
</script>

<template>
    <Head title="Tagihan & Pembayaran SaaS - Central" />

    <AuthenticatedLayout :menus="menus" section-title="SaaS Platform Central">
        <template #header>
            <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 class="text-xl font-black text-slate-800 dark:text-white tracking-wide">
                        Tagihan &amp; Verifikasi Langganan SaaS
                    </h1>
                    <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        Terbitkan invoice manual, verifikasi bukti transfer sekolah, dan aktifkan masa berlaku otomatis.
                    </p>
                </div>
                <button
                    type="button"
                    @click="showCreateModal = true"
                    class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-lg shadow-indigo-600/20"
                >
                    + Terbitkan Invoice Sekolah
                </button>
            </div>
        </template>

        <div class="p-6 space-y-6">
            <div
                v-if="page.props.flash?.success"
                class="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-xs font-bold text-emerald-800"
            >
                {{ page.props.flash.success }}
            </div>

            <!-- KPI Cards -->
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div class="bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-200 dark:border-slate-700/60 shadow-sm">
                    <span class="text-xs font-semibold text-slate-500 uppercase">Total Pendapatan Lunas</span>
                    <div class="text-2xl font-black text-emerald-600 mt-1">{{ formatCurrency(stats.total_paid_revenue) }}</div>
                </div>
                <div class="bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-200 dark:border-slate-700/60 shadow-sm">
                    <span class="text-xs font-semibold text-slate-500 uppercase">Pendapatan Bulan Ini</span>
                    <div class="text-2xl font-black text-indigo-600 mt-1">{{ formatCurrency(stats.paid_this_month) }}</div>
                </div>
                <div class="bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-200 dark:border-slate-700/60 shadow-sm">
                    <span class="text-xs font-semibold text-slate-500 uppercase">Butuh Verifikasi Transfer</span>
                    <div class="text-2xl font-black text-amber-600 mt-1">{{ stats.pending_verification_count }}</div>
                </div>
                <div class="bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-200 dark:border-slate-700/60 shadow-sm">
                    <span class="text-xs font-semibold text-slate-500 uppercase">Total Belum Dibayar</span>
                    <div class="text-2xl font-black text-slate-800 dark:text-white mt-1">{{ stats.unpaid_count }}</div>
                </div>
            </div>

            <!-- Filter Bar -->
            <div class="bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-200 dark:border-slate-700/60 flex flex-wrap items-center gap-3">
                <input
                    v-model="search"
                    @keyup.enter="applyFilters"
                    type="text"
                    placeholder="Cari no. invoice, nama sekolah, atau NPSN..."
                    class="flex-1 min-w-[220px] px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
                />
                <select
                    v-model="status"
                    @change="applyFilters"
                    class="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
                >
                    <option value="">Semua Status</option>
                    <option value="waiting_verification">Butuh Verifikasi Manual</option>
                    <option value="unpaid">Belum Dibayar</option>
                    <option value="paid">Lunas</option>
                    <option value="expired">Kedaluwarsa</option>
                </select>
                <button
                    type="button"
                    @click="applyFilters"
                    class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold"
                >
                    Filter
                </button>
            </div>

            <!-- Table -->
            <div class="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700/60 shadow-sm overflow-hidden">
                <div class="overflow-x-auto">
                    <table class="w-full text-left border-collapse">
                        <thead class="bg-slate-50 dark:bg-slate-900/50 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200 dark:border-slate-700">
                            <tr>
                                <th class="py-3 px-4">Invoice</th>
                                <th class="py-3 px-4">Sekolah Mitra</th>
                                <th class="py-3 px-4">Paket &amp; Siklus</th>
                                <th class="py-3 px-4">Nominal</th>
                                <th class="py-3 px-4">Status</th>
                                <th class="py-3 px-4">Catatan</th>
                                <th class="py-3 px-4 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-slate-100 dark:divide-slate-700/50 text-xs">
                            <tr v-for="inv in invoices.data" :key="inv.id" class="hover:bg-slate-50/60 dark:hover:bg-slate-700/30">
                                <td class="py-3.5 px-4 font-mono font-bold text-slate-900 dark:text-white">
                                    {{ inv.invoice_number }}
                                    <div class="text-[11px] font-sans font-normal text-slate-400">{{ inv.created_at }}</div>
                                </td>
                                <td class="py-3.5 px-4">
                                    <div class="font-bold text-slate-800 dark:text-slate-100">{{ inv.school_name }}</div>
                                    <div class="text-[11px] text-indigo-600 font-mono">NPSN: {{ inv.npsn }}</div>
                                </td>
                                <td class="py-3.5 px-4">
                                    <div class="font-semibold">{{ inv.plan_name }}</div>
                                    <div class="text-[11px] text-slate-500">{{ inv.billing_cycle === 'yearly' ? 'Tahunan' : 'Bulanan' }}</div>
                                </td>
                                <td class="py-3.5 px-4 font-bold">{{ formatCurrency(inv.amount) }}</td>
                                <td class="py-3.5 px-4">
                                    <span :class="['inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold', statusBadge(inv).cls]">
                                        {{ statusBadge(inv).text }}
                                    </span>
                                    <div v-if="inv.paid_at" class="text-[10px] text-slate-400 mt-1">{{ inv.paid_at }}</div>
                                </td>
                                <td class="py-3.5 px-4 text-slate-600 dark:text-slate-300 max-w-xs">{{ inv.notes || '-' }}</td>
                                <td class="py-3.5 px-4 text-right">
                                    <div class="inline-flex flex-wrap items-center justify-end gap-1.5">
                                        <a
                                            v-if="inv.has_proof"
                                            :href="route('central.invoices.proof', inv.id)"
                                            target="_blank"
                                            class="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold"
                                        >
                                            Bukti
                                        </a>
                                        <template v-if="inv.status !== 'paid'">
                                            <button
                                                type="button"
                                                @click="approveInvoice(inv)"
                                                class="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
                                            >
                                                Setujui &amp; Aktifkan
                                            </button>
                                            <button
                                                v-if="inv.has_proof"
                                                type="button"
                                                @click="openRejectModal(inv)"
                                                class="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold"
                                            >
                                                Tolak
                                            </button>
                                        </template>
                                    </div>
                                </td>
                            </tr>
                            <tr v-if="!invoices.data || invoices.data.length === 0">
                                <td colspan="7" class="py-8 text-center text-slate-400">Belum ada data invoice SaaS.</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>

        <!-- Modal Terbitkan Invoice -->
        <div v-if="showCreateModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <div class="bg-white dark:bg-slate-800 rounded-2xl max-w-md w-full p-6 border border-slate-200 dark:border-slate-700 space-y-4">
                <div class="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-3">
                    <h3 class="text-sm font-bold text-slate-900 dark:text-white">Terbitkan Invoice Langganan</h3>
                    <button type="button" @click="showCreateModal = false" class="text-slate-400 hover:text-slate-600 font-bold">✕</button>
                </div>
                <form @submit.prevent="submitCreate" class="space-y-3 text-xs">
                    <div>
                        <label class="block font-semibold mb-1">Sekolah</label>
                        <select v-model="createForm.tenant_id" required class="w-full rounded-xl border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900">
                            <option value="">-- Pilih Sekolah --</option>
                            <option v-for="t in tenants" :key="t.id" :value="t.id">{{ t.school_name }} ({{ t.npsn }})</option>
                        </select>
                    </div>
                    <div class="grid grid-cols-2 gap-3">
                        <div>
                            <label class="block font-semibold mb-1">Paket</label>
                            <select v-model="createForm.plan_id" required class="w-full rounded-xl border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900">
                                <option value="">-- Pilih Paket --</option>
                                <option v-for="p in plans" :key="p.id" :value="p.id">{{ p.name }}</option>
                            </select>
                        </div>
                        <div>
                            <label class="block font-semibold mb-1">Siklus</label>
                            <select v-model="createForm.billing_cycle" class="w-full rounded-xl border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900">
                                <option value="monthly">Bulanan</option>
                                <option value="yearly">Tahunan</option>
                            </select>
                        </div>
                    </div>
                    <div class="grid grid-cols-2 gap-3">
                        <div>
                            <label class="block font-semibold mb-1">Nominal Kustom (Opsional)</label>
                            <input v-model="createForm.amount" type="number" min="0" placeholder="Otomatis dari paket" class="w-full rounded-xl border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900" />
                        </div>
                        <div>
                            <label class="block font-semibold mb-1">Jatuh Tempo</label>
                            <input v-model="createForm.due_date" type="date" class="w-full rounded-xl border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900" />
                        </div>
                    </div>
                    <div>
                        <label class="block font-semibold mb-1">Catatan</label>
                        <textarea v-model="createForm.notes" rows="2" class="w-full rounded-xl border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900" />
                    </div>
                    <div class="pt-2 flex justify-end gap-2">
                        <button type="button" @click="showCreateModal = false" class="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-semibold">Batal</button>
                        <button type="submit" :disabled="createForm.processing" class="px-4 py-2 rounded-xl bg-indigo-600 text-white font-bold">Terbitkan Invoice</button>
                    </div>
                </form>
            </div>
        </div>

        <!-- Modal Tolak Bukti -->
        <div v-if="showRejectModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <div class="bg-white dark:bg-slate-800 rounded-2xl max-w-md w-full p-6 border border-slate-200 dark:border-slate-700 space-y-4">
                <h3 class="text-sm font-bold text-slate-900 dark:text-white">Tolak Bukti Transfer ({{ selectedInvoice?.invoice_number }})</h3>
                <form @submit.prevent="submitReject" class="space-y-3 text-xs">
                    <div>
                        <label class="block font-semibold mb-1">Alasan Penolakan</label>
                        <textarea v-model="rejectForm.notes" required rows="3" placeholder="Misal: Nominal transfer tidak sesuai atau gambar buram" class="w-full rounded-xl border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900" />
                    </div>
                    <div class="pt-2 flex justify-end gap-2">
                        <button type="button" @click="showRejectModal = false" class="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-semibold">Batal</button>
                        <button type="submit" :disabled="rejectForm.processing" class="px-4 py-2 rounded-xl bg-rose-600 text-white font-bold">Tolak Bukti</button>
                    </div>
                </form>
            </div>
        </div>
    </AuthenticatedLayout>
</template>
