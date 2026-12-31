import { computed, ref, unref, useSSRContext } from "vue";
import { ssrIncludeBooleanAttr, ssrInterpolate, ssrLooseContain, ssrLooseEqual, ssrRenderAttr, ssrRenderClass, ssrRenderComponent, ssrRenderList } from "vue/server-renderer";
import { Head, useForm } from "@inertiajs/vue3";
import { t as _sfc_main$1 } from "./Sidebar-sUaArL0x.js";
// resources/js/Pages/FrontOffice/Correspondence/Index.vue
var _sfc_main = {
	__name: "Index",
	__ssrInlineRender: true,
	props: {
		letters: Object,
		stats: Object,
		staffList: {
			type: Array,
			default: () => []
		},
		students: {
			type: Array,
			default: () => []
		},
		schoolInfo: {
			type: Object,
			default: () => ({})
		},
		filters: Object,
		flashStatus: String
	},
	setup(__props) {
		const props = __props;
		const categoryLabels = {
			umum: "Surat Umum",
			keterangan_siswa: "Surat Keterangan Siswa",
			surat_tugas: "Surat Tugas",
			undangan: "Undangan Resmi",
			pindah: "Surat Pindah / Mutasi",
			sk: "Surat Keputusan (SK)"
		};
		const statusBadge = (status) => {
			const map = {
				draft: {
					label: "Draf",
					cls: "bg-slate-100 text-slate-700 border-slate-200"
				},
				pending_approval: {
					label: "Menunggu Acc",
					cls: "bg-amber-50 text-amber-800 border-amber-200"
				},
				approved: {
					label: "Disetujui",
					cls: "bg-emerald-50 text-emerald-700 border-emerald-200"
				},
				dispatched: {
					label: "Didisposisikan",
					cls: "bg-sky-50 text-sky-700 border-sky-200"
				},
				archived: {
					label: "Diarsipkan",
					cls: "bg-indigo-50 text-indigo-700 border-indigo-200"
				}
			};
			return map[status] || map.draft;
		};
		const filterForm = ref({
			direction: props.filters?.direction || "all",
			status: props.filters?.status || "all",
			category: props.filters?.category || "all",
			search: props.filters?.search || ""
		});
		const exportAgendaUrl = computed(() => route("front-office.correspondence.export-pdf", { direction: filterForm.value.direction }));
		const showCreateModal = ref(false);
		const createForm = useForm({
			direction: "outbound",
			category: "keterangan_siswa",
			reference_number: "",
			subject: "",
			counterparty_name: "",
			letter_date: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
			received_date: "",
			body: "",
			priority: "normal",
			student_id: "",
			signer_name: props.schoolInfo?.principal_name || "",
			signer_title: "Kepala Sekolah",
			attachment: null
		});
		ref(null);
		const showDisposeModal = ref(false);
		const disposeForm = useForm({
			disposition_to_user_id: "",
			disposition_note: "",
			mark_completed: false
		});
		const copiedToken = ref("");
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push(ssrRenderComponent(unref(Head), { title: "Persuratan Digital & Verifikasi QR" }, null, _parent));
			_push(`<div class="min-h-screen bg-slate-50 font-sans text-slate-800 flex">`);
			_push(ssrRenderComponent(_sfc_main$1, { sectionTitle: "Operasional Sekolah" }, null, _parent));
			_push(`<div class="flex-1 lg:pl-64 flex flex-col min-w-0"><header class="h-auto min-h-16 py-3 border-b border-slate-200 bg-white sticky top-0 z-30 px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 shadow-sm"><div class="flex items-center gap-3"><div class="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100 flex items-center justify-center shrink-0"><svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg></div><div><h1 class="text-lg font-bold text-slate-900 leading-tight">Persuratan Digital &amp; Verifikasi QR</h1><p class="text-xs text-slate-500">Buku agenda surat masuk/keluar, disposisi, arsip privat, dan verifikasi keaslian dokumen.</p></div></div><div class="flex flex-wrap items-center gap-2"><a${ssrRenderAttr("href", exportAgendaUrl.value)} target="_blank" class="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold"> Cetak Buku Agenda PDF </a><button type="button" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm"> + Catat / Buat Surat </button></div></header><main class="flex-1 p-4 sm:p-6 space-y-6 max-w-7xl w-full mx-auto">`);
			if (__props.flashStatus) _push(`<div class="rounded-2xl border border-emerald-200 bg-emerald-50 text-emerald-800 px-4 py-3 text-xs font-bold">${ssrInterpolate(__props.flashStatus)}</div>`);
			else _push(`<!---->`);
			_push(`<div class="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4"><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Total Arsip</div><div class="text-2xl font-bold text-slate-900 mt-1">${ssrInterpolate(__props.stats.total)}</div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Surat Masuk</div><div class="text-2xl font-bold text-sky-600 mt-1">${ssrInterpolate(__props.stats.inbound)}</div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Surat Keluar</div><div class="text-2xl font-bold text-indigo-600 mt-1">${ssrInterpolate(__props.stats.outbound)}</div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Menunggu Acc</div><div class="text-2xl font-bold text-amber-600 mt-1">${ssrInterpolate(__props.stats.pending_approval)}</div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Terverifikasi</div><div class="text-2xl font-bold text-emerald-600 mt-1">${ssrInterpolate(__props.stats.approved)}</div></div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-3"><div class="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-bold"><button type="button" class="${ssrRenderClass(["px-3.5 py-1.5 rounded-lg transition", filterForm.value.direction === "all" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"])}">Semua</button><button type="button" class="${ssrRenderClass(["px-3.5 py-1.5 rounded-lg transition", filterForm.value.direction === "inbound" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"])}">Surat Masuk</button><button type="button" class="${ssrRenderClass(["px-3.5 py-1.5 rounded-lg transition", filterForm.value.direction === "outbound" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"])}">Surat Keluar</button></div><form class="flex flex-wrap items-center gap-2 text-xs"><select class="rounded-xl border-slate-300 text-xs"><option value="all"${ssrIncludeBooleanAttr(Array.isArray(filterForm.value.status) ? ssrLooseContain(filterForm.value.status, "all") : ssrLooseEqual(filterForm.value.status, "all")) ? " selected" : ""}>Semua Status</option><option value="pending_approval"${ssrIncludeBooleanAttr(Array.isArray(filterForm.value.status) ? ssrLooseContain(filterForm.value.status, "pending_approval") : ssrLooseEqual(filterForm.value.status, "pending_approval")) ? " selected" : ""}>Menunggu Acc</option><option value="approved"${ssrIncludeBooleanAttr(Array.isArray(filterForm.value.status) ? ssrLooseContain(filterForm.value.status, "approved") : ssrLooseEqual(filterForm.value.status, "approved")) ? " selected" : ""}>Disetujui</option><option value="dispatched"${ssrIncludeBooleanAttr(Array.isArray(filterForm.value.status) ? ssrLooseContain(filterForm.value.status, "dispatched") : ssrLooseEqual(filterForm.value.status, "dispatched")) ? " selected" : ""}>Didisposisikan</option><option value="archived"${ssrIncludeBooleanAttr(Array.isArray(filterForm.value.status) ? ssrLooseContain(filterForm.value.status, "archived") : ssrLooseEqual(filterForm.value.status, "archived")) ? " selected" : ""}>Diarsipkan</option></select><input${ssrRenderAttr("value", filterForm.value.search)} type="text" placeholder="Cari nomor, perihal, kode..." class="rounded-xl border-slate-300 text-xs w-52"><button type="submit" class="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold">Cari</button><button type="button" class="px-3 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-semibold">Reset</button></form></div><div class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden"><div class="overflow-x-auto"><table class="w-full text-left border-collapse"><thead class="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200"><tr><th class="py-3 px-4">Nomor &amp; Tanggal</th><th class="py-3 px-4">Perihal &amp; Kategori</th><th class="py-3 px-4">Pengirim / Tujuan</th><th class="py-3 px-4 text-center">Status</th><th class="py-3 px-4 text-center">Verifikasi</th><th class="py-3 px-4 text-right">Aksi</th></tr></thead><tbody class="divide-y divide-slate-100 text-xs"><!--[-->`);
			ssrRenderList(__props.letters.data, (l) => {
				_push(`<tr class="hover:bg-slate-50/70"><td class="py-3 px-4 whitespace-nowrap"><div class="font-mono font-bold text-slate-900">${ssrInterpolate(l.reference_number)}</div><div class="text-[11px] text-slate-500">${ssrInterpolate(l.direction === "inbound" ? "Masuk" : "Keluar")} • ${ssrInterpolate(l.letter_date?.slice(0, 10))}</div></td><td class="py-3 px-4"><div class="font-bold text-slate-900">${ssrInterpolate(l.subject)}</div><div class="text-[11px] text-slate-500">${ssrInterpolate(categoryLabels[l.category] || l.category)}</div>`);
				if (l.disposition_to) _push(`<div class="text-[11px] text-sky-700 mt-0.5">Disposisi ke: ${ssrInterpolate(l.disposition_to.name)}</div>`);
				else _push(`<!---->`);
				_push(`</td><td class="py-3 px-4 text-slate-700">${ssrInterpolate(l.counterparty_name)}</td><td class="py-3 px-4 text-center"><span class="${ssrRenderClass(["px-2.5 py-0.5 rounded-full text-[10px] font-bold border", statusBadge(l.status).cls])}">${ssrInterpolate(statusBadge(l.status).label)}</span></td><td class="py-3 px-4 text-center whitespace-nowrap"><button type="button" class="font-mono text-[11px] font-bold text-teal-700 hover:underline">${ssrInterpolate(copiedToken.value === l.verification_token ? "Disalin!" : l.verification_token)}</button></td><td class="py-3 px-4 text-right whitespace-nowrap space-x-1.5">`);
				if (l.direction === "outbound" && l.status === "pending_approval") _push(`<button type="button" class="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold">Acc</button>`);
				else _push(`<!---->`);
				if (l.direction === "inbound") _push(`<button type="button" class="px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 font-bold">Disposisi</button>`);
				else _push(`<!---->`);
				_push(`<a${ssrRenderAttr("href", _ctx.route("front-office.correspondence.pdf", l.id))} target="_blank" class="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold">PDF</a>`);
				if (l.attachment_path) _push(`<a${ssrRenderAttr("href", _ctx.route("front-office.correspondence.attachment", l.id))} class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold">Lampiran</a>`);
				else _push(`<!---->`);
				_push(`<button type="button" class="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold">Hapus</button></td></tr>`);
			});
			_push(`<!--]-->`);
			if (!__props.letters.data.length) _push(`<tr><td colspan="6" class="py-12 text-center text-slate-400">Belum ada arsip surat yang cocok dengan filter.</td></tr>`);
			else _push(`<!---->`);
			_push(`</tbody></table></div></div></main></div>`);
			if (showCreateModal.value) {
				_push(`<div class="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"><div class="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-4"><div class="flex items-center justify-between border-b border-slate-100 pb-3"><h2 class="text-base font-bold text-slate-900">Catat Surat Masuk / Buat Surat Keluar</h2><button type="button" class="text-slate-400 hover:text-slate-700 font-bold">×</button></div><form class="space-y-3 text-xs"><div class="grid grid-cols-1 sm:grid-cols-2 gap-3"><div><label class="font-bold text-slate-700 block mb-1">Arah Surat</label><select class="w-full rounded-xl border-slate-300 text-xs"><option value="outbound"${ssrIncludeBooleanAttr(Array.isArray(unref(createForm).direction) ? ssrLooseContain(unref(createForm).direction, "outbound") : ssrLooseEqual(unref(createForm).direction, "outbound")) ? " selected" : ""}>Surat Keluar (Resmi Sekolah)</option><option value="inbound"${ssrIncludeBooleanAttr(Array.isArray(unref(createForm).direction) ? ssrLooseContain(unref(createForm).direction, "inbound") : ssrLooseEqual(unref(createForm).direction, "inbound")) ? " selected" : ""}>Surat Masuk (Arsip &amp; Disposisi)</option></select></div><div><label class="font-bold text-slate-700 block mb-1">Kategori</label><select class="w-full rounded-xl border-slate-300 text-xs"><!--[-->`);
				ssrRenderList(categoryLabels, (label, val) => {
					_push(`<option${ssrRenderAttr("value", val)}${ssrIncludeBooleanAttr(Array.isArray(unref(createForm).category) ? ssrLooseContain(unref(createForm).category, val) : ssrLooseEqual(unref(createForm).category, val)) ? " selected" : ""}>${ssrInterpolate(label)}</option>`);
				});
				_push(`<!--]--></select></div></div><div class="grid grid-cols-1 sm:grid-cols-2 gap-3"><div><label class="font-bold text-slate-700 block mb-1">Nomor Surat <span class="font-normal text-slate-400">(kosong = otomatis)</span></label><input${ssrRenderAttr("value", unref(createForm).reference_number)} type="text" placeholder="001/SKET/XII/2026" class="w-full rounded-xl border-slate-300 text-xs font-mono"></div><div><label class="font-bold text-slate-700 block mb-1">Tanggal Surat</label><input${ssrRenderAttr("value", unref(createForm).letter_date)} type="date" required class="w-full rounded-xl border-slate-300 text-xs"></div></div><div><label class="font-bold text-slate-700 block mb-1">Perihal</label><input${ssrRenderAttr("value", unref(createForm).subject)} type="text" required placeholder="Contoh: Surat Keterangan Siswa Aktif" class="w-full rounded-xl border-slate-300 text-xs"></div><div class="grid grid-cols-1 sm:grid-cols-2 gap-3"><div><label class="font-bold text-slate-700 block mb-1">${ssrInterpolate(unref(createForm).direction === "inbound" ? "Instansi / Pengirim" : "Tujuan Surat")}</label><input${ssrRenderAttr("value", unref(createForm).counterparty_name)} type="text" required class="w-full rounded-xl border-slate-300 text-xs"></div><div><label class="font-bold text-slate-700 block mb-1">Prioritas</label><select class="w-full rounded-xl border-slate-300 text-xs"><option value="normal"${ssrIncludeBooleanAttr(Array.isArray(unref(createForm).priority) ? ssrLooseContain(unref(createForm).priority, "normal") : ssrLooseEqual(unref(createForm).priority, "normal")) ? " selected" : ""}>Normal</option><option value="important"${ssrIncludeBooleanAttr(Array.isArray(unref(createForm).priority) ? ssrLooseContain(unref(createForm).priority, "important") : ssrLooseEqual(unref(createForm).priority, "important")) ? " selected" : ""}>Penting</option><option value="urgent"${ssrIncludeBooleanAttr(Array.isArray(unref(createForm).priority) ? ssrLooseContain(unref(createForm).priority, "urgent") : ssrLooseEqual(unref(createForm).priority, "urgent")) ? " selected" : ""}>Segera / Mendesak</option></select></div></div>`);
				if (unref(createForm).direction === "outbound") {
					_push(`<div class="grid grid-cols-1 sm:grid-cols-2 gap-3"><div><label class="font-bold text-slate-700 block mb-1">Tautkan Siswa (opsional)</label><select class="w-full rounded-xl border-slate-300 text-xs"><option value=""${ssrIncludeBooleanAttr(Array.isArray(unref(createForm).student_id) ? ssrLooseContain(unref(createForm).student_id, "") : ssrLooseEqual(unref(createForm).student_id, "")) ? " selected" : ""}>-- Tidak terkait siswa --</option><!--[-->`);
					ssrRenderList(__props.students, (s) => {
						_push(`<option${ssrRenderAttr("value", s.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(createForm).student_id) ? ssrLooseContain(unref(createForm).student_id, s.id) : ssrLooseEqual(unref(createForm).student_id, s.id)) ? " selected" : ""}>${ssrInterpolate(s.name)} (${ssrInterpolate(s.classroom)})</option>`);
					});
					_push(`<!--]--></select></div><div><label class="font-bold text-slate-700 block mb-1">Penandatangan</label><input${ssrRenderAttr("value", unref(createForm).signer_name)} type="text" class="w-full rounded-xl border-slate-300 text-xs"></div></div>`);
				} else _push(`<!---->`);
				_push(`<div><label class="font-bold text-slate-700 block mb-1">Isi / Ringkasan Surat</label><textarea rows="4" class="w-full rounded-xl border-slate-300 text-xs">${ssrInterpolate(unref(createForm).body)}</textarea></div><div><label class="font-bold text-slate-700 block mb-1">Lampiran Scan PDF/Gambar (opsional, maks 5 MB)</label><input type="file" accept=".pdf,.jpg,.jpeg,.png,.webp" class="w-full text-xs"></div><div class="flex justify-end gap-2 pt-2 border-t border-slate-100"><button type="button" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-bold">Batal</button><button type="submit"${ssrIncludeBooleanAttr(unref(createForm).processing) ? " disabled" : ""} class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold">${ssrInterpolate(unref(createForm).processing ? "Menyimpan..." : "Simpan Surat")}</button></div></form></div></div>`);
			} else _push(`<!---->`);
			if (showDisposeModal.value) {
				_push(`<div class="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"><div class="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md p-6 space-y-4"><div class="flex items-center justify-between border-b border-slate-100 pb-3"><h2 class="text-sm font-bold text-slate-900">Disposisi Surat Masuk</h2><button type="button" class="text-slate-400 hover:text-slate-700 font-bold">×</button></div><form class="space-y-3 text-xs"><div><label class="font-bold text-slate-700 block mb-1">Diteruskan Kepada</label><select required class="w-full rounded-xl border-slate-300 text-xs"><option value=""${ssrIncludeBooleanAttr(Array.isArray(unref(disposeForm).disposition_to_user_id) ? ssrLooseContain(unref(disposeForm).disposition_to_user_id, "") : ssrLooseEqual(unref(disposeForm).disposition_to_user_id, "")) ? " selected" : ""}>-- Pilih Pejabat / Pegawai --</option><!--[-->`);
				ssrRenderList(__props.staffList, (u) => {
					_push(`<option${ssrRenderAttr("value", u.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(disposeForm).disposition_to_user_id) ? ssrLooseContain(unref(disposeForm).disposition_to_user_id, u.id) : ssrLooseEqual(unref(disposeForm).disposition_to_user_id, u.id)) ? " selected" : ""}>${ssrInterpolate(u.name)}</option>`);
				});
				_push(`<!--]--></select></div><div><label class="font-bold text-slate-700 block mb-1">Catatan Disposisi</label><textarea rows="3" class="w-full rounded-xl border-slate-300 text-xs" placeholder="Mohon ditindaklanjuti sesuai jadwal...">${ssrInterpolate(unref(disposeForm).disposition_note)}</textarea></div><label class="flex items-center gap-2 text-slate-700 font-semibold"><input type="checkbox"${ssrIncludeBooleanAttr(Array.isArray(unref(disposeForm).mark_completed) ? ssrLooseContain(unref(disposeForm).mark_completed, null) : unref(disposeForm).mark_completed) ? " checked" : ""} class="rounded border-slate-300 text-indigo-600"> Tandai selesai &amp; arsipkan </label><div class="flex justify-end gap-2 pt-2"><button type="button" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-bold">Batal</button><button type="submit"${ssrIncludeBooleanAttr(unref(disposeForm).processing) ? " disabled" : ""} class="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold">Kirim Disposisi</button></div></form></div></div>`);
			} else _push(`<!---->`);
			_push(`</div><!--]-->`);
		};
	}
};
var _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/FrontOffice/Correspondence/Index.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
