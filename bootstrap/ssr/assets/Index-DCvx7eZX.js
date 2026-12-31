import { createBlock, createVNode, openBlock, ref, unref, useSSRContext, withCtx } from "vue";
import { ssrIncludeBooleanAttr, ssrInterpolate, ssrLooseContain, ssrRenderAttr, ssrRenderClass, ssrRenderComponent, ssrRenderList } from "vue/server-renderer";
import { Head, Link, useForm, usePage } from "@inertiajs/vue3";
import { t as _sfc_main$1 } from "./Sidebar-sUaArL0x.js";
// resources/js/Pages/Finance/FeeCategories/Index.vue
var _sfc_main = {
	__name: "Index",
	__ssrInlineRender: true,
	props: { categories: Array },
	setup(__props) {
		usePage();
		const isModalOpen = ref(false);
		const isEditing = ref(false);
		ref(null);
		const form = useForm({
			code: "",
			name: "",
			default_amount: 25e4,
			is_recurring: true,
			is_active: true,
			description: ""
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
			_push(ssrRenderComponent(unref(Head), { title: "Master Pos Tarif & Kategori Biaya - Portal Sekolah" }, null, _parent));
			_push(`<div class="min-h-screen bg-slate-50 font-sans text-slate-800 flex">`);
			_push(ssrRenderComponent(_sfc_main$1, { sectionTitle: "Operasional Sekolah" }, null, _parent));
			_push(`<div class="flex-1 lg:pl-64 flex flex-col min-w-0"><header class="h-auto min-h-16 py-3 border-b border-slate-200 bg-white sticky top-0 z-30 px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 shadow-sm"><div class="flex items-center gap-3 min-w-0"><div class="p-2 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200 shrink-0"><svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"></path></svg></div><div class="min-w-0"><h1 class="font-bold text-base sm:text-lg text-slate-900 leading-tight truncate">Master Pos Tarif &amp; Kategori Biaya</h1><p class="text-xs text-slate-500 truncate">Pengaturan jenis biaya sekolah, tarif default, dan sifat tagihan</p></div></div><div class="flex items-center gap-2.5 shrink-0">`);
			_push(ssrRenderComponent(unref(Link), {
				href: _ctx.route("finance.bills.index"),
				class: "text-xs font-semibold px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 transition-colors border border-slate-300 shadow-sm inline-flex items-center gap-1.5"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`<svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"${_scopeId}></path></svg><span${_scopeId}>Daftar Tagihan Siswa</span>`);
					else return [(openBlock(), createBlock("svg", {
						class: "w-3.5 h-3.5",
						fill: "none",
						viewBox: "0 0 24 24",
						stroke: "currentColor"
					}, [createVNode("path", {
						"stroke-linecap": "round",
						"stroke-linejoin": "round",
						"stroke-width": "2",
						d: "M10 19l-7-7m0 0l7-7m-7 7h18"
					})])), createVNode("span", null, "Daftar Tagihan Siswa")];
				}),
				_: 1
			}, _parent));
			_push(`</div></header><main class="flex-1 p-4 sm:p-6 space-y-6 max-w-7xl w-full mx-auto">`);
			if (_ctx.$page.props.flash?.status) _push(`<div class="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center justify-between text-sm"><div class="flex items-center gap-2"><svg class="w-5 h-5 text-emerald-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg><span>${ssrInterpolate(_ctx.$page.props.flash.status)}</span></div></div>`);
			else _push(`<!---->`);
			if (_ctx.$page.props.errors?.error) _push(`<div class="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 flex items-center justify-between text-sm"><div class="flex items-center gap-2"><svg class="w-5 h-5 text-rose-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg><span>${ssrInterpolate(_ctx.$page.props.errors.error)}</span></div></div>`);
			else _push(`<!---->`);
			_push(`<div class="grid grid-cols-1 sm:grid-cols-3 gap-4"><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><div class="flex items-center justify-between"><span class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Pos Biaya</span><span class="p-2 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200"><svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg></span></div><div class="mt-3 flex items-baseline gap-2"><span class="text-3xl font-black text-slate-900">${ssrInterpolate(__props.categories.length)}</span><span class="text-xs text-slate-500">Kategori Biaya</span></div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><div class="flex items-center justify-between"><span class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Tagihan Bulanan (SPP)</span><span class="p-2 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-200"><svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg></span></div><div class="mt-3 flex items-baseline gap-2"><span class="text-3xl font-black text-indigo-600">${ssrInterpolate(__props.categories.filter((c) => c.is_recurring).length)}</span><span class="text-xs text-slate-500">Pos Berulang</span></div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><div class="flex items-center justify-between"><span class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Biaya Insidental</span><span class="p-2 rounded-xl bg-amber-50 text-amber-600 border border-amber-200"><svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"></path></svg></span></div><div class="mt-3 flex items-baseline gap-2"><span class="text-3xl font-black text-amber-600">${ssrInterpolate(__props.categories.filter((c) => !c.is_recurring).length)}</span><span class="text-xs text-slate-500">Pos Sekali Bayar</span></div></div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4 shadow-sm"><div><h3 class="font-bold text-slate-900 text-sm">Daftar Kategori &amp; Tarif Standar</h3><p class="text-xs text-slate-500">Tarif default akan otomatis mengisi form saat menerbitkan tagihan massal</p></div><button class="inline-flex items-center gap-2 px-4 py-2 rounded-xl font-semibold text-sm bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-all shrink-0"><svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg><span>Tambah Pos Tarif</span></button></div><div class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden"><div class="overflow-x-auto"><table class="w-full text-left text-sm text-slate-700"><thead class="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200"><tr><th class="px-6 py-4">Kode</th><th class="px-6 py-4">Nama Pos Biaya</th><th class="px-6 py-4">Tarif Standar</th><th class="px-6 py-4">Sifat Tagihan</th><th class="px-6 py-4 text-center">Status</th><th class="px-6 py-4 text-center">Tagihan Terkait</th><th class="px-6 py-4 text-right">Aksi</th></tr></thead><tbody class="divide-y divide-slate-100 bg-white"><!--[-->`);
			ssrRenderList(__props.categories, (item) => {
				_push(`<tr class="hover:bg-slate-50/80 transition-colors"><td class="px-6 py-4 font-mono font-bold whitespace-nowrap"><span class="inline-flex items-center px-2.5 py-1 rounded-lg text-xs bg-slate-100 border border-slate-200 text-slate-700">${ssrInterpolate(item.code)}</span></td><td class="px-6 py-4 whitespace-nowrap"><div class="font-bold text-slate-900 text-sm">${ssrInterpolate(item.name)}</div><div class="text-xs text-slate-500">${ssrInterpolate(item.description || "Tidak ada keterangan tambahan")}</div></td><td class="px-6 py-4 whitespace-nowrap font-bold text-slate-900">${ssrInterpolate(formatRupiah(item.default_amount))}</td><td class="px-6 py-4 whitespace-nowrap">`);
				if (item.is_recurring) _push(`<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200"> Bulanan (Berulang) </span>`);
				else _push(`<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200"> Insidental (Sekali) </span>`);
				_push(`</td><td class="px-6 py-4 text-center whitespace-nowrap"><span class="${ssrRenderClass([item.is_active ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-slate-100 text-slate-600 border-slate-200", "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border"])}">${ssrInterpolate(item.is_active ? "Aktif" : "Nonaktif")}</span></td><td class="px-6 py-4 text-center whitespace-nowrap text-xs text-slate-500"><span class="font-bold text-slate-800">${ssrInterpolate(item.bills_count)}</span> Tagihan </td><td class="px-6 py-4 whitespace-nowrap text-right text-sm"><div class="inline-flex items-center gap-2"><button class="px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 transition-colors border border-slate-300 text-xs font-medium" title="Edit Pos Tarif"> Edit </button><button${ssrIncludeBooleanAttr(item.bills_count > 0) ? " disabled" : ""} class="${ssrRenderClass([item.bills_count > 0 ? "opacity-40 cursor-not-allowed" : "hover:bg-rose-100", "px-2.5 py-1.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 transition-colors text-xs font-medium"])}" title="Hapus Pos Tarif"> Hapus </button></div></td></tr>`);
			});
			_push(`<!--]-->`);
			if (__props.categories.length === 0) _push(`<tr><td colspan="7" class="px-6 py-12 text-center text-slate-500"><p class="font-medium text-slate-600">Belum ada pos tarif yang terdaftar</p></td></tr>`);
			else _push(`<!---->`);
			_push(`</tbody></table></div></div></main></div></div>`);
			if (isModalOpen.value) {
				_push(`<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"><div class="bg-white border border-slate-200 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl text-slate-800"><div class="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/80"><div class="flex items-center gap-2.5"><div class="p-2 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200"><svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg></div><div><h3 class="font-bold text-slate-900 text-base">${ssrInterpolate(isEditing.value ? "Edit Pos Tarif Biaya" : "Tambah Pos Tarif Biaya Baru")}</h3><p class="text-xs text-slate-500">Tentukan kode, nama pos biaya, dan tarif standar</p></div></div><button class="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"><svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg></button></div><form class="p-6 space-y-4"><div class="space-y-4"><div><label class="block text-xs font-semibold text-slate-700 mb-1.5"> Kode Pos Biaya <span class="text-rose-500">*</span></label><input${ssrRenderAttr("value", unref(form).code)} type="text" placeholder="Contoh: SPP-BULANAN, DSP-GEDUNG" class="w-full bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-sm font-mono text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 uppercase" required maxlength="50">`);
				if (unref(form).errors.code) _push(`<div class="text-xs text-rose-600 mt-1">${ssrInterpolate(unref(form).errors.code)}</div>`);
				else _push(`<!---->`);
				_push(`</div><div><label class="block text-xs font-semibold text-slate-700 mb-1.5"> Nama Pos Biaya <span class="text-rose-500">*</span></label><input${ssrRenderAttr("value", unref(form).name)} type="text" placeholder="Contoh: SPP Reguler Bulanan" class="w-full bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500" required maxlength="100">`);
				if (unref(form).errors.name) _push(`<div class="text-xs text-rose-600 mt-1">${ssrInterpolate(unref(form).errors.name)}</div>`);
				else _push(`<!---->`);
				_push(`</div><div><label class="block text-xs font-semibold text-slate-700 mb-1.5"> Tarif Standar (Rp) <span class="text-rose-500">*</span></label><input${ssrRenderAttr("value", unref(form).default_amount)} type="number" min="0" step="1000" class="w-full bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 font-bold" required>`);
				if (unref(form).errors.default_amount) _push(`<div class="text-xs text-rose-600 mt-1">${ssrInterpolate(unref(form).errors.default_amount)}</div>`);
				else _push(`<!---->`);
				_push(`</div><div><label class="block text-xs font-semibold text-slate-700 mb-1.5"> Keterangan (Opsional) </label><textarea rows="2" placeholder="Catatan pos biaya..." class="w-full bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500">${ssrInterpolate(unref(form).description)}</textarea></div><div class="space-y-2 pt-1"><label class="flex items-center gap-3 cursor-pointer"><input${ssrIncludeBooleanAttr(Array.isArray(unref(form).is_recurring) ? ssrLooseContain(unref(form).is_recurring, null) : unref(form).is_recurring) ? " checked" : ""} type="checkbox" class="w-4 h-4 text-indigo-600 bg-white border-slate-300 rounded focus:ring-indigo-500"><span class="text-sm font-medium text-slate-700">Tagihan Berulang (Bulanan seperti SPP)</span></label><label class="flex items-center gap-3 cursor-pointer"><input${ssrIncludeBooleanAttr(Array.isArray(unref(form).is_active) ? ssrLooseContain(unref(form).is_active, null) : unref(form).is_active) ? " checked" : ""} type="checkbox" class="w-4 h-4 text-indigo-600 bg-white border-slate-300 rounded focus:ring-indigo-500"><span class="text-sm font-medium text-slate-700">Pos Tarif Aktif</span></label></div></div><div class="pt-4 border-t border-slate-200 flex items-center justify-end gap-3"><button type="button" class="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"> Batal </button><button type="submit"${ssrIncludeBooleanAttr(unref(form).processing) ? " disabled" : ""} class="px-5 py-2 rounded-xl text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-all disabled:opacity-50">${ssrInterpolate(unref(form).processing ? "Menyimpan..." : isEditing.value ? "Perbarui Pos Biaya" : "Simpan Pos Biaya")}</button></div></form></div></div>`);
			} else _push(`<!---->`);
			_push(`<!--]-->`);
		};
	}
};
var _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Finance/FeeCategories/Index.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
