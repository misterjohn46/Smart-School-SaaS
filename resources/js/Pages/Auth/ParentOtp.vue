<script setup>
import { Head, Link, useForm } from '@inertiajs/vue3';

defineProps({
    maskedPhone: String,
    status: String,
});

const form = useForm({
    otp: '',
});

const submit = () => {
    form.post(route('parent-otp.verify'));
};

const resend = () => {
    form.post(route('parent-otp.resend'), { preserveScroll: true });
};
</script>

<template>
    <Head title="Verifikasi OTP WhatsApp - Portal Orang Tua" />

    <div class="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4 font-sans">
        <div class="max-w-sm w-full bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-5">
            <div class="text-center space-y-1.5">
                <div class="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto font-black text-lg">
                    WA
                </div>
                <h1 class="text-lg font-black text-white">Verifikasi OTP WhatsApp</h1>
                <p class="text-xs text-slate-400">
                    Kami telah mengirimkan 6 digit kode OTP ke nomor <strong class="text-white">{{ maskedPhone }}</strong>.
                </p>
            </div>

            <div v-if="status" class="rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-3 text-xs text-emerald-300 font-semibold text-center">
                {{ status }}
            </div>

            <form @submit.prevent="submit" class="space-y-4">
                <div>
                    <input
                        v-model="form.otp"
                        type="text"
                        inputmode="numeric"
                        maxlength="6"
                        required
                        placeholder="000000"
                        class="w-full text-center tracking-[0.5em] text-2xl font-mono font-black py-3 rounded-2xl bg-slate-950 border border-slate-700 text-emerald-400 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                        autofocus
                    />
                    <p v-if="form.errors.otp" class="text-rose-400 text-xs mt-1.5 text-center">{{ form.errors.otp }}</p>
                </div>

                <button
                    type="submit"
                    :disabled="form.processing"
                    class="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-sm font-bold transition"
                >
                    {{ form.processing ? 'Memverifikasi...' : 'Verifikasi & Masuk' }}
                </button>
            </form>

            <div class="flex items-center justify-between text-xs pt-2 border-t border-slate-800">
                <button type="button" @click="resend" class="text-indigo-400 hover:underline font-semibold">
                    Kirim ulang OTP
                </button>
                <Link :href="route('login')" class="text-slate-400 hover:text-white">
                    Kembali ke Login
                </Link>
            </div>
        </div>
    </div>
</template>
