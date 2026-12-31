import { ref, unref, useSSRContext } from "vue";
import { ssrIncludeBooleanAttr, ssrInterpolate, ssrLooseContain, ssrLooseEqual, ssrRenderAttr, ssrRenderClass, ssrRenderComponent, ssrRenderList } from "vue/server-renderer";
import { Head, useForm } from "@inertiajs/vue3";
import { t as _sfc_main$1 } from "./Sidebar-sUaArL0x.js";
// resources/js/Pages/Academic/Extracurriculars/Index.vue
var _sfc_main = {
	__name: "Index",
	__ssrInlineRender: true,
	props: {
		extracurriculars: Array,
		members: Array,
		students: Array,
		academicYears: Array,
		activeYearId: Number,
		selectedExtId: Number,
		stats: Object,
		flashStatus: String
	},
	setup(__props) {
		const props = __props;
		const activeTab = ref("clubs");
		const showClubModal = ref(false);
		const showMemberModal = ref(false);
		const editingClub = ref(null);
		const filterExtId = ref(props.selectedExtId || "");
		const clubForm = useForm({
			name: "",
			code: "",
			coach_name: "",
			schedule: "",
			location: "",
			description: "",
			is_active: true
		});
		const memberForm = useForm({
			extracurricular_id: "",
			student_profile_id: "",
			academic_year_id: props.activeYearId || "",
			predicate: "Baik",
			notes: ""
		});
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push(ssrRenderComponent(unref(Head), { title: "Modul Ekstrakurikuler & Integrasi e-Raport" }, null, _parent));
			_push(`<div class="min-h-screen bg-slate-50 font-sans text-slate-800 flex">`);
			_push(ssrRenderComponent(_sfc_main$1, { sectionTitle: "Operasional Sekolah" }, null, _parent));
			_push(`<div class="flex-1 lg:pl-64 flex flex-col min-w-0 pt-14 lg:pt-0"><header class="h-auto min-h-16 py-3 border-b border-slate-200 bg-white sticky top-14 lg:top-0 z-20 px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 shadow-sm"><div class="flex items-center gap-3 min-w-0"><div class="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center shrink-0"><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"></path></svg></div><div class="min-w-0"><h1 class="text-base sm:text-lg font-bold text-slate-900 truncate">Ekstrakurikuler Siswa</h1><p class="text-xs text-slate-500 truncate"> Data anggota &amp; predikat otomatis masuk ke cetak e-Raport PDF </p></div></div><div class="flex flex-wrap items-center gap-2"><button type="button" class="px-3 py-2 rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold"> + Tambah Anggota &amp; Nilai </button><button type="button" class="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold"> + Tambah Ekstrakurikuler </button></div></header><main class="flex-1 p-4 sm:p-6 space-y-6 max-w-7xl w-full mx-auto">`);
			if (__props.flashStatus) _push(`<div class="rounded-2xl border border-emerald-200 bg-emerald-50 text-emerald-800 px-4 py-3 text-xs font-bold">${ssrInterpolate(__props.flashStatus)}</div>`);
			else _push(`<!---->`);
			_push(`<div class="grid grid-cols-2 lg:grid-cols-4 gap-4"><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Ekskul</span><div class="text-2xl font-black text-slate-900 mt-1">${ssrInterpolate(__props.stats.total_clubs)}</div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><span class="text-[11px] font-bold uppercase tracking-wider text-emerald-600">Aktif</span><div class="text-2xl font-black text-emerald-700 mt-1">${ssrInterpolate(__props.stats.active_clubs)}</div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><span class="text-[11px] font-bold uppercase tracking-wider text-sky-600">Total Anggota</span><div class="text-2xl font-black text-sky-700 mt-1">${ssrInterpolate(__props.stats.total_members)}</div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><span class="text-[11px] font-bold uppercase tracking-wider text-amber-600">Predikat Sangat Baik</span><div class="text-2xl font-black text-amber-700 mt-1">${ssrInterpolate(__props.stats.very_good_count)}</div></div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-3"><div class="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-bold"><button type="button" class="${ssrRenderClass(["px-3.5 py-1.5 rounded-lg transition", activeTab.value === "clubs" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"])}"> Daftar Ekskul (${ssrInterpolate(__props.extracurriculars.length)}) </button><button type="button" class="${ssrRenderClass(["px-3.5 py-1.5 rounded-lg transition", activeTab.value === "members" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"])}"> Anggota &amp; Predikat (${ssrInterpolate(__props.members.length)}) </button></div>`);
			if (activeTab.value === "members") {
				_push(`<select class="rounded-xl border-slate-200 bg-slate-50 text-xs"><option value=""${ssrIncludeBooleanAttr(Array.isArray(filterExtId.value) ? ssrLooseContain(filterExtId.value, "") : ssrLooseEqual(filterExtId.value, "")) ? " selected" : ""}>Semua Ekstrakurikuler</option><!--[-->`);
				ssrRenderList(__props.extracurriculars, (c) => {
					_push(`<option${ssrRenderAttr("value", c.id)}${ssrIncludeBooleanAttr(Array.isArray(filterExtId.value) ? ssrLooseContain(filterExtId.value, c.id) : ssrLooseEqual(filterExtId.value, c.id)) ? " selected" : ""}>${ssrInterpolate(c.name)}</option>`);
				});
				_push(`<!--]--></select>`);
			} else _push(`<!---->`);
			_push(`</div>`);
			if (activeTab.value === "clubs") {
				_push(`<div class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden"><div class="overflow-x-auto"><table class="w-full text-left border-collapse"><thead class="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200"><tr><th class="py-3 px-4">Nama Ekstrakurikuler</th><th class="py-3 px-4">Pembina</th><th class="py-3 px-4">Jadwal &amp; Lokasi</th><th class="py-3 px-4 text-center">Anggota</th><th class="py-3 px-4 text-center">Status</th><th class="py-3 px-4 text-right">Aksi</th></tr></thead><tbody class="divide-y divide-slate-100 text-xs"><!--[-->`);
				ssrRenderList(__props.extracurriculars, (c) => {
					_push(`<tr class="hover:bg-slate-50/70"><td class="py-3 px-4"><div class="font-bold text-slate-900">${ssrInterpolate(c.name)}</div>`);
					if (c.code) _push(`<div class="text-[11px] font-mono text-slate-400">${ssrInterpolate(c.code)}</div>`);
					else _push(`<!---->`);
					_push(`</td><td class="py-3 px-4 text-slate-700">${ssrInterpolate(c.coach_name || "-")}</td><td class="py-3 px-4 text-slate-600">${ssrInterpolate(c.schedule || "-")}`);
					if (c.location) _push(`<div class="text-[11px] text-slate-400">${ssrInterpolate(c.location)}</div>`);
					else _push(`<!---->`);
					_push(`</td><td class="py-3 px-4 text-center font-bold text-slate-800">${ssrInterpolate(c.members_count)}</td><td class="py-3 px-4 text-center"><span class="${ssrRenderClass(["px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border", c.is_active ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-slate-100 text-slate-500 border-slate-200"])}">${ssrInterpolate(c.is_active ? "Aktif" : "Nonaktif")}</span></td><td class="py-3 px-4 text-right whitespace-nowrap"><div class="inline-flex gap-1.5"><button type="button" class="px-2 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold">+ Anggota</button><button type="button" class="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold">Edit</button><button type="button" class="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold">Hapus</button></div></td></tr>`);
				});
				_push(`<!--]-->`);
				if (!__props.extracurriculars.length) _push(`<tr><td colspan="6" class="py-10 text-center text-slate-400">Belum ada ekstrakurikuler terdaftar.</td></tr>`);
				else _push(`<!---->`);
				_push(`</tbody></table></div></div>`);
			} else {
				_push(`<div class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden"><div class="overflow-x-auto"><table class="w-full text-left border-collapse"><thead class="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200"><tr><th class="py-3 px-4">Siswa &amp; Kelas</th><th class="py-3 px-4">Ekstrakurikuler</th><th class="py-3 px-4">Tahun Ajaran</th><th class="py-3 px-4 text-center">Predikat</th><th class="py-3 px-4">Catatan</th><th class="py-3 px-4 text-right">Aksi</th></tr></thead><tbody class="divide-y divide-slate-100 text-xs"><!--[-->`);
				ssrRenderList(__props.members, (m) => {
					_push(`<tr class="hover:bg-slate-50/70"><td class="py-3 px-4"><div class="font-bold text-slate-900">${ssrInterpolate(m.student_name)}</div><div class="text-[11px] text-slate-500">${ssrInterpolate(m.student_nisn)} • ${ssrInterpolate(m.classroom_name)}</div></td><td class="py-3 px-4 font-semibold text-slate-800">${ssrInterpolate(m.extracurricular_name)}</td><td class="py-3 px-4 text-slate-600">${ssrInterpolate(m.academic_year_label)}</td><td class="py-3 px-4 text-center"><span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">${ssrInterpolate(m.predicate)}</span></td><td class="py-3 px-4 text-slate-600">${ssrInterpolate(m.notes || "-")}</td><td class="py-3 px-4 text-right"><button type="button" class="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold">Hapus</button></td></tr>`);
				});
				_push(`<!--]-->`);
				if (!__props.members.length) _push(`<tr><td colspan="6" class="py-10 text-center text-slate-400">Belum ada anggota ekstrakurikuler tercatat.</td></tr>`);
				else _push(`<!---->`);
				_push(`</tbody></table></div></div>`);
			}
			_push(`</main></div>`);
			if (showClubModal.value) _push(`<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"><div class="bg-white border border-slate-200 rounded-2xl shadow-xl max-w-md w-full p-5 space-y-4"><div class="flex items-center justify-between border-b border-slate-100 pb-3"><h3 class="text-sm font-bold text-slate-900">${ssrInterpolate(editingClub.value ? "Edit Ekstrakurikuler" : "Tambah Ekstrakurikuler")}</h3><button type="button" class="text-slate-400 hover:text-slate-600 text-lg">×</button></div><form class="space-y-3 text-xs"><div><label class="block font-semibold text-slate-700 mb-1">Nama Ekstrakurikuler</label><input${ssrRenderAttr("value", unref(clubForm).name)} type="text" required placeholder="Misal: Pramuka / Futsal / Robotik" class="w-full rounded-xl border-slate-200 text-xs"></div><div class="grid grid-cols-2 gap-3"><div><label class="block font-semibold text-slate-700 mb-1">Kode</label><input${ssrRenderAttr("value", unref(clubForm).code)} type="text" placeholder="PRAMUKA" class="w-full rounded-xl border-slate-200 text-xs"></div><div><label class="block font-semibold text-slate-700 mb-1">Pembina</label><input${ssrRenderAttr("value", unref(clubForm).coach_name)} type="text" class="w-full rounded-xl border-slate-200 text-xs"></div></div><div class="grid grid-cols-2 gap-3"><div><label class="block font-semibold text-slate-700 mb-1">Jadwal</label><input${ssrRenderAttr("value", unref(clubForm).schedule)} type="text" placeholder="Jumat, 15:00" class="w-full rounded-xl border-slate-200 text-xs"></div><div><label class="block font-semibold text-slate-700 mb-1">Lokasi</label><input${ssrRenderAttr("value", unref(clubForm).location)} type="text" placeholder="Lapangan Utama" class="w-full rounded-xl border-slate-200 text-xs"></div></div><label class="inline-flex items-center gap-2 font-semibold text-slate-700"><input${ssrIncludeBooleanAttr(Array.isArray(unref(clubForm).is_active) ? ssrLooseContain(unref(clubForm).is_active, null) : unref(clubForm).is_active) ? " checked" : ""} type="checkbox" class="rounded border-slate-300 text-indigo-600"> Status Aktif </label><div class="flex justify-end gap-2 pt-2"><button type="button" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold">Batal</button><button type="submit"${ssrIncludeBooleanAttr(unref(clubForm).processing) ? " disabled" : ""} class="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold">Simpan</button></div></form></div></div>`);
			else _push(`<!---->`);
			if (showMemberModal.value) {
				_push(`<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"><div class="bg-white border border-slate-200 rounded-2xl shadow-xl max-w-md w-full p-5 space-y-4"><div class="flex items-center justify-between border-b border-slate-100 pb-3"><h3 class="text-sm font-bold text-slate-900">Input Anggota &amp; Predikat</h3><button type="button" class="text-slate-400 hover:text-slate-600 text-lg">×</button></div><form class="space-y-3 text-xs"><div><label class="block font-semibold text-slate-700 mb-1">Ekstrakurikuler</label><select required class="w-full rounded-xl border-slate-200 text-xs"><!--[-->`);
				ssrRenderList(__props.extracurriculars, (c) => {
					_push(`<option${ssrRenderAttr("value", c.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(memberForm).extracurricular_id) ? ssrLooseContain(unref(memberForm).extracurricular_id, c.id) : ssrLooseEqual(unref(memberForm).extracurricular_id, c.id)) ? " selected" : ""}>${ssrInterpolate(c.name)}</option>`);
				});
				_push(`<!--]--></select></div><div><label class="block font-semibold text-slate-700 mb-1">Siswa</label><select required class="w-full rounded-xl border-slate-200 text-xs"><option value=""${ssrIncludeBooleanAttr(Array.isArray(unref(memberForm).student_profile_id) ? ssrLooseContain(unref(memberForm).student_profile_id, "") : ssrLooseEqual(unref(memberForm).student_profile_id, "")) ? " selected" : ""}>-- Pilih Siswa --</option><!--[-->`);
				ssrRenderList(__props.students, (s) => {
					_push(`<option${ssrRenderAttr("value", s.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(memberForm).student_profile_id) ? ssrLooseContain(unref(memberForm).student_profile_id, s.id) : ssrLooseEqual(unref(memberForm).student_profile_id, s.id)) ? " selected" : ""}>${ssrInterpolate(s.name)} (${ssrInterpolate(s.classroom_name)})</option>`);
				});
				_push(`<!--]--></select></div><div class="grid grid-cols-2 gap-3"><div><label class="block font-semibold text-slate-700 mb-1">Tahun Ajaran</label><select class="w-full rounded-xl border-slate-200 text-xs"><option value=""${ssrIncludeBooleanAttr(Array.isArray(unref(memberForm).academic_year_id) ? ssrLooseContain(unref(memberForm).academic_year_id, "") : ssrLooseEqual(unref(memberForm).academic_year_id, "")) ? " selected" : ""}>Semua</option><!--[-->`);
				ssrRenderList(__props.academicYears, (y) => {
					_push(`<option${ssrRenderAttr("value", y.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(memberForm).academic_year_id) ? ssrLooseContain(unref(memberForm).academic_year_id, y.id) : ssrLooseEqual(unref(memberForm).academic_year_id, y.id)) ? " selected" : ""}>${ssrInterpolate(y.name)} (${ssrInterpolate(y.semester)})</option>`);
				});
				_push(`<!--]--></select></div><div><label class="block font-semibold text-slate-700 mb-1">Predikat</label><select class="w-full rounded-xl border-slate-200 text-xs"><option value="Sangat Baik"${ssrIncludeBooleanAttr(Array.isArray(unref(memberForm).predicate) ? ssrLooseContain(unref(memberForm).predicate, "Sangat Baik") : ssrLooseEqual(unref(memberForm).predicate, "Sangat Baik")) ? " selected" : ""}>Sangat Baik</option><option value="Baik"${ssrIncludeBooleanAttr(Array.isArray(unref(memberForm).predicate) ? ssrLooseContain(unref(memberForm).predicate, "Baik") : ssrLooseEqual(unref(memberForm).predicate, "Baik")) ? " selected" : ""}>Baik</option><option value="Cukup"${ssrIncludeBooleanAttr(Array.isArray(unref(memberForm).predicate) ? ssrLooseContain(unref(memberForm).predicate, "Cukup") : ssrLooseEqual(unref(memberForm).predicate, "Cukup")) ? " selected" : ""}>Cukup</option><option value="Kurang"${ssrIncludeBooleanAttr(Array.isArray(unref(memberForm).predicate) ? ssrLooseContain(unref(memberForm).predicate, "Kurang") : ssrLooseEqual(unref(memberForm).predicate, "Kurang")) ? " selected" : ""}>Kurang</option></select></div></div><div><label class="block font-semibold text-slate-700 mb-1">Catatan (Muncul di e-Raport)</label><input${ssrRenderAttr("value", unref(memberForm).notes)} type="text" placeholder="Misal: Aktif sebagai koordinator lomba" class="w-full rounded-xl border-slate-200 text-xs"></div><div class="flex justify-end gap-2 pt-2"><button type="button" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold">Batal</button><button type="submit"${ssrIncludeBooleanAttr(unref(memberForm).processing) ? " disabled" : ""} class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold">Simpan</button></div></form></div></div>`);
			} else _push(`<!---->`);
			_push(`</div><!--]-->`);
		};
	}
};
var _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Academic/Extracurriculars/Index.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
