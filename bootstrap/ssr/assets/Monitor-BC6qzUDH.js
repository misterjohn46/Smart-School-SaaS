import { computed, createTextVNode, onBeforeUnmount, onMounted, ref, unref, useSSRContext, withCtx } from "vue";
import { ssrIncludeBooleanAttr, ssrInterpolate, ssrRenderAttr, ssrRenderClass, ssrRenderComponent, ssrRenderList, ssrRenderStyle } from "vue/server-renderer";
import { Head, Link } from "@inertiajs/vue3";
import { t as _sfc_main$1 } from "./Sidebar-sUaArL0x.js";
// resources/js/Pages/Academic/Cbt/Monitor.vue
var _sfc_main = {
	__name: "Monitor",
	__ssrInlineRender: true,
	props: { monitor: Object },
	setup(__props) {
		const state = ref(__props.monitor);
		const filterStatus = ref("all");
		const searchQuery = ref("");
		const autoRefresh = ref(true);
		const isRefreshing = ref(false);
		const actionLoadingId = ref(null);
		const pdfLoading = ref("");
		const feedback = ref({
			type: "",
			text: ""
		});
		const showBapModal = ref(false);
		const bapSaving = ref(false);
		const bapForm = ref({
			exam_room: "",
			exam_session: "",
			proctor_name: "",
			proctor_nip: "",
			supervisor_name: "",
			bap_notes: ""
		});
		let pollTimer = null;
		const toSameOriginPath = (raw) => {
			if (typeof window === "undefined") return raw;
			try {
				const u = new URL(raw, window.location.origin);
				return `${u.pathname}${u.search}`;
			} catch {
				return raw;
			}
		};
		const fetchLatest = async () => {
			if (isRefreshing.value || !state.value?.exam?.hashid) return;
			isRefreshing.value = true;
			try {
				const url = toSameOriginPath(route("academic.cbt.exams.monitor.data", state.value.exam.hashid));
				const response = await fetch(url, {
					method: "GET",
					credentials: "same-origin",
					headers: {
						Accept: "application/json",
						"X-Requested-With": "XMLHttpRequest"
					}
				});
				if (response.ok) state.value = await response.json();
			} catch {} finally {
				isRefreshing.value = false;
			}
		};
		const startPolling = () => {
			stopPolling();
			if (!autoRefresh.value) return;
			pollTimer = setInterval(fetchLatest, 12e3);
		};
		const stopPolling = () => {
			if (pollTimer) {
				clearInterval(pollTimer);
				pollTimer = null;
			}
		};
		const filteredParticipants = computed(() => {
			const q = searchQuery.value.trim().toLowerCase();
			return (state.value?.participants || []).filter((p) => {
				if (filterStatus.value === "issues") {
					if (!(p.monitor_state === "tab_away" || p.monitor_state === "offline" || p.violations_count > 0)) return false;
				} else if (filterStatus.value !== "all" && p.monitor_state !== filterStatus.value) return false;
				if (q) {
					if (!`${p.name} ${p.nisn} ${p.classroom_name}`.toLowerCase().includes(q)) return false;
				}
				return true;
			});
		});
		const statusBadge = (monitorState) => {
			switch (monitorState) {
				case "active": return {
					label: "Di Dalam Ujian",
					cls: "bg-emerald-50 text-emerald-700 border-emerald-200",
					dot: "bg-emerald-500 animate-pulse"
				};
				case "tab_away": return {
					label: "Pindah Tab / Fokus",
					cls: "bg-amber-50 text-amber-800 border-amber-200",
					dot: "bg-amber-500 animate-pulse"
				};
				case "offline": return {
					label: "Keluar / Offline",
					cls: "bg-rose-50 text-rose-700 border-rose-200",
					dot: "bg-rose-500"
				};
				case "completed": return {
					label: "Selesai",
					cls: "bg-sky-50 text-sky-700 border-sky-200",
					dot: "bg-sky-500"
				};
				default: return {
					label: "Belum Masuk",
					cls: "bg-slate-100 text-slate-600 border-slate-200",
					dot: "bg-slate-400"
				};
			}
		};
		const formatRemaining = (seconds) => {
			if (seconds === null || seconds === void 0) return "-";
			if (seconds <= 0) return "00:00";
			const mins = Math.floor(seconds / 60);
			const secs = seconds % 60;
			return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
		};
		const progressBarColor = (p) => {
			if (p.monitor_state === "completed") return "bg-sky-500";
			if (p.monitor_state === "offline") return "bg-rose-500";
			if (p.monitor_state === "tab_away") return "bg-amber-500";
			if (p.progress_percent >= 75) return "bg-emerald-500";
			return "bg-indigo-500";
		};
		onMounted(() => {
			startPolling();
		});
		onBeforeUnmount(() => {
			stopPolling();
		});
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push(ssrRenderComponent(unref(Head), { title: `Live Monitor CBT - ${state.value.exam.title}` }, null, _parent));
			_push(`<div class="min-h-screen bg-slate-50 font-sans text-slate-800 flex">`);
			_push(ssrRenderComponent(_sfc_main$1, { sectionTitle: "Operasional Sekolah" }, null, _parent));
			_push(`<div class="flex-1 lg:pl-64 flex flex-col min-w-0 pt-14 lg:pt-0"><header class="h-auto min-h-16 py-3 border-b border-slate-200 bg-white sticky top-14 lg:top-0 z-20 px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 shadow-sm"><div class="flex items-center gap-3 min-w-0">`);
			_push(ssrRenderComponent(unref(Link), {
				href: _ctx.route("academic.cbt.index"),
				class: "w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 transition",
				title: "Kembali ke Daftar CBT"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(` ← `);
					else return [createTextVNode(" ← ")];
				}),
				_: 1
			}, _parent));
			_push(`<div class="min-w-0"><div class="flex flex-wrap items-center gap-2"><h1 class="text-base sm:text-lg font-bold text-slate-900 truncate"> Monitor Live: ${ssrInterpolate(state.value.exam.title)}</h1><span class="px-2 py-0.5 rounded-md bg-slate-900 text-amber-400 font-mono text-xs font-bold tracking-wider">${ssrInterpolate(state.value.exam.token)}</span></div><p class="text-xs text-slate-500 truncate">${ssrInterpolate(state.value.exam.subject_name)} • ${ssrInterpolate(state.value.exam.classroom_name)} • ${ssrInterpolate(state.value.exam.total_questions)} soal • ${ssrInterpolate(state.value.exam.duration_minutes)} menit • Update terakhir ${ssrInterpolate(state.value.updated_at)}</p></div></div><div class="flex flex-wrap items-center gap-2"><button type="button" class="px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition"> Isi BAP </button><button type="button"${ssrIncludeBooleanAttr(pdfLoading.value !== "") ? " disabled" : ""} class="px-3 py-2 rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 disabled:opacity-60 text-indigo-700 text-xs font-bold transition">${ssrInterpolate(pdfLoading.value === "attendance" ? "Menyiapkan..." : "Daftar Hadir PDF")}</button><button type="button"${ssrIncludeBooleanAttr(pdfLoading.value !== "") ? " disabled" : ""} class="px-3 py-2 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 disabled:opacity-60 text-emerald-700 text-xs font-bold transition">${ssrInterpolate(pdfLoading.value === "bap" ? "Menyiapkan..." : "BAP PDF")}</button><button type="button" class="${ssrRenderClass(["px-3 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 transition", autoRefresh.value ? "bg-emerald-50 border-emerald-200 text-emerald-700" : "bg-white border-slate-200 text-slate-600"])}"><span class="${ssrRenderClass(["w-2 h-2 rounded-full", autoRefresh.value ? "bg-emerald-500 animate-pulse" : "bg-slate-400"])}"></span> ${ssrInterpolate(autoRefresh.value ? "Auto-Refresh 12 dtk" : "Auto-Refresh Dijeda")}</button><button type="button"${ssrIncludeBooleanAttr(isRefreshing.value) ? " disabled" : ""} class="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-xs font-bold transition">${ssrInterpolate(isRefreshing.value ? "Memuat..." : "Refresh Sekarang")}</button></div></header><main class="flex-1 p-4 sm:p-6 space-y-6 max-w-7xl w-full mx-auto">`);
			if (feedback.value.text) _push(`<div class="${ssrRenderClass(["rounded-2xl border p-4 text-xs font-bold", feedback.value.type === "success" ? "bg-emerald-50 border-emerald-200 text-emerald-800" : "bg-rose-50 border-rose-200 text-rose-800"])}">${ssrInterpolate(feedback.value.text)}</div>`);
			else _push(`<!---->`);
			_push(`<div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4"><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Peserta</span><div class="text-2xl font-black text-slate-900 mt-1">${ssrInterpolate(state.value.summary.total_participants)}</div><span class="text-[11px] text-slate-500">Rata-rata progres ${ssrInterpolate(state.value.summary.average_progress)}%</span></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><span class="text-[11px] font-bold uppercase tracking-wider text-emerald-600">Di Dalam Ujian</span><div class="text-2xl font-black text-emerald-700 mt-1">${ssrInterpolate(state.value.summary.active)}</div><span class="text-[11px] text-slate-500">Fokus &amp; heartbeat aktif</span></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><span class="text-[11px] font-bold uppercase tracking-wider text-amber-600">Pindah Tab / Offline</span><div class="text-2xl font-black text-rose-600 mt-1">${ssrInterpolate(state.value.summary.tab_away + state.value.summary.offline)}</div><span class="text-[11px] text-slate-500">${ssrInterpolate(state.value.summary.tab_away)} tab • ${ssrInterpolate(state.value.summary.offline)} offline </span></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><span class="text-[11px] font-bold uppercase tracking-wider text-slate-500">Belum Masuk</span><div class="text-2xl font-black text-slate-700 mt-1">${ssrInterpolate(state.value.summary.not_started)}</div><span class="text-[11px] text-slate-500">Belum mulai sesi</span></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm col-span-2 sm:col-span-1"><span class="text-[11px] font-bold uppercase tracking-wider text-sky-600">Sudah Selesai</span><div class="text-2xl font-black text-sky-700 mt-1">${ssrInterpolate(state.value.summary.completed)}</div><span class="text-[11px] text-slate-500">${ssrInterpolate(state.value.summary.with_violations)} siswa ber-catatan</span></div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-3"><div class="flex flex-wrap items-center gap-1.5 text-xs"><!--[-->`);
			ssrRenderList([
				{
					key: "all",
					label: "Semua (" + state.value.summary.total_participants + ")"
				},
				{
					key: "active",
					label: "Aktif (" + state.value.summary.active + ")"
				},
				{
					key: "issues",
					label: "Bermasalah (" + (state.value.summary.tab_away + state.value.summary.offline + state.value.summary.with_violations) + ")"
				},
				{
					key: "not_started",
					label: "Belum Masuk (" + state.value.summary.not_started + ")"
				},
				{
					key: "completed",
					label: "Selesai (" + state.value.summary.completed + ")"
				}
			], (tab) => {
				_push(`<button type="button" class="${ssrRenderClass(["px-3 py-1.5 rounded-xl font-bold border transition", filterStatus.value === tab.key ? "bg-indigo-600 text-white border-indigo-600" : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"])}">${ssrInterpolate(tab.label)}</button>`);
			});
			_push(`<!--]--></div><input${ssrRenderAttr("value", searchQuery.value)} type="text" placeholder="Cari nama siswa atau NISN..." class="w-full sm:w-64 rounded-xl border-slate-200 bg-slate-50 text-xs py-2 px-3"></div><div class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden"><div class="overflow-x-auto"><table class="w-full text-left border-collapse"><thead class="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200"><tr><th class="py-3 px-4">Siswa &amp; Kelas</th><th class="py-3 px-4">Status Kehadiran</th><th class="py-3 px-4 min-w-[200px]">Progres Jawaban</th><th class="py-3 px-4 text-center">Sisa Waktu</th><th class="py-3 px-4 text-center">Pelanggaran</th><th class="py-3 px-4 text-center">Nilai</th><th class="py-3 px-4 text-right">Aksi Pengawas</th></tr></thead><tbody class="divide-y divide-slate-100 text-xs"><!--[-->`);
			ssrRenderList(filteredParticipants.value, (p) => {
				_push(`<tr class="hover:bg-slate-50/70"><td class="py-3.5 px-4"><div class="font-bold text-slate-900">${ssrInterpolate(p.name)}</div><div class="text-[11px] text-slate-400 font-mono">${ssrInterpolate(p.nisn)} • ${ssrInterpolate(p.classroom_name)}</div></td><td class="py-3.5 px-4"><span class="${ssrRenderClass(["inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border", statusBadge(p.monitor_state).cls])}"><span class="${ssrRenderClass(["w-1.5 h-1.5 rounded-full", statusBadge(p.monitor_state).dot])}"></span> ${ssrInterpolate(statusBadge(p.monitor_state).label)}</span>`);
				if (p.last_seen_at && p.monitor_state !== "completed") _push(`<div class="text-[10px] text-slate-400 mt-1"> Sinyal: ${ssrInterpolate(p.last_seen_at)} (${ssrInterpolate(p.seconds_since_seen)} dtk lalu) </div>`);
				else if (p.submitted_at) _push(`<div class="text-[10px] text-slate-400 mt-1"> Submit: ${ssrInterpolate(p.submitted_at)}</div>`);
				else _push(`<!---->`);
				if (p.submission_id) {
					_push(`<div class="mt-1">`);
					if (p.has_signature) _push(`<span class="inline-flex px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200"> TTD Digital ${ssrInterpolate(p.attendance_signed_at || "")}</span>`);
					else _push(`<span class="inline-flex px-1.5 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-500 border border-slate-200"> TTD Basah </span>`);
					_push(`</div>`);
				} else _push(`<!---->`);
				_push(`</td><td class="py-3.5 px-4"><div class="flex items-center justify-between text-[11px] mb-1"><span class="font-semibold text-slate-700">${ssrInterpolate(p.answered_count)} / ${ssrInterpolate(p.total_questions)} soal </span><span class="font-black text-slate-900">${ssrInterpolate(p.progress_percent)}%</span></div><div class="w-full h-2 rounded-full bg-slate-100 overflow-hidden"><div class="${ssrRenderClass(["h-full rounded-full transition-all duration-300", progressBarColor(p)])}" style="${ssrRenderStyle({ width: `${p.progress_percent}%` })}"></div></div></td><td class="py-3.5 px-4 text-center font-mono font-bold text-slate-700">${ssrInterpolate(formatRemaining(p.remaining_seconds))}</td><td class="py-3.5 px-4 text-center">`);
				if (p.violations_count > 0) _push(`<span class="inline-flex px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-700"${ssrRenderAttr("title", p.last_violation_reason || "")}>${ssrInterpolate(p.violations_count)} / 3 </span>`);
				else _push(`<span class="text-emerald-600 font-semibold">Aman</span>`);
				if (p.last_violation_reason) _push(`<div class="text-[10px] text-rose-600 mt-0.5 max-w-[160px] mx-auto truncate"${ssrRenderAttr("title", p.last_violation_reason)}>${ssrInterpolate(p.last_violation_reason)}</div>`);
				else _push(`<!---->`);
				_push(`</td><td class="py-3.5 px-4 text-center">`);
				if (p.monitor_state === "completed") _push(`<span class="font-mono font-black text-sm text-slate-900">${ssrInterpolate(p.total_score)}</span>`);
				else _push(`<span class="text-slate-300">-</span>`);
				_push(`</td><td class="py-3.5 px-4 text-right"><div class="inline-flex flex-wrap items-center justify-end gap-1.5">`);
				if (p.submission_id && p.monitor_state !== "completed") {
					_push(`<!--[-->`);
					if (p.violations_count > 0) _push(`<button type="button"${ssrIncludeBooleanAttr(actionLoadingId.value === p.submission_id) ? " disabled" : ""} class="px-2.5 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-bold disabled:opacity-50"> Reset Pelanggaran </button>`);
					else _push(`<!---->`);
					_push(`<button type="button"${ssrIncludeBooleanAttr(actionLoadingId.value === p.submission_id) ? " disabled" : ""} class="px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold disabled:opacity-50"> Paksa Selesai </button><!--]-->`);
				} else if (p.submission_hashid && p.monitor_state === "completed") _push(ssrRenderComponent(unref(Link), {
					href: _ctx.route("academic.cbt.submissions.show", p.submission_hashid),
					class: "px-2.5 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 font-bold"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(` Koreksi / Review `);
						else return [createTextVNode(" Koreksi / Review ")];
					}),
					_: 2
				}, _parent));
				else _push(`<span class="text-[11px] text-slate-400">Menunggu masuk</span>`);
				_push(`</div></td></tr>`);
			});
			_push(`<!--]-->`);
			if (filteredParticipants.value.length === 0) _push(`<tr><td colspan="7" class="py-10 text-center text-slate-400"> Tidak ada peserta ujian yang cocok dengan filter saat ini. </td></tr>`);
			else _push(`<!---->`);
			_push(`</tbody></table></div></div></main></div>`);
			if (showBapModal.value) _push(`<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"><div class="bg-white border border-slate-200 rounded-2xl shadow-xl max-w-lg w-full p-5 space-y-4"><div class="flex items-center justify-between border-b border-slate-100 pb-3"><div><h3 class="text-sm font-bold text-slate-900">Data BAP &amp; Daftar Hadir CBT</h3><p class="text-[11px] text-slate-500">Digunakan pada kop dan lembar tanda tangan PDF Daftar Hadir &amp; BAP.</p></div><button type="button" class="text-slate-400 hover:text-slate-600 text-lg leading-none px-1"> × </button></div><form class="space-y-3 text-xs"><div class="grid grid-cols-1 sm:grid-cols-2 gap-3"><div><label class="block font-semibold text-slate-700 mb-1">Ruang Ujian</label><input${ssrRenderAttr("value", bapForm.value.exam_room)} type="text" maxlength="100" placeholder="Misal: Lab Komputer 1" class="w-full rounded-xl border-slate-200 text-xs"></div><div><label class="block font-semibold text-slate-700 mb-1">Sesi</label><input${ssrRenderAttr("value", bapForm.value.exam_session)} type="text" maxlength="60" placeholder="Misal: Sesi 1 (07.30 - 09.00)" class="w-full rounded-xl border-slate-200 text-xs"></div></div><div class="grid grid-cols-1 sm:grid-cols-2 gap-3"><div><label class="block font-semibold text-slate-700 mb-1">Nama Pengawas Ruang</label><input${ssrRenderAttr("value", bapForm.value.proctor_name)} type="text" maxlength="150" placeholder="Nama lengkap pengawas" class="w-full rounded-xl border-slate-200 text-xs"></div><div><label class="block font-semibold text-slate-700 mb-1">NIP / NUPTK Pengawas</label><input${ssrRenderAttr("value", bapForm.value.proctor_nip)} type="text" maxlength="60" placeholder="Opsional" class="w-full rounded-xl border-slate-200 text-xs"></div></div><div><label class="block font-semibold text-slate-700 mb-1">Proktor / Penanggung Jawab</label><input${ssrRenderAttr("value", bapForm.value.supervisor_name)} type="text" maxlength="150" placeholder="Nama proktor atau ketua panitia ujian" class="w-full rounded-xl border-slate-200 text-xs"></div><div><label class="block font-semibold text-slate-700 mb-1">Catatan Kejadian Selama Ujian</label><textarea rows="3" maxlength="5000" placeholder="Contoh: Jaringan sempat terputus 5 menit pada pukul 08.15, siswa telah melanjutkan ujian dengan lancar." class="w-full rounded-xl border-slate-200 text-xs">${ssrInterpolate(bapForm.value.bap_notes)}</textarea></div><div class="flex items-center justify-end gap-2 pt-2 border-t border-slate-100"><button type="button" class="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 font-semibold"> Batal </button><button type="submit"${ssrIncludeBooleanAttr(bapSaving.value) ? " disabled" : ""} class="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white font-bold">${ssrInterpolate(bapSaving.value ? "Menyimpan..." : "Simpan Data BAP")}</button></div></form></div></div>`);
			else _push(`<!---->`);
			_push(`</div><!--]-->`);
		};
	}
};
var _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Academic/Cbt/Monitor.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
