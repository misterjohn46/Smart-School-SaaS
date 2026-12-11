<script setup>
import { Head, useForm } from '@inertiajs/vue3';
import { ref } from 'vue';
import Sidebar from '@/Components/Sidebar.vue';

const props = defineProps({
    settings: Object,
    webhookUrl: String,
    flashStatus: String,
});

const copiedWebhook = ref(false);

const form = useForm({
    starsender_enabled: Boolean(props.settings?.starsender_enabled),
    starsender_api_key: '',
    clear_starsender_api_key: false,
    starsender_send_attendance_alert: Boolean(props.settings?.starsender_send_attendance_alert ?? true),
    starsender_send_payment_receipt: Boolean(props.settings?.starsender_send_payment_receipt ?? true),

    midtrans_enabled: Boolean(props.settings?.midtrans_enabled),
    midtrans_is_production: Boolean(props.settings?.midtrans_is_production),
    midtrans_merchant_id: props.settings?.midtrans_merchant_id || '',
    midtrans_client_key: props.settings?.midtrans_client_key || '',
    midtrans_server_key: '',
    clear_midtrans_server_key: false,
});

const testForm = useForm({
    phone: '',
    message: 'Uji coba koneksi WhatsApp Starsender dari SIAKAD Sekolah.',
    api_key: '',
});

const submitSettings = () => {
    form.put(route('settings.integrations.update'), {
        preserveScroll: true,
        onSuccess: () => {
            form.starsender_api_key = '';
            form.midtrans_server_key = '';
            form.clear_starsender_api_key = false;
            form.clear_midtrans_server_key = false;
        },
    });
};

const submitTestWa = () => {
    testForm.post(route('settings.integrations.test-starsender'), {
        preserveScroll: true,
    });
};

const copyWebhookUrl = async () => {
    try {
        await navigator.clipboard.writeText(props.webhookUrl || '');
        copiedWebhook.value = true;
        setTimeout(() => {
            copiedWebhook.value = false;
        }, 2000);
    } catch {
        copiedWebhook.value = false;
    }
};

const sourceLabel = (source) => {
    if (source === 'school') return 'Kunci Khusus Sekolah';
    if (source === 'platform') return 'Fallback Platform (.env)';
    return 'Belum Dikonfigurasi';
};
</script>

<template>
    <Head title="Integrasi WhatsApp & Payment Gateway" />

    <div class="min-h-screen bg-slate-50 font-sans text-slate-800 flex">
        <Sidebar sectionTitle="Operasional Sekolah" />

        <div class="flex-1 lg:pl-64 flex flex-col min-w-0">
            <header class="h-auto min-h-16 py-3 border-b border-slate-200 bg-white sticky top-0 z-30 px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 shadow-sm">
                <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-sm">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                    </div>
                    <div>
                        <h1 class="text-lg font-bold text-slate-900 leading-tight">Integrasi WhatsApp &amp; Payment Gateway</h1>
                        <p class="text-xs text-slate-500">Konfigurasi Starsender WA Gateway dan Midtrans Snap per sekolah atau fallback platform</p>
                    </div>
                </div>

                <button
                    type="button"
                    @click="submitSettings"
                    :disabled="form.processing"
                    class="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold shadow-sm transition"
                >
                    {{ form.processing ? 'Menyimpan...' : 'Simpan Konfigurasi' }}
                </button>
            </header>

            <main class="flex-1 p-4 sm:p-6 space-y-6 max-w-7xl w-full mx-auto">
                <div v-if="flashStatus" class="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center justify-between gap-2">
                    <span>{{ flashStatus }}</span>
                </div>

                <!-- Ringkasan Status Integrasi (KPI Cards) -->
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <div class="text-[11px] font-bold uppercase tracking-wider text-slate-400">WhatsApp Starsender</div>
                        <div class="mt-2 flex items-center justify-between">
                            <span class="text-lg font-extrabold" :class="settings.starsender_enabled ? 'text-emerald-600' : 'text-slate-500'">
                                {{ settings.starsender_enabled ? 'Aktif' : 'Nonaktif' }}
                            </span>
                            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600">
                                {{ sourceLabel(settings.starsender_source) }}
                            </span>
                        </div>
                    </div>

                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <div class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Midtrans Payment</div>
                        <div class="mt-2 flex items-center justify-between">
                            <span class="text-lg font-extrabold" :class="settings.midtrans_enabled ? 'text-emerald-600' : 'text-slate-500'">
                                {{ settings.midtrans_enabled ? 'Aktif' : 'Nonaktif' }}
                            </span>
                            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600">
                                {{ sourceLabel(settings.midtrans_source) }}
                            </span>
                        </div>
                    </div>

                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <div class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Mode Midtrans</div>
                        <div class="mt-2 flex items-center justify-between">
                            <span class="text-lg font-extrabold" :class="settings.midtrans_is_production ? 'text-blue-600' : 'text-amber-600'">
                                {{ settings.midtrans_is_production ? 'Production' : 'Sandbox' }}
                            </span>
                            <span class="text-[11px] text-slate-500">Snap API v1</span>
                        </div>
                    </div>

                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <div class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Notifikasi Otomatis</div>
                        <div class="mt-2 text-xs text-slate-600 space-y-1">
                            <div>Presensi RFID: <strong>{{ settings.starsender_send_attendance_alert ? 'Ya' : 'Tidak' }}</strong></div>
                            <div>Bukti Lunas SPP: <strong>{{ settings.starsender_send_payment_receipt ? 'Ya' : 'Tidak' }}</strong></div>
                        </div>
                    </div>
                </div>

                <!-- Form Konfigurasi -->
                <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <!-- Kartu 1: Starsender -->
                    <div class="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
                        <div class="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
                            <div>
                                <h2 class="text-sm font-bold text-slate-900">Starsender WhatsApp Gateway</h2>
                                <p class="text-xs text-slate-500 mt-0.5">Kirim notifikasi presensi siswa dan konfirmasi lunas SPP ke WhatsApp orang tua.</p>
                            </div>
                            <label class="inline-flex items-center gap-2 cursor-pointer shrink-0">
                                <input v-model="form.starsender_enabled" type="checkbox" class="rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
                                <span class="text-xs font-bold text-slate-700">Aktif</span>
                            </label>
                        </div>

                        <div class="space-y-3">
                            <div>
                                <label class="block text-xs font-semibold text-slate-700 mb-1">
                                    Device API Key Starsender
                                    <span v-if="settings.has_starsender_custom_key" class="text-emerald-600 font-normal">
                                        (Tersimpan: {{ settings.starsender_api_key_masked }})
                                    </span>
                                    <span v-else-if="settings.has_platform_starsender" class="text-slate-400 font-normal">
                                        (Kosongkan untuk pakai fallback .env platform)
                                    </span>
                                </label>
                                <input
                                    v-model="form.starsender_api_key"
                                    type="password"
                                    autocomplete="off"
                                    placeholder="Masukkan API Key Device Starsender baru (kosongkan jika tidak mengubah)"
                                    class="w-full rounded-xl border-slate-200 text-xs focus:border-blue-500 focus:ring-blue-500"
                                />
                                <p v-if="form.errors.starsender_api_key" class="text-xs text-rose-600 mt-1">{{ form.errors.starsender_api_key }}</p>
                            </div>

                            <label v-if="settings.has_starsender_custom_key" class="flex items-center gap-2 text-xs text-rose-600">
                                <input v-model="form.clear_starsender_api_key" type="checkbox" class="rounded border-slate-300 text-rose-600" />
                                Hapus API Key khusus sekolah &amp; gunakan fallback .env platform
                            </label>

                            <div class="pt-2 space-y-2 border-t border-slate-100">
                                <label class="flex items-center gap-2 text-xs text-slate-700">
                                    <input v-model="form.starsender_send_attendance_alert" type="checkbox" class="rounded border-slate-300 text-blue-600" />
                                    Kirim pesan WhatsApp otomatis saat siswa tap kartu RFID masuk / pulang
                                </label>
                                <label class="flex items-center gap-2 text-xs text-slate-700">
                                    <input v-model="form.starsender_send_payment_receipt" type="checkbox" class="rounded border-slate-300 text-blue-600" />
                                    Kirim pesan konfirmasi otomatis saat tagihan SPP terbayar via Midtrans
                                </label>
                            </div>
                        </div>

                        <!-- Uji Kirim WA -->
                        <div class="pt-4 border-t border-slate-100 bg-slate-50 rounded-xl p-4 space-y-3">
                            <div class="text-xs font-bold text-slate-800">Uji Coba Kirim WhatsApp</div>
                            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                <input
                                    v-model="testForm.phone"
                                    type="text"
                                    placeholder="No WA tujuan (mis. 08123456789)"
                                    class="rounded-xl border-slate-200 text-xs bg-white focus:border-blue-500 focus:ring-blue-500"
                                />
                                <input
                                    v-model="testForm.api_key"
                                    type="password"
                                    autocomplete="off"
                                    placeholder="API Key uji coba (opsional)"
                                    class="rounded-xl border-slate-200 text-xs bg-white focus:border-blue-500 focus:ring-blue-500"
                                />
                            </div>
                            <div class="flex flex-wrap items-center gap-2">
                                <input
                                    v-model="testForm.message"
                                    type="text"
                                    placeholder="Isi pesan uji coba"
                                    class="flex-1 min-w-0 rounded-xl border-slate-200 text-xs bg-white focus:border-blue-500 focus:ring-blue-500"
                                />
                                <button
                                    type="button"
                                    @click="submitTestWa"
                                    :disabled="testForm.processing"
                                    class="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold transition shrink-0"
                                >
                                    {{ testForm.processing ? 'Mengirim...' : 'Kirim Pesan Tes' }}
                                </button>
                            </div>
                            <p v-if="testForm.errors.phone || testForm.errors.test_phone" class="text-xs text-rose-600">
                                {{ testForm.errors.phone || testForm.errors.test_phone }}
                            </p>
                        </div>
                    </div>

                    <!-- Kartu 2: Midtrans -->
                    <div class="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
                        <div class="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
                            <div>
                                <h2 class="text-sm font-bold text-slate-900">Midtrans Snap Payment Gateway</h2>
                                <p class="text-xs text-slate-500 mt-0.5">Terima pembayaran SPP online (QRIS, Virtual Account, E-Wallet) langsung dari Portal Siswa &amp; Orang Tua.</p>
                            </div>
                            <label class="inline-flex items-center gap-2 cursor-pointer shrink-0">
                                <input v-model="form.midtrans_enabled" type="checkbox" class="rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
                                <span class="text-xs font-bold text-slate-700">Aktif</span>
                            </label>
                        </div>

                        <div class="space-y-3">
                            <label class="flex items-center gap-2 text-xs font-semibold text-slate-700">
                                <input v-model="form.midtrans_is_production" type="checkbox" class="rounded border-slate-300 text-blue-600" />
                                Mode Production (hapus centang untuk mode Sandbox / uji coba)
                            </label>

                            <div>
                                <label class="block text-xs font-semibold text-slate-700 mb-1">Merchant ID (Opsional)</label>
                                <input
                                    v-model="form.midtrans_merchant_id"
                                    type="text"
                                    placeholder="G123456789"
                                    class="w-full rounded-xl border-slate-200 text-xs focus:border-blue-500 focus:ring-blue-500"
                                />
                            </div>

                            <div>
                                <label class="block text-xs font-semibold text-slate-700 mb-1">
                                    Client Key
                                    <span v-if="settings.has_platform_midtrans && !form.midtrans_client_key" class="text-slate-400 font-normal">
                                        (Kosongkan untuk fallback .env platform)
                                    </span>
                                </label>
                                <input
                                    v-model="form.midtrans_client_key"
                                    type="text"
                                    placeholder="SB-Mid-client-..."
                                    class="w-full rounded-xl border-slate-200 text-xs focus:border-blue-500 focus:ring-blue-500"
                                />
                            </div>

                            <div>
                                <label class="block text-xs font-semibold text-slate-700 mb-1">
                                    Server Key
                                    <span v-if="settings.has_midtrans_custom_key" class="text-emerald-600 font-normal">
                                        (Tersimpan: {{ settings.midtrans_server_key_masked }})
                                    </span>
                                </label>
                                <input
                                    v-model="form.midtrans_server_key"
                                    type="password"
                                    autocomplete="off"
                                    placeholder="Masukkan Server Key Midtrans baru (kosongkan jika tidak mengubah)"
                                    class="w-full rounded-xl border-slate-200 text-xs focus:border-blue-500 focus:ring-blue-500"
                                />
                            </div>

                            <label v-if="settings.has_midtrans_custom_key" class="flex items-center gap-2 text-xs text-rose-600">
                                <input v-model="form.clear_midtrans_server_key" type="checkbox" class="rounded border-slate-300 text-rose-600" />
                                Hapus kunci Midtrans khusus sekolah &amp; gunakan fallback .env platform
                            </label>
                        </div>

                        <!-- URL Notification Webhook Midtrans -->
                        <div class="pt-4 border-t border-slate-100 bg-slate-50 rounded-xl p-4 space-y-2">
                            <div class="text-xs font-bold text-slate-800">Payment Notification URL (Webhook Midtrans)</div>
                            <p class="text-[11px] text-slate-500">
                                Salin URL di bawah ke dashboard Midtrans &rarr; Settings &rarr; Configuration &rarr; Payment Notification URL.
                            </p>
                            <div class="flex items-center gap-2">
                                <input
                                    :value="webhookUrl"
                                    type="text"
                                    readonly
                                    class="flex-1 min-w-0 rounded-xl border-slate-200 bg-white text-xs font-mono text-slate-700"
                                />
                                <button
                                    type="button"
                                    @click="copyWebhookUrl"
                                    class="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold transition shrink-0"
                                >
                                    {{ copiedWebhook ? 'Tersalin' : 'Salin URL' }}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    </div>
</template>
