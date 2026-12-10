<script setup>
import Sidebar from '@/Components/Sidebar.vue';
import { adminMenus, teacherMenus } from '@/config/menus';
import { usePage } from '@inertiajs/vue3';
import { computed } from 'vue';

const props = defineProps({
    menus: {
        type: Array,
        default: null,
    },
    sectionTitle: {
        type: String,
        default: '',
    },
});

const page = usePage();

const isTeacher = computed(() => {
    const user = page.props.auth?.user;
    if (!user) return false;
    const roles = user.roles || [];
    const isSchoolAdmin = roles.some((r) => [
        'admin', 'super_admin', 'operator', 'kepala_sekolah', 'bendahara', 'staff',
    ].includes(r));
    if (isSchoolAdmin) return false;

    return !!(user.isTeacher || roles.includes('guru') || page.props.isTeacher);
});

const resolvedMenus = computed(() => {
    // Jika login sebagai Guru, selalu pakai menu standar Guru agar seragam & tidak berubah saat navigasi
    if (isTeacher.value) {
        return teacherMenus;
    }
    if (props.menus && props.menus.length > 0) {
        return props.menus;
    }
    return adminMenus;
});

const resolvedSectionTitle = computed(() => {
    if (props.sectionTitle) return props.sectionTitle;
    return isTeacher.value ? 'Navigasi Guru' : 'Operasional Sekolah';
});
</script>

<template>
    <div class="flex min-h-screen bg-slate-50 text-slate-800">
        <!-- SIDEBAR -->
        <Sidebar :menus="resolvedMenus" :section-title="resolvedSectionTitle" />

        <!-- MAIN CONTENT AREA -->
        <div class="flex min-w-0 flex-1 flex-col lg:pl-64">
            <!-- Page Heading -->
            <header
                v-if="$slots.header"
                class="border-b border-slate-200 bg-white shadow-sm print:hidden"
            >
                <div class="px-4 py-4 sm:px-6 lg:px-8 lg:py-6">
                    <slot name="header" />
                </div>
            </header>

            <!-- Page Content -->
            <main :class="['min-w-0 flex-1 pt-14 lg:pt-0 print:pt-0 print:pb-0', isTeacher ? 'pb-24 lg:pb-0' : '']">
                <slot />
            </main>
        </div>
    </div>
</template>
