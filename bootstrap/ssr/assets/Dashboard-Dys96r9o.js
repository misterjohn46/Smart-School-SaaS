import { Fragment, computed, createBlock, createCommentVNode, createTextVNode, createVNode, openBlock, ref, renderList, toDisplayString, unref, useSSRContext, withCtx } from "vue";
import { ssrInterpolate, ssrRenderClass, ssrRenderComponent, ssrRenderList } from "vue/server-renderer";
import { t as _sfc_main$1 } from "./AuthenticatedLayout-BjtEgjPw.js";
import { n as _sfc_main$2 } from "./Sidebar-sUaArL0x.js";
import { Head, Link } from "@inertiajs/vue3";
// resources/js/Pages/Dashboard.vue
var _sfc_main = {
	__name: "Dashboard",
	__ssrInlineRender: true,
	props: {
		user: Object,
		stats: Object,
		schedule: Array,
		meetings: Array,
		cbtOverview: Object,
		academicYear: String,
		todayLabel: {
			type: String,
			default: ""
		}
	},
	setup(__props) {
		const props = __props;
		ref("schedule");
		const todayLessons = computed(() => props.schedule ?? []);
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push(ssrRenderComponent(unref(Head), { title: "Dashboard Guru - SIAKAD & LMS Terpadu" }, null, _parent));
			_push(`<div class="min-h-screen bg-slate-900 pb-24 text-slate-100 lg:hidden"><header class="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-900/80 px-4 py-3 backdrop-blur-md"><div class="mx-auto flex max-w-md items-center justify-between gap-3">`);
			_push(ssrRenderComponent(unref(Link), {
				href: _ctx.route("profile.edit"),
				class: "flex min-w-0 items-center gap-3"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`<div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr from-amber-500 to-indigo-600 font-bold text-white shadow-lg"${_scopeId}>${ssrInterpolate(__props.user.name.charAt(0).toUpperCase())}</div><div class="min-w-0"${_scopeId}><h1 class="truncate text-sm font-bold leading-tight text-white"${_scopeId}>${ssrInterpolate(__props.user.name)}</h1><p class="truncate text-xs text-slate-400"${_scopeId}>${ssrInterpolate(__props.user.role_label)} • ${ssrInterpolate(__props.academicYear)}</p></div>`);
					else return [createVNode("div", { class: "flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr from-amber-500 to-indigo-600 font-bold text-white shadow-lg" }, toDisplayString(__props.user.name.charAt(0).toUpperCase()), 1), createVNode("div", { class: "min-w-0" }, [createVNode("h1", { class: "truncate text-sm font-bold leading-tight text-white" }, toDisplayString(__props.user.name), 1), createVNode("p", { class: "truncate text-xs text-slate-400" }, toDisplayString(__props.user.role_label) + " • " + toDisplayString(__props.academicYear), 1)])];
				}),
				_: 1
			}, _parent));
			_push(ssrRenderComponent(unref(Link), {
				href: _ctx.route("logout"),
				method: "post",
				as: "button",
				class: "flex shrink-0 items-center gap-1 rounded-xl bg-slate-800/80 px-2.5 py-2 text-xs text-slate-300 transition hover:bg-slate-700 hover:text-white"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`<svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"${_scopeId}></path></svg><span${_scopeId}>Keluar</span>`);
					else return [(openBlock(), createBlock("svg", {
						class: "h-4 w-4",
						fill: "none",
						stroke: "currentColor",
						viewBox: "0 0 24 24"
					}, [createVNode("path", {
						"stroke-linecap": "round",
						"stroke-linejoin": "round",
						"stroke-width": "2",
						d: "M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
					})])), createVNode("span", null, "Keluar")];
				}),
				_: 1
			}, _parent));
			_push(`</div></header><main class="mx-auto max-w-md space-y-4 px-4 py-4"><div class="relative overflow-hidden rounded-2xl border border-indigo-400/20 bg-gradient-to-br from-indigo-600 via-indigo-800 to-slate-900 p-5 shadow-2xl"><div class="absolute -bottom-6 -right-6 h-32 w-32 rounded-full bg-indigo-500/20 blur-2xl"></div><div class="absolute right-0 top-0 p-4 text-6xl font-black opacity-15"> ID </div><div class="mb-4 flex items-start justify-between"><div><span class="inline-block rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-sm"> Kartu Pendidik Digital </span><h2 class="mt-1 text-lg font-black text-white">PORTAL GURU TERPADU</h2></div><div class="text-right"><span class="font-mono text-[11px] text-indigo-200">${ssrInterpolate(__props.academicYear)}</span><div class="flex items-center justify-end gap-1 text-[10px] font-semibold text-emerald-300"><span class="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400"></span> AKTIF MENGAJAR </div></div></div><div class="mb-4 space-y-1"><div class="text-xl font-bold tracking-wide text-white">${ssrInterpolate(__props.user.name)}</div><div class="text-xs text-indigo-200">Peran: ${ssrInterpolate(__props.user.role_label)}</div><div class="text-xs text-indigo-200">Wali Kelas: ${ssrInterpolate(__props.user.homeroom_class || __props.stats.homeroom_class)}</div></div><div class="flex items-center justify-between border-t border-indigo-400/20 pt-3 text-xs"><div><div class="text-[10px] uppercase text-indigo-300">NIP Pendidik</div><div class="font-mono text-sm font-bold tracking-wider text-white">${ssrInterpolate(__props.user.nip)}</div></div><div class="rounded-lg bg-white/10 px-3 py-1.5 text-right font-mono text-xs text-indigo-100 backdrop-blur-sm"> STATUS: AKTIF </div></div></div><div class="grid grid-cols-2 gap-3"><div class="flex flex-col justify-between rounded-2xl border border-slate-700/60 bg-slate-800/60 p-4 backdrop-blur-md"><div><div class="mb-2 flex items-center justify-between"><span class="text-xs font-medium text-slate-400">Mengajar Hari Ini</span><span class="rounded-lg bg-emerald-500/10 p-1.5 text-emerald-400"><svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg></span></div><div class="text-base font-bold text-emerald-400">${ssrInterpolate(__props.stats.total_teaching_hours)} JP (${ssrInterpolate(todayLessons.value.length)} Sesi)</div><div class="mt-0.5 text-[11px] text-slate-400">${ssrInterpolate(__props.stats.classes_count)} rombel aktif</div></div><div class="mt-3 flex items-center gap-1 border-t border-slate-700/40 pt-2 text-[10px] text-slate-400"><span class="h-1.5 w-1.5 rounded-full bg-emerald-400"></span> Presensi Siswa: ${ssrInterpolate(__props.stats.attendance_rate)}</div></div><div class="flex flex-col justify-between rounded-2xl border border-slate-700/60 bg-slate-800/60 p-4 backdrop-blur-md"><div><div class="mb-2 flex items-center justify-between"><span class="text-xs font-medium text-slate-400">Kelas Binaan</span><span class="rounded-lg bg-amber-500/10 p-1.5 text-amber-400"><svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"></path></svg></span></div><div class="text-base font-bold text-amber-400">${ssrInterpolate(__props.stats.homeroom_class)}</div><div class="mt-0.5 text-[11px] text-slate-400">${ssrInterpolate(__props.stats.homeroom_students)} siswa binaan</div></div><div class="mt-3 flex items-center justify-between border-t border-slate-700/40 pt-2 text-[10px]"><span class="text-slate-400">Tugas LMS</span><span class="font-semibold text-amber-400">${ssrInterpolate(__props.stats.pending_assignments)} perlu nilai</span></div></div></div><section aria-label="Pintasan guru" class="grid grid-cols-4 gap-2.5">`);
			_push(ssrRenderComponent(unref(Link), {
				href: _ctx.route("academic.learning.index"),
				class: "flex flex-col items-center gap-1.5 rounded-2xl border border-slate-700/60 bg-slate-800/70 p-3 text-center transition hover:border-indigo-500/40 hover:bg-indigo-600/20"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`<span class="text-lg"${_scopeId}>📚</span><span class="text-[11px] font-bold leading-tight text-slate-200"${_scopeId}>Materi LMS</span>`);
					else return [createVNode("span", { class: "text-lg" }, "📚"), createVNode("span", { class: "text-[11px] font-bold leading-tight text-slate-200" }, "Materi LMS")];
				}),
				_: 1
			}, _parent));
			_push(ssrRenderComponent(unref(Link), {
				href: _ctx.route("academic.grades.index"),
				class: "flex flex-col items-center gap-1.5 rounded-2xl border border-slate-700/60 bg-slate-800/70 p-3 text-center transition hover:border-emerald-500/40 hover:bg-emerald-600/20"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`<span class="text-lg"${_scopeId}>📊</span><span class="text-[11px] font-bold leading-tight text-slate-200"${_scopeId}>Penilaian</span>`);
					else return [createVNode("span", { class: "text-lg" }, "📊"), createVNode("span", { class: "text-[11px] font-bold leading-tight text-slate-200" }, "Penilaian")];
				}),
				_: 1
			}, _parent));
			_push(ssrRenderComponent(unref(Link), {
				href: _ctx.route("academic.cbt.index"),
				class: "flex flex-col items-center gap-1.5 rounded-2xl border border-slate-700/60 bg-slate-800/70 p-3 text-center transition hover:border-amber-500/40 hover:bg-amber-600/20"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`<span class="text-lg"${_scopeId}>🖥️</span><span class="text-[11px] font-bold leading-tight text-slate-200"${_scopeId}>CBT Ujian</span>`);
					else return [createVNode("span", { class: "text-lg" }, "🖥️"), createVNode("span", { class: "text-[11px] font-bold leading-tight text-slate-200" }, "CBT Ujian")];
				}),
				_: 1
			}, _parent));
			_push(ssrRenderComponent(unref(Link), {
				href: _ctx.route("attendance.leave.index"),
				class: "flex flex-col items-center gap-1.5 rounded-2xl border border-slate-700/60 bg-slate-800/70 p-3 text-center transition hover:border-rose-500/40 hover:bg-rose-600/20"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`<span class="text-lg"${_scopeId}>📝</span><span class="text-[11px] font-bold leading-tight text-slate-200"${_scopeId}>E-Leave</span>`);
					else return [createVNode("span", { class: "text-lg" }, "📝"), createVNode("span", { class: "text-[11px] font-bold leading-tight text-slate-200" }, "E-Leave")];
				}),
				_: 1
			}, _parent));
			_push(`</section>`);
			if (__props.cbtOverview?.active_exams_count) {
				_push(`<div class="relative overflow-hidden rounded-2xl border border-indigo-500/30 bg-gradient-to-r from-indigo-900/80 via-purple-900/60 to-slate-800 p-4"><div class="flex items-start gap-3"><div class="shrink-0 rounded-xl bg-indigo-500/20 p-2.5 text-indigo-300"><svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg></div><div class="min-w-0 flex-1"><div class="flex items-center gap-2"><span class="animate-pulse rounded bg-emerald-500 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-950"> CBT ONLINE </span><span class="truncate text-[11px] font-medium text-indigo-200">${ssrInterpolate(__props.cbtOverview.submitted_count)}/${ssrInterpolate(__props.cbtOverview.total_candidates)} Selesai</span></div><h3 class="mt-1 truncate text-sm font-bold text-white">${ssrInterpolate(__props.cbtOverview.latest_exam_title)}</h3><div class="mt-3 flex items-center justify-between border-t border-indigo-500/20 pt-2"><div class="font-mono text-xs font-bold text-amber-300"> TOKEN: ${ssrInterpolate(__props.cbtOverview.token)}</div>`);
				_push(ssrRenderComponent(unref(Link), {
					href: _ctx.route("academic.cbt.index"),
					class: "flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white shadow-lg transition hover:bg-indigo-500"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(`<span${_scopeId}>Kelola CBT</span><svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"${_scopeId}></path></svg>`);
						else return [createVNode("span", null, "Kelola CBT"), (openBlock(), createBlock("svg", {
							class: "h-3.5 w-3.5",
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
					_: 1
				}, _parent));
				_push(`</div></div></div></div>`);
			} else _push(`<!---->`);
			_push(`<section class="rounded-2xl border border-slate-700/60 bg-slate-800/60 p-4 backdrop-blur-md"><div class="mb-3 flex items-center justify-between"><h2 class="flex items-center gap-2 text-sm font-bold text-white"><svg class="h-4 w-4 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg> Jadwal Mengajar Hari Ini </h2>`);
			_push(ssrRenderComponent(unref(Link), {
				href: _ctx.route("academic.schedules"),
				class: "text-xs font-semibold text-indigo-400 hover:text-indigo-300"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(` Lihat Semua `);
					else return [createTextVNode(" Lihat Semua ")];
				}),
				_: 1
			}, _parent));
			_push(`</div>`);
			if (!todayLessons.value.length) _push(`<p class="rounded-xl border border-slate-700/40 bg-slate-900/50 p-3 text-xs text-slate-400"> Belum ada jadwal mengajar untuk hari ini. </p>`);
			else {
				_push(`<div class="space-y-2.5"><!--[-->`);
				ssrRenderList(todayLessons.value, (lesson, idx) => {
					_push(`<div class="flex items-center justify-between gap-3 rounded-xl border border-slate-700/40 bg-slate-900/60 p-3"><div class="min-w-0 flex-1"><div class="flex items-center gap-2"><span class="font-mono text-xs font-bold text-indigo-300">${ssrInterpolate(lesson.time)}</span><span class="${ssrRenderClass([{
						"bg-emerald-500/20 text-emerald-400": lesson.status === "Selesai",
						"bg-amber-500/20 text-amber-400": lesson.status === "Berlangsung",
						"bg-slate-700 text-slate-300": lesson.status === "Mendatang"
					}, "rounded px-1.5 py-0.5 text-[10px] font-semibold"])}">${ssrInterpolate(lesson.status)}</span></div><div class="mt-1 truncate text-xs font-bold text-white">${ssrInterpolate(lesson.subject)}</div><div class="mt-0.5 truncate text-[11px] text-slate-400">${ssrInterpolate(lesson.classroom)} • ${ssrInterpolate(lesson.room)}</div></div></div>`);
				});
				_push(`<!--]--></div>`);
			}
			_push(`</section></main>`);
			_push(ssrRenderComponent(_sfc_main$2, null, null, _parent));
			_push(`</div><div class="hidden lg:block">`);
			_push(ssrRenderComponent(_sfc_main$1, null, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(`<div class="space-y-6 p-4 pb-[calc(5rem+env(safe-area-inset-bottom))] sm:px-6 lg:p-8"${_scopeId}><div class="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-700 via-indigo-900 to-slate-900 p-4 shadow-xl text-white sm:p-6"${_scopeId}><div class="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4"${_scopeId}><div${_scopeId}><div class="mb-2 flex flex-wrap items-center gap-2"${_scopeId}><span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-500/30 text-indigo-200 border border-indigo-400/30"${_scopeId}> 👨‍🏫 ${ssrInterpolate(__props.user.role_label)}</span><span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-400/30"${_scopeId}> Wali Kelas ${ssrInterpolate(__props.user.homeroom_class)}</span><span class="text-xs text-indigo-200 font-mono"${_scopeId}> TA ${ssrInterpolate(__props.academicYear)}</span></div><h1 class="text-2xl font-black tracking-tight"${_scopeId}> Selamat Datang, ${ssrInterpolate(__props.user.name)}! 👋 </h1><p class="text-sm text-indigo-200 mt-1"${_scopeId}> NIP: ${ssrInterpolate(__props.user.nip)} • NUPTK: ${ssrInterpolate(__props.user.nuptk)} • Sistem Informasi Akademik &amp; LMS Terpadu </p></div><div class="flex flex-wrap gap-2"${_scopeId}>`);
						_push(ssrRenderComponent(unref(Link), {
							href: _ctx.route("academic.learning.index"),
							class: "inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold backdrop-blur-md transition border border-white/20"
						}, {
							default: withCtx((_, _push, _parent, _scopeId) => {
								if (_push) _push(`<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"${_scopeId}></path></svg> Buat Materi LMS `);
								else return [(openBlock(), createBlock("svg", {
									class: "w-4 h-4",
									fill: "none",
									stroke: "currentColor",
									viewBox: "0 0 24 24"
								}, [createVNode("path", {
									"stroke-linecap": "round",
									"stroke-linejoin": "round",
									"stroke-width": "2",
									d: "M12 4v16m8-8H4"
								})])), createTextVNode(" Buat Materi LMS ")];
							}),
							_: 1
						}, _parent, _scopeId));
						_push(ssrRenderComponent(unref(Link), {
							href: _ctx.route("attendance.classroom.index"),
							class: "inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold shadow-lg transition"
						}, {
							default: withCtx((_, _push, _parent, _scopeId) => {
								if (_push) _push(`<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"${_scopeId}></path></svg> Mulai Presensi Kelas `);
								else return [(openBlock(), createBlock("svg", {
									class: "w-4 h-4",
									fill: "none",
									stroke: "currentColor",
									viewBox: "0 0 24 24"
								}, [createVNode("path", {
									"stroke-linecap": "round",
									"stroke-linejoin": "round",
									"stroke-width": "2",
									d: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
								})])), createTextVNode(" Mulai Presensi Kelas ")];
							}),
							_: 1
						}, _parent, _scopeId));
						_push(`</div></div></div><div class="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4"${_scopeId}><div class="min-w-0 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-5 dark:bg-gray-800 dark:border-gray-700/80"${_scopeId}><div class="flex items-center justify-between"${_scopeId}><span class="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400"${_scopeId}>Jam Mengajar Hari Ini</span><span class="p-2 rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-900/40 dark:text-blue-300"${_scopeId}><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"${_scopeId}></path></svg></span></div><div class="mt-3"${_scopeId}><span class="text-2xl font-black text-gray-900 dark:text-white"${_scopeId}>${ssrInterpolate(__props.stats.total_teaching_hours)} JP</span><span class="text-xs text-gray-500 dark:text-gray-400 ml-2"${_scopeId}>(${ssrInterpolate(__props.stats.classes_count)} Rombel Kelas)</span></div><div class="mt-2 text-xs text-emerald-600 dark:text-emerald-400 font-medium"${_scopeId}> ✓ ${ssrInterpolate(__props.schedule.filter((s) => s.status === "Selesai").length)} Sesi selesai hari ini </div></div><div class="min-w-0 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-5 dark:bg-gray-800 dark:border-gray-700/80"${_scopeId}><div class="flex items-center justify-between"${_scopeId}><span class="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400"${_scopeId}>Kelas Binaan (Wali)</span><span class="p-2 rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-900/40 dark:text-indigo-300"${_scopeId}><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"${_scopeId}></path></svg></span></div><div class="mt-3"${_scopeId}><span class="text-2xl font-black text-gray-900 dark:text-white"${_scopeId}>${ssrInterpolate(__props.stats.homeroom_class)}</span><span class="text-xs text-gray-500 dark:text-gray-400 ml-2"${_scopeId}>(${ssrInterpolate(__props.stats.homeroom_students)} Siswa)</span></div><div class="mt-2 text-xs text-indigo-600 dark:text-indigo-400 font-medium"${_scopeId}>${ssrInterpolate(__props.stats.homeroom_department || "Kelas Binaan Aktif")}</div></div><div class="min-w-0 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-5 dark:bg-gray-800 dark:border-gray-700/80"${_scopeId}><div class="flex items-center justify-between"${_scopeId}><span class="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400"${_scopeId}>Presensi Siswa Hari Ini</span><span class="p-2 rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-300"${_scopeId}><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"${_scopeId}></path></svg></span></div><div class="mt-3"${_scopeId}><span class="text-2xl font-black text-emerald-600 dark:text-emerald-400"${_scopeId}>${ssrInterpolate(__props.stats.attendance_rate)}</span></div><div class="mt-2 text-xs text-gray-500 dark:text-gray-400"${_scopeId}> Sinkronisasi IoT RFID Gate Sekolah </div></div><div class="min-w-0 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-5 dark:bg-gray-800 dark:border-gray-700/80"${_scopeId}><div class="flex items-center justify-between"${_scopeId}><span class="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400"${_scopeId}>Tugas Perlu Dinilai</span><span class="p-2 rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-900/40 dark:text-amber-300"${_scopeId}><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"${_scopeId}></path></svg></span></div><div class="mt-3"${_scopeId}><span class="text-2xl font-black text-amber-600 dark:text-amber-400"${_scopeId}>${ssrInterpolate(__props.stats.pending_assignments)}</span><span class="text-xs text-gray-500 dark:text-gray-400 ml-2"${_scopeId}>Pengumpulan Siswa</span></div><div class="mt-2 text-xs text-amber-700 dark:text-amber-300 font-medium truncate"${_scopeId}>${ssrInterpolate(__props.stats.latest_learning_title || "Tugas Siswa Menunggu Koreksi")}</div></div></div><div class="grid grid-cols-1 gap-6 lg:grid-cols-3"${_scopeId}><div class="lg:col-span-2 rounded-2xl bg-white p-6 shadow-sm border border-gray-200/80 dark:bg-gray-800 dark:border-gray-700/80"${_scopeId}><div class="flex items-center justify-between mb-4"${_scopeId}><div${_scopeId}><h2 class="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2"${_scopeId}><svg class="w-5 h-5 text-indigo-600 dark:text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"${_scopeId}></path></svg> Jadwal Mengajar Hari Ini </h2><p class="text-xs text-gray-500 dark:text-gray-400"${_scopeId}>${ssrInterpolate(__props.todayLabel || "Hari Ini")}, TA ${ssrInterpolate(__props.academicYear)}</p></div><span class="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-bold dark:bg-indigo-950 dark:text-indigo-300"${_scopeId}>${ssrInterpolate(__props.schedule.length)} Sesi Kelas </span></div>`);
						if (!__props.schedule.length) _push(`<div class="p-6 rounded-xl border border-dashed border-gray-200 dark:border-gray-700 text-center text-xs text-gray-500 dark:text-gray-400"${_scopeId}> Belum ada jadwal mengajar untuk hari ini. </div>`);
						else {
							_push(`<div class="space-y-3"${_scopeId}><!--[-->`);
							ssrRenderList(__props.schedule, (item, idx) => {
								_push(`<div class="${ssrRenderClass([[item.status === "Berlangsung" ? "bg-indigo-50/50 border-indigo-200 dark:bg-indigo-950/20 dark:border-indigo-800" : "bg-gray-50/50 border-gray-200 dark:bg-gray-900/40 dark:border-gray-700/60"], "p-4 rounded-xl border transition hover:shadow-sm"])}"${_scopeId}><div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"${_scopeId}><div${_scopeId}><div class="flex items-center gap-2"${_scopeId}><span class="font-mono text-xs font-bold px-2 py-0.5 rounded bg-white text-indigo-700 shadow-sm border border-gray-200 dark:bg-gray-800 dark:text-indigo-400 dark:border-gray-700"${_scopeId}>${ssrInterpolate(item.time)}</span><span class="font-bold text-xs text-gray-900 dark:text-white px-2 py-0.5 rounded bg-gray-200 dark:bg-gray-700"${_scopeId}> Kelas ${ssrInterpolate(item.classroom)}</span><span class="${ssrRenderClass([{
									"bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300": item.status === "Selesai",
									"bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300 animate-pulse": item.status === "Berlangsung",
									"bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300": item.status === "Mendatang"
								}, "text-[10px] font-bold px-2 py-0.5 rounded uppercase"])}"${_scopeId}>${ssrInterpolate(item.status)}</span></div><h3 class="text-sm font-bold text-gray-900 dark:text-white mt-1.5"${_scopeId}>${ssrInterpolate(item.subject)}</h3><p class="text-xs text-gray-500 dark:text-gray-400 mt-0.5"${_scopeId}> Lokasi: ${ssrInterpolate(item.room)} • Siswa: ${ssrInterpolate(item.students_count)} orang </p></div><div class="flex items-center gap-2 shrink-0"${_scopeId}>`);
								_push(ssrRenderComponent(unref(Link), {
									href: _ctx.route("attendance.classroom.index", item.classroom_id ? {
										classroom_id: item.classroom_id,
										schedule_id: item.schedule_id
									} : {}),
									class: ["px-3 py-1.5 rounded-lg text-xs font-semibold transition", item.status === "Berlangsung" ? "bg-indigo-600 hover:bg-indigo-500 text-white shadow-md" : "bg-white hover:bg-gray-100 text-gray-700 border border-gray-300 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-600"]
								}, {
									default: withCtx((_, _push, _parent, _scopeId) => {
										if (_push) _push(`${ssrInterpolate(item.status === "Berlangsung" ? "Input Absensi Sekarang" : "Lihat Jurnal")}`);
										else return [createTextVNode(toDisplayString(item.status === "Berlangsung" ? "Input Absensi Sekarang" : "Lihat Jurnal"), 1)];
									}),
									_: 2
								}, _parent, _scopeId));
								_push(`</div></div></div>`);
							});
							_push(`<!--]--></div>`);
						}
						_push(`</div><div class="space-y-6"${_scopeId}><div class="rounded-2xl bg-white p-5 shadow-sm border border-gray-200/80 dark:bg-gray-800 dark:border-gray-700/80"${_scopeId}><div class="flex items-center justify-between mb-3"${_scopeId}><h3 class="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 flex items-center gap-1.5"${_scopeId}><span class="w-2 h-2 rounded-full bg-emerald-500 animate-ping"${_scopeId}></span> Decoupled Node CBT </h3><span class="text-[11px] font-mono text-emerald-600 font-semibold dark:text-emerald-400"${_scopeId}>14ms Latency</span></div>`);
						if (__props.cbtOverview?.active_exams_count) _push(`<div class="rounded-xl bg-slate-900 text-white p-4 space-y-2"${_scopeId}><div class="text-xs font-bold text-indigo-300"${_scopeId}>${ssrInterpolate(__props.cbtOverview.connected_node)}</div><div class="text-sm font-bold text-white leading-tight"${_scopeId}>${ssrInterpolate(__props.cbtOverview.latest_exam_title)}</div><div class="pt-2 border-t border-slate-800 flex justify-between items-center text-xs"${_scopeId}><span class="text-slate-400"${_scopeId}>Token Ujian:</span><span class="font-mono font-bold text-amber-400 tracking-wider"${_scopeId}>${ssrInterpolate(__props.cbtOverview.token)}</span></div><div class="flex justify-between items-center text-xs"${_scopeId}><span class="text-slate-400"${_scopeId}>Jawaban Terkirim:</span><span class="font-bold text-emerald-400"${_scopeId}>${ssrInterpolate(__props.cbtOverview.submitted_count)} / ${ssrInterpolate(__props.cbtOverview.total_candidates)} Siswa</span></div></div>`);
						else _push(`<div class="rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 p-4 text-xs text-slate-500 dark:text-slate-400"${_scopeId}> Belum ada ujian CBT aktif saat ini (${ssrInterpolate(__props.cbtOverview?.connected_node || "Standby")}). </div>`);
						_push(`<div class="mt-3"${_scopeId}>`);
						_push(ssrRenderComponent(unref(Link), {
							href: _ctx.route("academic.cbt.index"),
							class: "block w-full py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-white font-semibold text-xs transition text-center"
						}, {
							default: withCtx((_, _push, _parent, _scopeId) => {
								if (_push) _push(` Kelola Bank Soal &amp; Jadwal CBT → `);
								else return [createTextVNode(" Kelola Bank Soal & Jadwal CBT → ")];
							}),
							_: 1
						}, _parent, _scopeId));
						_push(`</div></div>`);
						if (__props.meetings && __props.meetings.length) {
							_push(`<div class="rounded-2xl bg-white p-5 shadow-sm border border-gray-200/80 dark:bg-gray-800 dark:border-gray-700/80 space-y-3"${_scopeId}><div class="flex items-center justify-between"${_scopeId}><h3 class="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400"${_scopeId}> Daftar Hadir &amp; TTD Rapat </h3><span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200"${_scopeId}>${ssrInterpolate(__props.meetings.length)} Agenda </span></div><div class="space-y-2.5"${_scopeId}><!--[-->`);
							ssrRenderList(__props.meetings, (m) => {
								_push(`<div class="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2"${_scopeId}><div class="flex items-start justify-between gap-2"${_scopeId}><div class="min-w-0"${_scopeId}><div class="text-xs font-bold text-slate-900 truncate"${_scopeId}>${ssrInterpolate(m.title)}</div><div class="text-[11px] text-slate-500"${_scopeId}>${ssrInterpolate(m.date)} • ${ssrInterpolate(m.room)}</div></div><span class="${ssrRenderClass(["px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0", m.is_signed ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-amber-50 text-amber-800 border-amber-200"])}"${_scopeId}>${ssrInterpolate(m.is_signed ? "Sudah TTD" : "Belum TTD")}</span></div>`);
								_push(ssrRenderComponent(unref(Link), {
									href: `${_ctx.route("academic.meetings.show", m.id)}${m.is_signed ? "?tab=attendances" : "?tab=attendances&sign=1"}`,
									class: ["block w-full py-1.5 rounded-lg text-center text-[11px] font-bold transition", m.is_signed ? "bg-white border border-slate-200 text-slate-700 hover:bg-slate-100" : "bg-indigo-600 text-white hover:bg-indigo-700"]
								}, {
									default: withCtx((_, _push, _parent, _scopeId) => {
										if (_push) _push(`${ssrInterpolate(m.is_signed ? "Lihat Detail Rapat" : "Isi Daftar Hadir & TTD →")}`);
										else return [createTextVNode(toDisplayString(m.is_signed ? "Lihat Detail Rapat" : "Isi Daftar Hadir & TTD →"), 1)];
									}),
									_: 2
								}, _parent, _scopeId));
								_push(`</div>`);
							});
							_push(`<!--]--></div></div>`);
						} else _push(`<!---->`);
						_push(`<div class="rounded-2xl bg-white p-5 shadow-sm border border-gray-200/80 dark:bg-gray-800 dark:border-gray-700/80"${_scopeId}><div class="flex items-center justify-between mb-3"${_scopeId}><h3 class="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400"${_scopeId}> Materi &amp; E-Learning Siswa </h3><span class="text-xs text-indigo-600 dark:text-indigo-400 font-semibold"${_scopeId}>Tugas Terkumpul</span></div><div class="space-y-3"${_scopeId}><div class="p-3 rounded-xl bg-gray-50 dark:bg-gray-900/40 border border-gray-200/60 dark:border-gray-700/60"${_scopeId}><div class="text-xs font-bold text-gray-900 dark:text-white leading-snug"${_scopeId}>${ssrInterpolate(__props.stats.latest_learning_title)}</div><div class="text-[11px] text-gray-500 dark:text-gray-400 mt-1"${_scopeId}>Kelas Binaan: ${ssrInterpolate(__props.stats.homeroom_class)} • ${ssrInterpolate(__props.stats.homeroom_students)} Siswa</div><div class="mt-2 flex items-center justify-between pt-1.5 border-t border-gray-200/40 dark:border-gray-700/40 text-[10px]"${_scopeId}><span class="text-emerald-600 dark:text-emerald-400 font-semibold"${_scopeId}>${ssrInterpolate(__props.stats.pending_assignments)} Tugas Menunggu Penilaian</span>`);
						_push(ssrRenderComponent(unref(Link), {
							href: _ctx.route("academic.learning.index"),
							class: "text-indigo-600 dark:text-indigo-400 font-bold hover:underline"
						}, {
							default: withCtx((_, _push, _parent, _scopeId) => {
								if (_push) _push(` Buka LMS `);
								else return [createTextVNode(" Buka LMS ")];
							}),
							_: 1
						}, _parent, _scopeId));
						_push(`</div></div></div><div class="mt-3"${_scopeId}>`);
						_push(ssrRenderComponent(unref(Link), {
							href: _ctx.route("academic.learning.index"),
							class: "block w-full py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/40 dark:hover:bg-indigo-900/60 text-indigo-600 dark:text-indigo-300 font-semibold text-xs transition text-center"
						}, {
							default: withCtx((_, _push, _parent, _scopeId) => {
								if (_push) _push(` Kelola Seluruh Materi &amp; Tugas LMS → `);
								else return [createTextVNode(" Kelola Seluruh Materi & Tugas LMS → ")];
							}),
							_: 1
						}, _parent, _scopeId));
						_push(`</div></div></div></div></div>`);
					} else return [createVNode("div", { class: "space-y-6 p-4 pb-[calc(5rem+env(safe-area-inset-bottom))] sm:px-6 lg:p-8" }, [
						createVNode("div", { class: "relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-700 via-indigo-900 to-slate-900 p-4 shadow-xl text-white sm:p-6" }, [createVNode("div", { class: "relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4" }, [createVNode("div", null, [
							createVNode("div", { class: "mb-2 flex flex-wrap items-center gap-2" }, [
								createVNode("span", { class: "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-500/30 text-indigo-200 border border-indigo-400/30" }, " 👨‍🏫 " + toDisplayString(__props.user.role_label), 1),
								createVNode("span", { class: "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-400/30" }, " Wali Kelas " + toDisplayString(__props.user.homeroom_class), 1),
								createVNode("span", { class: "text-xs text-indigo-200 font-mono" }, " TA " + toDisplayString(__props.academicYear), 1)
							]),
							createVNode("h1", { class: "text-2xl font-black tracking-tight" }, " Selamat Datang, " + toDisplayString(__props.user.name) + "! 👋 ", 1),
							createVNode("p", { class: "text-sm text-indigo-200 mt-1" }, " NIP: " + toDisplayString(__props.user.nip) + " • NUPTK: " + toDisplayString(__props.user.nuptk) + " • Sistem Informasi Akademik & LMS Terpadu ", 1)
						]), createVNode("div", { class: "flex flex-wrap gap-2" }, [createVNode(unref(Link), {
							href: _ctx.route("academic.learning.index"),
							class: "inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold backdrop-blur-md transition border border-white/20"
						}, {
							default: withCtx(() => [(openBlock(), createBlock("svg", {
								class: "w-4 h-4",
								fill: "none",
								stroke: "currentColor",
								viewBox: "0 0 24 24"
							}, [createVNode("path", {
								"stroke-linecap": "round",
								"stroke-linejoin": "round",
								"stroke-width": "2",
								d: "M12 4v16m8-8H4"
							})])), createTextVNode(" Buat Materi LMS ")]),
							_: 1
						}, 8, ["href"]), createVNode(unref(Link), {
							href: _ctx.route("attendance.classroom.index"),
							class: "inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold shadow-lg transition"
						}, {
							default: withCtx(() => [(openBlock(), createBlock("svg", {
								class: "w-4 h-4",
								fill: "none",
								stroke: "currentColor",
								viewBox: "0 0 24 24"
							}, [createVNode("path", {
								"stroke-linecap": "round",
								"stroke-linejoin": "round",
								"stroke-width": "2",
								d: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
							})])), createTextVNode(" Mulai Presensi Kelas ")]),
							_: 1
						}, 8, ["href"])])])]),
						createVNode("div", { class: "grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4" }, [
							createVNode("div", { class: "min-w-0 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-5 dark:bg-gray-800 dark:border-gray-700/80" }, [
								createVNode("div", { class: "flex items-center justify-between" }, [createVNode("span", { class: "text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400" }, "Jam Mengajar Hari Ini"), createVNode("span", { class: "p-2 rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-900/40 dark:text-blue-300" }, [(openBlock(), createBlock("svg", {
									class: "w-5 h-5",
									fill: "none",
									stroke: "currentColor",
									viewBox: "0 0 24 24"
								}, [createVNode("path", {
									"stroke-linecap": "round",
									"stroke-linejoin": "round",
									"stroke-width": "2",
									d: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
								})]))])]),
								createVNode("div", { class: "mt-3" }, [createVNode("span", { class: "text-2xl font-black text-gray-900 dark:text-white" }, toDisplayString(__props.stats.total_teaching_hours) + " JP", 1), createVNode("span", { class: "text-xs text-gray-500 dark:text-gray-400 ml-2" }, "(" + toDisplayString(__props.stats.classes_count) + " Rombel Kelas)", 1)]),
								createVNode("div", { class: "mt-2 text-xs text-emerald-600 dark:text-emerald-400 font-medium" }, " ✓ " + toDisplayString(__props.schedule.filter((s) => s.status === "Selesai").length) + " Sesi selesai hari ini ", 1)
							]),
							createVNode("div", { class: "min-w-0 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-5 dark:bg-gray-800 dark:border-gray-700/80" }, [
								createVNode("div", { class: "flex items-center justify-between" }, [createVNode("span", { class: "text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400" }, "Kelas Binaan (Wali)"), createVNode("span", { class: "p-2 rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-900/40 dark:text-indigo-300" }, [(openBlock(), createBlock("svg", {
									class: "w-5 h-5",
									fill: "none",
									stroke: "currentColor",
									viewBox: "0 0 24 24"
								}, [createVNode("path", {
									"stroke-linecap": "round",
									"stroke-linejoin": "round",
									"stroke-width": "2",
									d: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
								})]))])]),
								createVNode("div", { class: "mt-3" }, [createVNode("span", { class: "text-2xl font-black text-gray-900 dark:text-white" }, toDisplayString(__props.stats.homeroom_class), 1), createVNode("span", { class: "text-xs text-gray-500 dark:text-gray-400 ml-2" }, "(" + toDisplayString(__props.stats.homeroom_students) + " Siswa)", 1)]),
								createVNode("div", { class: "mt-2 text-xs text-indigo-600 dark:text-indigo-400 font-medium" }, toDisplayString(__props.stats.homeroom_department || "Kelas Binaan Aktif"), 1)
							]),
							createVNode("div", { class: "min-w-0 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-5 dark:bg-gray-800 dark:border-gray-700/80" }, [
								createVNode("div", { class: "flex items-center justify-between" }, [createVNode("span", { class: "text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400" }, "Presensi Siswa Hari Ini"), createVNode("span", { class: "p-2 rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-300" }, [(openBlock(), createBlock("svg", {
									class: "w-5 h-5",
									fill: "none",
									stroke: "currentColor",
									viewBox: "0 0 24 24"
								}, [createVNode("path", {
									"stroke-linecap": "round",
									"stroke-linejoin": "round",
									"stroke-width": "2",
									d: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
								})]))])]),
								createVNode("div", { class: "mt-3" }, [createVNode("span", { class: "text-2xl font-black text-emerald-600 dark:text-emerald-400" }, toDisplayString(__props.stats.attendance_rate), 1)]),
								createVNode("div", { class: "mt-2 text-xs text-gray-500 dark:text-gray-400" }, " Sinkronisasi IoT RFID Gate Sekolah ")
							]),
							createVNode("div", { class: "min-w-0 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-5 dark:bg-gray-800 dark:border-gray-700/80" }, [
								createVNode("div", { class: "flex items-center justify-between" }, [createVNode("span", { class: "text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400" }, "Tugas Perlu Dinilai"), createVNode("span", { class: "p-2 rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-900/40 dark:text-amber-300" }, [(openBlock(), createBlock("svg", {
									class: "w-5 h-5",
									fill: "none",
									stroke: "currentColor",
									viewBox: "0 0 24 24"
								}, [createVNode("path", {
									"stroke-linecap": "round",
									"stroke-linejoin": "round",
									"stroke-width": "2",
									d: "M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
								})]))])]),
								createVNode("div", { class: "mt-3" }, [createVNode("span", { class: "text-2xl font-black text-amber-600 dark:text-amber-400" }, toDisplayString(__props.stats.pending_assignments), 1), createVNode("span", { class: "text-xs text-gray-500 dark:text-gray-400 ml-2" }, "Pengumpulan Siswa")]),
								createVNode("div", { class: "mt-2 text-xs text-amber-700 dark:text-amber-300 font-medium truncate" }, toDisplayString(__props.stats.latest_learning_title || "Tugas Siswa Menunggu Koreksi"), 1)
							])
						]),
						createVNode("div", { class: "grid grid-cols-1 gap-6 lg:grid-cols-3" }, [createVNode("div", { class: "lg:col-span-2 rounded-2xl bg-white p-6 shadow-sm border border-gray-200/80 dark:bg-gray-800 dark:border-gray-700/80" }, [createVNode("div", { class: "flex items-center justify-between mb-4" }, [createVNode("div", null, [createVNode("h2", { class: "text-base font-bold text-gray-900 dark:text-white flex items-center gap-2" }, [(openBlock(), createBlock("svg", {
							class: "w-5 h-5 text-indigo-600 dark:text-indigo-400",
							fill: "none",
							stroke: "currentColor",
							viewBox: "0 0 24 24"
						}, [createVNode("path", {
							"stroke-linecap": "round",
							"stroke-linejoin": "round",
							"stroke-width": "2",
							d: "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
						})])), createTextVNode(" Jadwal Mengajar Hari Ini ")]), createVNode("p", { class: "text-xs text-gray-500 dark:text-gray-400" }, toDisplayString(__props.todayLabel || "Hari Ini") + ", TA " + toDisplayString(__props.academicYear), 1)]), createVNode("span", { class: "px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-bold dark:bg-indigo-950 dark:text-indigo-300" }, toDisplayString(__props.schedule.length) + " Sesi Kelas ", 1)]), !__props.schedule.length ? (openBlock(), createBlock("div", {
							key: 0,
							class: "p-6 rounded-xl border border-dashed border-gray-200 dark:border-gray-700 text-center text-xs text-gray-500 dark:text-gray-400"
						}, " Belum ada jadwal mengajar untuk hari ini. ")) : (openBlock(), createBlock("div", {
							key: 1,
							class: "space-y-3"
						}, [(openBlock(true), createBlock(Fragment, null, renderList(__props.schedule, (item, idx) => {
							return openBlock(), createBlock("div", {
								key: idx,
								class: ["p-4 rounded-xl border transition hover:shadow-sm", [item.status === "Berlangsung" ? "bg-indigo-50/50 border-indigo-200 dark:bg-indigo-950/20 dark:border-indigo-800" : "bg-gray-50/50 border-gray-200 dark:bg-gray-900/40 dark:border-gray-700/60"]]
							}, [createVNode("div", { class: "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3" }, [createVNode("div", null, [
								createVNode("div", { class: "flex items-center gap-2" }, [
									createVNode("span", { class: "font-mono text-xs font-bold px-2 py-0.5 rounded bg-white text-indigo-700 shadow-sm border border-gray-200 dark:bg-gray-800 dark:text-indigo-400 dark:border-gray-700" }, toDisplayString(item.time), 1),
									createVNode("span", { class: "font-bold text-xs text-gray-900 dark:text-white px-2 py-0.5 rounded bg-gray-200 dark:bg-gray-700" }, " Kelas " + toDisplayString(item.classroom), 1),
									createVNode("span", { class: ["text-[10px] font-bold px-2 py-0.5 rounded uppercase", {
										"bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300": item.status === "Selesai",
										"bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300 animate-pulse": item.status === "Berlangsung",
										"bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300": item.status === "Mendatang"
									}] }, toDisplayString(item.status), 3)
								]),
								createVNode("h3", { class: "text-sm font-bold text-gray-900 dark:text-white mt-1.5" }, toDisplayString(item.subject), 1),
								createVNode("p", { class: "text-xs text-gray-500 dark:text-gray-400 mt-0.5" }, " Lokasi: " + toDisplayString(item.room) + " • Siswa: " + toDisplayString(item.students_count) + " orang ", 1)
							]), createVNode("div", { class: "flex items-center gap-2 shrink-0" }, [createVNode(unref(Link), {
								href: _ctx.route("attendance.classroom.index", item.classroom_id ? {
									classroom_id: item.classroom_id,
									schedule_id: item.schedule_id
								} : {}),
								class: ["px-3 py-1.5 rounded-lg text-xs font-semibold transition", item.status === "Berlangsung" ? "bg-indigo-600 hover:bg-indigo-500 text-white shadow-md" : "bg-white hover:bg-gray-100 text-gray-700 border border-gray-300 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-600"]
							}, {
								default: withCtx(() => [createTextVNode(toDisplayString(item.status === "Berlangsung" ? "Input Absensi Sekarang" : "Lihat Jurnal"), 1)]),
								_: 2
							}, 1032, ["href", "class"])])])], 2);
						}), 128))]))]), createVNode("div", { class: "space-y-6" }, [
							createVNode("div", { class: "rounded-2xl bg-white p-5 shadow-sm border border-gray-200/80 dark:bg-gray-800 dark:border-gray-700/80" }, [
								createVNode("div", { class: "flex items-center justify-between mb-3" }, [createVNode("h3", { class: "text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 flex items-center gap-1.5" }, [createVNode("span", { class: "w-2 h-2 rounded-full bg-emerald-500 animate-ping" }), createTextVNode(" Decoupled Node CBT ")]), createVNode("span", { class: "text-[11px] font-mono text-emerald-600 font-semibold dark:text-emerald-400" }, "14ms Latency")]),
								__props.cbtOverview?.active_exams_count ? (openBlock(), createBlock("div", {
									key: 0,
									class: "rounded-xl bg-slate-900 text-white p-4 space-y-2"
								}, [
									createVNode("div", { class: "text-xs font-bold text-indigo-300" }, toDisplayString(__props.cbtOverview.connected_node), 1),
									createVNode("div", { class: "text-sm font-bold text-white leading-tight" }, toDisplayString(__props.cbtOverview.latest_exam_title), 1),
									createVNode("div", { class: "pt-2 border-t border-slate-800 flex justify-between items-center text-xs" }, [createVNode("span", { class: "text-slate-400" }, "Token Ujian:"), createVNode("span", { class: "font-mono font-bold text-amber-400 tracking-wider" }, toDisplayString(__props.cbtOverview.token), 1)]),
									createVNode("div", { class: "flex justify-between items-center text-xs" }, [createVNode("span", { class: "text-slate-400" }, "Jawaban Terkirim:"), createVNode("span", { class: "font-bold text-emerald-400" }, toDisplayString(__props.cbtOverview.submitted_count) + " / " + toDisplayString(__props.cbtOverview.total_candidates) + " Siswa", 1)])
								])) : (openBlock(), createBlock("div", {
									key: 1,
									class: "rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 p-4 text-xs text-slate-500 dark:text-slate-400"
								}, " Belum ada ujian CBT aktif saat ini (" + toDisplayString(__props.cbtOverview?.connected_node || "Standby") + "). ", 1)),
								createVNode("div", { class: "mt-3" }, [createVNode(unref(Link), {
									href: _ctx.route("academic.cbt.index"),
									class: "block w-full py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-white font-semibold text-xs transition text-center"
								}, {
									default: withCtx(() => [createTextVNode(" Kelola Bank Soal & Jadwal CBT → ")]),
									_: 1
								}, 8, ["href"])])
							]),
							__props.meetings && __props.meetings.length ? (openBlock(), createBlock("div", {
								key: 0,
								class: "rounded-2xl bg-white p-5 shadow-sm border border-gray-200/80 dark:bg-gray-800 dark:border-gray-700/80 space-y-3"
							}, [createVNode("div", { class: "flex items-center justify-between" }, [createVNode("h3", { class: "text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400" }, " Daftar Hadir & TTD Rapat "), createVNode("span", { class: "px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200" }, toDisplayString(__props.meetings.length) + " Agenda ", 1)]), createVNode("div", { class: "space-y-2.5" }, [(openBlock(true), createBlock(Fragment, null, renderList(__props.meetings, (m) => {
								return openBlock(), createBlock("div", {
									key: m.id,
									class: "rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2"
								}, [createVNode("div", { class: "flex items-start justify-between gap-2" }, [createVNode("div", { class: "min-w-0" }, [createVNode("div", { class: "text-xs font-bold text-slate-900 truncate" }, toDisplayString(m.title), 1), createVNode("div", { class: "text-[11px] text-slate-500" }, toDisplayString(m.date) + " • " + toDisplayString(m.room), 1)]), createVNode("span", { class: ["px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0", m.is_signed ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-amber-50 text-amber-800 border-amber-200"] }, toDisplayString(m.is_signed ? "Sudah TTD" : "Belum TTD"), 3)]), createVNode(unref(Link), {
									href: `${_ctx.route("academic.meetings.show", m.id)}${m.is_signed ? "?tab=attendances" : "?tab=attendances&sign=1"}`,
									class: ["block w-full py-1.5 rounded-lg text-center text-[11px] font-bold transition", m.is_signed ? "bg-white border border-slate-200 text-slate-700 hover:bg-slate-100" : "bg-indigo-600 text-white hover:bg-indigo-700"]
								}, {
									default: withCtx(() => [createTextVNode(toDisplayString(m.is_signed ? "Lihat Detail Rapat" : "Isi Daftar Hadir & TTD →"), 1)]),
									_: 2
								}, 1032, ["href", "class"])]);
							}), 128))])])) : createCommentVNode("", true),
							createVNode("div", { class: "rounded-2xl bg-white p-5 shadow-sm border border-gray-200/80 dark:bg-gray-800 dark:border-gray-700/80" }, [
								createVNode("div", { class: "flex items-center justify-between mb-3" }, [createVNode("h3", { class: "text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400" }, " Materi & E-Learning Siswa "), createVNode("span", { class: "text-xs text-indigo-600 dark:text-indigo-400 font-semibold" }, "Tugas Terkumpul")]),
								createVNode("div", { class: "space-y-3" }, [createVNode("div", { class: "p-3 rounded-xl bg-gray-50 dark:bg-gray-900/40 border border-gray-200/60 dark:border-gray-700/60" }, [
									createVNode("div", { class: "text-xs font-bold text-gray-900 dark:text-white leading-snug" }, toDisplayString(__props.stats.latest_learning_title), 1),
									createVNode("div", { class: "text-[11px] text-gray-500 dark:text-gray-400 mt-1" }, "Kelas Binaan: " + toDisplayString(__props.stats.homeroom_class) + " • " + toDisplayString(__props.stats.homeroom_students) + " Siswa", 1),
									createVNode("div", { class: "mt-2 flex items-center justify-between pt-1.5 border-t border-gray-200/40 dark:border-gray-700/40 text-[10px]" }, [createVNode("span", { class: "text-emerald-600 dark:text-emerald-400 font-semibold" }, toDisplayString(__props.stats.pending_assignments) + " Tugas Menunggu Penilaian", 1), createVNode(unref(Link), {
										href: _ctx.route("academic.learning.index"),
										class: "text-indigo-600 dark:text-indigo-400 font-bold hover:underline"
									}, {
										default: withCtx(() => [createTextVNode(" Buka LMS ")]),
										_: 1
									}, 8, ["href"])])
								])]),
								createVNode("div", { class: "mt-3" }, [createVNode(unref(Link), {
									href: _ctx.route("academic.learning.index"),
									class: "block w-full py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/40 dark:hover:bg-indigo-900/60 text-indigo-600 dark:text-indigo-300 font-semibold text-xs transition text-center"
								}, {
									default: withCtx(() => [createTextVNode(" Kelola Seluruh Materi & Tugas LMS → ")]),
									_: 1
								}, 8, ["href"])])
							])
						])])
					])];
				}),
				_: 1
			}, _parent));
			_push(`</div><!--]-->`);
		};
	}
};
var _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Dashboard.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
