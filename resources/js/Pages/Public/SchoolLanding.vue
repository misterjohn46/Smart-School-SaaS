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

const brandSoftStyle = computed(() => ({
    background: `linear-gradient(135deg, color-mix(in srgb, ${brandColor.value} 10%, #ffffff) 0%, #ffffff 48%, color-mix(in srgb, ${brandColor.value} 6%, #f8fafc) 100%)`,
}));

const ctaGradientStyle = computed(() => ({
    background: `linear-gradient(135deg, ${brandColor.value} 0%, color-mix(in srgb, ${brandColor.value} 72%, #0f172a) 100%)`,
}));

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
        icon: 'book',
        tint: 'bg-blue-50 text-blue-600 ring-blue-100',
    },
    {
        title: 'Ekosistem Digital & CBT',
        desc: 'Integrasi LMS, ujian online CBT, e-Raport, dan portal pemantauan orang tua.',
        icon: 'cpu',
        tint: 'bg-indigo-50 text-indigo-600 ring-indigo-100',
    },
    {
        title: 'Aman & Terpantau',
        desc: 'Presensi cerdas terhubung notifikasi orang tua untuk keamanan belajar setiap hari.',
        icon: 'shield',
        tint: 'bg-emerald-50 text-emerald-600 ring-emerald-100',
    },
    {
        title: 'Pembinaan Prestasi',
        desc: 'Pendampingan akademik, ekstrakurikuler, dan layanan BK menuju masa depan terbaik.',
        icon: 'trophy',
        tint: 'bg-amber-50 text-amber-600 ring-amber-100',
    },
];

const testimonials = computed(() => [
    {
        name: 'Orang Tua Siswa',
        role: `Wali Murid ${props.website?.school_name || ''}`,
        quote: 'Presensi, nilai, dan info kegiatan anak mudah dipantau langsung dari ponsel. Komunikasi dengan wali kelas juga sangat cepat dan terasa hangat.',
        tint: 'bg-sky-500',
    },
    {
        name: 'Alumni',
        role: `Lulusan ${props.website?.school_name || ''}`,
        quote: 'Pembelajaran yang terarah dan dukungan guru yang peduli membuat saya jauh lebih siap melanjutkan pendidikan dan berkarir.',
        tint: 'bg-indigo-600',
    },
]);

const getTypeBadge = (type) => {
    switch (type) {
        case 'berita':
            return { label: 'Berita', class: 'bg-blue-50 text-blue-700 border-blue-200/80' };
        case 'kegiatan':
            return { label: 'Kegiatan', class: 'bg-emerald-50 text-emerald-700 border-emerald-200/80' };
        case 'prestasi':
            return { label: 'Prestasi', class: 'bg-amber-50 text-amber-700 border-amber-200/80' };
        default:
            return { label: 'Pengumuman', class: 'bg-indigo-50 text-indigo-700 border-indigo-200/80' };
    }
};
</script>

<template>
    <Head :title="website.school_name" />

    <div class="min-h-screen scroll-smooth bg-slate-50/70 text-slate-800 font-sans antialiased" :style="{ '--school-accent': brandColor }">
        <!-- ======================== 1. HEADER & NAVIGASI ======================== -->
        <header class="sticky top-0 z-40 bg-white/85 backdrop-blur-md border-b border-slate-200/80">
            <div class="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
                <Link href="/" class="flex items-center gap-3 min-w-0 group">
                    <img
                        v-if="website.logo_url"
                        :src="website.logo_url"
                        :alt="website.school_name"
                        class="w-10 h-10 rounded-xl object-contain border border-slate-200 bg-white p-1 shrink-0 shadow-sm transition group-hover:scale-105"
                    />
                    <div
                        v-else
                        class="w-10 h-10 rounded-xl flex items-center justify-center font-black text-white shrink-0 shadow-sm transition group-hover:scale-105"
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

                <nav aria-label="Navigasi sekolah" class="hidden lg:flex items-center gap-1 text-sm font-semibold text-slate-600">
                    <a href="#profil" class="px-3 py-2 rounded-full hover:bg-slate-100 hover:text-slate-900 transition">Profil</a>
                    <a href="#program" class="px-3 py-2 rounded-full hover:bg-slate-100 hover:text-slate-900 transition">Program</a>
                    <a href="#prestasi" class="px-3 py-2 rounded-full hover:bg-slate-100 hover:text-slate-900 transition">Prestasi</a>
                    <a href="#berita" class="px-3 py-2 rounded-full hover:bg-slate-100 hover:text-slate-900 transition">Berita</a>
                    <a v-if="gallery.length" href="#galeri" class="px-3 py-2 rounded-full hover:bg-slate-100 hover:text-slate-900 transition">Galeri</a>
                    <a href="#kontak" class="px-3 py-2 rounded-full hover:bg-slate-100 hover:text-slate-900 transition">Kontak</a>
                </nav>

                <div class="flex items-center gap-2 shrink-0">
                    <Link
                        href="/ppdb"
                        class="hidden sm:inline-flex min-h-10 items-center rounded-full px-4 text-xs font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:opacity-95"
                        :style="{ backgroundColor: brandColor }"
                    >
                        Daftar PPDB
                    </Link>
                    <Link
                        v-if="canLogin"
                        href="/login"
                        class="inline-flex min-h-10 items-center rounded-full bg-slate-900 px-4 text-xs font-bold text-white transition hover:-translate-y-0.5 hover:bg-slate-800"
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
                <Link href="/ppdb" class="shrink-0 py-3 font-bold" :style="{ color: brandColor }">PPDB</Link>
            </nav>
        </header>

        <!-- ======================== 2. HERO SECTION ======================== -->
        <section class="relative overflow-hidden border-b border-slate-200/70" :style="brandSoftStyle">
            <div aria-hidden="true" class="pointer-events-none absolute -top-28 -left-28 h-80 w-80 rounded-full opacity-20 blur-3xl" :style="{ backgroundColor: brandColor }"></div>
            <div aria-hidden="true" class="pointer-events-none absolute -bottom-24 right-0 h-96 w-96 rounded-full bg-amber-300/25 blur-3xl"></div>

            <div class="relative mx-auto grid max-w-7xl items-center gap-8 px-4 pt-10 pb-20 sm:px-6 sm:pt-14 sm:pb-24 lg:grid-cols-12 lg:gap-12 lg:pt-20 lg:pb-28">
                <div class="min-w-0 lg:col-span-6 animate-fade-up">
                    <span class="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/90 px-3.5 py-1.5 text-xs font-bold text-slate-700 shadow-sm backdrop-blur">
                        <span class="h-2 w-2 rounded-full animate-pulse" :style="{ backgroundColor: brandColor }"></span>
                        {{ website.accreditation }}
                        <template v-if="website.npsn"> &bull; NPSN {{ website.npsn }}</template>
                    </span>

                    <h1 class="mt-5 break-words text-3xl font-black leading-[1.12] tracking-tight text-slate-950 sm:text-5xl">
                        {{ website.hero_title && website.hero_title !== website.school_name ? website.hero_title : website.school_name }}
                    </h1>
                    <p class="mt-4 max-w-lg text-sm leading-relaxed text-slate-600 sm:text-base">
                        {{ website.hero_subtitle }}
                    </p>

                    <div class="mt-7 flex flex-wrap items-center gap-3">
                        <Link
                            :href="activePpdbBatches.length ? '/ppdb/daftar' : '/ppdb'"
                            class="inline-flex min-h-12 items-center gap-2 rounded-full px-6 text-sm font-bold text-white shadow-lg shadow-slate-900/10 transition hover:-translate-y-0.5 hover:opacity-95"
                            :style="{ backgroundColor: brandColor }"
                        >
                            Daftar Sekarang
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                            </svg>
                        </Link>
                        <a
                            href="#profil"
                            class="inline-flex min-h-12 items-center rounded-full border border-slate-200 bg-white/90 px-6 text-sm font-bold text-slate-800 shadow-sm backdrop-blur transition hover:-translate-y-0.5 hover:bg-white"
                        >
                            Jelajahi Profil
                        </a>
                    </div>
                </div>

                <div class="relative lg:col-span-6 animate-fade-up">
                    <figure v-if="website.hero_image_url" class="relative overflow-hidden rounded-[2rem] bg-slate-100 shadow-2xl shadow-slate-900/10 ring-1 ring-white">
                        <img :src="website.hero_image_url" :alt="website.school_name" fetchpriority="high" class="aspect-[16/10] w-full object-cover transition duration-700 hover:scale-[1.03]" />
                        <div class="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-900/25 via-transparent to-transparent"></div>
                    </figure>
                    <div v-else class="relative flex min-h-52 flex-col items-center justify-center gap-4 overflow-hidden rounded-[2rem] border border-white bg-white/80 p-8 text-center shadow-xl shadow-slate-900/5 backdrop-blur lg:aspect-[16/10]">
                        <div aria-hidden="true" class="pointer-events-none absolute -right-12 -top-12 size-56 rounded-full opacity-15 blur-3xl" :style="{ backgroundColor: brandColor }"></div>
                        <img v-if="website.logo_url" :src="website.logo_url" alt="" class="relative size-20 shrink-0 rounded-2xl bg-white object-contain p-2.5 shadow-md ring-1 ring-slate-100" />
                        <span v-else aria-hidden="true" class="relative grid size-20 shrink-0 place-items-center rounded-2xl text-3xl font-black text-white shadow-md" :style="{ backgroundColor: brandColor }">
                            {{ (website.school_name || 'S').charAt(0).toUpperCase() }}
                        </span>
                        <div class="relative min-w-0">
                            <p class="break-words text-lg font-extrabold text-slate-900">{{ website.school_name }}</p>
                            <p v-if="website.tagline" class="mt-1 max-w-sm text-xs leading-relaxed text-slate-500">{{ website.tagline }}</p>
                        </div>
                    </div>

                    <!-- Floating Badge -->
                    <div class="hidden sm:flex items-center gap-3 absolute -bottom-5 left-6 rounded-2xl bg-white/95 backdrop-blur px-4 py-3 shadow-xl shadow-slate-900/10 border border-slate-100">
                        <div class="w-10 h-10 rounded-xl flex items-center justify-center text-amber-500 bg-amber-50 ring-1 ring-amber-100 shrink-0">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                            </svg>
                        </div>
                        <div>
                            <div class="text-xs font-extrabold text-slate-900">{{ website.accreditation }}</div>
                            <div class="text-[11px] text-slate-500">{{ stats.students_count }} Siswa Aktif Terdaftar</div>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <!-- ======================== 3. STATISTIK (FLOATING RIBBON) & PILAR ======================== -->
        <section class="relative z-10 mx-auto max-w-7xl px-4 sm:px-6">
            <div class="-mt-12 rounded-3xl bg-white border border-slate-200/80 shadow-xl shadow-slate-900/5 p-2 sm:p-3">
                <div class="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-100">
                    <div class="p-4 sm:p-5 text-center">
                        <div class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Akreditasi</div>
                        <div class="mt-1 text-lg sm:text-xl font-black text-slate-900">{{ website.accreditation }}</div>
                    </div>
                    <div class="p-4 sm:p-5 text-center">
                        <div class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Siswa Aktif</div>
                        <div class="mt-1 text-2xl sm:text-3xl font-black" :style="{ color: brandColor }">{{ stats.students_count }}</div>
                    </div>
                    <div class="p-4 sm:p-5 text-center">
                        <div class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Guru &amp; PTK</div>
                        <div class="mt-1 text-2xl sm:text-3xl font-black text-slate-900">{{ stats.teachers_count }}</div>
                    </div>
                    <div class="p-4 sm:p-5 text-center">
                        <div class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Rombel / Kelas</div>
                        <div class="mt-1 text-2xl sm:text-3xl font-black text-slate-900">{{ stats.classrooms_count }}</div>
                    </div>
                </div>
            </div>

            <div class="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div
                    v-for="pillar in pillars"
                    :key="pillar.title"
                    class="group bg-white border border-slate-200/80 rounded-3xl p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-slate-900/5 space-y-3"
                >
                    <div :class="['inline-flex h-11 w-11 items-center justify-center rounded-2xl ring-1 transition group-hover:scale-105', pillar.tint]">
                        <svg v-if="pillar.icon === 'book'" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                        </svg>
                        <svg v-else-if="pillar.icon === 'cpu'" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                        <svg v-else-if="pillar.icon === 'shield'" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                        </svg>
                        <svg v-else class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                        </svg>
                    </div>
                    <h3 class="text-sm font-extrabold text-slate-900">{{ pillar.title }}</h3>
                    <p class="text-xs text-slate-500 leading-relaxed">{{ pillar.desc }}</p>
                </div>
            </div>
        </section>

        <!-- BANNER PPDB AKTIF -->
        <section v-if="activePpdbBatches.length > 0" class="mx-auto max-w-7xl px-4 pt-8 sm:px-6">
            <div class="relative overflow-hidden rounded-3xl bg-white border border-indigo-200/80 p-6 shadow-md shadow-indigo-900/5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div class="space-y-1">
                    <span class="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <span class="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                        PPDB Dibuka
                    </span>
                    <h2 class="text-base sm:text-lg font-extrabold text-slate-900">
                        {{ activePpdbBatches[0].name }} ({{ activePpdbBatches[0].start_date_formatted }} – {{ activePpdbBatches[0].end_date_formatted }})
                    </h2>
                    <p class="text-xs text-slate-500">Kuota tersedia: {{ activePpdbBatches[0].quota }} siswa. Daftar online atau pantau status seleksi kapan saja.</p>
                </div>
                <div class="flex items-center gap-2.5 shrink-0">
                    <Link href="/ppdb/cek-status" class="px-4 py-2.5 rounded-full border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 transition">
                        Cek Status
                    </Link>
                    <Link href="/ppdb/daftar" class="px-5 py-2.5 rounded-full text-white text-xs font-bold shadow-sm transition hover:-translate-y-0.5" :style="{ backgroundColor: brandColor }">
                        Formulir PPDB
                    </Link>
                </div>
            </div>
        </section>

        <!-- ======================== 4. SAMBUTAN & VISI MISI ======================== -->
        <section id="profil" class="mx-auto grid max-w-7xl scroll-mt-24 grid-cols-1 gap-6 px-4 py-14 sm:px-6 lg:grid-cols-12">
            <div class="lg:col-span-7 bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-9 shadow-sm space-y-5">
                <span class="inline-block text-[11px] font-extrabold uppercase tracking-widest" :style="{ color: brandColor }">
                    Sambutan {{ website.principal_title }}
                </span>
                <div class="flex items-center gap-4">
                    <img
                        v-if="website.principal_photo_url"
                        :src="website.principal_photo_url"
                        :alt="website.principal_name"
                        class="w-20 h-20 rounded-2xl object-cover border border-slate-200 shadow-sm shrink-0"
                    />
                    <div v-else class="w-20 h-20 rounded-2xl flex items-center justify-center text-2xl font-black text-white shadow-sm shrink-0" :style="{ backgroundColor: brandColor }">
                        {{ (website.principal_name || 'K').charAt(0) }}
                    </div>
                    <div>
                        <h2 class="text-xl font-black text-slate-900">{{ website.principal_name }}</h2>
                        <p class="text-xs font-medium text-slate-500 mt-0.5">{{ website.principal_title }} {{ website.school_name }}</p>
                    </div>
                </div>
                <p class="text-sm text-slate-600 leading-7 whitespace-pre-line">{{ website.principal_greeting }}</p>
            </div>

            <div class="lg:col-span-5 bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-9 shadow-sm space-y-6">
                <div class="rounded-2xl p-5 border border-slate-100 bg-slate-50/80">
                    <span class="text-[11px] font-extrabold uppercase tracking-widest" :style="{ color: brandColor }">Visi Sekolah</span>
                    <p class="text-sm font-bold text-slate-900 mt-2 leading-relaxed">{{ website.vision }}</p>
                </div>
                <div>
                    <span class="text-[11px] font-extrabold uppercase tracking-widest" :style="{ color: brandColor }">Misi Sekolah</span>
                    <ul class="mt-3 space-y-3 text-xs text-slate-600">
                        <li v-for="(m, idx) in missionItems" :key="idx" class="flex items-start gap-3">
                            <span class="w-6 h-6 rounded-full text-white font-bold flex items-center justify-center shrink-0 text-[10px] shadow-sm" :style="{ backgroundColor: brandColor }">
                                {{ idx + 1 }}
                            </span>
                            <span class="leading-relaxed pt-0.5">{{ m }}</span>
                        </li>
                    </ul>
                </div>
            </div>
        </section>

        <!-- ======================== 5. PROGRAM UNGGULAN & EKSTRAKURIKULER ======================== -->
        <section id="program" class="scroll-mt-24 border-y border-slate-200/70 bg-white py-14 sm:py-16">
            <div class="max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
                <div v-if="departments.length > 0" class="space-y-6">
                    <div class="max-w-2xl">
                        <span class="text-[11px] font-extrabold uppercase tracking-widest" :style="{ color: brandColor }">Program Pendidikan</span>
                        <h2 class="text-2xl sm:text-3xl font-black text-slate-900 mt-1">Program Unggulan &amp; Jurusan</h2>
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                        <div
                            v-for="dept in departments"
                            :key="dept.id"
                            class="group p-6 rounded-3xl bg-slate-50/70 border border-slate-200/80 transition-all duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-xl hover:shadow-slate-900/5 space-y-3"
                        >
                            <span class="inline-block px-3 py-1 rounded-full text-[11px] font-extrabold bg-white border border-slate-200 text-slate-700 shadow-xs">
                                {{ dept.code }}
                            </span>
                            <h3 class="text-lg font-extrabold text-slate-900">{{ dept.name }}</h3>
                            <p class="text-xs text-slate-600 leading-relaxed">
                                {{ dept.description || 'Program pembelajaran unggulan berbasis kompetensi dan Kurikulum Merdeka.' }}
                            </p>
                        </div>
                    </div>
                </div>

                <div class="space-y-6">
                    <div>
                        <span class="text-[11px] font-extrabold uppercase tracking-widest text-emerald-600">Pengembangan Bakat &amp; Minat</span>
                        <h2 class="text-2xl sm:text-3xl font-black text-slate-900 mt-1">Ekstrakurikuler Populer</h2>
                    </div>
                    <div v-if="extracurriculars.length > 0" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div
                            v-for="eks in extracurriculars"
                            :key="eks.id"
                            class="p-5 rounded-3xl bg-slate-50/70 border border-slate-200/80 transition-all duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-lg hover:shadow-slate-900/5 space-y-1.5"
                        >
                            <h3 class="text-sm font-extrabold text-slate-900">{{ eks.name }}</h3>
                            <p v-if="eks.schedule" class="text-[11px] font-medium text-slate-500">{{ eks.schedule }}</p>
                            <p v-if="eks.coach_name" class="text-[11px] text-slate-500">Pembina: {{ eks.coach_name }}</p>
                            <p class="text-xs text-slate-600 line-clamp-2 pt-1">{{ eks.description || 'Wadah pengembangan bakat, kepemimpinan, dan sportivitas siswa.' }}</p>
                        </div>
                    </div>
                    <div v-else class="rounded-3xl border border-dashed border-slate-300 bg-slate-50/50 p-8 text-center text-xs text-slate-400">
                        Data ekstrakurikuler akan tampil otomatis setelah ditambahkan di panel akademik sekolah.
                    </div>
                </div>
            </div>
        </section>

        <!-- ======================== 6. PRESTASI & TESTIMONI ======================== -->
        <section id="prestasi" class="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-16 scroll-mt-24 space-y-10">
            <div class="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <span class="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-widest text-amber-600">
                        <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                        Capaian &amp; Apresiasi
                    </span>
                    <h2 class="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
                        Prestasi Sekolah
                        <span v-if="stats.achievements_count > 0" class="inline-flex items-center ml-2 px-2.5 py-0.5 rounded-full text-sm font-black bg-amber-100 text-amber-800 align-middle">
                            {{ stats.achievements_count }}+
                        </span>
                    </h2>
                </div>
                <Link href="/berita?type=prestasi" class="text-xs font-bold hover:underline" :style="{ color: brandColor }">
                    Semua Prestasi &rarr;
                </Link>
            </div>

            <div v-if="achievements.length > 0" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                <Link
                    v-for="item in achievements"
                    :key="item.id"
                    :href="`/berita/${item.slug}`"
                    class="group bg-white border border-amber-200/70 rounded-3xl overflow-hidden shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-amber-900/5"
                >
                    <div v-if="item.cover_image_url" class="h-40 bg-amber-50 overflow-hidden">
                        <img :src="item.cover_image_url" :alt="item.title" class="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                    </div>
                    <div class="p-5 space-y-2">
                        <span class="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">Prestasi</span>
                        <h3 class="text-sm font-extrabold text-slate-900 line-clamp-2 group-hover:text-amber-700 transition">{{ item.title }}</h3>
                        <p class="text-[11px] text-slate-400">{{ item.published_at_formatted }}</p>
                    </div>
                </Link>
            </div>
            <div v-else class="bg-white border border-dashed border-amber-300/80 rounded-3xl p-8 text-center text-xs text-slate-500">
                Terbitkan berita bertipe <strong>Prestasi</strong> di menu Website Sekolah untuk menampilkan daftar prestasi terbaru di sini.
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                <div
                    v-for="t in testimonials"
                    :key="t.name"
                    class="relative overflow-hidden bg-white border border-slate-200/80 rounded-3xl p-7 shadow-sm space-y-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-slate-900/5"
                >
                    <div aria-hidden="true" class="pointer-events-none select-none absolute -top-2 right-6 text-7xl font-serif text-slate-100 leading-none">“</div>
                    <div class="flex items-center gap-0.5 text-amber-400">
                        <svg v-for="n in 5" :key="n" class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                    </div>
                    <p class="relative text-sm text-slate-700 leading-relaxed">“{{ t.quote }}”</p>
                    <div class="flex items-center gap-3 pt-1">
                        <div :class="['w-10 h-10 rounded-full flex items-center justify-center text-xs font-black text-white shadow-sm', t.tint]">
                            {{ t.name.charAt(0) }}
                        </div>
                        <div>
                            <div class="text-xs font-extrabold text-slate-900">{{ t.name }}</div>
                            <div class="text-[11px] text-slate-500">{{ t.role }}</div>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <!-- ======================== 7. BERITA & AGENDA TERDEKAT ======================== -->
        <section id="berita" class="border-t border-slate-200/70 bg-white py-14 sm:py-16 scroll-mt-24">
            <div class="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div class="lg:col-span-8 space-y-6">
                    <div class="flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <span class="text-[11px] font-extrabold uppercase tracking-widest" :style="{ color: brandColor }">Informasi Terkini</span>
                            <h2 class="text-2xl sm:text-3xl font-black text-slate-900 mt-1">Berita &amp; Kegiatan Terbaru</h2>
                        </div>
                        <Link href="/berita" class="text-xs font-bold hover:underline" :style="{ color: brandColor }">
                            Lihat Semua Berita &rarr;
                        </Link>
                    </div>

                    <div v-if="announcements.length === 0" class="bg-slate-50 border border-dashed border-slate-300 rounded-3xl p-10 text-center text-xs text-slate-400">
                        Belum ada berita atau pengumuman publik yang diterbitkan.
                    </div>

                    <div v-else class="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <Link
                            v-for="post in announcements.slice(0, 4)"
                            :key="post.id"
                            :href="`/berita/${post.slug}`"
                            class="group bg-slate-50/70 border border-slate-200/80 rounded-3xl transition-all duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-xl hover:shadow-slate-900/5 overflow-hidden flex flex-col justify-between"
                        >
                            <div>
                                <div v-if="post.cover_image_url" class="h-44 w-full bg-slate-200 overflow-hidden">
                                    <img :src="post.cover_image_url" :alt="post.title" class="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                                </div>
                                <div class="p-5 space-y-2.5">
                                    <div class="flex items-center justify-between gap-2">
                                        <span :class="['px-2.5 py-0.5 rounded-full text-[10px] font-bold border', getTypeBadge(post.post_type).class]">
                                            {{ getTypeBadge(post.post_type).label }}
                                        </span>
                                        <span class="text-[11px] text-slate-400">{{ post.published_at_formatted }}</span>
                                    </div>
                                    <h3 class="text-sm font-extrabold text-slate-900 group-hover:text-indigo-700 transition line-clamp-2">
                                        {{ post.title }}
                                    </h3>
                                    <p class="text-xs text-slate-600 line-clamp-2 leading-relaxed">{{ post.excerpt }}</p>
                                </div>
                            </div>
                        </Link>
                    </div>
                </div>

                <!-- Agenda / Jadwal Penting Terdekat -->
                <div class="lg:col-span-4 space-y-6">
                    <div>
                        <span class="text-[11px] font-extrabold uppercase tracking-widest text-rose-600">Kalender</span>
                        <h2 class="text-2xl font-black text-slate-900 mt-1">Agenda Terdekat</h2>
                    </div>
                    <div class="bg-slate-50/70 border border-slate-200/80 rounded-3xl divide-y divide-slate-200/70 overflow-hidden">
                        <div v-for="batch in activePpdbBatches" :key="`ppdb-${batch.id}`" class="p-4 flex items-center gap-3.5">
                            <div class="w-12 h-12 rounded-2xl text-white flex flex-col items-center justify-center shrink-0 text-[10px] font-black shadow-sm" :style="{ backgroundColor: brandColor }">
                                <span>PPDB</span>
                            </div>
                            <div class="min-w-0">
                                <div class="text-xs font-extrabold text-slate-900 truncate">{{ batch.name }}</div>
                                <div class="text-[11px] text-slate-500 mt-0.5">{{ batch.start_date_formatted }} – {{ batch.end_date_formatted }}</div>
                            </div>
                        </div>

                        <Link
                            v-for="ag in upcomingAgenda"
                            :key="ag.id"
                            :href="`/berita/${ag.slug}`"
                            class="p-4 flex items-center gap-3.5 hover:bg-white transition"
                        >
                            <div class="w-12 h-12 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col items-center justify-center shrink-0">
                                <span class="text-sm font-black text-slate-900 leading-none">{{ ag.event_day }}</span>
                                <span class="text-[10px] font-bold uppercase text-slate-500 mt-0.5">{{ ag.event_month }}</span>
                            </div>
                            <div class="min-w-0">
                                <div class="text-xs font-extrabold text-slate-900 line-clamp-2">{{ ag.title }}</div>
                                <div class="text-[11px] text-slate-500 mt-0.5">{{ ag.event_date_formatted }}</div>
                            </div>
                        </Link>

                        <div v-if="!activePpdbBatches.length && !upcomingAgenda.length" class="p-8 text-center text-xs text-slate-400">
                            Belum ada agenda terdekat yang dijadwalkan.
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <!-- ======================== 8. GALERI FASILITAS & KEGIATAN ======================== -->
        <section v-if="gallery.length > 0" id="galeri" class="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-16 scroll-mt-24 space-y-6">
            <div>
                <span class="text-[11px] font-extrabold uppercase tracking-widest" :style="{ color: brandColor }">Dokumentasi</span>
                <h2 class="text-2xl sm:text-3xl font-black text-slate-900 mt-1">Galeri Fasilitas &amp; Kegiatan</h2>
            </div>
            <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
                <figure
                    v-for="(item, idx) in gallery"
                    :key="idx"
                    class="group relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-900/10"
                >
                    <div class="aspect-[4/3] overflow-hidden bg-slate-100">
                        <img :src="item.image_url" :alt="item.title" class="w-full h-full object-cover group-hover:scale-110 transition duration-500" />
                    </div>
                    <figcaption class="p-3 text-[11px] font-bold text-slate-700 truncate">
                        {{ item.title }}
                    </figcaption>
                </figure>
            </div>
        </section>

        <!-- ======================== 9. CTA PENUTUP ======================== -->
        <section class="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
            <div class="relative overflow-hidden rounded-[2.25rem] p-9 sm:p-14 text-center text-white shadow-2xl shadow-slate-900/15 space-y-5" :style="ctaGradientStyle">
                <div aria-hidden="true" class="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-white/15 blur-3xl"></div>
                <div aria-hidden="true" class="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-white/10 blur-3xl"></div>

                <div class="relative space-y-4">
                    <h2 class="text-2xl sm:text-4xl font-black tracking-tight">Siap Bergabung Bersama Kami?</h2>
                    <p class="max-w-xl mx-auto text-sm sm:text-base text-white/90 leading-relaxed">
                        Daftarkan putra-putri Anda di {{ website.school_name }} atau hubungi tim humas kami untuk konsultasi pendaftaran.
                    </p>
                    <div class="flex flex-wrap items-center justify-center gap-3 pt-3">
                        <Link
                            :href="activePpdbBatches.length ? '/ppdb/daftar' : '/ppdb'"
                            class="inline-flex min-h-12 items-center rounded-full bg-white px-7 text-sm font-extrabold text-slate-900 shadow-lg transition hover:-translate-y-0.5 hover:bg-slate-50"
                        >
                            Formulir PPDB Online
                        </Link>
                        <a
                            v-if="whatsappLink"
                            :href="whatsappLink"
                            target="_blank"
                            rel="noopener noreferrer"
                            class="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/40 bg-emerald-500 px-7 text-sm font-extrabold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-emerald-400"
                        >
                            <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M20.52 3.48A11.86 11.86 0 0012.06 0C5.49 0 .14 5.35.14 11.92c0 2.1.55 4.15 1.59 5.96L0 24l6.3-1.65a11.88 11.88 0 005.76 1.47h.01c6.57 0 11.92-5.35 11.92-11.92 0-3.18-1.24-6.17-3.47-8.42zM12.07 21.8h-.01a9.87 9.87 0 01-5.03-1.38l-.36-.21-3.74.98 1-3.64-.24-.37a9.87 9.87 0 01-1.52-5.26c0-5.46 4.44-9.9 9.9-9.9 2.64 0 5.13 1.03 7 2.9a9.84 9.84 0 012.9 7c0 5.46-4.44 9.88-9.9 9.88zm5.43-7.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.69.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35z" />
                            </svg>
                            Chat WhatsApp Admin
                        </a>
                    </div>
                </div>
            </div>
        </section>

        <!-- ======================== 10. FOOTER LENGKAP ======================== -->
        <footer id="kontak" class="bg-[#0b1930] text-slate-200 py-14 scroll-mt-24">
            <div class="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-12 gap-8 text-xs">
                <div class="md:col-span-4 space-y-3">
                    <h3 class="text-lg font-extrabold text-white">{{ website.school_name }}</h3>
                    <p class="text-slate-300 leading-relaxed">{{ website.address }}</p>
                    <p v-if="website.npsn" class="text-slate-400">NPSN: {{ website.npsn }} &bull; {{ website.accreditation }}</p>
                    <div class="flex flex-wrap gap-2 pt-2">
                        <a
                            v-if="website.instagram_url"
                            :href="website.instagram_url"
                            target="_blank"
                            rel="noopener noreferrer"
                            class="px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white font-semibold transition"
                        >
                            Instagram
                        </a>
                        <a
                            v-if="website.youtube_url"
                            :href="website.youtube_url"
                            target="_blank"
                            rel="noopener noreferrer"
                            class="px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white font-semibold transition"
                        >
                            YouTube
                        </a>
                    </div>
                </div>

                <div class="md:col-span-3 space-y-2.5">
                    <h4 class="text-sm font-bold text-white">Kontak Resmi</h4>
                    <p v-if="website.phone" class="text-slate-300">Telepon: {{ website.phone }}</p>
                    <p v-if="website.whatsapp" class="text-slate-300">
                        WhatsApp:
                        <a v-if="whatsappLink" :href="whatsappLink" target="_blank" rel="noopener noreferrer" class="underline hover:text-white">{{ website.whatsapp }}</a>
                        <span v-else>{{ website.whatsapp }}</span>
                    </p>
                    <p v-if="website.email" class="text-slate-300">Email: {{ website.email }}</p>
                </div>

                <div class="md:col-span-2 space-y-2.5">
                    <h4 class="text-sm font-bold text-white">Tautan Cepat</h4>
                    <div class="flex flex-col gap-2 text-slate-300">
                        <Link href="/ppdb" class="hover:text-white transition">Portal PPDB Online</Link>
                        <Link href="/ppdb/cek-status" class="hover:text-white transition">Cek Status PPDB</Link>
                        <Link href="/berita" class="hover:text-white transition">Arsip Berita &amp; Prestasi</Link>
                        <Link v-if="canLogin" href="/login" class="hover:text-white transition">Login Portal SIAKAD</Link>
                    </div>
                </div>

                <div class="md:col-span-3">
                    <h4 class="text-sm font-bold text-white mb-2.5">Lokasi Sekolah</h4>
                    <div v-if="safeMapsEmbedUrl" class="overflow-hidden rounded-2xl border border-white/10 bg-slate-800 aspect-[4/3]">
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

<style scoped>
@keyframes fadeUp {
    from {
        opacity: 0;
        transform: translateY(14px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}

.animate-fade-up {
    animation: fadeUp 0.65s ease-out both;
}
</style>
