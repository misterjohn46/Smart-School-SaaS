<script setup>
import { Link } from '@inertiajs/vue3';
import { computed, ref } from 'vue';
import { teacherMenus } from '@/config/menus';

const props = defineProps({
    menuOpen: {
        type: Boolean,
        default: false,
    },
    hasDrawer: {
        type: Boolean,
        default: false,
    },
});

const emit = defineEmits(['toggle-menu']);

const showSheet = ref(false);

const mobileMenus = teacherMenus.filter((menu) => menu.mobileLabel);
const extraMenus = teacherMenus.filter((menu) => !menu.mobileLabel);

const mobileIcons = {
    home: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6',
    calendar: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z',
    clipboard: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4',
    document: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
    menu: 'M4 6h16M4 12h16M4 18h16',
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

const isMenuHighlighted = computed(() => {
    if (props.hasDrawer) {
        return props.menuOpen;
    }

    return showSheet.value || extraMenus.some((menu) => isActive(menu.route));
});

const handleMenuPress = () => {
    if (props.hasDrawer) {
        emit('toggle-menu');
        return;
    }

    showSheet.value = !showSheet.value;
};
</script>

<template>
    <div
        v-if="!hasDrawer && showSheet"
        class="print:hidden no-print fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-[1px] lg:hidden"
        @click="showSheet = false"
    />

    <div
        v-if="!hasDrawer && showSheet"
        class="print:hidden no-print fixed inset-x-0 bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-40 mx-auto max-w-xl px-3 pb-3 lg:hidden"
    >
        <div class="rounded-2xl border border-slate-200 bg-white p-4 shadow-xl">
            <div class="mb-3 flex items-center justify-between">
                <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Menu Guru Lainnya</p>
                <button
                    type="button"
                    class="rounded-lg px-2 py-1 text-xs font-semibold text-slate-500 hover:bg-slate-100"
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
                    class="flex min-h-11 items-center rounded-xl border px-3 py-2 text-xs font-semibold transition"
                    :class="isActive(menu.route)
                        ? 'border-indigo-200 bg-indigo-50 text-indigo-700'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'"
                    @click="showSheet = false"
                >
                    {{ menu.label }}
                </Link>
            </div>
            <div class="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <Link
                    :href="route('profile.edit')"
                    class="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-center text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    @click="showSheet = false"
                >
                    Pengaturan Profil
                </Link>
                <Link
                    :href="route('logout')"
                    method="post"
                    as="button"
                    class="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                    @click="showSheet = false"
                >
                    Keluar
                </Link>
            </div>
        </div>
    </div>

    <nav
        aria-label="Navigasi cepat guru"
        class="print:hidden no-print fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 px-2 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_-6px_rgba(15,23,42,0.08)] backdrop-blur lg:hidden"
    >
        <div class="mx-auto grid max-w-xl grid-cols-5">
            <Link
                v-for="menu in mobileMenus"
                :key="menu.route"
                :href="route(menu.route)"
                :aria-current="isActive(menu.route) ? 'page' : undefined"
                class="flex min-h-14 flex-col items-center justify-center gap-1 rounded-lg text-[11px] font-semibold transition focus-visible:outline-indigo-600"
                :class="isActive(menu.route) ? 'text-indigo-700' : 'text-slate-500 hover:text-indigo-700'"
            >
                <svg
                    aria-hidden="true"
                    class="size-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.9"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                >
                    <path :d="mobileIcons[menu.icon] || mobileIcons.home" />
                </svg>
                <span>{{ menu.mobileLabel }}</span>
            </Link>

            <button
                type="button"
                :aria-expanded="hasDrawer ? menuOpen : showSheet"
                class="flex min-h-14 flex-col items-center justify-center gap-1 rounded-lg text-[11px] font-semibold transition focus-visible:outline-indigo-600"
                :class="isMenuHighlighted ? 'text-indigo-700' : 'text-slate-500 hover:text-indigo-700'"
                @click="handleMenuPress"
            >
                <svg
                    aria-hidden="true"
                    class="size-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.9"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                >
                    <path :d="mobileIcons.menu" />
                </svg>
                <span>Menu</span>
            </button>
        </div>
    </nav>
</template>
