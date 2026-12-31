import { computed, mergeProps, unref, useSSRContext, watch } from "vue";
import { ssrIncludeBooleanAttr, ssrInterpolate, ssrLooseContain, ssrLooseEqual, ssrRenderAttr, ssrRenderAttrs, ssrRenderList } from "vue/server-renderer";
import { useForm } from "@inertiajs/vue3";
// resources/js/Components/TransferProofModal.vue
var _sfc_main = {
	__name: "TransferProofModal",
	__ssrInlineRender: true,
	props: {
		show: {
			type: Boolean,
			default: false
		},
		studentProfileId: {
			type: Number,
			default: null
		},
		bills: {
			type: Array,
			default: () => []
		},
		preselectedBillId: {
			type: Number,
			default: null
		}
	},
	emits: ["close"],
	setup(__props, { emit: __emit }) {
		const props = __props;
		const unpaidBills = computed(() => (props.bills || []).filter((bill) => bill.status !== "paid" && Number(bill.remaining ?? bill.amount ?? 0) > 0));
		const form = useForm({
			student_profile_id: props.studentProfileId || "",
			bill_id: "",
			amount: "",
			reference_number: "",
			proof_file: null,
			notes: ""
		});
		const syncSelectedBill = (targetBillId) => {
			const candidate = unpaidBills.value.find((b) => Number(b.id) === Number(targetBillId)) || unpaidBills.value[0];
			if (candidate) {
				form.bill_id = candidate.id;
				form.amount = String(Math.round(Number(candidate.remaining ?? candidate.amount ?? 0)));
			} else {
				form.bill_id = "";
				form.amount = "";
			}
		};
		watch(() => [
			props.show,
			props.studentProfileId,
			props.preselectedBillId
		], ([isOpen]) => {
			if (!isOpen) return;
			form.clearErrors();
			form.student_profile_id = props.studentProfileId || "";
			syncSelectedBill(props.preselectedBillId);
		});
		watch(() => form.bill_id, (newBillId) => {
			const selected = unpaidBills.value.find((b) => Number(b.id) === Number(newBillId));
			if (selected) form.amount = String(Math.round(Number(selected.remaining ?? selected.amount ?? 0)));
		});
		const formatRupiah = (val) => Number(val ?? 0).toLocaleString("id-ID");
		return (_ctx, _push, _parent, _attrs) => {
			if (__props.show) {
				_push(`<div${ssrRenderAttrs(mergeProps({ class: "fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/75 backdrop-blur-xs p-0 sm:p-4" }, _attrs))}><div class="w-full max-w-md rounded-t-3xl sm:rounded-3xl border border-slate-700/80 bg-slate-900 p-5 text-slate-100 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"><div class="flex items-center justify-between border-b border-slate-800 pb-3"><div><h3 class="text-sm font-bold text-white">Upload Bukti Transfer SPP</h3><p class="text-[11px] text-slate-400">Bukti akan diverifikasi oleh Bendahara Sekolah</p></div><button type="button" class="rounded-xl bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-700"> Tutup </button></div>`);
				if (unpaidBills.value.length === 0) _push(`<div class="rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-xs text-slate-400"> Tidak ada tagihan aktif yang perlu dibayar saat ini. </div>`);
				else {
					_push(`<form class="space-y-3.5"><div><label class="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1"> Pilih Tagihan </label><select required class="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-xs font-semibold text-white focus:border-indigo-500 focus:ring-indigo-500"><!--[-->`);
					ssrRenderList(unpaidBills.value, (bill) => {
						_push(`<option${ssrRenderAttr("value", bill.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(form).bill_id) ? ssrLooseContain(unref(form).bill_id, bill.id) : ssrLooseEqual(unref(form).bill_id, bill.id)) ? " selected" : ""}>${ssrInterpolate(bill.title)} (Sisa Rp ${ssrInterpolate(formatRupiah(bill.remaining ?? bill.amount))}) </option>`);
					});
					_push(`<!--]--></select>`);
					if (unref(form).errors.bill_id) _push(`<p class="mt-1 text-[11px] text-rose-400">${ssrInterpolate(unref(form).errors.bill_id)}</p>`);
					else _push(`<!---->`);
					_push(`</div><div><label class="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1"> Nominal Transfer (Rp) </label><input${ssrRenderAttr("value", unref(form).amount)} type="number" min="1000" step="500" required class="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-xs font-semibold text-white focus:border-indigo-500 focus:ring-indigo-500">`);
					if (unref(form).errors.amount) _push(`<p class="mt-1 text-[11px] text-rose-400">${ssrInterpolate(unref(form).errors.amount)}</p>`);
					else _push(`<!---->`);
					_push(`</div><div><label class="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1"> No. Referensi / Bank &amp; Nama Pengirim </label><input${ssrRenderAttr("value", unref(form).reference_number)} type="text" required maxlength="100" placeholder="Contoh: TRF-BRI-20261211 / A.n Budi" class="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:ring-indigo-500">`);
					if (unref(form).errors.reference_number) _push(`<p class="mt-1 text-[11px] text-rose-400">${ssrInterpolate(unref(form).errors.reference_number)}</p>`);
					else _push(`<!---->`);
					_push(`</div><div><label class="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1"> File Struk / Screenshot Transfer (JPG, PNG, PDF maks 3MB) </label><input type="file" accept=".jpg,.jpeg,.png,.pdf" required class="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-xs text-slate-300 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-600 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-white hover:file:bg-indigo-500">`);
					if (unref(form).errors.proof_file) _push(`<p class="mt-1 text-[11px] text-rose-400">${ssrInterpolate(unref(form).errors.proof_file)}</p>`);
					else _push(`<!---->`);
					_push(`</div><div><label class="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1"> Catatan Tambahan (Opsional) </label><input${ssrRenderAttr("value", unref(form).notes)} type="text" maxlength="255" placeholder="Misal: Pembayaran SPP bulan ini" class="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:ring-indigo-500"></div><div class="pt-2 flex items-center justify-end gap-2"><button type="button" class="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-700"> Batal </button><button type="submit"${ssrIncludeBooleanAttr(unref(form).processing) ? " disabled" : ""} class="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-lg transition hover:bg-indigo-500 disabled:opacity-50">${ssrInterpolate(unref(form).processing ? "Mengunggah..." : "Kirim Bukti Transfer")}</button></div></form>`);
				}
				_push(`</div></div>`);
			} else _push(`<!---->`);
		};
	}
};
var _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Components/TransferProofModal.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as t };
