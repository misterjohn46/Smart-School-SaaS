<script setup>
import { computed } from 'vue';
import { Head, Link } from '@inertiajs/vue3';

const props = defineProps({
    website: Object,
    stats: {
        type: Object,
        default: () => ({
            students_count: 0,
            teachers_count: 0,
            departments_count: 0,
            classrooms_count: 0,
            achievements_count: 0,
            extracurriculars_count: 0,
        }),
    },
    departments: {
        type: Array,
        default: () => [],
    },
    extracurriculars: {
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
    achievements: {
        type: Array,
        default: () => [],
    },
    upcomingAgenda: {
        type: Array,
        default: () => [],
    },
    gallery: {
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

const brandColor = computed(() =>
    /^#[0-9a-f]{6}$/i.test(props.website?.primary_color || '')
        ? props.website.primary_color
        : '#2563eb'
);

const whatsappLink = computed(() => {
    const raw = String(props.website?.whatsapp || props.website?.phone || '').replace(/\D+/g, '');
    if (!raw) return null;
    const normalized = raw.startsWith('0') ? `62${raw.slice(1)}` : raw;
    const text = encodeURIComponent(`Halo Admin ${props.website?.school_name || ''}, saya ingin bertanya informasi pendaftaran / PPDB.`);
    return `https://wa.me/${normalized}?text=${text}`;
});

const safeMapsEmbedUrl = computed(() => {
    const url = String(props.website?.maps_embed_url || '').trim();
    if (!url) return null;
    return /^https:\/\/(www\.)?google\.com\/maps\/embed/i.test(url) ? url : null;
});

const pillars = [
    {
        title: 'Kurikulum Merdeka',
        desc: 'Pembelajaran aktif berbasis projek, minat bakat, dan penguatan karakter siswa.',
    },
    {
        title: 'Ekosistem Digital & CBT',
        desc: 'Integrasi LMS, ujian online CBT, e-Raport, dan portal pemantauan orang tua.',
    },
    {
        title: 'Aman & Terpantau',
        desc: 'Presensi cerdas terhubung notifikasi orang tua untuk keamanan belajar setiap hari.',
    },
    {
        title: 'Pembinaan Prestasi',
        desc: 'Pendampingan akademik, ekstrakurikuler, dan layanan BK menuju masa depan terbaik.',
    },
];

const testimonials = computed(() => [
    {
        name: 'Orang Tua Siswa',
        role: `Wali Murid ${props.website?.school_name || ''}`,
        quote: 'Presensi, nilai, dan info kegiatan anak mudah dipantau langsung dari ponsel. Komunikasi dengan wali kelas juga sangat cepat.',
    },
    {
        name: 'Alumni',
        role: `Lulusan ${props.website?.school_name || ''}`,
        quote: 'Pembelajaran yang terarah dan dukungan guru yang peduli membuat saya lebih siap melanjutkan pendidikan dan berkarir.',
    },
]);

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
        <!-- ======================== 1. HEADER & NAVIGASI ======================== -->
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
                        :style="{ backgroundColor: brandColor }"
                    >
                        {{ (website.school_name || 'S').charAt(0) }}
                    </div>
                    <div class="min-w-0">
                        <span class="font-extrabold text-sm sm:text-base text-slate-900 block truncate">{{ website.school_name }}</span>
                        <span class="text-[11px] text-slate-500 block truncate">
                            <template v-if="website.npsn">NPSN {{ website.npsn }} &bull; </template>{{ website.accreditation }}
                        </span>
                    </div>
                </Link>

                <nav aria-label="Navigasi sekolah" class="hidden lg:flex items-center gap-5 text-sm font-semibold text-slate-600">
                    <a href="#profil" class="hover:text-slate-900 transition">Profil</a>
                    <a href="#program" class="hover:text-slate-900 transition">Program</a>
                    <a href="#prestasi" class="hover:text-slate-900 transition">Prestasi</a>
                    <a href="#berita" class="hover:text-slate-900 transition">Berita</a>
                    <a v-if="gallery.length" href="#galeri" class="hover:text-slate-900 transition">Galeri</a>
                    <a href="#kontak" class="hover:text-slate-900 transition">Kontak</a>
                </nav>

                <div class="flex items-center gap-2 shrink-0">
                    <Link
                        href="/ppdb"
                        class="hidden sm:inline-flex min-h-10 items-center rounded-full px-4 text-xs font-bold text-white transition hover:opacity-90"
                        :style="{ backgroundColor: brandColor }"
                    >
                        Daftar PPDB
                    </Link>
                    <Link
                        v-if="canLogin"
                        href="/login"
                        class="inline-flex min-h-10 items-center rounded-full bg-slate-900 px-4 text-xs font-bold text-white transition hover:bg-slate-700"
                    >
                        Login SIAKAD
                    </Link>
                </div>
            </div>
            <nav aria-label="Navigasi mobile" class="flex gap-5 overflow-x-auto border-t border-slate-100 px-4 text-xs font-semibold text-slate-600 lg:hidden">
                <a href="#profil" class="shrink-0 py-3">Profil</a>
                <a href="#program" class="shrink-0 py-3">Program</a>
                <a href="#prestasi" class="shrink-0 py-3">Prestasi</a>
                <a href="#berita" class="shrink-0 py-3">Berita</a>
                <a v-if="gallery.length" href="#galeri" class="shrink-0 py-3">Galeri</a>
                <a href="#kontak" class="shrink-0 py-3">Kontak</a>
                <Link href="/ppdb" class="shrink-0 py-3 font-bold text-indigo-700">PPDB</Link>
            </nav>
        </header>

        <!-- ======================== 2. HERO SECTION ======================== -->
        <section class="border-b border-slate-200 bg-white">
            <div class="mx-auto grid max-w-7xl items-center gap-6 px-4 py-8 sm:px-6 sm:py-12 lg:grid-cols-2 lg:gap-14 lg:py-20">
                <div class="min-w-0">
                    <span class="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-bold text-slate-700">
                        <span class="h-2 w-2 rounded-full bg-[var(--school-accent)]"></span>
                        {{ website.accreditation }}
                        <template v-if="website.npsn"> &bull; NPSN {{ website.npsn }}</template>
                    </span>
                    <h1 class="mt-4 break-words text-3xl font-black leading-[1.1] tracking-tight text-slate-950 sm:text-5xl">
                        {{ website.hero_title && website.hero_title !== website.school_name ? website.hero_title : website.school_name }}
                    </h1>
                    <p class="mt-3 max-w-lg text-sm leading-relaxed text-slate-600 sm:text-base">
                        {{ website.hero_subtitle }}
                    </p>
                    <div class="mt-6 flex flex-wrap items-center gap-2.5">
                        <Link
                            :href="activePpdbBatches.length ? '/ppdb/daftar' : '/ppdb'"
                            class="inline-flex min-h-11 items-center rounded-full px-6 text-sm font-bold text-white shadow-sm hover:opacity-90"
                            :style="{ backgroundColor: brandColor }"
                        >
                            Daftar Sekarang
                        </Link>
                        <a
                            href="#profil"
                            class="inline-flex min-h-11 items-center rounded-full border border-slate-300 px-5 text-sm font-bold text-slate-800 hover:bg-slate-50"
                        >
                            Jelajahi Profil
                        </a>
                    </div>
                </div>

                <figure v-if="website.hero_image_url" class="overflow-hidden rounded-[1.75rem] bg-slate-100 shadow-sm ring-1 ring-slate-200">
                    <img :src="website.hero_image_url" :alt="website.school_name" fetchpriority="high" class="aspect-[16/10] w-full object-cover" />
                </figure>
                <div v-else class="relative flex min-h-40 items-center gap-4 overflow-hidden rounded-[1.75rem] border border-slate-200 bg-slate-50 p-6 sm:p-8 lg:aspect-[16/10] lg:flex-col lg:justify-center lg:text-center">
                    <div aria-hidden="true" class="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full bg-[var(--school-accent)] opacity-10 blur-3xl"></div>
                    <img v-if="website.logo_url" :src="website.logo_url" alt="" class="relative size-16 shrink-0 rounded-2xl bg-white object-contain p-2 shadow-sm sm:size-20" />
                    <span v-else aria-hidden="true" class="relative grid size-16 shrink-0 place-items-center rounded-2xl bg-white text-3xl font-black text-slate-900 shadow-sm sm:size-20">
                        {{ (website.school_name || 'S').charAt(0).toUpperCase() }}
                    </span>
                    <div class="relative min-w-0">
                        <p class="break-words font-bold text-slate-900">{{ website.school_name }}</p>
                        <p v-if="website.tagline" class="mt-1 text-xs text-slate-600">{{ website.tagline }}</p>
                    </div>
                </div>
            </div>
        </section>

        <!-- ======================== 3. STATISTIK & PILAR KEUNGGULAN ======================== -->
        <section class="mx-auto max-w-7xl px-4 py-8 sm:px-6">
            <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                <div class="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm text-center">
                    <div class="text-[11px] font-bold uppercase tracking-wider text-slate-500">Status Mutu</div>
                    <div class="mt-1 text-xl font-black text-slate-900">{{ website.accreditation }}</div>
                </div>
                <div class="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm text-center">
                    <div class="text-[11px] font-bold uppercase tracking-wider text-slate-500">Siswa Aktif</div>
                    <div class="mt-1 text-2xl font-black" :style="{ color: brandColor }">{{ stats.students_count }}</div>
                </div>
                <div class="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm text-center">
                    <div class="text-[11px] font-bold uppercase tracking-wider text-slate-500">Guru &amp; PTK</div>
                    <div class="mt-1 text-2xl font-black text-slate-900">{{ stats.teachers_count }}</div>
                </div>
                <div class="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm text-center">
                    <div class="text-[11px] font-bold uppercase tracking-wider text-slate-500">Rombel / Kelas</div>
                    <div class="mt-1 text-2xl font-black text-slate-900">{{ stats.classrooms_count }}</div>
                </div>
            </div>

            <div class="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div v-for="(pillar, idx) in pillars" :key="pillar.title" class="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-1.5">
                    <div class="inline-flex h-8 w-8 items-center justify-center rounded-xl text-xs font-black text-white" :style="{ backgroundColor: brandColor }">
                        0{{ idx + 1 }}
                    </div>
                    <h3 class="text-sm font-bold text-slate-900">{{ pillar.title }}</h3>
                    <p class="text-xs text-slate-600 leading-relaxed">{{ pillar.desc }}</p>
                </div>
            </div>
        </section>

        <!-- BANNER PPDB AKTIF -->
        <section v-if="activePpdbBatches.length > 0" class="mx-auto max-w-7xl px-4 pb-4 sm:px-6">
            <div class="bg-white border border-indigo-200 rounded-2xl p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div class="space-y-1">
                    <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        PPDB Dibuka
                    </span>
                    <h2 class="text-base font-bold text-slate-900">
                        {{ activePpdbBatches[0].name }} ({{ activePpdbBatches[0].start_date_formatted }} – {{ activePpdbBatches[0].end_date_formatted }})
                    </h2>
                    <p class="text-xs text-slate-500">Kuota tersedia: {{ activePpdbBatches[0].quota }} siswa.</p>
                </div>
                <div class="flex items-center gap-2 shrink-0">
                    <Link href="/ppdb/cek-status" class="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50">
                        Cek Status
                    </Link>
                    <Link href="/ppdb/daftar" class="px-4 py-2.5 rounded-xl text-white text-xs font-bold shadow-sm" :style="{ backgroundColor: brandColor }">
                        Formulir PPDB
                    </Link>
                </div>
            </div>
        </section>

        <!-- ======================== 4. SAMBUTAN & VISI MISI ======================== -->
        <section id="profil" class="mx-auto grid max-w-7xl scroll-mt-24 grid-cols-1 gap-6 px-4 py-10 sm:px-6 lg:grid-cols-12">
            <div class="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-4">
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

            <div class="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-5">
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

        <!-- ======================== 5. PROGRAM UNGGULAN & EKSTRAKURIKULER ======================== -->
        <section id="program" class="scroll-mt-24 border-y border-slate-200 bg-white py-12">
            <div class="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
                <div v-if="departments.length > 0" class="space-y-5">
                    <div>
                        <span class="text-xs font-bold uppercase tracking-wider text-indigo-600">Program Pendidikan</span>
                        <h2 class="text-2xl font-black text-slate-900 mt-1">Program Unggulan &amp; Jurusan</h2>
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
                                {{ dept.description || 'Program pembelajaran unggulan berbasis kompetensi dan Kurikulum Merdeka.' }}
                            </p>
                        </div>
                    </div>
                </div>

                <div class="space-y-5">
                    <div>
                        <span class="text-xs font-bold uppercase tracking-wider text-emerald-600">Pengembangan Bakat &amp; Minat</span>
                        <h2 class="text-2xl font-black text-slate-900 mt-1">Ekstrakurikuler Populer</h2>
                    </div>
                    <div v-if="extracurriculars.length > 0" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div
                            v-for="eks in extracurriculars"
                            :key="eks.id"
                            class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5"
                        >
                            <h3 class="text-sm font-bold text-slate-900">{{ eks.name }}</h3>
                            <p v-if="eks.schedule" class="text-[11px] text-slate-500">{{ eks.schedule }}</p>
                            <p v-if="eks.coach_name" class="text-[11px] text-slate-500">Pembina: {{ eks.coach_name }}</p>
                            <p class="text-xs text-slate-600 line-clamp-2">{{ eks.description || 'Wadah pengembangan bakat, kepemimpinan, dan sportivitas siswa.' }}</p>
                        </div>
                    </div>
                    <div v-else class="rounded-2xl border border-dashed border-slate-300 p-6 text-center text-xs text-slate-400">
                        Data ekstrakurikuler akan tampil otomatis setelah ditambahkan di panel akademik sekolah.
                    </div>
                </div>
            </div>
        </section>

        <!-- ======================== 6. PRESTASI & TESTIMONI ======================== -->
        <section id="prestasi" class="max-w-7xl mx-auto px-4 sm:px-6 py-12 scroll-mt-24 space-y-8">
            <div class="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <span class="text-xs font-bold uppercase tracking-wider text-amber-600">Capaian &amp; Apresiasi</span>
                    <h2 class="text-2xl font-black text-slate-900 mt-1">
                        Prestasi Sekolah
                        <span v-if="stats.achievements_count > 0" class="text-base font-bold text-amber-600 ml-1">({{ stats.achievements_count }}+)</span>
                    </h2>
                </div>
                <Link href="/berita?type=prestasi" class="text-xs font-bold text-indigo-600 hover:underline">
                    Semua Prestasi &rarr;
                </Link>
            </div>

            <div v-if="achievements.length > 0" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <Link
                    v-for="item in achievements"
                    :key="item.id"
                    :href="`/berita/${item.slug}`"
                    class="group bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:border-amber-300 transition"
                >
                    <div v-if="item.cover_image_url" class="h-36 bg-slate-100 overflow-hidden">
                        <img :src="item.cover_image_url" :alt="item.title" class="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                    </div>
                    <div class="p-4 space-y-1.5">
                        <span class="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">Prestasi</span>
                        <h3 class="text-sm font-bold text-slate-900 line-clamp-2">{{ item.title }}</h3>
                        <p class="text-[11px] text-slate-400">{{ item.published_at_formatted }}</p>
                    </div>
                </Link>
            </div>
            <div v-else class="bg-white border border-dashed border-slate-300 rounded-2xl p-6 text-center text-xs text-slate-400">
                Terbitkan berita bertipe <strong>Prestasi</strong> di menu Website Sekolah untuk menampilkan daftar prestasi terbaru di sini.
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div v-for="t in testimonials" :key="t.name" class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-3">
                    <p class="text-sm text-slate-700 italic leading-relaxed">“{{ t.quote }}”</p>
                    <div class="flex items-center gap-3 pt-1">
                        <div class="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white" :style="{ backgroundColor: brandColor }">
                            {{ t.name.charAt(0) }}
                        </div>
                        <div>
                            <div class="text-xs font-bold text-slate-900">{{ t.name }}</div>
                            <div class="text-[11px] text-slate-500">{{ t.role }}</div>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <!-- ======================== 7. BERITA & AGENDA TERDEKAT ======================== -->
        <section id="berita" class="border-t border-slate-200 bg-white py-12 scroll-mt-24">
            <div class="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div class="lg:col-span-8 space-y-5">
                    <div class="flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <span class="text-xs font-bold uppercase tracking-wider text-indigo-600">Informasi Terkini</span>
                            <h2 class="text-2xl font-black text-slate-900 mt-1">Berita &amp; Kegiatan Terbaru</h2>
                        </div>
                        <Link href="/berita" class="text-xs font-bold text-indigo-600 hover:underline">
                            Lihat Semua Berita &rarr;
                        </Link>
                    </div>

                    <div v-if="announcements.length === 0" class="bg-slate-50 border border-dashed border-slate-300 rounded-2xl p-10 text-center text-xs text-slate-400">
                        Belum ada berita atau pengumuman publik yang diterbitkan.
                    </div>

                    <div v-else class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Link
                            v-for="post in announcements.slice(0, 4)"
                            :key="post.id"
                            :href="`/berita/${post.slug}`"
                            class="group bg-slate-50 border border-slate-200 rounded-2xl hover:border-indigo-300 transition overflow-hidden flex flex-col justify-between"
                        >
                            <div>
                                <div v-if="post.cover_image_url" class="h-40 w-full bg-slate-200 overflow-hidden">
                                    <img :src="post.cover_image_url" :alt="post.title" class="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                                </div>
                                <div class="p-4 space-y-2">
                                    <div class="flex items-center justify-between gap-2">
                                        <span :class="['px-2 py-0.5 rounded-md text-[10px] font-bold border', getTypeBadge(post.post_type).class]">
                                            {{ getTypeBadge(post.post_type).label }}
                                        </span>
                                        <span class="text-[11px] text-slate-400">{{ post.published_at_formatted }}</span>
                                    </div>
                                    <h3 class="text-sm font-bold text-slate-900 group-hover:text-indigo-700 transition line-clamp-2">
                                        {{ post.title }}
                                    </h3>
                                    <p class="text-xs text-slate-600 line-clamp-2 leading-relaxed">{{ post.excerpt }}</p>
                                </div>
                            </div>
                        </Link>
                    </div>
                </div>

                <!-- Agenda / Jadwal Penting Terdekat -->
                <div class="lg:col-span-4 space-y-5">
                    <div>
                        <span class="text-xs font-bold uppercase tracking-wider text-rose-600">Kalender</span>
                        <h2 class="text-xl font-black text-slate-900 mt-1">Agenda Terdekat</h2>
                    </div>
                    <div class="bg-slate-50 border border-slate-200 rounded-2xl divide-y divide-slate-200 overflow-hidden">
                        <div v-for="batch in activePpdbBatches" :key="`ppdb-${batch.id}`" class="p-4 flex items-center gap-3">
                            <div class="w-12 h-12 rounded-xl text-white flex flex-col items-center justify-center shrink-0 text-[10px] font-bold" :style="{ backgroundColor: brandColor }">
                                <span>PPDB</span>
                            </div>
                            <div class="min-w-0">
                                <div class="text-xs font-bold text-slate-900 truncate">{{ batch.name }}</div>
                                <div class="text-[11px] text-slate-500">{{ batch.start_date_formatted }} – {{ batch.end_date_formatted }}</div>
                            </div>
                        </div>

                        <Link
                            v-for="ag in upcomingAgenda"
                            :key="ag.id"
                            :href="`/berita/${ag.slug}`"
                            class="p-4 flex items-center gap-3 hover:bg-white transition"
                        >
                            <div class="w-12 h-12 rounded-xl bg-white border border-slate-200 flex flex-col items-center justify-center shrink-0">
                                <span class="text-sm font-black text-slate-900 leading-none">{{ ag.event_day }}</span>
                                <span class="text-[10px] font-bold uppercase text-slate-500">{{ ag.event_month }}</span>
                            </div>
                            <div class="min-w-0">
                                <div class="text-xs font-bold text-slate-900 line-clamp-2">{{ ag.title }}</div>
                                <div class="text-[11px] text-slate-500">{{ ag.event_date_formatted }}</div>
                            </div>
                        </Link>

                        <div v-if="!activePpdbBatches.length && !upcomingAgenda.length" class="p-6 text-center text-xs text-slate-400">
                            Belum ada agenda terdekat yang dijadwalkan.
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <!-- ======================== 8. GALERI FASILITAS & KEGIATAN ======================== -->
        <section v-if="gallery.length > 0" id="galeri" class="max-w-7xl mx-auto px-4 sm:px-6 py-12 scroll-mt-24 space-y-5">
            <div>
                <span class="text-xs font-bold uppercase tracking-wider text-indigo-600">Dokumentasi</span>
                <h2 class="text-2xl font-black text-slate-900 mt-1">Galeri Fasilitas &amp; Kegiatan</h2>
            </div>
            <div class="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
                <figure
                    v-for="(item, idx) in gallery"
                    :key="idx"
                    class="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                >
                    <div class="aspect-[4/3] overflow-hidden bg-slate-100">
                        <img :src="item.image_url" :alt="item.title" class="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                    </div>
                    <figcaption class="p-2.5 text-[11px] font-semibold text-slate-700 truncate">
                        {{ item.title }}
                    </figcaption>
                </figure>
            </div>
        </section>

        <!-- ======================== 9. CTA PENUTUP ======================== -->
        <section class="max-w-7xl mx-auto px-4 sm:px-6 py-10">
            <div class="rounded-3xl p-8 sm:p-12 text-center text-white shadow-sm space-y-4" :style="{ backgroundColor: brandColor }">
                <h2 class="text-2xl sm:text-3xl font-black tracking-tight">Siap Bergabung Bersama Kami?</h2>
                <p class="max-w-xl mx-auto text-sm text-white/90">
                    Daftarkan putra-putri Anda di {{ website.school_name }} atau hubungi tim humas kami untuk konsultasi pendaftaran.
                </p>
                <div class="flex flex-wrap items-center justify-center gap-3 pt-2">
                    <Link
                        :href="activePpdbBatches.length ? '/ppdb/daftar' : '/ppdb'"
                        class="inline-flex min-h-11 items-center rounded-full bg-white px-6 text-sm font-bold text-slate-900 hover:bg-slate-100"
                    >
                        Formulir PPDB Online
                    </Link>
                    <a
                        v-if="whatsappLink"
                        :href="whatsappLink"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="inline-flex min-h-11 items-center rounded-full border border-white/50 bg-white/15 px-6 text-sm font-bold text-white hover:bg-white/25"
                    >
                        Chat WhatsApp Admin
                    </a>
                </div>
            </div>
        </section>

        <!-- ======================== 10. FOOTER LENGKAP ======================== -->
        <footer id="kontak" class="bg-[#0d1f3c] text-slate-200 py-12 scroll-mt-24">
            <div class="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-12 gap-8 text-xs">
                <div class="md:col-span-4 space-y-2.5">
                    <h3 class="text-base font-extrabold text-white">{{ website.school_name }}</h3>
                    <p class="text-slate-300 leading-relaxed">{{ website.address }}</p>
                    <p v-if="website.npsn" class="text-slate-400">NPSN: {{ website.npsn }} &bull; {{ website.accreditation }}</p>
                    <div class="flex flex-wrap gap-2 pt-2">
                        <a
                            v-if="website.instagram_url"
                            :href="website.instagram_url"
                            target="_blank"
                            rel="noopener noreferrer"
                            class="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white font-semibold"
                        >
                            Instagram
                        </a>
                        <a
                            v-if="website.youtube_url"
                            :href="website.youtube_url"
                            target="_blank"
                            rel="noopener noreferrer"
                            class="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white font-semibold"
                        >
                            YouTube
                        </a>
                    </div>
                </div>

                <div class="md:col-span-3 space-y-2">
                    <h4 class="text-sm font-bold text-white">Kontak Resmi</h4>
                    <p v-if="website.phone">Telepon: {{ website.phone }}</p>
                    <p v-if="website.whatsapp">
                        WhatsApp:
                        <a v-if="whatsappLink" :href="whatsappLink" target="_blank" rel="noopener noreferrer" class="underline hover:text-white">{{ website.whatsapp }}</a>
                        <span v-else>{{ website.whatsapp }}</span>
                    </p>
                    <p v-if="website.email">Email: {{ website.email }}</p>
                </div>

                <div class="md:col-span-2 space-y-2">
                    <h4 class="text-sm font-bold text-white">Tautan Cepat</h4>
                    <div class="flex flex-col gap-1.5">
                        <Link href="/ppdb" class="hover:text-white transition">Portal PPDB Online</Link>
                        <Link href="/ppdb/cek-status" class="hover:text-white transition">Cek Status PPDB</Link>
                        <Link href="/berita" class="hover:text-white transition">Arsip Berita &amp; Prestasi</Link>
                        <Link v-if="canLogin" href="/login" class="hover:text-white transition">Login Portal SIAKAD</Link>
                    </div>
                </div>

                <div class="md:col-span-3">
                    <h4 class="text-sm font-bold text-white mb-2">Lokasi Sekolah</h4>
                    <div v-if="safeMapsEmbedUrl" class="overflow-hidden rounded-xl border border-white/10 bg-slate-800 aspect-[4/3]">
                        <iframe
                            :src="safeMapsEmbedUrl"
                            class="w-full h-full border-0"
                            loading="lazy"
                            referrerpolicy="no-referrer-when-downgrade"
                            title="Peta Lokasi Sekolah"
                        ></iframe>
                    </div>
                    <p v-else class="text-slate-400 leading-relaxed">
                        Tambahkan embed Google Maps di menu <strong>Website &amp; Berita Sekolah</strong> untuk menampilkan peta interaktif.
                    </p>
                </div>
            </div>
        </footer>
    </div>
</template>
