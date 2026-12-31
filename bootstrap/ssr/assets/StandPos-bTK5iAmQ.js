import { computed, createBlock, createVNode, openBlock, ref, unref, useSSRContext, withCtx } from "vue";
import { ssrIncludeBooleanAttr, ssrInterpolate, ssrRenderAttr, ssrRenderClass, ssrRenderComponent, ssrRenderList } from "vue/server-renderer";
import { Head, Link } from "@inertiajs/vue3";
import { t as _sfc_main$1 } from "./Sidebar-sUaArL0x.js";
// resources/js/Pages/Canteen/StandPos.vue
var _sfc_main = {
	__name: "StandPos",
	__ssrInlineRender: true,
	props: {
		stand: Object,
		menus: Array,
		todayOrders: Array,
		withdrawals: {
			type: Array,
			default: () => []
		},
		canApproveWithdrawals: {
			type: Boolean,
			default: false
		}
	},
	setup(__props) {
		const props = __props;
		const activeTab = ref("pos");
		const standIsOpen = ref(Boolean(props.stand?.is_active));
		const cart = ref([]);
		const buyerIdentifier = ref("");
		const rfidStudent = ref(null);
		const buyerPin = ref("");
		const paymentMethod = ref("wallet");
		const isSubmitting = ref(false);
		const statusMessage = ref("");
		const errorMessage = ref("");
		const qrInput = ref("");
		const qrFeedback = ref("");
		const wdAmount = ref("");
		const wdBank = ref("");
		const wdNotes = ref("");
		const wdSubmitting = ref(false);
		const ordersList = ref([...props.todayOrders]);
		const formatRupiah = (val) => {
			return new Intl.NumberFormat("id-ID", {
				style: "currency",
				currency: "IDR",
				maximumFractionDigits: 0
			}).format(val || 0);
		};
		const totalAmount = computed(() => {
			return cart.value.reduce((sum, i) => sum + i.price * i.quantity, 0);
		});
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push(ssrRenderComponent(unref(Head), { title: "POS Kasir Stand - " + __props.stand.name }, null, _parent));
			_push(`<div class="min-h-screen bg-slate-50 font-sans text-slate-800 flex">`);
			_push(ssrRenderComponent(_sfc_main$1, { sectionTitle: "Operasional Sekolah" }, null, _parent));
			_push(`<div class="flex-1 lg:pl-64 flex flex-col min-w-0"><header class="h-auto min-h-16 py-3 border-b border-slate-200 bg-white sticky top-0 z-30 px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 shadow-sm"><div class="flex items-center gap-3 min-w-0">`);
			_push(ssrRenderComponent(unref(Link), {
				href: _ctx.route("canteen.index"),
				class: "p-2 rounded-xl bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 border border-slate-200 transition shrink-0",
				title: "Kembali ke Manajemen Kantin"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"${_scopeId}></path></svg>`);
					else return [(openBlock(), createBlock("svg", {
						class: "w-5 h-5",
						fill: "none",
						stroke: "currentColor",
						viewBox: "0 0 24 24"
					}, [createVNode("path", {
						"stroke-linecap": "round",
						"stroke-linejoin": "round",
						"stroke-width": "2",
						d: "M10 19l-7-7m0 0l7-7m-7 7h18"
					})]))];
				}),
				_: 1
			}, _parent));
			_push(`<div class="p-2 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100 shrink-0"><svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg></div><div class="min-w-0"><h1 class="text-base sm:text-lg font-bold text-slate-900 leading-tight truncate">${ssrInterpolate(__props.stand.name)} (${ssrInterpolate(__props.stand.stand_number)}) </h1><p class="text-xs text-slate-500 truncate"> Terminal Kasir Vendor • Omset Hari Ini: <span class="text-emerald-600 font-bold font-mono">${ssrInterpolate(formatRupiah(__props.stand.total_revenue))}</span></p></div></div><div class="flex flex-wrap items-center gap-2 shrink-0"><button type="button" class="${ssrRenderClass(["px-3 py-1.5 rounded-xl text-xs font-bold border transition", standIsOpen.value ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100" : "bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100"])}">${ssrInterpolate(standIsOpen.value ? "● Stand BUKA" : "○ Stand TUTUP")}</button><div class="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200"><button type="button" class="${ssrRenderClass(["px-3.5 py-1.5 rounded-lg text-xs font-bold transition", activeTab.value === "pos" ? "bg-indigo-600 text-white shadow-sm" : "text-slate-600 hover:text-slate-900"])}"> Kasir Baru </button><button type="button" class="${ssrRenderClass(["px-3.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5", activeTab.value === "orders" ? "bg-indigo-600 text-white shadow-sm" : "text-slate-600 hover:text-slate-900"])}"><span>Antrean Pesanan</span><span class="${ssrRenderClass(["px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold", activeTab.value === "orders" ? "bg-white text-indigo-700" : "bg-emerald-50 text-emerald-700 border border-emerald-200"])}">${ssrInterpolate(ordersList.value.length)}</span></button><button type="button" class="${ssrRenderClass(["px-3.5 py-1.5 rounded-lg text-xs font-bold transition", activeTab.value === "finance" ? "bg-indigo-600 text-white shadow-sm" : "text-slate-600 hover:text-slate-900"])}"> Omzet &amp; Tarik Saldo </button></div></div></header><main class="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">`);
			if (activeTab.value === "pos") {
				_push(`<div class="grid grid-cols-1 lg:grid-cols-12 gap-6"><div class="lg:col-span-7 space-y-4"><div class="flex items-center justify-between"><span class="text-xs font-bold uppercase tracking-wider text-slate-500">Katalog Menu Stand</span><span class="text-xs text-slate-500">${ssrInterpolate(__props.menus.length)} Menu Tersedia</span></div><div class="grid grid-cols-2 sm:grid-cols-3 gap-3"><!--[-->`);
				ssrRenderList(__props.menus, (m) => {
					_push(`<button type="button"${ssrIncludeBooleanAttr(m.stock <= 0) ? " disabled" : ""} class="p-4 rounded-2xl bg-white border border-slate-200 hover:border-indigo-400 hover:shadow-md text-left transition shadow-sm flex flex-col justify-between h-32 active:scale-95 disabled:opacity-40"><div><span class="text-[9px] px-2 py-0.5 rounded-full uppercase font-bold bg-slate-100 text-slate-600 border border-slate-200">${ssrInterpolate(m.category)}</span><div class="text-xs font-bold text-slate-900 mt-1.5 line-clamp-2">${ssrInterpolate(m.name)}</div></div><div class="flex items-center justify-between pt-2 border-t border-slate-100"><span class="text-xs font-bold text-emerald-600 font-mono">${ssrInterpolate(formatRupiah(m.price))}</span><span class="text-[10px] text-slate-500">Stok: ${ssrInterpolate(m.stock)}</span></div></button>`);
				});
				_push(`<!--]--></div></div><div class="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col justify-between space-y-4"><div><div class="flex items-center justify-between border-b border-slate-200 pb-3 mb-3"><h2 class="text-sm font-bold text-slate-900">Struk Pesanan Aktif</h2>`);
				if (cart.value.length > 0) _push(`<button type="button" class="text-xs font-semibold text-rose-600 hover:text-rose-700"> Kosongkan </button>`);
				else _push(`<!---->`);
				_push(`</div>`);
				if (statusMessage.value) _push(`<div class="p-3 mb-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs">${ssrInterpolate(statusMessage.value)}</div>`);
				else _push(`<!---->`);
				if (errorMessage.value) _push(`<div class="p-3 mb-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs">${ssrInterpolate(errorMessage.value)}</div>`);
				else _push(`<!---->`);
				_push(`<form class="mb-3 p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2"><label class="block text-[11px] font-bold text-slate-600">Tap Kartu RFID / NISN Pembeli</label><div class="flex gap-1.5"><input${ssrRenderAttr("value", buyerIdentifier.value)} type="text" placeholder="Scan kartu RFID atau NISN..." class="flex-1 rounded-lg border-slate-300 text-xs font-mono"><button type="submit" class="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold">Cek</button></div>`);
				if (rfidStudent.value) _push(`<div class="text-[11px] text-emerald-700 font-semibold">${ssrInterpolate(rfidStudent.value.name)} (${ssrInterpolate(rfidStudent.value.classroom)}) • Saldo: ${ssrInterpolate(formatRupiah(rfidStudent.value.wallet_balance))} • Sisa limit: ${ssrInterpolate(formatRupiah(rfidStudent.value.remaining_limit))}</div>`);
				else _push(`<!---->`);
				_push(`</form>`);
				if (cart.value.length === 0) _push(`<div class="text-center py-12 text-slate-500 text-xs"> Klik menu di samping untuk menambahkan ke struk pesanan. </div>`);
				else {
					_push(`<div class="space-y-2 max-h-64 overflow-y-auto pr-1"><!--[-->`);
					ssrRenderList(cart.value, (item) => {
						_push(`<div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs"><div><div class="font-bold text-slate-900">${ssrInterpolate(item.name)}</div><div class="text-slate-500 font-mono">${ssrInterpolate(formatRupiah(item.price))} x ${ssrInterpolate(item.quantity)}</div></div><div class="flex items-center gap-2"><span class="font-bold font-mono text-emerald-600">${ssrInterpolate(formatRupiah(item.price * item.quantity))}</span><button type="button" class="w-6 h-6 rounded-lg bg-white text-slate-700 border border-slate-300 font-bold flex items-center justify-center hover:bg-slate-100"> - </button><button type="button" class="w-6 h-6 rounded-lg bg-white text-slate-700 border border-slate-300 font-bold flex items-center justify-center hover:bg-slate-100"> + </button></div></div>`);
					});
					_push(`<!--]--></div>`);
				}
				_push(`</div><div class="border-t border-slate-200 pt-4 space-y-3"><div class="flex justify-between items-center text-sm font-bold"><span class="text-slate-700">Total Tagihan:</span><span class="text-2xl font-black text-emerald-600 font-mono">${ssrInterpolate(formatRupiah(totalAmount.value))}</span></div><div class="grid grid-cols-2 gap-2"><button type="button" class="${ssrRenderClass(["py-2 rounded-xl text-xs font-bold border transition", paymentMethod.value === "wallet" ? "bg-indigo-600 text-white border-indigo-600 shadow-sm" : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"])}"> 💳 Tap KTS / Wallet </button><button type="button" class="${ssrRenderClass(["py-2 rounded-xl text-xs font-bold border transition", paymentMethod.value === "cash" ? "bg-indigo-600 text-white border-indigo-600 shadow-sm" : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"])}"> 💵 Tunai (Kasir) </button></div>`);
				if (paymentMethod.value === "wallet") _push(`<div class="grid grid-cols-2 gap-2"><input type="text"${ssrRenderAttr("value", buyerIdentifier.value)} placeholder="NISN Siswa..." class="bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"><input type="password"${ssrRenderAttr("value", buyerPin.value)} maxlength="6" placeholder="PIN Siswa..." class="bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono text-center tracking-widest text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"></div>`);
				else _push(`<!---->`);
				_push(`<button type="button"${ssrIncludeBooleanAttr(isSubmitting.value || cart.value.length === 0) ? " disabled" : ""} class="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs shadow-sm transition flex items-center justify-center gap-2 disabled:opacity-40">${ssrInterpolate(isSubmitting.value ? "Memproses Pesanan..." : "SIMPAN & SELESAIKAN PESANAN")}</button></div></div></div>`);
			} else if (activeTab.value === "orders") {
				_push(`<div class="space-y-4"><div class="flex flex-wrap items-center justify-between gap-3"><h2 class="text-sm font-bold text-slate-900">Antrean Pesanan Masuk Hari Ini (${ssrInterpolate(ordersList.value.length)})</h2><form class="flex items-center gap-2"><input${ssrRenderAttr("value", qrInput.value)} type="text" placeholder="Scan QR kupon / No. pesanan..." class="rounded-xl border-slate-300 text-xs font-mono w-56"><button type="submit" class="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold">Verifikasi QR</button></form></div>`);
				if (qrFeedback.value) _push(`<div class="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs font-bold text-emerald-700">${ssrInterpolate(qrFeedback.value)}</div>`);
				else _push(`<!---->`);
				if (ordersList.value.length === 0) _push(`<div class="bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-500 text-xs shadow-sm"> Belum ada pesanan masuk pada stand ini hari ini. </div>`);
				else {
					_push(`<div class="grid grid-cols-1 md:grid-cols-2 gap-4"><!--[-->`);
					ssrRenderList(ordersList.value, (ord) => {
						_push(`<div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-3"><div class="flex items-center justify-between border-b border-slate-100 pb-2"><div><div class="text-xs font-bold text-slate-900">${ssrInterpolate(ord.buyer_name)}</div><div class="text-[10px] text-slate-500 font-mono">${ssrInterpolate(ord.order_number)} • ${ssrInterpolate(ord.order_date)}</div></div><span class="${ssrRenderClass(["px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase font-mono border", ord.order_status === "ready" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : ord.order_status === "cooking" ? "bg-amber-50 text-amber-700 border-amber-200" : ord.order_status === "completed" ? "bg-slate-100 text-slate-600 border-slate-200" : "bg-indigo-50 text-indigo-700 border-indigo-200"])}">${ssrInterpolate(ord.order_status)}</span></div><div class="space-y-1 text-xs text-slate-700"><!--[-->`);
						ssrRenderList(ord.items, (it, idx) => {
							_push(`<div class="flex justify-between"><span>${ssrInterpolate(it.qty)}x ${ssrInterpolate(it.name)}</span><span class="font-mono text-slate-500">${ssrInterpolate(formatRupiah(it.subtotal))}</span></div>`);
						});
						_push(`<!--]--></div><div class="flex items-center justify-between pt-2 border-t border-slate-100"><span class="text-xs font-bold font-mono text-emerald-600">${ssrInterpolate(formatRupiah(ord.total_amount))} (${ssrInterpolate(ord.payment_method)})</span><div class="flex items-center gap-1.5">`);
						if (ord.order_status === "pending") _push(`<button type="button" class="px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-bold transition shadow-sm"> 🍳 Masak </button>`);
						else _push(`<!---->`);
						if (ord.order_status === "cooking") _push(`<button type="button" class="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold transition shadow-sm"> 🔔 Siap Ambil </button>`);
						else _push(`<!---->`);
						if (ord.order_status === "ready") _push(`<button type="button" class="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold transition shadow-sm"> ✓ Selesai </button>`);
						else _push(`<!---->`);
						_push(`</div></div></div>`);
					});
					_push(`<!--]--></div>`);
				}
				_push(`</div>`);
			} else if (activeTab.value === "finance") {
				_push(`<div class="space-y-6"><div class="grid grid-cols-1 sm:grid-cols-3 gap-4"><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><span class="text-[11px] font-bold uppercase text-slate-400">Omzet Hari Ini</span><div class="text-2xl font-black text-emerald-700 mt-1">${ssrInterpolate(formatRupiah(__props.stand.today_revenue))}</div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><span class="text-[11px] font-bold uppercase text-slate-400">Total Omzet Akumulasi</span><div class="text-2xl font-black text-slate-900 mt-1">${ssrInterpolate(formatRupiah(__props.stand.total_revenue))}</div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><span class="text-[11px] font-bold uppercase text-indigo-600">Saldo Tersedia Ditarik</span><div class="text-2xl font-black text-indigo-700 mt-1">${ssrInterpolate(formatRupiah(__props.stand.available_balance))}</div></div></div><div class="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3"><h3 class="text-sm font-bold text-slate-900">Ajukan Penarikan Saldo (Withdrawal)</h3><form class="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs"><input${ssrRenderAttr("value", wdAmount.value)} type="number" min="10000" required placeholder="Nominal (Rp, min 10.000)" class="rounded-xl border-slate-200 text-xs"><input${ssrRenderAttr("value", wdBank.value)} type="text" placeholder="Rekening / E-Wallet tujuan" class="rounded-xl border-slate-200 text-xs"><input${ssrRenderAttr("value", wdNotes.value)} type="text" placeholder="Catatan (opsional)" class="rounded-xl border-slate-200 text-xs"><button type="submit"${ssrIncludeBooleanAttr(wdSubmitting.value) ? " disabled" : ""} class="rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2">${ssrInterpolate(wdSubmitting.value ? "Mengirim..." : "Ajukan Tarik Saldo")}</button></form></div><div class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden"><div class="overflow-x-auto"><table class="w-full text-left border-collapse"><thead class="bg-slate-50 text-xs font-semibold uppercase text-slate-500 border-b border-slate-200"><tr><th class="py-3 px-4">No Pengajuan</th><th class="py-3 px-4">Rekening Tujuan</th><th class="py-3 px-4 text-right">Nominal</th><th class="py-3 px-4 text-center">Status</th><th class="py-3 px-4 text-right">Aksi</th></tr></thead><tbody class="divide-y divide-slate-100 text-xs"><!--[-->`);
				ssrRenderList(__props.withdrawals, (w) => {
					_push(`<tr><td class="py-3 px-4 font-mono font-bold">${ssrInterpolate(w.withdrawal_number)}<div class="text-[10px] font-sans text-slate-400">${ssrInterpolate(w.created_at)}</div></td><td class="py-3 px-4 text-slate-700">${ssrInterpolate(w.bank_account || "-")}</td><td class="py-3 px-4 text-right font-mono font-bold">${ssrInterpolate(formatRupiah(w.amount))}</td><td class="py-3 px-4 text-center uppercase text-[10px] font-bold"><span class="${ssrRenderClass(["px-2 py-0.5 rounded-full border", w.status === "approved" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : w.status === "rejected" ? "bg-rose-50 text-rose-700 border-rose-200" : "bg-amber-50 text-amber-800 border-amber-200"])}">${ssrInterpolate(w.status)}</span></td><td class="py-3 px-4 text-right whitespace-nowrap">`);
					if (__props.canApproveWithdrawals && w.status === "pending") _push(`<div class="inline-flex gap-1.5"><button type="button" class="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold">Setujui</button><button type="button" class="px-2.5 py-1 rounded-lg bg-rose-600 text-white font-bold">Tolak</button></div>`);
					else _push(`<span class="text-slate-400 text-[11px]">${ssrInterpolate(w.processed_at || "Menunggu")}</span>`);
					_push(`</td></tr>`);
				});
				_push(`<!--]-->`);
				if (!__props.withdrawals.length) _push(`<tr><td colspan="5" class="py-8 text-center text-slate-400">Belum ada riwayat penarikan saldo.</td></tr>`);
				else _push(`<!---->`);
				_push(`</tbody></table></div></div></div>`);
			} else _push(`<!---->`);
			_push(`</main></div></div><!--]-->`);
		};
	}
};
var _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Canteen/StandPos.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
