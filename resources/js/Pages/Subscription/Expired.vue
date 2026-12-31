<script setup>
import { computed } from 'vue';
import { Head, Link, usePage } from '@inertiajs/vue3';

defineProps({
    school: Object,
    subscription: Object,
});

const page = usePage();
const canManageBilling = computed(() => {
    const roles = page.props.auth?.user?.roles || [];
    return roles.some((role) => ['admin', 'kepala_sekolah', 'operator'].includes(role));
});
</script>

<template>
    <Head title="Masa Aktif Langganan Berakhir" />

    <div class="min-h-screen bg-slate-50 text-slate-800 flex items-center justify-center p-4">
        <div class="max-w-lg w-full bg-white border border-slate-200 rounded-3xl shadow-sm p-6 sm:p-8 space-y-6">
            <div class="flex items-start gap-4">
                <div class="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center shrink-0">
                    <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                </div>
                <div>
                    <span class="inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-rose-100 text-rose-700">
                        {{ subscription.plan_name }} &bull; {{ subscription.state }}
                    </span>
                    <h1 class="text-xl font-bold text-slate-900 mt-1.5">Akses Portal Sekolah Ditangguhkan</h1>
                    <p class="text-xs text-slate-500 mt-1">{{ school.name }} (NPSN: {{ school.npsn }})</p>
                </div>
            </div>

            <div class="p-4 rounded-2xl bg-rose-50/70 border border-rose-200 text-xs text-rose-900 leading-relaxed">
                {{ subscription.reason || 'Masa aktif paket langganan sekolah telah berakhir.' }}
                <div v-if="subscription.expires_at" class="mt-1 font-semibold">
                    Berakhir pada: {{ subscription.expires_at }}
                </div>
            </div>

            <div class="grid grid-cols-2 gap-3 text-xs">
                <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                    <div class="text-slate-400 font-semibold uppercase text-[10px]">Siswa Terdaftar</div>
                    <div class="text-base font-bold text-slate-900 mt-1">
                        {{ subscription.active_students }}
                        <span v-if="subscription.max_students" class="text-xs font-normal text-slate-500">/ {{ subscription.max_students }}</span>
                    </div>
                </div>
                <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                    <div class="text-slate-400 font-semibold uppercase text-[10px]">Guru &amp; PTK</div>
                    <div class="text-base font-bold text-slate-900 mt-1">
                        {{ subscription.active_teachers }}
                        <span v-if="subscription.max_teachers" class="text-xs font-normal text-slate-500">/ {{ subscription.max_teachers }}</span>
                    </div>
                </div>
            </div>

            <p class="text-xs text-slate-600 leading-relaxed">
                Silakan hubungi Administrator Platform SaaS untuk memperpanjang masa aktif atau mengaktifkan paket berlangganan agar seluruh guru, siswa, dan orang tua dapat kembali mengakses portal.
            </p>

            <div class="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <span class="text-[11px] text-slate-400">Data sekolah tetap aman tersimpan.</span>
                <div class="flex items-center gap-2">
                    <Link
                        v-if="canManageBilling"
                        :href="route('subscription.index')"
                        class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition"
                    >
                        Perpanjang Paket
                    </Link>
                    <Link
                        :href="route('logout')"
                        method="post"
                        as="button"
                        class="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition"
                    >
                        Keluar dari Akun
                    </Link>
                </div>
            </div>
        </div>
    </div>
</template>
