<script setup>
import { ref } from 'vue';
import { Head, Link, useForm, router } from '@inertiajs/vue3';

defineProps({
    threads: { type: Array, default: () => [] },
    children: { type: Array, default: () => [] },
    flashStatus: String,
});

const categoryLabels = {
    akademik: 'Akademik',
    perilaku: 'Perilaku',
    kehadiran: 'Kehadiran',
    umum: 'Umum',
};

const activeReplyId = ref(null);
const replyForm = useForm({ message: '' });

const openReply = (thread) => {
    activeReplyId.value = activeReplyId.value === thread.id ? null : thread.id;
    replyForm.reset();
    if (!thread.is_read_by_parent) {
        router.post(route('portal.parent-book.read', thread.id), {}, { preserveScroll: true });
    }
};

const sendReply = (threadId) => {
    replyForm.post(route('portal.parent-book.reply', threadId), {
        preserveScroll: true,
        onSuccess: () => {
            replyForm.reset();
            activeReplyId.value = null;
        },
    });
};
</script>

<template>
    <Head title="Buku Penghubung - Portal Orang Tua" />

    <div class="min-h-screen bg-slate-950 text-slate-100 font-sans pb-10">
        <header class="sticky top-0 z-20 bg-slate-900/90 backdrop-blur border-b border-slate-800 px-4 py-3 flex items-center justify-between gap-3">
            <div>
                <h1 class="text-base font-bold text-white">Buku Penghubung</h1>
                <p class="text-[11px] text-slate-400">Catatan resmi Wali Kelas &amp; Guru BK</p>
            </div>
            <Link :href="route('portal.parent')" class="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200">
                Kembali
            </Link>
        </header>

        <main class="max-w-3xl mx-auto p-4 space-y-4">
            <div v-if="flashStatus" class="rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 px-4 py-3 text-xs font-semibold">
                {{ flashStatus }}
            </div>

            <div v-for="t in threads" :key="t.id" class="rounded-2xl bg-slate-900 border border-slate-800 p-4 space-y-3">
                <div class="flex items-start justify-between gap-2">
                    <div>
                        <div class="flex items-center gap-2">
                            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                                {{ categoryLabels[t.category] || t.category }}
                            </span>
                            <span v-if="!t.is_read_by_parent" class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">Baru</span>
                        </div>
                        <h2 class="text-sm font-bold text-white mt-1">{{ t.subject }}</h2>
                        <div class="text-[11px] text-slate-400">
                            {{ t.student?.user?.name || '-' }} ({{ t.student?.classroom?.name || '-' }}) &bull; {{ t.teacher?.name || 'Guru' }}
                        </div>
                    </div>
                    <button type="button" @click="openReply(t)" class="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shrink-0">
                        Balas ({{ t.replies?.length || 0 }})
                    </button>
                </div>

                <p class="text-xs text-slate-200 whitespace-pre-line bg-slate-950/60 border border-slate-800 rounded-xl p-3">{{ t.message }}</p>

                <div v-if="t.replies?.length" class="pl-3 border-l-2 border-slate-700 space-y-2">
                    <div v-for="r in t.replies" :key="r.id" class="rounded-xl p-3 text-xs" :class="r.sender_role === 'parent' ? 'bg-teal-950/60 border border-teal-800/60' : 'bg-slate-800/70 border border-slate-700'">
                        <div class="font-bold text-[11px] mb-1" :class="r.sender_role === 'parent' ? 'text-teal-300' : 'text-indigo-300'">
                            {{ r.sender_role === 'parent' ? 'Anda (Orang Tua)' : (r.sender?.name || 'Guru') }}
                        </div>
                        <div class="text-slate-200 whitespace-pre-line">{{ r.message }}</div>
                    </div>
                </div>

                <form v-if="activeReplyId === t.id" @submit.prevent="sendReply(t.id)" class="flex gap-2 pt-1">
                    <input v-model="replyForm.message" type="text" required placeholder="Tulis balasan ke wali kelas..." class="flex-1 rounded-xl bg-slate-950 border-slate-700 text-slate-100 text-xs" />
                    <button type="submit" :disabled="replyForm.processing" class="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold">
                        Kirim
                    </button>
                </form>
            </div>

            <div v-if="!threads.length" class="rounded-2xl bg-slate-900 border border-slate-800 p-10 text-center text-xs text-slate-400">
                Belum ada catatan Buku Penghubung dari wali kelas atau guru BK.
            </div>
        </main>
    </div>
</template>
