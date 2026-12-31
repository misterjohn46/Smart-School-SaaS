<script setup>
import { Head } from '@inertiajs/vue3';

defineProps({
    valid: Boolean,
    token: String,
    letter: Object,
    school: Object,
});
</script>

<template>
    <Head title="Verifikasi Keaslian Surat" />

    <div class="min-h-screen bg-slate-50 flex items-center justify-center p-4 font-sans text-slate-800">
        <div class="w-full max-w-lg bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
            <div :class="['px-6 py-5 border-b', valid ? 'bg-emerald-50 border-emerald-200' : 'bg-rose-50 border-rose-200']">
                <div class="text-[11px] font-bold uppercase tracking-wider" :class="valid ? 'text-emerald-700' : 'text-rose-700'">
                    {{ valid ? 'Dokumen Resmi Terverifikasi' : 'Dokumen Tidak Ditemukan' }}
                </div>
                <h1 class="text-lg font-bold text-slate-900 mt-1">
                    {{ valid ? school.name : 'Verifikasi Gagal' }}
                </h1>
                <p v-if="valid" class="text-xs text-slate-600 mt-0.5">NPSN: {{ school.npsn }} &bull; {{ school.address }}</p>
            </div>

            <div class="p-6 space-y-4 text-xs">
                <div class="flex items-center justify-between rounded-xl bg-slate-50 border border-slate-200 px-4 py-3">
                    <span class="text-slate-500 font-semibold">Kode Verifikasi</span>
                    <span class="font-mono font-bold text-slate-900">{{ token }}</span>
                </div>

                <template v-if="valid && letter">
                    <div class="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                        <div class="px-4 py-2.5 flex justify-between gap-4">
                            <span class="text-slate-500">Nomor Surat</span>
                            <span class="font-mono font-bold text-slate-900 text-right">{{ letter.reference_number }}</span>
                        </div>
                        <div class="px-4 py-2.5 flex justify-between gap-4">
                            <span class="text-slate-500">Perihal</span>
                            <span class="font-bold text-slate-900 text-right">{{ letter.subject }}</span>
                        </div>
                        <div class="px-4 py-2.5 flex justify-between gap-4">
                            <span class="text-slate-500">{{ letter.direction === 'inbound' ? 'Pengirim' : 'Tujuan' }}</span>
                            <span class="font-semibold text-slate-800 text-right">{{ letter.counterparty_name }}</span>
                        </div>
                        <div class="px-4 py-2.5 flex justify-between gap-4">
                            <span class="text-slate-500">Tanggal Surat</span>
                            <span class="font-semibold text-slate-800">{{ letter.letter_date }}</span>
                        </div>
                        <div class="px-4 py-2.5 flex justify-between gap-4">
                            <span class="text-slate-500">Penandatangan</span>
                            <span class="font-semibold text-slate-800 text-right">{{ letter.signer_name || '-' }} ({{ letter.signer_title || 'Kepala Sekolah' }})</span>
                        </div>
                        <div class="px-4 py-2.5 flex justify-between gap-4">
                            <span class="text-slate-500">Status</span>
                            <span class="font-bold uppercase text-emerald-700">{{ letter.status.replace('_', ' ') }}</span>
                        </div>
                    </div>
                </template>
                <p v-else class="text-slate-600 leading-relaxed">
                    Kode verifikasi di atas tidak cocok dengan arsip resmi mana pun. Pastikan tautan atau kode QR berasal dari dokumen asli yang diterbitkan sekolah.
                </p>
            </div>
        </div>
    </div>
</template>
