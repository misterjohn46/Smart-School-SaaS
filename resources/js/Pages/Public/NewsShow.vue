<script setup>
import { Head, Link } from '@inertiajs/vue3';

defineProps({
    website: Object,
    post: Object,
    relatedPosts: {
        type: Array,
        default: () => [],
    },
    canLogin: Boolean,
});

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
    <Head :title="`${post.title} - ${website.school_name}`" />

    <div class="min-h-screen bg-slate-50 text-slate-800 font-sans">
        <header class="bg-white border-b border-slate-200 sticky top-0 z-30">
            <div class="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
                <Link href="/berita" class="font-bold text-xs sm:text-sm text-slate-700 hover:text-slate-900">
                    &larr; Kembali ke Daftar Berita
                </Link>
                <div class="flex items-center gap-2">
                    <Link href="/" class="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700">Beranda</Link>
                    <Link v-if="canLogin" href="/login" class="px-4 py-1.5 rounded-xl bg-[#0066ff] text-white text-xs font-bold">Login</Link>
                </div>
            </div>
        </header>

        <main class="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
            <article class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                <div v-if="post.cover_image_url" class="max-h-[420px] w-full bg-slate-100 overflow-hidden">
                    <img :src="post.cover_image_url" :alt="post.title" class="w-full h-full object-cover" />
                </div>

                <div class="p-6 sm:p-8 space-y-4">
                    <div class="flex flex-wrap items-center gap-2 text-xs">
                        <span :class="['px-2.5 py-0.5 rounded-md text-[11px] font-bold border', getTypeBadge(post.post_type).class]">
                            {{ getTypeBadge(post.post_type).label }}
                        </span>
                        <span class="text-slate-500">Dipublikasikan {{ post.published_at_formatted }}</span>
                        <span class="text-slate-400">•</span>
                        <span class="text-slate-600 font-semibold">Oleh {{ post.author_name }}</span>
                        <span v-if="post.event_date_formatted" class="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 font-semibold">
                            Tanggal Kegiatan: {{ post.event_date_formatted }}
                        </span>
                    </div>

                    <h1 class="text-2xl sm:text-3xl font-black text-slate-900 leading-tight">{{ post.title }}</h1>

                    <div class="pt-4 border-t border-slate-100 text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                        {{ post.content }}
                    </div>
                </div>
            </article>

            <section v-if="relatedPosts.length > 0" class="space-y-4">
                <h2 class="text-base font-extrabold text-slate-900">Berita & Informasi Lainnya</h2>
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <Link
                        v-for="item in relatedPosts"
                        :key="item.id"
                        :href="`/berita/${item.slug}`"
                        class="bg-white border border-slate-200 rounded-2xl p-4 hover:border-indigo-300 transition space-y-1.5"
                    >
                        <div class="text-[10px] font-bold text-indigo-600 uppercase">{{ getTypeBadge(item.post_type).label }}</div>
                        <h3 class="text-xs font-bold text-slate-900 line-clamp-2">{{ item.title }}</h3>
                        <p class="text-[11px] text-slate-400">{{ item.published_at_formatted }}</p>
                    </Link>
                </div>
            </section>
        </main>
    </div>
</template>
