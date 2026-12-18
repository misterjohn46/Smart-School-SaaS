<script setup>
import { ref } from 'vue';
import { Head, useForm, usePage } from '@inertiajs/vue3';
import Sidebar from '@/Components/Sidebar.vue';
import { useMidtransSnap } from '@/composables/useMidtransSnap';

const props = defineProps({
    school: Object,
    subscription: Object,
    plans: {
        type: Array,
        default: () => [],
    },
    invoices: {
        type: Array,
        default: () => [],
    },
    bankTransferInfo: Object,
    midtrans: Object,
});

const page = usePage();
const { isPayingOnline, paymentFeedback, startSnapSession } = useMidtransSnap();

const billingCycle = ref('monthly');
const showProofModal = ref(false);
const selectedInvoice = ref(null);

const createForm = useForm({
    plan_id: '',
    billing_cycle: 'monthly',
});

const proofForm = useForm({
    proof_file: null,
    payment_method: 'transfer_bank',
    notes: '',
});

const formatCurrency = (val) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(Number(val || 0));
};

const orderPlan = (plan) => {
    createForm.plan_id = plan.id;
    createForm.billing_cycle = billingCycle.value;
    createForm.post(route('subscription.invoices.store'), {
        preserveScroll: true,
    });
};

const openProofModal = (invoice) => {
    selectedInvoice.value = invoice;
    proofForm.reset();
    proofForm.clearErrors();
    showProofModal.value = true;
};

const submitProof = () => {
    if (!selectedInvoice.value) return;
    proofForm.post(route('subscription.invoices.upload-proof', selectedInvoice.value.id), {
        forceFormData: true,
        preserveScroll: true,
        onSuccess: () => {
            showProofModal.value = false;
        },
    });
};

const payWithMidtrans = (invoice) => {
    startSnapSession({
        endpoint: route('subscription.invoices.midtrans', invoice.id),
        body: {},
        midtransConfig: props.midtrans,
    });
};

const statusLabel = (invoice) => {
    if (invoice.status === 'paid') return { text: 'Lunas', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
    if (invoice.payment_reference === 'MENUNGGU_VERIFIKASI') return { text: 'Menunggu Verifikasi', cls: 'bg-amber-50 text-amber-700 border-amber-200' };
    if (invoice.status === 'expired' || invoice.status === 'failed') return { text: 'Kedaluwarsa / Gagal', cls: 'bg-rose-50 text-rose-700 border-rose-200' };
    return { text: 'Belum Dibayar', cls: 'bg-slate-100 text-slate-700 border-slate-200' };
};
</script>

<template>
    <Head title="Langganan & Kuota Sekolah" />

    <div class="min-h-screen bg-slate-50 font-sans text-slate-800 flex">
        <Sidebar sectionTitle="Operasional Sekolah" />

        <div class="flex-1 lg:pl-64 flex flex-col min-w-0">
            <header class="h-auto min-h-16 py-3 border-b border-slate-200 bg-white sticky top-0 z-30 px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 shadow-sm">
                <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-600 flex items-center justify-center shrink-0">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                        </svg>
                    </div>
                    <div>
                        <h1 class="text-lg font-bold text-slate-900 leading-tight">Langganan, Kuota &amp; Tagihan SaaS</h1>
                        <p class="text-xs text-slate-500">{{ school?.name }} (NPSN: {{ school?.npsn || '-' }})</p>
                    </div>
                </div>

                <div class="flex items-center gap-2 bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs">
                    <button
                        type="button"
                        @click="billingCycle = 'monthly'"
                        :class="[
                            'px-3 py-1.5 rounded-lg font-bold transition',
                            billingCycle === 'monthly' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                        ]"
                    >
                        Bulanan
                    </button>
                    <button
                        type="button"
                        @click="billingCycle = 'yearly'"
                        :class="[
                            'px-3 py-1.5 rounded-lg font-bold transition',
                            billingCycle === 'yearly' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                        ]"
                    >
                        Tahunan (Lebih Hemat)
                    </button>
                </div>
            </header>

            <main class="flex-1 p-4 sm:p-6 space-y-6 max-w-7xl w-full mx-auto">
                <div
                    v-if="page.props.flash?.status || page.props.flash?.success"
                    class="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-xs font-bold text-emerald-800"
                >
                    {{ page.props.flash?.status || page.props.flash?.success }}
                </div>

                <div
                    v-if="page.props.flash?.warning"
                    class="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-xs font-bold text-amber-800"
                >
                    {{ page.props.flash?.warning }}
                </div>

                <div
                    v-if="paymentFeedback.text"
                    :class="[
                        'rounded-2xl border p-4 text-xs font-bold',
                        paymentFeedback.type === 'success'
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                            : (paymentFeedback.type === 'error' ? 'bg-rose-50 border-rose-200 text-rose-800' : 'bg-indigo-50 border-indigo-200 text-indigo-800')
                    ]"
                >
                    {{ paymentFeedback.text }}
                </div>

                <!-- KPI Status & Kuota -->
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Paket &amp; Status</span>
                        <div class="text-lg font-black text-slate-900 mt-1">{{ subscription.plan_name }}</div>
                        <div class="mt-2 flex items-center gap-2 text-xs">
                            <span
                                :class="[
                                    'px-2 py-0.5 rounded-full text-[10px] font-bold uppercase',
                                    subscription.active ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                                ]"
                            >
                                {{ subscription.state }}
                            </span>
                            <span v-if="subscription.expires_at" class="text-slate-500">s.d {{ subscription.expires_at }}</span>
                        </div>
                    </div>

                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Kuota Siswa Aktif</span>
                        <div class="text-2xl font-black text-slate-900 mt-1">
                            {{ subscription.active_students }}
                            <span class="text-sm font-normal text-slate-500">/ {{ subscription.max_students ?? '∞' }}</span>
                        </div>
                        <p class="text-[11px] text-slate-500 mt-1">Alumni berstatus lulus tidak dihitung</p>
                    </div>

                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Kuota Guru &amp; PTK</span>
                        <div class="text-2xl font-black text-slate-900 mt-1">
                            {{ subscription.active_teachers }}
                            <span class="text-sm font-normal text-slate-500">/ {{ subscription.max_teachers ?? '∞' }}</span>
                        </div>
                        <p class="text-[11px] text-slate-500 mt-1">Tenaga pendidik terdaftar</p>
                    </div>

                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Penyimpanan Berkas</span>
                        <div class="text-2xl font-black text-slate-900 mt-1">
                            {{ subscription.used_storage_mb }} MB
                            <span class="text-sm font-normal text-slate-500">/ {{ subscription.max_storage_mb ? subscription.max_storage_mb + ' MB' : '∞' }}</span>
                        </div>
                        <p class="text-[11px] text-slate-500 mt-1">Dokumen PPDB, foto, arsip &amp; lampiran</p>
                    </div>
                </div>

                <!-- Pilihan Paket Perpanjangan / Upgrade -->
                <section class="space-y-3">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <h2 class="text-sm font-bold text-slate-900">Pilih Paket Perpanjangan atau Upgrade</h2>
                            <p class="text-xs text-slate-500">Buat tagihan perpanjangan otomatis lalu bayar via transfer bank atau pembayaran online.</p>
                        </div>
                        <div class="text-xs bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-slate-600">
                            Rekening Platform: <span class="font-bold text-slate-900">{{ bankTransferInfo.bank_name }}</span>
                            &bull; <span class="font-mono font-bold text-indigo-700">{{ bankTransferInfo.account_number }}</span>
                            a.n {{ bankTransferInfo.account_name }}
                        </div>
                    </div>

                    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div
                            v-for="plan in plans"
                            :key="plan.id"
                            :class="[
                                'bg-white rounded-2xl p-5 border shadow-sm flex flex-col justify-between gap-4',
                                plan.is_popular ? 'border-indigo-400 ring-1 ring-indigo-200' : 'border-slate-200'
                            ]"
                        >
                            <div class="space-y-2">
                                <div class="flex items-center justify-between gap-2">
                                    <h3 class="text-base font-bold text-slate-900">{{ plan.name }}</h3>
                                    <span v-if="plan.is_popular" class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-700">POPULER</span>
                                </div>
                                <div class="text-2xl font-black text-indigo-700">
                                    {{ formatCurrency(billingCycle === 'yearly' ? plan.price_yearly : plan.price_monthly) }}
                                    <span class="text-xs font-medium text-slate-500">/{{ billingCycle === 'yearly' ? 'tahun' : 'bulan' }}</span>
                                </div>
                                <p class="text-xs text-slate-600">{{ plan.description }}</p>
                                <div class="pt-2 space-y-1 text-xs text-slate-700 border-t border-slate-100">
                                    <div>Maksimal Siswa Aktif: <strong>{{ plan.max_students }}</strong></div>
                                    <div>Maksimal Guru &amp; PTK: <strong>{{ plan.max_teachers }}</strong></div>
                                    <div>Kapasitas Penyimpanan: <strong>{{ plan.max_storage_mb }} MB</strong></div>
                                </div>
                            </div>

                            <button
                                type="button"
                                @click="orderPlan(plan)"
                                :disabled="createForm.processing"
                                class="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition disabled:opacity-50"
                            >
                                Buat Tagihan {{ billingCycle === 'yearly' ? 'Tahunan' : 'Bulanan' }}
                            </button>
                        </div>
                    </div>
                </section>

                <!-- Tabel Riwayat Tagihan SaaS -->
                <section class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                    <div class="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                        <h2 class="text-sm font-bold text-slate-900">Riwayat Tagihan Langganan Sekolah</h2>
                        <span class="text-xs text-slate-500">{{ invoices.length }} tagihan</span>
                    </div>

                    <div class="overflow-x-auto">
                        <table class="w-full text-left border-collapse">
                            <thead class="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                                <tr>
                                    <th class="py-3 px-4">No. Invoice</th>
                                    <th class="py-3 px-4">Paket &amp; Periode</th>
                                    <th class="py-3 px-4">Nominal</th>
                                    <th class="py-3 px-4">Status</th>
                                    <th class="py-3 px-4">Catatan / Tanggal</th>
                                    <th class="py-3 px-4 text-right">Aksi Pembayaran</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-slate-100 text-xs">
                                <tr v-for="inv in invoices" :key="inv.id" class="hover:bg-slate-50/70">
                                    <td class="py-3.5 px-4 font-mono font-bold text-slate-900">{{ inv.invoice_number }}</td>
                                    <td class="py-3.5 px-4">
                                        <div class="font-bold text-slate-800">{{ inv.plan_name }}</div>
                                        <div class="text-[11px] text-slate-500">{{ inv.billing_cycle === 'yearly' ? 'Tahunan (12 Bulan)' : 'Bulanan (1 Bulan)' }}</div>
                                    </td>
                                    <td class="py-3.5 px-4 font-bold text-slate-900">{{ formatCurrency(inv.amount) }}</td>
                                    <td class="py-3.5 px-4">
                                        <span :class="['inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-bold border', statusLabel(inv).cls]">
                                            {{ statusLabel(inv).text }}
                                        </span>
                                    </td>
                                    <td class="py-3.5 px-4 text-slate-600">
                                        <div v-if="inv.paid_at">Lunas: {{ inv.paid_at }}</div>
                                        <div v-else-if="inv.due_date">Jatuh tempo: {{ inv.due_date }}</div>
                                        <div v-if="inv.notes" class="text-[11px] text-slate-500 mt-0.5">{{ inv.notes }}</div>
                                    </td>
                                    <td class="py-3.5 px-4 text-right">
                                        <div class="inline-flex flex-wrap items-center justify-end gap-2">
                                            <a
                                                v-if="inv.has_proof"
                                                :href="route('subscription.invoices.proof', inv.id)"
                                                target="_blank"
                                                class="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold"
                                            >
                                                Lihat Bukti
                                            </a>
                                            <template v-if="inv.status !== 'paid'">
                                                <button
                                                    v-if="midtrans?.enabled"
                                                    type="button"
                                                    @click="payWithMidtrans(inv)"
                                                    :disabled="isPayingOnline"
                                                    class="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold disabled:opacity-50"
                                                >
                                                    Bayar Online
                                                </button>
                                                <button
                                                    type="button"
                                                    @click="openProofModal(inv)"
                                                    class="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold"
                                                >
                                                    Unggah Bukti Transfer
                                                </button>
                                            </template>
                                        </div>
                                    </td>
                                </tr>
                                <tr v-if="invoices.length === 0">
                                    <td colspan="6" class="py-8 text-center text-slate-400">
                                        Belum ada riwayat tagihan langganan. Pilih paket di atas untuk membuat tagihan perpanjangan atau upgrade.
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </section>
            </main>
        </div>

        <!-- Modal Unggah Bukti Transfer -->
        <div v-if="showProofModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
            <div class="bg-white rounded-2xl max-w-md w-full p-6 border border-slate-200 shadow-xl space-y-4">
                <div class="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h3 class="text-sm font-bold text-slate-900">Unggah Bukti Transfer Langganan</h3>
                    <button type="button" @click="showProofModal = false" class="text-slate-400 hover:text-slate-600 font-bold">✕</button>
                </div>

                <div v-if="selectedInvoice" class="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                    <div class="font-bold text-slate-900">{{ selectedInvoice.invoice_number }} &bull; {{ selectedInvoice.plan_name }}</div>
                    <div class="text-indigo-700 font-black">{{ formatCurrency(selectedInvoice.amount) }}</div>
                    <div class="text-slate-600">{{ bankTransferInfo.bank_name }} - {{ bankTransferInfo.account_number }} ({{ bankTransferInfo.account_name }})</div>
                </div>

                <form @submit.prevent="submitProof" class="space-y-3 text-xs">
                    <div>
                        <label class="block font-semibold text-slate-700 mb-1">Metode / Bank Pengirim</label>
                        <input
                            v-model="proofForm.payment_method"
                            type="text"
                            placeholder="Misal: Transfer BCA / BRI / QRIS"
                            class="w-full rounded-xl border-slate-200 bg-slate-50 text-xs"
                        />
                    </div>
                    <div>
                        <label class="block font-semibold text-slate-700 mb-1">File Bukti Transfer (JPG/PNG/PDF, maks 4MB)</label>
                        <input
                            type="file"
                            accept="image/*,application/pdf"
                            @change="proofForm.proof_file = $event.target.files[0]"
                            required
                            class="w-full rounded-xl border border-slate-200 bg-slate-50 p-2 text-xs"
                        />
                        <p v-if="proofForm.errors.proof_file" class="text-rose-600 mt-1">{{ proofForm.errors.proof_file }}</p>
                    </div>
                    <div>
                        <label class="block font-semibold text-slate-700 mb-1">Catatan (Opsional)</label>
                        <textarea
                            v-model="proofForm.notes"
                            rows="2"
                            placeholder="Nama pengirim rekening atau catatan tambahan"
                            class="w-full rounded-xl border-slate-200 bg-slate-50 text-xs"
                        />
                    </div>
                    <div class="pt-2 flex justify-end gap-2">
                        <button type="button" @click="showProofModal = false" class="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-semibold">Batal</button>
                        <button type="submit" :disabled="proofForm.processing" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold disabled:opacity-50">
                            {{ proofForm.processing ? 'Mengunggah...' : 'Kirim Bukti Pembayaran' }}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    </div>
</template>
