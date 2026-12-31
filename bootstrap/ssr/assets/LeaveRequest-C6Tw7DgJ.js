import { createBlock, createTextVNode, createVNode, openBlock, ref, unref, useSSRContext, watch, withCtx } from "vue";
import { ssrIncludeBooleanAttr, ssrInterpolate, ssrLooseContain, ssrLooseEqual, ssrRenderAttr, ssrRenderClass, ssrRenderComponent, ssrRenderList } from "vue/server-renderer";
import { Head, Link, router, useForm } from "@inertiajs/vue3";
import { t as _sfc_main$1 } from "./Sidebar-sUaArL0x.js";
// resources/js/Pages/Attendance/LeaveRequest.vue
var _sfc_main = {
	__name: "LeaveRequest",
	__ssrInlineRender: true,
	props: {
		leaves: {
			type: Array,
			default: () => []
		},
		canReview: {
			type: Boolean,
			default: false
		},
		allLeaves: {
			type: Array,
			default: () => []
		},
		stats: {
			type: Object,
			default: () => ({
				total: 0,
				pending: 0,
				approved: 0,
				rejected: 0
			})
		},
		filters: {
			type: Object,
			default: () => ({
				status: "",
				type: "",
				search: ""
			})
		}
	},
	setup(__props) {
		const props = __props;
		const activeTab = ref(props.canReview ? "review" : "my_leaves");
		const showForm = ref(false);
		const form = useForm({
			type: "izin",
			start_date: (/* @__PURE__ */ new Date()).toISOString().split("T")[0],
			end_date: (/* @__PURE__ */ new Date()).toISOString().split("T")[0],
			reason: ""
		});
		const search = ref(props.filters?.search || "");
		const statusFilter = ref(props.filters?.status || "");
		const typeFilter = ref(props.filters?.type || "");
		let filterTimeout = null;
		const applyFilters = () => {
			if (!props.canReview) return;
			clearTimeout(filterTimeout);
			filterTimeout = setTimeout(() => {
				router.get(route("attendance.leave.index"), {
					search: search.value || void 0,
					status: statusFilter.value || void 0,
					type: typeFilter.value || void 0
				}, {
					preserveState: true,
					preserveScroll: true,
					replace: true
				});
			}, 300);
		};
		watch([
			search,
			statusFilter,
			typeFilter
		], () => {
			applyFilters();
		});
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push(ssrRenderComponent(unref(Head), { title: "Pengajuan & Verifikasi Izin / Sakit (E-Leave)" }, null, _parent));
			_push(`<div class="min-h-screen bg-slate-50 font-sans text-slate-800 flex">`);
			if (!_ctx.$page.props.auth?.user?.isStudent) _push(ssrRenderComponent(_sfc_main$1, { sectionTitle: "Operasional Sekolah" }, null, _parent));
			else _push(`<!---->`);
			_push(`<div class="${ssrRenderClass([
				"flex-1 flex flex-col min-w-0",
				!_ctx.$page.props.auth?.user?.isStudent ? "lg:pl-64 pt-14 lg:pt-0" : "",
				_ctx.$page.props.auth?.user?.isTeacher ? "pb-20 lg:pb-0" : ""
			])}"><header class="${ssrRenderClass(["h-auto min-h-16 py-3 border-b border-slate-200 bg-white sticky z-20 lg:z-30 px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 shadow-sm", !_ctx.$page.props.auth?.user?.isStudent ? "top-14 lg:top-0" : "top-0"])}"><div class="flex items-center gap-3 min-w-0">`);
			if (_ctx.$page.props.auth?.user?.isStudent) _push(ssrRenderComponent(unref(Link), {
				href: _ctx.route("dashboard"),
				class: "p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition text-xs font-semibold flex items-center gap-1.5 shrink-0"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"${_scopeId}></path></svg> Dashboard `);
					else return [(openBlock(), createBlock("svg", {
						class: "w-4 h-4",
						fill: "none",
						stroke: "currentColor",
						viewBox: "0 0 24 24"
					}, [createVNode("path", {
						"stroke-linecap": "round",
						"stroke-linejoin": "round",
						"stroke-width": "2",
						d: "M10 19l-7-7m0 0l7-7m-7 7h18"
					})])), createTextVNode(" Dashboard ")];
				}),
				_: 1
			}, _parent));
			else _push(`<!---->`);
			_push(`<div class="p-2 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100 shrink-0"><svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"></path></svg></div><div class="min-w-0"><h1 class="font-bold text-base sm:text-lg text-slate-900 leading-tight truncate">${ssrInterpolate(__props.canReview ? "Manajemen & Verifikasi E-Leave (Izin / Sakit)" : "Pengajuan Izin & Sakit (E-Leave)")}</h1><p class="text-xs text-slate-500 hidden sm:block truncate">${ssrInterpolate(__props.canReview ? "Persetujuan surat izin siswa/guru dengan sinkronisasi otomatis ke buku presensi harian" : "Formulir permohonan ketidakhadiran resmi terintegrasi buku presensi")}</p></div></div><div class="flex items-center gap-2 shrink-0"><button type="button" class="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 font-semibold text-xs text-white shadow-sm transition inline-flex items-center gap-1.5"><span>${ssrInterpolate(showForm.value ? "✕ Tutup Form" : "+ Ajukan Izin Baru")}</span></button></div></header><main class="${ssrRenderClass(["flex-1 p-4 sm:p-6 space-y-6 w-full mx-auto", !__props.canReview ? "max-w-3xl" : "max-w-7xl"])}">`);
			if (_ctx.$page.props.flash?.status) _push(`<div class="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center gap-2 text-sm"><svg class="w-5 h-5 text-emerald-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg><span>${ssrInterpolate(_ctx.$page.props.flash.status)}</span></div>`);
			else _push(`<!---->`);
			if (__props.canReview) {
				_push(`<div class="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3"><button type="button" class="${ssrRenderClass(["px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2", activeTab.value === "review" ? "bg-indigo-600 text-white shadow-sm" : "bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-slate-200"])}"><span>📋 Antrean Verifikasi Sekolah</span>`);
				if (__props.stats.pending > 0) _push(`<span class="${ssrRenderClass(["px-2 py-0.5 rounded-full text-[10px] font-bold border", activeTab.value === "review" ? "bg-amber-100 text-amber-800 border-amber-200" : "bg-amber-50 text-amber-700 border-amber-200"])}">${ssrInterpolate(__props.stats.pending)} Pending </span>`);
				else _push(`<!---->`);
				_push(`</button><button type="button" class="${ssrRenderClass(["px-4 py-2 rounded-xl text-xs font-bold transition", activeTab.value === "my_leaves" ? "bg-indigo-600 text-white shadow-sm" : "bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-slate-200"])}"> 📝 Pengajuan Mandiri Saya (${ssrInterpolate(__props.leaves.length)}) </button></div>`);
			} else _push(`<!---->`);
			if (__props.canReview && activeTab.value === "review") {
				_push(`<div class="space-y-6"><div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><span class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Permohonan</span><div class="text-2xl font-black text-slate-900 mt-2">${ssrInterpolate(__props.stats.total)}</div><div class="text-xs text-slate-500 mt-0.5">Seluruh pengajuan E-Leave</div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><span class="text-xs font-semibold text-amber-600 uppercase tracking-wider">Menunggu Verifikasi</span><div class="text-2xl font-black text-amber-600 mt-2">${ssrInterpolate(__props.stats.pending)}</div><div class="text-xs text-slate-500 mt-0.5">Perlu persetujuan wali kelas / piket</div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><span class="text-xs font-semibold text-emerald-600 uppercase tracking-wider">Telah Disetujui</span><div class="text-2xl font-black text-emerald-600 mt-2">${ssrInterpolate(__props.stats.approved)}</div><div class="text-xs text-slate-500 mt-0.5">Tersinkronisasi ke presensi</div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><span class="text-xs font-semibold text-rose-600 uppercase tracking-wider">Ditolak</span><div class="text-2xl font-black text-rose-600 mt-2">${ssrInterpolate(__props.stats.rejected)}</div><div class="text-xs text-slate-500 mt-0.5">Permohonan tidak disetujui</div></div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-wrap items-center gap-3"><div class="relative flex-1 w-full sm:min-w-[220px]"><input${ssrRenderAttr("value", search.value)} type="text" placeholder="Cari nama pemohon, NISN, atau alasan izin..." class="w-full bg-white border border-slate-300 rounded-xl px-4 py-2 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 pl-9"><svg class="w-4 h-4 text-slate-400 absolute left-3 top-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg></div><select class="bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"><option value=""${ssrIncludeBooleanAttr(Array.isArray(statusFilter.value) ? ssrLooseContain(statusFilter.value, "") : ssrLooseEqual(statusFilter.value, "")) ? " selected" : ""}>Semua Status</option><option value="pending"${ssrIncludeBooleanAttr(Array.isArray(statusFilter.value) ? ssrLooseContain(statusFilter.value, "pending") : ssrLooseEqual(statusFilter.value, "pending")) ? " selected" : ""}>Menunggu Review</option><option value="approved"${ssrIncludeBooleanAttr(Array.isArray(statusFilter.value) ? ssrLooseContain(statusFilter.value, "approved") : ssrLooseEqual(statusFilter.value, "approved")) ? " selected" : ""}>Disetujui</option><option value="rejected"${ssrIncludeBooleanAttr(Array.isArray(statusFilter.value) ? ssrLooseContain(statusFilter.value, "rejected") : ssrLooseEqual(statusFilter.value, "rejected")) ? " selected" : ""}>Ditolak</option></select><select class="bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"><option value=""${ssrIncludeBooleanAttr(Array.isArray(typeFilter.value) ? ssrLooseContain(typeFilter.value, "") : ssrLooseEqual(typeFilter.value, "")) ? " selected" : ""}>Semua Jenis</option><option value="izin"${ssrIncludeBooleanAttr(Array.isArray(typeFilter.value) ? ssrLooseContain(typeFilter.value, "izin") : ssrLooseEqual(typeFilter.value, "izin")) ? " selected" : ""}>Izin Keperluan</option><option value="sakit"${ssrIncludeBooleanAttr(Array.isArray(typeFilter.value) ? ssrLooseContain(typeFilter.value, "sakit") : ssrLooseEqual(typeFilter.value, "sakit")) ? " selected" : ""}>Sakit</option><option value="tugas_luar"${ssrIncludeBooleanAttr(Array.isArray(typeFilter.value) ? ssrLooseContain(typeFilter.value, "tugas_luar") : ssrLooseEqual(typeFilter.value, "tugas_luar")) ? " selected" : ""}>Tugas Luar</option></select></div><div class="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm"><div class="overflow-x-auto"><table class="w-full text-left text-sm text-slate-700"><thead class="bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200"><tr><th class="px-6 py-4">Pemohon &amp; Kelas</th><th class="px-6 py-4">Jenis &amp; Periode</th><th class="px-6 py-4">Keterangan / Alasan</th><th class="px-6 py-4 text-center">Status</th><th class="px-6 py-4 text-right">Tindakan Verifikasi</th></tr></thead><tbody class="divide-y divide-slate-100 bg-white"><!--[-->`);
				ssrRenderList(__props.allLeaves, (item) => {
					_push(`<tr class="hover:bg-slate-50 transition-colors"><td class="px-6 py-4 whitespace-nowrap"><div class="font-bold text-slate-900">${ssrInterpolate(item.applicant_name)}</div><div class="text-xs text-slate-500 mt-0.5">${ssrInterpolate(item.applicant_identifier)} • <span class="text-indigo-600 font-semibold">${ssrInterpolate(item.classroom_name)}</span></div></td><td class="px-6 py-4 whitespace-nowrap"><span class="${ssrRenderClass([{
						"bg-rose-50 text-rose-700 border-rose-200": item.type === "sakit",
						"bg-indigo-50 text-indigo-700 border-indigo-200": item.type === "izin",
						"bg-amber-50 text-amber-700 border-amber-200": item.type === "tugas_luar"
					}, "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase border"])}">${ssrInterpolate(item.type.replace("_", " "))} (${ssrInterpolate(item.days_count)} Hari) </span><div class="text-xs text-slate-500 mt-1">${ssrInterpolate(item.start_date_formatted)} s/d ${ssrInterpolate(item.end_date_formatted)}</div></td><td class="px-6 py-4 max-w-md"><p class="text-xs text-slate-700 leading-relaxed">${ssrInterpolate(item.reason)}</p><span class="text-[10px] text-slate-400">Diajukan ${ssrInterpolate(item.created_at_formatted)}</span></td><td class="px-6 py-4 text-center whitespace-nowrap"><span class="${ssrRenderClass([{
						"bg-amber-50 text-amber-700 border-amber-200": item.status === "pending",
						"bg-emerald-50 text-emerald-700 border-emerald-200": item.status === "approved",
						"bg-rose-50 text-rose-700 border-rose-200": item.status === "rejected"
					}, "px-2.5 py-1 rounded-full text-xs font-bold uppercase border"])}">${ssrInterpolate(item.status === "approved" ? "Disetujui" : item.status === "rejected" ? "Ditolak" : "Menunggu")}</span>`);
					if (item.approver_name) _push(`<div class="text-[10px] text-slate-500 mt-1"> Oleh: ${ssrInterpolate(item.approver_name)}</div>`);
					else _push(`<!---->`);
					_push(`</td><td class="px-6 py-4 whitespace-nowrap text-right">`);
					if (item.status === "pending") _push(`<div class="inline-flex items-center gap-2"><button type="button" class="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition"> ✓ Setujui </button><button type="button" class="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold transition"> ✕ Tolak </button></div>`);
					else _push(`<span class="text-xs text-slate-400 italic">Telah Diproses</span>`);
					_push(`</td></tr>`);
				});
				_push(`<!--]-->`);
				if (__props.allLeaves.length === 0) _push(`<tr><td colspan="5" class="px-6 py-12 text-center text-slate-500"> Belum ada permohonan izin atau sakit yang sesuai dengan filter. </td></tr>`);
				else _push(`<!---->`);
				_push(`</tbody></table></div></div></div>`);
			} else _push(`<!---->`);
			if (!__props.canReview || activeTab.value === "my_leaves") {
				_push(`<div class="space-y-5">`);
				if (showForm.value) _push(`<div class="rounded-2xl bg-white p-6 border border-slate-200 shadow-sm space-y-4"><h2 class="text-sm font-bold text-slate-900 border-b border-slate-200 pb-2.5"> Formulir Surat Permohonan Izin / Sakit </h2><form class="space-y-4"><div><label class="block text-xs font-semibold text-slate-700 mb-1.5">Jenis Ketidakhadiran</label><div class="grid grid-cols-3 gap-2.5"><button type="button" class="${ssrRenderClass(["py-2.5 text-xs font-semibold rounded-xl border transition", unref(form).type === "izin" ? "bg-indigo-600 border-indigo-600 text-white shadow-sm" : "bg-white border-slate-300 text-slate-700 hover:bg-slate-50"])}"> 📝 Izin </button><button type="button" class="${ssrRenderClass(["py-2.5 text-xs font-semibold rounded-xl border transition", unref(form).type === "sakit" ? "bg-rose-600 border-rose-600 text-white shadow-sm" : "bg-white border-slate-300 text-slate-700 hover:bg-slate-50"])}"> 🏥 Sakit </button><button type="button" class="${ssrRenderClass(["py-2.5 text-xs font-semibold rounded-xl border transition", unref(form).type === "tugas_luar" ? "bg-amber-600 border-amber-600 text-white shadow-sm" : "bg-white border-slate-300 text-slate-700 hover:bg-slate-50"])}"> 💼 Tugas Luar </button></div></div><div class="grid grid-cols-1 sm:grid-cols-2 gap-3"><div><label class="block text-xs font-semibold text-slate-700 mb-1">Tanggal Mulai</label><input type="date"${ssrRenderAttr("value", unref(form).start_date)} required class="w-full rounded-xl bg-white border border-slate-300 text-xs text-slate-800 p-2.5 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"></div><div><label class="block text-xs font-semibold text-slate-700 mb-1">Sampai Tanggal</label><input type="date"${ssrRenderAttr("value", unref(form).end_date)} required class="w-full rounded-xl bg-white border border-slate-300 text-xs text-slate-800 p-2.5 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"></div></div><div><label class="block text-xs font-semibold text-slate-700 mb-1">Keterangan / Alasan Lengkap</label><textarea rows="3" placeholder="Tuliskan keterangan keperluan izin atau keluhan sakit..." required class="w-full rounded-xl bg-white border border-slate-300 text-xs text-slate-800 placeholder-slate-400 p-3 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500">${ssrInterpolate(unref(form).reason)}</textarea></div><div class="pt-2 flex justify-end gap-2"><button type="button" class="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition"> Batal </button><button type="submit"${ssrIncludeBooleanAttr(unref(form).processing) ? " disabled" : ""} class="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 font-bold text-xs text-white shadow-sm transition disabled:opacity-50">${ssrInterpolate(unref(form).processing ? "Mengirim..." : "Kirim Permohonan Izin")}</button></div></form></div>`);
				else _push(`<!---->`);
				_push(`<div class="rounded-2xl bg-white p-5 border border-slate-200 shadow-sm space-y-3"><div class="flex items-center justify-between"><h3 class="text-xs font-bold uppercase tracking-wider text-slate-500"> Riwayat Pengajuan Anda </h3>`);
				if (!showForm.value) _push(`<button type="button" class="text-xs font-semibold text-indigo-600 hover:text-indigo-700"> + Buat Permohonan Baru </button>`);
				else _push(`<!---->`);
				_push(`</div>`);
				if (__props.leaves.length === 0) _push(`<div class="py-8 text-center text-xs text-slate-500"> Belum ada riwayat permohonan izin / sakit pribadi. </div>`);
				else {
					_push(`<div class="space-y-2.5"><!--[-->`);
					ssrRenderList(__props.leaves, (leave) => {
						_push(`<div class="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5"><div class="flex items-center justify-between"><span class="text-xs font-bold text-slate-900 uppercase flex items-center gap-1.5"><span class="${ssrRenderClass([{
							"bg-rose-500": leave.type === "sakit",
							"bg-amber-500": leave.type === "izin",
							"bg-blue-500": leave.type === "tugas_luar"
						}, "w-2 h-2 rounded-full"])}"></span> ${ssrInterpolate(leave.type.replace("_", " "))}</span><span class="${ssrRenderClass([{
							"bg-amber-50 text-amber-700 border-amber-200": leave.status === "pending",
							"bg-emerald-50 text-emerald-700 border-emerald-200": leave.status === "approved",
							"bg-rose-50 text-rose-700 border-rose-200": leave.status === "rejected"
						}, "px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border"])}">${ssrInterpolate(leave.status === "approved" ? "Disetujui" : leave.status === "rejected" ? "Ditolak" : "Menunggu Review")}</span></div><p class="text-xs text-slate-700 leading-snug">${ssrInterpolate(leave.reason)}</p><div class="flex justify-between items-center text-[10px] text-slate-500 pt-1 border-t border-slate-200"><span>Periode: ${ssrInterpolate(leave.start_date)} s/d ${ssrInterpolate(leave.end_date)}</span>`);
						if (leave.approver) _push(`<span>Oleh: ${ssrInterpolate(leave.approver.name)}</span>`);
						else _push(`<!---->`);
						_push(`</div></div>`);
					});
					_push(`<!--]--></div>`);
				}
				_push(`</div></div>`);
			} else _push(`<!---->`);
			_push(`</main></div></div><!--]-->`);
		};
	}
};
var _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Attendance/LeaveRequest.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
