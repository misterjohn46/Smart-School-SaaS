import { computed, createBlock, createTextVNode, createVNode, openBlock, ref, toDisplayString, unref, useSSRContext, withCtx } from "vue";
import { ssrIncludeBooleanAttr, ssrInterpolate, ssrLooseContain, ssrLooseEqual, ssrRenderAttr, ssrRenderClass, ssrRenderComponent, ssrRenderList } from "vue/server-renderer";
import { Head, Link, useForm } from "@inertiajs/vue3";
import { t as _sfc_main$1 } from "./Sidebar-sUaArL0x.js";
// resources/js/Pages/Canteen/Index.vue
var _sfc_main = {
	__name: "Index",
	__ssrInlineRender: true,
	props: {
		stands: {
			type: Array,
			default: () => []
		},
		canManage: {
			type: Boolean,
			default: false
		},
		allStands: {
			type: Array,
			default: () => []
		},
		canteenStats: {
			type: Object,
			default: () => ({
				total_stands: 0,
				active_stands: 0,
				total_menus: 0,
				total_revenue: 0
			})
		},
		student: Object,
		wallet: Object,
		recentOrders: {
			type: Array,
			default: () => []
		}
	},
	setup(__props) {
		const props = __props;
		const activeTab = ref(props.canManage ? "manage" : "marketplace");
		const selectedStandId = ref(props.stands?.[0]?.id || null);
		const selectedCategory = ref("all");
		const cart = ref([]);
		const isCartOpen = ref(false);
		const walletPin = ref("");
		const isSubmitting = ref(false);
		const successMessage = ref("");
		const errorMessage = ref("");
		const currentStand = computed(() => {
			return props.stands?.find((s) => s.id === selectedStandId.value) || null;
		});
		const filteredMenus = computed(() => {
			if (!currentStand.value) return [];
			if (selectedCategory.value === "all") return currentStand.value.menus || [];
			return (currentStand.value.menus || []).filter((m) => m.category === selectedCategory.value);
		});
		const totalCartAmount = computed(() => {
			return cart.value.reduce((sum, item) => sum + item.price * item.quantity, 0);
		});
		const totalCartCount = computed(() => {
			return cart.value.reduce((sum, item) => sum + item.quantity, 0);
		});
		const formatRupiah = (val) => {
			return new Intl.NumberFormat("id-ID", {
				style: "currency",
				currency: "IDR",
				maximumFractionDigits: 0
			}).format(val || 0);
		};
		const isStandModalOpen = ref(false);
		const editingStand = ref(null);
		const standForm = useForm({
			name: "",
			stand_number: "",
			phone: "",
			description: "",
			is_active: true
		});
		const isMenuModalOpen = ref(false);
		const editingMenu = ref(null);
		const menuForm = useForm({
			canteen_stand_id: props.allStands?.[0]?.id || "",
			name: "",
			category: "food",
			price: 1e4,
			cost_price: 7e3,
			stock: 50,
			is_available: true,
			description: ""
		});
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push(ssrRenderComponent(unref(Head), { title: "E-Kantin Sekolah - Jajanan Sehat & Manajemen Stand" }, null, _parent));
			_push(`<div class="min-h-screen bg-slate-50 font-sans text-slate-800 flex">`);
			if (!_ctx.$page.props.auth?.user?.isStudent) _push(ssrRenderComponent(_sfc_main$1, { sectionTitle: "Operasional Sekolah" }, null, _parent));
			else _push(`<!---->`);
			_push(`<div class="${ssrRenderClass(["flex-1 flex flex-col min-w-0 pb-28", !_ctx.$page.props.auth?.user?.isStudent ? "lg:pl-64" : ""])}"><header class="h-auto min-h-16 py-3 border-b border-slate-200 bg-white sticky top-0 z-30 px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 shadow-sm"><div class="flex items-center gap-3 min-w-0">`);
			if (_ctx.$page.props.auth?.user?.isStudent) _push(ssrRenderComponent(unref(Link), {
				href: _ctx.route("portal.student"),
				class: "p-2 rounded-xl bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 border border-slate-200 transition shrink-0"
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
			else _push(`<!---->`);
			_push(`<div class="p-2 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100 shrink-0"><svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path></svg></div><div class="min-w-0"><h1 class="text-base sm:text-lg font-bold text-slate-900 leading-tight truncate">${ssrInterpolate(__props.canManage ? "Manajemen E-Kantin & Stand Sekolah" : "E-Kantin Sekolah")}</h1><p class="text-xs text-slate-500 truncate">${ssrInterpolate(__props.canManage ? "Kelola Stand Vendor, Katalog Menu, Stok Harian & POS Antrean Cashless" : "Pesan Makanan & Minuman Sehat Tanpa Uang Tunai")}</p></div></div><div class="flex flex-wrap items-center gap-2.5 shrink-0">`);
			if (__props.canManage) _push(`<!--[--><button type="button" class="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm transition"> + Stand Baru </button><button type="button"${ssrIncludeBooleanAttr(__props.allStands.length === 0) ? " disabled" : ""} class="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition disabled:opacity-40"> + Menu Makanan </button><!--]-->`);
			else _push(`<!---->`);
			if (__props.wallet) _push(ssrRenderComponent(unref(Link), {
				href: _ctx.route("wallet.index"),
				class: "flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-indigo-50 border border-indigo-200 hover:bg-indigo-100 transition"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`<div class="w-2 h-2 rounded-full bg-emerald-500 animate-ping"${_scopeId}></div><div class="text-right"${_scopeId}><div class="text-[9px] text-indigo-600 uppercase font-mono font-bold"${_scopeId}>Saldo KTS</div><div class="text-xs font-bold text-indigo-950 font-mono"${_scopeId}>${ssrInterpolate(formatRupiah(__props.wallet?.balance))}</div></div>`);
					else return [createVNode("div", { class: "w-2 h-2 rounded-full bg-emerald-500 animate-ping" }), createVNode("div", { class: "text-right" }, [createVNode("div", { class: "text-[9px] text-indigo-600 uppercase font-mono font-bold" }, "Saldo KTS"), createVNode("div", { class: "text-xs font-bold text-indigo-950 font-mono" }, toDisplayString(formatRupiah(__props.wallet?.balance)), 1)])];
				}),
				_: 1
			}, _parent));
			else _push(`<!---->`);
			_push(`</div></header><main class="flex-1 p-4 sm:p-6 space-y-6 max-w-7xl w-full mx-auto">`);
			if (_ctx.$page.props.flash?.status) _push(`<div class="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm flex items-center gap-2"><span>✅</span><span>${ssrInterpolate(_ctx.$page.props.flash.status)}</span></div>`);
			else _push(`<!---->`);
			if (_ctx.$page.props.errors?.error) _push(`<div class="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm flex items-center gap-2"><span>⚠️</span><span>${ssrInterpolate(_ctx.$page.props.errors.error)}</span></div>`);
			else _push(`<!---->`);
			if (__props.canManage) _push(`<div class="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3"><button type="button" class="${ssrRenderClass(["px-4 py-2 rounded-xl text-xs font-bold transition", activeTab.value === "manage" ? "bg-indigo-600 text-white shadow-sm" : "bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-slate-200"])}"> 🏪 Manajemen Stand &amp; Menu (${ssrInterpolate(__props.allStands.length)} Stand) </button><button type="button" class="${ssrRenderClass(["px-4 py-2 rounded-xl text-xs font-bold transition", activeTab.value === "marketplace" ? "bg-indigo-600 text-white shadow-sm" : "bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-slate-200"])}"> 🍔 Katalog Marketplace Siswa </button></div>`);
			else _push(`<!---->`);
			if (__props.canManage && activeTab.value === "manage") {
				_push(`<div class="space-y-6"><div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><span class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Stand Kantin</span><div class="text-2xl font-black text-slate-900 mt-2">${ssrInterpolate(__props.canteenStats.total_stands)}</div><div class="text-xs text-emerald-600 font-medium mt-0.5">${ssrInterpolate(__props.canteenStats.active_stands)} Stand Buka</div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><span class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Katalog Menu</span><div class="text-2xl font-black text-indigo-600 mt-2">${ssrInterpolate(__props.canteenStats.total_menus)}</div><div class="text-xs text-slate-500 mt-0.5">Makanan, Minuman &amp; Snack</div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm sm:col-span-2"><span class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Akumulasi Omset E-Kantin</span><div class="text-2xl font-black text-emerald-600 font-mono mt-2">${ssrInterpolate(formatRupiah(__props.canteenStats.total_revenue))}</div><div class="text-xs text-slate-500 mt-0.5">Total transaksi pembayaran cashless &amp; tunai seluruh stand</div></div></div>`);
				if (__props.allStands.length === 0) _push(`<div class="bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-500 shadow-sm"> Belum ada stand kantin terdaftar. Klik tombol <strong class="text-slate-800">+ Stand Baru</strong> di pojok kanan atas. </div>`);
				else _push(`<!---->`);
				_push(`<!--[-->`);
				ssrRenderList(__props.allStands, (stand) => {
					_push(`<div class="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm"><div class="p-5 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"><div><div class="flex flex-wrap items-center gap-2.5"><span class="px-2.5 py-0.5 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200 font-mono text-xs font-bold">${ssrInterpolate(stand.stand_number)}</span><h3 class="text-base font-bold text-slate-900">${ssrInterpolate(stand.name)}</h3><span class="${ssrRenderClass(["px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border", stand.is_active ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-rose-50 text-rose-700 border-rose-200"])}">${ssrInterpolate(stand.is_active ? "Buka" : "Tutup")}</span></div><p class="text-xs text-slate-500 mt-1"> Pengelola: <span class="text-slate-700 font-medium">${ssrInterpolate(stand.vendor_name)}</span>`);
					if (stand.phone) _push(`<span> • Telp: ${ssrInterpolate(stand.phone)}</span>`);
					else _push(`<!---->`);
					_push(` • Omset: <span class="text-emerald-600 font-mono font-bold">${ssrInterpolate(formatRupiah(stand.total_revenue))}</span> (${ssrInterpolate(stand.orders_count)} pesanan) </p></div><div class="flex flex-wrap items-center gap-2">`);
					_push(ssrRenderComponent(unref(Link), {
						href: _ctx.route("canteen.stand.pos", stand.id),
						class: "px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 text-xs font-bold transition"
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) _push(` 🖥️ Layar POS Antrean `);
							else return [createTextVNode(" 🖥️ Layar POS Antrean ")];
						}),
						_: 2
					}, _parent));
					_push(`<button type="button" class="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-bold transition"> + Tambah Menu </button><button type="button" class="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 text-xs font-semibold transition"> Edit Stand </button><button type="button" class="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold transition"> Hapus </button></div></div><div class="overflow-x-auto"><table class="w-full text-left text-xs text-slate-700"><thead class="bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200"><tr><th class="px-5 py-3">Nama Menu</th><th class="px-5 py-3">Kategori</th><th class="px-5 py-3">Harga Jual</th><th class="px-5 py-3 text-center">Stok Harian</th><th class="px-5 py-3 text-center">Status</th><th class="px-5 py-3 text-right">Aksi</th></tr></thead><tbody class="divide-y divide-slate-100 bg-white"><!--[-->`);
					ssrRenderList(stand.menus, (menu) => {
						_push(`<tr class="hover:bg-slate-50"><td class="px-5 py-3.5"><div class="font-bold text-slate-900 text-sm">${ssrInterpolate(menu.name)}</div>`);
						if (menu.description) _push(`<div class="text-[11px] text-slate-500 line-clamp-1">${ssrInterpolate(menu.description)}</div>`);
						else _push(`<!---->`);
						_push(`</td><td class="px-5 py-3.5 uppercase font-bold text-[10px]"><span class="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">${ssrInterpolate(menu.category)}</span></td><td class="px-5 py-3.5 font-mono font-bold text-emerald-600">${ssrInterpolate(formatRupiah(menu.price))}</td><td class="px-5 py-3.5 text-center font-mono"><span class="${ssrRenderClass(menu.stock <= 5 ? "text-rose-600 font-bold" : "text-slate-700")}">${ssrInterpolate(menu.stock)} porsi </span></td><td class="px-5 py-3.5 text-center"><span class="${ssrRenderClass(["px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border", menu.is_available && menu.stock > 0 ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-slate-100 text-slate-600 border-slate-200"])}">${ssrInterpolate(menu.is_available && menu.stock > 0 ? "Tersedia" : "Habis / Nonaktif")}</span></td><td class="px-5 py-3.5 text-right whitespace-nowrap"><div class="inline-flex items-center gap-1.5"><button type="button" class="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 font-semibold transition"> Edit </button><button type="button" class="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-semibold transition"> Hapus </button></div></td></tr>`);
					});
					_push(`<!--]-->`);
					if (!stand.menus || stand.menus.length === 0) _push(`<tr><td colspan="6" class="px-5 py-6 text-center text-slate-500"> Belum ada menu pada stand ini. Klik <strong class="text-slate-800">+ Tambah Menu</strong> untuk menambahkan. </td></tr>`);
					else _push(`<!---->`);
					_push(`</tbody></table></div></div>`);
				});
				_push(`<!--]--></div>`);
			} else _push(`<!---->`);
			if (!__props.canManage || activeTab.value === "marketplace") {
				_push(`<div class="space-y-6">`);
				if (successMessage.value) _push(`<div class="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2"><span>🎉</span><span>${ssrInterpolate(successMessage.value)}</span></div>`);
				else _push(`<!---->`);
				if (errorMessage.value) _push(`<div class="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2"><span>⚠️</span><span>${ssrInterpolate(errorMessage.value)}</span></div>`);
				else _push(`<!---->`);
				_push(`<div><span class="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-3">Pilih Stand Kantin Buka:</span><div class="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-none"><!--[-->`);
				ssrRenderList(__props.stands, (s) => {
					_push(`<button type="button" class="${ssrRenderClass(["px-4 py-2.5 rounded-2xl border transition text-left shrink-0", selectedStandId.value === s.id ? "bg-indigo-600 text-white border-indigo-600 shadow-sm" : "bg-white text-slate-700 border-slate-200 hover:border-indigo-300 hover:bg-slate-50"])}"><div class="text-xs font-bold">${ssrInterpolate(s.name)}</div><div class="text-[10px] opacity-80 font-mono">${ssrInterpolate(s.stand_number)}</div></button>`);
				});
				_push(`<!--]--></div></div><div class="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none"><!--[-->`);
				ssrRenderList([
					{
						id: "all",
						label: "Semua Menu"
					},
					{
						id: "food",
						label: "🍲 Makanan"
					},
					{
						id: "drink",
						label: "🥤 Minuman"
					},
					{
						id: "snack",
						label: "🍟 Snack"
					},
					{
						id: "dessert",
						label: "🍧 Dessert"
					}
				], (cat) => {
					_push(`<button type="button" class="${ssrRenderClass(["px-3.5 py-1.5 rounded-xl text-xs font-semibold transition shrink-0", selectedCategory.value === cat.id ? "bg-indigo-600 text-white font-bold shadow-sm" : "bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-slate-200"])}">${ssrInterpolate(cat.label)}</button>`);
				});
				_push(`<!--]--></div><div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"><!--[-->`);
				ssrRenderList(filteredMenus.value, (m) => {
					_push(`<div class="bg-white border border-slate-200 hover:border-indigo-300 rounded-2xl p-4 transition shadow-sm flex flex-col justify-between"><div><div class="flex items-center justify-between mb-2"><span class="${ssrRenderClass([m.category === "food" ? "bg-amber-50 text-amber-700 border-amber-200" : "bg-indigo-50 text-indigo-700 border-indigo-200", "text-[10px] px-2 py-0.5 rounded-full uppercase font-bold tracking-wider border"])}">${ssrInterpolate(m.category)}</span><span class="text-[10px] text-slate-500">Stok: ${ssrInterpolate(m.stock)}</span></div><h3 class="text-sm font-bold text-slate-900 mb-1">${ssrInterpolate(m.name)}</h3><p class="text-xs text-slate-500 line-clamp-2 mb-3">${ssrInterpolate(m.description || "Menu lezat dan higienis bersertifikasi kantin sehat sekolah.")}</p></div><div class="flex items-center justify-between pt-3 border-t border-slate-100"><span class="text-base font-black text-emerald-600 font-mono">${ssrInterpolate(formatRupiah(m.price))}</span><button type="button"${ssrIncludeBooleanAttr(m.stock <= 0) ? " disabled" : ""} class="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm transition flex items-center gap-1 disabled:opacity-40"><span>+ Tambah</span></button></div></div>`);
				});
				_push(`<!--]--></div>`);
				if (__props.recentOrders && __props.recentOrders.length > 0) {
					_push(`<div class="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4"><h3 class="text-xs font-bold uppercase tracking-wider text-slate-500">Status Pesanan Terakhir Saya</h3><div class="divide-y divide-slate-100"><!--[-->`);
					ssrRenderList(__props.recentOrders, (ord) => {
						_push(`<div class="py-3 flex items-center justify-between gap-4 text-xs"><div><div class="font-bold text-slate-900">${ssrInterpolate(ord.stand_name)} (${ssrInterpolate(ord.items_count)} item)</div><div class="text-[10px] text-slate-500 font-mono">${ssrInterpolate(ord.order_number)} • ${ssrInterpolate(ord.order_date)}</div></div><div class="text-right"><span class="${ssrRenderClass(["inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border", ord.order_status === "ready" ? "bg-emerald-50 text-emerald-700 border-emerald-200 animate-pulse" : ord.order_status === "cooking" ? "bg-amber-50 text-amber-700 border-amber-200" : ord.order_status === "completed" ? "bg-slate-100 text-slate-600 border-slate-200" : "bg-indigo-50 text-indigo-700 border-indigo-200"])}">${ssrInterpolate(ord.order_status === "ready" ? "🔔 Siap Diambil!" : ord.order_status === "cooking" ? "🍳 Dimasak" : ord.order_status)}</span><div class="font-mono text-emerald-600 font-bold mt-0.5">${ssrInterpolate(formatRupiah(ord.total_amount))}</div></div></div>`);
					});
					_push(`<!--]--></div></div>`);
				} else _push(`<!---->`);
				_push(`</div>`);
			} else _push(`<!---->`);
			_push(`</main></div>`);
			if (totalCartCount.value > 0) _push(`<div class="fixed bottom-4 inset-x-4 max-w-xl mx-auto z-30"><div class="bg-white border-2 border-indigo-600 rounded-2xl p-4 shadow-xl flex items-center justify-between gap-4"><div class="flex items-center gap-3"><div class="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center font-bold text-indigo-600 text-base"> 🛍️ </div><div><div class="text-xs font-bold text-slate-900">${ssrInterpolate(totalCartCount.value)} Menu Terpilih</div><div class="text-sm font-black text-emerald-600 font-mono">${ssrInterpolate(formatRupiah(totalCartAmount.value))}</div></div></div><button type="button" class="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black shadow-sm transition flex items-center gap-1.5"> Lihat Keranjang &amp; Bayar → </button></div></div>`);
			else _push(`<!---->`);
			if (isCartOpen.value) {
				_push(`<div class="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 flex items-center justify-center p-4"><div class="bg-white border border-slate-200 rounded-2xl p-6 max-w-md w-full shadow-2xl text-slate-800 space-y-5"><div class="flex items-center justify-between border-b border-slate-200 pb-3"><h3 class="text-sm font-bold text-slate-900 flex items-center gap-2"><span>🛒</span> Keranjang Jajan E-Kantin </h3><button type="button" class="text-slate-400 hover:text-slate-700 text-sm font-bold"> ✕ </button></div><div class="space-y-3 max-h-60 overflow-y-auto pr-1"><!--[-->`);
				ssrRenderList(cart.value, (item) => {
					_push(`<div class="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3 text-xs"><div class="flex-1"><div class="font-bold text-slate-900">${ssrInterpolate(item.name)}</div><div class="text-slate-500 font-mono">${ssrInterpolate(formatRupiah(item.price))}</div></div><div class="flex items-center gap-2"><button type="button" class="w-6 h-6 rounded-lg bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 font-bold flex items-center justify-center"> - </button><span class="font-mono font-bold w-4 text-center text-slate-900">${ssrInterpolate(item.quantity)}</span><button type="button" class="w-6 h-6 rounded-lg bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 font-bold flex items-center justify-center"> + </button></div></div>`);
				});
				_push(`<!--]--></div><div class="space-y-3 border-t border-slate-200 pt-3"><div class="flex justify-between items-center text-sm"><span class="text-slate-600 font-medium">Total Tagihan Jajan:</span><span class="font-black text-emerald-600 font-mono text-base">${ssrInterpolate(formatRupiah(totalCartAmount.value))}</span></div><div><label class="block text-xs font-bold text-slate-700 mb-1">Konfirmasi 6-Digit PIN Dompet KTS:</label><input type="password"${ssrRenderAttr("value", walletPin.value)} maxlength="6" placeholder="******" class="w-full bg-white border border-slate-300 rounded-xl px-4 py-2 text-center text-lg tracking-widest font-mono text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"><p class="text-[10px] text-slate-500 text-center mt-1">PIN akun demo siswa: <span class="text-slate-900 font-bold font-mono">123456</span></p></div><button type="button"${ssrIncludeBooleanAttr(isSubmitting.value || totalCartCount.value === 0) ? " disabled" : ""} class="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black rounded-xl shadow-sm transition disabled:opacity-50">${ssrInterpolate(isSubmitting.value ? "Memproses Transaksi..." : "BAYAR DENGAN SALDO DOMPET KTS")}</button></div></div></div>`);
			} else _push(`<!---->`);
			if (isStandModalOpen.value) _push(`<div class="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4"><div class="bg-white border border-slate-200 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl text-slate-800"><div class="flex items-center justify-between border-b border-slate-200 pb-3"><h3 class="text-sm font-bold text-slate-900">${ssrInterpolate(editingStand.value ? "Edit Stand Kantin" : "Tambah Stand Kantin Baru")}</h3><button type="button" class="text-slate-400 hover:text-slate-700">✕</button></div><form class="space-y-4"><div class="grid grid-cols-3 gap-3"><div class="col-span-1"><label class="block text-xs font-semibold text-slate-700 mb-1">No. Stand *</label><input${ssrRenderAttr("value", unref(standForm).stand_number)} type="text" placeholder="ST-01" required class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"></div><div class="col-span-2"><label class="block text-xs font-semibold text-slate-700 mb-1">Nama Stand Kantin *</label><input${ssrRenderAttr("value", unref(standForm).name)} type="text" placeholder="Kantin Sehat Bu Siti" required class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"></div></div><div><label class="block text-xs font-semibold text-slate-700 mb-1">Nomor Telepon / WA Pengelola</label><input${ssrRenderAttr("value", unref(standForm).phone)} type="text" placeholder="081234567890" class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"></div><div><label class="block text-xs font-semibold text-slate-700 mb-1">Deskripsi Singkat</label><textarea rows="2" placeholder="Menyediakan aneka nasi kotak, soto ayam, dan jus buah segar..." class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500">${ssrInterpolate(unref(standForm).description)}</textarea></div><label class="flex items-center gap-2 text-xs text-slate-700 cursor-pointer"><input type="checkbox"${ssrIncludeBooleanAttr(Array.isArray(unref(standForm).is_active) ? ssrLooseContain(unref(standForm).is_active, null) : unref(standForm).is_active) ? " checked" : ""} class="rounded bg-white border-slate-300 text-indigo-600 focus:ring-indigo-500"><span>Stand Aktif (Buka untuk menerima pesanan siswa)</span></label><div class="flex justify-end gap-2 pt-2 border-t border-slate-200"><button type="button" class="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition"> Batal </button><button type="submit"${ssrIncludeBooleanAttr(unref(standForm).processing) ? " disabled" : ""} class="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm transition">${ssrInterpolate(unref(standForm).processing ? "Menyimpan..." : "Simpan Stand")}</button></div></form></div></div>`);
			else _push(`<!---->`);
			if (isMenuModalOpen.value) {
				_push(`<div class="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4"><div class="bg-white border border-slate-200 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl text-slate-800"><div class="flex items-center justify-between border-b border-slate-200 pb-3"><h3 class="text-sm font-bold text-slate-900">${ssrInterpolate(editingMenu.value ? "Edit Menu Kantin" : "Tambah Menu Makanan / Minuman")}</h3><button type="button" class="text-slate-400 hover:text-slate-700">✕</button></div><form class="space-y-4"><div><label class="block text-xs font-semibold text-slate-700 mb-1">Pilih Stand Kantin *</label><select required class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"><!--[-->`);
				ssrRenderList(__props.allStands, (st) => {
					_push(`<option${ssrRenderAttr("value", st.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(menuForm).canteen_stand_id) ? ssrLooseContain(unref(menuForm).canteen_stand_id, st.id) : ssrLooseEqual(unref(menuForm).canteen_stand_id, st.id)) ? " selected" : ""}>${ssrInterpolate(st.stand_number)} - ${ssrInterpolate(st.name)}</option>`);
				});
				_push(`<!--]--></select></div><div class="grid grid-cols-3 gap-3"><div class="col-span-2"><label class="block text-xs font-semibold text-slate-700 mb-1">Nama Menu *</label><input${ssrRenderAttr("value", unref(menuForm).name)} type="text" placeholder="Nasi Ayam Geprek" required class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"></div><div><label class="block text-xs font-semibold text-slate-700 mb-1">Kategori *</label><select required class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"><option value="food"${ssrIncludeBooleanAttr(Array.isArray(unref(menuForm).category) ? ssrLooseContain(unref(menuForm).category, "food") : ssrLooseEqual(unref(menuForm).category, "food")) ? " selected" : ""}>Makanan</option><option value="drink"${ssrIncludeBooleanAttr(Array.isArray(unref(menuForm).category) ? ssrLooseContain(unref(menuForm).category, "drink") : ssrLooseEqual(unref(menuForm).category, "drink")) ? " selected" : ""}>Minuman</option><option value="snack"${ssrIncludeBooleanAttr(Array.isArray(unref(menuForm).category) ? ssrLooseContain(unref(menuForm).category, "snack") : ssrLooseEqual(unref(menuForm).category, "snack")) ? " selected" : ""}>Snack</option><option value="dessert"${ssrIncludeBooleanAttr(Array.isArray(unref(menuForm).category) ? ssrLooseContain(unref(menuForm).category, "dessert") : ssrLooseEqual(unref(menuForm).category, "dessert")) ? " selected" : ""}>Dessert</option></select></div></div><div class="grid grid-cols-3 gap-3"><div><label class="block text-xs font-semibold text-slate-700 mb-1">Harga Jual (Rp) *</label><input${ssrRenderAttr("value", unref(menuForm).price)} type="number" min="500" step="500" required class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-800 font-mono focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"></div><div><label class="block text-xs font-semibold text-slate-700 mb-1">Modal/HPP (Rp)</label><input${ssrRenderAttr("value", unref(menuForm).cost_price)} type="number" min="0" step="500" class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-800 font-mono focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"></div><div><label class="block text-xs font-semibold text-slate-700 mb-1">Stok Porsi *</label><input${ssrRenderAttr("value", unref(menuForm).stock)} type="number" min="0" required class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-800 font-mono focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"></div></div><div><label class="block text-xs font-semibold text-slate-700 mb-1">Keterangan Menu</label><textarea rows="2" placeholder="Komposisi bahan sehat tanpa pengawet..." class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500">${ssrInterpolate(unref(menuForm).description)}</textarea></div><label class="flex items-center gap-2 text-xs text-slate-700 cursor-pointer"><input type="checkbox"${ssrIncludeBooleanAttr(Array.isArray(unref(menuForm).is_available) ? ssrLooseContain(unref(menuForm).is_available, null) : unref(menuForm).is_available) ? " checked" : ""} class="rounded bg-white border-slate-300 text-emerald-600 focus:ring-emerald-500"><span>Menu Tersedia Hari Ini</span></label><div class="flex justify-end gap-2 pt-2 border-t border-slate-200"><button type="button" class="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition"> Batal </button><button type="submit"${ssrIncludeBooleanAttr(unref(menuForm).processing) ? " disabled" : ""} class="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition">${ssrInterpolate(unref(menuForm).processing ? "Menyimpan..." : "Simpan Menu")}</button></div></form></div></div>`);
			} else _push(`<!---->`);
			_push(`</div><!--]-->`);
		};
	}
};
var _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Canteen/Index.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
