import { ref, unref, useSSRContext } from "vue";
import { ssrIncludeBooleanAttr, ssrInterpolate, ssrLooseContain, ssrLooseEqual, ssrRenderAttr, ssrRenderClass, ssrRenderComponent, ssrRenderList } from "vue/server-renderer";
import { Head, useForm } from "@inertiajs/vue3";
import { t as _sfc_main$1 } from "./Sidebar-sUaArL0x.js";
// resources/js/Pages/Counseling/ParentBook/Index.vue
var _sfc_main = {
	__name: "Index",
	__ssrInlineRender: true,
	props: {
		threads: Object,
		stats: Object,
		students: {
			type: Array,
			default: () => []
		},
		filters: Object,
		flashStatus: String
	},
	setup(__props) {
		const props = __props;
		const categoryOptions = {
			akademik: {
				label: "Akademik",
				cls: "bg-indigo-50 text-indigo-700 border-indigo-200"
			},
			perilaku: {
				label: "Perilaku & Karakter",
				cls: "bg-amber-50 text-amber-800 border-amber-200"
			},
			kehadiran: {
				label: "Kehadiran",
				cls: "bg-sky-50 text-sky-700 border-sky-200"
			},
			umum: {
				label: "Umum / Info",
				cls: "bg-slate-100 text-slate-700 border-slate-200"
			}
		};
		const filterForm = ref({
			category: props.filters?.category || "all",
			search: props.filters?.search || "",
			unread: Boolean(props.filters?.unread)
		});
		const showCreateModal = ref(false);
		const createForm = useForm({
			student_id: "",
			category: "akademik",
			subject: "",
			message: ""
		});
		const activeReplyId = ref(null);
		const replyForm = useForm({ message: "" });
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push(ssrRenderComponent(unref(Head), { title: "Buku Penghubung Wali Kelas & Orang Tua" }, null, _parent));
			_push(`<div class="min-h-screen bg-slate-50 font-sans text-slate-800 flex">`);
			_push(ssrRenderComponent(_sfc_main$1, { sectionTitle: "Operasional Sekolah" }, null, _parent));
			_push(`<div class="flex-1 lg:pl-64 flex flex-col min-w-0"><header class="h-auto min-h-16 py-3 border-b border-slate-200 bg-white sticky top-0 z-30 px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 shadow-sm"><div class="flex items-center gap-3"><div class="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 border border-teal-100 flex items-center justify-center shrink-0"><svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"></path></svg></div><div><h1 class="text-lg font-bold text-slate-900 leading-tight">Buku Penghubung</h1><p class="text-xs text-slate-500">Komunikasi resmi Wali Kelas &amp; Guru BK dengan Orang Tua per siswa.</p></div></div><button type="button" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm"> + Tulis Catatan Baru </button></header><main class="flex-1 p-4 sm:p-6 space-y-6 max-w-7xl w-full mx-auto">`);
			if (__props.flashStatus) _push(`<div class="rounded-2xl border border-emerald-200 bg-emerald-50 text-emerald-800 px-4 py-3 text-xs font-bold">${ssrInterpolate(__props.flashStatus)}</div>`);
			else _push(`<!---->`);
			_push(`<div class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4"><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Total Catatan</div><div class="text-2xl font-bold text-slate-900 mt-1">${ssrInterpolate(__props.stats.total_threads)}</div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Perlu Dibaca Guru</div><div class="text-2xl font-bold text-rose-600 mt-1">${ssrInterpolate(__props.stats.unread_by_teacher)}</div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Menunggu Dibaca Ortu</div><div class="text-2xl font-bold text-amber-600 mt-1">${ssrInterpolate(__props.stats.unread_by_parent)}</div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Sudah Ada Balasan</div><div class="text-2xl font-bold text-emerald-600 mt-1">${ssrInterpolate(__props.stats.with_replies)}</div></div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-3"><form class="flex flex-wrap items-center gap-2 text-xs w-full"><select class="rounded-xl border-slate-300 text-xs"><option value="all"${ssrIncludeBooleanAttr(Array.isArray(filterForm.value.category) ? ssrLooseContain(filterForm.value.category, "all") : ssrLooseEqual(filterForm.value.category, "all")) ? " selected" : ""}>Semua Kategori</option><!--[-->`);
			ssrRenderList(categoryOptions, (meta, key) => {
				_push(`<option${ssrRenderAttr("value", key)}${ssrIncludeBooleanAttr(Array.isArray(filterForm.value.category) ? ssrLooseContain(filterForm.value.category, key) : ssrLooseEqual(filterForm.value.category, key)) ? " selected" : ""}>${ssrInterpolate(meta.label)}</option>`);
			});
			_push(`<!--]--></select><input${ssrRenderAttr("value", filterForm.value.search)} type="text" placeholder="Cari siswa, judul, isi catatan..." class="rounded-xl border-slate-300 text-xs flex-1 min-w-[200px]"><label class="inline-flex items-center gap-1.5 text-slate-700 font-semibold px-2"><input type="checkbox"${ssrIncludeBooleanAttr(Array.isArray(filterForm.value.unread) ? ssrLooseContain(filterForm.value.unread, null) : filterForm.value.unread) ? " checked" : ""} class="rounded border-slate-300 text-indigo-600"> Belum dibaca </label><button type="submit" class="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold">Filter</button></form></div><div class="space-y-3"><!--[-->`);
			ssrRenderList(__props.threads.data, (t) => {
				_push(`<div class="${ssrRenderClass([!t.is_read_by_teacher ? "border-rose-300" : "border-slate-200", "bg-white border rounded-2xl p-5 shadow-sm space-y-3"])}"><div class="flex flex-wrap items-start justify-between gap-2"><div class="space-y-1"><div class="flex flex-wrap items-center gap-2"><span class="${ssrRenderClass(["px-2.5 py-0.5 rounded-full text-[10px] font-bold border", (categoryOptions[t.category] || categoryOptions.umum).cls])}">${ssrInterpolate((categoryOptions[t.category] || categoryOptions.umum).label)}</span>`);
				if (!t.is_read_by_teacher) _push(`<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">Balasan Baru</span>`);
				else if (t.is_read_by_parent) _push(`<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">Dibaca Orang Tua</span>`);
				else _push(`<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">Belum Dibaca Orang Tua</span>`);
				_push(`</div><h2 class="text-sm font-bold text-slate-900">${ssrInterpolate(t.subject)}</h2><div class="text-[11px] text-slate-500"> Siswa: <strong class="text-slate-700">${ssrInterpolate(t.student?.user?.name || "-")}</strong> (${ssrInterpolate(t.student?.classroom?.name || "-")}) • Oleh: ${ssrInterpolate(t.teacher?.name || "Guru")}</div></div><div class="flex items-center gap-1.5 text-xs"><button type="button" class="px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold">${ssrInterpolate(activeReplyId.value === t.id ? "Tutup" : `Balas (${t.replies?.length || 0})`)}</button><button type="button" class="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold">Hapus</button></div></div><p class="text-xs text-slate-700 whitespace-pre-line bg-slate-50 border border-slate-100 rounded-xl p-3">${ssrInterpolate(t.message)}</p>`);
				if (t.replies?.length) {
					_push(`<div class="pl-4 border-l-2 border-slate-200 space-y-2"><!--[-->`);
					ssrRenderList(t.replies, (r) => {
						_push(`<div class="${ssrRenderClass([r.sender_role === "parent" ? "bg-teal-50 border border-teal-100" : "bg-indigo-50 border border-indigo-100", "rounded-xl p-3 text-xs"])}"><div class="${ssrRenderClass([r.sender_role === "parent" ? "text-teal-800" : "text-indigo-800", "font-bold text-[11px] mb-1"])}">${ssrInterpolate(r.sender_role === "parent" ? "Orang Tua / Wali" : r.sender?.name || "Guru")}</div><div class="text-slate-700 whitespace-pre-line">${ssrInterpolate(r.message)}</div></div>`);
					});
					_push(`<!--]--></div>`);
				} else _push(`<!---->`);
				if (activeReplyId.value === t.id) _push(`<form class="flex flex-col sm:flex-row gap-2 pt-1"><input${ssrRenderAttr("value", unref(replyForm).message)} type="text" required placeholder="Tulis balasan untuk orang tua..." class="flex-1 rounded-xl border-slate-300 text-xs"><button type="submit"${ssrIncludeBooleanAttr(unref(replyForm).processing) ? " disabled" : ""} class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold"> Kirim Balasan </button></form>`);
				else _push(`<!---->`);
				_push(`</div>`);
			});
			_push(`<!--]-->`);
			if (!__props.threads.data.length) _push(`<div class="bg-white border border-slate-200 rounded-2xl p-12 text-center text-xs text-slate-400"> Belum ada catatan Buku Penghubung. Klik <strong>+ Tulis Catatan Baru</strong> untuk memulai komunikasi dengan orang tua. </div>`);
			else _push(`<!---->`);
			_push(`</div></main></div>`);
			if (showCreateModal.value) {
				_push(`<div class="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"><div class="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-lg p-6 space-y-4"><div class="flex items-center justify-between border-b border-slate-100 pb-3"><h2 class="text-base font-bold text-slate-900">Tulis Catatan Buku Penghubung</h2><button type="button" class="text-slate-400 hover:text-slate-700 font-bold">×</button></div><form class="space-y-3 text-xs"><div><label class="font-bold text-slate-700 block mb-1">Pilih Siswa</label><select required class="w-full rounded-xl border-slate-300 text-xs"><option value=""${ssrIncludeBooleanAttr(Array.isArray(unref(createForm).student_id) ? ssrLooseContain(unref(createForm).student_id, "") : ssrLooseEqual(unref(createForm).student_id, "")) ? " selected" : ""}>-- Pilih Siswa --</option><!--[-->`);
				ssrRenderList(__props.students, (s) => {
					_push(`<option${ssrRenderAttr("value", s.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(createForm).student_id) ? ssrLooseContain(unref(createForm).student_id, s.id) : ssrLooseEqual(unref(createForm).student_id, s.id)) ? " selected" : ""}>${ssrInterpolate(s.name)} (${ssrInterpolate(s.classroom)})</option>`);
				});
				_push(`<!--]--></select></div><div><label class="font-bold text-slate-700 block mb-1">Kategori</label><select class="w-full rounded-xl border-slate-300 text-xs"><!--[-->`);
				ssrRenderList(categoryOptions, (meta, key) => {
					_push(`<option${ssrRenderAttr("value", key)}${ssrIncludeBooleanAttr(Array.isArray(unref(createForm).category) ? ssrLooseContain(unref(createForm).category, key) : ssrLooseEqual(unref(createForm).category, key)) ? " selected" : ""}>${ssrInterpolate(meta.label)}</option>`);
				});
				_push(`<!--]--></select></div><div><label class="font-bold text-slate-700 block mb-1">Judul / Topik</label><input${ssrRenderAttr("value", unref(createForm).subject)} type="text" required placeholder="Contoh: Perkembangan Tugas Matematika" class="w-full rounded-xl border-slate-300 text-xs"></div><div><label class="font-bold text-slate-700 block mb-1">Isi Catatan</label><textarea rows="4" required class="w-full rounded-xl border-slate-300 text-xs" placeholder="Tulis pesan resmi untuk orang tua siswa...">${ssrInterpolate(unref(createForm).message)}</textarea></div><div class="flex justify-end gap-2 pt-2 border-t border-slate-100"><button type="button" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-bold">Batal</button><button type="submit"${ssrIncludeBooleanAttr(unref(createForm).processing) ? " disabled" : ""} class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold">${ssrInterpolate(unref(createForm).processing ? "Mengirim..." : "Kirim Catatan")}</button></div></form></div></div>`);
			} else _push(`<!---->`);
			_push(`</div><!--]-->`);
		};
	}
};
var _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Counseling/ParentBook/Index.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
