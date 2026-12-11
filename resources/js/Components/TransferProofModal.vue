<script setup>
import { useForm } from '@inertiajs/vue3';
import { computed, watch } from 'vue';

const props = defineProps({
    show: {
        type: Boolean,
        default: false,
    },
    studentProfileId: {
        type: Number,
        default: null,
    },
    bills: {
        type: Array,
        default: () => [],
    },
    preselectedBillId: {
        type: Number,
        default: null,
    },
});

const emit = defineEmits(['close']);

const unpaidBills = computed(() =>
    (props.bills || []).filter((bill) => bill.status !== 'paid' && Number(bill.remaining ?? bill.amount ?? 0) > 0),
);

const form = useForm({
    student_profile_id: props.studentProfileId || '',
    bill_id: '',
    amount: '',
    reference_number: '',
    proof_file: null,
    notes: '',
});

const syncSelectedBill = (targetBillId) => {
    const candidate = unpaidBills.value.find((b) => Number(b.id) === Number(targetBillId)) || unpaidBills.value[0];
    if (candidate) {
        form.bill_id = candidate.id;
        form.amount = String(Math.round(Number(candidate.remaining ?? candidate.amount ?? 0)));
    } else {
        form.bill_id = '';
        form.amount = '';
    }
};

watch(
    () => [props.show, props.studentProfileId, props.preselectedBillId],
    ([isOpen]) => {
        if (!isOpen) {
            return;
        }
        form.clearErrors();
        form.student_profile_id = props.studentProfileId || '';
        syncSelectedBill(props.preselectedBillId);
    },
);

watch(
    () => form.bill_id,
    (newBillId) => {
        const selected = unpaidBills.value.find((b) => Number(b.id) === Number(newBillId));
        if (selected) {
            form.amount = String(Math.round(Number(selected.remaining ?? selected.amount ?? 0)));
        }
    },
);

const handleFileChange = (event) => {
    const file = event.target?.files?.[0] || null;
    form.proof_file = file;
};

const submit = () => {
    form.post(route('finance.upload-proof'), {
        forceFormData: true,
        preserveScroll: true,
        onSuccess: () => {
            form.reset('reference_number', 'proof_file', 'notes');
            emit('close');
        },
    });
};

const formatRupiah = (val) => Number(val ?? 0).toLocaleString('id-ID');
</script>

<template>
    <div
        v-if="show"
        class="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/75 backdrop-blur-xs p-0 sm:p-4"
        @click.self="emit('close')"
    >
        <div class="w-full max-w-md rounded-t-3xl sm:rounded-3xl border border-slate-700/80 bg-slate-900 p-5 text-slate-100 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div class="flex items-center justify-between border-b border-slate-800 pb-3">
                <div>
                    <h3 class="text-sm font-bold text-white">Upload Bukti Transfer SPP</h3>
                    <p class="text-[11px] text-slate-400">Bukti akan diverifikasi oleh Bendahara Sekolah</p>
                </div>
                <button
                    type="button"
                    class="rounded-xl bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-700"
                    @click="emit('close')"
                >
                    Tutup
                </button>
            </div>

            <div v-if="unpaidBills.length === 0" class="rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-xs text-slate-400">
                Tidak ada tagihan aktif yang perlu dibayar saat ini.
            </div>

            <form v-else class="space-y-3.5" @submit.prevent="submit">
                <div>
                    <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                        Pilih Tagihan
                    </label>
                    <select
                        v-model="form.bill_id"
                        required
                        class="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-xs font-semibold text-white focus:border-indigo-500 focus:ring-indigo-500"
                    >
                        <option v-for="bill in unpaidBills" :key="bill.id" :value="bill.id">
                            {{ bill.title }} (Sisa Rp {{ formatRupiah(bill.remaining ?? bill.amount) }})
                        </option>
                    </select>
                    <p v-if="form.errors.bill_id" class="mt-1 text-[11px] text-rose-400">{{ form.errors.bill_id }}</p>
                </div>

                <div>
                    <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                        Nominal Transfer (Rp)
                    </label>
                    <input
                        v-model="form.amount"
                        type="number"
                        min="1000"
                        step="500"
                        required
                        class="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-xs font-semibold text-white focus:border-indigo-500 focus:ring-indigo-500"
                    />
                    <p v-if="form.errors.amount" class="mt-1 text-[11px] text-rose-400">{{ form.errors.amount }}</p>
                </div>

                <div>
                    <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                        No. Referensi / Bank &amp; Nama Pengirim
                    </label>
                    <input
                        v-model="form.reference_number"
                        type="text"
                        required
                        maxlength="100"
                        placeholder="Contoh: TRF-BRI-20261211 / A.n Budi"
                        class="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:ring-indigo-500"
                    />
                    <p v-if="form.errors.reference_number" class="mt-1 text-[11px] text-rose-400">{{ form.errors.reference_number }}</p>
                </div>

                <div>
                    <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                        File Struk / Screenshot Transfer (JPG, PNG, PDF maks 3MB)
                    </label>
                    <input
                        type="file"
                        accept=".jpg,.jpeg,.png,.pdf"
                        required
                        class="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-xs text-slate-300 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-600 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-white hover:file:bg-indigo-500"
                        @change="handleFileChange"
                    />
                    <p v-if="form.errors.proof_file" class="mt-1 text-[11px] text-rose-400">{{ form.errors.proof_file }}</p>
                </div>

                <div>
                    <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                        Catatan Tambahan (Opsional)
                    </label>
                    <input
                        v-model="form.notes"
                        type="text"
                        maxlength="255"
                        placeholder="Misal: Pembayaran SPP bulan ini"
                        class="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:ring-indigo-500"
                    />
                </div>

                <div class="pt-2 flex items-center justify-end gap-2">
                    <button
                        type="button"
                        class="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-700"
                        @click="emit('close')"
                    >
                        Batal
                    </button>
                    <button
                        type="submit"
                        :disabled="form.processing"
                        class="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-lg transition hover:bg-indigo-500 disabled:opacity-50"
                    >
                        {{ form.processing ? 'Mengunggah...' : 'Kirim Bukti Transfer' }}
                    </button>
                </div>
            </form>
        </div>
    </div>
</template>
