<script setup>
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout.vue';
import { teacherMenus } from '@/config/menus';
import { Head, Link } from '@inertiajs/vue3';
import { ref } from 'vue';

const props = defineProps({
    user: Object,
    stats: Object,
    schedule: Array,
    meetings: Array,
    cbtOverview: Object,
    academicYear: String,
});

const selectedTab = ref('schedule');
const mobileMenus = teacherMenus.filter((menu) => menu.mobileLabel);
const mobileShortcuts = mobileMenus.filter((menu) => menu.route !== 'dashboard');
const todayLessons = props.schedule.filter((lesson) => lesson.schedule_id);
const otherMenus = teacherMenus.filter((menu) => !menu.mobileLabel);
const showMobileMenus = ref(false);
const mobileIcons = {
    home: 'M3 10l9-7 9 7v10H3V10zm6 10v-7h6v7',
    calendar: 'M8 3v4m8-4v4M4 10h16M4 5h16v15H4z',
    clipboard: 'M9 5H5v16h14V5h-4M9 3h6v4H9zm0 11 2 2 4-4',
    document: 'M6 3h9l4 4v14H6zm8 0v5h5M9 12h7m-7 4h7',
};
</script>

<template>
    <Head title="Dashboard Guru - SIAKAD & LMS Terpadu" />

    <div class="min-h-screen bg-slate-50 text-slate-800 lg:hidden">
        <header class="sticky top-0 z-30 border-b border-slate-200 bg-white shadow-sm">
            <div class="mx-auto flex max-w-xl items-center gap-3 px-4 py-3">
                <Link :href="route('profile.edit')" aria-label="Pengaturan profil" class="grid size-11 shrink-0 place-items-center rounded-full bg-indigo-100 font-bold text-indigo-700">
                    {{ user.name.slice(0, 1).toUpperCase() }}
                </Link>
                <div class="min-w-0 flex-1">
                    <h1 class="break-words font-bold leading-tight text-slate-900">{{ user.name }}</h1>
                    <p class="mt-0.5 text-xs text-slate-600">{{ user.role_label }}</p>
                </div>
                <Link :href="route('logout')" method="post" as="button" class="min-h-11 rounded-xl bg-slate-100 px-3 text-sm font-semibold">
                    Keluar
                </Link>
            </div>
        </header>

        <main class="mx-auto max-w-xl space-y-4 px-4 pt-4 pb-[calc(5rem+env(safe-area-inset-bottom))]">
            <section class="rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-white p-5 shadow-sm">
                <p class="text-xs font-semibold uppercase tracking-wider text-indigo-700">Profil Guru</p>
                <h2 class="mt-2 break-words text-xl font-bold text-slate-900">{{ user.name }}</h2>
                <dl class="mt-4 space-y-2 border-t border-indigo-100 pt-3 text-sm">
                    <div class="flex flex-wrap justify-between gap-x-3"><dt class="text-slate-600">Tahun ajaran</dt><dd class="font-semibold">{{ academicYear }}</dd></div>
                </dl>
            </section>

            <div class="grid grid-cols-2 gap-3">
                <section class="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                    <h2 class="text-xs font-semibold text-slate-600">Mengajar hari ini</h2>
                    <p class="mt-2 text-xl font-bold text-indigo-700">{{ todayLessons.length }}</p>
                    <p class="mt-1 text-xs text-slate-600">sesi terjadwal</p>
                </section>
                <section class="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                    <h2 class="text-xs font-semibold text-slate-600">Materi &amp; tugas</h2>
                    <Link :href="route('academic.learning.index')" class="mt-2 inline-flex min-h-11 items-center font-semibold text-indigo-700">Buka LMS</Link>
                </section>
            </div>

            <section aria-label="Pintasan guru">
                <div class="grid grid-cols-4 gap-2">
                    <Link v-for="menu in mobileShortcuts" :key="menu.route" :href="route(menu.route)"
                        class="flex min-h-20 flex-col items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-1 text-xs font-semibold shadow-sm">
                        <svg aria-hidden="true" class="size-5 text-indigo-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                            <path :d="mobileIcons[menu.icon]" />
                        </svg>
                        {{ menu.mobileLabel }}
                    </Link>
                    <button type="button" :aria-expanded="showMobileMenus" aria-controls="teacher-extra-menus"
                        class="flex min-h-20 flex-col items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-1 text-xs font-semibold shadow-sm"
                        @click="showMobileMenus = !showMobileMenus">
                        <svg aria-hidden="true" class="size-5 text-indigo-700" viewBox="0 0 24 24" fill="currentColor">
                            <circle cx="5" cy="12" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="19" cy="12" r="2" />
                        </svg>
                        Lainnya
                    </button>
                </div>
                <div v-show="showMobileMenus" id="teacher-extra-menus" class="mt-3 grid grid-cols-2 gap-2">
                    <Link v-for="menu in otherMenus" :key="menu.route" :href="route(menu.route)"
                        class="flex min-h-12 items-center rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium">
                        {{ menu.label }}
                    </Link>
                </div>
            </section>
            <section class="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <h2 class="px-4 pt-4 font-semibold">Jadwal hari ini</h2>
                <p v-if="!todayLessons.length" class="p-4 text-sm text-slate-600">Belum ada jadwal untuk hari ini.</p>
                <ul v-else class="divide-y divide-slate-100 px-4">
                    <li v-for="lesson in todayLessons" :key="lesson.id" class="flex flex-wrap items-start justify-between gap-x-3 gap-y-1 py-3 text-sm">
                        <div>
                            <p class="font-semibold">{{ lesson.subject }}</p>
                            <p class="text-slate-600">{{ lesson.classroom }}</p>
                        </div>
                        <span class="text-slate-600">{{ lesson.time }}</span>
                    </li>
                </ul>
            </section>
        </main>

        <nav aria-label="Navigasi cepat guru" class="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 px-2 pb-[env(safe-area-inset-bottom)] shadow-sm backdrop-blur">
            <div class="mx-auto grid max-w-xl grid-cols-4">
                <Link v-for="menu in mobileMenus" :key="menu.route" :href="route(menu.route)"
                    :aria-current="menu.route === 'dashboard' ? 'page' : undefined"
                    class="flex min-h-14 flex-col items-center justify-center gap-1 rounded-lg text-xs font-semibold focus-visible:outline-indigo-600"
                    :class="menu.route === 'dashboard' ? 'text-indigo-700' : 'text-slate-600 hover:text-indigo-700'">
                    <svg aria-hidden="true" class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                        <path :d="mobileIcons[menu.icon]" />
                    </svg>
                    {{ menu.mobileLabel }}
                </Link>
            </div>
        </nav>
    </div>

    <AuthenticatedLayout class="hidden lg:flex">
        <!-- Main Content -->
        <div class="space-y-6 p-4 pb-[calc(5rem+env(safe-area-inset-bottom))] sm:px-6 lg:p-8">
            <!-- 1. Hero Welcome Banner -->
            <div class="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-700 via-indigo-900 to-slate-900 p-4 shadow-xl text-white sm:p-6">
                <div class="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                        <div class="mb-2 flex flex-wrap items-center gap-2">
                            <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-500/30 text-indigo-200 border border-indigo-400/30">
                                👨‍🏫 {{ user.role_label }}
                            </span>
                            <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-400/30">
                                Wali Kelas {{ user.homeroom_class }}
                            </span>
                            <span class="text-xs text-indigo-200 font-mono">
                                TA {{ academicYear }}
                            </span>
                        </div>
                        <h1 class="text-2xl font-black tracking-tight">
                            Selamat Datang, {{ user.name }}! 👋
                        </h1>
                        <p class="text-sm text-indigo-200 mt-1">
                            NIP: {{ user.nip }} • NUPTK: {{ user.nuptk }} • Sistem Informasi Akademik & LMS Terpadu
                        </p>
                    </div>

                    <!-- Quick Action Chips -->
                    <div class="flex flex-wrap gap-2">
                        <Link
                            :href="route('academic.learning.index')"
                            class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold backdrop-blur-md transition border border-white/20"
                        >
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
                            </svg>
                            Buat Materi LMS
                        </Link>
                        <Link
                            :href="route('attendance.classroom.index')"
                            class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold shadow-lg transition"
                        >
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                            </svg>
                            Mulai Presensi Kelas
                        </Link>
                    </div>
                </div>
            </div>

            <!-- 2. Ringkasan Statistik Utama -->
            <div class="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
                <!-- Stat 1: Jam Mengajar Hari Ini -->
                <div class="min-w-0 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-5 dark:bg-gray-800 dark:border-gray-700/80">
                    <div class="flex items-center justify-between">
                        <span class="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Jam Mengajar Hari Ini</span>
                        <span class="p-2 rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-900/40 dark:text-blue-300">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </span>
                    </div>
                    <div class="mt-3">
                        <span class="text-2xl font-black text-gray-900 dark:text-white">{{ stats.total_teaching_hours }} JP</span>
                        <span class="text-xs text-gray-500 dark:text-gray-400 ml-2">({{ stats.classes_count }} Rombel Kelas)</span>
                    </div>
                    <div class="mt-2 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                        ✓ 1 Kelas telah selesai diajar
                    </div>
                </div>

                <!-- Stat 2: Kelas Binaan Wali Kelas -->
                <div class="min-w-0 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-5 dark:bg-gray-800 dark:border-gray-700/80">
                    <div class="flex items-center justify-between">
                        <span class="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Kelas Binaan (Wali)</span>
                        <span class="p-2 rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-900/40 dark:text-indigo-300">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                            </svg>
                        </span>
                    </div>
                    <div class="mt-3">
                        <span class="text-2xl font-black text-gray-900 dark:text-white">{{ stats.homeroom_class }}</span>
                        <span class="text-xs text-gray-500 dark:text-gray-400 ml-2">({{ stats.homeroom_students }} Siswa)</span>
                    </div>
                    <div class="mt-2 text-xs text-indigo-600 dark:text-indigo-400 font-medium">
                        Rekayasa Perangkat Lunak
                    </div>
                </div>

                <!-- Stat 3: Rata-Rata Kehadiran Siswa -->
                <div class="min-w-0 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-5 dark:bg-gray-800 dark:border-gray-700/80">
                    <div class="flex items-center justify-between">
                        <span class="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Presensi Siswa Hari Ini</span>
                        <span class="p-2 rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-300">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </span>
                    </div>
                    <div class="mt-3">
                        <span class="text-2xl font-black text-emerald-600 dark:text-emerald-400">{{ stats.attendance_rate }}</span>
                    </div>
                    <div class="mt-2 text-xs text-gray-500 dark:text-gray-400">
                        Sinkronisasi IoT RFID Gate Sekolah
                    </div>
                </div>

                <!-- Stat 4: Tugas Masuk Perlu Dinilai -->
                <div class="min-w-0 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-5 dark:bg-gray-800 dark:border-gray-700/80">
                    <div class="flex items-center justify-between">
                        <span class="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Tugas Perlu Dinilai</span>
                        <span class="p-2 rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-900/40 dark:text-amber-300">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                        </span>
                    </div>
                    <div class="mt-3">
                        <span class="text-2xl font-black text-amber-600 dark:text-amber-400">{{ stats.pending_assignments }}</span>
                        <span class="text-xs text-gray-500 dark:text-gray-400 ml-2">Pengumpulan Siswa</span>
                    </div>
                    <div class="mt-2 text-xs text-amber-700 dark:text-amber-300 font-medium">
                        Modul Pemrograman Web
                    </div>
                </div>
            </div>

            <!-- 3. Jadwal Mengajar Hari Ini & Live CBT Node Overview -->
            <div class="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <!-- Kolom Kiri (2 Kolom): Jadwal Pelajaran Hari Ini -->
                <div class="lg:col-span-2 rounded-2xl bg-white p-6 shadow-sm border border-gray-200/80 dark:bg-gray-800 dark:border-gray-700/80">
                    <div class="flex items-center justify-between mb-4">
                        <div>
                            <h2 class="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                <svg class="w-5 h-5 text-indigo-600 dark:text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                                Jadwal Mengajar Hari Ini
                            </h2>
                            <p class="text-xs text-gray-500 dark:text-gray-400">Senin, Semester Ganjil 2024/2025</p>
                        </div>
                        <span class="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-bold dark:bg-indigo-950 dark:text-indigo-300">
                            3 Sesi Kelas
                        </span>
                    </div>

                    <div class="space-y-3">
                        <div
                            v-for="(item, idx) in schedule"
                            :key="idx"
                            class="p-4 rounded-xl border transition hover:shadow-sm"
                            :class="[
                                item.status === 'Berlangsung'
                                    ? 'bg-indigo-50/50 border-indigo-200 dark:bg-indigo-950/20 dark:border-indigo-800'
                                    : 'bg-gray-50/50 border-gray-200 dark:bg-gray-900/40 dark:border-gray-700/60'
                            ]"
                        >
                            <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                                <div>
                                    <div class="flex items-center gap-2">
                                        <span class="font-mono text-xs font-bold px-2 py-0.5 rounded bg-white text-indigo-700 shadow-sm border border-gray-200 dark:bg-gray-800 dark:text-indigo-400 dark:border-gray-700">
                                            {{ item.time }}
                                        </span>
                                        <span class="font-bold text-xs text-gray-900 dark:text-white px-2 py-0.5 rounded bg-gray-200 dark:bg-gray-700">
                                            Kelas {{ item.classroom }}
                                        </span>
                                        <span
                                            class="text-[10px] font-bold px-2 py-0.5 rounded uppercase"
                                            :class="{
                                                'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300': item.status === 'Selesai',
                                                'bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300 animate-pulse': item.status === 'Berlangsung',
                                                'bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300': item.status === 'Mendatang',
                                            }"
                                        >
                                            {{ item.status }}
                                        </span>
                                    </div>
                                    <h3 class="text-sm font-bold text-gray-900 dark:text-white mt-1.5">
                                        {{ item.subject }}
                                    </h3>
                                    <p class="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                                        Lokasi: {{ item.room }} • Siswa: {{ item.students_count }} orang
                                    </p>
                                </div>

                                <div class="flex items-center gap-2 shrink-0">
                                    <Link
                                        :href="route('attendance.classroom.index', item.classroom_id ? { classroom_id: item.classroom_id, schedule_id: item.schedule_id } : {})"
                                        class="px-3 py-1.5 rounded-lg text-xs font-semibold transition"
                                        :class="item.status === 'Berlangsung'
                                            ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-md'
                                            : 'bg-white hover:bg-gray-100 text-gray-700 border border-gray-300 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-600'"
                                    >
                                        {{ item.status === 'Berlangsung' ? 'Input Absensi Sekarang' : 'Lihat Jurnal' }}
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Kolom Kanan (1 Kolom): Status Node CBT Terpisah & Notulen Rapat -->
                <div class="space-y-6">
                    <!-- Status CBT Node Terpisah -->
                    <div class="rounded-2xl bg-white p-5 shadow-sm border border-gray-200/80 dark:bg-gray-800 dark:border-gray-700/80">
                        <div class="flex items-center justify-between mb-3">
                            <h3 class="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 flex items-center gap-1.5">
                                <span class="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                                Decoupled Node CBT
                            </h3>
                            <span class="text-[11px] font-mono text-emerald-600 font-semibold dark:text-emerald-400">14ms Latency</span>
                        </div>

                        <div class="rounded-xl bg-slate-900 text-white p-4 space-y-2">
                            <div class="text-xs font-bold text-indigo-300">{{ cbtOverview.connected_node }}</div>
                            <div class="text-sm font-bold text-white leading-tight">{{ cbtOverview.latest_exam_title }}</div>
                            <div class="pt-2 border-t border-slate-800 flex justify-between items-center text-xs">
                                <span class="text-slate-400">Token Ujian:</span>
                                <span class="font-mono font-bold text-amber-400 tracking-wider">{{ cbtOverview.token }}</span>
                            </div>
                            <div class="flex justify-between items-center text-xs">
                                <span class="text-slate-400">Jawaban Terkirim:</span>
                                <span class="font-bold text-emerald-400">{{ cbtOverview.submitted_count }} / {{ cbtOverview.total_candidates }} Siswa</span>
                            </div>
                        </div>

                        <div class="mt-3">
                            <Link
                                :href="route('academic.cbt.index')"
                                class="block w-full py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-white font-semibold text-xs transition text-center"
                            >
                                Kelola Bank Soal & Jadwal CBT →
                            </Link>
                        </div>
                    </div>

                    <!-- Modul Ajar & E-Learning Siswa -->
                    <div class="rounded-2xl bg-white p-5 shadow-sm border border-gray-200/80 dark:bg-gray-800 dark:border-gray-700/80">
                        <div class="flex items-center justify-between mb-3">
                            <h3 class="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                Materi & E-Learning Siswa
                            </h3>
                            <span class="text-xs text-indigo-600 dark:text-indigo-400 font-semibold">Tugas Terkumpul</span>
                        </div>

                        <div class="space-y-3">
                            <div class="p-3 rounded-xl bg-gray-50 dark:bg-gray-900/40 border border-gray-200/60 dark:border-gray-700/60">
                                <div class="text-xs font-bold text-gray-900 dark:text-white leading-snug">Modul Pemrograman Web & Mobile Devices</div>
                                <div class="text-[11px] text-gray-500 dark:text-gray-400 mt-1">Kelas X - RPL 1 • 36 Siswa Terdaftar</div>
                                <div class="mt-2 flex items-center justify-between pt-1.5 border-t border-gray-200/40 dark:border-gray-700/40 text-[10px]">
                                    <span class="text-emerald-600 dark:text-emerald-400 font-semibold">12 Tugas Menunggu Penilaian</span>
                                    <Link :href="route('academic.learning.index')" class="text-indigo-600 dark:text-indigo-400 font-bold hover:underline">
                                        Buka LMS
                                    </Link>
                                </div>
                            </div>
                        </div>

                        <div class="mt-3">
                            <Link
                                :href="route('academic.learning.index')"
                                class="block w-full py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/40 dark:hover:bg-indigo-900/60 text-indigo-600 dark:text-indigo-300 font-semibold text-xs transition text-center"
                            >
                                Kelola Seluruh Materi & Tugas LMS →
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </AuthenticatedLayout>
</template>
