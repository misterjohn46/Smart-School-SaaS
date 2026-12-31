<script setup>
import { ref } from 'vue';
import { Head, Link, router } from '@inertiajs/vue3';

const props = defineProps({
    website: Object,
    posts: Object,
    filters: Object,
    canLogin: Boolean,
});

const search = ref(props.filters?.search || '');
const type = ref(props.filters?.type || '');

const applyFilter = (newType = type.value) => {
    type.value = newType;
    router.get('/berita', { type: type.value, search: search.value }, { preserveState: true });
};

const getTypeBadge = (t) => {
    switch (t) {
        case 'berita':
            return { label: 'Berita', class: 'bg-blue-50 text-blue-700 border-blue-200' };
        case 'kegiatan':
            return { label: 'Kegiatan', class: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
        case 'prestasi':
            return { label: 'Prestasi', class: 'bg-amber-50 text-amber-700 border-amber-200' };
        default:
            return { label: 'Pengumuman', class: 'bg-indigo-50 text-indigo-700 border-indigo-200' };
    }
};
</script>

<template>
    <Head :title="`Berita & Pengumuman - ${website.school_name}`" />

    <div class="min-h-screen bg-slate-50 text-slate-800 font-sans">
        <header class="bg-white border-b border-slate-200 sticky top-0 z-30">
            <div class="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
                <Link href="/" class="font-extrabold text-sm sm:text-base text-slate-900">
                    &larr; {{ website.school_name }}
                </Link>
                <div class="flex items-center gap-2">
                    <Link href="/ppdb" class="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700">PPDB</Link>
                    <Link v-if="canLogin" href="/login" class="px-4 py-2 rounded-xl bg-[#0066ff] text-white text-xs font-bold">Login SIAKAD</Link>
                </div>
            </div>
        </header>

        <main class="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-6">
            <div>
                <h1 class="text-2xl sm:text-3xl font-black text-slate-900">Berita, Kegiatan & Pengumuman</h1>
                <p class="text-xs sm:text-sm text-slate-500 mt-1">Informasi resmi dan dokumentasi aktivitas warga {{ website.school_name }}</p>
            </div>

            <div class="bg-white border border-slate-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                <div class="flex flex-wrap gap-1.5">
                    <button
                        v-for="tab in [
                            { val: '', label: 'Semua' },
                            { val: 'berita', label: 'Berita' },
                            { val: 'kegiatan', label: 'Kegiatan' },
                            { val: 'prestasi', label: 'Prestasi' },
                            { val: 'pengumuman', label: 'Pengumuman' },
                        ]"
                        :key="tab.val"
                        @click="applyFilter(tab.val)"
                        :class="[
                            'px-3.5 py-1.5 rounded-xl text-xs font-bold transition',
                            type === tab.val ? 'bg-[#0066ff] text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        ]"
                    >
                        {{ tab.label }}
                    </button>
                </div>

                <form @submit.prevent="applyFilter()" class="flex gap-2 w-full sm:w-auto">
                    <input
                        v-model="search"
                        type="text"
                        placeholder="Cari artikel..."
                        class="flex-1 sm:w-56 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs"
                    />
                    <button type="submit" class="px-4 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold">Cari</button>
                </form>
            </div>

            <div v-if="!posts.data || posts.data.length === 0" class="bg-white border border-dashed border-slate-300 rounded-2xl p-12 text-center text-xs text-slate-400">
                Belum ada publikasi yang sesuai filter.
            </div>

            <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                <Link
                    v-for="post in posts.data"
                    :key="post.id"
                    :href="`/berita/${post.slug}`"
                    class="bg-white border border-slate-200 rounded-2xl shadow-sm hover:shadow-md transition overflow-hidden flex flex-col justify-between"
                >
                    <div>
                        <div v-if="post.cover_image_url" class="h-44 bg-slate-100 overflow-hidden">
                            <img :src="post.cover_image_url" :alt="post.title" class="w-full h-full object-cover" />
                        </div>
                        <div class="p-5 space-y-2">
                            <div class="flex items-center justify-between">
                                <span :class="['px-2.5 py-0.5 rounded-md text-[10px] font-bold border', getTypeBadge(post.post_type).class]">
                                    {{ getTypeBadge(post.post_type).label }}
                                </span>
                                <span class="text-[11px] text-slate-400">{{ post.published_at_formatted }}</span>
                            </div>
                            <h2 class="text-base font-bold text-slate-900 line-clamp-2">{{ post.title }}</h2>
                            <p class="text-xs text-slate-600 line-clamp-3">{{ post.excerpt }}</p>
                        </div>
                    </div>
                    <div class="px-5 py-3 bg-slate-50 border-t border-slate-100 text-xs font-bold text-[#0066ff]">
                        Baca Selengkapnya &rarr;
                    </div>
                </Link>
            </div>

            <div v-if="posts.links && posts.links.length > 3" class="flex justify-center gap-1 pt-4">
                <Link
                    v-for="(link, i) in posts.links"
                    :key="i"
                    :href="link.url || '#'"
                    :class="[
                        'px-3 py-1.5 rounded-lg text-xs font-semibold',
                        link.active ? 'bg-[#0066ff] text-white' : 'bg-white border border-slate-200 text-slate-600',
                        !link.url ? 'opacity-40 pointer-events-none' : ''
                    ]"
                    v-html="link.label"
                />
            </div>
        </main>
    </div>
</template>
