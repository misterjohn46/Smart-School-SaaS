<script setup>
import { Head, router, useForm, usePage } from '@inertiajs/vue3';
import { computed, ref, watch } from 'vue';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout.vue';

const props = defineProps({
    month: String,
    teachers: Array,
    review: Object,
    fingerprint: String,
    locked: Boolean,
    paidAt: String,
});

const page = usePage();
const month = ref(props.month);
const teacherId = ref('');
const rateForm = useForm({ rate: 0 });
const periodForm = useForm({ month: props.month, fingerprint: props.fingerprint });
const rupiah = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 });
const totals = computed(() => {
    const teachers = new Map();
    for (const row of props.review.rows) {
        const total = teachers.get(row.teacher_id) ?? { name: row.teacher, jp: 0, amount: 0, rows: [] };
        total.jp += row.jp;
        total.amount += row.amount;
        total.rows.push(row);
        teachers.set(row.teacher_id, total);
    }
    return [...teachers.values()];
});

watch(() => props.month, (value) => { month.value = value; });
watch(teacherId, (id) => {
    rateForm.clearErrors();
    rateForm.rate = props.teachers.find((teacher) => teacher.id === id)?.teaching_rate_per_jp ?? 0;
});

function periodAction(action, confirmation) {
    if (!window.confirm(confirmation)) return;
    periodForm.month = props.month;
    periodForm.fingerprint = props.fingerprint;
    periodForm.post(route('finance.teaching-payroll.' + action), { preserveScroll: true });
}
</script>

<template>
    <Head title="Honor Mengajar" />
    <AuthenticatedLayout>
        <main class="mx-auto max-w-5xl space-y-6 p-5 sm:p-8">
            <header class="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 class="text-2xl font-bold text-slate-900">Honor Mengajar</h1>
                    <p class="mt-1 text-sm text-slate-600">Rekap bulanan berdasarkan JP jurnal terverifikasi.</p>
                </div>
                <form class="flex items-end gap-2" @submit.prevent="router.get(route('finance.teaching-payroll.index'), { month })">
                    <label class="text-sm font-medium">
                        Periode
                        <input v-model="month" type="month" required class="mt-1 block rounded-lg border-slate-300" />
                    </label>
                    <button class="rounded-lg bg-slate-800 px-4 py-2 text-white">Tampilkan</button>
                </form>
            </header>
            <p v-if="page.props.errors?.month" role="alert" class="text-sm text-red-700">{{ page.props.errors.month }}</p>

            <section class="rounded-xl border bg-white p-5">
                <h2 class="font-semibold">Tarif guru</h2>
                <p class="mt-1 text-sm text-slate-600">Tarif berlaku untuk rekap yang masih draf. Isi 0 untuk menonaktifkan honor per JP.</p>
                <form class="mt-4 flex flex-wrap items-end gap-3" @submit.prevent="rateForm.put(route('finance.teaching-payroll.rate', teacherId), { preserveScroll: true })">
                    <label class="text-sm font-medium">
                        Guru
                        <select v-model="teacherId" required class="mt-1 block rounded-lg border-slate-300">
                            <option value="" disabled>Pilih guru</option>
                            <option v-for="teacher in teachers" :key="teacher.id" :value="teacher.id">{{ teacher.full_name }}</option>
                        </select>
                    </label>
                    <label class="text-sm font-medium">
                        Rupiah per JP
                        <input v-model="rateForm.rate" type="number" min="0" max="100000000" required class="mt-1 block rounded-lg border-slate-300" />
                    </label>
                    <button :disabled="rateForm.processing || !teacherId" class="rounded-lg bg-indigo-700 px-4 py-2 text-white disabled:opacity-50">Simpan tarif</button>
                </form>
                <p v-if="rateForm.errors.rate" role="alert" class="mt-2 text-sm text-red-700">{{ rateForm.errors.rate }}</p>
                <p v-else-if="rateForm.recentlySuccessful" role="status" class="mt-2 text-sm text-emerald-700">Tarif tersimpan.</p>
            </section>

            <section class="space-y-4 rounded-xl border bg-white p-5">
                <div class="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 class="font-semibold">Rekap {{ props.month }}</h2>
                        <p class="text-sm text-slate-600">{{ paidAt ? `Dibayar · ${paidAt}` : locked ? 'Dikunci' : 'Draf' }}</p>
                    </div>
                    <strong class="text-xl">{{ rupiah.format(review.total) }}</strong>
                </div>
                <div v-if="review.issues.length" class="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
                    <p class="font-medium">Periksa jurnal sebelum mengunci periode</p>
                    <ul class="mt-2 list-disc space-y-1 pl-5">
                        <li v-for="(issue, index) in review.issues" :key="index">{{ issue }}</li>
                    </ul>
                </div>
                <p v-if="!totals.length" class="text-sm text-slate-600">Belum ada JP terverifikasi untuk guru dengan tarif aktif.</p>
                <details v-for="(teacher, index) in totals" :key="index" class="rounded-lg border p-3">
                    <summary class="cursor-pointer font-medium">{{ teacher.name }} · {{ teacher.jp }} JP · {{ rupiah.format(teacher.amount) }}</summary>
                    <ul class="mt-2 divide-y text-sm">
                        <li v-for="row in teacher.rows" :key="row.journal_id" class="flex flex-wrap justify-between gap-1 py-2">
                            <span>{{ [row.date, row.classroom, row.subject, row.topic].filter(Boolean).join(' · ') }}</span>
                            <span>{{ row.jp }} JP × {{ rupiah.format(row.rate) }} = {{ rupiah.format(row.amount) }}</span>
                        </li>
                    </ul>
                </details>
                <p v-if="periodForm.errors.period" role="alert" class="text-sm text-red-700">{{ periodForm.errors.period }}</p>
                <button v-if="!locked" :disabled="periodForm.processing || !review.total || !!review.issues.length"
                    class="rounded-lg bg-indigo-700 px-4 py-2 text-white disabled:opacity-50"
                    @click="periodAction('lock', 'Kunci nominal honor periode ini?')">Kunci rekap</button>
                <button v-else-if="!paidAt" :disabled="periodForm.processing"
                    class="rounded-lg bg-emerald-700 px-4 py-2 text-white disabled:opacity-50"
                    @click="periodAction('paid', 'Konfirmasi bahwa seluruh honor periode ini sudah dibayarkan?')">Tandai dibayar</button>
            </section>
        </main>
    </AuthenticatedLayout>
</template>
