<script setup>
import { useForm, usePage } from '@inertiajs/vue3';
import { computed, ref, watch } from 'vue';

const props = defineProps({
    show: {
        type: Boolean,
        default: false,
    },
    title: {
        type: String,
        required: true,
    },
    description: {
        type: String,
        default: 'Unggah berkas CSV atau Excel (.xlsx) sesuai kolom pada template.',
    },
    templateUrl: {
        type: String,
        required: true,
    },
    importUrl: {
        type: String,
        required: true,
    },
    sampleColumns: {
        type: Array,
        default: () => [],
    },
});

const emit = defineEmits(['close', 'submitted']);
const page = usePage();
const fileInputRef = ref(null);
const submittedHere = ref(false);

const form = useForm({
    file: null,
});

const summary = computed(() => (submittedHere.value ? page.props.flash?.import_summary : null));

watch(
    () => props.show,
    (open) => {
        if (!open) {
            return;
        }
        form.reset();
        form.clearErrors();
        submittedHere.value = false;
        if (fileInputRef.value) {
            fileInputRef.value.value = '';
        }
    },
);

const onFileChange = (event) => {
    form.file = event.target?.files?.[0] || null;
};

const submit = () => {
    submittedHere.value = true;
    form.post(props.importUrl, {
        forceFormData: true,
        preserveScroll: true,
        onSuccess: () => {
            form.reset();
            if (fileInputRef.value) {
                fileInputRef.value.value = '';
            }
            emit('submitted');
        },
    });
};
</script>

<template>
    <div
        v-if="show"
        class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
        @click.self="emit('close')"
    >
        <div class="w-full max-w-lg rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden text-slate-800">
            <div class="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
                <div>
                    <h3 class="text-base font-bold text-slate-900">{{ title }}</h3>
                    <p class="text-xs text-slate-500 mt-0.5">{{ description }}</p>
                </div>
                <button
                    type="button"
                    @click="emit('close')"
                    class="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/70 transition"
                >
                    ✕
                </button>
            </div>

            <form @submit.prevent="submit" class="p-6 space-y-4">
                <div class="p-3.5 rounded-xl bg-blue-50 border border-blue-200 flex flex-wrap items-center justify-between gap-3">
                    <div class="text-xs text-blue-900">
                        <div class="font-bold">1. Unduh Template Resmi</div>
                        <div class="text-[11px] text-blue-700 mt-0.5">Format didukung: CSV (UTF-8 / pemisah koma atau titik-koma) dan Excel (.xlsx).</div>
                    </div>
                    <a
                        :href="templateUrl"
                        class="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition shrink-0"
                    >
                        Unduh Template
                    </a>
                </div>

                <div v-if="sampleColumns.length" class="text-[11px] text-slate-600 bg-slate-50 border border-slate-200 rounded-xl p-3">
                    <span class="font-bold text-slate-700 block mb-1">Kolom yang dibaca:</span>
                    <div class="flex flex-wrap gap-1.5">
                        <code
                            v-for="col in sampleColumns"
                            :key="col"
                            class="px-1.5 py-0.5 rounded bg-white border border-slate-200 text-slate-700 font-mono text-[10px]"
                        >
                            {{ col }}
                        </code>
                    </div>
                </div>

                <div>
                    <label class="block text-xs font-bold text-slate-700 mb-1.5">2. Pilih Berkas CSV / XLSX</label>
                    <input
                        ref="fileInputRef"
                        type="file"
                        accept=".csv,.txt,.xlsx"
                        required
                        @change="onFileChange"
                        class="block w-full text-xs text-slate-700 file:mr-3 file:py-2 file:px-3.5 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200 border border-slate-300 rounded-xl p-1.5"
                    />
                    <p v-if="form.errors.file" class="text-xs text-rose-600 mt-1">{{ form.errors.file }}</p>
                </div>

                <div v-if="summary" class="p-3.5 rounded-xl border text-xs space-y-2" :class="summary.skipped > 0 ? 'bg-amber-50 border-amber-200 text-amber-900' : 'bg-emerald-50 border-emerald-200 text-emerald-900'">
                    <div class="font-bold">
                        Hasil Import: {{ summary.imported }} berhasil diimpor, {{ summary.skipped }} dilewati.
                    </div>
                    <ul v-if="summary.errors?.length" class="list-disc pl-4 space-y-0.5 text-[11px] max-h-32 overflow-y-auto">
                        <li v-for="(err, idx) in summary.errors" :key="idx">{{ err }}</li>
                    </ul>
                </div>

                <div class="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
                    <button
                        type="button"
                        @click="emit('close')"
                        class="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs font-semibold transition"
                    >
                        Tutup
                    </button>
                    <button
                        type="submit"
                        :disabled="form.processing || !form.file"
                        class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold shadow-sm transition"
                    >
                        {{ form.processing ? 'Mengimpor...' : 'Mulai Import Data' }}
                    </button>
                </div>
            </form>
        </div>
    </div>
</template>
