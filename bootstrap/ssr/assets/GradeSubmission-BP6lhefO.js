import { Fragment, createBlock, createCommentVNode, createTextVNode, createVNode, openBlock, renderList, toDisplayString, unref, useSSRContext, vModelText, withCtx, withDirectives, withModifiers } from "vue";
import { ssrIncludeBooleanAttr, ssrInterpolate, ssrRenderAttr, ssrRenderClass, ssrRenderComponent, ssrRenderList } from "vue/server-renderer";
import { Head, Link, useForm } from "@inertiajs/vue3";
import { t as _sfc_main$1 } from "./AuthenticatedLayout-BjtEgjPw.js";
import { t as formatMathText } from "./math-AJGADfxC.js";
// resources/js/Pages/Academic/Cbt/GradeSubmission.vue
var _sfc_main = {
	__name: "GradeSubmission",
	__ssrInlineRender: true,
	props: {
		submission: Object,
		questions: Array
	},
	setup(__props) {
		const props = __props;
		const initialEssayScores = {};
		props.questions.forEach((q) => {
			if (q.question_type === "essay") initialEssayScores[q.id] = (props.submission.essay_scores && props.submission.essay_scores[q.id]) ?? 0;
		});
		const form = useForm({
			essay_scores: initialEssayScores,
			teacher_notes: props.submission.teacher_notes || ""
		});
		const submitGrading = () => {
			form.post(route("academic.cbt.submissions.grade-essay", props.submission.id));
		};
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push(ssrRenderComponent(unref(Head), { title: `Koreksi Ujian: ${__props.submission.student_profile?.user?.name}` }, null, _parent));
			_push(ssrRenderComponent(_sfc_main$1, { "section-title": "Manajemen CBT & Asesmen" }, {
				header: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(`<div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"${_scopeId}><div class="flex items-center gap-3"${_scopeId}>`);
						_push(ssrRenderComponent(unref(Link), {
							href: _ctx.route("academic.cbt.index"),
							class: "p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 transition"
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
						}, _parent, _scopeId));
						_push(`<div${_scopeId}><h1 class="text-xl font-black text-slate-900 dark:text-white"${_scopeId}> Lembar Koreksi Ujian Siswa </h1><p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5"${_scopeId}>${ssrInterpolate(__props.submission.exam?.title)} • Siswa: <span class="font-bold text-slate-800 dark:text-slate-200"${_scopeId}>${ssrInterpolate(__props.submission.student_profile?.user?.name)}</span> (NISN: ${ssrInterpolate(__props.submission.student_profile?.nisn)}) </p></div></div></div>`);
					} else return [createVNode("div", { class: "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4" }, [createVNode("div", { class: "flex items-center gap-3" }, [createVNode(unref(Link), {
						href: _ctx.route("academic.cbt.index"),
						class: "p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 transition"
					}, {
						default: withCtx(() => [(openBlock(), createBlock("svg", {
							class: "w-5 h-5",
							fill: "none",
							stroke: "currentColor",
							viewBox: "0 0 24 24"
						}, [createVNode("path", {
							"stroke-linecap": "round",
							"stroke-linejoin": "round",
							"stroke-width": "2",
							d: "M10 19l-7-7m0 0l7-7m-7 7h18"
						})]))]),
						_: 1
					}, 8, ["href"]), createVNode("div", null, [createVNode("h1", { class: "text-xl font-black text-slate-900 dark:text-white" }, " Lembar Koreksi Ujian Siswa "), createVNode("p", { class: "text-xs text-slate-500 dark:text-slate-400 mt-0.5" }, [
						createTextVNode(toDisplayString(__props.submission.exam?.title) + " • Siswa: ", 1),
						createVNode("span", { class: "font-bold text-slate-800 dark:text-slate-200" }, toDisplayString(__props.submission.student_profile?.user?.name), 1),
						createTextVNode(" (NISN: " + toDisplayString(__props.submission.student_profile?.nisn) + ") ", 1)
					])])])])];
				}),
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(`<div class="p-6 max-w-5xl mx-auto space-y-6 text-xs"${_scopeId}><div class="grid grid-cols-1 sm:grid-cols-4 gap-4"${_scopeId}><div class="p-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 shadow-sm"${_scopeId}><span class="text-[10px] uppercase font-bold text-slate-400 block"${_scopeId}>Status Lembar</span><span class="text-base font-black text-slate-900 dark:text-white uppercase mt-1 block"${_scopeId}>${ssrInterpolate(__props.submission.status)}</span></div><div class="p-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 shadow-sm"${_scopeId}><span class="text-[10px] uppercase font-bold text-slate-400 block"${_scopeId}>Skor Saat Ini</span><span class="text-2xl font-black text-indigo-600 dark:text-indigo-400 mt-0.5 block"${_scopeId}>${ssrInterpolate(__props.submission.total_score)}</span></div><div class="p-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 shadow-sm"${_scopeId}><span class="text-[10px] uppercase font-bold text-slate-400 block"${_scopeId}>Status Ketuntasan</span><span class="${ssrRenderClass(["inline-block px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase mt-1.5", __props.submission.is_passed ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300" : "bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"])}"${_scopeId}>${ssrInterpolate(__props.submission.is_passed ? "TUNTAS (KKM: " + (__props.submission.exam?.bank?.passing_score || 75) + ")" : "REMEDIAL")}</span></div><div class="p-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 shadow-sm"${_scopeId}><span class="text-[10px] uppercase font-bold text-slate-400 block"${_scopeId}>Pelanggaran Anti-Cheat</span><span class="${ssrRenderClass(["text-base font-black mt-1 block", (__props.submission.violations_count || 0) === 0 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"])}"${_scopeId}>${ssrInterpolate(__props.submission.violations_count || 0)} Kali </span></div></div><form class="space-y-5"${_scopeId}><div class="space-y-4"${_scopeId}><!--[-->`);
						ssrRenderList(__props.questions, (q, idx) => {
							_push(`<div class="p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 shadow-sm space-y-3"${_scopeId}><div class="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-700/50"${_scopeId}><div class="flex items-center gap-2"${_scopeId}><span class="px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 font-bold text-xs"${_scopeId}> Soal #${ssrInterpolate(idx + 1)}</span><span class="text-[11px] font-bold uppercase text-slate-400"${_scopeId}> Tipe: ${ssrInterpolate(q.question_type)}</span></div><span class="text-[11px] font-bold text-slate-500 dark:text-slate-400"${_scopeId}> Bobot Maks: ${ssrInterpolate(q.score_weight)} Poin </span></div><div class="text-sm font-semibold text-slate-800 dark:text-slate-100 leading-relaxed"${_scopeId}>${unref(formatMathText)(q.question_text) ?? ""}</div>`);
							if (q.question_type === "multiple_choice") _push(`<div class="space-y-2 pt-1"${_scopeId}><div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1"${_scopeId}><div class="flex items-center justify-between"${_scopeId}><span class="text-slate-500 dark:text-slate-400"${_scopeId}>Jawaban Siswa:</span><span class="font-mono font-bold text-slate-900 dark:text-white"${_scopeId}>${ssrInterpolate(__props.submission.answers && __props.submission.answers[q.id] ? __props.submission.answers[q.id] : "(Tidak Dijawab)")}</span></div><div class="flex items-center justify-between"${_scopeId}><span class="text-slate-500 dark:text-slate-400"${_scopeId}>Kunci Jawaban Benar:</span><span class="font-mono font-bold text-emerald-600 dark:text-emerald-400"${_scopeId}>${ssrInterpolate(q.correct_answer)}</span></div></div></div>`);
							else if (q.question_type === "essay") _push(`<div class="space-y-3 pt-1"${_scopeId}><div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800"${_scopeId}><span class="text-[10px] uppercase font-bold text-slate-400 block mb-1"${_scopeId}>Jawaban Siswa:</span><p class="text-xs text-slate-800 dark:text-slate-200 whitespace-pre-line leading-relaxed"${_scopeId}>${ssrInterpolate(__props.submission.answers && __props.submission.answers[q.id] ? __props.submission.answers[q.id] : "(Siswa tidak mengisi jawaban)")}</p></div><div class="flex items-center gap-4 bg-indigo-50/50 dark:bg-indigo-950/20 p-3 rounded-xl border border-indigo-200 dark:border-indigo-800/40"${_scopeId}><label class="font-bold text-slate-700 dark:text-slate-200 whitespace-nowrap"${_scopeId}> Beri Nilai Essay (0 s/d ${ssrInterpolate(q.score_weight)}): </label><input${ssrRenderAttr("value", unref(form).essay_scores[q.id])} type="number" min="0"${ssrRenderAttr("max", q.score_weight)} step="0.5" class="w-24 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white font-bold text-center focus:ring-2 focus:ring-indigo-500"${_scopeId}><span class="text-[11px] text-slate-400"${_scopeId}>Poin diperoleh</span></div></div>`);
							else _push(`<!---->`);
							_push(`</div>`);
						});
						_push(`<!--]--></div><div class="p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 shadow-sm space-y-2"${_scopeId}><label class="block font-bold text-slate-800 dark:text-white"${_scopeId}> Catatan &amp; Evaluasi Guru Penguji: </label><textarea rows="3" placeholder="Tuliskan evaluasi pemahaman siswa atau arahan remedial..." class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white focus:ring-2 focus:ring-indigo-500"${_scopeId}>${ssrInterpolate(unref(form).teacher_notes)}</textarea></div><div class="flex justify-end gap-3 pt-2"${_scopeId}>`);
						_push(ssrRenderComponent(unref(Link), {
							href: _ctx.route("academic.cbt.index"),
							class: "px-5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold"
						}, {
							default: withCtx((_, _push, _parent, _scopeId) => {
								if (_push) _push(` Batal `);
								else return [createTextVNode(" Batal ")];
							}),
							_: 1
						}, _parent, _scopeId));
						_push(`<button type="submit"${ssrIncludeBooleanAttr(unref(form).processing) ? " disabled" : ""} class="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-black shadow-lg shadow-indigo-600/30 transition disabled:opacity-50"${_scopeId}>${ssrInterpolate(unref(form).processing ? "Menyimpan..." : "Simpan & Finalisasi Penilaian")}</button></div></form></div>`);
					} else return [createVNode("div", { class: "p-6 max-w-5xl mx-auto space-y-6 text-xs" }, [createVNode("div", { class: "grid grid-cols-1 sm:grid-cols-4 gap-4" }, [
						createVNode("div", { class: "p-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 shadow-sm" }, [createVNode("span", { class: "text-[10px] uppercase font-bold text-slate-400 block" }, "Status Lembar"), createVNode("span", { class: "text-base font-black text-slate-900 dark:text-white uppercase mt-1 block" }, toDisplayString(__props.submission.status), 1)]),
						createVNode("div", { class: "p-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 shadow-sm" }, [createVNode("span", { class: "text-[10px] uppercase font-bold text-slate-400 block" }, "Skor Saat Ini"), createVNode("span", { class: "text-2xl font-black text-indigo-600 dark:text-indigo-400 mt-0.5 block" }, toDisplayString(__props.submission.total_score), 1)]),
						createVNode("div", { class: "p-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 shadow-sm" }, [createVNode("span", { class: "text-[10px] uppercase font-bold text-slate-400 block" }, "Status Ketuntasan"), createVNode("span", { class: ["inline-block px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase mt-1.5", __props.submission.is_passed ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300" : "bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"] }, toDisplayString(__props.submission.is_passed ? "TUNTAS (KKM: " + (__props.submission.exam?.bank?.passing_score || 75) + ")" : "REMEDIAL"), 3)]),
						createVNode("div", { class: "p-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 shadow-sm" }, [createVNode("span", { class: "text-[10px] uppercase font-bold text-slate-400 block" }, "Pelanggaran Anti-Cheat"), createVNode("span", { class: ["text-base font-black mt-1 block", (__props.submission.violations_count || 0) === 0 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"] }, toDisplayString(__props.submission.violations_count || 0) + " Kali ", 3)])
					]), createVNode("form", {
						onSubmit: withModifiers(submitGrading, ["prevent"]),
						class: "space-y-5"
					}, [
						createVNode("div", { class: "space-y-4" }, [(openBlock(true), createBlock(Fragment, null, renderList(__props.questions, (q, idx) => {
							return openBlock(), createBlock("div", {
								key: q.id,
								class: "p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 shadow-sm space-y-3"
							}, [
								createVNode("div", { class: "flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-700/50" }, [createVNode("div", { class: "flex items-center gap-2" }, [createVNode("span", { class: "px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 font-bold text-xs" }, " Soal #" + toDisplayString(idx + 1), 1), createVNode("span", { class: "text-[11px] font-bold uppercase text-slate-400" }, " Tipe: " + toDisplayString(q.question_type), 1)]), createVNode("span", { class: "text-[11px] font-bold text-slate-500 dark:text-slate-400" }, " Bobot Maks: " + toDisplayString(q.score_weight) + " Poin ", 1)]),
								createVNode("div", {
									class: "text-sm font-semibold text-slate-800 dark:text-slate-100 leading-relaxed",
									innerHTML: unref(formatMathText)(q.question_text)
								}, null, 8, ["innerHTML"]),
								q.question_type === "multiple_choice" ? (openBlock(), createBlock("div", {
									key: 0,
									class: "space-y-2 pt-1"
								}, [createVNode("div", { class: "p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1" }, [createVNode("div", { class: "flex items-center justify-between" }, [createVNode("span", { class: "text-slate-500 dark:text-slate-400" }, "Jawaban Siswa:"), createVNode("span", { class: "font-mono font-bold text-slate-900 dark:text-white" }, toDisplayString(__props.submission.answers && __props.submission.answers[q.id] ? __props.submission.answers[q.id] : "(Tidak Dijawab)"), 1)]), createVNode("div", { class: "flex items-center justify-between" }, [createVNode("span", { class: "text-slate-500 dark:text-slate-400" }, "Kunci Jawaban Benar:"), createVNode("span", { class: "font-mono font-bold text-emerald-600 dark:text-emerald-400" }, toDisplayString(q.correct_answer), 1)])])])) : q.question_type === "essay" ? (openBlock(), createBlock("div", {
									key: 1,
									class: "space-y-3 pt-1"
								}, [createVNode("div", { class: "p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800" }, [createVNode("span", { class: "text-[10px] uppercase font-bold text-slate-400 block mb-1" }, "Jawaban Siswa:"), createVNode("p", { class: "text-xs text-slate-800 dark:text-slate-200 whitespace-pre-line leading-relaxed" }, toDisplayString(__props.submission.answers && __props.submission.answers[q.id] ? __props.submission.answers[q.id] : "(Siswa tidak mengisi jawaban)"), 1)]), createVNode("div", { class: "flex items-center gap-4 bg-indigo-50/50 dark:bg-indigo-950/20 p-3 rounded-xl border border-indigo-200 dark:border-indigo-800/40" }, [
									createVNode("label", { class: "font-bold text-slate-700 dark:text-slate-200 whitespace-nowrap" }, " Beri Nilai Essay (0 s/d " + toDisplayString(q.score_weight) + "): ", 1),
									withDirectives(createVNode("input", {
										"onUpdate:modelValue": ($event) => unref(form).essay_scores[q.id] = $event,
										type: "number",
										min: "0",
										max: q.score_weight,
										step: "0.5",
										class: "w-24 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white font-bold text-center focus:ring-2 focus:ring-indigo-500"
									}, null, 8, ["onUpdate:modelValue", "max"]), [[
										vModelText,
										unref(form).essay_scores[q.id],
										void 0,
										{ number: true }
									]]),
									createVNode("span", { class: "text-[11px] text-slate-400" }, "Poin diperoleh")
								])])) : createCommentVNode("", true)
							]);
						}), 128))]),
						createVNode("div", { class: "p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 shadow-sm space-y-2" }, [createVNode("label", { class: "block font-bold text-slate-800 dark:text-white" }, " Catatan & Evaluasi Guru Penguji: "), withDirectives(createVNode("textarea", {
							"onUpdate:modelValue": ($event) => unref(form).teacher_notes = $event,
							rows: "3",
							placeholder: "Tuliskan evaluasi pemahaman siswa atau arahan remedial...",
							class: "w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white focus:ring-2 focus:ring-indigo-500"
						}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(form).teacher_notes]])]),
						createVNode("div", { class: "flex justify-end gap-3 pt-2" }, [createVNode(unref(Link), {
							href: _ctx.route("academic.cbt.index"),
							class: "px-5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold"
						}, {
							default: withCtx(() => [createTextVNode(" Batal ")]),
							_: 1
						}, 8, ["href"]), createVNode("button", {
							type: "submit",
							disabled: unref(form).processing,
							class: "px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-black shadow-lg shadow-indigo-600/30 transition disabled:opacity-50"
						}, toDisplayString(unref(form).processing ? "Menyimpan..." : "Simpan & Finalisasi Penilaian"), 9, ["disabled"])])
					], 32)])];
				}),
				_: 1
			}, _parent));
			_push(`<!--]-->`);
		};
	}
};
var _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Academic/Cbt/GradeSubmission.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
