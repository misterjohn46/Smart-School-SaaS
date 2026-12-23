<script setup>
import { ref } from 'vue';
import { Head, router } from '@inertiajs/vue3';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout.vue';

const props = defineProps({
    backups: Array,
    installerChecks: Object,
    domains: Array,
    centralDomain: String,
    vpsIp: String,
    autoSslEnabled: Boolean,
    autoSslDriver: String,
    healthReport: { type: Object, default: () => ({ healthy: true, checks: [], issues: [] }) },
    alertChannels: { type: Object, default: () => ({ enabled: false, telegram_configured: false, whatsapp_configured: false }) },
    flashStatus: String,
    flashError: String,
});

const menus = [
    { label: 'Sekolah Mitra (Tenants)', route: 'central.tenants.index', icon: 'database' },
    { label: 'Dashboard Yayasan', route: 'central.foundations.index', icon: 'chart' },
    { label: 'Paket Langganan SaaS', route: 'central.plans.index', icon: 'rectangle-stack' },
    { label: 'Tagihan SaaS (Invoices)', route: 'central.invoices.index', icon: 'credit-card' },
    { label: 'Sistem & Maintenance', route: 'central.maintenance.index', icon: 'cog' },
    { label: 'Dashboard Operasional', route: 'dashboard', icon: 'home' },
];

const activeTab = ref('backups'); // backups | installer | dns | monitoring
const backingUp = ref(false);
const alertLoading = ref(false);
const alertMessage = ref('');
const alertOk = ref(false);
const dnsInput = ref('');
const dnsLoading = ref(false);
const dnsResult = ref(null);
const dnsError = ref('');
const sslLoading = ref(false);
const sslStatus = ref('');
const sslError = ref('');
const sslHint = ref('');

const csrfToken = () => document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';

const runBackup = () => {
    backingUp.value = true;
    router.post(route('central.maintenance.backups.store'), {}, {
        preserveScroll: true,
        onFinish: () => {
            backingUp.value = false;
        },
    });
};

const deleteBackup = (filename) => {
    if (!confirm(`Hapus file backup "${filename}"?`)) return;
    router.delete(route('central.maintenance.backups.destroy', filename), { preserveScroll: true });
};

const runInstaller = (action) => {
    router.post(route('central.maintenance.installer.action'), { action }, { preserveScroll: true });
};

const verifyDomain = async (domainName = null) => {
    const target = (domainName || dnsInput.value || '').trim();
    if (!target) return;
    dnsInput.value = target;
    dnsLoading.value = true;
    dnsError.value = '';
    dnsResult.value = null;
    sslStatus.value = '';
    sslError.value = '';
    sslHint.value = '';
    try {
        const res = await fetch(route('central.maintenance.domains.verify'), {
            method: 'POST',
            credentials: 'same-origin',
            headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN': csrfToken(),
                'X-Requested-With': 'XMLHttpRequest',
            },
            body: JSON.stringify({ domain: target }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
            const firstErr = Object.values(data?.errors || {})?.[0]?.[0];
            throw new Error(firstErr || data?.message || 'Gagal memeriksa DNS domain.');
        }
        dnsResult.value = data;
    } catch (err) {
        dnsError.value = err?.message || 'Terjadi kesalahan saat verifikasi DNS.';
    } finally {
        dnsLoading.value = false;
    }
};

const provisionSsl = async (domainName) => {
    const target = (domainName || '').trim();
    if (!target) return;
    sslLoading.value = true;
    sslStatus.value = '';
    sslError.value = '';
    sslHint.value = '';
    try {
        const res = await fetch(route('central.maintenance.domains.provision-ssl'), {
            method: 'POST',
            credentials: 'same-origin',
            headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN': csrfToken(),
                'X-Requested-With': 'XMLHttpRequest',
            },
            body: JSON.stringify({ domain: target }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data?.provisioned) {
            sslError.value = data?.message || 'Gagal menerbitkan sertifikat SSL otomatis.';
            sslHint.value = data?.sudoers_hint || '';
            return;
        }
        sslStatus.value = data.message || `SSL berhasil diterbitkan untuk ${target}.`;
        if (dnsResult.value && dnsResult.value.domain === target && data.ssl) {
            dnsResult.value = { ...dnsResult.value, ssl: data.ssl };
        }
    } catch (err) {
        sslError.value = err?.message || 'Terjadi kesalahan saat menerbitkan SSL.';
    } finally {
        sslLoading.value = false;
    }
};

const sendTestAlert = async () => {
    alertLoading.value = true;
    alertMessage.value = '';
    alertOk.value = false;
    try {
        const res = await fetch(route('central.maintenance.health.test-alert'), {
            method: 'POST',
            credentials: 'same-origin',
            headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN': csrfToken(),
                'X-Requested-With': 'XMLHttpRequest',
            },
        });
        const data = await res.json().catch(() => ({}));
        alertOk.value = Boolean(res.ok && data?.sent);
        alertMessage.value = data?.message || (alertOk.value ? 'Pesan uji coba terkirim.' : 'Gagal mengirim pesan uji.');
    } catch (err) {
        alertMessage.value = err?.message || 'Terjadi kesalahan saat mengirim pesan uji.';
    } finally {
        alertLoading.value = false;
    }
};
</script>

<template>
    <Head title="Sistem & Maintenance Platform SaaS" />

    <AuthenticatedLayout section-title="Super Admin Platform" :menus="menus">
        <div class="space-y-6">
            <div class="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 class="text-xl font-bold text-slate-900">Sistem, Backup &amp; Verifikasi Domain</h1>
                    <p class="text-xs text-slate-500">
                        Backup database otomatis (harian pukul 02:00), Web Installer readiness wizard, dan cek DNS CNAME / SSL custom domain.
                    </p>
                </div>
                <button
                    type="button"
                    @click="runBackup"
                    :disabled="backingUp"
                    class="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-xs font-bold"
                >
                    {{ backingUp ? 'Membuat Backup...' : '+ Backup Database Sekarang' }}
                </button>
            </div>

            <div v-if="flashStatus" class="rounded-2xl border border-emerald-200 bg-emerald-50 text-emerald-800 px-4 py-3 text-xs font-bold">
                {{ flashStatus }}
            </div>
            <div v-if="flashError" class="rounded-2xl border border-rose-200 bg-rose-50 text-rose-800 px-4 py-3 text-xs font-bold">
                {{ flashError }}
            </div>

            <!-- Tabs -->
            <div class="inline-flex rounded-xl bg-slate-200/70 p-1 text-xs font-bold">
                <button type="button" @click="activeTab = 'backups'" :class="['px-4 py-1.5 rounded-lg transition', activeTab === 'backups' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600']">
                    Backup Database ({{ backups.length }})
                </button>
                <button type="button" @click="activeTab = 'installer'" :class="['px-4 py-1.5 rounded-lg transition', activeTab === 'installer' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600']">
                    Web Installer Wizard ({{ installerChecks.passed }}/{{ installerChecks.total }})
                </button>
                <button type="button" @click="activeTab = 'dns'" :class="['px-4 py-1.5 rounded-lg transition', activeTab === 'dns' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600']">
                    Verifikasi DNS &amp; Auto-SSL
                </button>
                <button type="button" @click="activeTab = 'monitoring'" :class="['px-4 py-1.5 rounded-lg transition', activeTab === 'monitoring' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600']">
                    Monitoring &amp; Alert ({{ healthReport.healthy ? 'Sehat' : `${healthReport.issues.length} Isu` }})
                </button>
            </div>

            <!-- Tab 1: Backups -->
            <div v-if="activeTab === 'backups'" class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                <div class="overflow-x-auto">
                    <table class="w-full text-left border-collapse">
                        <thead class="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                            <tr>
                                <th class="py-3 px-4">Nama Berkas</th>
                                <th class="py-3 px-4 text-center">Ukuran</th>
                                <th class="py-3 px-4 text-center">Dibuat</th>
                                <th class="py-3 px-4 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-slate-100 text-xs">
                            <tr v-for="b in backups" :key="b.filename" class="hover:bg-slate-50/70">
                                <td class="py-3 px-4 font-mono font-bold text-slate-900">{{ b.filename }}</td>
                                <td class="py-3 px-4 text-center text-slate-600">{{ b.size_kb }} KB</td>
                                <td class="py-3 px-4 text-center text-slate-600">{{ b.created_at }}</td>
                                <td class="py-3 px-4 text-right whitespace-nowrap space-x-2">
                                    <a :href="route('central.maintenance.backups.download', b.filename)" class="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold">Download</a>
                                    <button type="button" @click="deleteBackup(b.filename)" class="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold">Hapus</button>
                                </td>
                            </tr>
                            <tr v-if="!backups.length">
                                <td colspan="4" class="py-10 text-center text-slate-400">Belum ada file backup database tersimpan.</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- Tab 2: Web Installer Wizard -->
            <div v-else-if="activeTab === 'installer'" class="space-y-4">
                <div class="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 class="text-sm font-bold text-slate-900">Status Kesiapan Server &amp; Setup Wizard</h2>
                        <p class="text-xs text-slate-500">
                            {{ installerChecks.ready ? 'Seluruh prasyarat server sudah siap produksi.' : 'Beberapa prasyarat memerlukan perhatian.' }}
                        </p>
                    </div>
                    <div class="flex flex-wrap gap-2 text-xs">
                        <button type="button" @click="runInstaller('migrate')" class="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold">Jalankan Migrasi</button>
                        <button type="button" @click="runInstaller('storage_link')" class="px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold">Buat Storage Link</button>
                        <button type="button" @click="runInstaller('optimize_clear')" class="px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold">Clear Cache</button>
                    </div>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div v-for="item in installerChecks.items" :key="item.label" class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex items-center justify-between gap-3">
                        <div class="min-w-0">
                            <div class="text-xs font-bold text-slate-900">{{ item.label }}</div>
                            <div class="text-[11px] text-slate-500 truncate">{{ item.detail }}</div>
                        </div>
                        <span :class="['px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border shrink-0', item.ok ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-rose-50 text-rose-700 border-rose-200']">
                            {{ item.ok ? 'OK' : 'Cek' }}
                        </span>
                    </div>
                </div>
            </div>

            <!-- Tab 3: DNS CNAME & Auto-SSL Verification -->
            <div v-else-if="activeTab === 'dns'" class="space-y-4">
                <div class="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
                    <div class="flex flex-wrap items-start justify-between gap-3">
                        <div>
                            <h2 class="text-sm font-bold text-slate-900">Alat Verifikasi DNS CNAME / A Record &amp; Auto-SSL</h2>
                            <p class="text-xs text-slate-500">
                                Target CNAME: <code class="font-mono text-slate-800">{{ centralDomain }}</code> &bull;
                                Target A Record IP: <code class="font-mono text-slate-800">{{ vpsIp || '-' }}</code>
                            </p>
                        </div>
                        <span :class="['px-2.5 py-1 rounded-full text-[10px] font-bold uppercase border shrink-0', autoSslEnabled ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-800 border-amber-200']">
                            Auto-SSL ({{ autoSslDriver }}): {{ autoSslEnabled ? 'Aktif' : 'Manual' }}
                        </span>
                    </div>

                    <form @submit.prevent="verifyDomain()" class="flex flex-wrap gap-2">
                        <input v-model="dnsInput" type="text" placeholder="portal.sekolahanda.sch.id" class="flex-1 min-w-[240px] rounded-xl border-slate-300 text-xs font-mono" />
                        <button type="submit" :disabled="dnsLoading" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold">
                            {{ dnsLoading ? 'Memeriksa...' : 'Verifikasi DNS & SSL' }}
                        </button>
                    </form>

                    <div v-if="dnsError" class="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs font-bold text-rose-700">{{ dnsError }}</div>

                    <div v-if="dnsResult" class="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2 text-xs">
                        <div class="flex flex-wrap items-center gap-2">
                            <span class="font-mono font-bold text-slate-900">{{ dnsResult.domain }}</span>
                            <span :class="['px-2 py-0.5 rounded-full text-[10px] font-bold border', dnsResult.dns_ready ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-800 border-amber-200']">
                                DNS: {{ dnsResult.dns_ready ? 'TERARAH' : 'BELUM COCOK' }}
                            </span>
                            <span :class="['px-2 py-0.5 rounded-full text-[10px] font-bold border', dnsResult.ssl.valid ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-rose-50 text-rose-700 border-rose-200']">
                                SSL: {{ dnsResult.ssl.valid ? `VALID (${dnsResult.ssl.days_remaining} hari)` : 'BELUM AKTIF' }}
                            </span>
                        </div>
                        <div class="text-slate-600">A Record: {{ dnsResult.a_records.length ? dnsResult.a_records.join(', ') : '-' }}</div>
                        <div class="text-slate-600">CNAME Record: {{ dnsResult.cname_records.length ? dnsResult.cname_records.join(', ') : '-' }}</div>
                        <div v-if="dnsResult.ssl.issuer" class="text-slate-600">Issuer SSL: {{ dnsResult.ssl.issuer }} (Expired: {{ dnsResult.ssl.expires_at }})</div>
                        <div v-if="!dnsResult.ssl.valid" class="pt-2 space-y-2">
                            <div class="flex flex-wrap items-center gap-2">
                                <button
                                    v-if="dnsResult.is_registered"
                                    type="button"
                                    @click="provisionSsl(dnsResult.domain)"
                                    :disabled="sslLoading"
                                    class="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-bold"
                                >
                                    {{ sslLoading ? 'Menerbitkan SSL...' : 'Terbitkan SSL Otomatis' }}
                                </button>
                                <span v-else class="text-[11px] font-semibold text-amber-700">
                                    Daftarkan domain ke sekolah mitra terlebih dahulu untuk mengaktifkan Auto-SSL.
                                </span>
                            </div>
                            <div v-if="sslStatus" class="rounded-lg bg-emerald-50 border border-emerald-200 p-2.5 text-[11px] font-bold text-emerald-800">{{ sslStatus }}</div>
                            <div v-if="sslError" class="rounded-lg bg-rose-50 border border-rose-200 p-2.5 text-[11px] text-rose-800 space-y-1">
                                <div class="font-bold">{{ sslError }}</div>
                                <div v-if="sslHint" class="font-mono text-[10px] bg-white border border-rose-200 rounded px-2 py-1">{{ sslHint }}</div>
                            </div>
                            <div class="text-[11px] font-bold text-slate-700">Perintah CLI Certbot (opsi manual / CloudPanel Let's Encrypt):</div>
                            <code class="block bg-slate-900 text-emerald-400 rounded-lg px-3 py-2 text-[11px] break-all">{{ dnsResult.certbot_command }}</code>
                        </div>
                    </div>
                </div>

                <div class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                    <div class="px-4 py-3 bg-slate-50 border-b border-slate-200 text-xs font-bold uppercase text-slate-600">Domain Terdaftar Sekolah Mitra</div>
                    <div class="divide-y divide-slate-100 text-xs">
                        <div v-for="d in domains" :key="d.id" class="px-4 py-3 flex items-center justify-between gap-2">
                            <div>
                                <div class="font-mono font-bold text-slate-900">{{ d.domain }}</div>
                                <div class="text-[11px] text-slate-500">{{ d.tenant_name }}</div>
                            </div>
                            <button type="button" @click="verifyDomain(d.domain)" class="px-3 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold">
                                Cek DNS/SSL
                            </button>
                        </div>
                        <div v-if="!domains.length" class="p-6 text-center text-slate-400">Belum ada domain terdaftar.</div>
                    </div>
                </div>
            </div>

            <!-- Tab 4: Monitoring & Alert WA/Telegram -->
            <div v-else class="space-y-4">
                <div class="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h2 class="text-sm font-bold text-slate-900">Monitoring Kesehatan Server &amp; Alert Otomatis</h2>
                        <p class="text-xs text-slate-500">
                            Cek otomatis harian pukul 07:00 (DB, disk VPS, backup terbaru, failed jobs, &amp; masa berlaku SSL). Terakhir diperiksa: {{ healthReport.checked_at }}.
                        </p>
                        <div class="flex flex-wrap gap-2 mt-2 text-[10px] font-bold uppercase">
                            <span :class="['px-2 py-0.5 rounded-full border', alertChannels.enabled ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-800 border-amber-200']">
                                Alert Otomatis: {{ alertChannels.enabled ? 'Aktif' : 'Nonaktif' }}
                            </span>
                            <span :class="['px-2 py-0.5 rounded-full border', alertChannels.telegram_configured ? 'bg-sky-50 text-sky-700 border-sky-200' : 'bg-slate-100 text-slate-500 border-slate-200']">
                                Telegram: {{ alertChannels.telegram_configured ? 'Siap' : 'Belum Diisi' }}
                            </span>
                            <span :class="['px-2 py-0.5 rounded-full border', alertChannels.whatsapp_configured ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-100 text-slate-500 border-slate-200']">
                                WA Starsender: {{ alertChannels.whatsapp_configured ? 'Siap' : 'Belum Diisi' }}
                            </span>
                        </div>
                    </div>
                    <button
                        type="button"
                        @click="sendTestAlert"
                        :disabled="alertLoading"
                        class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-bold shrink-0"
                    >
                        {{ alertLoading ? 'Mengirim...' : 'Kirim Pesan Uji Alert' }}
                    </button>
                </div>

                <div v-if="alertMessage" :class="['rounded-xl border px-4 py-3 text-xs font-bold', alertOk ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-rose-50 border-rose-200 text-rose-800']">
                    {{ alertMessage }}
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div v-for="c in healthReport.checks" :key="c.key" class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex items-center justify-between gap-3">
                        <div class="min-w-0">
                            <div class="text-xs font-bold text-slate-900">{{ c.label }}</div>
                            <div class="text-[11px] text-slate-500">{{ c.message }}</div>
                        </div>
                        <div class="text-right shrink-0">
                            <div class="text-sm font-bold text-slate-900">{{ c.value }}</div>
                            <span :class="['inline-block mt-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border', c.status === 'ok' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-rose-50 text-rose-700 border-rose-200']">
                                {{ c.status }}
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </AuthenticatedLayout>
</template>
