<script setup>
import { ref, computed } from 'vue';
import { Head, useForm, router } from '@inertiajs/vue3';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout.vue';

const props = defineProps({
    foundations: { type: Array, default: () => [] },
    selectedFoundationId: Number,
    summary: Object,
    unitReports: { type: Array, default: () => [] },
    allTenants: { type: Array, default: () => [] },
    flashStatus: String,
});

const menus = [
    { label: 'Sekolah Mitra (Tenants)', route: 'central.tenants.index', icon: 'database' },
    { label: 'Dashboard Yayasan', route: 'central.foundations.index', icon: 'chart' },
    { label: 'Paket Langganan SaaS', route: 'central.plans.index', icon: 'rectangle-stack' },
    { label: 'Tagihan SaaS (Invoices)', route: 'central.invoices.index', icon: 'credit-card' },
    { label: 'Sistem & Maintenance', route: 'central.maintenance.index', icon: 'cog' },
    { label: 'Dashboard Operasional', route: 'dashboard', icon: 'home' },
];

const selectedFoundation = computed(() =>
    props.foundations.find((f) => f.id === props.selectedFoundationId) || null
);

const selectFoundation = (id) => {
    router.get(route('central.foundations.index'), { foundation_id: id }, { preserveScroll: true });
};

const formatRupiah = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Number(n || 0));

// Modal Buat Yayasan
const showCreateModal = ref(false);
const createForm = useForm({
    name: '',
    code: '',
    head_name: '',
    phone: '',
    email: '',
    address: '',
    tenant_ids: [],
});

const submitCreate = () => {
    createForm.post(route('central.foundations.store'), {
        preserveScroll: true,
        onSuccess: () => {
            showCreateModal.value = false;
            createForm.reset();
        },
    });
};

// Modal Tautkan Sekolah
const showSyncModal = ref(false);
const syncForm = useForm({ tenant_ids: [] });

const openSyncModal = () => {
    if (!selectedFoundation.value) return;
    syncForm.tenant_ids = [...(selectedFoundation.value.tenant_ids || [])];
    showSyncModal.value = true;
};

const submitSync = () => {
    if (!selectedFoundation.value) return;
    syncForm.put(route('central.foundations.tenants.sync', selectedFoundation.value.id), {
        preserveScroll: true,
        onSuccess: () => { showSyncModal.value = false; },
    });
};

const deleteFoundation = (f) => {
    if (!confirm(`Hapus grup yayasan "${f.name}"? Data sekolah tidak akan ikut terhapus.`)) return;
    router.delete(route('central.foundations.destroy', f.id));
};
</script>

<template>
    <Head title="Dashboard Yayasan (Multi-Sekolah)" />

    <AuthenticatedLayout section-title="Super Admin Platform" :menus="menus">
        <div class="space-y-6">
            <div class="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 class="text-xl font-bold text-slate-900">Dashboard Yayasan (Multi-Sekolah)</h1>
                    <p class="text-xs text-slate-500">Agregat jumlah siswa, guru, keuangan SPP, tunggakan, dan aset dari beberapa unit sekolah sekaligus.</p>
                </div>
                <div class="flex flex-wrap gap-2">
                    <a
                        v-if="selectedFoundation"
                        :href="route('central.foundations.export-pdf', selectedFoundation.id)"
                        target="_blank"
                        class="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold"
                    >
                        Export Laporan PDF
                    </a>
                    <button
                        v-if="selectedFoundation"
                        type="button"
                        @click="openSyncModal"
                        class="px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold"
                    >
                        Atur Unit Sekolah
                    </button>
                    <button
                        type="button"
                        @click="showCreateModal = true"
                        class="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold"
                    >
                        + Tambah Yayasan
                    </button>
                </div>
            </div>

            <div v-if="flashStatus" class="rounded-2xl border border-emerald-200 bg-emerald-50 text-emerald-800 px-4 py-3 text-xs font-bold">
                {{ flashStatus }}
            </div>

            <!-- Pilihan Yayasan -->
            <div v-if="foundations.length" class="flex flex-wrap items-center gap-2">
                <button
                    v-for="f in foundations"
                    :key="f.id"
                    type="button"
                    @click="selectFoundation(f.id)"
                    :class="['px-4 py-2 rounded-xl text-xs font-bold border transition', f.id === selectedFoundationId ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50']"
                >
                    {{ f.name }} ({{ f.tenants_count }} unit)
                </button>
            </div>

            <template v-if="selectedFoundation">
                <!-- 5 KPI Cards -->
                <div class="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Unit Sekolah</div>
                        <div class="text-2xl font-bold text-slate-900 mt-1">{{ summary.schools }}</div>
                    </div>
                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Total Siswa Aktif</div>
                        <div class="text-2xl font-bold text-indigo-600 mt-1">{{ summary.students }}</div>
                    </div>
                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Total Guru</div>
                        <div class="text-2xl font-bold text-sky-600 mt-1">{{ summary.teachers }}</div>
                    </div>
                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">SPP Terkumpul</div>
                        <div class="text-base font-bold text-emerald-700 mt-2 truncate">{{ formatRupiah(summary.collected) }}</div>
                    </div>
                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Sisa Tunggakan</div>
                        <div class="text-base font-bold text-rose-600 mt-2 truncate">{{ formatRupiah(summary.outstanding) }}</div>
                    </div>
                </div>

                <!-- Tabel Perbandingan Antar Unit -->
                <div class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                    <div class="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2">
                        <div class="text-xs font-bold uppercase text-slate-600">Perbandingan Unit &mdash; {{ selectedFoundation.name }}</div>
                        <button type="button" @click="deleteFoundation(selectedFoundation)" class="text-[11px] font-bold text-rose-600 hover:underline">Hapus Grup</button>
                    </div>
                    <div class="overflow-x-auto">
                        <table class="w-full text-left border-collapse">
                            <thead class="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                                <tr>
                                    <th class="py-3 px-4">Unit Sekolah</th>
                                    <th class="py-3 px-4 text-center">Siswa</th>
                                    <th class="py-3 px-4 text-center">Guru</th>
                                    <th class="py-3 px-4 text-right">Terbayar</th>
                                    <th class="py-3 px-4 text-right">Tunggakan</th>
                                    <th class="py-3 px-4 text-center">Rasio Bayar</th>
                                    <th class="py-3 px-4 text-right">Nilai Aset</th>
                                    <th class="py-3 px-4 text-center">Arsip Surat</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-slate-100 text-xs">
                                <tr v-for="u in unitReports" :key="u.tenant_id" class="hover:bg-slate-50/70">
                                    <td class="py-3 px-4 font-bold text-slate-900">{{ u.name }}</td>
                                    <td class="py-3 px-4 text-center">{{ u.students }}</td>
                                    <td class="py-3 px-4 text-center">{{ u.teachers }}</td>
                                    <td class="py-3 px-4 text-right font-mono text-emerald-700">{{ formatRupiah(u.collected) }}</td>
                                    <td class="py-3 px-4 text-right font-mono text-rose-600">{{ formatRupiah(u.outstanding) }}</td>
                                    <td class="py-3 px-4 text-center">
                                        <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">{{ u.collection_rate }}%</span>
                                    </td>
                                    <td class="py-3 px-4 text-right font-mono">{{ formatRupiah(u.asset_value) }}</td>
                                    <td class="py-3 px-4 text-center">{{ u.letters }}</td>
                                </tr>
                                <tr v-if="!unitReports.length">
                                    <td colspan="8" class="py-10 text-center text-slate-400">Belum ada unit sekolah ditautkan. Klik <strong>Atur Unit Sekolah</strong> untuk mulai menggabungkan data.</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </template>

            <div v-else class="bg-white border border-slate-200 rounded-2xl p-12 text-center text-xs text-slate-400">
                Belum ada grup yayasan. Klik <strong>+ Tambah Yayasan</strong> untuk mulai memantau beberapa sekolah dalam satu dashboard.
            </div>
        </div>

        <!-- Modal Buat Yayasan -->
        <div v-if="showCreateModal" class="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
            <div class="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 space-y-4">
                <div class="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h2 class="text-base font-bold text-slate-900">Tambah Grup Yayasan</h2>
                    <button type="button" @click="showCreateModal = false" class="text-slate-400 hover:text-slate-700 font-bold">&times;</button>
                </div>
                <form @submit.prevent="submitCreate" class="space-y-3 text-xs">
                    <div>
                        <label class="font-bold text-slate-700 block mb-1">Nama Yayasan</label>
                        <input v-model="createForm.name" type="text" required placeholder="Contoh: Yayasan Pendidikan Nusantara" class="w-full rounded-xl border-slate-300 text-xs" />
                    </div>
                    <div class="grid grid-cols-2 gap-3">
                        <div>
                            <label class="font-bold text-slate-700 block mb-1">Kode (opsional)</label>
                            <input v-model="createForm.code" type="text" placeholder="YPN-01" class="w-full rounded-xl border-slate-300 text-xs font-mono" />
                        </div>
                        <div>
                            <label class="font-bold text-slate-700 block mb-1">Ketua Yayasan</label>
                            <input v-model="createForm.head_name" type="text" class="w-full rounded-xl border-slate-300 text-xs" />
                        </div>
                    </div>
                    <div>
                        <label class="font-bold text-slate-700 block mb-1">Pilih Unit Sekolah</label>
                        <div class="max-h-40 overflow-y-auto border border-slate-200 rounded-xl p-2 space-y-1">
                            <label v-for="t in allTenants" :key="t.id" class="flex items-center gap-2 px-2 py-1 hover:bg-slate-50 rounded-lg cursor-pointer">
                                <input v-model="createForm.tenant_ids" :value="t.id" type="checkbox" class="rounded border-slate-300 text-indigo-600" />
                                <span>{{ t.name }}</span>
                            </label>
                        </div>
                    </div>
                    <div class="flex justify-end gap-2 pt-2">
                        <button type="button" @click="showCreateModal = false" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-bold">Batal</button>
                        <button type="submit" :disabled="createForm.processing" class="px-4 py-2 rounded-xl bg-slate-900 text-white font-bold">Simpan</button>
                    </div>
                </form>
            </div>
        </div>

        <!-- Modal Atur Unit Sekolah -->
        <div v-if="showSyncModal" class="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
            <div class="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md p-6 space-y-4">
                <div class="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h2 class="text-sm font-bold text-slate-900">Atur Unit Sekolah</h2>
                    <button type="button" @click="showSyncModal = false" class="text-slate-400 hover:text-slate-700 font-bold">&times;</button>
                </div>
                <form @submit.prevent="submitSync" class="space-y-3 text-xs">
                    <div class="max-h-64 overflow-y-auto border border-slate-200 rounded-xl p-2 space-y-1">
                        <label v-for="t in allTenants" :key="t.id" class="flex items-center gap-2 px-2 py-1.5 hover:bg-slate-50 rounded-lg cursor-pointer">
                            <input v-model="syncForm.tenant_ids" :value="t.id" type="checkbox" class="rounded border-slate-300 text-indigo-600" />
                            <span>{{ t.name }}</span>
                        </label>
                    </div>
                    <div class="flex justify-end gap-2 pt-2">
                        <button type="button" @click="showSyncModal = false" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-bold">Batal</button>
                        <button type="submit" :disabled="syncForm.processing" class="px-4 py-2 rounded-xl bg-sky-600 text-white font-bold">Simpan Perubahan</button>
                    </div>
                </form>
            </div>
        </div>
    </AuthenticatedLayout>
</template>
