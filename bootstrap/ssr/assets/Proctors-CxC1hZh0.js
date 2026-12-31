import { computed, createTextVNode, ref, unref, useSSRContext, withCtx } from "vue";
import { ssrIncludeBooleanAttr, ssrInterpolate, ssrLooseContain, ssrLooseEqual, ssrRenderAttr, ssrRenderClass, ssrRenderComponent, ssrRenderList } from "vue/server-renderer";
import { Head, Link, useForm, usePage } from "@inertiajs/vue3";
import { t as _sfc_main$1 } from "./Sidebar-sUaArL0x.js";
// resources/js/Pages/Academic/Cbt/Proctors.vue
var _sfc_main = {
	__name: "Proctors",
	__ssrInlineRender: true,
	props: {
		schedules: Object,
		teachers: {
			type: Array,
			default: () => []
		},
		cbtExams: {
			type: Array,
			default: () => []
		},
		stats: Object,
		filters: Object,
		flashStatus: String
	},
	setup(__props) {
		const page = usePage();
		const canManage = computed(() => Boolean(page.props.auth?.user?.isAdmin));
		const props = __props;
		const filterForm = ref({
			date: props.filters?.date || "",
			search: props.filters?.search || ""
		});
		const statusBadge = (status) => {
			const map = {
				scheduled: {
					label: "Terjadwal",
					cls: "bg-slate-100 text-slate-700 border-slate-200"
				},
				active: {
					label: "Berlangsung",
					cls: "bg-sky-50 text-sky-700 border-sky-200"
				},
				completed: {
					label: "Selesai",
					cls: "bg-emerald-50 text-emerald-700 border-emerald-200"
				},
				cancelled: {
					label: "Dibatalkan",
					cls: "bg-rose-50 text-rose-700 border-rose-200"
				}
			};
			return map[status] || map.scheduled;
		};
		const showCreateModal = ref(false);
		const createForm = useForm({
			cbt_exam_id: "",
			exam_name: "",
			room_name: "Ruang 01",
			session_label: "Sesi 1",
			exam_date: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
			start_time: "07:30",
			end_time: "09:00",
			proctor_one_user_id: "",
			proctor_two_user_id: "",
			notes: "",
			notify_wa: true
		});
		const replaceTarget = ref(null);
		const replaceForm = useForm({
			slot: "1",
			new_proctor_user_id: ""
		});
		const monitorUrl = (examId) => {
			const found = props.cbtExams.find((e) => Number(e.id) === Number(examId));
			return found ? route("academic.cbt.exams.monitor", found.obfuscated_id) : null;
		};
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push(ssrRenderComponent(unref(Head), { title: "Jadwal Pengawas Ujian" }, null, _parent));
			_push(`<div class="min-h-screen bg-slate-50 font-sans text-slate-800 flex">`);
			_push(ssrRenderComponent(_sfc_main$1, { sectionTitle: "Operasional Sekolah" }, null, _parent));
			_push(`<div class="flex-1 lg:pl-64 flex flex-col min-w-0"><header class="h-auto min-h-16 py-3 border-b border-slate-200 bg-white sticky top-0 z-30 px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 shadow-sm"><div class="flex items-center gap-3"><div class="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100 flex items-center justify-center shrink-0"><svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"></path></svg></div><div><h1 class="text-lg font-bold text-slate-900 leading-tight">Jadwal Pengawas Ujian</h1><p class="text-xs text-slate-500">Penjadwalan khusus PTS/PAS/US/ANBK dengan deteksi bentrok ruang &amp; pengawas otomatis.</p></div></div><div class="flex flex-wrap items-center gap-2"><a${ssrRenderAttr("href", _ctx.route("academic.cbt.proctors.export-pdf"))} target="_blank" class="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold"> Cetak PDF Jadwal </a>`);
			if (canManage.value) _push(`<button type="button" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm"> + Tambah Jadwal Pengawas </button>`);
			else _push(`<!---->`);
			_push(`</div></header><main class="flex-1 p-4 sm:p-6 space-y-6 max-w-7xl w-full mx-auto">`);
			if (__props.flashStatus) _push(`<div class="rounded-2xl border border-emerald-200 bg-emerald-50 text-emerald-800 px-4 py-3 text-xs font-bold">${ssrInterpolate(__props.flashStatus)}</div>`);
			else _push(`<!---->`);
			_push(`<div class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4"><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Total Jadwal</div><div class="text-2xl font-bold text-slate-900 mt-1">${ssrInterpolate(__props.stats.total)}</div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Sesi Hari Ini</div><div class="text-2xl font-bold text-indigo-600 mt-1">${ssrInterpolate(__props.stats.today)}</div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Pengawas 1 Hadir</div><div class="text-2xl font-bold text-sky-600 mt-1">${ssrInterpolate(__props.stats.present_count)}</div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Selesai</div><div class="text-2xl font-bold text-emerald-600 mt-1">${ssrInterpolate(__props.stats.completed)}</div></div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><form class="flex flex-wrap items-center gap-2 text-xs"><input${ssrRenderAttr("value", filterForm.value.date)} type="date" class="rounded-xl border-slate-300 text-xs"><input${ssrRenderAttr("value", filterForm.value.search)} type="text" placeholder="Cari ujian, ruang, atau nama pengawas..." class="rounded-xl border-slate-300 text-xs flex-1 min-w-[200px]"><button type="submit" class="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold">Filter</button></form></div><div class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden"><div class="overflow-x-auto"><table class="w-full text-left border-collapse"><thead class="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200"><tr><th class="py-3 px-4">Tanggal &amp; Jam</th><th class="py-3 px-4">Ruang &amp; Ujian</th><th class="py-3 px-4">Pengawas 1</th><th class="py-3 px-4">Pengawas 2</th><th class="py-3 px-4 text-center">Status</th><th class="py-3 px-4 text-right">Aksi</th></tr></thead><tbody class="divide-y divide-slate-100 text-xs"><!--[-->`);
			ssrRenderList(__props.schedules.data, (s) => {
				_push(`<tr class="hover:bg-slate-50/70"><td class="py-3 px-4 whitespace-nowrap"><div class="font-bold text-slate-900">${ssrInterpolate(s.exam_date?.slice(0, 10))}</div><div class="font-mono text-[11px] text-slate-500">${ssrInterpolate(s.start_time)} - ${ssrInterpolate(s.end_time)} • ${ssrInterpolate(s.session_label)}</div></td><td class="py-3 px-4"><div class="font-bold text-indigo-700">${ssrInterpolate(s.room_name)}</div><div class="text-[11px] text-slate-700">${ssrInterpolate(s.exam_name)}</div></td><td class="py-3 px-4"><div class="flex items-center gap-1.5"><span class="font-semibold text-slate-800">${ssrInterpolate(s.proctor_one?.name || "-")}</span><button type="button" class="${ssrRenderClass(["px-1.5 py-0.5 rounded text-[10px] font-bold border", s.proctor_one_present ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-slate-100 text-slate-500 border-slate-200"])}">${ssrInterpolate(s.proctor_one_present ? "Hadir" : "Absen?")}</button></div></td><td class="py-3 px-4">`);
				if (s.proctor_two) _push(`<div class="flex items-center gap-1.5"><span class="font-semibold text-slate-800">${ssrInterpolate(s.proctor_two.name)}</span><button type="button" class="${ssrRenderClass(["px-1.5 py-0.5 rounded text-[10px] font-bold border", s.proctor_two_present ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-slate-100 text-slate-500 border-slate-200"])}">${ssrInterpolate(s.proctor_two_present ? "Hadir" : "Absen?")}</button></div>`);
				else _push(`<span class="text-slate-400">-</span>`);
				_push(`</td><td class="py-3 px-4 text-center"><span class="${ssrRenderClass(["px-2.5 py-0.5 rounded-full text-[10px] font-bold border", statusBadge(s.status).cls])}">${ssrInterpolate(statusBadge(s.status).label)}</span></td><td class="py-3 px-4 text-right whitespace-nowrap space-x-1.5">`);
				if (s.cbt_exam_id && monitorUrl(s.cbt_exam_id)) _push(ssrRenderComponent(unref(Link), {
					href: monitorUrl(s.cbt_exam_id),
					class: "px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 font-bold"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(`Monitor`);
						else return [createTextVNode("Monitor")];
					}),
					_: 2
				}, _parent));
				else _push(`<!---->`);
				if (canManage.value) _push(`<button type="button" class="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold">Ganti</button>`);
				else _push(`<!---->`);
				if (canManage.value) _push(`<button type="button" class="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold">Hapus</button>`);
				else _push(`<!---->`);
				_push(`</td></tr>`);
			});
			_push(`<!--]-->`);
			if (!__props.schedules.data.length) _push(`<tr><td colspan="6" class="py-12 text-center text-slate-400">Belum ada jadwal pengawas ujian terdaftar.</td></tr>`);
			else _push(`<!---->`);
			_push(`</tbody></table></div></div></main></div>`);
			if (showCreateModal.value) {
				_push(`<div class="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"><div class="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-xl max-h-[90vh] overflow-y-auto p-6 space-y-4"><div class="flex items-center justify-between border-b border-slate-100 pb-3"><h2 class="text-base font-bold text-slate-900">Tambah Jadwal Pengawas Ujian</h2><button type="button" class="text-slate-400 hover:text-slate-700 font-bold">×</button></div><form class="space-y-3 text-xs"><div><label class="font-bold text-slate-700 block mb-1">Tautkan Ujian CBT (opsional, isi otomatis)</label><select class="w-full rounded-xl border-slate-300 text-xs"><option value=""${ssrIncludeBooleanAttr(Array.isArray(unref(createForm).cbt_exam_id) ? ssrLooseContain(unref(createForm).cbt_exam_id, "") : ssrLooseEqual(unref(createForm).cbt_exam_id, "")) ? " selected" : ""}>-- Input Manual --</option><!--[-->`);
				ssrRenderList(__props.cbtExams, (e) => {
					_push(`<option${ssrRenderAttr("value", e.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(createForm).cbt_exam_id) ? ssrLooseContain(unref(createForm).cbt_exam_id, e.id) : ssrLooseEqual(unref(createForm).cbt_exam_id, e.id)) ? " selected" : ""}>${ssrInterpolate(e.title)}</option>`);
				});
				_push(`<!--]--></select></div><div><label class="font-bold text-slate-700 block mb-1">Nama Ujian / Mata Pelajaran</label><input${ssrRenderAttr("value", unref(createForm).exam_name)} type="text" required placeholder="Contoh: PAS Matematika Wajib" class="w-full rounded-xl border-slate-300 text-xs"></div><div class="grid grid-cols-1 sm:grid-cols-2 gap-3"><div><label class="font-bold text-slate-700 block mb-1">Ruang Ujian</label><input${ssrRenderAttr("value", unref(createForm).room_name)} type="text" required placeholder="Ruang 01 / Lab Komputer" class="w-full rounded-xl border-slate-300 text-xs"></div><div><label class="font-bold text-slate-700 block mb-1">Sesi</label><input${ssrRenderAttr("value", unref(createForm).session_label)} type="text" required placeholder="Sesi 1" class="w-full rounded-xl border-slate-300 text-xs"></div></div><div class="grid grid-cols-3 gap-3"><div><label class="font-bold text-slate-700 block mb-1">Tanggal</label><input${ssrRenderAttr("value", unref(createForm).exam_date)} type="date" required class="w-full rounded-xl border-slate-300 text-xs"></div><div><label class="font-bold text-slate-700 block mb-1">Mulai</label><input${ssrRenderAttr("value", unref(createForm).start_time)} type="time" required class="w-full rounded-xl border-slate-300 text-xs"></div><div><label class="font-bold text-slate-700 block mb-1">Selesai</label><input${ssrRenderAttr("value", unref(createForm).end_time)} type="time" required class="w-full rounded-xl border-slate-300 text-xs"></div></div><div class="grid grid-cols-1 sm:grid-cols-2 gap-3"><div><label class="font-bold text-slate-700 block mb-1">Pengawas 1</label><select required class="w-full rounded-xl border-slate-300 text-xs"><option value=""${ssrIncludeBooleanAttr(Array.isArray(unref(createForm).proctor_one_user_id) ? ssrLooseContain(unref(createForm).proctor_one_user_id, "") : ssrLooseEqual(unref(createForm).proctor_one_user_id, "")) ? " selected" : ""}>-- Pilih Pengawas 1 --</option><!--[-->`);
				ssrRenderList(__props.teachers, (t) => {
					_push(`<option${ssrRenderAttr("value", t.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(createForm).proctor_one_user_id) ? ssrLooseContain(unref(createForm).proctor_one_user_id, t.id) : ssrLooseEqual(unref(createForm).proctor_one_user_id, t.id)) ? " selected" : ""}>${ssrInterpolate(t.name)}</option>`);
				});
				_push(`<!--]--></select></div><div><label class="font-bold text-slate-700 block mb-1">Pengawas 2 (opsional)</label><select class="w-full rounded-xl border-slate-300 text-xs"><option value=""${ssrIncludeBooleanAttr(Array.isArray(unref(createForm).proctor_two_user_id) ? ssrLooseContain(unref(createForm).proctor_two_user_id, "") : ssrLooseEqual(unref(createForm).proctor_two_user_id, "")) ? " selected" : ""}>-- Tanpa Pengawas 2 --</option><!--[-->`);
				ssrRenderList(__props.teachers, (t) => {
					_push(`<option${ssrRenderAttr("value", t.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(createForm).proctor_two_user_id) ? ssrLooseContain(unref(createForm).proctor_two_user_id, t.id) : ssrLooseEqual(unref(createForm).proctor_two_user_id, t.id)) ? " selected" : ""}>${ssrInterpolate(t.name)}</option>`);
				});
				_push(`<!--]--></select></div></div>`);
				if (unref(createForm).errors.room_name) _push(`<div class="text-rose-600 font-bold">${ssrInterpolate(unref(createForm).errors.room_name)}</div>`);
				else _push(`<!---->`);
				if (unref(createForm).errors.proctor_one_user_id) _push(`<div class="text-rose-600 font-bold">${ssrInterpolate(unref(createForm).errors.proctor_one_user_id)}</div>`);
				else _push(`<!---->`);
				if (unref(createForm).errors.proctor_two_user_id) _push(`<div class="text-rose-600 font-bold">${ssrInterpolate(unref(createForm).errors.proctor_two_user_id)}</div>`);
				else _push(`<!---->`);
				_push(`<label class="flex items-center gap-2 font-semibold text-slate-700"><input${ssrIncludeBooleanAttr(Array.isArray(unref(createForm).notify_wa) ? ssrLooseContain(unref(createForm).notify_wa, null) : unref(createForm).notify_wa) ? " checked" : ""} type="checkbox" class="rounded border-slate-300 text-indigo-600"> Kirim notifikasi WA Starsender ke pengawas </label><div class="flex justify-end gap-2 pt-2 border-t border-slate-100"><button type="button" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-bold">Batal</button><button type="submit"${ssrIncludeBooleanAttr(unref(createForm).processing) ? " disabled" : ""} class="px-4 py-2 rounded-xl bg-indigo-600 text-white font-bold">Simpan Jadwal</button></div></form></div></div>`);
			} else _push(`<!---->`);
			if (replaceTarget.value) {
				_push(`<div class="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"><div class="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md p-6 space-y-4"><div class="flex items-center justify-between border-b border-slate-100 pb-3"><h2 class="text-sm font-bold text-slate-900">Ganti Pengawas — ${ssrInterpolate(replaceTarget.value.room_name)}</h2><button type="button" class="text-slate-400 hover:text-slate-700 font-bold">×</button></div><form class="space-y-3 text-xs"><div><label class="font-bold text-slate-700 block mb-1">Slot Pengawas</label><select class="w-full rounded-xl border-slate-300 text-xs"><option value="1"${ssrIncludeBooleanAttr(Array.isArray(unref(replaceForm).slot) ? ssrLooseContain(unref(replaceForm).slot, "1") : ssrLooseEqual(unref(replaceForm).slot, "1")) ? " selected" : ""}>Pengawas 1</option><option value="2"${ssrIncludeBooleanAttr(Array.isArray(unref(replaceForm).slot) ? ssrLooseContain(unref(replaceForm).slot, "2") : ssrLooseEqual(unref(replaceForm).slot, "2")) ? " selected" : ""}>Pengawas 2</option></select></div><div><label class="font-bold text-slate-700 block mb-1">Guru Pengganti</label><select required class="w-full rounded-xl border-slate-300 text-xs"><option value=""${ssrIncludeBooleanAttr(Array.isArray(unref(replaceForm).new_proctor_user_id) ? ssrLooseContain(unref(replaceForm).new_proctor_user_id, "") : ssrLooseEqual(unref(replaceForm).new_proctor_user_id, "")) ? " selected" : ""}>-- Pilih Guru --</option><!--[-->`);
				ssrRenderList(__props.teachers, (t) => {
					_push(`<option${ssrRenderAttr("value", t.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(replaceForm).new_proctor_user_id) ? ssrLooseContain(unref(replaceForm).new_proctor_user_id, t.id) : ssrLooseEqual(unref(replaceForm).new_proctor_user_id, t.id)) ? " selected" : ""}>${ssrInterpolate(t.name)}</option>`);
				});
				_push(`<!--]--></select></div>`);
				if (unref(replaceForm).errors.new_proctor_user_id) _push(`<div class="text-rose-600 font-bold">${ssrInterpolate(unref(replaceForm).errors.new_proctor_user_id)}</div>`);
				else _push(`<!---->`);
				_push(`<div class="flex justify-end gap-2 pt-2"><button type="button" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-bold">Batal</button><button type="submit"${ssrIncludeBooleanAttr(unref(replaceForm).processing) ? " disabled" : ""} class="px-4 py-2 rounded-xl bg-amber-600 text-white font-bold">Simpan Pengganti</button></div></form></div></div>`);
			} else _push(`<!---->`);
			_push(`</div><!--]-->`);
		};
	}
};
var _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Academic/Cbt/Proctors.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
