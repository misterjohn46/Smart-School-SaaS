<script setup>
import { ref } from 'vue';
import { Head, Link, router } from '@inertiajs/vue3';

const props = defineProps({
    books: Array,
    search: String,
});

const q = ref(props.search || '');
const readerBook = ref(null);

const doSearch = () => {
    router.get(route('portal.library.index'), { search: q.value }, { preserveState: true, replace: true });
};
</script>

<template>
    <Head title="Perpustakaan Digital Siswa" />

    <div class="min-h-screen bg-slate-950 text-slate-100 font-sans">
        <header class="sticky top-0 z-20 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 px-4 py-3 flex items-center justify-between gap-3">
            <div class="flex items-center gap-3">
                <Link :href="route('portal.student')" class="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold">←</Link>
                <div>
                    <h1 class="text-sm font-black text-white">Perpustakaan Digital</h1>
                    <p class="text-[11px] text-slate-400">Katalog buku fisik &amp; baca e-book PDF langsung</p>
                </div>
            </div>
        </header>

        <main class="max-w-4xl mx-auto p-4 sm:p-6 space-y-5">
            <form @submit.prevent="doSearch" class="flex gap-2">
                <input v-model="q" type="text" placeholder="Cari judul buku, penulis, atau kategori..." class="flex-1 rounded-xl bg-slate-900 border-slate-700 text-xs text-white" />
                <button type="submit" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white">Cari</button>
            </form>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div v-for="b in books" :key="b.id" class="rounded-2xl bg-slate-900 border border-slate-800 p-4 flex flex-col justify-between gap-3">
                    <div>
                        <span class="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 text-[10px] font-bold uppercase">{{ b.category }}</span>
                        <h3 class="text-sm font-bold text-white mt-2">{{ b.title }}</h3>
                        <p class="text-xs text-slate-400">{{ b.author || 'Penulis tidak tercantum' }}</p>
                        <p class="text-[11px] text-slate-500 mt-1">Kode: {{ b.code }} &bull; Rak: {{ b.shelf_location || '-' }}</p>
                    </div>
                    <div class="flex items-center justify-between pt-2 border-t border-slate-800">
                        <span :class="['text-[11px] font-bold', b.available_copies > 0 ? 'text-emerald-400' : 'text-rose-400']">
                            {{ b.available_copies > 0 ? `Tersedia (${b.available_copies})` : 'Sedang Dipinjam' }}
                        </span>
                        <button v-if="b.has_ebook" type="button" @click="readerBook = b" class="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold">
                            Baca E-Book
                        </button>
                    </div>
                </div>
            </div>
            <div v-if="!books.length" class="text-center py-12 text-xs text-slate-500">Belum ada buku tersedia di katalog.</div>
        </main>

        <div v-if="readerBook" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80" @click.self="readerBook = null">
            <div class="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-4xl h-[86vh] flex flex-col overflow-hidden">
                <div class="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
                    <h3 class="text-sm font-bold text-white truncate">{{ readerBook.title }}</h3>
                    <button type="button" @click="readerBook = null" class="px-3 py-1.5 rounded-lg bg-slate-800 text-xs font-bold text-white">Tutup</button>
                </div>
                <iframe :src="readerBook.ebook_url" class="flex-1 w-full bg-white" title="E-Book PDF"></iframe>
            </div>
        </div>
    </div>
</template>
