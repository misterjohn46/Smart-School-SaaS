import { createBlock, createTextVNode, createVNode, openBlock, ref, unref, useSSRContext, watch, withCtx } from "vue";
import { ssrIncludeBooleanAttr, ssrInterpolate, ssrLooseContain, ssrLooseEqual, ssrRenderAttr, ssrRenderClass, ssrRenderComponent, ssrRenderList, ssrRenderStyle } from "vue/server-renderer";
import { Head, Link, router, useForm, usePage } from "@inertiajs/vue3";
import { t as _sfc_main$1 } from "./Sidebar-sUaArL0x.js";
// resources/js/Pages/Finance/Bills/Index.vue
var _sfc_main = {
	__name: "Index",
	__ssrInlineRender: true,
	props: {
		bills: Object,
		pendingPayments: {
			type: Array,
			default: () => []
		},
		classrooms: Array,
		gradeLevels: Array,
		feeCategories: Array,
		academicYears: Array,
		filters: Object,
		stats: Object
	},
	setup(__props) {
		const props = __props;
		usePage();
		const activeTab = ref("bills");
		const search = ref(props.filters.search || "");
		const classroomId = ref(props.filters.classroom_id || "");
		const feeCategoryId = ref(props.filters.fee_category_id || "");
		const status = ref(props.filters.status || "");
		const month = ref(props.filters.month || "");
		const year = ref(props.filters.year || "");
		const isBatchModalOpen = ref(false);
		const months = [
			{
				value: 1,
				label: "Januari"
			},
			{
				value: 2,
				label: "Februari"
			},
			{
				value: 3,
				label: "Maret"
			},
			{
				value: 4,
				label: "April"
			},
			{
				value: 5,
				label: "Mei"
			},
			{
				value: 6,
				label: "Juni"
			},
			{
				value: 7,
				label: "Juli"
			},
			{
				value: 8,
				label: "Agustus"
			},
			{
				value: 9,
				label: "September"
			},
			{
				value: 10,
				label: "Oktober"
			},
			{
				value: 11,
				label: "November"
			},
			{
				value: 12,
				label: "Desember"
			}
		];
		const currentYear = (/* @__PURE__ */ new Date()).getFullYear();
		const currentMonth = (/* @__PURE__ */ new Date()).getMonth() + 1;
		const batchForm = useForm({
			fee_category_id: props.feeCategories[0]?.id || "",
			academic_year_id: props.academicYears.find((y) => y.is_active)?.id || props.academicYears[0]?.id || "",
			target_type: "classroom",
			classroom_id: props.classrooms[0]?.id || "",
			grade_level_id: props.gradeLevels[0]?.id || "",
			title: "",
			month: currentMonth,
			year: currentYear,
			amount: props.feeCategories[0]?.default_amount || 25e4,
			due_date: new Date(currentYear, currentMonth - 1, 10).toISOString().split("T")[0],
			notes: ""
		});
		let searchTimeout = null;
		const applyFilters = () => {
			clearTimeout(searchTimeout);
			searchTimeout = setTimeout(() => {
				router.get(route("finance.bills.index"), {
					search: search.value || void 0,
					classroom_id: classroomId.value || void 0,
					fee_category_id: feeCategoryId.value || void 0,
					status: status.value || void 0,
					month: month.value || void 0,
					year: year.value || void 0
				}, {
					preserveState: true,
					preserveScroll: true,
					replace: true
				});
			}, 300);
		};
		watch([
			search,
			classroomId,
			feeCategoryId,
			status,
			month,
			year
		], () => {
			applyFilters();
		});
		const formatRupiah = (val) => {
			return new Intl.NumberFormat("id-ID", {
				style: "currency",
				currency: "IDR",
				minimumFractionDigits: 0
			}).format(Number(val) || 0);
		};
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push(ssrRenderComponent(unref(Head), { title: "Manajemen Tagihan & SPP Massal - Portal Sekolah" }, null, _parent));
			_push(`<div class="min-h-screen bg-slate-50 font-sans text-slate-800 flex">`);
			_push(ssrRenderComponent(_sfc_main$1, { sectionTitle: "Operasional Sekolah" }, null, _parent));
			_push(`<div class="flex-1 lg:pl-64 flex flex-col min-w-0"><header class="h-auto min-h-16 py-3 border-b border-slate-200 bg-white sticky top-0 z-30 px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 shadow-sm"><div class="flex items-center gap-3 min-w-0"><div class="p-2 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200 shrink-0"><svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"></path></svg></div><div class="min-w-0"><h1 class="font-bold text-base sm:text-lg text-slate-900 leading-tight truncate">Manajemen Tagihan Siswa &amp; SPP Massal</h1><p class="text-xs text-slate-500 truncate">Penerbitan tagihan serentak, kontrol piutang SPP, dan status pelunasan</p></div></div><div class="flex flex-wrap items-center gap-2.5 shrink-0">`);
			_push(ssrRenderComponent(unref(Link), {
				href: _ctx.route("finance.fee-categories.index"),
				class: "text-xs font-semibold px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 transition-colors border border-slate-300 shadow-sm inline-flex items-center gap-1.5"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`<span${_scopeId}>Pos Tarif Biaya</span>`);
					else return [createVNode("span", null, "Pos Tarif Biaya")];
				}),
				_: 1
			}, _parent));
			_push(ssrRenderComponent(unref(Link), {
				href: _ctx.route("finance.pos"),
				class: "text-xs font-semibold px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white transition-colors shadow-sm inline-flex items-center gap-1.5"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`<svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"${_scopeId}></path></svg><span${_scopeId}>Buka POS Kasir</span>`);
					else return [(openBlock(), createBlock("svg", {
						class: "w-3.5 h-3.5",
						fill: "none",
						viewBox: "0 0 24 24",
						stroke: "currentColor"
					}, [createVNode("path", {
						"stroke-linecap": "round",
						"stroke-linejoin": "round",
						"stroke-width": "2",
						d: "M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"
					})])), createVNode("span", null, "Buka POS Kasir")];
				}),
				_: 1
			}, _parent));
			_push(`</div></header><main class="flex-1 p-4 sm:p-6 space-y-6 max-w-7xl w-full mx-auto">`);
			if (_ctx.$page.props.flash?.status) _push(`<div class="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center justify-between text-sm"><div class="flex items-center gap-2"><svg class="w-5 h-5 text-emerald-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg><span>${ssrInterpolate(_ctx.$page.props.flash.status)}</span></div></div>`);
			else _push(`<!---->`);
			if (_ctx.$page.props.errors?.error) _push(`<div class="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 flex items-center justify-between text-sm"><div class="flex items-center gap-2"><svg class="w-5 h-5 text-rose-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg><span>${ssrInterpolate(_ctx.$page.props.errors.error)}</span></div></div>`);
			else _push(`<!---->`);
			_push(`<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><div class="flex items-center justify-between"><span class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Terbit Tagihan</span><span class="p-2 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-200"><svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg></span></div><div class="mt-3"><div class="text-2xl font-black text-slate-900 truncate">${ssrInterpolate(formatRupiah(__props.stats.total_billed))}</div><div class="text-xs text-slate-500 mt-0.5">${ssrInterpolate(__props.stats.total_bills)} Tagihan Diterbitkan</div></div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><div class="flex items-center justify-between"><span class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Kas Masuk (Terbayar)</span><span class="p-2 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200"><svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg></span></div><div class="mt-3"><div class="text-2xl font-black text-emerald-600 truncate">${ssrInterpolate(formatRupiah(__props.stats.total_collected))}</div><div class="text-xs text-slate-500 mt-0.5">${ssrInterpolate(__props.stats.paid_count)} Tagihan Telah Lunas</div></div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><div class="flex items-center justify-between"><span class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Piutang Tertunggak</span><span class="p-2 rounded-xl bg-rose-50 text-rose-600 border border-rose-200"><svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg></span></div><div class="mt-3"><div class="text-2xl font-black text-rose-600 truncate">${ssrInterpolate(formatRupiah(__props.stats.total_arrears))}</div><div class="text-xs text-slate-500 mt-0.5">${ssrInterpolate(__props.stats.unpaid_count)} Tagihan Belum Lunas</div></div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><div class="flex items-center justify-between"><span class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Rasio Pelunasan</span><span class="p-2 rounded-xl bg-amber-50 text-amber-600 border border-amber-200"><svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path></svg></span></div><div class="mt-3"><div class="text-2xl font-black text-amber-600">${ssrInterpolate(__props.stats.total_billed > 0 ? Math.round(__props.stats.total_collected / __props.stats.total_billed * 100) : 0)}% </div><div class="text-xs text-slate-500 mt-0.5">Tingkat Kolektibilitas Tagihan</div></div></div></div><div class="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3"><button type="button" class="${ssrRenderClass(["px-4 py-2 rounded-xl text-xs font-bold transition", activeTab.value === "bills" ? "bg-emerald-600 text-white shadow-sm" : "bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-slate-200"])}"> 📄 Daftar Tagihan Siswa (${ssrInterpolate(__props.stats.total_bills)}) </button><button type="button" class="${ssrRenderClass(["px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2", activeTab.value === "pending_payments" ? "bg-indigo-600 text-white shadow-sm" : "bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-slate-200"])}"><span>🏦 Verifikasi Bukti Transfer Bank</span><span class="${ssrRenderClass([__props.pendingPayments.length > 0 ? "bg-amber-50 text-amber-700 border-amber-200" : "bg-slate-100 text-slate-600 border-slate-200", "px-2 py-0.5 rounded-full text-[10px] font-black border"])}">${ssrInterpolate(__props.pendingPayments.length)} Menunggu </span></button></div>`);
			if (activeTab.value === "pending_payments") {
				_push(`<div class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden"><div class="px-6 py-4 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between"><div><h3 class="text-sm font-bold text-slate-900">Antrean Verifikasi Bukti Transfer Bank Siswa / Orang Tua</h3><p class="text-xs text-slate-500">Periksa kesesuaian mutasi rekening dan berkas bukti transfer sebelum menyatakan lunas</p></div></div><div class="overflow-x-auto"><table class="w-full text-left text-sm text-slate-700"><thead class="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200"><tr><th class="px-6 py-4">No. Pembayaran &amp; Tanggal</th><th class="px-6 py-4">Siswa &amp; Rombel</th><th class="px-6 py-4">Alokasi Tagihan</th><th class="px-6 py-4">Nominal &amp; Ref</th><th class="px-6 py-4 text-center">Bukti Transfer</th><th class="px-6 py-4 text-right">Aksi Bendahara</th></tr></thead><tbody class="divide-y divide-slate-100 bg-white"><!--[-->`);
				ssrRenderList(__props.pendingPayments, (pmt) => {
					_push(`<tr class="hover:bg-slate-50/80 transition-colors"><td class="px-6 py-4 whitespace-nowrap"><div class="font-mono text-xs font-bold text-indigo-600">${ssrInterpolate(pmt.payment_number)}</div><div class="text-xs text-slate-500 mt-0.5">${ssrInterpolate(pmt.payment_date_formatted)}</div></td><td class="px-6 py-4 whitespace-nowrap"><div class="font-semibold text-slate-900">${ssrInterpolate(pmt.student_name)}</div><div class="text-xs text-slate-500 mt-0.5"> NISN: ${ssrInterpolate(pmt.student_nisn)} • <span class="text-indigo-600 font-medium">${ssrInterpolate(pmt.classroom_name)}</span></div></td><td class="px-6 py-4"><!--[-->`);
					ssrRenderList(pmt.bills_titles, (t, idx) => {
						_push(`<div class="text-xs font-medium text-slate-700"> • ${ssrInterpolate(t)}</div>`);
					});
					_push(`<!--]-->`);
					if (pmt.notes) _push(`<div class="text-[11px] text-slate-500 italic mt-0.5">&quot;${ssrInterpolate(pmt.notes)}&quot;</div>`);
					else _push(`<!---->`);
					_push(`</td><td class="px-6 py-4 whitespace-nowrap"><div class="font-bold text-emerald-600 font-mono">${ssrInterpolate(formatRupiah(pmt.amount))}</div><div class="text-[11px] text-slate-500 font-mono">Ref: ${ssrInterpolate(pmt.reference_number)}</div></td><td class="px-6 py-4 text-center whitespace-nowrap">`);
					if (pmt.has_proof && pmt.proof_url) _push(`<a${ssrRenderAttr("href", pmt.proof_url)} target="_blank" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-semibold transition"><span>📎 Lihat Bukti</span></a>`);
					else _push(`<span class="text-xs text-slate-400">-</span>`);
					_push(`</td><td class="px-6 py-4 text-right whitespace-nowrap"><div class="inline-flex items-center gap-2"><button type="button" class="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition"> ✓ Verifikasi Lunas </button><button type="button" class="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold transition"> ✕ Tolak </button></div></td></tr>`);
				});
				_push(`<!--]-->`);
				if (__props.pendingPayments.length === 0) _push(`<tr><td colspan="6" class="px-6 py-12 text-center text-slate-500"> Tidak ada antrean bukti transfer bank yang menunggu verifikasi saat ini. </td></tr>`);
				else _push(`<!---->`);
				_push(`</tbody></table></div></div>`);
			} else _push(`<!---->`);
			_push(`<div class="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col md:flex-row gap-4 items-center justify-between shadow-sm" style="${ssrRenderStyle(activeTab.value === "bills" ? null : { display: "none" })}"><div class="flex flex-wrap items-center gap-3 w-full md:w-auto"><div class="relative w-full sm:w-60"><input${ssrRenderAttr("value", search.value)} type="text" placeholder="Cari nama, NISN, no invoice..." class="w-full bg-white border border-slate-300 rounded-xl px-4 py-2 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all pl-9"><svg class="w-4 h-4 text-slate-400 absolute left-3 top-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg></div><select class="bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"><option value=""${ssrIncludeBooleanAttr(Array.isArray(classroomId.value) ? ssrLooseContain(classroomId.value, "") : ssrLooseEqual(classroomId.value, "")) ? " selected" : ""}>Semua Kelas</option><!--[-->`);
			ssrRenderList(__props.classrooms, (c) => {
				_push(`<option${ssrRenderAttr("value", c.id)}${ssrIncludeBooleanAttr(Array.isArray(classroomId.value) ? ssrLooseContain(classroomId.value, c.id) : ssrLooseEqual(classroomId.value, c.id)) ? " selected" : ""}>${ssrInterpolate(c.name)}</option>`);
			});
			_push(`<!--]--></select><select class="bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"><option value=""${ssrIncludeBooleanAttr(Array.isArray(feeCategoryId.value) ? ssrLooseContain(feeCategoryId.value, "") : ssrLooseEqual(feeCategoryId.value, "")) ? " selected" : ""}>Semua Kategori</option><!--[-->`);
			ssrRenderList(__props.feeCategories, (cat) => {
				_push(`<option${ssrRenderAttr("value", cat.id)}${ssrIncludeBooleanAttr(Array.isArray(feeCategoryId.value) ? ssrLooseContain(feeCategoryId.value, cat.id) : ssrLooseEqual(feeCategoryId.value, cat.id)) ? " selected" : ""}>${ssrInterpolate(cat.name)}</option>`);
			});
			_push(`<!--]--></select><select class="bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"><option value=""${ssrIncludeBooleanAttr(Array.isArray(status.value) ? ssrLooseContain(status.value, "") : ssrLooseEqual(status.value, "")) ? " selected" : ""}>Semua Status</option><option value="unpaid"${ssrIncludeBooleanAttr(Array.isArray(status.value) ? ssrLooseContain(status.value, "unpaid") : ssrLooseEqual(status.value, "unpaid")) ? " selected" : ""}>Belum Lunas</option><option value="partial"${ssrIncludeBooleanAttr(Array.isArray(status.value) ? ssrLooseContain(status.value, "partial") : ssrLooseEqual(status.value, "partial")) ? " selected" : ""}>Bayar Sebagian</option><option value="paid"${ssrIncludeBooleanAttr(Array.isArray(status.value) ? ssrLooseContain(status.value, "paid") : ssrLooseEqual(status.value, "paid")) ? " selected" : ""}>Lunas</option></select><select class="bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"><option value=""${ssrIncludeBooleanAttr(Array.isArray(month.value) ? ssrLooseContain(month.value, "") : ssrLooseEqual(month.value, "")) ? " selected" : ""}>Semua Bulan</option><!--[-->`);
			ssrRenderList(months, (m) => {
				_push(`<option${ssrRenderAttr("value", m.value)}${ssrIncludeBooleanAttr(Array.isArray(month.value) ? ssrLooseContain(month.value, m.value) : ssrLooseEqual(month.value, m.value)) ? " selected" : ""}>${ssrInterpolate(m.label)}</option>`);
			});
			_push(`<!--]--></select></div><button class="w-full md:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-all shrink-0"><svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg><span>Terbitkan Tagihan Massal</span></button></div><div class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden" style="${ssrRenderStyle(activeTab.value === "bills" ? null : { display: "none" })}"><div class="overflow-x-auto"><table class="w-full text-left text-sm text-slate-700"><thead class="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200"><tr><th class="px-6 py-4">Nomor &amp; Judul Tagihan</th><th class="px-6 py-4">Siswa &amp; Rombel</th><th class="px-6 py-4">Nominal</th><th class="px-6 py-4 text-center">Status</th><th class="px-6 py-4">Jatuh Tempo</th><th class="px-6 py-4 text-right">Aksi</th></tr></thead><tbody class="divide-y divide-slate-100 bg-white"><!--[-->`);
			ssrRenderList(__props.bills.data, (item) => {
				_push(`<tr class="hover:bg-slate-50/80 transition-colors"><td class="px-6 py-4 whitespace-nowrap"><div class="font-mono text-xs text-indigo-600 font-bold">${ssrInterpolate(item.bill_number)}</div><div class="font-bold text-slate-900 text-sm mt-0.5">${ssrInterpolate(item.title)}</div><div class="text-xs text-slate-500">${ssrInterpolate(item.category_name)}</div></td><td class="px-6 py-4 whitespace-nowrap"><div class="font-semibold text-slate-900">${ssrInterpolate(item.student_name)}</div><div class="flex items-center gap-2 text-xs text-slate-500 mt-0.5"><span>NISN: ${ssrInterpolate(item.student_nisn)}</span><span>•</span><span class="text-indigo-600 font-medium">${ssrInterpolate(item.classroom_name)}</span></div></td><td class="px-6 py-4 whitespace-nowrap"><div class="font-bold text-slate-900">${ssrInterpolate(formatRupiah(item.amount))}</div>`);
				if (item.status === "partial") _push(`<div class="text-xs text-amber-600 font-medium mt-0.5"> Sisa: ${ssrInterpolate(formatRupiah(item.remaining_amount))}</div>`);
				else if (item.status === "paid") _push(`<div class="text-xs text-emerald-600 font-medium mt-0.5"> Lunas </div>`);
				else _push(`<div class="text-xs text-rose-600 font-medium mt-0.5"> Belum Terbayar </div>`);
				_push(`</td><td class="px-6 py-4 text-center whitespace-nowrap">`);
				if (item.status === "paid") _push(`<span class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200"> Lunas </span>`);
				else if (item.status === "partial") _push(`<span class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200"> Sebagian </span>`);
				else _push(`<span class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200"> Belum Bayar </span>`);
				_push(`</td><td class="px-6 py-4 whitespace-nowrap text-xs text-slate-600">${ssrInterpolate(item.due_date_formatted)}</td><td class="px-6 py-4 whitespace-nowrap text-right text-sm"><div class="inline-flex items-center gap-2">`);
				if (item.status !== "paid") _push(ssrRenderComponent(unref(Link), {
					href: _ctx.route("finance.pos"),
					class: "px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 transition-colors text-xs font-semibold",
					title: "Bayar di POS Kasir"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(` Bayar `);
						else return [createTextVNode(" Bayar ")];
					}),
					_: 2
				}, _parent));
				else _push(`<!---->`);
				_push(`<button${ssrIncludeBooleanAttr(item.paid_amount > 0) ? " disabled" : ""} class="${ssrRenderClass([item.paid_amount > 0 ? "opacity-40 cursor-not-allowed" : "hover:bg-rose-100", "px-2.5 py-1.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 transition-colors text-xs font-medium"])}" title="Hapus Tagihan"> Hapus </button></div></td></tr>`);
			});
			_push(`<!--]-->`);
			if (__props.bills.data.length === 0) _push(`<tr><td colspan="6" class="px-6 py-12 text-center text-slate-500"><svg class="w-12 h-12 mx-auto mb-3 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg><p class="font-medium text-slate-600">Tidak ada tagihan siswa yang cocok dengan filter</p><p class="text-xs text-slate-500 mt-1">Gunakan tombol &quot;Terbitkan Tagihan Massal&quot; untuk membuat tagihan baru</p></td></tr>`);
			else _push(`<!---->`);
			_push(`</tbody></table></div>`);
			if (__props.bills.links && __props.bills.links.length > 3) {
				_push(`<div class="px-6 py-4 border-t border-slate-200 bg-slate-50/50 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500"><div> Menampilkan <span class="font-semibold text-slate-800">${ssrInterpolate(__props.bills.from || 0)}</span> - <span class="font-semibold text-slate-800">${ssrInterpolate(__props.bills.to || 0)}</span> dari <span class="font-semibold text-slate-800">${ssrInterpolate(__props.bills.total)}</span> tagihan </div><div class="flex items-center gap-1"><!--[-->`);
				ssrRenderList(__props.bills.links, (link, i) => {
					_push(`<!--[-->`);
					if (link.url) _push(ssrRenderComponent(unref(Link), {
						href: link.url,
						class: [link.active ? "bg-emerald-600 text-white font-bold border-emerald-600" : "bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 border-slate-200", "px-3 py-1.5 rounded-lg border transition-colors"],
						"preserve-scroll": ""
					}, null, _parent));
					else _push(`<span class="${ssrRenderClass(["px-3 py-1.5 rounded-lg bg-slate-50 text-slate-400 border border-slate-200 cursor-not-allowed"])}">${link.label ?? ""}</span>`);
					_push(`<!--]-->`);
				});
				_push(`<!--]--></div></div>`);
			} else _push(`<!---->`);
			_push(`</div></main></div></div>`);
			if (isBatchModalOpen.value) {
				_push(`<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"><div class="bg-white border border-slate-200 rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl text-slate-800"><div class="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/80"><div class="flex items-center gap-2.5"><div class="p-2 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200"><svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg></div><div><h3 class="font-bold text-slate-900 text-base">Terbitkan Tagihan Siswa Massal (Batch 1-Klik)</h3><p class="text-xs text-slate-500">Generate tagihan untuk rombel kelas atau seluruh angkatan sekaligus</p></div></div><button class="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"><svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg></button></div><form class="p-6 space-y-4"><div class="grid grid-cols-1 md:grid-cols-2 gap-4"><div><label class="block text-xs font-semibold text-slate-700 mb-1.5"> Kategori / Pos Biaya <span class="text-rose-500">*</span></label><select class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500" required><!--[-->`);
				ssrRenderList(__props.feeCategories, (cat) => {
					_push(`<option${ssrRenderAttr("value", cat.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(batchForm).fee_category_id) ? ssrLooseContain(unref(batchForm).fee_category_id, cat.id) : ssrLooseEqual(unref(batchForm).fee_category_id, cat.id)) ? " selected" : ""}>${ssrInterpolate(cat.name)} (${ssrInterpolate(cat.is_recurring ? "Bulanan" : "Insidental")}) </option>`);
				});
				_push(`<!--]--></select>`);
				if (unref(batchForm).errors.fee_category_id) _push(`<div class="text-xs text-rose-600 mt-1">${ssrInterpolate(unref(batchForm).errors.fee_category_id)}</div>`);
				else _push(`<!---->`);
				_push(`</div><div><label class="block text-xs font-semibold text-slate-700 mb-1.5"> Tahun Ajaran <span class="text-rose-500">*</span></label><select class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500" required><!--[-->`);
				ssrRenderList(__props.academicYears, (yr) => {
					_push(`<option${ssrRenderAttr("value", yr.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(batchForm).academic_year_id) ? ssrLooseContain(unref(batchForm).academic_year_id, yr.id) : ssrLooseEqual(unref(batchForm).academic_year_id, yr.id)) ? " selected" : ""}>${ssrInterpolate(yr.name)} ${ssrInterpolate(yr.is_active ? "(Aktif)" : "")}</option>`);
				});
				_push(`<!--]--></select>`);
				if (unref(batchForm).errors.academic_year_id) _push(`<div class="text-xs text-rose-600 mt-1">${ssrInterpolate(unref(batchForm).errors.academic_year_id)}</div>`);
				else _push(`<!---->`);
				_push(`</div><div class="col-span-2"><label class="block text-xs font-semibold text-slate-700 mb-1.5"> Target Siswa Penerima Tagihan <span class="text-rose-500">*</span></label><div class="grid grid-cols-1 sm:grid-cols-3 gap-2"><label class="${ssrRenderClass([unref(batchForm).target_type === "classroom" ? "bg-emerald-50 border-emerald-500 text-emerald-700" : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50", "border rounded-xl p-2.5 flex items-center gap-2 cursor-pointer transition-all text-xs font-semibold"])}"><input type="radio"${ssrIncludeBooleanAttr(ssrLooseEqual(unref(batchForm).target_type, "classroom")) ? " checked" : ""} value="classroom" class="text-emerald-600 border-slate-300 focus:ring-emerald-500"><span>Per Rombel Kelas</span></label><label class="${ssrRenderClass([unref(batchForm).target_type === "grade_level" ? "bg-emerald-50 border-emerald-500 text-emerald-700" : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50", "border rounded-xl p-2.5 flex items-center gap-2 cursor-pointer transition-all text-xs font-semibold"])}"><input type="radio"${ssrIncludeBooleanAttr(ssrLooseEqual(unref(batchForm).target_type, "grade_level")) ? " checked" : ""} value="grade_level" class="text-emerald-600 border-slate-300 focus:ring-emerald-500"><span>Per Tingkat Kelas</span></label><label class="${ssrRenderClass([unref(batchForm).target_type === "all" ? "bg-emerald-50 border-emerald-500 text-emerald-700" : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50", "border rounded-xl p-2.5 flex items-center gap-2 cursor-pointer transition-all text-xs font-semibold"])}"><input type="radio"${ssrIncludeBooleanAttr(ssrLooseEqual(unref(batchForm).target_type, "all")) ? " checked" : ""} value="all" class="text-emerald-600 border-slate-300 focus:ring-emerald-500"><span>Semua Siswa Aktif</span></label></div></div>`);
				if (unref(batchForm).target_type === "classroom") {
					_push(`<div class="col-span-2"><label class="block text-xs font-semibold text-slate-700 mb-1.5"> Pilih Rombongan Belajar (Kelas) <span class="text-rose-500">*</span></label><select class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500" required><!--[-->`);
					ssrRenderList(__props.classrooms, (c) => {
						_push(`<option${ssrRenderAttr("value", c.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(batchForm).classroom_id) ? ssrLooseContain(unref(batchForm).classroom_id, c.id) : ssrLooseEqual(unref(batchForm).classroom_id, c.id)) ? " selected" : ""}>${ssrInterpolate(c.name)}</option>`);
					});
					_push(`<!--]--></select></div>`);
				} else _push(`<!---->`);
				if (unref(batchForm).target_type === "grade_level") {
					_push(`<div class="col-span-2"><label class="block text-xs font-semibold text-slate-700 mb-1.5"> Pilih Tingkat Kelas <span class="text-rose-500">*</span></label><select class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500" required><!--[-->`);
					ssrRenderList(__props.gradeLevels, (lvl) => {
						_push(`<option${ssrRenderAttr("value", lvl.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(batchForm).grade_level_id) ? ssrLooseContain(unref(batchForm).grade_level_id, lvl.id) : ssrLooseEqual(unref(batchForm).grade_level_id, lvl.id)) ? " selected" : ""}>${ssrInterpolate(lvl.name)}</option>`);
					});
					_push(`<!--]--></select></div>`);
				} else _push(`<!---->`);
				_push(`<div class="col-span-2"><label class="block text-xs font-semibold text-slate-700 mb-1.5"> Judul Tagihan <span class="text-rose-500">*</span></label><input${ssrRenderAttr("value", unref(batchForm).title)} type="text" placeholder="Contoh: SPP Bulan Oktober 2026" class="w-full bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500" required>`);
				if (unref(batchForm).errors.title) _push(`<div class="text-xs text-rose-600 mt-1">${ssrInterpolate(unref(batchForm).errors.title)}</div>`);
				else _push(`<!---->`);
				_push(`</div><div><label class="block text-xs font-semibold text-slate-700 mb-1.5"> Bulan Pembayaran </label><select class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"><!--[-->`);
				ssrRenderList(months, (m) => {
					_push(`<option${ssrRenderAttr("value", m.value)}${ssrIncludeBooleanAttr(Array.isArray(unref(batchForm).month) ? ssrLooseContain(unref(batchForm).month, m.value) : ssrLooseEqual(unref(batchForm).month, m.value)) ? " selected" : ""}>${ssrInterpolate(m.label)}</option>`);
				});
				_push(`<!--]--></select></div><div><label class="block text-xs font-semibold text-slate-700 mb-1.5"> Tahun <span class="text-rose-500">*</span></label><input${ssrRenderAttr("value", unref(batchForm).year)} type="number" min="2020" max="2035" class="w-full bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500" required></div><div><label class="block text-xs font-semibold text-slate-700 mb-1.5"> Nominal Tagihan per Siswa (Rp) <span class="text-rose-500">*</span></label><input${ssrRenderAttr("value", unref(batchForm).amount)} type="number" min="1000" step="1000" class="w-full bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 font-bold" required>`);
				if (unref(batchForm).errors.amount) _push(`<div class="text-xs text-rose-600 mt-1">${ssrInterpolate(unref(batchForm).errors.amount)}</div>`);
				else _push(`<!---->`);
				_push(`</div><div><label class="block text-xs font-semibold text-slate-700 mb-1.5"> Jatuh Tempo (Due Date) </label><input${ssrRenderAttr("value", unref(batchForm).due_date)} type="date" class="w-full bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"></div></div><div class="p-3 bg-indigo-50 border border-indigo-200 rounded-xl text-xs text-indigo-700 flex items-center gap-2"><svg class="w-4 h-4 text-indigo-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg><span>Sistem secara otomatis memeriksa duplikasi. Siswa yang sudah memiliki tagihan pada pos dan bulan yang sama akan otomatis dilewati.</span></div><div class="pt-4 border-t border-slate-200 flex items-center justify-end gap-3"><button type="button" class="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"> Batal </button><button type="submit"${ssrIncludeBooleanAttr(unref(batchForm).processing) ? " disabled" : ""} class="px-5 py-2.5 rounded-xl text-sm font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-all disabled:opacity-50 inline-flex items-center gap-2"><svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg><span>${ssrInterpolate(unref(batchForm).processing ? "Menerbitkan..." : "Terbitkan Tagihan Sekarang")}</span></button></div></form></div></div>`);
			} else _push(`<!---->`);
			_push(`<!--]-->`);
		};
	}
};
var _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Finance/Bills/Index.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
