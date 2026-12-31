import { computed, mergeProps, ref, unref, useSSRContext, watch } from "vue";
import { ssrIncludeBooleanAttr, ssrInterpolate, ssrRenderAttr, ssrRenderAttrs, ssrRenderClass, ssrRenderList } from "vue/server-renderer";
import { useForm, usePage } from "@inertiajs/vue3";
// resources/js/Components/ImportSpreadsheetModal.vue
var _sfc_main = {
	__name: "ImportSpreadsheetModal",
	__ssrInlineRender: true,
	props: {
		show: {
			type: Boolean,
			default: false
		},
		title: {
			type: String,
			required: true
		},
		description: {
			type: String,
			default: "Unggah berkas CSV atau Excel (.xlsx) sesuai kolom pada template."
		},
		templateUrl: {
			type: String,
			required: true
		},
		importUrl: {
			type: String,
			required: true
		},
		sampleColumns: {
			type: Array,
			default: () => []
		}
	},
	emits: ["close", "submitted"],
	setup(__props, { emit: __emit }) {
		const props = __props;
		const page = usePage();
		const fileInputRef = ref(null);
		const submittedHere = ref(false);
		const form = useForm({ file: null });
		const summary = computed(() => submittedHere.value ? page.props.flash?.import_summary : null);
		watch(() => props.show, (open) => {
			if (!open) return;
			form.reset();
			form.clearErrors();
			submittedHere.value = false;
			if (fileInputRef.value) fileInputRef.value.value = "";
		});
		return (_ctx, _push, _parent, _attrs) => {
			if (__props.show) {
				_push(`<div${ssrRenderAttrs(mergeProps({ class: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm" }, _attrs))}><div class="w-full max-w-lg rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden text-slate-800"><div class="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50"><div><h3 class="text-base font-bold text-slate-900">${ssrInterpolate(__props.title)}</h3><p class="text-xs text-slate-500 mt-0.5">${ssrInterpolate(__props.description)}</p></div><button type="button" class="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/70 transition"> ✕ </button></div><form class="p-6 space-y-4"><div class="p-3.5 rounded-xl bg-blue-50 border border-blue-200 flex flex-wrap items-center justify-between gap-3"><div class="text-xs text-blue-900"><div class="font-bold">1. Unduh Template Resmi</div><div class="text-[11px] text-blue-700 mt-0.5">Format didukung: CSV (UTF-8 / pemisah koma atau titik-koma) dan Excel (.xlsx).</div></div><a${ssrRenderAttr("href", __props.templateUrl)} class="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition shrink-0"> Unduh Template </a></div>`);
				if (__props.sampleColumns.length) {
					_push(`<div class="text-[11px] text-slate-600 bg-slate-50 border border-slate-200 rounded-xl p-3"><span class="font-bold text-slate-700 block mb-1">Kolom yang dibaca:</span><div class="flex flex-wrap gap-1.5"><!--[-->`);
					ssrRenderList(__props.sampleColumns, (col) => {
						_push(`<code class="px-1.5 py-0.5 rounded bg-white border border-slate-200 text-slate-700 font-mono text-[10px]">${ssrInterpolate(col)}</code>`);
					});
					_push(`<!--]--></div></div>`);
				} else _push(`<!---->`);
				_push(`<div><label class="block text-xs font-bold text-slate-700 mb-1.5">2. Pilih Berkas CSV / XLSX</label><input type="file" accept=".csv,.txt,.xlsx" required class="block w-full text-xs text-slate-700 file:mr-3 file:py-2 file:px-3.5 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200 border border-slate-300 rounded-xl p-1.5">`);
				if (unref(form).errors.file) _push(`<p class="text-xs text-rose-600 mt-1">${ssrInterpolate(unref(form).errors.file)}</p>`);
				else _push(`<!---->`);
				_push(`</div>`);
				if (summary.value) {
					_push(`<div class="${ssrRenderClass([summary.value.skipped > 0 ? "bg-amber-50 border-amber-200 text-amber-900" : "bg-emerald-50 border-emerald-200 text-emerald-900", "p-3.5 rounded-xl border text-xs space-y-2"])}"><div class="font-bold"> Hasil Import: ${ssrInterpolate(summary.value.imported)} berhasil diimpor, ${ssrInterpolate(summary.value.skipped)} dilewati. </div>`);
					if (summary.value.errors?.length) {
						_push(`<ul class="list-disc pl-4 space-y-0.5 text-[11px] max-h-32 overflow-y-auto"><!--[-->`);
						ssrRenderList(summary.value.errors, (err, idx) => {
							_push(`<li>${ssrInterpolate(err)}</li>`);
						});
						_push(`<!--]--></ul>`);
					} else _push(`<!---->`);
					_push(`</div>`);
				} else _push(`<!---->`);
				_push(`<div class="pt-3 border-t border-slate-200 flex items-center justify-end gap-2"><button type="button" class="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs font-semibold transition"> Tutup </button><button type="submit"${ssrIncludeBooleanAttr(unref(form).processing || !unref(form).file) ? " disabled" : ""} class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold shadow-sm transition">${ssrInterpolate(unref(form).processing ? "Mengimpor..." : "Mulai Import Data")}</button></div></form></div></div>`);
			} else _push(`<!---->`);
		};
	}
};
var _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Components/ImportSpreadsheetModal.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as t };
