import { computed, ref, unref, useSSRContext } from "vue";
import { ssrIncludeBooleanAttr, ssrInterpolate, ssrLooseContain, ssrLooseEqual, ssrRenderAttr, ssrRenderClass, ssrRenderComponent, ssrRenderList } from "vue/server-renderer";
import { Head, useForm } from "@inertiajs/vue3";
import { t as _sfc_main$1 } from "./Sidebar-sUaArL0x.js";
// resources/js/Pages/Finance/Cashbook/Index.vue
var _sfc_main = {
	__name: "Index",
	__ssrInlineRender: true,
	props: {
		filters: Object,
		summary: Object,
		balanceSheet: Object,
		categoryBreakdown: Object,
		entries: Array,
		categories: Array,
		flashStatus: String
	},
	setup(__props) {
		const props = __props;
		const activeTab = ref("cashbook");
		const showTrxModal = ref(false);
		const showCategoryModal = ref(false);
		const editingTrx = ref(null);
		const pdfLoading = ref(false);
		const pdfError = ref("");
		const filterState = ref({
			start_date: props.filters?.start_date || "",
			end_date: props.filters?.end_date || "",
			type: props.filters?.type || "all",
			category_id: props.filters?.category_id || "",
			search: props.filters?.search || "",
			include_auto: props.filters?.include_auto ? "1" : "0"
		});
		const trxForm = useForm({
			type: "expense",
			category_id: "",
			transaction_date: props.filters?.end_date || (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
			amount: "",
			payment_method: "cash",
			counterparty: "",
			description: "",
			proof: null
		});
		const categoryForm = useForm({
			name: "",
			type: "expense",
			code: "",
			description: ""
		});
		const filteredCategoriesForForm = computed(() => (props.categories || []).filter((c) => c.type === trxForm.type));
		const formatRupiah = (value) => {
			const num = Number(value || 0);
			return new Intl.NumberFormat("id-ID", {
				style: "currency",
				currency: "IDR",
				minimumFractionDigits: 0,
				maximumFractionDigits: 0
			}).format(num);
		};
		const buildQueryString = () => {
			const params = new URLSearchParams();
			Object.entries(filterState.value).forEach(([k, v]) => {
				if (v !== "" && v !== null && v !== void 0) params.set(k, String(v));
			});
			return params.toString();
		};
		const toSameOriginPath = (raw) => {
			if (typeof window === "undefined") return raw;
			try {
				const u = new URL(raw, window.location.origin);
				return `${u.pathname}${u.search}`;
			} catch {
				return raw;
			}
		};
		const csvUrl = computed(() => `${toSameOriginPath(route("finance.cashbook.export-csv"))}?${buildQueryString()}`);
		const sourceBadgeClass = (source) => {
			if (source === "spp") return "bg-sky-50 text-sky-700 border-sky-200";
			if (source === "payroll") return "bg-amber-50 text-amber-800 border-amber-200";
			return "bg-slate-100 text-slate-700 border-slate-200";
		};
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push(ssrRenderComponent(unref(Head), { title: "Buku Kas, Arus Kas & Neraca Keuangan" }, null, _parent));
			_push(`<div class="min-h-screen bg-slate-50 font-sans text-slate-800 flex">`);
			_push(ssrRenderComponent(_sfc_main$1, { sectionTitle: "Operasional Sekolah" }, null, _parent));
			_push(`<div class="flex-1 lg:pl-64 flex flex-col min-w-0 pt-14 lg:pt-0"><header class="h-auto min-h-16 py-3 border-b border-slate-200 bg-white sticky top-14 lg:top-0 z-20 px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 shadow-sm"><div class="flex items-center gap-3 min-w-0"><div class="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0"><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg></div><div class="min-w-0"><h1 class="text-base sm:text-lg font-bold text-slate-900 truncate"> Buku Kas, Arus Kas &amp; Neraca Keuangan </h1><p class="text-xs text-slate-500 truncate"> Terintegrasi otomatis dengan SPP terverifikasi, Honor Guru, Piutang Siswa &amp; Dompet Digital </p></div></div><div class="flex flex-wrap items-center gap-2"><button type="button" class="px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold"> Kategori Kas </button><a${ssrRenderAttr("href", csvUrl.value)} class="px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold"> Export CSV </a><button type="button"${ssrIncludeBooleanAttr(pdfLoading.value) ? " disabled" : ""} class="px-3 py-2 rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 disabled:opacity-60 text-indigo-700 text-xs font-bold">${ssrInterpolate(pdfLoading.value ? "Menyiapkan PDF..." : "Cetak PDF")}</button><button type="button" class="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"> + Kas Masuk </button><button type="button" class="px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold"> + Kas Keluar </button></div></header><main class="flex-1 p-4 sm:p-6 space-y-6 max-w-7xl w-full mx-auto">`);
			if (__props.flashStatus) _push(`<div class="rounded-2xl border border-emerald-200 bg-emerald-50 text-emerald-800 px-4 py-3 text-xs font-bold">${ssrInterpolate(__props.flashStatus)}</div>`);
			else _push(`<!---->`);
			if (pdfError.value) _push(`<div class="rounded-2xl border border-rose-200 bg-rose-50 text-rose-800 px-4 py-3 text-xs font-bold">${ssrInterpolate(pdfError.value)}</div>`);
			else _push(`<!---->`);
			_push(`<div class="grid grid-cols-2 lg:grid-cols-5 gap-4"><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><span class="text-[11px] font-bold uppercase tracking-wider text-emerald-600">Total Pemasukan</span><div class="text-lg sm:text-xl font-black text-emerald-700 mt-1">${ssrInterpolate(formatRupiah(__props.summary.total_income))}</div><span class="text-[11px] text-slate-500">SPP: ${ssrInterpolate(formatRupiah(__props.summary.spp_income))}</span></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><span class="text-[11px] font-bold uppercase tracking-wider text-rose-600">Total Pengeluaran</span><div class="text-lg sm:text-xl font-black text-rose-700 mt-1">${ssrInterpolate(formatRupiah(__props.summary.total_expense))}</div><span class="text-[11px] text-slate-500">Honor: ${ssrInterpolate(formatRupiah(__props.summary.payroll_expense))}</span></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><span class="text-[11px] font-bold uppercase tracking-wider text-slate-500">Surplus / Defisit</span><div class="${ssrRenderClass(["text-lg sm:text-xl font-black mt-1", __props.summary.net_cashflow >= 0 ? "text-indigo-700" : "text-rose-700"])}">${ssrInterpolate(formatRupiah(__props.summary.net_cashflow))}</div><span class="text-[11px] text-slate-500">Periode terpilih</span></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><span class="text-[11px] font-bold uppercase tracking-wider text-sky-600">Saldo Kas &amp; Bank</span><div class="text-lg sm:text-xl font-black text-slate-900 mt-1">${ssrInterpolate(formatRupiah(__props.balanceSheet.assets.cash_and_bank))}</div><span class="text-[11px] text-slate-500">Kumulatif s.d. ${ssrInterpolate(__props.balanceSheet.as_of)}</span></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm col-span-2 lg:col-span-1"><span class="text-[11px] font-bold uppercase tracking-wider text-amber-600">Dana Bersih / Ekuitas</span><div class="text-lg sm:text-xl font-black text-slate-900 mt-1">${ssrInterpolate(formatRupiah(__props.balanceSheet.equity.net_assets))}</div><span class="text-[11px] text-slate-500">Piutang: ${ssrInterpolate(formatRupiah(__props.balanceSheet.assets.student_receivables))}</span></div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-4"><div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3"><div class="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-bold"><button type="button" class="${ssrRenderClass(["px-3.5 py-1.5 rounded-lg transition", activeTab.value === "cashbook" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"])}"> Buku Kas &amp; Arus Kas (${ssrInterpolate(__props.entries.length)}) </button><button type="button" class="${ssrRenderClass(["px-3.5 py-1.5 rounded-lg transition", activeTab.value === "balance" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"])}"> Neraca Keuangan Ringkas </button></div><label class="inline-flex items-center gap-2 text-xs text-slate-600 font-semibold cursor-pointer"><input type="checkbox"${ssrIncludeBooleanAttr(filterState.value.include_auto === "1") ? " checked" : ""} class="rounded border-slate-300 text-indigo-600"> Sertakan SPP &amp; Honor Guru otomatis </label></div><form class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 text-xs"><div><label class="block font-semibold text-slate-500 mb-1">Dari Tanggal</label><input${ssrRenderAttr("value", filterState.value.start_date)} type="date" class="w-full rounded-xl border-slate-200 bg-slate-50 text-xs"></div><div><label class="block font-semibold text-slate-500 mb-1">Sampai Tanggal</label><input${ssrRenderAttr("value", filterState.value.end_date)} type="date" class="w-full rounded-xl border-slate-200 bg-slate-50 text-xs"></div><div><label class="block font-semibold text-slate-500 mb-1">Jenis</label><select class="w-full rounded-xl border-slate-200 bg-slate-50 text-xs"><option value="all"${ssrIncludeBooleanAttr(Array.isArray(filterState.value.type) ? ssrLooseContain(filterState.value.type, "all") : ssrLooseEqual(filterState.value.type, "all")) ? " selected" : ""}>Semua Jenis</option><option value="income"${ssrIncludeBooleanAttr(Array.isArray(filterState.value.type) ? ssrLooseContain(filterState.value.type, "income") : ssrLooseEqual(filterState.value.type, "income")) ? " selected" : ""}>Pemasukan</option><option value="expense"${ssrIncludeBooleanAttr(Array.isArray(filterState.value.type) ? ssrLooseContain(filterState.value.type, "expense") : ssrLooseEqual(filterState.value.type, "expense")) ? " selected" : ""}>Pengeluaran</option></select></div><div><label class="block font-semibold text-slate-500 mb-1">Kategori Manual</label><select class="w-full rounded-xl border-slate-200 bg-slate-50 text-xs"><option value=""${ssrIncludeBooleanAttr(Array.isArray(filterState.value.category_id) ? ssrLooseContain(filterState.value.category_id, "") : ssrLooseEqual(filterState.value.category_id, "")) ? " selected" : ""}>Semua Kategori</option><!--[-->`);
			ssrRenderList(__props.categories, (cat) => {
				_push(`<option${ssrRenderAttr("value", cat.id)}${ssrIncludeBooleanAttr(Array.isArray(filterState.value.category_id) ? ssrLooseContain(filterState.value.category_id, cat.id) : ssrLooseEqual(filterState.value.category_id, cat.id)) ? " selected" : ""}>${ssrInterpolate(cat.type === "income" ? "[Masuk]" : "[Keluar]")} ${ssrInterpolate(cat.name)}</option>`);
			});
			_push(`<!--]--></select></div><div><label class="block font-semibold text-slate-500 mb-1">Cari</label><input${ssrRenderAttr("value", filterState.value.search)} type="text" placeholder="Ref, uraian, pihak..." class="w-full rounded-xl border-slate-200 bg-slate-50 text-xs"></div><div class="flex items-end"><button type="submit" class="w-full py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold"> Terapkan Filter </button></div></form></div>`);
			if (activeTab.value === "cashbook") {
				_push(`<div class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden"><div class="overflow-x-auto"><table class="w-full text-left border-collapse"><thead class="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200"><tr><th class="py-3 px-4">Tanggal &amp; Ref</th><th class="py-3 px-4">Sumber &amp; Kategori</th><th class="py-3 px-4">Uraian &amp; Pihak</th><th class="py-3 px-4 text-center">Metode</th><th class="py-3 px-4 text-right">Pemasukan</th><th class="py-3 px-4 text-right">Pengeluaran</th><th class="py-3 px-4 text-right">Aksi</th></tr></thead><tbody class="divide-y divide-slate-100 text-xs"><!--[-->`);
				ssrRenderList(__props.entries, (row) => {
					_push(`<tr class="hover:bg-slate-50/70"><td class="py-3 px-4 whitespace-nowrap"><div class="font-bold text-slate-900">${ssrInterpolate(row.date)}</div><div class="text-[11px] font-mono text-slate-500">${ssrInterpolate(row.reference)}</div></td><td class="py-3 px-4"><span class="${ssrRenderClass(["inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold border", sourceBadgeClass(row.source)])}">${ssrInterpolate(row.source_label)}</span><div class="font-semibold text-slate-800 mt-1">${ssrInterpolate(row.category_name)}</div></td><td class="py-3 px-4"><div class="text-slate-800 font-medium">${ssrInterpolate(row.description)}</div>`);
					if (row.counterparty) _push(`<div class="text-[11px] text-slate-500">Pihak: ${ssrInterpolate(row.counterparty)}</div>`);
					else _push(`<!---->`);
					_push(`</td><td class="py-3 px-4 text-center uppercase text-[11px] font-semibold text-slate-600">${ssrInterpolate(row.payment_method)}</td><td class="py-3 px-4 text-right font-mono font-bold text-emerald-700 whitespace-nowrap">${ssrInterpolate(row.type === "income" ? formatRupiah(row.amount) : "-")}</td><td class="py-3 px-4 text-right font-mono font-bold text-rose-700 whitespace-nowrap">${ssrInterpolate(row.type === "expense" ? formatRupiah(row.amount) : "-")}</td><td class="py-3 px-4 text-right whitespace-nowrap"><div class="inline-flex items-center gap-1.5">`);
					if (row.has_proof && row.proof_url) _push(`<a${ssrRenderAttr("href", row.proof_url)} target="_blank" class="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold"> Bukti </a>`);
					else _push(`<!---->`);
					if (row.source === "manual") _push(`<button type="button" class="px-2 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold"> Edit </button>`);
					else _push(`<!---->`);
					if (row.source === "manual") _push(`<button type="button" class="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold"> Hapus </button>`);
					else _push(`<span class="text-[11px] text-slate-400">Otomatis</span>`);
					_push(`</div></td></tr>`);
				});
				_push(`<!--]-->`);
				if (__props.entries.length === 0) _push(`<tr><td colspan="7" class="py-10 text-center text-slate-400"> Belum ada transaksi buku kas pada periode yang dipilih. </td></tr>`);
				else _push(`<!---->`);
				_push(`</tbody></table></div></div>`);
			} else {
				_push(`<div class="grid grid-cols-1 lg:grid-cols-2 gap-6"><div class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden"><div class="px-5 py-3.5 bg-slate-50 border-b border-slate-200"><h3 class="text-xs font-bold uppercase tracking-wider text-slate-700">Aset Sekolah (per ${ssrInterpolate(__props.balanceSheet.as_of)})</h3></div><div class="p-5 space-y-3 text-sm"><div class="flex items-center justify-between py-2 border-b border-slate-100"><div><div class="font-semibold text-slate-800">Kas &amp; Bank (Saldo Kumulatif)</div><div class="text-[11px] text-slate-500">Total kas masuk dikurangi kas keluar s.d. akhir periode</div></div><span class="font-mono font-bold text-slate-900">${ssrInterpolate(formatRupiah(__props.balanceSheet.assets.cash_and_bank))}</span></div><div class="flex items-center justify-between py-2 border-b border-slate-100"><div><div class="font-semibold text-slate-800">Piutang Tagihan Siswa / SPP</div><div class="text-[11px] text-slate-500">Total sisa tagihan berstatus belum lunas / sebagian</div></div><span class="font-mono font-bold text-slate-900">${ssrInterpolate(formatRupiah(__props.balanceSheet.assets.student_receivables))}</span></div><div class="flex items-center justify-between pt-2 text-base font-black text-emerald-700"><span>Total Aset</span><span class="font-mono">${ssrInterpolate(formatRupiah(__props.balanceSheet.assets.total))}</span></div></div></div><div class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden"><div class="px-5 py-3.5 bg-slate-50 border-b border-slate-200"><h3 class="text-xs font-bold uppercase tracking-wider text-slate-700">Liabilitas &amp; Ekuitas (Dana Bersih)</h3></div><div class="p-5 space-y-3 text-sm"><div class="flex items-center justify-between py-2 border-b border-slate-100"><div><div class="font-semibold text-slate-800">Titipan Tabungan / Dompet Siswa</div><div class="text-[11px] text-slate-500">Saldo aktif milik siswa yang dikelola sekolah</div></div><span class="font-mono font-bold text-amber-700">${ssrInterpolate(formatRupiah(__props.balanceSheet.liabilities.student_wallets))}</span></div><div class="flex items-center justify-between py-2 border-b border-slate-100"><div><div class="font-semibold text-slate-800">Dana Bersih / Ekuitas Sekolah</div><div class="text-[11px] text-slate-500">Selisih Total Aset dikurangi Total Liabilitas</div></div><span class="font-mono font-bold text-indigo-700">${ssrInterpolate(formatRupiah(__props.balanceSheet.equity.net_assets))}</span></div><div class="flex items-center justify-between pt-2 text-base font-black text-slate-900"><span>Total Liabilitas &amp; Ekuitas</span><span class="font-mono">${ssrInterpolate(formatRupiah(__props.balanceSheet.liabilities.total + __props.balanceSheet.equity.net_assets))}</span></div></div></div><div class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden"><div class="px-5 py-3.5 bg-emerald-50 border-b border-emerald-100"><h3 class="text-xs font-bold uppercase tracking-wider text-emerald-800">Rincian Pemasukan per Pos</h3></div><div class="divide-y divide-slate-100 text-xs"><!--[-->`);
				ssrRenderList(__props.categoryBreakdown.income, (item) => {
					_push(`<div class="px-5 py-3 flex items-center justify-between"><span class="font-semibold text-slate-700">${ssrInterpolate(item.name)}</span><span class="font-mono font-bold text-emerald-700">${ssrInterpolate(formatRupiah(item.amount))}</span></div>`);
				});
				_push(`<!--]-->`);
				if (!__props.categoryBreakdown.income.length) _push(`<div class="px-5 py-6 text-center text-slate-400"> Belum ada pemasukan pada periode ini. </div>`);
				else _push(`<!---->`);
				_push(`</div></div><div class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden"><div class="px-5 py-3.5 bg-rose-50 border-b border-rose-100"><h3 class="text-xs font-bold uppercase tracking-wider text-rose-800">Rincian Pengeluaran per Pos</h3></div><div class="divide-y divide-slate-100 text-xs"><!--[-->`);
				ssrRenderList(__props.categoryBreakdown.expense, (item) => {
					_push(`<div class="px-5 py-3 flex items-center justify-between"><span class="font-semibold text-slate-700">${ssrInterpolate(item.name)}</span><span class="font-mono font-bold text-rose-700">${ssrInterpolate(formatRupiah(item.amount))}</span></div>`);
				});
				_push(`<!--]-->`);
				if (!__props.categoryBreakdown.expense.length) _push(`<div class="px-5 py-6 text-center text-slate-400"> Belum ada pengeluaran pada periode ini. </div>`);
				else _push(`<!---->`);
				_push(`</div></div></div>`);
			}
			_push(`</main></div>`);
			if (showTrxModal.value) {
				_push(`<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"><div class="bg-white border border-slate-200 rounded-2xl shadow-xl max-w-lg w-full p-5 space-y-4"><div class="flex items-center justify-between border-b border-slate-100 pb-3"><h3 class="text-sm font-bold text-slate-900">${ssrInterpolate(editingTrx.value ? "Edit Transaksi Buku Kas" : unref(trxForm).type === "income" ? "Catat Kas Masuk (Non-SPP)" : "Catat Kas Keluar / Operasional")}</h3><button type="button" class="text-slate-400 hover:text-slate-600 text-lg leading-none px-1">×</button></div><form class="space-y-3 text-xs"><div class="grid grid-cols-2 gap-3"><div><label class="block font-semibold text-slate-700 mb-1">Jenis Transaksi</label><select class="w-full rounded-xl border-slate-200 text-xs"><option value="income"${ssrIncludeBooleanAttr(Array.isArray(unref(trxForm).type) ? ssrLooseContain(unref(trxForm).type, "income") : ssrLooseEqual(unref(trxForm).type, "income")) ? " selected" : ""}>Pemasukan (Kas Masuk)</option><option value="expense"${ssrIncludeBooleanAttr(Array.isArray(unref(trxForm).type) ? ssrLooseContain(unref(trxForm).type, "expense") : ssrLooseEqual(unref(trxForm).type, "expense")) ? " selected" : ""}>Pengeluaran (Kas Keluar)</option></select></div><div><label class="block font-semibold text-slate-700 mb-1">Tanggal</label><input${ssrRenderAttr("value", unref(trxForm).transaction_date)} type="date" required class="w-full rounded-xl border-slate-200 text-xs"></div></div><div class="grid grid-cols-2 gap-3"><div><label class="block font-semibold text-slate-700 mb-1">Kategori</label><select class="w-full rounded-xl border-slate-200 text-xs"><option value=""${ssrIncludeBooleanAttr(Array.isArray(unref(trxForm).category_id) ? ssrLooseContain(unref(trxForm).category_id, "") : ssrLooseEqual(unref(trxForm).category_id, "")) ? " selected" : ""}>Tanpa Kategori</option><!--[-->`);
				ssrRenderList(filteredCategoriesForForm.value, (cat) => {
					_push(`<option${ssrRenderAttr("value", cat.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(trxForm).category_id) ? ssrLooseContain(unref(trxForm).category_id, cat.id) : ssrLooseEqual(unref(trxForm).category_id, cat.id)) ? " selected" : ""}>${ssrInterpolate(cat.name)}</option>`);
				});
				_push(`<!--]--></select></div><div><label class="block font-semibold text-slate-700 mb-1">Metode Pembayaran</label><select class="w-full rounded-xl border-slate-200 text-xs"><option value="cash"${ssrIncludeBooleanAttr(Array.isArray(unref(trxForm).payment_method) ? ssrLooseContain(unref(trxForm).payment_method, "cash") : ssrLooseEqual(unref(trxForm).payment_method, "cash")) ? " selected" : ""}>Tunai (Cash)</option><option value="transfer"${ssrIncludeBooleanAttr(Array.isArray(unref(trxForm).payment_method) ? ssrLooseContain(unref(trxForm).payment_method, "transfer") : ssrLooseEqual(unref(trxForm).payment_method, "transfer")) ? " selected" : ""}>Transfer Bank</option><option value="qris"${ssrIncludeBooleanAttr(Array.isArray(unref(trxForm).payment_method) ? ssrLooseContain(unref(trxForm).payment_method, "qris") : ssrLooseEqual(unref(trxForm).payment_method, "qris")) ? " selected" : ""}>QRIS</option></select></div></div><div class="grid grid-cols-2 gap-3"><div><label class="block font-semibold text-slate-700 mb-1">Nominal (Rp)</label><input${ssrRenderAttr("value", unref(trxForm).amount)} type="number" min="1" step="1" required placeholder="Contoh: 250000" class="w-full rounded-xl border-slate-200 text-xs"></div><div><label class="block font-semibold text-slate-700 mb-1">Pihak Terkait</label><input${ssrRenderAttr("value", unref(trxForm).counterparty)} type="text" maxlength="150" placeholder="Misal: PLN / Donatur / Toko ATK" class="w-full rounded-xl border-slate-200 text-xs"></div></div><div><label class="block font-semibold text-slate-700 mb-1">Uraian Transaksi</label><textarea rows="2" required placeholder="Jelaskan keperluan atau sumber transaksi..." class="w-full rounded-xl border-slate-200 text-xs">${ssrInterpolate(unref(trxForm).description)}</textarea></div><div><label class="block font-semibold text-slate-700 mb-1">Bukti Nota / Kwitansi <span class="font-normal text-slate-400">(JPG/PNG/WebP/PDF, maks 5 MB)</span></label><input type="file" accept=".jpg,.jpeg,.png,.webp,.pdf" class="w-full text-xs text-slate-600"></div>`);
				if (Object.keys(unref(trxForm).errors).length) {
					_push(`<div class="rounded-xl bg-rose-50 border border-rose-200 p-2.5 text-rose-700 text-[11px]"><!--[-->`);
					ssrRenderList(unref(trxForm).errors, (msg, field) => {
						_push(`<div>${ssrInterpolate(msg)}</div>`);
					});
					_push(`<!--]--></div>`);
				} else _push(`<!---->`);
				_push(`<div class="flex justify-end gap-2 pt-2 border-t border-slate-100"><button type="button" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold">Batal</button><button type="submit"${ssrIncludeBooleanAttr(unref(trxForm).processing) ? " disabled" : ""} class="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white font-bold">${ssrInterpolate(unref(trxForm).processing ? "Menyimpan..." : "Simpan Transaksi")}</button></div></form></div></div>`);
			} else _push(`<!---->`);
			if (showCategoryModal.value) {
				_push(`<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"><div class="bg-white border border-slate-200 rounded-2xl shadow-xl max-w-lg w-full p-5 space-y-4"><div class="flex items-center justify-between border-b border-slate-100 pb-3"><h3 class="text-sm font-bold text-slate-900">Kelola Kategori Buku Kas</h3><button type="button" class="text-slate-400 hover:text-slate-600 text-lg leading-none px-1">×</button></div><form class="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs"><select class="rounded-xl border-slate-200 text-xs"><option value="income"${ssrIncludeBooleanAttr(Array.isArray(unref(categoryForm).type) ? ssrLooseContain(unref(categoryForm).type, "income") : ssrLooseEqual(unref(categoryForm).type, "income")) ? " selected" : ""}>Pemasukan</option><option value="expense"${ssrIncludeBooleanAttr(Array.isArray(unref(categoryForm).type) ? ssrLooseContain(unref(categoryForm).type, "expense") : ssrLooseEqual(unref(categoryForm).type, "expense")) ? " selected" : ""}>Pengeluaran</option></select><input${ssrRenderAttr("value", unref(categoryForm).name)} type="text" required placeholder="Nama kategori (mis: BOS / ATK)" class="rounded-xl border-slate-200 text-xs"><button type="submit"${ssrIncludeBooleanAttr(unref(categoryForm).processing) ? " disabled" : ""} class="rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold py-2"> + Tambah </button></form><div class="max-h-60 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-xl text-xs"><!--[-->`);
				ssrRenderList(__props.categories, (cat) => {
					_push(`<div class="px-3 py-2 flex items-center justify-between"><div><span class="${ssrRenderClass(["inline-flex px-1.5 py-0.5 rounded text-[10px] font-bold mr-2", cat.type === "income" ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"])}">${ssrInterpolate(cat.type === "income" ? "MASUK" : "KELUAR")}</span><span class="font-semibold text-slate-800">${ssrInterpolate(cat.name)}</span></div><button type="button" class="text-rose-600 hover:underline font-semibold">Hapus</button></div>`);
				});
				_push(`<!--]-->`);
				if (!__props.categories.length) _push(`<div class="p-4 text-center text-slate-400">Belum ada kategori kas khusus.</div>`);
				else _push(`<!---->`);
				_push(`</div></div></div>`);
			} else _push(`<!---->`);
			_push(`</div><!--]-->`);
		};
	}
};
var _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Finance/Cashbook/Index.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
