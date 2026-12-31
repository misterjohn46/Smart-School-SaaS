import { createBlock, createVNode, openBlock, ref, toDisplayString, unref, useSSRContext, withCtx } from "vue";
import { ssrIncludeBooleanAttr, ssrInterpolate, ssrRenderAttr, ssrRenderComponent, ssrRenderList } from "vue/server-renderer";
import { Head, Link, useForm } from "@inertiajs/vue3";
// resources/js/Pages/Portal/Cbt/Index.vue
var _sfc_main = {
	__name: "Index",
	__ssrInlineRender: true,
	props: {
		exams: Array,
		student: Object
	},
	setup(__props) {
		const isTokenModalOpen = ref(false);
		const selectedExam = ref(null);
		ref(null);
		ref(false);
		const tokenForm = useForm({
			token: "",
			signature: ""
		});
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push(ssrRenderComponent(unref(Head), { title: "CBT Ujian Mandiri Siswa" }, null, _parent));
			_push(`<div class="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans"><header class="sticky top-0 z-30 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 px-4 py-3 flex items-center justify-between"><div class="flex items-center gap-3">`);
			_push(ssrRenderComponent(unref(Link), {
				href: _ctx.route("portal.student"),
				class: "p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition",
				title: "Kembali ke Dashboard"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"${_scopeId}></path></svg>`);
					else return [(openBlock(), createBlock("svg", {
						class: "w-5 h-5",
						fill: "none",
						stroke: "currentColor",
						viewBox: "0 0 24 24"
					}, [createVNode("path", {
						"stroke-linecap": "round",
						"stroke-linejoin": "round",
						"stroke-width": "2",
						d: "M10 19l-7-7m0 0l7-7m-7 7h18"
					})]))];
				}),
				_: 1
			}, _parent));
			_push(`<div><h1 class="text-sm font-black text-white flex items-center gap-2"><span>CBT EXAM PORTAL</span><span class="px-2 py-0.5 rounded-full text-[9px] font-bold bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">ONLINE</span></h1><p class="text-[11px] text-slate-400">${ssrInterpolate(__props.student.name)} • NISN: ${ssrInterpolate(__props.student.nisn)} • Kelas: ${ssrInterpolate(__props.student.classroom)}</p></div></div><div class="hidden sm:flex items-center gap-2"><span class="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span><span class="text-xs text-slate-400 font-mono">Server Online</span></div></header><main class="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6 space-y-6"><div class="rounded-3xl bg-gradient-to-tr from-indigo-950 via-slate-900 to-slate-900 border border-indigo-500/30 p-6 shadow-xl relative overflow-hidden"><div class="relative z-10"><span class="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-500 text-white"> Computer Based Test (CBT) </span><h2 class="text-xl sm:text-2xl font-black text-white mt-3"> Ujian &amp; Asesmen Terpadu </h2><p class="text-xs sm:text-sm text-slate-300 mt-1.5 max-w-xl"> Sistem ujian digital mandiri dengan enkripsi butir soal, kalkulasi skor otomatis, dan pengawasan anti-cheat berstandar nasional. </p></div><div class="absolute -right-10 -bottom-10 w-60 h-60 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none"></div></div><div class="space-y-4"><h3 class="text-xs font-bold uppercase tracking-wider text-slate-400 px-1"> Jadwal Ujian Tersedia </h3>`);
			if (__props.exams.length === 0) _push(`<div class="text-center py-12 rounded-2xl bg-slate-900/40 border border-slate-800 p-6 text-slate-400 text-xs"> Belum ada jadwal ujian CBT aktif untuk kelas Anda saat ini. </div>`);
			else _push(`<!---->`);
			_push(`<!--[-->`);
			ssrRenderList(__props.exams, (exam) => {
				_push(`<div class="rounded-2xl bg-slate-900/80 border border-slate-800/80 p-5 hover:border-slate-700 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4"><div class="space-y-1.5"><div class="flex items-center gap-2"><span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-slate-800 text-indigo-400 border border-indigo-500/20">${ssrInterpolate(exam.subject)}</span>`);
				if (exam.student_status === "completed") _push(`<span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"> Selesai </span>`);
				else if (exam.student_status === "in_progress") _push(`<span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-amber-500/20 text-amber-400 border border-amber-500/30 animate-pulse"> Sedang Dikerjakan </span>`);
				else _push(`<span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-slate-800 text-slate-400"> Siap Dikerjakan </span>`);
				_push(`</div><h4 class="text-base font-bold text-white">${ssrInterpolate(exam.title)}</h4><div class="flex flex-wrap items-center gap-3 text-xs text-slate-400"><span class="flex items-center gap-1"><svg class="w-3.5 h-3.5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg> ${ssrInterpolate(exam.duration_minutes)} Menit </span><span>•</span><span>${ssrInterpolate(exam.total_questions)} Butir Soal</span><span>•</span><span>KKM: ${ssrInterpolate(exam.passing_score)}</span></div></div><div class="flex items-center sm:self-center">`);
				if (exam.student_status === "completed") _push(ssrRenderComponent(unref(Link), {
					href: _ctx.route("portal.cbt.result", exam.id),
					class: "px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-indigo-300 font-bold text-xs flex items-center gap-2 border border-slate-700 transition"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(`<span${_scopeId}>Lihat Hasil Nilai (${ssrInterpolate(exam.score)})</span><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"${_scopeId}></path></svg>`);
						else return [createVNode("span", null, "Lihat Hasil Nilai (" + toDisplayString(exam.score) + ")", 1), (openBlock(), createBlock("svg", {
							class: "w-4 h-4",
							fill: "none",
							stroke: "currentColor",
							viewBox: "0 0 24 24"
						}, [createVNode("path", {
							"stroke-linecap": "round",
							"stroke-linejoin": "round",
							"stroke-width": "2",
							d: "M9 5l7 7-7 7"
						})]))];
					}),
					_: 2
				}, _parent));
				else if (exam.student_status === "in_progress") _push(ssrRenderComponent(unref(Link), {
					href: _ctx.route("portal.cbt.arena", exam.id),
					class: "px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs flex items-center gap-2 shadow-lg shadow-amber-500/20 transition"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(`<span${_scopeId}>Lanjutkan Ujian</span><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"${_scopeId}></path></svg>`);
						else return [createVNode("span", null, "Lanjutkan Ujian"), (openBlock(), createBlock("svg", {
							class: "w-4 h-4",
							fill: "none",
							stroke: "currentColor",
							viewBox: "0 0 24 24"
						}, [createVNode("path", {
							"stroke-linecap": "round",
							"stroke-linejoin": "round",
							"stroke-width": "2",
							d: "M14 5l7 7m0 0l-7 7m7-7H3"
						})]))];
					}),
					_: 2
				}, _parent));
				else _push(`<button class="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs flex items-center gap-2 shadow-lg shadow-indigo-600/30 transition"><span>Mulai Ujian</span><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg></button>`);
				_push(`</div></div>`);
			});
			_push(`<!--]--></div></main>`);
			if (isTokenModalOpen.value) {
				_push(`<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm"><div class="bg-slate-900 border border-slate-800 rounded-3xl max-w-sm w-full p-6 shadow-2xl space-y-4"><div class="flex items-center justify-between border-b border-slate-800 pb-3"><div class="flex items-center gap-2"><div class="w-8 h-8 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center"><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"></path></svg></div><h3 class="text-sm font-bold text-white">Masukkan Token Ujian</h3></div><button class="text-slate-400 hover:text-white"><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg></button></div><div class="text-xs text-slate-300"><p class="font-bold text-white mb-1">${ssrInterpolate(selectedExam.value?.title)}</p><p class="text-slate-400">Mintalah 6 digit token aktivasi kepada pengawas ujian di ruangan kelas Anda.</p></div><form class="space-y-4"><div><input${ssrRenderAttr("value", unref(tokenForm).token)} required maxlength="10" placeholder="Contoh: AB12CD" class="w-full text-center tracking-widest text-lg font-mono font-black uppercase py-3 rounded-2xl bg-slate-950 border border-slate-700 text-amber-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none" autofocus>`);
				if (unref(tokenForm).errors.token) _push(`<span class="text-rose-400 text-xs mt-1 block">${ssrInterpolate(unref(tokenForm).errors.token)}</span>`);
				else _push(`<!---->`);
				_push(`</div><div class="space-y-1.5"><div class="flex items-center justify-between"><label class="text-[11px] font-bold text-slate-300"> Tanda Tangan Hadir <span class="text-slate-500 font-normal">(Opsional)</span></label><button type="button" class="text-[11px] font-semibold text-indigo-400 hover:underline"> Bersihkan TTD </button></div><canvas width="480" height="120" class="w-full h-24 rounded-xl border border-slate-700 bg-white touch-none cursor-crosshair"></canvas><p class="text-[10px] text-slate-500 leading-snug"> Gores jari/mouse untuk TTD digital di daftar hadir. Jika dikosongkan (misal di PC lab), Anda tetap dapat tanda tangan basah di lembar cetak. </p>`);
				if (unref(tokenForm).errors.signature) _push(`<span class="text-rose-400 text-xs block">${ssrInterpolate(unref(tokenForm).errors.signature)}</span>`);
				else _push(`<!---->`);
				_push(`</div><div class="flex justify-end gap-2 pt-2"><button type="button" class="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold hover:bg-slate-700"> Batal </button><button type="submit"${ssrIncludeBooleanAttr(unref(tokenForm).processing || !unref(tokenForm).token) ? " disabled" : ""} class="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold disabled:opacity-50 transition">${ssrInterpolate(unref(tokenForm).processing ? "Memverifikasi..." : "Mulai Sekarang")}</button></div></form></div></div>`);
			} else _push(`<!---->`);
			_push(`</div><!--]-->`);
		};
	}
};
var _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Portal/Cbt/Index.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
