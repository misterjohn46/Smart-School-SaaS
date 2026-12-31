import { computed, ref, unref, useSSRContext } from "vue";
import { ssrIncludeBooleanAttr, ssrInterpolate, ssrLooseContain, ssrLooseEqual, ssrRenderAttr, ssrRenderClass, ssrRenderComponent, ssrRenderList } from "vue/server-renderer";
import { Head, useForm, usePage } from "@inertiajs/vue3";
import { t as _sfc_main$1 } from "./Sidebar-sUaArL0x.js";
// resources/js/Pages/Attendance/Recap.vue
var _sfc_main = {
	__name: "Recap",
	__ssrInlineRender: true,
	props: {
		matrix: Object,
		classrooms: {
			type: Array,
			default: () => []
		},
		filters: Object,
		canEditTeachers: Boolean
	},
	setup(__props) {
		const props = __props;
		const page = usePage();
		const type = ref(props.filters?.type || "students");
		const month = ref(props.filters?.month || "");
		const classroomId = ref(props.filters?.classroom_id || "");
		const search = ref(props.filters?.search || "");
		const showTeacherModal = ref(false);
		const teacherForm = useForm({
			teacher_profile_id: "",
			date: "",
			status: "hadir",
			notes: ""
		});
		const exportParams = computed(() => ({
			type: type.value,
			month: month.value || void 0,
			classroom_id: type.value === "students" ? classroomId.value || void 0 : void 0,
			search: search.value || void 0
		}));
		const toSameOriginPath = (raw) => {
			if (typeof window === "undefined") return raw;
			try {
				const u = new URL(raw, window.location.origin);
				return `${u.pathname}${u.search}`;
			} catch {
				return raw;
			}
		};
		const csvUrl = computed(() => toSameOriginPath(route("attendance.recap.export-csv", exportParams.value)));
		computed(() => toSameOriginPath(route("attendance.recap.export-pdf", exportParams.value)));
		const isDownloadingPdf = ref(false);
		const pdfError = ref("");
		const cellClass = (code, isHoliday) => {
			switch (code) {
				case "H": return "bg-emerald-100 text-emerald-800 font-bold";
				case "T": return "bg-amber-100 text-amber-800 font-bold";
				case "I": return "bg-blue-100 text-blue-800 font-bold";
				case "S": return "bg-purple-100 text-purple-800 font-bold";
				case "A": return "bg-rose-100 text-rose-800 font-bold";
				default: return isHoliday ? "bg-slate-100 text-slate-400" : "bg-white text-slate-300";
			}
		};
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push(ssrRenderComponent(unref(Head), { title: "Rekap & Cetak Presensi Bulanan" }, null, _parent));
			_push(`<div class="min-h-screen bg-slate-50 font-sans text-slate-800 flex">`);
			_push(ssrRenderComponent(_sfc_main$1, { sectionTitle: "Operasional Sekolah" }, null, _parent));
			_push(`<div class="flex-1 lg:pl-64 flex flex-col min-w-0 pt-14 lg:pt-0"><header class="h-auto min-h-16 py-3 border-b border-slate-200 bg-white sticky top-14 lg:top-0 z-20 px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 shadow-sm"><div class="flex items-center gap-3"><div class="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center shrink-0"><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"></path></svg></div><div><h1 class="text-lg font-bold text-slate-900 leading-tight">Rekap &amp; Cetak Presensi Bulanan (Tanggal 1–${ssrInterpolate(__props.matrix.days_in_month)})</h1><p class="text-xs text-slate-500"> Matriks kehadiran harian (H/T/I/S/A) berwarna untuk Siswa dan Guru &amp; PTK · Periode ${ssrInterpolate(__props.matrix.month_label)}</p></div></div><div class="flex flex-wrap items-center gap-2">`);
			if (__props.canEditTeachers && __props.matrix.type === "teachers" && __props.matrix.rows.length > 0) _push(`<button type="button" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-bold transition"> + Input / Koreksi Absen Guru </button>`);
			else _push(`<!---->`);
			_push(`<a${ssrRenderAttr("href", csvUrl.value)} class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-bold transition"> Export CSV </a><button type="button"${ssrIncludeBooleanAttr(isDownloadingPdf.value) ? " disabled" : ""} class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-bold shadow-sm transition">${ssrInterpolate(isDownloadingPdf.value ? "Menyiapkan PDF..." : "Unduh / Cetak PDF (1 Lembar)")}</button></div></header><main class="flex-1 p-4 sm:p-6 space-y-6 max-w-7xl w-full mx-auto">`);
			if (unref(page).props.flash?.status) _push(`<div class="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-xs font-bold text-emerald-800">${ssrInterpolate(unref(page).props.flash.status)}</div>`);
			else _push(`<!---->`);
			if (pdfError.value || Object.keys(unref(page).props.errors || {}).length) _push(`<div class="rounded-2xl bg-rose-50 border border-rose-200 p-4 text-xs font-bold text-rose-800">${ssrInterpolate(pdfError.value || Object.values(unref(page).props.errors)[0])}</div>`);
			else _push(`<!---->`);
			_push(`<div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4"><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">${ssrInterpolate(__props.matrix.type === "teachers" ? "Total Guru & PTK" : "Total Siswa Kelas")}</span><div class="text-2xl font-black text-slate-900 mt-1">${ssrInterpolate(__props.matrix.summary.total_people)}</div><span class="text-[11px] text-slate-500">Rata-rata hadir ${ssrInterpolate(__props.matrix.summary.average_rate)}%</span></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><span class="text-[11px] font-bold uppercase tracking-wider text-emerald-600">Hadir (H)</span><div class="text-2xl font-black text-emerald-700 mt-1">${ssrInterpolate(__props.matrix.summary.H)}</div><span class="text-[11px] text-slate-500">Kehadiran tepat waktu</span></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><span class="text-[11px] font-bold uppercase tracking-wider text-amber-600">Terlambat (T)</span><div class="text-2xl font-black text-amber-700 mt-1">${ssrInterpolate(__props.matrix.summary.T)}</div><span class="text-[11px] text-slate-500">Masuk lewat jam batas</span></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><span class="text-[11px] font-bold uppercase tracking-wider text-blue-600">Izin (I) / Sakit (S)</span><div class="text-2xl font-black text-blue-700 mt-1">${ssrInterpolate(__props.matrix.summary.I)} <span class="text-sm text-purple-700">/ ${ssrInterpolate(__props.matrix.summary.S)}</span></div><span class="text-[11px] text-slate-500">Disetujui / E-Leave</span></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm col-span-2 sm:col-span-1"><span class="text-[11px] font-bold uppercase tracking-wider text-rose-600">Alpa (A)</span><div class="text-2xl font-black text-rose-700 mt-1">${ssrInterpolate(__props.matrix.summary.A)}</div><span class="text-[11px] text-slate-500">Tanpa keterangan</span></div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-4"><div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3"><div class="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200 text-xs"><button type="button" class="${ssrRenderClass(["px-4 py-1.5 rounded-lg font-bold transition", type.value === "students" ? "bg-white text-indigo-700 shadow-sm" : "text-slate-600 hover:text-slate-900"])}"> Rekap Absen Siswa </button><button type="button" class="${ssrRenderClass(["px-4 py-1.5 rounded-lg font-bold transition", type.value === "teachers" ? "bg-white text-indigo-700 shadow-sm" : "text-slate-600 hover:text-slate-900"])}"> Rekap Absen Guru &amp; PTK </button></div><div class="flex flex-wrap items-center gap-2 text-[11px]"><span class="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">H = Hadir</span><span class="px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-bold">T = Terlambat</span><span class="px-2 py-0.5 rounded bg-blue-100 text-blue-800 font-bold">I = Izin</span><span class="px-2 py-0.5 rounded bg-purple-100 text-purple-800 font-bold">S = Sakit</span><span class="px-2 py-0.5 rounded bg-rose-100 text-rose-800 font-bold">A = Alpa</span></div></div><div class="grid grid-cols-1 sm:grid-cols-12 gap-3 text-xs"><div class="sm:col-span-3"><label class="block font-semibold text-slate-600 mb-1">Bulan Laporan</label><input${ssrRenderAttr("value", month.value)} type="month" class="w-full rounded-xl border-slate-200 bg-slate-50 text-xs"></div>`);
			if (type.value === "students") {
				_push(`<div class="sm:col-span-4"><label class="block font-semibold text-slate-600 mb-1">Rombel / Kelas</label><select class="w-full rounded-xl border-slate-200 bg-slate-50 text-xs"><!--[-->`);
				ssrRenderList(__props.classrooms, (cls) => {
					_push(`<option${ssrRenderAttr("value", cls.id)}${ssrIncludeBooleanAttr(Array.isArray(classroomId.value) ? ssrLooseContain(classroomId.value, cls.id) : ssrLooseEqual(classroomId.value, cls.id)) ? " selected" : ""}>${ssrInterpolate(cls.name)}</option>`);
				});
				_push(`<!--]--></select></div>`);
			} else _push(`<!---->`);
			_push(`<div class="${ssrRenderClass(type.value === "students" ? "sm:col-span-5" : "sm:col-span-9")}"><label class="block font-semibold text-slate-600 mb-1">Cari Nama / ${ssrInterpolate(type.value === "teachers" ? "NIP" : "NISN")}</label><div class="flex gap-2"><input${ssrRenderAttr("value", search.value)} type="text" placeholder="Ketik nama atau nomor induk..." class="flex-1 rounded-xl border-slate-200 bg-slate-50 text-xs"><button type="button" class="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold"> Tampilkan </button></div></div></div></div><div class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden"><div class="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs"><div><span class="font-bold text-slate-900">${ssrInterpolate(__props.matrix.type === "teachers" ? "Matriks Kehadiran Guru & PTK" : "Matriks Kehadiran Siswa · " + (__props.matrix.classroom?.name || "-"))}</span>`);
			if (__props.matrix.classroom?.homeroom_teacher) _push(`<span class="text-slate-500 ml-2"> (Wali Kelas: ${ssrInterpolate(__props.matrix.classroom.homeroom_teacher)}) </span>`);
			else _push(`<!---->`);
			_push(`</div>`);
			if (__props.canEditTeachers && __props.matrix.type === "teachers") _push(`<span class="text-[11px] text-indigo-600 font-semibold"> Tip: Klik sel tanggal pada baris guru untuk mencatat/mengubah status kehadiran. </span>`);
			else _push(`<!---->`);
			_push(`</div><div class="overflow-x-auto"><table class="w-full border-collapse text-xs"><thead class="bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200"><tr><th class="py-2.5 px-2.5 text-center border-r border-slate-200 w-10">No</th><th class="py-2.5 px-3 text-left border-r border-slate-200 sticky left-0 z-10 bg-slate-50 min-w-[180px]"> Nama &amp; ${ssrInterpolate(__props.matrix.type === "teachers" ? "NIP" : "NISN")}</th><!--[-->`);
			ssrRenderList(__props.matrix.days, (d) => {
				_push(`<th class="${ssrRenderClass(["py-1.5 px-1 text-center border-r border-slate-200 min-w-[28px]", d.is_holiday ? "bg-rose-50 text-rose-700" : ""])}"${ssrRenderAttr("title", d.date + (d.is_holiday ? " (Libur)" : ""))}><div>${ssrInterpolate(d.day)}</div><div class="text-[9px] font-normal opacity-75">${ssrInterpolate(d.dow_label.slice(0, 1))}</div></th>`);
			});
			_push(`<!--]--><th class="py-2.5 px-2 text-center bg-emerald-50 text-emerald-800 border-r border-slate-200 min-w-[34px]">H</th><th class="py-2.5 px-2 text-center bg-amber-50 text-amber-800 border-r border-slate-200 min-w-[34px]">T</th><th class="py-2.5 px-2 text-center bg-blue-50 text-blue-800 border-r border-slate-200 min-w-[34px]">I</th><th class="py-2.5 px-2 text-center bg-purple-50 text-purple-800 border-r border-slate-200 min-w-[34px]">S</th><th class="py-2.5 px-2 text-center bg-rose-50 text-rose-800 border-r border-slate-200 min-w-[34px]">A</th><th class="py-2.5 px-2.5 text-center bg-slate-100 text-slate-800 min-w-[52px]">%</th></tr></thead><tbody class="divide-y divide-slate-200"><!--[-->`);
			ssrRenderList(__props.matrix.rows, (row) => {
				_push(`<tr class="hover:bg-slate-50/70"><td class="py-2 px-2 text-center text-slate-500 border-r border-slate-200">${ssrInterpolate(row.no)}</td><td class="py-2 px-3 border-r border-slate-200 sticky left-0 z-10 bg-white"><div class="font-bold text-slate-900 truncate max-w-[190px]">${ssrInterpolate(row.name)}</div><div class="text-[10px] font-mono text-slate-400">${ssrInterpolate(row.identifier)}</div></td><!--[-->`);
				ssrRenderList(__props.matrix.days, (d) => {
					_push(`<td class="${ssrRenderClass([
						"py-2 px-1 text-center border-r border-slate-200 text-[11px] select-none",
						cellClass(row.days[d.day], d.is_holiday),
						__props.canEditTeachers && __props.matrix.type === "teachers" ? "cursor-pointer hover:ring-2 hover:ring-inset hover:ring-indigo-400" : ""
					])}">${ssrInterpolate(row.days[d.day] || "-")}</td>`);
				});
				_push(`<!--]--><td class="py-2 px-2 text-center font-bold bg-emerald-50/70 text-emerald-800 border-r border-slate-200">${ssrInterpolate(row.counts.H)}</td><td class="py-2 px-2 text-center font-bold bg-amber-50/70 text-amber-800 border-r border-slate-200">${ssrInterpolate(row.counts.T)}</td><td class="py-2 px-2 text-center font-bold bg-blue-50/70 text-blue-800 border-r border-slate-200">${ssrInterpolate(row.counts.I)}</td><td class="py-2 px-2 text-center font-bold bg-purple-50/70 text-purple-800 border-r border-slate-200">${ssrInterpolate(row.counts.S)}</td><td class="py-2 px-2 text-center font-bold bg-rose-50/70 text-rose-800 border-r border-slate-200">${ssrInterpolate(row.counts.A)}</td><td class="py-2 px-2.5 text-center font-black bg-slate-50 text-slate-900">${ssrInterpolate(row.counts.rate)}%</td></tr>`);
			});
			_push(`<!--]-->`);
			if (__props.matrix.rows.length === 0) _push(`<tr><td${ssrRenderAttr("colspan", 8 + __props.matrix.days_in_month)} class="py-10 text-center text-slate-400"> Belum ada data ${ssrInterpolate(__props.matrix.type === "teachers" ? "guru/PTK" : "siswa pada kelas ini")}. </td></tr>`);
			else _push(`<!---->`);
			_push(`</tbody></table></div></div></main></div>`);
			if (showTeacherModal.value) {
				_push(`<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"><div class="bg-white rounded-2xl max-w-md w-full p-6 border border-slate-200 shadow-xl space-y-4"><div class="flex items-center justify-between border-b border-slate-100 pb-3"><h3 class="text-sm font-bold text-slate-900">Catat / Koreksi Presensi Guru</h3><button type="button" class="text-slate-400 hover:text-slate-600 font-bold">✕</button></div><form class="space-y-3 text-xs"><div><label class="block font-semibold text-slate-700 mb-1">Guru / PTK</label><select required class="w-full rounded-xl border-slate-200 bg-slate-50 text-xs"><!--[-->`);
				ssrRenderList(__props.matrix.rows, (r) => {
					_push(`<option${ssrRenderAttr("value", r.profile_id)}${ssrIncludeBooleanAttr(Array.isArray(unref(teacherForm).teacher_profile_id) ? ssrLooseContain(unref(teacherForm).teacher_profile_id, r.profile_id) : ssrLooseEqual(unref(teacherForm).teacher_profile_id, r.profile_id)) ? " selected" : ""}>${ssrInterpolate(r.name)} (${ssrInterpolate(r.identifier)})</option>`);
				});
				_push(`<!--]--></select></div><div class="grid grid-cols-2 gap-3"><div><label class="block font-semibold text-slate-700 mb-1">Tanggal</label><input${ssrRenderAttr("value", unref(teacherForm).date)} type="date" required class="w-full rounded-xl border-slate-200 bg-slate-50 text-xs"></div><div><label class="block font-semibold text-slate-700 mb-1">Status</label><select required class="w-full rounded-xl border-slate-200 bg-slate-50 text-xs"><option value="hadir"${ssrIncludeBooleanAttr(Array.isArray(unref(teacherForm).status) ? ssrLooseContain(unref(teacherForm).status, "hadir") : ssrLooseEqual(unref(teacherForm).status, "hadir")) ? " selected" : ""}>H - Hadir</option><option value="terlambat"${ssrIncludeBooleanAttr(Array.isArray(unref(teacherForm).status) ? ssrLooseContain(unref(teacherForm).status, "terlambat") : ssrLooseEqual(unref(teacherForm).status, "terlambat")) ? " selected" : ""}>T - Terlambat</option><option value="izin"${ssrIncludeBooleanAttr(Array.isArray(unref(teacherForm).status) ? ssrLooseContain(unref(teacherForm).status, "izin") : ssrLooseEqual(unref(teacherForm).status, "izin")) ? " selected" : ""}>I - Izin</option><option value="sakit"${ssrIncludeBooleanAttr(Array.isArray(unref(teacherForm).status) ? ssrLooseContain(unref(teacherForm).status, "sakit") : ssrLooseEqual(unref(teacherForm).status, "sakit")) ? " selected" : ""}>S - Sakit</option><option value="alpa"${ssrIncludeBooleanAttr(Array.isArray(unref(teacherForm).status) ? ssrLooseContain(unref(teacherForm).status, "alpa") : ssrLooseEqual(unref(teacherForm).status, "alpa")) ? " selected" : ""}>A - Alpa</option></select></div></div><div><label class="block font-semibold text-slate-700 mb-1">Catatan (Opsional)</label><input${ssrRenderAttr("value", unref(teacherForm).notes)} type="text" placeholder="Keterangan tambahan" class="w-full rounded-xl border-slate-200 bg-slate-50 text-xs"></div><div class="pt-2 flex justify-end gap-2"><button type="button" class="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-semibold">Batal</button><button type="submit"${ssrIncludeBooleanAttr(unref(teacherForm).processing) ? " disabled" : ""} class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold">${ssrInterpolate(unref(teacherForm).processing ? "Menyimpan..." : "Simpan Presensi")}</button></div></form></div></div>`);
			} else _push(`<!---->`);
			_push(`</div><!--]-->`);
		};
	}
};
var _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Attendance/Recap.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
