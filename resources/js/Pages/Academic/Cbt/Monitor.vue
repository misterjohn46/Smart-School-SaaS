<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { Head, Link } from '@inertiajs/vue3';
import Sidebar from '@/Components/Sidebar.vue';

const props = defineProps({
    monitor: Object,
});

const state = ref(props.monitor);
const filterStatus = ref('all'); // all | active | tab_away | offline | not_started | completed | issues
const searchQuery = ref('');
const autoRefresh = ref(true);
const isRefreshing = ref(false);
const actionLoadingId = ref(null);
const feedback = ref({ type: '', text: '' });

let pollTimer = null;

const csrfToken = () => document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';

const toSameOriginPath = (raw) => {
    if (typeof window === 'undefined') return raw;
    try {
        const u = new URL(raw, window.location.origin);
        return `${u.pathname}${u.search}`;
    } catch {
        return raw;
    }
};

const fetchLatest = async () => {
    if (isRefreshing.value || !state.value?.exam?.hashid) return;
    isRefreshing.value = true;
    try {
        const url = toSameOriginPath(route('academic.cbt.exams.monitor.data', state.value.exam.hashid));
        const response = await fetch(url, {
            method: 'GET',
            credentials: 'same-origin',
            headers: {
                Accept: 'application/json',
                'X-Requested-With': 'XMLHttpRequest',
            },
        });
        if (response.ok) {
            state.value = await response.json();
        }
    } catch {
        // biarkan data lama tetap tampil sampai polling berikutnya
    } finally {
        isRefreshing.value = false;
    }
};

const startPolling = () => {
    stopPolling();
    if (!autoRefresh.value) return;
    pollTimer = setInterval(fetchLatest, 12000);
};

const stopPolling = () => {
    if (pollTimer) {
        clearInterval(pollTimer);
        pollTimer = null;
    }
};

const toggleAutoRefresh = () => {
    autoRefresh.value = !autoRefresh.value;
    if (autoRefresh.value) {
        fetchLatest();
        startPolling();
    } else {
        stopPolling();
    }
};

const forceSubmit = async (participant) => {
    if (!participant.submission_hashid) return;
    if (!confirm(`Paksa selesai & nilai ujian milik ${participant.name} sekarang?`)) return;

    actionLoadingId.value = participant.submission_id;
    feedback.value = { type: '', text: '' };
    try {
        const url = toSameOriginPath(route('academic.cbt.submissions.force-submit', participant.submission_hashid));
        const response = await fetch(url, {
            method: 'POST',
            credentials: 'same-origin',
            headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN': csrfToken(),
                'X-Requested-With': 'XMLHttpRequest',
            },
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
            throw new Error(data?.message || 'Gagal mengakhiri ujian siswa.');
        }
        feedback.value = { type: 'success', text: data?.message || `Ujian ${participant.name} selesai dinilai.` };
        await fetchLatest();
    } catch (err) {
        feedback.value = { type: 'error', text: err?.message || 'Terjadi kesalahan saat force submit.' };
    } finally {
        actionLoadingId.value = null;
    }
};

const resetViolations = async (participant) => {
    if (!participant.submission_hashid) return;
    if (!confirm(`Reset catatan pelanggaran untuk ${participant.name} agar dapat melanjutkan ujian dengan tenang?`)) return;

    actionLoadingId.value = participant.submission_id;
    feedback.value = { type: '', text: '' };
    try {
        const url = toSameOriginPath(route('academic.cbt.submissions.reset-violations', participant.submission_hashid));
        const response = await fetch(url, {
            method: 'POST',
            credentials: 'same-origin',
            headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN': csrfToken(),
                'X-Requested-With': 'XMLHttpRequest',
            },
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
            throw new Error(data?.message || 'Gagal mereset pelanggaran.');
        }
        feedback.value = { type: 'success', text: data?.message || `Pelanggaran ${participant.name} direset.` };
        await fetchLatest();
    } catch (err) {
        feedback.value = { type: 'error', text: err?.message || 'Terjadi kesalahan saat reset pelanggaran.' };
    } finally {
        actionLoadingId.value = null;
    }
};

const filteredParticipants = computed(() => {
    const q = searchQuery.value.trim().toLowerCase();
    return (state.value?.participants || []).filter((p) => {
        if (filterStatus.value === 'issues') {
            const isIssue = p.monitor_state === 'tab_away' || p.monitor_state === 'offline' || p.violations_count > 0;
            if (!isIssue) return false;
        } else if (filterStatus.value !== 'all' && p.monitor_state !== filterStatus.value) {
            return false;
        }

        if (q) {
            const hay = `${p.name} ${p.nisn} ${p.classroom_name}`.toLowerCase();
            if (!hay.includes(q)) return false;
        }

        return true;
    });
});

const statusBadge = (monitorState) => {
    switch (monitorState) {
        case 'active':
            return { label: 'Di Dalam Ujian', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500 animate-pulse' };
        case 'tab_away':
            return { label: 'Pindah Tab / Fokus', cls: 'bg-amber-50 text-amber-800 border-amber-200', dot: 'bg-amber-500 animate-pulse' };
        case 'offline':
            return { label: 'Keluar / Offline', cls: 'bg-rose-50 text-rose-700 border-rose-200', dot: 'bg-rose-500' };
        case 'completed':
            return { label: 'Selesai', cls: 'bg-sky-50 text-sky-700 border-sky-200', dot: 'bg-sky-500' };
        default:
            return { label: 'Belum Masuk', cls: 'bg-slate-100 text-slate-600 border-slate-200', dot: 'bg-slate-400' };
    }
};

const formatRemaining = (seconds) => {
    if (seconds === null || seconds === undefined) return '-';
    if (seconds <= 0) return '00:00';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

const progressBarColor = (p) => {
    if (p.monitor_state === 'completed') return 'bg-sky-500';
    if (p.monitor_state === 'offline') return 'bg-rose-500';
    if (p.monitor_state === 'tab_away') return 'bg-amber-500';
    if (p.progress_percent >= 75) return 'bg-emerald-500';
    return 'bg-indigo-500';
};

onMounted(() => {
    startPolling();
});

onBeforeUnmount(() => {
    stopPolling();
});
</script>

<template>
    <Head :title="`Live Monitor CBT - ${state.exam.title}`" />

    <div class="min-h-screen bg-slate-50 font-sans text-slate-800 flex">
        <Sidebar sectionTitle="Operasional Sekolah" />

        <div class="flex-1 lg:pl-64 flex flex-col min-w-0 pt-14 lg:pt-0">
            <header class="h-auto min-h-16 py-3 border-b border-slate-200 bg-white sticky top-14 lg:top-0 z-20 px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 shadow-sm">
                <div class="flex items-center gap-3 min-w-0">
                    <Link
                        :href="route('academic.cbt.index')"
                        class="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 transition"
                        title="Kembali ke Daftar CBT"
                    >
                        ←
                    </Link>
                    <div class="min-w-0">
                        <div class="flex flex-wrap items-center gap-2">
                            <h1 class="text-base sm:text-lg font-bold text-slate-900 truncate">
                                Monitor Live: {{ state.exam.title }}
                            </h1>
                            <span class="px-2 py-0.5 rounded-md bg-slate-900 text-amber-400 font-mono text-xs font-bold tracking-wider">
                                {{ state.exam.token }}
                            </span>
                        </div>
                        <p class="text-xs text-slate-500 truncate">
                            {{ state.exam.subject_name }} &bull; {{ state.exam.classroom_name }} &bull; {{ state.exam.total_questions }} soal &bull; {{ state.exam.duration_minutes }} menit &bull; Update terakhir {{ state.updated_at }}
                        </p>
                    </div>
                </div>

                <div class="flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        @click="toggleAutoRefresh"
                        :class="[
                            'px-3 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 transition',
                            autoRefresh
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                                : 'bg-white border-slate-200 text-slate-600'
                        ]"
                    >
                        <span :class="['w-2 h-2 rounded-full', autoRefresh ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400']"></span>
                        {{ autoRefresh ? 'Auto-Refresh 12 dtk' : 'Auto-Refresh Dijeda' }}
                    </button>
                    <button
                        type="button"
                        @click="fetchLatest"
                        :disabled="isRefreshing"
                        class="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-xs font-bold transition"
                    >
                        {{ isRefreshing ? 'Memuat...' : 'Refresh Sekarang' }}
                    </button>
                </div>
            </header>

            <main class="flex-1 p-4 sm:p-6 space-y-6 max-w-7xl w-full mx-auto">
                <div
                    v-if="feedback.text"
                    :class="[
                        'rounded-2xl border p-4 text-xs font-bold',
                        feedback.type === 'success'
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                            : 'bg-rose-50 border-rose-200 text-rose-800'
                    ]"
                >
                    {{ feedback.text }}
                </div>

                <!-- KPI Cards -->
                <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Peserta</span>
                        <div class="text-2xl font-black text-slate-900 mt-1">{{ state.summary.total_participants }}</div>
                        <span class="text-[11px] text-slate-500">Rata-rata progres {{ state.summary.average_progress }}%</span>
                    </div>

                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <span class="text-[11px] font-bold uppercase tracking-wider text-emerald-600">Di Dalam Ujian</span>
                        <div class="text-2xl font-black text-emerald-700 mt-1">{{ state.summary.active }}</div>
                        <span class="text-[11px] text-slate-500">Fokus &amp; heartbeat aktif</span>
                    </div>

                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <span class="text-[11px] font-bold uppercase tracking-wider text-amber-600">Pindah Tab / Offline</span>
                        <div class="text-2xl font-black text-rose-600 mt-1">
                            {{ state.summary.tab_away + state.summary.offline }}
                        </div>
                        <span class="text-[11px] text-slate-500">
                            {{ state.summary.tab_away }} tab &bull; {{ state.summary.offline }} offline
                        </span>
                    </div>

                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                        <span class="text-[11px] font-bold uppercase tracking-wider text-slate-500">Belum Masuk</span>
                        <div class="text-2xl font-black text-slate-700 mt-1">{{ state.summary.not_started }}</div>
                        <span class="text-[11px] text-slate-500">Belum mulai sesi</span>
                    </div>

                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm col-span-2 sm:col-span-1">
                        <span class="text-[11px] font-bold uppercase tracking-wider text-sky-600">Sudah Selesai</span>
                        <div class="text-2xl font-black text-sky-700 mt-1">{{ state.summary.completed }}</div>
                        <span class="text-[11px] text-slate-500">{{ state.summary.with_violations }} siswa ber-catatan</span>
                    </div>
                </div>

                <!-- Filter Bar -->
                <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
                    <div class="flex flex-wrap items-center gap-1.5 text-xs">
                        <button
                            v-for="tab in [
                                { key: 'all', label: 'Semua (' + state.summary.total_participants + ')' },
                                { key: 'active', label: 'Aktif (' + state.summary.active + ')' },
                                { key: 'issues', label: 'Bermasalah (' + (state.summary.tab_away + state.summary.offline + state.summary.with_violations) + ')' },
                                { key: 'not_started', label: 'Belum Masuk (' + state.summary.not_started + ')' },
                                { key: 'completed', label: 'Selesai (' + state.summary.completed + ')' },
                            ]"
                            :key="tab.key"
                            type="button"
                            @click="filterStatus = tab.key"
                            :class="[
                                'px-3 py-1.5 rounded-xl font-bold border transition',
                                filterStatus === tab.key
                                    ? 'bg-indigo-600 text-white border-indigo-600'
                                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                            ]"
                        >
                            {{ tab.label }}
                        </button>
                    </div>

                    <input
                        v-model="searchQuery"
                        type="text"
                        placeholder="Cari nama siswa atau NISN..."
                        class="w-full sm:w-64 rounded-xl border-slate-200 bg-slate-50 text-xs py-2 px-3"
                    />
                </div>

                <!-- Participants Table -->
                <div class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                    <div class="overflow-x-auto">
                        <table class="w-full text-left border-collapse">
                            <thead class="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                                <tr>
                                    <th class="py-3 px-4">Siswa &amp; Kelas</th>
                                    <th class="py-3 px-4">Status Kehadiran</th>
                                    <th class="py-3 px-4 min-w-[200px]">Progres Jawaban</th>
                                    <th class="py-3 px-4 text-center">Sisa Waktu</th>
                                    <th class="py-3 px-4 text-center">Pelanggaran</th>
                                    <th class="py-3 px-4 text-center">Nilai</th>
                                    <th class="py-3 px-4 text-right">Aksi Pengawas</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-slate-100 text-xs">
                                <tr v-for="p in filteredParticipants" :key="p.student_profile_id" class="hover:bg-slate-50/70">
                                    <td class="py-3.5 px-4">
                                        <div class="font-bold text-slate-900">{{ p.name }}</div>
                                        <div class="text-[11px] text-slate-400 font-mono">
                                            {{ p.nisn }} &bull; {{ p.classroom_name }}
                                        </div>
                                    </td>
                                    <td class="py-3.5 px-4">
                                        <span :class="['inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border', statusBadge(p.monitor_state).cls]">
                                            <span :class="['w-1.5 h-1.5 rounded-full', statusBadge(p.monitor_state).dot]"></span>
                                            {{ statusBadge(p.monitor_state).label }}
                                        </span>
                                        <div v-if="p.last_seen_at && p.monitor_state !== 'completed'" class="text-[10px] text-slate-400 mt-1">
                                            Sinyal: {{ p.last_seen_at }} ({{ p.seconds_since_seen }} dtk lalu)
                                        </div>
                                        <div v-else-if="p.submitted_at" class="text-[10px] text-slate-400 mt-1">
                                            Submit: {{ p.submitted_at }}
                                        </div>
                                    </td>
                                    <td class="py-3.5 px-4">
                                        <div class="flex items-center justify-between text-[11px] mb-1">
                                            <span class="font-semibold text-slate-700">
                                                {{ p.answered_count }} / {{ p.total_questions }} soal
                                            </span>
                                            <span class="font-black text-slate-900">{{ p.progress_percent }}%</span>
                                        </div>
                                        <div class="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                                            <div
                                                :class="['h-full rounded-full transition-all duration-300', progressBarColor(p)]"
                                                :style="{ width: `${p.progress_percent}%` }"
                                            ></div>
                                        </div>
                                    </td>
                                    <td class="py-3.5 px-4 text-center font-mono font-bold text-slate-700">
                                        {{ formatRemaining(p.remaining_seconds) }}
                                    </td>
                                    <td class="py-3.5 px-4 text-center">
                                        <span
                                            v-if="p.violations_count > 0"
                                            class="inline-flex px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-700"
                                            :title="p.last_violation_reason || ''"
                                        >
                                            {{ p.violations_count }} / 3
                                        </span>
                                        <span v-else class="text-emerald-600 font-semibold">Aman</span>
                                        <div v-if="p.last_violation_reason" class="text-[10px] text-rose-600 mt-0.5 max-w-[160px] mx-auto truncate" :title="p.last_violation_reason">
                                            {{ p.last_violation_reason }}
                                        </div>
                                    </td>
                                    <td class="py-3.5 px-4 text-center">
                                        <span v-if="p.monitor_state === 'completed'" class="font-mono font-black text-sm text-slate-900">
                                            {{ p.total_score }}
                                        </span>
                                        <span v-else class="text-slate-300">-</span>
                                    </td>
                                    <td class="py-3.5 px-4 text-right">
                                        <div class="inline-flex flex-wrap items-center justify-end gap-1.5">
                                            <template v-if="p.submission_id && p.monitor_state !== 'completed'">
                                                <button
                                                    v-if="p.violations_count > 0"
                                                    type="button"
                                                    @click="resetViolations(p)"
                                                    :disabled="actionLoadingId === p.submission_id"
                                                    class="px-2.5 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-bold disabled:opacity-50"
                                                >
                                                    Reset Pelanggaran
                                                </button>
                                                <button
                                                    type="button"
                                                    @click="forceSubmit(p)"
                                                    :disabled="actionLoadingId === p.submission_id"
                                                    class="px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold disabled:opacity-50"
                                                >
                                                    Paksa Selesai
                                                </button>
                                            </template>
                                            <Link
                                                v-else-if="p.submission_hashid && p.monitor_state === 'completed'"
                                                :href="route('academic.cbt.submissions.show', p.submission_hashid)"
                                                class="px-2.5 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 font-bold"
                                            >
                                                Koreksi / Review
                                            </Link>
                                            <span v-else class="text-[11px] text-slate-400">Menunggu masuk</span>
                                        </div>
                                    </td>
                                </tr>
                                <tr v-if="filteredParticipants.length === 0">
                                    <td colspan="7" class="py-10 text-center text-slate-400">
                                        Tidak ada peserta ujian yang cocok dengan filter saat ini.
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>
        </div>
    </div>
</template>
