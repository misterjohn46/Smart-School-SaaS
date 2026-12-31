<script setup>
import { computed } from 'vue';
import { Head, Link } from '@inertiajs/vue3';

const props = defineProps({
    website: Object,
    departments: {
        type: Array,
        default: () => [],
    },
    activePpdbBatches: {
        type: Array,
        default: () => [],
    },
    announcements: {
        type: Array,
        default: () => [],
    },
    canLogin: Boolean,
});

const missionItems = computed(() => {
    return (props.website?.mission || '')
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);
});

const brandColor = computed(() => /^#[0-9a-f]{6}$/i.test(props.website.primary_color)
    ? props.website.primary_color
    : '#2563eb');

const getTypeBadge = (type) => {
    switch (type) {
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
    <Head :title="website.school_name" />

    <div class="min-h-screen bg-slate-50 text-slate-800 font-sans" :style="{ '--school-accent': brandColor }">
        <!-- ======================== NAVBAR PUBLIK SEKOLAH ======================== -->
        <header class="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
            <div class="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
                <Link href="/" class="flex items-center gap-3 min-w-0">
                    <img
                        v-if="website.logo_url"
                        :src="website.logo_url"
                        :alt="website.school_name"
                        class="w-10 h-10 rounded-xl object-contain border border-slate-200 bg-white p-1 shrink-0"
                    />
                    <div
                        v-else
                        class="w-10 h-10 rounded-xl flex items-center justify-center font-black text-white shrink-0"
                        :style="{ backgroundColor: website.primary_color || '#0066ff' }"
                    >
                        {{ (website.school_name || 'S').charAt(0) }}
                    </div>
                    <div class="min-w-0">
                        <span class="font-extrabold text-sm sm:text-base text-slate-900 block truncate">{{ website.school_name }}</span>
                        <span class="text-[11px] text-slate-500 block truncate">
                            <template v-if="website.npsn">NPSN {{ website.npsn }} • </template>{{ website.accreditation }}
                        </span>
                    </div>
                </Link>

                <nav aria-label="Navigasi sekolah" class="hidden lg:flex items-center gap-6 text-sm font-semibold text-slate-600">
                    <a href="#profil" class="hover:text-slate-900 transition">Profil & Visi Misi</a>
                    <a v-if="departments.length" href="#jurusan" class="hover:text-slate-900 transition">Program Keahlian</a>
                    <Link href="/berita" class="hover:text-slate-900 transition">Berita & Kegiatan</Link>
                    <Link href="/ppdb" class="hover:text-slate-900 transition">PPDB Online</Link>
                </nav>

                <div class="flex items-center gap-2 shrink-0">
                    <Link
                        v-if="canLogin"
                        href="/login"
                        class="inline-flex min-h-11 items-center rounded-full bg-slate-900 px-4 text-xs font-bold text-white transition hover:bg-slate-700"
                    >
                        Login SIAKAD
                    </Link>
                </div>
            </div>
            <nav aria-label="Navigasi sekolah" class="flex gap-5 overflow-x-auto border-t border-slate-100 px-4 text-sm font-medium lg:hidden">
                <a href="#profil" class="shrink-0 py-3">Profil</a>
                <a v-if="departments.length" href="#jurusan" class="shrink-0 py-3">Jurusan</a>
                <Link href="/berita" class="shrink-0 py-3">Berita</Link>
                <Link href="/ppdb" class="shrink-0 py-3">PPDB</Link>
            </nav>
        </header>

        <!-- ======================== HERO SECTION ======================== -->
        <section class="border-b border-slate-200 bg-white">
            <div class="mx-auto grid max-w-7xl items-center gap-5 px-4 py-8 sm:px-6 sm:py-12 lg:grid-cols-2 lg:gap-14 lg:py-20">
                <div class="min-w-0">
                    <div aria-hidden="true" class="mb-4 h-1 w-12 rounded-full bg-[var(--school-accent)]"></div>
                    <h1 class="break-words text-4xl font-black leading-[1.08] tracking-tight text-slate-950 sm:text-5xl xl:text-6xl">
                        {{ website.school_name }}
                    </h1>
                    <p v-if="website.hero_title && website.hero_title !== website.school_name" class="mt-4 text-lg font-semibold leading-snug text-slate-800">
                        {{ website.hero_title }}
                    </p>
                    <p class="mt-3 max-w-lg text-sm leading-relaxed text-slate-600 sm:text-base">
                        {{ website.hero_subtitle }}
                    </p>
                    <div class="mt-6 flex flex-wrap items-center gap-2">
                        <Link
                            v-if="activePpdbBatches.length"
                            href="/ppdb/daftar"
                            class="inline-flex min-h-11 items-center rounded-full bg-slate-900 px-5 text-sm font-bold text-white hover:bg-slate-700"
                        >
                            Daftar PPDB Online
                        </Link>
                        <a v-else href="#profil" class="inline-flex min-h-11 items-center rounded-full bg-slate-900 px-5 text-sm font-bold text-white hover:bg-slate-700">
                            Profil Sekolah
                        </a>
                        <Link
                            href="/berita"
                            class="inline-flex min-h-11 items-center rounded-full border border-slate-300 px-5 text-sm font-bold text-slate-800 hover:bg-slate-50"
                        >
                            Berita Sekolah
                        </Link>
                    </div>
                </div>

                <figure v-if="website.hero_image_url" class="overflow-hidden rounded-[1.75rem] bg-slate-100 shadow-sm ring-1 ring-slate-200">
                    <img :src="website.hero_image_url" :alt="website.school_name" fetchpriority="high" class="aspect-[16/10] w-full object-cover" />
                </figure>
                <div v-else class="relative flex min-h-36 items-center gap-4 overflow-hidden rounded-[1.75rem] border border-slate-200 bg-slate-50 p-5 sm:p-8 lg:aspect-[16/10] lg:flex-col lg:justify-center lg:text-center">
                    <div aria-hidden="true" class="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full bg-[var(--school-accent)] opacity-10 blur-3xl"></div>
                    <img v-if="website.logo_url" :src="website.logo_url" alt="" class="relative size-16 shrink-0 rounded-2xl bg-white object-contain p-2 shadow-sm sm:size-20" />
                    <span v-else aria-hidden="true" class="relative grid size-16 shrink-0 place-items-center rounded-2xl bg-white text-3xl font-black text-slate-900 shadow-sm sm:size-20">
                        {{ website.school_name.charAt(0).toUpperCase() }}
                    </span>
                    <div class="relative min-w-0">
                        <p class="break-words font-bold text-slate-900">{{ website.school_name }}</p>
                        <p v-if="website.npsn" class="mt-1 text-sm text-slate-600">NPSN {{ website.npsn }}</p>
                    </div>
                </div>
            </div>
        </section>

        <!-- ======================== BANNER PPDB AKTIF ======================== -->
        <section v-if="activePpdbBatches.length > 0" class="mx-auto mt-5 max-w-7xl px-4 sm:px-6">
            <div class="bg-white border border-indigo-200 rounded-2xl p-5 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div class="space-y-1">
                    <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        Penerimaan Peserta Didik Baru (PPDB) Dibuka
                    </span>
                    <h2 class="text-base font-bold text-slate-900">
                        {{ activePpdbBatches[0].name }} ({{ activePpdbBatches[0].start_date_formatted }} – {{ activePpdbBatches[0].end_date_formatted }})
                    </h2>
                    <p class="text-xs text-slate-500">Kuota tersedia: {{ activePpdbBatches[0].quota }} siswa. Daftar langsung secara online atau pantau status seleksi.</p>
                </div>
                <div class="flex items-center gap-2 shrink-0">
                    <Link href="/ppdb/cek-status" class="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50">
                        Cek Status
                    </Link>
                    <Link
                        href="/ppdb/daftar"
                        class="px-4 py-2.5 rounded-xl text-white text-xs font-bold shadow-sm"
                        :style="{ backgroundColor: website.primary_color || '#0066ff' }"
                    >
                        Formulir PPDB
                    </Link>
                </div>
            </div>
        </section>

        <!-- ======================== SAMBUTAN & VISI MISI ======================== -->
        <section id="profil" class="mx-auto grid max-w-7xl scroll-mt-32 grid-cols-1 gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:py-14">
            <div class="lg:col-span-7 bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-sm space-y-4">
                <span class="text-xs font-bold uppercase tracking-wider text-indigo-600">Sambutan {{ website.principal_title }}</span>
                <div class="flex items-center gap-4">
                    <img
                        v-if="website.principal_photo_url"
                        :src="website.principal_photo_url"
                        :alt="website.principal_name"
                        class="w-16 h-16 rounded-2xl object-cover border border-slate-200 shrink-0"
                    />
                    <div v-else class="w-16 h-16 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center text-xl font-black text-slate-500 shrink-0">
                        {{ (website.principal_name || 'K').charAt(0) }}
                    </div>
                    <div>
                        <h2 class="text-lg font-extrabold text-slate-900">{{ website.principal_name }}</h2>
                        <p class="text-xs text-slate-500">{{ website.principal_title }} {{ website.school_name }}</p>
                    </div>
                </div>
                <p class="text-sm text-slate-600 leading-relaxed whitespace-pre-line">{{ website.principal_greeting }}</p>
            </div>

            <div class="lg:col-span-5 bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-sm space-y-5">
                <div>
                    <span class="text-xs font-bold uppercase tracking-wider text-indigo-600">Visi Sekolah</span>
                    <p class="text-sm font-semibold text-slate-800 mt-1.5 leading-relaxed">{{ website.vision }}</p>
                </div>
                <div class="pt-4 border-t border-slate-100">
                    <span class="text-xs font-bold uppercase tracking-wider text-indigo-600">Misi Sekolah</span>
                    <ul class="mt-2 space-y-2 text-xs text-slate-600">
                        <li v-for="(m, idx) in missionItems" :key="idx" class="flex items-start gap-2">
                            <span class="w-5 h-5 rounded-full bg-indigo-50 text-indigo-700 font-bold flex items-center justify-center shrink-0 text-[10px]">
                                {{ idx + 1 }}
                            </span>
                            <span class="leading-relaxed">{{ m }}</span>
                        </li>
                    </ul>
                </div>
            </div>
        </section>

        <!-- ======================== PROGRAM KEAHLIAN / JURUSAN ======================== -->
        <section v-if="departments.length > 0" id="jurusan" class="scroll-mt-32 border-y border-slate-200 bg-white py-10 lg:py-14">
            <div class="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
                <div>
                    <span class="text-xs font-bold uppercase tracking-wider text-indigo-600">Program Pendidikan</span>
                    <h2 class="text-2xl font-black text-slate-900 mt-1">Program Keahlian & Jurusan</h2>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div
                        v-for="dept in departments"
                        :key="dept.id"
                        class="p-5 rounded-2xl bg-slate-50 border border-slate-200 hover:border-indigo-300 transition space-y-2"
                    >
                        <span class="inline-block px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                            {{ dept.code }}
                        </span>
                        <h3 class="text-base font-bold text-slate-900">{{ dept.name }}</h3>
                        <p class="text-xs text-slate-600 leading-relaxed">
                            {{ dept.description || 'Program pembelajaran unggulan berbasis kompetensi industri dan Kurikulum Merdeka.' }}
                        </p>
                    </div>
                </div>
            </div>
        </section>

        <!-- ======================== BERITA, KEGIATAN & PENGUMUMAN PUBLIK ======================== -->
        <section id="berita" class="max-w-7xl mx-auto px-4 sm:px-6 py-14 space-y-6">
            <div class="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <span class="text-xs font-bold uppercase tracking-wider text-indigo-600">Informasi Terkini</span>
                    <h2 class="text-2xl font-black text-slate-900 mt-1">Berita, Kegiatan & Pengumuman Sekolah</h2>
                </div>
                <Link href="/berita" class="text-xs font-bold text-indigo-600 hover:underline">
                    Lihat Semua Berita &rarr;
                </Link>
            </div>

            <div v-if="announcements.length === 0" class="bg-white border border-dashed border-slate-300 rounded-2xl p-10 text-center text-xs text-slate-400">
                Belum ada berita atau pengumuman publik yang diterbitkan.
            </div>

            <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                <Link
                    v-for="post in announcements"
                    :key="post.id"
                    :href="`/berita/${post.slug}`"
                    class="group bg-white border border-slate-200/80 rounded-2xl shadow-sm hover:shadow-md hover:border-indigo-300 transition overflow-hidden flex flex-col justify-between"
                >
                    <div>
                        <div v-if="post.cover_image_url" class="h-44 w-full bg-slate-100 overflow-hidden">
                            <img :src="post.cover_image_url" :alt="post.title" class="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                        </div>
                        <div class="p-5 space-y-2.5">
                            <div class="flex items-center justify-between gap-2">
                                <span :class="['px-2.5 py-0.5 rounded-md text-[10px] font-bold border', getTypeBadge(post.post_type).class]">
                                    {{ getTypeBadge(post.post_type).label }}
                                </span>
                                <span class="text-[11px] text-slate-400">{{ post.published_at_formatted }}</span>
                            </div>
                            <h3 class="text-base font-bold text-slate-900 group-hover:text-indigo-700 transition line-clamp-2">
                                {{ post.title }}
                            </h3>
                            <p class="text-xs text-slate-600 line-clamp-3 leading-relaxed">{{ post.excerpt }}</p>
                        </div>
                    </div>
                    <div class="px-5 py-3 bg-slate-50 border-t border-slate-100 text-xs font-bold text-indigo-600">
                        Baca Selengkapnya &rarr;
                    </div>
                </Link>
            </div>
        </section>

        <!-- ======================== FOOTER KONTAK SEKOLAH ======================== -->
        <footer class="bg-[#0d1f3c] text-slate-200 py-12">
            <div class="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-3 gap-8 text-xs">
                <div class="space-y-2">
                    <h3 class="text-base font-extrabold text-white">{{ website.school_name }}</h3>
                    <p class="text-slate-300 leading-relaxed">{{ website.address }}</p>
                    <p v-if="website.npsn" class="text-slate-400">NPSN: {{ website.npsn }} • {{ website.accreditation }}</p>
                </div>

                <div class="space-y-2">
                    <h4 class="text-sm font-bold text-white">Kontak Resmi</h4>
                    <p v-if="website.phone">Telepon: {{ website.phone }}</p>
                    <p v-if="website.whatsapp">WhatsApp Humas: {{ website.whatsapp }}</p>
                    <p v-if="website.email">Email: {{ website.email }}</p>
                </div>

                <div class="space-y-2">
                    <h4 class="text-sm font-bold text-white">Tautan Layanan</h4>
                    <div class="flex flex-col gap-1.5">
                        <Link href="/ppdb" class="hover:text-white transition">Portal PPDB Online</Link>
                        <Link href="/berita" class="hover:text-white transition">Arsip Berita & Kegiatan</Link>
                        <Link v-if="canLogin" href="/login" class="hover:text-white transition">Login Portal SIAKAD (Guru / Siswa / Orang Tua)</Link>
                    </div>
                </div>
            </div>
        </footer>
    </div>
</template>
