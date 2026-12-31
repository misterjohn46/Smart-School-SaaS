import { computed, createBlock, createTextVNode, createVNode, openBlock, ref, unref, useSSRContext, withCtx } from "vue";
import { ssrIncludeBooleanAttr, ssrInterpolate, ssrLooseContain, ssrLooseEqual, ssrRenderAttr, ssrRenderClass, ssrRenderComponent, ssrRenderList } from "vue/server-renderer";
import { Head, Link } from "@inertiajs/vue3";
import { t as _sfc_main$1 } from "./Sidebar-sUaArL0x.js";
// resources/js/Pages/Finance/PosKasir.vue
var _sfc_main = {
	__name: "PosKasir",
	__ssrInlineRender: true,
	props: {
		academicYears: Array,
		classrooms: Array,
		feeCategories: Array
	},
	setup(__props) {
		const searchQuery = ref("");
		const selectedClassroom = ref("");
		const searchResults = ref([]);
		const isSearching = ref(false);
		const selectedStudent = ref(null);
		const selectedBills = ref([]);
		const paymentMethod = ref("cash");
		const cashReceived = ref("");
		const walletPin = ref("");
		ref("");
		ref("");
		const isSubmitting = ref(false);
		const successMessage = ref("");
		const errorMessage = ref("");
		const lastPayment = ref(null);
		const totalPayAmount = computed(() => {
			return selectedBills.value.filter((b) => b.checked).reduce((sum, b) => sum + (parseFloat(b.amount) || 0), 0);
		});
		const cashChange = computed(() => {
			const received = parseFloat(cashReceived.value) || 0;
			return Math.max(0, received - totalPayAmount.value);
		});
		const formatRupiah = (val) => {
			return new Intl.NumberFormat("id-ID", {
				style: "currency",
				currency: "IDR",
				maximumFractionDigits: 0
			}).format(val || 0);
		};
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push(ssrRenderComponent(unref(Head), { title: "POS Kasir Pembayaran SPP & Keuangan Sekolah" }, null, _parent));
			_push(`<div class="min-h-screen bg-slate-50 font-sans text-slate-800 flex">`);
			_push(ssrRenderComponent(_sfc_main$1, { sectionTitle: "Operasional Sekolah" }, null, _parent));
			_push(`<div class="flex-1 lg:pl-64 flex flex-col min-w-0"><header class="h-auto min-h-16 py-3 border-b border-slate-200 bg-white sticky top-0 z-30 px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 shadow-sm"><div class="flex items-center gap-3 min-w-0"><div class="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 font-black text-lg shrink-0"> Rp </div><div class="min-w-0"><h1 class="text-base sm:text-lg font-bold text-slate-900 leading-tight truncate">POS Kasir SPP &amp; Keuangan Sekolah</h1><p class="text-xs text-slate-500 truncate">Terminal Penerimaan Kas Resmi • ${ssrInterpolate(_ctx.$page.props.tenant?.name || "Portal Keuangan Sekolah")}</p></div></div><div class="flex items-center gap-3 shrink-0">`);
			_push(ssrRenderComponent(unref(Link), {
				href: _ctx.route("dashboard"),
				class: "px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 border border-slate-300 shadow-sm transition inline-flex items-center gap-1.5"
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
			_push(`</div></header><main class="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto"><div class="grid grid-cols-1 lg:grid-cols-12 gap-6"><div class="lg:col-span-5 space-y-4"><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><h2 class="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-2"><svg class="w-4 h-4 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg> Cari Siswa / Scan Barcode KTS </h2><div class="space-y-3"><div class="relative"><input${ssrRenderAttr("value", searchQuery.value)} type="text" placeholder="Ketik Nama, NISN, atau Tap RFID..." class="w-full bg-white border border-slate-300 rounded-xl px-4 py-2.5 pr-16 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"><button class="absolute right-2 top-2 px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg transition"> Cari </button></div><div class="flex items-center gap-2"><select class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"><option value=""${ssrIncludeBooleanAttr(Array.isArray(selectedClassroom.value) ? ssrLooseContain(selectedClassroom.value, "") : ssrLooseEqual(selectedClassroom.value, "")) ? " selected" : ""}>Semua Kelas</option><!--[-->`);
			ssrRenderList(__props.classrooms, (c) => {
				_push(`<option${ssrRenderAttr("value", c.id)}${ssrIncludeBooleanAttr(Array.isArray(selectedClassroom.value) ? ssrLooseContain(selectedClassroom.value, c.id) : ssrLooseEqual(selectedClassroom.value, c.id)) ? " selected" : ""}>${ssrInterpolate(c.name)}</option>`);
			});
			_push(`<!--]--></select></div></div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm max-h-[500px] overflow-y-auto"><div class="flex items-center justify-between mb-3"><span class="text-xs font-bold text-slate-500">Hasil Pencarian (${ssrInterpolate(searchResults.value.length)})</span>`);
			if (isSearching.value) _push(`<span class="text-xs text-emerald-600 font-medium animate-pulse">Memuat...</span>`);
			else _push(`<!---->`);
			_push(`</div>`);
			if (searchResults.value.length === 0 && !isSearching.value) _push(`<div class="text-center py-8 text-slate-500 text-xs"> Masukkan nama siswa atau pilih kelas untuk menampilkan tunggakan. </div>`);
			else _push(`<!---->`);
			_push(`<div class="space-y-2"><!--[-->`);
			ssrRenderList(searchResults.value, (s) => {
				_push(`<div class="${ssrRenderClass(["p-3 rounded-xl border transition cursor-pointer text-left", selectedStudent.value?.id === s.id ? "bg-emerald-50 border-emerald-400 ring-1 ring-emerald-400" : "bg-white border-slate-200 hover:bg-slate-50/80 hover:border-slate-300"])}"><div class="flex items-center justify-between gap-2"><span class="text-sm font-bold text-slate-900">${ssrInterpolate(s.name)}</span><span class="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200 font-mono font-semibold">${ssrInterpolate(s.classroom)}</span></div><div class="flex items-center justify-between mt-1 text-xs text-slate-500"><span>NISN: ${ssrInterpolate(s.nisn)}</span><span class="text-rose-600 font-semibold">${ssrInterpolate(formatRupiah(s.total_arrears))}</span></div></div>`);
			});
			_push(`<!--]--></div></div></div><div class="lg:col-span-7 space-y-4">`);
			if (!selectedStudent.value) _push(`<div class="h-full min-h-[400px] bg-white border border-slate-200 rounded-2xl shadow-sm flex flex-col items-center justify-center p-8 text-center text-slate-500"><div class="w-16 h-16 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 mb-4"><svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"></path></svg></div><h3 class="text-base font-bold text-slate-800 mb-1">Belum Ada Siswa Dipilih</h3><p class="text-xs text-slate-500 max-w-sm">Pilih siswa pada panel kiri untuk melihat tagihan SPP, pos biaya gedung, dan memproses kuitansi pembayaran.</p></div>`);
			else {
				_push(`<div class="space-y-4"><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-4"><div><div class="text-xs text-indigo-600 font-semibold uppercase tracking-wider">Siswa Terpilih</div><h2 class="text-lg font-black text-slate-900">${ssrInterpolate(selectedStudent.value.name)}</h2><p class="text-xs text-slate-500">NISN: ${ssrInterpolate(selectedStudent.value.nisn)} • Kelas: ${ssrInterpolate(selectedStudent.value.classroom)}</p></div><div class="px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-right"><div class="text-[10px] text-emerald-700 font-semibold uppercase">Saldo Dompet Siswa</div><div class="text-sm font-black text-emerald-700 font-mono">${ssrInterpolate(formatRupiah(selectedStudent.value.wallet_balance))}</div></div></div>`);
				if (successMessage.value) {
					_push(`<div class="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex flex-wrap items-center justify-between gap-3"><div class="flex items-center gap-2"><svg class="w-5 h-5 text-emerald-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg><span class="font-medium">${ssrInterpolate(successMessage.value)}</span></div>`);
					if (lastPayment.value) _push(`<a${ssrRenderAttr("href", lastPayment.value.receipt_url)} target="_blank" class="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-xs shadow-sm transition"> Cetak Kuitansi Resmi 🖨️ </a>`);
					else _push(`<!---->`);
					_push(`</div>`);
				} else _push(`<!---->`);
				if (errorMessage.value) _push(`<div class="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2"><svg class="w-5 h-5 text-rose-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg><span class="font-medium">${ssrInterpolate(errorMessage.value)}</span></div>`);
				else _push(`<!---->`);
				_push(`<div class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden"><div class="px-4 py-3 border-b border-slate-200 bg-slate-50/70"><h3 class="text-xs font-bold uppercase tracking-wider text-slate-600">Daftar Tagihan Belum Lunas</h3></div>`);
				if (selectedBills.value.length === 0) _push(`<div class="text-center py-6 text-emerald-700 bg-emerald-50/40 text-xs font-medium"> 🎉 Siswa tidak memiliki tunggakan tagihan saat ini. </div>`);
				else {
					_push(`<div class="overflow-x-auto"><table class="w-full text-left text-sm text-slate-700"><thead class="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200"><tr><th class="px-4 py-3 w-10">Pilih</th><th class="px-4 py-3">Tagihan</th><th class="px-4 py-3 text-right">Nominal Bayar (Rp)</th></tr></thead><tbody class="divide-y divide-slate-100 bg-white"><!--[-->`);
					ssrRenderList(selectedBills.value, (b, idx) => {
						_push(`<tr class="hover:bg-slate-50/80 transition-colors"><td class="px-4 py-3"><input type="checkbox"${ssrIncludeBooleanAttr(Array.isArray(b.checked) ? ssrLooseContain(b.checked, null) : b.checked) ? " checked" : ""} class="w-4 h-4 rounded text-emerald-600 bg-white border-slate-300 focus:ring-indigo-500"></td><td class="px-4 py-3"><div class="text-xs font-bold text-slate-900">${ssrInterpolate(b.title)}</div><div class="text-[11px] text-slate-500">Sisa Tagihan: ${ssrInterpolate(formatRupiah(b.max_amount))}</div></td><td class="px-4 py-3 text-right"><input type="number"${ssrRenderAttr("value", b.amount)}${ssrIncludeBooleanAttr(!b.checked) ? " disabled" : ""}${ssrRenderAttr("max", b.max_amount)} class="w-32 bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-right font-mono font-bold text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 disabled:bg-slate-100 disabled:text-slate-400"></td></tr>`);
					});
					_push(`<!--]--></tbody></table></div>`);
				}
				_push(`</div><div class="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4"><div class="flex items-center justify-between border-b border-slate-200 pb-3"><span class="text-sm font-bold text-slate-700">Total Yang Akan Dibayar:</span><span class="text-2xl font-black text-emerald-600 font-mono">${ssrInterpolate(formatRupiah(totalPayAmount.value))}</span></div><div><label class="block text-xs font-bold text-slate-700 mb-2">Metode Pembayaran:</label><div class="grid grid-cols-2 sm:grid-cols-4 gap-2"><button type="button" class="${ssrRenderClass(["py-2.5 px-3 rounded-xl text-xs font-bold border transition flex flex-col items-center gap-1", paymentMethod.value === "cash" ? "bg-emerald-600 text-white border-emerald-600 shadow-sm" : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"])}"> 💵 Tunai (Kasir) </button><button type="button" class="${ssrRenderClass(["py-2.5 px-3 rounded-xl text-xs font-bold border transition flex flex-col items-center gap-1", paymentMethod.value === "wallet" ? "bg-emerald-600 text-white border-emerald-600 shadow-sm" : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"])}"> 💳 Saldo KTS </button><button type="button" class="${ssrRenderClass(["py-2.5 px-3 rounded-xl text-xs font-bold border transition flex flex-col items-center gap-1", paymentMethod.value === "bank_transfer" ? "bg-emerald-600 text-white border-emerald-600 shadow-sm" : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"])}"> 🏦 Transfer Bank </button><button type="button" class="${ssrRenderClass(["py-2.5 px-3 rounded-xl text-xs font-bold border transition flex flex-col items-center gap-1", paymentMethod.value === "qris" ? "bg-emerald-600 text-white border-emerald-600 shadow-sm" : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"])}"> 📱 QRIS Dinamis </button></div></div>`);
				if (paymentMethod.value === "cash") _push(`<div class="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-3"><div class="flex flex-wrap items-center justify-between gap-2"><span class="text-xs font-medium text-slate-600">Uang Diterima dari Siswa/Wali:</span><input type="number"${ssrRenderAttr("value", cashReceived.value)} placeholder="Nominal Uang..." class="w-44 bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-sm text-right font-mono font-bold text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"></div><div class="flex items-center justify-between border-t border-slate-200 pt-2"><span class="text-xs font-bold text-slate-700">Kembalian:</span><span class="text-base font-black text-indigo-600 font-mono">${ssrInterpolate(formatRupiah(cashChange.value))}</span></div></div>`);
				else _push(`<!---->`);
				if (paymentMethod.value === "wallet") _push(`<div class="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2"><label class="block text-xs font-bold text-slate-700">PIN 6-Digit Dompet Siswa:</label><input type="password"${ssrRenderAttr("value", walletPin.value)} maxlength="6" placeholder="******" class="w-full bg-white border border-slate-300 rounded-lg px-4 py-2 text-center text-lg tracking-widest font-mono text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"><p class="text-[10px] text-slate-500 text-center">PIN default akun demo: <span class="font-mono font-bold text-slate-700">123456</span></p></div>`);
				else _push(`<!---->`);
				_push(`<button type="button"${ssrIncludeBooleanAttr(isSubmitting.value || totalPayAmount.value <= 0) ? " disabled" : ""} class="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-xl shadow-sm transition flex items-center justify-center gap-2 disabled:opacity-50">`);
				if (isSubmitting.value) _push(`<span class="animate-spin">🔄</span>`);
				else _push(`<!---->`);
				_push(`<span>PROSES PEMBAYARAN &amp; TERBITKAN KUITANSI</span></button></div></div>`);
			}
			_push(`</div></div></main></div></div><!--]-->`);
		};
	}
};
var _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Finance/PosKasir.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
