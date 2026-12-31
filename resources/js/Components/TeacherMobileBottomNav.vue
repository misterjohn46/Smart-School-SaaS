<script setup>
import { Link } from '@inertiajs/vue3';
import { computed, ref } from 'vue';
import { teacherMenus } from '@/config/menus';

const showSheet = ref(false);

const mobileMenus = teacherMenus.filter((menu) => menu.mobileLabel);
const extraMenus = teacherMenus.filter((menu) => !menu.mobileLabel);

const mobileIcons = {
    home: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6',
    calendar: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z',
    clipboard: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4',
    document: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
    menu: 'M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z',
};

const moduleEmoji = {
    'academic.learning.index': '📚',
    'academic.grades.index': '📊',
    'academic.reports.index': '📑',
    'academic.cbt.index': '🖥️',
    'attendance.leave.index': '📝',
    'counseling.violations.index': '⚖️',
    'academic.meetings.index': '📋',
};

const isActive = (menuRoute) => {
    if (!menuRoute || typeof route !== 'function') {
        return false;
    }

    try {
        return Boolean(route().current(menuRoute) || route().current(`${menuRoute}.*`));
    } catch {
        return false;
    }
};

const isMenuHighlighted = computed(() => showSheet.value || extraMenus.some((menu) => isActive(menu.route)));
</script>

<template>
    <div
        v-if="showSheet"
        class="print:hidden no-print fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-[2px] lg:hidden"
        @click="showSheet = false"
    />

    <div
        v-if="showSheet"
        class="print:hidden no-print fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-50 mx-auto max-w-md px-3 lg:hidden"
    >
        <div class="rounded-3xl border border-slate-700/70 bg-slate-900 p-4 text-slate-100 shadow-2xl">
            <div class="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-700" />
            <div class="mb-3 flex items-center justify-between px-1">
                <div>
                    <p class="text-xs font-bold uppercase tracking-wider text-indigo-400">Menu Portal Guru</p>
                    <p class="text-[11px] text-slate-400">Pilih modul akademik &amp; operasional</p>
                </div>
                <button
                    type="button"
                    class="rounded-xl bg-slate-800 px-2.5 py-1 text-xs font-semibold text-slate-300 hover:bg-slate-700"
                    @click="showSheet = false"
                >
                    Tutup
                </button>
            </div>

            <div class="grid grid-cols-2 gap-2">
                <Link
                    v-for="menu in extraMenus"
                    :key="menu.route"
                    :href="route(menu.route)"
                    class="flex items-center gap-2.5 rounded-2xl border p-3 text-xs font-semibold transition"
                    :class="isActive(menu.route)
                        ? 'border-indigo-500/50 bg-indigo-600/20 text-indigo-300'
                        : 'border-slate-700/60 bg-slate-800/70 text-slate-200 hover:border-indigo-500/40 hover:bg-indigo-600/15'"
                    @click="showSheet = false"
                >
                    <span class="text-base leading-none">{{ moduleEmoji[menu.route] || '📌' }}</span>
                    <span class="truncate">{{ menu.label }}</span>
                </Link>
            </div>

            <div class="mt-3 flex items-center gap-2 border-t border-slate-800 pt-3">
                <Link
                    :href="route('profile.edit')"
                    class="flex-1 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2.5 text-center text-xs font-semibold text-slate-200 hover:bg-slate-700"
                    @click="showSheet = false"
                >
                    Pengaturan Profil
                </Link>
                <Link
                    :href="route('logout')"
                    method="post"
                    as="button"
                    class="rounded-xl border border-rose-500/30 bg-rose-500/15 px-4 py-2.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/25"
                    @click="showSheet = false"
                >
                    Keluar
                </Link>
            </div>
        </div>
    </div>

    <nav
        aria-label="Navigasi cepat guru"
        class="print:hidden no-print fixed bottom-0 left-0 right-0 z-40 border-t border-slate-800 bg-slate-900/95 px-2 py-1.5 pb-[calc(0.375rem+env(safe-area-inset-bottom))] backdrop-blur-lg lg:hidden"
    >
        <div class="mx-auto grid max-w-md grid-cols-5 items-center">
            <Link
                v-for="menu in mobileMenus"
                :key="menu.route"
                :href="route(menu.route)"
                :aria-current="isActive(menu.route) ? 'page' : undefined"
                class="flex flex-col items-center justify-center rounded-xl py-1 transition"
                :class="isActive(menu.route) ? 'text-indigo-400' : 'text-slate-400 hover:text-slate-200'"
            >
                <svg
                    aria-hidden="true"
                    class="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                >
                    <path :d="mobileIcons[menu.icon] || mobileIcons.home" />
                </svg>
                <span class="mt-1 text-[10px] font-medium">{{ menu.mobileLabel }}</span>
            </Link>

            <button
                type="button"
                :aria-expanded="showSheet"
                class="flex flex-col items-center justify-center rounded-xl py-1 transition"
                :class="isMenuHighlighted ? 'text-indigo-400' : 'text-slate-400 hover:text-slate-200'"
                @click="showSheet = !showSheet"
            >
                <svg
                    aria-hidden="true"
                    class="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                >
                    <path :d="mobileIcons.menu" />
                </svg>
                <span class="mt-1 text-[10px] font-medium">Menu</span>
            </button>
        </div>
    </nav>
</template>
