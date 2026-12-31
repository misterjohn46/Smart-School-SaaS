import { createTextVNode, ref, unref, useSSRContext, withCtx } from "vue";
import { ssrIncludeBooleanAttr, ssrInterpolate, ssrLooseContain, ssrLooseEqual, ssrRenderAttr, ssrRenderClass, ssrRenderComponent, ssrRenderList } from "vue/server-renderer";
import { Head, Link, useForm } from "@inertiajs/vue3";
import { t as _sfc_main$1 } from "./Sidebar-sUaArL0x.js";
// resources/js/Pages/Counseling/Sessions/Index.vue
var _sfc_main = {
	__name: "Index",
	__ssrInlineRender: true,
	props: {
		sessions: Array,
		assessments: Array,
		students: Array,
		classrooms: Array,
		filters: Object,
		stats: Object,
		flashStatus: String
	},
	setup(__props) {
		const props = __props;
		const activeTab = ref("sessions");
		const showSessionModal = ref(false);
		const showAssessmentModal = ref(false);
		const editingSession = ref(null);
		const editingAssessment = ref(null);
		ref("");
		const pdfError = ref("");
		const filterState = ref({
			session_type: props.filters?.session_type || "",
			status: props.filters?.status || "",
			search: props.filters?.search || ""
		});
		const sessionForm = useForm({
			student_profile_id: "",
			session_type: "individu",
			session_date: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
			start_time: "09:00",
			location: "Ruang BK",
			participants_summary: "",
			topic: "",
			summary: "",
			recommendations: "",
			follow_up_date: "",
			is_confidential: true,
			status: "scheduled"
		});
		const assessmentForm = useForm({
			student_profile_id: "",
			assessment_date: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
			assessment_tool: "RIASEC / Holland",
			dominant_code: "",
			scores: {
				R: 0,
				I: 0,
				A: 0,
				S: 0,
				E: 0,
				C: 0
			},
			interests: "",
			talents: "",
			career_recommendations: "",
			notes: ""
		});
		const riasecLabels = {
			R: "Realistic",
			I: "Investigative",
			A: "Artistic",
			S: "Social",
			E: "Enterprising",
			C: "Conventional"
		};
		const typeBadge = (t) => {
			switch (t) {
				case "karir": return "bg-indigo-50 text-indigo-700 border-indigo-200";
				case "kelompok": return "bg-sky-50 text-sky-700 border-sky-200";
				case "akademik": return "bg-emerald-50 text-emerald-700 border-emerald-200";
				case "sosial": return "bg-amber-50 text-amber-800 border-amber-200";
				default: return "bg-slate-100 text-slate-700 border-slate-200";
			}
		};
		const statusBadge = (s) => {
			switch (s) {
				case "completed": return "bg-emerald-50 text-emerald-700 border-emerald-200";
				case "follow_up": return "bg-amber-50 text-amber-800 border-amber-200";
				case "cancelled": return "bg-rose-50 text-rose-700 border-rose-200";
				default: return "bg-sky-50 text-sky-700 border-sky-200";
			}
		};
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push(ssrRenderComponent(unref(Head), { title: "Sesi Konseling & Asesmen Minat Bakat (BK)" }, null, _parent));
			_push(`<div class="min-h-screen bg-slate-50 font-sans text-slate-800 flex">`);
			_push(ssrRenderComponent(_sfc_main$1, { sectionTitle: "Operasional Sekolah" }, null, _parent));
			_push(`<div class="flex-1 lg:pl-64 flex flex-col min-w-0 pt-14 lg:pt-0"><header class="h-auto min-h-16 py-3 border-b border-slate-200 bg-white sticky top-14 lg:top-0 z-20 px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 shadow-sm"><div class="flex items-center gap-3 min-w-0"><div class="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-700 flex items-center justify-center shrink-0"><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"></path></svg></div><div class="min-w-0"><h1 class="text-base sm:text-lg font-bold text-slate-900 truncate"> Layanan Bimbingan Konseling &amp; Minat Bakat </h1><p class="text-xs text-slate-500 truncate"> Sesi konseling individu, kelompok, karir, dan profil minat bakat (RIASEC) siswa </p></div></div><div class="flex flex-wrap items-center gap-2">`);
			_push(ssrRenderComponent(unref(Link), {
				href: _ctx.route("counseling.violations.index"),
				class: "px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(` Pelanggaran &amp; SP `);
					else return [createTextVNode(" Pelanggaran & SP ")];
				}),
				_: 1
			}, _parent));
			_push(`<button type="button" class="px-3 py-2 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold"> + Asesmen Minat Bakat </button><button type="button" class="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold"> + Catat Sesi Konseling </button></div></header><main class="flex-1 p-4 sm:p-6 space-y-6 max-w-7xl w-full mx-auto">`);
			if (__props.flashStatus) _push(`<div class="rounded-2xl border border-emerald-200 bg-emerald-50 text-emerald-800 px-4 py-3 text-xs font-bold">${ssrInterpolate(__props.flashStatus)}</div>`);
			else _push(`<!---->`);
			if (pdfError.value) _push(`<div class="rounded-2xl border border-rose-200 bg-rose-50 text-rose-800 px-4 py-3 text-xs font-bold">${ssrInterpolate(pdfError.value)}</div>`);
			else _push(`<!---->`);
			_push(`<div class="grid grid-cols-2 lg:grid-cols-5 gap-4"><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Sesi BK</span><div class="text-2xl font-black text-slate-900 mt-1">${ssrInterpolate(__props.stats.total_sessions)}</div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><span class="text-[11px] font-bold uppercase tracking-wider text-emerald-600">Selesai</span><div class="text-2xl font-black text-emerald-700 mt-1">${ssrInterpolate(__props.stats.completed_sessions)}</div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><span class="text-[11px] font-bold uppercase tracking-wider text-amber-600">Perlu Tindak Lanjut</span><div class="text-2xl font-black text-amber-700 mt-1">${ssrInterpolate(__props.stats.follow_up_sessions)}</div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><span class="text-[11px] font-bold uppercase tracking-wider text-indigo-600">Konseling Karir</span><div class="text-2xl font-black text-indigo-700 mt-1">${ssrInterpolate(__props.stats.career_sessions)}</div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm col-span-2 lg:col-span-1"><span class="text-[11px] font-bold uppercase tracking-wider text-sky-600">Asesmen Bakat</span><div class="text-2xl font-black text-sky-700 mt-1">${ssrInterpolate(__props.stats.total_assessments)}</div></div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-3"><div class="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-bold"><button type="button" class="${ssrRenderClass(["px-3.5 py-1.5 rounded-lg transition", activeTab.value === "sessions" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"])}"> Sesi Konseling (${ssrInterpolate(__props.sessions.length)}) </button><button type="button" class="${ssrRenderClass(["px-3.5 py-1.5 rounded-lg transition", activeTab.value === "assessments" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"])}"> Asesmen Minat &amp; Bakat (${ssrInterpolate(__props.assessments.length)}) </button></div><form class="flex flex-wrap items-center gap-2 text-xs">`);
			if (activeTab.value === "sessions") _push(`<select class="rounded-xl border-slate-200 bg-slate-50 text-xs"><option value=""${ssrIncludeBooleanAttr(Array.isArray(filterState.value.session_type) ? ssrLooseContain(filterState.value.session_type, "") : ssrLooseEqual(filterState.value.session_type, "")) ? " selected" : ""}>Semua Jenis</option><option value="individu"${ssrIncludeBooleanAttr(Array.isArray(filterState.value.session_type) ? ssrLooseContain(filterState.value.session_type, "individu") : ssrLooseEqual(filterState.value.session_type, "individu")) ? " selected" : ""}>Individu</option><option value="kelompok"${ssrIncludeBooleanAttr(Array.isArray(filterState.value.session_type) ? ssrLooseContain(filterState.value.session_type, "kelompok") : ssrLooseEqual(filterState.value.session_type, "kelompok")) ? " selected" : ""}>Kelompok</option><option value="karir"${ssrIncludeBooleanAttr(Array.isArray(filterState.value.session_type) ? ssrLooseContain(filterState.value.session_type, "karir") : ssrLooseEqual(filterState.value.session_type, "karir")) ? " selected" : ""}>Karir</option><option value="akademik"${ssrIncludeBooleanAttr(Array.isArray(filterState.value.session_type) ? ssrLooseContain(filterState.value.session_type, "akademik") : ssrLooseEqual(filterState.value.session_type, "akademik")) ? " selected" : ""}>Akademik</option><option value="sosial"${ssrIncludeBooleanAttr(Array.isArray(filterState.value.session_type) ? ssrLooseContain(filterState.value.session_type, "sosial") : ssrLooseEqual(filterState.value.session_type, "sosial")) ? " selected" : ""}>Sosial</option></select>`);
			else _push(`<!---->`);
			if (activeTab.value === "sessions") _push(`<select class="rounded-xl border-slate-200 bg-slate-50 text-xs"><option value=""${ssrIncludeBooleanAttr(Array.isArray(filterState.value.status) ? ssrLooseContain(filterState.value.status, "") : ssrLooseEqual(filterState.value.status, "")) ? " selected" : ""}>Semua Status</option><option value="scheduled"${ssrIncludeBooleanAttr(Array.isArray(filterState.value.status) ? ssrLooseContain(filterState.value.status, "scheduled") : ssrLooseEqual(filterState.value.status, "scheduled")) ? " selected" : ""}>Terjadwal</option><option value="completed"${ssrIncludeBooleanAttr(Array.isArray(filterState.value.status) ? ssrLooseContain(filterState.value.status, "completed") : ssrLooseEqual(filterState.value.status, "completed")) ? " selected" : ""}>Selesai</option><option value="follow_up"${ssrIncludeBooleanAttr(Array.isArray(filterState.value.status) ? ssrLooseContain(filterState.value.status, "follow_up") : ssrLooseEqual(filterState.value.status, "follow_up")) ? " selected" : ""}>Tindak Lanjut</option><option value="cancelled"${ssrIncludeBooleanAttr(Array.isArray(filterState.value.status) ? ssrLooseContain(filterState.value.status, "cancelled") : ssrLooseEqual(filterState.value.status, "cancelled")) ? " selected" : ""}>Dibatalkan</option></select>`);
			else _push(`<!---->`);
			_push(`<input${ssrRenderAttr("value", filterState.value.search)} type="text" placeholder="Cari siswa / topik..." class="rounded-xl border-slate-200 bg-slate-50 text-xs w-48"><button type="submit" class="px-3 py-2 rounded-xl bg-slate-900 text-white font-bold">Cari</button></form></div>`);
			if (activeTab.value === "sessions") {
				_push(`<div class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden"><div class="overflow-x-auto"><table class="w-full text-left border-collapse"><thead class="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200"><tr><th class="py-3 px-4">Tanggal &amp; Nomor</th><th class="py-3 px-4">Jenis</th><th class="py-3 px-4">Siswa / Peserta</th><th class="py-3 px-4">Topik &amp; Ringkasan</th><th class="py-3 px-4 text-center">Status</th><th class="py-3 px-4 text-right">Aksi</th></tr></thead><tbody class="divide-y divide-slate-100 text-xs"><!--[-->`);
				ssrRenderList(__props.sessions, (row) => {
					_push(`<tr class="hover:bg-slate-50/70"><td class="py-3 px-4 whitespace-nowrap"><div class="font-bold text-slate-900">${ssrInterpolate(row.session_date)}</div><div class="font-mono text-[11px] text-slate-500">${ssrInterpolate(row.session_number)}</div></td><td class="py-3 px-4"><span class="${ssrRenderClass(["inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border", typeBadge(row.session_type)])}">${ssrInterpolate(row.session_type)}</span></td><td class="py-3 px-4"><div class="font-bold text-slate-900">${ssrInterpolate(row.student_name || row.participants_summary || "Kelompok")}</div>`);
					if (row.classroom_name) _push(`<div class="text-[11px] text-slate-500">${ssrInterpolate(row.student_nisn)} • ${ssrInterpolate(row.classroom_name)}</div>`);
					else _push(`<!---->`);
					_push(`</td><td class="py-3 px-4 max-w-xs"><div class="font-semibold text-slate-800">${ssrInterpolate(row.topic)}</div><div class="text-[11px] text-slate-500 truncate">${ssrInterpolate(row.summary)}</div></td><td class="py-3 px-4 text-center"><span class="${ssrRenderClass(["inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border", statusBadge(row.status)])}">${ssrInterpolate(row.status.replace("_", " "))}</span></td><td class="py-3 px-4 text-right whitespace-nowrap"><div class="inline-flex gap-1.5"><button type="button" class="px-2 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold">PDF</button><button type="button" class="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold">Edit</button><button type="button" class="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold">Hapus</button></div></td></tr>`);
				});
				_push(`<!--]-->`);
				if (!__props.sessions.length) _push(`<tr><td colspan="6" class="py-10 text-center text-slate-400">Belum ada catatan sesi konseling.</td></tr>`);
				else _push(`<!---->`);
				_push(`</tbody></table></div></div>`);
			} else {
				_push(`<div class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden"><div class="overflow-x-auto"><table class="w-full text-left border-collapse"><thead class="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200"><tr><th class="py-3 px-4">Tanggal</th><th class="py-3 px-4">Siswa &amp; Kelas</th><th class="py-3 px-4">Instrumen</th><th class="py-3 px-4 text-center">Kode Dominan</th><th class="py-3 px-4">Rekomendasi Karir</th><th class="py-3 px-4 text-right">Aksi</th></tr></thead><tbody class="divide-y divide-slate-100 text-xs"><!--[-->`);
				ssrRenderList(__props.assessments, (row) => {
					_push(`<tr class="hover:bg-slate-50/70"><td class="py-3 px-4 whitespace-nowrap font-semibold text-slate-700">${ssrInterpolate(row.assessment_date)}</td><td class="py-3 px-4"><div class="font-bold text-slate-900">${ssrInterpolate(row.student_name)}</div><div class="text-[11px] text-slate-500">${ssrInterpolate(row.student_nisn)} • ${ssrInterpolate(row.classroom_name)}</div></td><td class="py-3 px-4 text-slate-700">${ssrInterpolate(row.assessment_tool)}</td><td class="py-3 px-4 text-center"><span class="inline-flex px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 font-mono font-bold text-[11px]">${ssrInterpolate(row.dominant_code || "-")}</span></td><td class="py-3 px-4 max-w-xs truncate text-slate-600">${ssrInterpolate(row.career_recommendations || "-")}</td><td class="py-3 px-4 text-right whitespace-nowrap"><div class="inline-flex gap-1.5"><button type="button" class="px-2 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold">PDF</button><button type="button" class="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold">Edit</button><button type="button" class="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold">Hapus</button></div></td></tr>`);
				});
				_push(`<!--]-->`);
				if (!__props.assessments.length) _push(`<tr><td colspan="6" class="py-10 text-center text-slate-400">Belum ada data asesmen minat &amp; bakat siswa.</td></tr>`);
				else _push(`<!---->`);
				_push(`</tbody></table></div></div>`);
			}
			_push(`</main></div>`);
			if (showSessionModal.value) {
				_push(`<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"><div class="bg-white border border-slate-200 rounded-2xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-5 space-y-4"><div class="flex items-center justify-between border-b border-slate-100 pb-3"><h3 class="text-sm font-bold text-slate-900">${ssrInterpolate(editingSession.value ? "Edit Sesi Konseling" : "Catat Sesi Konseling Baru")}</h3><button type="button" class="text-slate-400 hover:text-slate-600 text-lg">×</button></div><form class="space-y-3 text-xs"><div class="grid grid-cols-2 gap-3"><div><label class="block font-semibold text-slate-700 mb-1">Jenis Layanan</label><select class="w-full rounded-xl border-slate-200 text-xs"><option value="individu"${ssrIncludeBooleanAttr(Array.isArray(unref(sessionForm).session_type) ? ssrLooseContain(unref(sessionForm).session_type, "individu") : ssrLooseEqual(unref(sessionForm).session_type, "individu")) ? " selected" : ""}>Individu</option><option value="kelompok"${ssrIncludeBooleanAttr(Array.isArray(unref(sessionForm).session_type) ? ssrLooseContain(unref(sessionForm).session_type, "kelompok") : ssrLooseEqual(unref(sessionForm).session_type, "kelompok")) ? " selected" : ""}>Kelompok</option><option value="karir"${ssrIncludeBooleanAttr(Array.isArray(unref(sessionForm).session_type) ? ssrLooseContain(unref(sessionForm).session_type, "karir") : ssrLooseEqual(unref(sessionForm).session_type, "karir")) ? " selected" : ""}>Karir</option><option value="akademik"${ssrIncludeBooleanAttr(Array.isArray(unref(sessionForm).session_type) ? ssrLooseContain(unref(sessionForm).session_type, "akademik") : ssrLooseEqual(unref(sessionForm).session_type, "akademik")) ? " selected" : ""}>Akademik</option><option value="sosial"${ssrIncludeBooleanAttr(Array.isArray(unref(sessionForm).session_type) ? ssrLooseContain(unref(sessionForm).session_type, "sosial") : ssrLooseEqual(unref(sessionForm).session_type, "sosial")) ? " selected" : ""}>Sosial</option></select></div><div><label class="block font-semibold text-slate-700 mb-1">Status</label><select class="w-full rounded-xl border-slate-200 text-xs"><option value="scheduled"${ssrIncludeBooleanAttr(Array.isArray(unref(sessionForm).status) ? ssrLooseContain(unref(sessionForm).status, "scheduled") : ssrLooseEqual(unref(sessionForm).status, "scheduled")) ? " selected" : ""}>Terjadwal</option><option value="completed"${ssrIncludeBooleanAttr(Array.isArray(unref(sessionForm).status) ? ssrLooseContain(unref(sessionForm).status, "completed") : ssrLooseEqual(unref(sessionForm).status, "completed")) ? " selected" : ""}>Selesai</option><option value="follow_up"${ssrIncludeBooleanAttr(Array.isArray(unref(sessionForm).status) ? ssrLooseContain(unref(sessionForm).status, "follow_up") : ssrLooseEqual(unref(sessionForm).status, "follow_up")) ? " selected" : ""}>Perlu Tindak Lanjut</option><option value="cancelled"${ssrIncludeBooleanAttr(Array.isArray(unref(sessionForm).status) ? ssrLooseContain(unref(sessionForm).status, "cancelled") : ssrLooseEqual(unref(sessionForm).status, "cancelled")) ? " selected" : ""}>Dibatalkan</option></select></div></div><div class="grid grid-cols-2 gap-3"><div><label class="block font-semibold text-slate-700 mb-1">Tanggal</label><input${ssrRenderAttr("value", unref(sessionForm).session_date)} type="date" required class="w-full rounded-xl border-slate-200 text-xs"></div><div><label class="block font-semibold text-slate-700 mb-1">Jam Mulai</label><input${ssrRenderAttr("value", unref(sessionForm).start_time)} type="text" placeholder="09:00" class="w-full rounded-xl border-slate-200 text-xs"></div></div><div><label class="block font-semibold text-slate-700 mb-1">Siswa (Kosongkan jika kelompok)</label><select class="w-full rounded-xl border-slate-200 text-xs"><option value=""${ssrIncludeBooleanAttr(Array.isArray(unref(sessionForm).student_profile_id) ? ssrLooseContain(unref(sessionForm).student_profile_id, "") : ssrLooseEqual(unref(sessionForm).student_profile_id, "")) ? " selected" : ""}>-- Kelompok / Umum --</option><!--[-->`);
				ssrRenderList(__props.students, (s) => {
					_push(`<option${ssrRenderAttr("value", s.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(sessionForm).student_profile_id) ? ssrLooseContain(unref(sessionForm).student_profile_id, s.id) : ssrLooseEqual(unref(sessionForm).student_profile_id, s.id)) ? " selected" : ""}>${ssrInterpolate(s.name)} (${ssrInterpolate(s.classroom_name)})</option>`);
				});
				_push(`<!--]--></select></div><div><label class="block font-semibold text-slate-700 mb-1">Ringkasan Peserta Kelompok (Opsional)</label><input${ssrRenderAttr("value", unref(sessionForm).participants_summary)} type="text" placeholder="Misal: Kelas XII RPL 1 (12 siswa)" class="w-full rounded-xl border-slate-200 text-xs"></div><div><label class="block font-semibold text-slate-700 mb-1">Topik Konseling</label><input${ssrRenderAttr("value", unref(sessionForm).topic)} type="text" required placeholder="Misal: Perencanaan karir pasca lulus" class="w-full rounded-xl border-slate-200 text-xs"></div><div><label class="block font-semibold text-slate-700 mb-1">Ringkasan / Hasil Konseling</label><textarea rows="3" required class="w-full rounded-xl border-slate-200 text-xs">${ssrInterpolate(unref(sessionForm).summary)}</textarea></div><div><label class="block font-semibold text-slate-700 mb-1">Rekomendasi &amp; Tindak Lanjut</label><textarea rows="2" class="w-full rounded-xl border-slate-200 text-xs">${ssrInterpolate(unref(sessionForm).recommendations)}</textarea></div><div class="grid grid-cols-2 gap-3 items-center"><div><label class="block font-semibold text-slate-700 mb-1">Jadwal Tindak Lanjut</label><input${ssrRenderAttr("value", unref(sessionForm).follow_up_date)} type="date" class="w-full rounded-xl border-slate-200 text-xs"></div><label class="inline-flex items-center gap-2 font-semibold text-slate-700 mt-5"><input${ssrIncludeBooleanAttr(Array.isArray(unref(sessionForm).is_confidential) ? ssrLooseContain(unref(sessionForm).is_confidential, null) : unref(sessionForm).is_confidential) ? " checked" : ""} type="checkbox" class="rounded border-slate-300 text-indigo-600"> Bersifat Rahasia </label></div><div class="flex justify-end gap-2 pt-2 border-t border-slate-100"><button type="button" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold">Batal</button><button type="submit"${ssrIncludeBooleanAttr(unref(sessionForm).processing) ? " disabled" : ""} class="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold">Simpan</button></div></form></div></div>`);
			} else _push(`<!---->`);
			if (showAssessmentModal.value) {
				_push(`<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"><div class="bg-white border border-slate-200 rounded-2xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-5 space-y-4"><div class="flex items-center justify-between border-b border-slate-100 pb-3"><h3 class="text-sm font-bold text-slate-900">${ssrInterpolate(editingAssessment.value ? "Edit Asesmen Minat & Bakat" : "Input Asesmen Minat & Bakat")}</h3><button type="button" class="text-slate-400 hover:text-slate-600 text-lg">×</button></div><form class="space-y-3 text-xs"><div><label class="block font-semibold text-slate-700 mb-1">Siswa</label><select required class="w-full rounded-xl border-slate-200 text-xs"><option value=""${ssrIncludeBooleanAttr(Array.isArray(unref(assessmentForm).student_profile_id) ? ssrLooseContain(unref(assessmentForm).student_profile_id, "") : ssrLooseEqual(unref(assessmentForm).student_profile_id, "")) ? " selected" : ""}>-- Pilih Siswa --</option><!--[-->`);
				ssrRenderList(__props.students, (s) => {
					_push(`<option${ssrRenderAttr("value", s.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(assessmentForm).student_profile_id) ? ssrLooseContain(unref(assessmentForm).student_profile_id, s.id) : ssrLooseEqual(unref(assessmentForm).student_profile_id, s.id)) ? " selected" : ""}>${ssrInterpolate(s.name)} (${ssrInterpolate(s.classroom_name)})</option>`);
				});
				_push(`<!--]--></select></div><div class="grid grid-cols-2 gap-3"><div><label class="block font-semibold text-slate-700 mb-1">Tanggal Asesmen</label><input${ssrRenderAttr("value", unref(assessmentForm).assessment_date)} type="date" required class="w-full rounded-xl border-slate-200 text-xs"></div><div><label class="block font-semibold text-slate-700 mb-1">Instrumen Tes</label><input${ssrRenderAttr("value", unref(assessmentForm).assessment_tool)} type="text" required class="w-full rounded-xl border-slate-200 text-xs"></div></div><div><label class="block font-semibold text-slate-700 mb-1.5">Skor Dimensi RIASEC (0–100) — Kode Dominan Otomatis</label><div class="grid grid-cols-3 gap-2"><!--[-->`);
				ssrRenderList(riasecLabels, (label, code) => {
					_push(`<div class="bg-slate-50 border border-slate-200 rounded-xl p-2"><label class="block text-[10px] font-bold text-slate-500">${ssrInterpolate(code)} · ${ssrInterpolate(label)}</label><input${ssrRenderAttr("value", unref(assessmentForm).scores[code])} type="number" min="0" max="100" class="w-full mt-1 rounded-lg border-slate-200 text-xs font-bold"></div>`);
				});
				_push(`<!--]--></div></div><div><label class="block font-semibold text-slate-700 mb-1">Minat Utama</label><input${ssrRenderAttr("value", unref(assessmentForm).interests)} type="text" placeholder="Misal: Teknologi, Desain, Public Speaking" class="w-full rounded-xl border-slate-200 text-xs"></div><div><label class="block font-semibold text-slate-700 mb-1">Bakat Menonjol</label><input${ssrRenderAttr("value", unref(assessmentForm).talents)} type="text" placeholder="Misal: Logika pemrograman, komunikasi" class="w-full rounded-xl border-slate-200 text-xs"></div><div><label class="block font-semibold text-slate-700 mb-1">Rekomendasi Jurusan / Karir</label><textarea rows="2" class="w-full rounded-xl border-slate-200 text-xs">${ssrInterpolate(unref(assessmentForm).career_recommendations)}</textarea></div><div><label class="block font-semibold text-slate-700 mb-1">Catatan Guru BK</label><textarea rows="2" class="w-full rounded-xl border-slate-200 text-xs">${ssrInterpolate(unref(assessmentForm).notes)}</textarea></div><div class="flex justify-end gap-2 pt-2 border-t border-slate-100"><button type="button" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold">Batal</button><button type="submit"${ssrIncludeBooleanAttr(unref(assessmentForm).processing) ? " disabled" : ""} class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold">Simpan Asesmen</button></div></form></div></div>`);
			} else _push(`<!---->`);
			_push(`</div><!--]-->`);
		};
	}
};
var _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Counseling/Sessions/Index.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
