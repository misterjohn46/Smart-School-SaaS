import { computed, createTextVNode, unref, useSSRContext, withCtx } from "vue";
import { ssrInterpolate, ssrRenderAttr, ssrRenderComponent, ssrRenderList, ssrRenderStyle } from "vue/server-renderer";
import { Head, Link } from "@inertiajs/vue3";
import { t as _sfc_main$1 } from "./Sidebar-sUaArL0x.js";
// resources/js/Pages/Attendance/KtsBatchPrint.vue
var _sfc_main = {
	__name: "KtsBatchPrint",
	__ssrInlineRender: true,
	props: {
		students: Array,
		template: Object,
		classrooms: Array
	},
	setup(__props) {
		const pdfUrl = computed(() => {
			const classroomId = new URLSearchParams(window.location.search).get("classroom_id");
			return route("kts.batch.pdf", classroomId ? { classroom_id: classroomId } : {});
		});
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push(ssrRenderComponent(unref(Head), { title: "Cetak Massal KTS Digital (Format Kertas A4)" }, null, _parent));
			_push(`<div class="min-h-screen bg-slate-50 font-sans text-slate-800 flex print:block print:bg-white"><div class="print:hidden">`);
			_push(ssrRenderComponent(_sfc_main$1, { sectionTitle: "Operasional Sekolah" }, null, _parent));
			_push(`</div><div class="flex-1 lg:pl-64 print:pl-0 flex flex-col min-w-0"><header class="h-auto min-h-16 py-3 border-b border-slate-200 bg-white sticky top-0 z-30 px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 shadow-sm print:hidden"><div class="flex items-center gap-3 min-w-0"><div class="p-2 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100 shrink-0"><svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2"></path></svg></div><div class="min-w-0"><h1 class="font-bold text-base sm:text-lg text-slate-900 leading-tight truncate"> Cetak Massal Kartu Siswa (KTS) </h1><p class="text-xs text-slate-500 truncate"> Format tata letak lembar A4 (8 kartu per halaman siap potong) </p></div></div><div class="flex flex-wrap items-center gap-2 shrink-0">`);
			_push(ssrRenderComponent(unref(Link), {
				href: _ctx.route("dashboard"),
				class: "px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 border border-slate-300 transition"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(` Kembali `);
					else return [createTextVNode(" Kembali ")];
				}),
				_: 1
			}, _parent));
			_push(`<button type="button" class="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 border border-slate-300 transition" title="Cetak lewat dialog browser (ukuran mengikuti skala printer)"> Cetak Browser </button><a${ssrRenderAttr("href", pdfUrl.value)} target="_blank" rel="noopener" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 font-bold text-xs text-white shadow-sm transition flex items-center gap-1.5"><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"></path></svg> Unduh PDF A4 (ISO CR-80) </a></div></header><main class="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto print:p-0 print:max-w-none"><div class="max-w-4xl mx-auto bg-white text-slate-900 p-6 rounded-2xl border border-slate-200 shadow-sm print:p-0 print:border-0 print:shadow-none print:max-w-none"><div class="grid grid-cols-1 md:grid-cols-2 gap-4 print:grid-cols-2 print:gap-2 justify-items-center"><!--[-->`);
			ssrRenderList(__props.students, (student, idx) => {
				_push(`<div class="w-[340px] h-[214px] rounded-xl overflow-hidden p-3.5 flex flex-col justify-between text-white border border-indigo-400/40 print:w-[85.6mm] print:h-[54mm] print:rounded-lg print:border-gray-400 print:text-white" style="${ssrRenderStyle({ "background": "linear-gradient(135deg, #4f46e5 0%, #1e1b4b 60%, #0f172a 100%)" })}"><div class="flex items-center justify-between border-b border-white/20 pb-1.5"><div class="flex items-center gap-1.5"><div class="w-6 h-6 rounded bg-white/20 flex items-center justify-center font-black text-amber-300 text-[10px]"> SMK </div><div><h4 class="text-[9px] font-black tracking-wider text-white uppercase leading-none">SMK INFORMATIKA TERPADU</h4><span class="text-[7px] text-indigo-200">KARTU TANDA SISWA</span></div></div><span class="text-[7px] font-mono text-amber-300 font-bold bg-amber-500/20 px-1 py-0.5 rounded"> 13.56 MHz </span></div><div class="flex items-center gap-2.5 my-auto"><div class="w-14 h-16 rounded bg-slate-800 border border-amber-400/60 flex items-center justify-center font-bold text-white text-sm shrink-0">${ssrInterpolate(student.name.charAt(0))}</div><div class="overflow-hidden space-y-0.5 text-left"><h5 class="text-[11px] font-black text-white truncate leading-tight">${ssrInterpolate(student.name)}</h5><p class="text-[8px] text-amber-300 font-mono font-bold">NISN: ${ssrInterpolate(student.nisn)}</p><p class="text-[8px] text-slate-200 truncate">${ssrInterpolate(student.classroom)} • ${ssrInterpolate(student.department)}</p></div></div><div class="flex items-end justify-between border-t border-white/20 pt-1 text-[7.5px]"><span class="font-mono text-emerald-300 font-bold">${ssrInterpolate(student.rfid_uid)}</span><span class="font-mono font-bold text-white uppercase">STATUS: SISWA AKTIF</span></div></div>`);
			});
			_push(`<!--]--></div></div></main></div></div><!--]-->`);
		};
	}
};
var _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Attendance/KtsBatchPrint.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
