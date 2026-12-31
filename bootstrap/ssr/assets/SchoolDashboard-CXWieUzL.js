import { Fragment, createBlock, createCommentVNode, createTextVNode, createVNode, onMounted, onUnmounted, openBlock, ref, renderList, toDisplayString, unref, useSSRContext, vShow, withCtx, withDirectives } from "vue";
import { ssrInterpolate, ssrRenderClass, ssrRenderComponent, ssrRenderList, ssrRenderStyle } from "vue/server-renderer";
import { t as _sfc_main$1 } from "./AuthenticatedLayout-BjtEgjPw.js";
import { Head, Link } from "@inertiajs/vue3";
// resources/js/Pages/Admin/SchoolDashboard.vue
var _sfc_main = {
	__name: "SchoolDashboard",
	__ssrInlineRender: true,
	props: {
		user: Object,
		school: Object,
		kpi: Object,
		recentAttendances: Array,
		recentPayments: Array,
		pendingLeaves: Array,
		classroomsOverview: Array
	},
	setup(__props) {
		const activeTab = ref("attendances");
		const currentTime = ref("");
		let timer = null;
		const updateClock = () => {
			currentTime.value = (/* @__PURE__ */ new Date()).toLocaleTimeString("id-ID", {
				hour: "2-digit",
				minute: "2-digit",
				second: "2-digit",
				hour12: false
			}) + " WIB";
		};
		onMounted(() => {
			updateClock();
			timer = setInterval(updateClock, 1e3);
		});
		onUnmounted(() => {
			if (timer) clearInterval(timer);
		});
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push(ssrRenderComponent(unref(Head), { title: `${__props.school.name} - Executive School Command Center` }, null, _parent));
			_push(ssrRenderComponent(_sfc_main$1, { "section-title": "Operasional Sekolah" }, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(`<div class="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto"${_scopeId}><div class="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 shadow-2xl p-6 sm:p-8 text-white"${_scopeId}><div class="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none"${_scopeId}></div><div class="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none"${_scopeId}></div><div class="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6"${_scopeId}><div${_scopeId}><div class="flex flex-wrap items-center gap-2 mb-3"${_scopeId}><span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-400/30"${_scopeId}><span class="w-2 h-2 rounded-full bg-indigo-400 animate-pulse"${_scopeId}></span> ${ssrInterpolate(__props.user.role_label)}</span><span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30"${_scopeId}><span class="w-1.5 h-1.5 rounded-full bg-emerald-400"${_scopeId}></span> Latency ${ssrInterpolate(__props.school.response_time)} (SPA 0ms) </span><span class="inline-flex items-center px-3 py-1 rounded-full text-xs font-mono font-medium bg-slate-800/80 text-slate-300 border border-slate-700/60"${_scopeId}> TA ${ssrInterpolate(__props.school.academic_year)}</span><span class="inline-flex items-center px-3 py-1 rounded-full text-xs font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-400/30"${_scopeId}>${ssrInterpolate(currentTime.value)}</span></div><h1 class="text-2xl sm:text-3xl font-black tracking-tight text-white flex items-center gap-3"${_scopeId}>${ssrInterpolate(__props.school.name)} <span class="text-xs px-2.5 py-1 rounded-lg bg-white/10 text-slate-300 font-mono font-normal"${_scopeId}>NPSN: ${ssrInterpolate(__props.school.npsn)}</span></h1><p class="text-sm text-slate-300 mt-2 max-w-3xl leading-relaxed"${_scopeId}> Pusat Komando Eksekutif Operasional Sekolah. Akses seketika ke POS kasir SPP, cetak kartu pelajar ISO CR-80, absensi geofencing, dompet digital, dan transaksi e-kantin tanpa jeda waktu (zero reload). </p></div><div class="flex flex-wrap items-center gap-3 shrink-0"${_scopeId}>`);
						_push(ssrRenderComponent(unref(Link), {
							href: _ctx.route("finance.pos"),
							class: "inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-black text-xs shadow-lg shadow-emerald-500/25 transition transform active:scale-95"
						}, {
							default: withCtx((_, _push, _parent, _scopeId) => {
								if (_push) _push(`<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 4v16m8-8H4"${_scopeId}></path></svg> Buka POS Kasir SPP `);
								else return [(openBlock(), createBlock("svg", {
									class: "w-4 h-4",
									fill: "none",
									stroke: "currentColor",
									viewBox: "0 0 24 24"
								}, [createVNode("path", {
									"stroke-linecap": "round",
									"stroke-linejoin": "round",
									"stroke-width": "2.5",
									d: "M12 4v16m8-8H4"
								})])), createTextVNode(" Buka POS Kasir SPP ")];
							}),
							_: 1
						}, _parent, _scopeId));
						_push(`<a href="/admin" class="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-slate-800/90 hover:bg-slate-700 text-slate-200 hover:text-white font-semibold text-xs border border-slate-700 transition" title="Panel Manajemen Database Master Filament"${_scopeId}><svg class="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4"${_scopeId}></path></svg> Database Master </a></div></div></div><div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6"${_scopeId}><div class="rounded-2xl bg-white p-5 shadow-sm border border-gray-200/80 dark:bg-slate-800 dark:border-slate-700/80 transition hover:shadow-md"${_scopeId}><div class="flex items-center justify-between"${_scopeId}><span class="text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400"${_scopeId}>Total Siswa</span><span class="p-2 rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400"${_scopeId}><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"${_scopeId}></path></svg></span></div><div class="mt-3"${_scopeId}><div class="text-2xl font-black text-gray-900 dark:text-white"${_scopeId}>${ssrInterpolate(__props.kpi.total_students)}</div><p class="text-xs text-emerald-600 dark:text-emerald-400 font-medium mt-1"${_scopeId}> 100% Terdaftar ISO KTS </p></div></div><div class="rounded-2xl bg-white p-5 shadow-sm border border-gray-200/80 dark:bg-slate-800 dark:border-slate-700/80 transition hover:shadow-md"${_scopeId}><div class="flex items-center justify-between"${_scopeId}><span class="text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400"${_scopeId}>Guru &amp; Staf</span><span class="p-2 rounded-xl bg-purple-50 text-purple-600 dark:bg-purple-950/60 dark:text-purple-400"${_scopeId}><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z"${_scopeId}></path></svg></span></div><div class="mt-3"${_scopeId}><div class="text-2xl font-black text-gray-900 dark:text-white"${_scopeId}>${ssrInterpolate(__props.kpi.total_teachers)}</div><p class="text-xs text-purple-600 dark:text-purple-400 font-medium mt-1"${_scopeId}>${ssrInterpolate(__props.kpi.total_classrooms)} Rombel Kelas </p></div></div><div class="rounded-2xl bg-white p-5 shadow-sm border border-gray-200/80 dark:bg-slate-800 dark:border-slate-700/80 transition hover:shadow-md"${_scopeId}><div class="flex items-center justify-between"${_scopeId}><span class="text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400"${_scopeId}>Presensi Hari Ini</span><span class="p-2 rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400"${_scopeId}><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"${_scopeId}></path></svg></span></div><div class="mt-3"${_scopeId}><div class="text-2xl font-black text-emerald-600 dark:text-emerald-400"${_scopeId}>${ssrInterpolate(__props.kpi.attendance.rate)}</div><p class="text-xs text-gray-500 dark:text-gray-400 mt-1"${_scopeId}>${ssrInterpolate(__props.kpi.attendance.present)} Hadir • ${ssrInterpolate(__props.kpi.attendance.late)} Terlambat </p></div></div><div class="rounded-2xl bg-white p-5 shadow-sm border border-gray-200/80 dark:bg-slate-800 dark:border-slate-700/80 transition hover:shadow-md"${_scopeId}><div class="flex items-center justify-between"${_scopeId}><span class="text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400"${_scopeId}>Kas SPP Bulan Ini</span><span class="p-2 rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400"${_scopeId}><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"${_scopeId}></path></svg></span></div><div class="mt-3"${_scopeId}><div class="text-xl font-black text-amber-600 dark:text-amber-400 truncate"${_scopeId}>${ssrInterpolate(__props.kpi.finance.formatted_collected)}</div><p class="text-[11px] text-gray-500 dark:text-gray-400 mt-1 truncate"${_scopeId}> Pending: ${ssrInterpolate(__props.kpi.finance.formatted_pending)}</p></div></div><div class="rounded-2xl bg-white p-5 shadow-sm border border-gray-200/80 dark:bg-slate-800 dark:border-slate-700/80 transition hover:shadow-md"${_scopeId}><div class="flex items-center justify-between"${_scopeId}><span class="text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400"${_scopeId}>Omset Kantin Hari Ini</span><span class="p-2 rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-950/60 dark:text-teal-400"${_scopeId}><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"${_scopeId}></path></svg></span></div><div class="mt-3"${_scopeId}><div class="text-xl font-black text-teal-600 dark:text-teal-400 truncate"${_scopeId}>${ssrInterpolate(__props.kpi.canteen_and_wallet.formatted_canteen_turnover)}</div><p class="text-[11px] text-gray-500 dark:text-gray-400 mt-1 truncate"${_scopeId}> Saldo Siswa: ${ssrInterpolate(__props.kpi.canteen_and_wallet.formatted_wallet_balance)}</p></div></div><div class="rounded-2xl bg-white p-5 shadow-sm border border-gray-200/80 dark:bg-slate-800 dark:border-slate-700/80 transition hover:shadow-md"${_scopeId}><div class="flex items-center justify-between"${_scopeId}><span class="text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400"${_scopeId}>Node CBT Cluster</span><span class="p-2 rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400"${_scopeId}><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"${_scopeId}></path></svg></span></div><div class="mt-3"${_scopeId}><div class="text-2xl font-black text-indigo-600 dark:text-indigo-400"${_scopeId}>${ssrInterpolate(__props.kpi.cbt.nodes_online)} Node</div><p class="text-xs text-emerald-600 dark:text-emerald-400 font-medium mt-1 flex items-center gap-1"${_scopeId}><span class="w-2 h-2 rounded-full bg-emerald-500"${_scopeId}></span> ${ssrInterpolate(__props.kpi.cbt.system_health)}</p></div></div></div><div${_scopeId}><div class="flex items-center justify-between mb-4"${_scopeId}><div${_scopeId}><h2 class="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2"${_scopeId}><span class="w-2.5 h-2.5 rounded-full bg-indigo-600"${_scopeId}></span> Pusat Peluncuran Cepat (Quick Action Hub) </h2><p class="text-xs text-gray-500 dark:text-gray-400"${_scopeId}> Akses langsung modul administrasi sekolah tanpa memuat ulang halaman (0ms Single Page Application) </p></div></div><div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-3 sm:gap-4"${_scopeId}>`);
						_push(ssrRenderComponent(unref(Link), {
							href: _ctx.route("attendance.classroom.index"),
							class: "group p-4 rounded-2xl bg-white dark:bg-slate-800 border border-gray-200/80 dark:border-slate-700/80 shadow-sm hover:shadow-md hover:border-indigo-500/50 dark:hover:border-indigo-500/50 transition-all flex flex-col items-center text-center text-slate-800 dark:text-slate-100"
						}, {
							default: withCtx((_, _push, _parent, _scopeId) => {
								if (_push) _push(`<div class="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:scale-110 transition-transform"${_scopeId}><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"${_scopeId}></path></svg></div><span class="mt-3 text-xs font-bold block"${_scopeId}>Presensi Kelas</span><span class="text-[10px] text-gray-400 dark:text-gray-500 mt-0.5"${_scopeId}>Absensi Jam/Mapel</span>`);
								else return [
									createVNode("div", { class: "w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:scale-110 transition-transform" }, [(openBlock(), createBlock("svg", {
										class: "w-6 h-6",
										fill: "none",
										stroke: "currentColor",
										viewBox: "0 0 24 24"
									}, [createVNode("path", {
										"stroke-linecap": "round",
										"stroke-linejoin": "round",
										"stroke-width": "2",
										d: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
									})]))]),
									createVNode("span", { class: "mt-3 text-xs font-bold block" }, "Presensi Kelas"),
									createVNode("span", { class: "text-[10px] text-gray-400 dark:text-gray-500 mt-0.5" }, "Absensi Jam/Mapel")
								];
							}),
							_: 1
						}, _parent, _scopeId));
						_push(ssrRenderComponent(unref(Link), {
							href: _ctx.route("finance.pos"),
							class: "group p-4 rounded-2xl bg-white dark:bg-slate-800 border border-gray-200/80 dark:border-slate-700/80 shadow-sm hover:shadow-md hover:border-emerald-500/50 dark:hover:border-emerald-500/50 transition-all flex flex-col items-center text-center text-slate-800 dark:text-slate-100"
						}, {
							default: withCtx((_, _push, _parent, _scopeId) => {
								if (_push) _push(`<div class="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-white flex items-center justify-center shadow-lg shadow-emerald-500/20 group-hover:scale-110 transition-transform"${_scopeId}><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"${_scopeId}></path></svg></div><span class="mt-3 text-xs font-bold block"${_scopeId}>POS Kasir SPP</span><span class="text-[10px] text-gray-400 dark:text-gray-500 mt-0.5"${_scopeId}>Kuitansi &amp; Kasir</span>`);
								else return [
									createVNode("div", { class: "w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-white flex items-center justify-center shadow-lg shadow-emerald-500/20 group-hover:scale-110 transition-transform" }, [(openBlock(), createBlock("svg", {
										class: "w-6 h-6",
										fill: "none",
										stroke: "currentColor",
										viewBox: "0 0 24 24"
									}, [createVNode("path", {
										"stroke-linecap": "round",
										"stroke-linejoin": "round",
										"stroke-width": "2",
										d: "M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
									})]))]),
									createVNode("span", { class: "mt-3 text-xs font-bold block" }, "POS Kasir SPP"),
									createVNode("span", { class: "text-[10px] text-gray-400 dark:text-gray-500 mt-0.5" }, "Kuitansi & Kasir")
								];
							}),
							_: 1
						}, _parent, _scopeId));
						_push(ssrRenderComponent(unref(Link), {
							href: _ctx.route("kts.batch"),
							class: "group p-4 rounded-2xl bg-white dark:bg-slate-800 border border-gray-200/80 dark:border-slate-700/80 shadow-sm hover:shadow-md hover:border-indigo-500/50 dark:hover:border-indigo-500/50 transition-all flex flex-col items-center text-center text-slate-800 dark:text-slate-100"
						}, {
							default: withCtx((_, _push, _parent, _scopeId) => {
								if (_push) _push(`<div class="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 to-blue-500 text-white flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:scale-110 transition-transform"${_scopeId}><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2"${_scopeId}></path></svg></div><span class="mt-3 text-xs font-bold block"${_scopeId}>Cetak KTS CR-80</span><span class="text-[10px] text-gray-400 dark:text-gray-500 mt-0.5"${_scopeId}>Kartu Pelajar Massal</span>`);
								else return [
									createVNode("div", { class: "w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 to-blue-500 text-white flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:scale-110 transition-transform" }, [(openBlock(), createBlock("svg", {
										class: "w-6 h-6",
										fill: "none",
										stroke: "currentColor",
										viewBox: "0 0 24 24"
									}, [createVNode("path", {
										"stroke-linecap": "round",
										"stroke-linejoin": "round",
										"stroke-width": "2",
										d: "M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2"
									})]))]),
									createVNode("span", { class: "mt-3 text-xs font-bold block" }, "Cetak KTS CR-80"),
									createVNode("span", { class: "text-[10px] text-gray-400 dark:text-gray-500 mt-0.5" }, "Kartu Pelajar Massal")
								];
							}),
							_: 1
						}, _parent, _scopeId));
						_push(ssrRenderComponent(unref(Link), {
							href: _ctx.route("attendance.gps.index"),
							class: "group p-4 rounded-2xl bg-white dark:bg-slate-800 border border-gray-200/80 dark:border-slate-700/80 shadow-sm hover:shadow-md hover:border-purple-500/50 dark:hover:border-purple-500/50 transition-all flex flex-col items-center text-center text-slate-800 dark:text-slate-100"
						}, {
							default: withCtx((_, _push, _parent, _scopeId) => {
								if (_push) _push(`<div class="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-600 to-pink-500 text-white flex items-center justify-center shadow-lg shadow-purple-500/20 group-hover:scale-110 transition-transform"${_scopeId}><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z M15 11a3 3 0 11-6 0 3 3 0 016 0z"${_scopeId}></path></svg></div><span class="mt-3 text-xs font-bold block"${_scopeId}>Presensi GPS Face</span><span class="text-[10px] text-gray-400 dark:text-gray-500 mt-0.5"${_scopeId}>Geofence &amp; AI Radius</span>`);
								else return [
									createVNode("div", { class: "w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-600 to-pink-500 text-white flex items-center justify-center shadow-lg shadow-purple-500/20 group-hover:scale-110 transition-transform" }, [(openBlock(), createBlock("svg", {
										class: "w-6 h-6",
										fill: "none",
										stroke: "currentColor",
										viewBox: "0 0 24 24"
									}, [createVNode("path", {
										"stroke-linecap": "round",
										"stroke-linejoin": "round",
										"stroke-width": "2",
										d: "M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z M15 11a3 3 0 11-6 0 3 3 0 016 0z"
									})]))]),
									createVNode("span", { class: "mt-3 text-xs font-bold block" }, "Presensi GPS Face"),
									createVNode("span", { class: "text-[10px] text-gray-400 dark:text-gray-500 mt-0.5" }, "Geofence & AI Radius")
								];
							}),
							_: 1
						}, _parent, _scopeId));
						_push(ssrRenderComponent(unref(Link), {
							href: _ctx.route("attendance.leave.index"),
							class: "group p-4 rounded-2xl bg-white dark:bg-slate-800 border border-gray-200/80 dark:border-slate-700/80 shadow-sm hover:shadow-md hover:border-amber-500/50 dark:hover:border-amber-500/50 transition-all flex flex-col items-center text-center text-slate-800 dark:text-slate-100"
						}, {
							default: withCtx((_, _push, _parent, _scopeId) => {
								if (_push) _push(`<div class="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-500 text-white flex items-center justify-center shadow-lg shadow-amber-500/20 group-hover:scale-110 transition-transform"${_scopeId}><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"${_scopeId}></path></svg></div><span class="mt-3 text-xs font-bold block"${_scopeId}>Verifikasi Izin</span><span class="text-[10px] text-gray-400 dark:text-gray-500 mt-0.5"${_scopeId}>Sakit &amp; Dispensasi</span>`);
								else return [
									createVNode("div", { class: "w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-500 text-white flex items-center justify-center shadow-lg shadow-amber-500/20 group-hover:scale-110 transition-transform" }, [(openBlock(), createBlock("svg", {
										class: "w-6 h-6",
										fill: "none",
										stroke: "currentColor",
										viewBox: "0 0 24 24"
									}, [createVNode("path", {
										"stroke-linecap": "round",
										"stroke-linejoin": "round",
										"stroke-width": "2",
										d: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
									})]))]),
									createVNode("span", { class: "mt-3 text-xs font-bold block" }, "Verifikasi Izin"),
									createVNode("span", { class: "text-[10px] text-gray-400 dark:text-gray-500 mt-0.5" }, "Sakit & Dispensasi")
								];
							}),
							_: 1
						}, _parent, _scopeId));
						_push(ssrRenderComponent(unref(Link), {
							href: _ctx.route("wallet.index"),
							class: "group p-4 rounded-2xl bg-white dark:bg-slate-800 border border-gray-200/80 dark:border-slate-700/80 shadow-sm hover:shadow-md hover:border-blue-500/50 dark:hover:border-blue-500/50 transition-all flex flex-col items-center text-center text-slate-800 dark:text-slate-100"
						}, {
							default: withCtx((_, _push, _parent, _scopeId) => {
								if (_push) _push(`<div class="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-cyan-500 text-white flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:scale-110 transition-transform"${_scopeId}><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"${_scopeId}></path></svg></div><span class="mt-3 text-xs font-bold block"${_scopeId}>Dompet Digital</span><span class="text-[10px] text-gray-400 dark:text-gray-500 mt-0.5"${_scopeId}>Top-up &amp; Saldo Siswa</span>`);
								else return [
									createVNode("div", { class: "w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-cyan-500 text-white flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:scale-110 transition-transform" }, [(openBlock(), createBlock("svg", {
										class: "w-6 h-6",
										fill: "none",
										stroke: "currentColor",
										viewBox: "0 0 24 24"
									}, [createVNode("path", {
										"stroke-linecap": "round",
										"stroke-linejoin": "round",
										"stroke-width": "2",
										d: "M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
									})]))]),
									createVNode("span", { class: "mt-3 text-xs font-bold block" }, "Dompet Digital"),
									createVNode("span", { class: "text-[10px] text-gray-400 dark:text-gray-500 mt-0.5" }, "Top-up & Saldo Siswa")
								];
							}),
							_: 1
						}, _parent, _scopeId));
						_push(ssrRenderComponent(unref(Link), {
							href: _ctx.route("canteen.index"),
							class: "group p-4 rounded-2xl bg-white dark:bg-slate-800 border border-gray-200/80 dark:border-slate-700/80 shadow-sm hover:shadow-md hover:border-rose-500/50 dark:hover:border-rose-500/50 transition-all flex flex-col items-center text-center text-slate-800 dark:text-slate-100"
						}, {
							default: withCtx((_, _push, _parent, _scopeId) => {
								if (_push) _push(`<div class="w-12 h-12 rounded-2xl bg-gradient-to-tr from-rose-500 to-red-500 text-white flex items-center justify-center shadow-lg shadow-rose-500/20 group-hover:scale-110 transition-transform"${_scopeId}><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"${_scopeId}></path></svg></div><span class="mt-3 text-xs font-bold block"${_scopeId}>E-Kantin Sekolah</span><span class="text-[10px] text-gray-400 dark:text-gray-500 mt-0.5"${_scopeId}>Kasir Stand &amp; Menu</span>`);
								else return [
									createVNode("div", { class: "w-12 h-12 rounded-2xl bg-gradient-to-tr from-rose-500 to-red-500 text-white flex items-center justify-center shadow-lg shadow-rose-500/20 group-hover:scale-110 transition-transform" }, [(openBlock(), createBlock("svg", {
										class: "w-6 h-6",
										fill: "none",
										stroke: "currentColor",
										viewBox: "0 0 24 24"
									}, [createVNode("path", {
										"stroke-linecap": "round",
										"stroke-linejoin": "round",
										"stroke-width": "2",
										d: "M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
									})]))]),
									createVNode("span", { class: "mt-3 text-xs font-bold block" }, "E-Kantin Sekolah"),
									createVNode("span", { class: "text-[10px] text-gray-400 dark:text-gray-500 mt-0.5" }, "Kasir Stand & Menu")
								];
							}),
							_: 1
						}, _parent, _scopeId));
						_push(`</div></div><div class="rounded-3xl bg-white dark:bg-slate-800 border border-gray-200/80 dark:border-slate-700/80 shadow-sm overflow-hidden"${_scopeId}><div class="border-b border-gray-200 dark:border-slate-700 bg-gray-50/50 dark:bg-slate-850 px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"${_scopeId}><div class="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0"${_scopeId}><button class="${ssrRenderClass([activeTab.value === "attendances" ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30" : "text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-700", "px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap"])}"${_scopeId}> 📡 Presensi Real-Time </button><button class="${ssrRenderClass([activeTab.value === "payments" ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30" : "text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-700", "px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap"])}"${_scopeId}> 💳 Arus Kasir SPP </button><button class="${ssrRenderClass([activeTab.value === "leaves" ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30" : "text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-700", "px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap"])}"${_scopeId}> 📝 Antrean E-Leave </button><button class="${ssrRenderClass([activeTab.value === "classrooms" ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30" : "text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-700", "px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap"])}"${_scopeId}> 🏫 Rombel &amp; Kelas </button></div><div class="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1.5 shrink-0"${_scopeId}><span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"${_scopeId}></span> Live Client Feed (0ms delay) </div></div><div class="p-6" style="${ssrRenderStyle(activeTab.value === "attendances" ? null : { display: "none" })}"${_scopeId}><div class="overflow-x-auto"${_scopeId}><table class="w-full text-left text-xs"${_scopeId}><thead${_scopeId}><tr class="border-b border-gray-200 dark:border-slate-700 text-gray-400 font-bold uppercase tracking-wider text-[10px]"${_scopeId}><th class="pb-3"${_scopeId}>Siswa / Tenaga</th><th class="pb-3"${_scopeId}>Rombel Kelas</th><th class="pb-3"${_scopeId}>Waktu Tapping</th><th class="pb-3"${_scopeId}>Metode Verifikasi</th><th class="pb-3 text-right"${_scopeId}>Status</th></tr></thead><tbody class="divide-y divide-gray-100 dark:divide-slate-700/60"${_scopeId}>`);
						if (!__props.recentAttendances.length) _push(`<tr${_scopeId}><td colspan="5" class="py-6 text-center text-xs text-gray-500 dark:text-gray-400"${_scopeId}> Belum ada aktivitas presensi yang tercatat. </td></tr>`);
						else _push(`<!---->`);
						_push(`<!--[-->`);
						ssrRenderList(__props.recentAttendances, (att) => {
							_push(`<tr class="hover:bg-gray-50/60 dark:hover:bg-slate-750/50 transition"${_scopeId}><td class="py-3.5 font-bold text-gray-900 dark:text-white flex items-center gap-2.5"${_scopeId}><div class="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 text-white flex items-center justify-center font-black text-xs shrink-0"${_scopeId}>${ssrInterpolate(att.name.charAt(0))}</div><span${_scopeId}>${ssrInterpolate(att.name)}</span></td><td class="py-3.5 text-gray-600 dark:text-gray-300"${_scopeId}><span class="px-2 py-1 rounded-md bg-gray-100 dark:bg-slate-700 font-semibold text-[11px]"${_scopeId}>${ssrInterpolate(att.classroom)}</span></td><td class="py-3.5 font-mono text-gray-600 dark:text-gray-300"${_scopeId}>${ssrInterpolate(att.time)}</td><td class="py-3.5 text-gray-600 dark:text-gray-300"${_scopeId}><span class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"${_scopeId}><span class="w-1.5 h-1.5 rounded-full bg-indigo-500"${_scopeId}></span> ${ssrInterpolate(att.method)}</span></td><td class="py-3.5 text-right"${_scopeId}><span class="${ssrRenderClass([att.status === "present" ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300" : "bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300", "px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider"])}"${_scopeId}>${ssrInterpolate(att.status === "present" ? "Tepat Waktu" : "Terlambat")}</span></td></tr>`);
						});
						_push(`<!--]--></tbody></table></div></div><div class="p-6" style="${ssrRenderStyle(activeTab.value === "payments" ? null : { display: "none" })}"${_scopeId}><div class="overflow-x-auto"${_scopeId}><table class="w-full text-left text-xs"${_scopeId}><thead${_scopeId}><tr class="border-b border-gray-200 dark:border-slate-700 text-gray-400 font-bold uppercase tracking-wider text-[10px]"${_scopeId}><th class="pb-3"${_scopeId}>Siswa Pembayar</th><th class="pb-3"${_scopeId}>Kelas</th><th class="pb-3"${_scopeId}>Nominal Terbayar</th><th class="pb-3"${_scopeId}>Kanal Pembayaran</th><th class="pb-3"${_scopeId}>Tanggal / Waktu</th><th class="pb-3 text-right"${_scopeId}>Aksi Kuitansi</th></tr></thead><tbody class="divide-y divide-gray-100 dark:divide-slate-700/60"${_scopeId}>`);
						if (!__props.recentPayments.length) _push(`<tr${_scopeId}><td colspan="6" class="py-6 text-center text-xs text-gray-500 dark:text-gray-400"${_scopeId}> Belum ada transaksi pembayaran SPP yang tercatat. </td></tr>`);
						else _push(`<!---->`);
						_push(`<!--[-->`);
						ssrRenderList(__props.recentPayments, (pay) => {
							_push(`<tr class="hover:bg-gray-50/60 dark:hover:bg-slate-750/50 transition"${_scopeId}><td class="py-3.5 font-bold text-gray-900 dark:text-white"${_scopeId}>${ssrInterpolate(pay.student_name)}</td><td class="py-3.5 text-gray-600 dark:text-gray-300"${_scopeId}>${ssrInterpolate(pay.classroom)}</td><td class="py-3.5 font-mono font-black text-emerald-600 dark:text-emerald-400"${_scopeId}>${ssrInterpolate(pay.amount)}</td><td class="py-3.5"${_scopeId}><span class="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200"${_scopeId}>${ssrInterpolate(pay.method)}</span></td><td class="py-3.5 text-gray-500 dark:text-gray-400"${_scopeId}>${ssrInterpolate(pay.date)}</td><td class="py-3.5 text-right"${_scopeId}>`);
							_push(ssrRenderComponent(unref(Link), {
								href: _ctx.route("finance.receipt", pay.hash_id),
								class: "inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:hover:bg-indigo-900 dark:text-indigo-300 font-bold text-[11px] transition"
							}, {
								default: withCtx((_, _push, _parent, _scopeId) => {
									if (_push) _push(`<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"${_scopeId}></path></svg> Cetak Struk `);
									else return [(openBlock(), createBlock("svg", {
										class: "w-3.5 h-3.5",
										fill: "none",
										stroke: "currentColor",
										viewBox: "0 0 24 24"
									}, [createVNode("path", {
										"stroke-linecap": "round",
										"stroke-linejoin": "round",
										"stroke-width": "2",
										d: "M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
									})])), createTextVNode(" Cetak Struk ")];
								}),
								_: 2
							}, _parent, _scopeId));
							_push(`</td></tr>`);
						});
						_push(`<!--]--></tbody></table></div></div><div class="p-6" style="${ssrRenderStyle(activeTab.value === "leaves" ? null : { display: "none" })}"${_scopeId}>`);
						if (!__props.pendingLeaves.length) _push(`<div class="py-6 text-center text-xs text-gray-500 dark:text-gray-400"${_scopeId}> Tidak ada pengajuan izin / sakit yang menunggu verifikasi. </div>`);
						else {
							_push(`<div class="space-y-3"${_scopeId}><!--[-->`);
							ssrRenderList(__props.pendingLeaves, (leave) => {
								_push(`<div class="p-4 rounded-2xl bg-gray-50 dark:bg-slate-900/40 border border-gray-200/60 dark:border-slate-700/60 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"${_scopeId}><div${_scopeId}><div class="flex items-center gap-2"${_scopeId}><span class="text-xs font-bold text-gray-900 dark:text-white"${_scopeId}>${ssrInterpolate(leave.user_name)}</span><span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"${_scopeId}>${ssrInterpolate(leave.type)}</span><span class="text-[11px] text-gray-500 dark:text-gray-400"${_scopeId}>${ssrInterpolate(leave.start_date)} (${ssrInterpolate(leave.days_count)} hari) </span></div><p class="text-xs text-gray-600 dark:text-gray-300 mt-1.5 italic"${_scopeId}> &quot;${ssrInterpolate(leave.reason)}&quot; </p></div><div class="flex items-center gap-2 shrink-0"${_scopeId}>`);
								_push(ssrRenderComponent(unref(Link), {
									href: _ctx.route("attendance.leave.index"),
									class: "px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow transition"
								}, {
									default: withCtx((_, _push, _parent, _scopeId) => {
										if (_push) _push(` Verifikasi Sekarang → `);
										else return [createTextVNode(" Verifikasi Sekarang → ")];
									}),
									_: 2
								}, _parent, _scopeId));
								_push(`</div></div>`);
							});
							_push(`<!--]--></div>`);
						}
						_push(`</div><div class="p-6" style="${ssrRenderStyle(activeTab.value === "classrooms" ? null : { display: "none" })}"${_scopeId}>`);
						if (!__props.classroomsOverview.length) _push(`<div class="py-6 text-center text-xs text-gray-500 dark:text-gray-400"${_scopeId}> Belum ada data rombongan belajar yang dibuat. </div>`);
						else {
							_push(`<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"${_scopeId}><!--[-->`);
							ssrRenderList(__props.classroomsOverview, (cls) => {
								_push(`<div class="p-4 rounded-2xl bg-gray-50 dark:bg-slate-900/40 border border-gray-200/60 dark:border-slate-700/60 flex items-center justify-between"${_scopeId}><div${_scopeId}><h4 class="text-sm font-black text-gray-900 dark:text-white"${_scopeId}>${ssrInterpolate(cls.name)}</h4><p class="text-xs text-indigo-600 dark:text-indigo-400 font-medium mt-0.5"${_scopeId}>${ssrInterpolate(cls.department)}</p></div><div class="text-right"${_scopeId}><span class="text-lg font-black text-gray-900 dark:text-white"${_scopeId}>${ssrInterpolate(cls.students_count)}</span><span class="text-[11px] text-gray-500 dark:text-gray-400 block"${_scopeId}>Siswa Aktif</span></div></div>`);
							});
							_push(`<!--]--></div>`);
						}
						_push(`</div></div></div>`);
					} else return [createVNode("div", { class: "p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto" }, [
						createVNode("div", { class: "relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 shadow-2xl p-6 sm:p-8 text-white" }, [
							createVNode("div", { class: "absolute -top-24 -right-24 w-80 h-80 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" }),
							createVNode("div", { class: "absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" }),
							createVNode("div", { class: "relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6" }, [createVNode("div", null, [
								createVNode("div", { class: "flex flex-wrap items-center gap-2 mb-3" }, [
									createVNode("span", { class: "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-400/30" }, [createVNode("span", { class: "w-2 h-2 rounded-full bg-indigo-400 animate-pulse" }), createTextVNode(" " + toDisplayString(__props.user.role_label), 1)]),
									createVNode("span", { class: "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30" }, [createVNode("span", { class: "w-1.5 h-1.5 rounded-full bg-emerald-400" }), createTextVNode(" Latency " + toDisplayString(__props.school.response_time) + " (SPA 0ms) ", 1)]),
									createVNode("span", { class: "inline-flex items-center px-3 py-1 rounded-full text-xs font-mono font-medium bg-slate-800/80 text-slate-300 border border-slate-700/60" }, " TA " + toDisplayString(__props.school.academic_year), 1),
									createVNode("span", { class: "inline-flex items-center px-3 py-1 rounded-full text-xs font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-400/30" }, toDisplayString(currentTime.value), 1)
								]),
								createVNode("h1", { class: "text-2xl sm:text-3xl font-black tracking-tight text-white flex items-center gap-3" }, [createTextVNode(toDisplayString(__props.school.name) + " ", 1), createVNode("span", { class: "text-xs px-2.5 py-1 rounded-lg bg-white/10 text-slate-300 font-mono font-normal" }, "NPSN: " + toDisplayString(__props.school.npsn), 1)]),
								createVNode("p", { class: "text-sm text-slate-300 mt-2 max-w-3xl leading-relaxed" }, " Pusat Komando Eksekutif Operasional Sekolah. Akses seketika ke POS kasir SPP, cetak kartu pelajar ISO CR-80, absensi geofencing, dompet digital, dan transaksi e-kantin tanpa jeda waktu (zero reload). ")
							]), createVNode("div", { class: "flex flex-wrap items-center gap-3 shrink-0" }, [createVNode(unref(Link), {
								href: _ctx.route("finance.pos"),
								class: "inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-black text-xs shadow-lg shadow-emerald-500/25 transition transform active:scale-95"
							}, {
								default: withCtx(() => [(openBlock(), createBlock("svg", {
									class: "w-4 h-4",
									fill: "none",
									stroke: "currentColor",
									viewBox: "0 0 24 24"
								}, [createVNode("path", {
									"stroke-linecap": "round",
									"stroke-linejoin": "round",
									"stroke-width": "2.5",
									d: "M12 4v16m8-8H4"
								})])), createTextVNode(" Buka POS Kasir SPP ")]),
								_: 1
							}, 8, ["href"]), createVNode("a", {
								href: "/admin",
								class: "inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-slate-800/90 hover:bg-slate-700 text-slate-200 hover:text-white font-semibold text-xs border border-slate-700 transition",
								title: "Panel Manajemen Database Master Filament"
							}, [(openBlock(), createBlock("svg", {
								class: "w-4 h-4 text-slate-400",
								fill: "none",
								stroke: "currentColor",
								viewBox: "0 0 24 24"
							}, [createVNode("path", {
								"stroke-linecap": "round",
								"stroke-linejoin": "round",
								"stroke-width": "2",
								d: "M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4"
							})])), createTextVNode(" Database Master ")])])])
						]),
						createVNode("div", { class: "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6" }, [
							createVNode("div", { class: "rounded-2xl bg-white p-5 shadow-sm border border-gray-200/80 dark:bg-slate-800 dark:border-slate-700/80 transition hover:shadow-md" }, [createVNode("div", { class: "flex items-center justify-between" }, [createVNode("span", { class: "text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400" }, "Total Siswa"), createVNode("span", { class: "p-2 rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400" }, [(openBlock(), createBlock("svg", {
								class: "w-5 h-5",
								fill: "none",
								stroke: "currentColor",
								viewBox: "0 0 24 24"
							}, [createVNode("path", {
								"stroke-linecap": "round",
								"stroke-linejoin": "round",
								"stroke-width": "2",
								d: "M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
							})]))])]), createVNode("div", { class: "mt-3" }, [createVNode("div", { class: "text-2xl font-black text-gray-900 dark:text-white" }, toDisplayString(__props.kpi.total_students), 1), createVNode("p", { class: "text-xs text-emerald-600 dark:text-emerald-400 font-medium mt-1" }, " 100% Terdaftar ISO KTS ")])]),
							createVNode("div", { class: "rounded-2xl bg-white p-5 shadow-sm border border-gray-200/80 dark:bg-slate-800 dark:border-slate-700/80 transition hover:shadow-md" }, [createVNode("div", { class: "flex items-center justify-between" }, [createVNode("span", { class: "text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400" }, "Guru & Staf"), createVNode("span", { class: "p-2 rounded-xl bg-purple-50 text-purple-600 dark:bg-purple-950/60 dark:text-purple-400" }, [(openBlock(), createBlock("svg", {
								class: "w-5 h-5",
								fill: "none",
								stroke: "currentColor",
								viewBox: "0 0 24 24"
							}, [createVNode("path", {
								"stroke-linecap": "round",
								"stroke-linejoin": "round",
								"stroke-width": "2",
								d: "M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z"
							})]))])]), createVNode("div", { class: "mt-3" }, [createVNode("div", { class: "text-2xl font-black text-gray-900 dark:text-white" }, toDisplayString(__props.kpi.total_teachers), 1), createVNode("p", { class: "text-xs text-purple-600 dark:text-purple-400 font-medium mt-1" }, toDisplayString(__props.kpi.total_classrooms) + " Rombel Kelas ", 1)])]),
							createVNode("div", { class: "rounded-2xl bg-white p-5 shadow-sm border border-gray-200/80 dark:bg-slate-800 dark:border-slate-700/80 transition hover:shadow-md" }, [createVNode("div", { class: "flex items-center justify-between" }, [createVNode("span", { class: "text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400" }, "Presensi Hari Ini"), createVNode("span", { class: "p-2 rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400" }, [(openBlock(), createBlock("svg", {
								class: "w-5 h-5",
								fill: "none",
								stroke: "currentColor",
								viewBox: "0 0 24 24"
							}, [createVNode("path", {
								"stroke-linecap": "round",
								"stroke-linejoin": "round",
								"stroke-width": "2",
								d: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
							})]))])]), createVNode("div", { class: "mt-3" }, [createVNode("div", { class: "text-2xl font-black text-emerald-600 dark:text-emerald-400" }, toDisplayString(__props.kpi.attendance.rate), 1), createVNode("p", { class: "text-xs text-gray-500 dark:text-gray-400 mt-1" }, toDisplayString(__props.kpi.attendance.present) + " Hadir • " + toDisplayString(__props.kpi.attendance.late) + " Terlambat ", 1)])]),
							createVNode("div", { class: "rounded-2xl bg-white p-5 shadow-sm border border-gray-200/80 dark:bg-slate-800 dark:border-slate-700/80 transition hover:shadow-md" }, [createVNode("div", { class: "flex items-center justify-between" }, [createVNode("span", { class: "text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400" }, "Kas SPP Bulan Ini"), createVNode("span", { class: "p-2 rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400" }, [(openBlock(), createBlock("svg", {
								class: "w-5 h-5",
								fill: "none",
								stroke: "currentColor",
								viewBox: "0 0 24 24"
							}, [createVNode("path", {
								"stroke-linecap": "round",
								"stroke-linejoin": "round",
								"stroke-width": "2",
								d: "M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"
							})]))])]), createVNode("div", { class: "mt-3" }, [createVNode("div", { class: "text-xl font-black text-amber-600 dark:text-amber-400 truncate" }, toDisplayString(__props.kpi.finance.formatted_collected), 1), createVNode("p", { class: "text-[11px] text-gray-500 dark:text-gray-400 mt-1 truncate" }, " Pending: " + toDisplayString(__props.kpi.finance.formatted_pending), 1)])]),
							createVNode("div", { class: "rounded-2xl bg-white p-5 shadow-sm border border-gray-200/80 dark:bg-slate-800 dark:border-slate-700/80 transition hover:shadow-md" }, [createVNode("div", { class: "flex items-center justify-between" }, [createVNode("span", { class: "text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400" }, "Omset Kantin Hari Ini"), createVNode("span", { class: "p-2 rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-950/60 dark:text-teal-400" }, [(openBlock(), createBlock("svg", {
								class: "w-5 h-5",
								fill: "none",
								stroke: "currentColor",
								viewBox: "0 0 24 24"
							}, [createVNode("path", {
								"stroke-linecap": "round",
								"stroke-linejoin": "round",
								"stroke-width": "2",
								d: "M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
							})]))])]), createVNode("div", { class: "mt-3" }, [createVNode("div", { class: "text-xl font-black text-teal-600 dark:text-teal-400 truncate" }, toDisplayString(__props.kpi.canteen_and_wallet.formatted_canteen_turnover), 1), createVNode("p", { class: "text-[11px] text-gray-500 dark:text-gray-400 mt-1 truncate" }, " Saldo Siswa: " + toDisplayString(__props.kpi.canteen_and_wallet.formatted_wallet_balance), 1)])]),
							createVNode("div", { class: "rounded-2xl bg-white p-5 shadow-sm border border-gray-200/80 dark:bg-slate-800 dark:border-slate-700/80 transition hover:shadow-md" }, [createVNode("div", { class: "flex items-center justify-between" }, [createVNode("span", { class: "text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400" }, "Node CBT Cluster"), createVNode("span", { class: "p-2 rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400" }, [(openBlock(), createBlock("svg", {
								class: "w-5 h-5",
								fill: "none",
								stroke: "currentColor",
								viewBox: "0 0 24 24"
							}, [createVNode("path", {
								"stroke-linecap": "round",
								"stroke-linejoin": "round",
								"stroke-width": "2",
								d: "M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
							})]))])]), createVNode("div", { class: "mt-3" }, [createVNode("div", { class: "text-2xl font-black text-indigo-600 dark:text-indigo-400" }, toDisplayString(__props.kpi.cbt.nodes_online) + " Node", 1), createVNode("p", { class: "text-xs text-emerald-600 dark:text-emerald-400 font-medium mt-1 flex items-center gap-1" }, [createVNode("span", { class: "w-2 h-2 rounded-full bg-emerald-500" }), createTextVNode(" " + toDisplayString(__props.kpi.cbt.system_health), 1)])])])
						]),
						createVNode("div", null, [createVNode("div", { class: "flex items-center justify-between mb-4" }, [createVNode("div", null, [createVNode("h2", { class: "text-base font-bold text-gray-900 dark:text-white flex items-center gap-2" }, [createVNode("span", { class: "w-2.5 h-2.5 rounded-full bg-indigo-600" }), createTextVNode(" Pusat Peluncuran Cepat (Quick Action Hub) ")]), createVNode("p", { class: "text-xs text-gray-500 dark:text-gray-400" }, " Akses langsung modul administrasi sekolah tanpa memuat ulang halaman (0ms Single Page Application) ")])]), createVNode("div", { class: "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-3 sm:gap-4" }, [
							createVNode(unref(Link), {
								href: _ctx.route("attendance.classroom.index"),
								class: "group p-4 rounded-2xl bg-white dark:bg-slate-800 border border-gray-200/80 dark:border-slate-700/80 shadow-sm hover:shadow-md hover:border-indigo-500/50 dark:hover:border-indigo-500/50 transition-all flex flex-col items-center text-center text-slate-800 dark:text-slate-100"
							}, {
								default: withCtx(() => [
									createVNode("div", { class: "w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:scale-110 transition-transform" }, [(openBlock(), createBlock("svg", {
										class: "w-6 h-6",
										fill: "none",
										stroke: "currentColor",
										viewBox: "0 0 24 24"
									}, [createVNode("path", {
										"stroke-linecap": "round",
										"stroke-linejoin": "round",
										"stroke-width": "2",
										d: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
									})]))]),
									createVNode("span", { class: "mt-3 text-xs font-bold block" }, "Presensi Kelas"),
									createVNode("span", { class: "text-[10px] text-gray-400 dark:text-gray-500 mt-0.5" }, "Absensi Jam/Mapel")
								]),
								_: 1
							}, 8, ["href"]),
							createVNode(unref(Link), {
								href: _ctx.route("finance.pos"),
								class: "group p-4 rounded-2xl bg-white dark:bg-slate-800 border border-gray-200/80 dark:border-slate-700/80 shadow-sm hover:shadow-md hover:border-emerald-500/50 dark:hover:border-emerald-500/50 transition-all flex flex-col items-center text-center text-slate-800 dark:text-slate-100"
							}, {
								default: withCtx(() => [
									createVNode("div", { class: "w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-white flex items-center justify-center shadow-lg shadow-emerald-500/20 group-hover:scale-110 transition-transform" }, [(openBlock(), createBlock("svg", {
										class: "w-6 h-6",
										fill: "none",
										stroke: "currentColor",
										viewBox: "0 0 24 24"
									}, [createVNode("path", {
										"stroke-linecap": "round",
										"stroke-linejoin": "round",
										"stroke-width": "2",
										d: "M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
									})]))]),
									createVNode("span", { class: "mt-3 text-xs font-bold block" }, "POS Kasir SPP"),
									createVNode("span", { class: "text-[10px] text-gray-400 dark:text-gray-500 mt-0.5" }, "Kuitansi & Kasir")
								]),
								_: 1
							}, 8, ["href"]),
							createVNode(unref(Link), {
								href: _ctx.route("kts.batch"),
								class: "group p-4 rounded-2xl bg-white dark:bg-slate-800 border border-gray-200/80 dark:border-slate-700/80 shadow-sm hover:shadow-md hover:border-indigo-500/50 dark:hover:border-indigo-500/50 transition-all flex flex-col items-center text-center text-slate-800 dark:text-slate-100"
							}, {
								default: withCtx(() => [
									createVNode("div", { class: "w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 to-blue-500 text-white flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:scale-110 transition-transform" }, [(openBlock(), createBlock("svg", {
										class: "w-6 h-6",
										fill: "none",
										stroke: "currentColor",
										viewBox: "0 0 24 24"
									}, [createVNode("path", {
										"stroke-linecap": "round",
										"stroke-linejoin": "round",
										"stroke-width": "2",
										d: "M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2"
									})]))]),
									createVNode("span", { class: "mt-3 text-xs font-bold block" }, "Cetak KTS CR-80"),
									createVNode("span", { class: "text-[10px] text-gray-400 dark:text-gray-500 mt-0.5" }, "Kartu Pelajar Massal")
								]),
								_: 1
							}, 8, ["href"]),
							createVNode(unref(Link), {
								href: _ctx.route("attendance.gps.index"),
								class: "group p-4 rounded-2xl bg-white dark:bg-slate-800 border border-gray-200/80 dark:border-slate-700/80 shadow-sm hover:shadow-md hover:border-purple-500/50 dark:hover:border-purple-500/50 transition-all flex flex-col items-center text-center text-slate-800 dark:text-slate-100"
							}, {
								default: withCtx(() => [
									createVNode("div", { class: "w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-600 to-pink-500 text-white flex items-center justify-center shadow-lg shadow-purple-500/20 group-hover:scale-110 transition-transform" }, [(openBlock(), createBlock("svg", {
										class: "w-6 h-6",
										fill: "none",
										stroke: "currentColor",
										viewBox: "0 0 24 24"
									}, [createVNode("path", {
										"stroke-linecap": "round",
										"stroke-linejoin": "round",
										"stroke-width": "2",
										d: "M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z M15 11a3 3 0 11-6 0 3 3 0 016 0z"
									})]))]),
									createVNode("span", { class: "mt-3 text-xs font-bold block" }, "Presensi GPS Face"),
									createVNode("span", { class: "text-[10px] text-gray-400 dark:text-gray-500 mt-0.5" }, "Geofence & AI Radius")
								]),
								_: 1
							}, 8, ["href"]),
							createVNode(unref(Link), {
								href: _ctx.route("attendance.leave.index"),
								class: "group p-4 rounded-2xl bg-white dark:bg-slate-800 border border-gray-200/80 dark:border-slate-700/80 shadow-sm hover:shadow-md hover:border-amber-500/50 dark:hover:border-amber-500/50 transition-all flex flex-col items-center text-center text-slate-800 dark:text-slate-100"
							}, {
								default: withCtx(() => [
									createVNode("div", { class: "w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-500 text-white flex items-center justify-center shadow-lg shadow-amber-500/20 group-hover:scale-110 transition-transform" }, [(openBlock(), createBlock("svg", {
										class: "w-6 h-6",
										fill: "none",
										stroke: "currentColor",
										viewBox: "0 0 24 24"
									}, [createVNode("path", {
										"stroke-linecap": "round",
										"stroke-linejoin": "round",
										"stroke-width": "2",
										d: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
									})]))]),
									createVNode("span", { class: "mt-3 text-xs font-bold block" }, "Verifikasi Izin"),
									createVNode("span", { class: "text-[10px] text-gray-400 dark:text-gray-500 mt-0.5" }, "Sakit & Dispensasi")
								]),
								_: 1
							}, 8, ["href"]),
							createVNode(unref(Link), {
								href: _ctx.route("wallet.index"),
								class: "group p-4 rounded-2xl bg-white dark:bg-slate-800 border border-gray-200/80 dark:border-slate-700/80 shadow-sm hover:shadow-md hover:border-blue-500/50 dark:hover:border-blue-500/50 transition-all flex flex-col items-center text-center text-slate-800 dark:text-slate-100"
							}, {
								default: withCtx(() => [
									createVNode("div", { class: "w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-cyan-500 text-white flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:scale-110 transition-transform" }, [(openBlock(), createBlock("svg", {
										class: "w-6 h-6",
										fill: "none",
										stroke: "currentColor",
										viewBox: "0 0 24 24"
									}, [createVNode("path", {
										"stroke-linecap": "round",
										"stroke-linejoin": "round",
										"stroke-width": "2",
										d: "M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
									})]))]),
									createVNode("span", { class: "mt-3 text-xs font-bold block" }, "Dompet Digital"),
									createVNode("span", { class: "text-[10px] text-gray-400 dark:text-gray-500 mt-0.5" }, "Top-up & Saldo Siswa")
								]),
								_: 1
							}, 8, ["href"]),
							createVNode(unref(Link), {
								href: _ctx.route("canteen.index"),
								class: "group p-4 rounded-2xl bg-white dark:bg-slate-800 border border-gray-200/80 dark:border-slate-700/80 shadow-sm hover:shadow-md hover:border-rose-500/50 dark:hover:border-rose-500/50 transition-all flex flex-col items-center text-center text-slate-800 dark:text-slate-100"
							}, {
								default: withCtx(() => [
									createVNode("div", { class: "w-12 h-12 rounded-2xl bg-gradient-to-tr from-rose-500 to-red-500 text-white flex items-center justify-center shadow-lg shadow-rose-500/20 group-hover:scale-110 transition-transform" }, [(openBlock(), createBlock("svg", {
										class: "w-6 h-6",
										fill: "none",
										stroke: "currentColor",
										viewBox: "0 0 24 24"
									}, [createVNode("path", {
										"stroke-linecap": "round",
										"stroke-linejoin": "round",
										"stroke-width": "2",
										d: "M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
									})]))]),
									createVNode("span", { class: "mt-3 text-xs font-bold block" }, "E-Kantin Sekolah"),
									createVNode("span", { class: "text-[10px] text-gray-400 dark:text-gray-500 mt-0.5" }, "Kasir Stand & Menu")
								]),
								_: 1
							}, 8, ["href"])
						])]),
						createVNode("div", { class: "rounded-3xl bg-white dark:bg-slate-800 border border-gray-200/80 dark:border-slate-700/80 shadow-sm overflow-hidden" }, [
							createVNode("div", { class: "border-b border-gray-200 dark:border-slate-700 bg-gray-50/50 dark:bg-slate-850 px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4" }, [createVNode("div", { class: "flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0" }, [
								createVNode("button", {
									onClick: ($event) => activeTab.value = "attendances",
									class: ["px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap", activeTab.value === "attendances" ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30" : "text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-700"]
								}, " 📡 Presensi Real-Time ", 10, ["onClick"]),
								createVNode("button", {
									onClick: ($event) => activeTab.value = "payments",
									class: ["px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap", activeTab.value === "payments" ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30" : "text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-700"]
								}, " 💳 Arus Kasir SPP ", 10, ["onClick"]),
								createVNode("button", {
									onClick: ($event) => activeTab.value = "leaves",
									class: ["px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap", activeTab.value === "leaves" ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30" : "text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-700"]
								}, " 📝 Antrean E-Leave ", 10, ["onClick"]),
								createVNode("button", {
									onClick: ($event) => activeTab.value = "classrooms",
									class: ["px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap", activeTab.value === "classrooms" ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30" : "text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-700"]
								}, " 🏫 Rombel & Kelas ", 10, ["onClick"])
							]), createVNode("div", { class: "text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1.5 shrink-0" }, [createVNode("span", { class: "w-2 h-2 rounded-full bg-emerald-500 animate-pulse" }), createTextVNode(" Live Client Feed (0ms delay) ")])]),
							withDirectives(createVNode("div", { class: "p-6" }, [createVNode("div", { class: "overflow-x-auto" }, [createVNode("table", { class: "w-full text-left text-xs" }, [createVNode("thead", null, [createVNode("tr", { class: "border-b border-gray-200 dark:border-slate-700 text-gray-400 font-bold uppercase tracking-wider text-[10px]" }, [
								createVNode("th", { class: "pb-3" }, "Siswa / Tenaga"),
								createVNode("th", { class: "pb-3" }, "Rombel Kelas"),
								createVNode("th", { class: "pb-3" }, "Waktu Tapping"),
								createVNode("th", { class: "pb-3" }, "Metode Verifikasi"),
								createVNode("th", { class: "pb-3 text-right" }, "Status")
							])]), createVNode("tbody", { class: "divide-y divide-gray-100 dark:divide-slate-700/60" }, [!__props.recentAttendances.length ? (openBlock(), createBlock("tr", { key: 0 }, [createVNode("td", {
								colspan: "5",
								class: "py-6 text-center text-xs text-gray-500 dark:text-gray-400"
							}, " Belum ada aktivitas presensi yang tercatat. ")])) : createCommentVNode("", true), (openBlock(true), createBlock(Fragment, null, renderList(__props.recentAttendances, (att) => {
								return openBlock(), createBlock("tr", {
									key: att.id,
									class: "hover:bg-gray-50/60 dark:hover:bg-slate-750/50 transition"
								}, [
									createVNode("td", { class: "py-3.5 font-bold text-gray-900 dark:text-white flex items-center gap-2.5" }, [createVNode("div", { class: "w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 text-white flex items-center justify-center font-black text-xs shrink-0" }, toDisplayString(att.name.charAt(0)), 1), createVNode("span", null, toDisplayString(att.name), 1)]),
									createVNode("td", { class: "py-3.5 text-gray-600 dark:text-gray-300" }, [createVNode("span", { class: "px-2 py-1 rounded-md bg-gray-100 dark:bg-slate-700 font-semibold text-[11px]" }, toDisplayString(att.classroom), 1)]),
									createVNode("td", { class: "py-3.5 font-mono text-gray-600 dark:text-gray-300" }, toDisplayString(att.time), 1),
									createVNode("td", { class: "py-3.5 text-gray-600 dark:text-gray-300" }, [createVNode("span", { class: "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300" }, [createVNode("span", { class: "w-1.5 h-1.5 rounded-full bg-indigo-500" }), createTextVNode(" " + toDisplayString(att.method), 1)])]),
									createVNode("td", { class: "py-3.5 text-right" }, [createVNode("span", { class: ["px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider", att.status === "present" ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300" : "bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300"] }, toDisplayString(att.status === "present" ? "Tepat Waktu" : "Terlambat"), 3)])
								]);
							}), 128))])])])], 512), [[vShow, activeTab.value === "attendances"]]),
							withDirectives(createVNode("div", { class: "p-6" }, [createVNode("div", { class: "overflow-x-auto" }, [createVNode("table", { class: "w-full text-left text-xs" }, [createVNode("thead", null, [createVNode("tr", { class: "border-b border-gray-200 dark:border-slate-700 text-gray-400 font-bold uppercase tracking-wider text-[10px]" }, [
								createVNode("th", { class: "pb-3" }, "Siswa Pembayar"),
								createVNode("th", { class: "pb-3" }, "Kelas"),
								createVNode("th", { class: "pb-3" }, "Nominal Terbayar"),
								createVNode("th", { class: "pb-3" }, "Kanal Pembayaran"),
								createVNode("th", { class: "pb-3" }, "Tanggal / Waktu"),
								createVNode("th", { class: "pb-3 text-right" }, "Aksi Kuitansi")
							])]), createVNode("tbody", { class: "divide-y divide-gray-100 dark:divide-slate-700/60" }, [!__props.recentPayments.length ? (openBlock(), createBlock("tr", { key: 0 }, [createVNode("td", {
								colspan: "6",
								class: "py-6 text-center text-xs text-gray-500 dark:text-gray-400"
							}, " Belum ada transaksi pembayaran SPP yang tercatat. ")])) : createCommentVNode("", true), (openBlock(true), createBlock(Fragment, null, renderList(__props.recentPayments, (pay) => {
								return openBlock(), createBlock("tr", {
									key: pay.id,
									class: "hover:bg-gray-50/60 dark:hover:bg-slate-750/50 transition"
								}, [
									createVNode("td", { class: "py-3.5 font-bold text-gray-900 dark:text-white" }, toDisplayString(pay.student_name), 1),
									createVNode("td", { class: "py-3.5 text-gray-600 dark:text-gray-300" }, toDisplayString(pay.classroom), 1),
									createVNode("td", { class: "py-3.5 font-mono font-black text-emerald-600 dark:text-emerald-400" }, toDisplayString(pay.amount), 1),
									createVNode("td", { class: "py-3.5" }, [createVNode("span", { class: "px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200" }, toDisplayString(pay.method), 1)]),
									createVNode("td", { class: "py-3.5 text-gray-500 dark:text-gray-400" }, toDisplayString(pay.date), 1),
									createVNode("td", { class: "py-3.5 text-right" }, [createVNode(unref(Link), {
										href: _ctx.route("finance.receipt", pay.hash_id),
										class: "inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:hover:bg-indigo-900 dark:text-indigo-300 font-bold text-[11px] transition"
									}, {
										default: withCtx(() => [(openBlock(), createBlock("svg", {
											class: "w-3.5 h-3.5",
											fill: "none",
											stroke: "currentColor",
											viewBox: "0 0 24 24"
										}, [createVNode("path", {
											"stroke-linecap": "round",
											"stroke-linejoin": "round",
											"stroke-width": "2",
											d: "M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
										})])), createTextVNode(" Cetak Struk ")]),
										_: 1
									}, 8, ["href"])])
								]);
							}), 128))])])])], 512), [[vShow, activeTab.value === "payments"]]),
							withDirectives(createVNode("div", { class: "p-6" }, [!__props.pendingLeaves.length ? (openBlock(), createBlock("div", {
								key: 0,
								class: "py-6 text-center text-xs text-gray-500 dark:text-gray-400"
							}, " Tidak ada pengajuan izin / sakit yang menunggu verifikasi. ")) : (openBlock(), createBlock("div", {
								key: 1,
								class: "space-y-3"
							}, [(openBlock(true), createBlock(Fragment, null, renderList(__props.pendingLeaves, (leave) => {
								return openBlock(), createBlock("div", {
									key: leave.id,
									class: "p-4 rounded-2xl bg-gray-50 dark:bg-slate-900/40 border border-gray-200/60 dark:border-slate-700/60 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
								}, [createVNode("div", null, [createVNode("div", { class: "flex items-center gap-2" }, [
									createVNode("span", { class: "text-xs font-bold text-gray-900 dark:text-white" }, toDisplayString(leave.user_name), 1),
									createVNode("span", { class: "px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300" }, toDisplayString(leave.type), 1),
									createVNode("span", { class: "text-[11px] text-gray-500 dark:text-gray-400" }, toDisplayString(leave.start_date) + " (" + toDisplayString(leave.days_count) + " hari) ", 1)
								]), createVNode("p", { class: "text-xs text-gray-600 dark:text-gray-300 mt-1.5 italic" }, " \"" + toDisplayString(leave.reason) + "\" ", 1)]), createVNode("div", { class: "flex items-center gap-2 shrink-0" }, [createVNode(unref(Link), {
									href: _ctx.route("attendance.leave.index"),
									class: "px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow transition"
								}, {
									default: withCtx(() => [createTextVNode(" Verifikasi Sekarang → ")]),
									_: 1
								}, 8, ["href"])])]);
							}), 128))]))], 512), [[vShow, activeTab.value === "leaves"]]),
							withDirectives(createVNode("div", { class: "p-6" }, [!__props.classroomsOverview.length ? (openBlock(), createBlock("div", {
								key: 0,
								class: "py-6 text-center text-xs text-gray-500 dark:text-gray-400"
							}, " Belum ada data rombongan belajar yang dibuat. ")) : (openBlock(), createBlock("div", {
								key: 1,
								class: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
							}, [(openBlock(true), createBlock(Fragment, null, renderList(__props.classroomsOverview, (cls) => {
								return openBlock(), createBlock("div", {
									key: cls.id,
									class: "p-4 rounded-2xl bg-gray-50 dark:bg-slate-900/40 border border-gray-200/60 dark:border-slate-700/60 flex items-center justify-between"
								}, [createVNode("div", null, [createVNode("h4", { class: "text-sm font-black text-gray-900 dark:text-white" }, toDisplayString(cls.name), 1), createVNode("p", { class: "text-xs text-indigo-600 dark:text-indigo-400 font-medium mt-0.5" }, toDisplayString(cls.department), 1)]), createVNode("div", { class: "text-right" }, [createVNode("span", { class: "text-lg font-black text-gray-900 dark:text-white" }, toDisplayString(cls.students_count), 1), createVNode("span", { class: "text-[11px] text-gray-500 dark:text-gray-400 block" }, "Siswa Aktif")])]);
							}), 128))]))], 512), [[vShow, activeTab.value === "classrooms"]])
						])
					])];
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
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Admin/SchoolDashboard.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
