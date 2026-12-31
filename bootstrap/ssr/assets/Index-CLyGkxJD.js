import { computed, ref, unref, useSSRContext } from "vue";
import { ssrIncludeBooleanAttr, ssrInterpolate, ssrLooseContain, ssrLooseEqual, ssrRenderAttr, ssrRenderClass, ssrRenderComponent, ssrRenderList } from "vue/server-renderer";
import { Head, useForm, usePage } from "@inertiajs/vue3";
import { t as _sfc_main$1 } from "./Sidebar-sUaArL0x.js";
// resources/js/Pages/Academic/Duty/Index.vue
var _sfc_main = {
	__name: "Index",
	__ssrInlineRender: true,
	props: {
		duties: {
			type: Array,
			default: () => []
		},
		substitutes: {
			type: Array,
			default: () => []
		},
		teachers: {
			type: Array,
			default: () => []
		},
		classrooms: {
			type: Array,
			default: () => []
		},
		subjects: {
			type: Array,
			default: () => []
		},
		lessonSchedules: {
			type: Array,
			default: () => []
		},
		stats: Object,
		todayKey: String,
		flashStatus: String
	},
	setup(__props) {
		const page = usePage();
		const canManage = computed(() => Boolean(page.props.auth?.user?.isAdmin));
		const props = __props;
		const activeTab = ref("duty");
		const days = [
			{
				key: "senin",
				label: "Senin"
			},
			{
				key: "selasa",
				label: "Selasa"
			},
			{
				key: "rabu",
				label: "Rabu"
			},
			{
				key: "kamis",
				label: "Kamis"
			},
			{
				key: "jumat",
				label: "Jumat"
			},
			{
				key: "sabtu",
				label: "Sabtu"
			}
		];
		const dutiesByDay = computed(() => days.map((d) => ({
			...d,
			items: props.duties.filter((item) => item.day_of_week === d.key)
		})));
		const statusBadge = (status) => {
			const map = {
				assigned: {
					label: "Menunggu Konfirmasi",
					cls: "bg-amber-50 text-amber-800 border-amber-200"
				},
				confirmed: {
					label: "Dikonfirmasi",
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
			return map[status] || map.assigned;
		};
		const showDutyModal = ref(false);
		const dutyForm = useForm({
			teacher_user_id: "",
			day_of_week: props.todayKey || "senin",
			shift_label: "Pagi",
			location: "Gerbang Utama & Ruang Piket",
			notes: ""
		});
		const showSubModal = ref(false);
		const subForm = useForm({
			lesson_schedule_id: "",
			date: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
			absent_teacher_user_id: "",
			substitute_teacher_user_id: "",
			classroom_id: "",
			subject_id: "",
			time_slot: "",
			reason: "",
			notify_wa: true
		});
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push(ssrRenderComponent(unref(Head), { title: "Jadwal Piket & Guru Pengganti" }, null, _parent));
			_push(`<div class="min-h-screen bg-slate-50 font-sans text-slate-800 flex">`);
			_push(ssrRenderComponent(_sfc_main$1, { sectionTitle: "Operasional Sekolah" }, null, _parent));
			_push(`<div class="flex-1 lg:pl-64 flex flex-col min-w-0"><header class="h-auto min-h-16 py-3 border-b border-slate-200 bg-white sticky top-0 z-30 px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 shadow-sm"><div class="flex items-center gap-3"><div class="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 border border-sky-100 flex items-center justify-center shrink-0"><svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg></div><div><h1 class="text-lg font-bold text-slate-900 leading-tight">Jadwal Piket &amp; Guru Pengganti</h1><p class="text-xs text-slate-500">Roster piket mingguan guru &amp; penunjukan guru pengganti saat jam kosong (+ notif WA Starsender).</p></div></div><div class="flex flex-wrap items-center gap-2"><a${ssrRenderAttr("href", _ctx.route("academic.duty.export-pdf"))} target="_blank" class="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold"> Cetak PDF </a>`);
			if (canManage.value) _push(`<button type="button" class="px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold"> + Tunjuk Pengganti </button>`);
			else _push(`<!---->`);
			if (canManage.value) _push(`<button type="button" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold"> + Tambah Piket </button>`);
			else _push(`<!---->`);
			_push(`</div></header><main class="flex-1 p-4 sm:p-6 space-y-6 max-w-7xl w-full mx-auto">`);
			if (__props.flashStatus) _push(`<div class="rounded-2xl border border-emerald-200 bg-emerald-50 text-emerald-800 px-4 py-3 text-xs font-bold">${ssrInterpolate(__props.flashStatus)}</div>`);
			else _push(`<!---->`);
			_push(`<div class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4"><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Piket Hari Ini</div><div class="text-2xl font-bold text-indigo-600 mt-1">${ssrInterpolate(__props.stats.duty_today)}</div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Total Roster Piket</div><div class="text-2xl font-bold text-slate-900 mt-1">${ssrInterpolate(__props.stats.total_duties)}</div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Menunggu Konfirmasi</div><div class="text-2xl font-bold text-amber-600 mt-1">${ssrInterpolate(__props.stats.pending_substitutes)}</div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Pengganti Selesai</div><div class="text-2xl font-bold text-emerald-600 mt-1">${ssrInterpolate(__props.stats.completed_substitutes)}</div></div></div><div class="inline-flex rounded-xl bg-slate-200/70 p-1 text-xs font-bold"><button type="button" class="${ssrRenderClass(["px-4 py-1.5 rounded-lg transition", activeTab.value === "duty" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"])}"> Jadwal Piket Mingguan (${ssrInterpolate(__props.stats.total_duties)}) </button><button type="button" class="${ssrRenderClass(["px-4 py-1.5 rounded-lg transition", activeTab.value === "substitutes" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"])}"> Guru Pengganti (${ssrInterpolate(__props.substitutes.length)}) </button></div>`);
			if (activeTab.value === "duty") {
				_push(`<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"><!--[-->`);
				ssrRenderList(dutiesByDay.value, (day) => {
					_push(`<div class="${ssrRenderClass([day.key === __props.todayKey ? "border-indigo-300 ring-1 ring-indigo-200" : "border-slate-200", "bg-white border rounded-2xl shadow-sm overflow-hidden"])}"><div class="${ssrRenderClass([day.key === __props.todayKey ? "bg-indigo-50" : "bg-slate-50", "px-4 py-3 border-b border-slate-100 flex items-center justify-between"])}"><span class="${ssrRenderClass([day.key === __props.todayKey ? "text-indigo-700" : "text-slate-700", "text-xs font-bold uppercase tracking-wide"])}">${ssrInterpolate(day.label)}</span>`);
					if (day.key === __props.todayKey) _push(`<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-600 text-white">HARI INI</span>`);
					else _push(`<!---->`);
					_push(`</div><div class="divide-y divide-slate-100 text-xs"><!--[-->`);
					ssrRenderList(day.items, (d) => {
						_push(`<div class="px-4 py-3 flex items-start justify-between gap-2"><div><div class="font-bold text-slate-900">${ssrInterpolate(d.teacher?.name || "-")}</div><div class="text-[11px] text-slate-500">${ssrInterpolate(d.shift_label)} • ${ssrInterpolate(d.location || "-")}</div></div>`);
						if (canManage.value) _push(`<button type="button" class="text-[11px] font-bold text-rose-600 hover:underline">Hapus</button>`);
						else _push(`<!---->`);
						_push(`</div>`);
					});
					_push(`<!--]-->`);
					if (!day.items.length) _push(`<div class="p-6 text-center text-slate-400 text-xs">Belum ada petugas piket.</div>`);
					else _push(`<!---->`);
					_push(`</div></div>`);
				});
				_push(`<!--]--></div>`);
			} else {
				_push(`<div class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden"><div class="overflow-x-auto"><table class="w-full text-left border-collapse"><thead class="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200"><tr><th class="py-3 px-4">Tanggal &amp; Jam</th><th class="py-3 px-4">Kelas &amp; Mapel</th><th class="py-3 px-4">Berhalangan → Pengganti</th><th class="py-3 px-4 text-center">Status</th><th class="py-3 px-4 text-right">Aksi</th></tr></thead><tbody class="divide-y divide-slate-100 text-xs"><!--[-->`);
				ssrRenderList(__props.substitutes, (s) => {
					_push(`<tr class="hover:bg-slate-50/70"><td class="py-3 px-4 whitespace-nowrap"><div class="font-bold text-slate-900">${ssrInterpolate(s.date?.slice(0, 10))}</div><div class="font-mono text-[11px] text-slate-500">${ssrInterpolate(s.time_slot || "-")}</div></td><td class="py-3 px-4"><div class="font-semibold text-slate-800">${ssrInterpolate(s.classroom?.name || "-")}</div><div class="text-[11px] text-slate-500">${ssrInterpolate(s.subject?.name || "-")}</div></td><td class="py-3 px-4"><div><span class="text-slate-500">${ssrInterpolate(s.absent_teacher?.name || "-")}</span> → <strong class="text-indigo-700">${ssrInterpolate(s.substitute_teacher?.name || "-")}</strong></div>`);
					if (s.reason) _push(`<div class="text-[11px] text-slate-500">${ssrInterpolate(s.reason)}</div>`);
					else _push(`<!---->`);
					_push(`</td><td class="py-3 px-4 text-center"><span class="${ssrRenderClass(["px-2.5 py-0.5 rounded-full text-[10px] font-bold border", statusBadge(s.status).cls])}">${ssrInterpolate(statusBadge(s.status).label)}</span></td><td class="py-3 px-4 text-right whitespace-nowrap space-x-1.5">`);
					if (s.status === "assigned") _push(`<button type="button" class="px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 font-bold">Konfirmasi</button>`);
					else _push(`<!---->`);
					if (s.status === "confirmed" || s.status === "assigned") _push(`<button type="button" class="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold">Selesai</button>`);
					else _push(`<!---->`);
					if (canManage.value) _push(`<button type="button" class="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold">Hapus</button>`);
					else _push(`<!---->`);
					_push(`</td></tr>`);
				});
				_push(`<!--]-->`);
				if (!__props.substitutes.length) _push(`<tr><td colspan="5" class="py-12 text-center text-slate-400">Belum ada penugasan guru pengganti.</td></tr>`);
				else _push(`<!---->`);
				_push(`</tbody></table></div></div>`);
			}
			_push(`</main></div>`);
			if (showDutyModal.value) {
				_push(`<div class="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"><div class="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md p-6 space-y-4"><div class="flex items-center justify-between border-b border-slate-100 pb-3"><h2 class="text-sm font-bold text-slate-900">Tambah Jadwal Piket Guru</h2><button type="button" class="text-slate-400 hover:text-slate-700 font-bold">×</button></div><form class="space-y-3 text-xs"><div><label class="font-bold text-slate-700 block mb-1">Guru Piket</label><select required class="w-full rounded-xl border-slate-300 text-xs"><option value=""${ssrIncludeBooleanAttr(Array.isArray(unref(dutyForm).teacher_user_id) ? ssrLooseContain(unref(dutyForm).teacher_user_id, "") : ssrLooseEqual(unref(dutyForm).teacher_user_id, "")) ? " selected" : ""}>-- Pilih Guru --</option><!--[-->`);
				ssrRenderList(__props.teachers, (t) => {
					_push(`<option${ssrRenderAttr("value", t.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(dutyForm).teacher_user_id) ? ssrLooseContain(unref(dutyForm).teacher_user_id, t.id) : ssrLooseEqual(unref(dutyForm).teacher_user_id, t.id)) ? " selected" : ""}>${ssrInterpolate(t.name)}</option>`);
				});
				_push(`<!--]--></select></div><div class="grid grid-cols-2 gap-3"><div><label class="font-bold text-slate-700 block mb-1">Hari</label><select class="w-full rounded-xl border-slate-300 text-xs"><!--[-->`);
				ssrRenderList(days, (d) => {
					_push(`<option${ssrRenderAttr("value", d.key)}${ssrIncludeBooleanAttr(Array.isArray(unref(dutyForm).day_of_week) ? ssrLooseContain(unref(dutyForm).day_of_week, d.key) : ssrLooseEqual(unref(dutyForm).day_of_week, d.key)) ? " selected" : ""}>${ssrInterpolate(d.label)}</option>`);
				});
				_push(`<!--]--></select></div><div><label class="font-bold text-slate-700 block mb-1">Shift</label><input${ssrRenderAttr("value", unref(dutyForm).shift_label)} type="text" required class="w-full rounded-xl border-slate-300 text-xs"></div></div><div><label class="font-bold text-slate-700 block mb-1">Lokasi Pos Piket</label><input${ssrRenderAttr("value", unref(dutyForm).location)} type="text" class="w-full rounded-xl border-slate-300 text-xs"></div><div class="flex justify-end gap-2 pt-2"><button type="button" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-bold">Batal</button><button type="submit"${ssrIncludeBooleanAttr(unref(dutyForm).processing) ? " disabled" : ""} class="px-4 py-2 rounded-xl bg-indigo-600 text-white font-bold">Simpan</button></div></form></div></div>`);
			} else _push(`<!---->`);
			if (showSubModal.value) {
				_push(`<div class="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"><div class="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-lg p-6 space-y-4"><div class="flex items-center justify-between border-b border-slate-100 pb-3"><h2 class="text-sm font-bold text-slate-900">Tunjuk Guru Pengganti</h2><button type="button" class="text-slate-400 hover:text-slate-700 font-bold">×</button></div><form class="space-y-3 text-xs"><div><label class="font-bold text-slate-700 block mb-1">Pilih dari Jadwal Mengajar (opsional, isi otomatis)</label><select class="w-full rounded-xl border-slate-300 text-xs"><option value=""${ssrIncludeBooleanAttr(Array.isArray(unref(subForm).lesson_schedule_id) ? ssrLooseContain(unref(subForm).lesson_schedule_id, "") : ssrLooseEqual(unref(subForm).lesson_schedule_id, "")) ? " selected" : ""}>-- Input Manual --</option><!--[-->`);
				ssrRenderList(__props.lessonSchedules, (s) => {
					_push(`<option${ssrRenderAttr("value", s.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(subForm).lesson_schedule_id) ? ssrLooseContain(unref(subForm).lesson_schedule_id, s.id) : ssrLooseEqual(unref(subForm).lesson_schedule_id, s.id)) ? " selected" : ""}>${ssrInterpolate(s.day_of_week)} ${ssrInterpolate(s.time_slot)} · ${ssrInterpolate(s.classroom_name)} · ${ssrInterpolate(s.subject_name)} (${ssrInterpolate(s.teacher_name)}) </option>`);
				});
				_push(`<!--]--></select></div><div class="grid grid-cols-2 gap-3"><div><label class="font-bold text-slate-700 block mb-1">Tanggal</label><input${ssrRenderAttr("value", unref(subForm).date)} type="date" required class="w-full rounded-xl border-slate-300 text-xs"></div><div><label class="font-bold text-slate-700 block mb-1">Jam Pelajaran</label><input${ssrRenderAttr("value", unref(subForm).time_slot)} type="text" placeholder="07:30 - 09:00" class="w-full rounded-xl border-slate-300 text-xs"></div></div><div class="grid grid-cols-2 gap-3"><div><label class="font-bold text-slate-700 block mb-1">Guru Berhalangan</label><select required class="w-full rounded-xl border-slate-300 text-xs"><option value=""${ssrIncludeBooleanAttr(Array.isArray(unref(subForm).absent_teacher_user_id) ? ssrLooseContain(unref(subForm).absent_teacher_user_id, "") : ssrLooseEqual(unref(subForm).absent_teacher_user_id, "")) ? " selected" : ""}>-- Pilih Guru --</option><!--[-->`);
				ssrRenderList(__props.teachers, (t) => {
					_push(`<option${ssrRenderAttr("value", t.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(subForm).absent_teacher_user_id) ? ssrLooseContain(unref(subForm).absent_teacher_user_id, t.id) : ssrLooseEqual(unref(subForm).absent_teacher_user_id, t.id)) ? " selected" : ""}>${ssrInterpolate(t.name)}</option>`);
				});
				_push(`<!--]--></select></div><div><label class="font-bold text-slate-700 block mb-1">Guru Pengganti</label><select required class="w-full rounded-xl border-slate-300 text-xs"><option value=""${ssrIncludeBooleanAttr(Array.isArray(unref(subForm).substitute_teacher_user_id) ? ssrLooseContain(unref(subForm).substitute_teacher_user_id, "") : ssrLooseEqual(unref(subForm).substitute_teacher_user_id, "")) ? " selected" : ""}>-- Pilih Pengganti --</option><!--[-->`);
				ssrRenderList(__props.teachers, (t) => {
					_push(`<option${ssrRenderAttr("value", t.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(subForm).substitute_teacher_user_id) ? ssrLooseContain(unref(subForm).substitute_teacher_user_id, t.id) : ssrLooseEqual(unref(subForm).substitute_teacher_user_id, t.id)) ? " selected" : ""}>${ssrInterpolate(t.name)}</option>`);
				});
				_push(`<!--]--></select></div></div>`);
				if (unref(subForm).errors.substitute_teacher_user_id) _push(`<div class="text-rose-600 font-bold">${ssrInterpolate(unref(subForm).errors.substitute_teacher_user_id)}</div>`);
				else _push(`<!---->`);
				if (unref(subForm).errors.lesson_schedule_id) _push(`<div class="text-rose-600 font-bold">${ssrInterpolate(unref(subForm).errors.lesson_schedule_id)}</div>`);
				else _push(`<!---->`);
				_push(`<div><label class="font-bold text-slate-700 block mb-1">Alasan / Keterangan Tugas</label><input${ssrRenderAttr("value", unref(subForm).reason)} type="text" placeholder="Contoh: Izin sakit / Lanjutkan tugas halaman 45" class="w-full rounded-xl border-slate-300 text-xs"></div><label class="flex items-center gap-2 font-semibold text-slate-700"><input${ssrIncludeBooleanAttr(Array.isArray(unref(subForm).notify_wa) ? ssrLooseContain(unref(subForm).notify_wa, null) : unref(subForm).notify_wa) ? " checked" : ""} type="checkbox" class="rounded border-slate-300 text-indigo-600"> Kirim notifikasi WA Starsender ke guru pengganti (jika nomor &amp; gateway aktif) </label><div class="flex justify-end gap-2 pt-2"><button type="button" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-bold">Batal</button><button type="submit"${ssrIncludeBooleanAttr(unref(subForm).processing) ? " disabled" : ""} class="px-4 py-2 rounded-xl bg-sky-600 text-white font-bold">Tugaskan Pengganti</button></div></form></div></div>`);
			} else _push(`<!---->`);
			_push(`</div><!--]-->`);
		};
	}
};
var _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Academic/Duty/Index.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
