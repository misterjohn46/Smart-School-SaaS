import { ref, unref, useSSRContext } from "vue";
import { ssrIncludeBooleanAttr, ssrInterpolate, ssrLooseContain, ssrLooseEqual, ssrRenderAttr, ssrRenderClass, ssrRenderComponent, ssrRenderList } from "vue/server-renderer";
import { Head, useForm } from "@inertiajs/vue3";
import { t as _sfc_main$1 } from "./Sidebar-sUaArL0x.js";
// resources/js/Pages/FrontOffice/Facilities/Index.vue
var _sfc_main = {
	__name: "Index",
	__ssrInlineRender: true,
	props: {
		assets: Object,
		loans: {
			type: Array,
			default: () => []
		},
		bookableAssets: {
			type: Array,
			default: () => []
		},
		stats: Object,
		filters: Object,
		flashStatus: String
	},
	setup(__props) {
		const props = __props;
		const activeTab = ref("assets");
		const categoryLabels = {
			elektronik: "Elektronik / IT",
			mebel: "Mebel / Furnitur",
			lab: "Alat Laboratorium",
			ruangan: "Ruangan / Aula",
			olahraga: "Olahraga",
			atk: "ATK / Habis Pakai",
			lainnya: "Lainnya"
		};
		const conditionBadge = (cond) => {
			const map = {
				baik: {
					label: "Baik",
					cls: "bg-emerald-50 text-emerald-700 border-emerald-200"
				},
				rusak_ringan: {
					label: "Rusak Ringan",
					cls: "bg-amber-50 text-amber-800 border-amber-200"
				},
				rusak_berat: {
					label: "Rusak Berat",
					cls: "bg-rose-50 text-rose-700 border-rose-200"
				}
			};
			return map[cond] || map.baik;
		};
		const loanBadge = (status) => {
			const map = {
				pending: {
					label: "Menunggu",
					cls: "bg-amber-50 text-amber-800 border-amber-200"
				},
				approved: {
					label: "Disetujui",
					cls: "bg-sky-50 text-sky-700 border-sky-200"
				},
				rejected: {
					label: "Ditolak",
					cls: "bg-rose-50 text-rose-700 border-rose-200"
				},
				returned: {
					label: "Dikembalikan",
					cls: "bg-emerald-50 text-emerald-700 border-emerald-200"
				}
			};
			return map[status] || map.pending;
		};
		const formatRupiah = (n) => new Intl.NumberFormat("id-ID", {
			style: "currency",
			currency: "IDR",
			maximumFractionDigits: 0
		}).format(Number(n || 0));
		const filterForm = ref({
			category: props.filters?.category || "all",
			condition: props.filters?.condition || "all",
			search: props.filters?.search || ""
		});
		const showAssetModal = ref(false);
		const assetForm = useForm({
			asset_code: "",
			name: "",
			category: "elektronik",
			location: "",
			condition: "baik",
			quantity: 1,
			funding_source: "BOS",
			purchase_year: (/* @__PURE__ */ new Date()).getFullYear(),
			purchase_price: 0,
			is_bookable: false,
			notes: ""
		});
		const showLoanModal = ref(false);
		const loanForm = useForm({
			asset_id: "",
			quantity: 1,
			start_at: "",
			end_at: "",
			purpose: ""
		});
		const returnTarget = ref(null);
		const returnForm = useForm({
			return_condition: "baik",
			return_notes: ""
		});
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push(ssrRenderComponent(unref(Head), { title: "Sarpras, Inventaris & Peminjaman Ruang" }, null, _parent));
			_push(`<div class="min-h-screen bg-slate-50 font-sans text-slate-800 flex">`);
			_push(ssrRenderComponent(_sfc_main$1, { sectionTitle: "Operasional Sekolah" }, null, _parent));
			_push(`<div class="flex-1 lg:pl-64 flex flex-col min-w-0"><header class="h-auto min-h-16 py-3 border-b border-slate-200 bg-white sticky top-0 z-30 px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 shadow-sm"><div class="flex items-center gap-3"><div class="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 border border-amber-100 flex items-center justify-center shrink-0"><svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path></svg></div><div><h1 class="text-lg font-bold text-slate-900 leading-tight">Sarpras &amp; Inventaris</h1><p class="text-xs text-slate-500">Pendataan aset BOS/Yayasan, status kerusakan, dan peminjaman ruang/alat anti-bentrok.</p></div></div><div class="flex flex-wrap items-center gap-2"><a${ssrRenderAttr("href", _ctx.route("front-office.facilities.export-pdf"))} target="_blank" class="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold"> Cetak PDF Audit </a><button type="button" class="px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold"> + Pinjam Ruang/Alat </button><button type="button" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold"> + Tambah Aset </button></div></header><main class="flex-1 p-4 sm:p-6 space-y-6 max-w-7xl w-full mx-auto">`);
			if (__props.flashStatus) _push(`<div class="rounded-2xl border border-emerald-200 bg-emerald-50 text-emerald-800 px-4 py-3 text-xs font-bold">${ssrInterpolate(__props.flashStatus)}</div>`);
			else _push(`<!---->`);
			_push(`<div class="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4"><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Jenis Aset</div><div class="text-2xl font-bold text-slate-900 mt-1">${ssrInterpolate(__props.stats.total_assets)}</div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Total Unit</div><div class="text-2xl font-bold text-indigo-600 mt-1">${ssrInterpolate(__props.stats.total_units)}</div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Perlu Perbaikan</div><div class="text-2xl font-bold text-rose-600 mt-1">${ssrInterpolate(__props.stats.damaged)}</div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Peminjaman Aktif</div><div class="text-2xl font-bold text-sky-600 mt-1">${ssrInterpolate(__props.stats.active_loans)}</div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Nilai Perolehan</div><div class="text-base font-bold text-emerald-700 mt-2 truncate">${ssrInterpolate(formatRupiah(__props.stats.total_value))}</div></div></div><div class="inline-flex rounded-xl bg-slate-200/70 p-1 text-xs font-bold"><button type="button" class="${ssrRenderClass(["px-4 py-1.5 rounded-lg transition", activeTab.value === "assets" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"])}"> Inventaris Aset (${ssrInterpolate(__props.stats.total_assets)}) </button><button type="button" class="${ssrRenderClass(["px-4 py-1.5 rounded-lg transition", activeTab.value === "loans" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"])}"> Peminjaman Ruang &amp; Alat (${ssrInterpolate(__props.loans.length)}) </button></div>`);
			if (activeTab.value === "assets") {
				_push(`<div class="space-y-4"><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><form class="flex flex-wrap items-center gap-2 text-xs"><select class="rounded-xl border-slate-300 text-xs"><option value="all"${ssrIncludeBooleanAttr(Array.isArray(filterForm.value.category) ? ssrLooseContain(filterForm.value.category, "all") : ssrLooseEqual(filterForm.value.category, "all")) ? " selected" : ""}>Semua Kategori</option><!--[-->`);
				ssrRenderList(categoryLabels, (label, val) => {
					_push(`<option${ssrRenderAttr("value", val)}${ssrIncludeBooleanAttr(Array.isArray(filterForm.value.category) ? ssrLooseContain(filterForm.value.category, val) : ssrLooseEqual(filterForm.value.category, val)) ? " selected" : ""}>${ssrInterpolate(label)}</option>`);
				});
				_push(`<!--]--></select><select class="rounded-xl border-slate-300 text-xs"><option value="all"${ssrIncludeBooleanAttr(Array.isArray(filterForm.value.condition) ? ssrLooseContain(filterForm.value.condition, "all") : ssrLooseEqual(filterForm.value.condition, "all")) ? " selected" : ""}>Semua Kondisi</option><option value="baik"${ssrIncludeBooleanAttr(Array.isArray(filterForm.value.condition) ? ssrLooseContain(filterForm.value.condition, "baik") : ssrLooseEqual(filterForm.value.condition, "baik")) ? " selected" : ""}>Baik</option><option value="rusak_ringan"${ssrIncludeBooleanAttr(Array.isArray(filterForm.value.condition) ? ssrLooseContain(filterForm.value.condition, "rusak_ringan") : ssrLooseEqual(filterForm.value.condition, "rusak_ringan")) ? " selected" : ""}>Rusak Ringan</option><option value="rusak_berat"${ssrIncludeBooleanAttr(Array.isArray(filterForm.value.condition) ? ssrLooseContain(filterForm.value.condition, "rusak_berat") : ssrLooseEqual(filterForm.value.condition, "rusak_berat")) ? " selected" : ""}>Rusak Berat</option></select><input${ssrRenderAttr("value", filterForm.value.search)} type="text" placeholder="Cari kode, nama barang, lokasi..." class="rounded-xl border-slate-300 text-xs flex-1 min-w-[200px]"><button type="submit" class="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold">Filter</button></form></div><div class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden"><div class="overflow-x-auto"><table class="w-full text-left border-collapse"><thead class="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200"><tr><th class="py-3 px-4">Kode &amp; Nama Aset</th><th class="py-3 px-4">Kategori &amp; Lokasi</th><th class="py-3 px-4 text-center">Jml</th><th class="py-3 px-4 text-center">Kondisi</th><th class="py-3 px-4 text-right">Nilai</th><th class="py-3 px-4 text-right">Aksi</th></tr></thead><tbody class="divide-y divide-slate-100 text-xs"><!--[-->`);
				ssrRenderList(__props.assets.data, (a) => {
					_push(`<tr class="hover:bg-slate-50/70"><td class="py-3 px-4"><div class="font-bold text-slate-900">${ssrInterpolate(a.name)}</div><div class="font-mono text-[11px] text-slate-500">${ssrInterpolate(a.asset_code)} `);
					if (a.is_bookable) _push(`<span class="ml-1 text-sky-600 font-sans font-semibold">• Dapat Dipinjam</span>`);
					else _push(`<!---->`);
					_push(`</div></td><td class="py-3 px-4"><div>${ssrInterpolate(categoryLabels[a.category] || a.category)}</div><div class="text-[11px] text-slate-500">${ssrInterpolate(a.location || "-")} • ${ssrInterpolate(a.funding_source || "-")}</div></td><td class="py-3 px-4 text-center font-bold">${ssrInterpolate(a.quantity)}</td><td class="py-3 px-4 text-center"><span class="${ssrRenderClass(["px-2.5 py-0.5 rounded-full text-[10px] font-bold border", conditionBadge(a.condition).cls])}">${ssrInterpolate(conditionBadge(a.condition).label)}</span></td><td class="py-3 px-4 text-right font-mono">${ssrInterpolate(formatRupiah(a.purchase_price))}</td><td class="py-3 px-4 text-right whitespace-nowrap"><button type="button" class="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold">Hapus</button></td></tr>`);
				});
				_push(`<!--]-->`);
				if (!__props.assets.data.length) _push(`<tr><td colspan="6" class="py-12 text-center text-slate-400">Belum ada aset sarpras terdaftar.</td></tr>`);
				else _push(`<!---->`);
				_push(`</tbody></table></div></div></div>`);
			} else {
				_push(`<div class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden"><div class="overflow-x-auto"><table class="w-full text-left border-collapse"><thead class="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200"><tr><th class="py-3 px-4">Ruang / Alat</th><th class="py-3 px-4">Peminjam &amp; Keperluan</th><th class="py-3 px-4">Jadwal Pakai</th><th class="py-3 px-4 text-center">Status</th><th class="py-3 px-4 text-right">Aksi</th></tr></thead><tbody class="divide-y divide-slate-100 text-xs"><!--[-->`);
				ssrRenderList(__props.loans, (l) => {
					_push(`<tr class="hover:bg-slate-50/70"><td class="py-3 px-4"><div class="font-bold text-slate-900">${ssrInterpolate(l.asset?.name || "-")}</div><div class="text-[11px] text-slate-500">${ssrInterpolate(l.asset?.asset_code)} • Qty: ${ssrInterpolate(l.quantity)}</div></td><td class="py-3 px-4"><div class="font-semibold text-slate-800">${ssrInterpolate(l.borrower?.name || "-")}</div><div class="text-[11px] text-slate-500">${ssrInterpolate(l.purpose)}</div></td><td class="py-3 px-4 font-mono text-[11px] text-slate-600"><div>${ssrInterpolate(l.start_at?.slice(0, 16).replace("T", " "))}</div><div>s.d. ${ssrInterpolate(l.end_at?.slice(0, 16).replace("T", " "))}</div></td><td class="py-3 px-4 text-center"><span class="${ssrRenderClass(["px-2.5 py-0.5 rounded-full text-[10px] font-bold border", loanBadge(l.status).cls])}">${ssrInterpolate(loanBadge(l.status).label)}</span></td><td class="py-3 px-4 text-right whitespace-nowrap space-x-1.5">`);
					if (l.status === "pending") _push(`<button type="button" class="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold">Setujui</button>`);
					else _push(`<!---->`);
					if (l.status === "pending") _push(`<button type="button" class="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold">Tolak</button>`);
					else _push(`<!---->`);
					if (l.status === "approved") _push(`<button type="button" class="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold">Kembalikan</button>`);
					else _push(`<!---->`);
					_push(`</td></tr>`);
				});
				_push(`<!--]-->`);
				if (!__props.loans.length) _push(`<tr><td colspan="5" class="py-12 text-center text-slate-400">Belum ada riwayat peminjaman ruang atau alat.</td></tr>`);
				else _push(`<!---->`);
				_push(`</tbody></table></div></div>`);
			}
			_push(`</main></div>`);
			if (showAssetModal.value) {
				_push(`<div class="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"><div class="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-xl max-h-[90vh] overflow-y-auto p-6 space-y-4"><div class="flex items-center justify-between border-b border-slate-100 pb-3"><h2 class="text-base font-bold text-slate-900">Tambah Aset / Ruangan</h2><button type="button" class="text-slate-400 hover:text-slate-700 font-bold">×</button></div><form class="space-y-3 text-xs"><div class="grid grid-cols-1 sm:grid-cols-2 gap-3"><div><label class="font-bold text-slate-700 block mb-1">Kode Aset <span class="font-normal text-slate-400">(kosong = otomatis)</span></label><input${ssrRenderAttr("value", unref(assetForm).asset_code)} type="text" placeholder="AST-2026-0001" class="w-full rounded-xl border-slate-300 text-xs font-mono"></div><div><label class="font-bold text-slate-700 block mb-1">Kategori</label><select class="w-full rounded-xl border-slate-300 text-xs"><!--[-->`);
				ssrRenderList(categoryLabels, (label, val) => {
					_push(`<option${ssrRenderAttr("value", val)}${ssrIncludeBooleanAttr(Array.isArray(unref(assetForm).category) ? ssrLooseContain(unref(assetForm).category, val) : ssrLooseEqual(unref(assetForm).category, val)) ? " selected" : ""}>${ssrInterpolate(label)}</option>`);
				});
				_push(`<!--]--></select></div></div><div><label class="font-bold text-slate-700 block mb-1">Nama Barang / Ruangan</label><input${ssrRenderAttr("value", unref(assetForm).name)} type="text" required placeholder="Contoh: Proyektor Epson Lab Komputer" class="w-full rounded-xl border-slate-300 text-xs"></div><div class="grid grid-cols-1 sm:grid-cols-3 gap-3"><div><label class="font-bold text-slate-700 block mb-1">Lokasi</label><input${ssrRenderAttr("value", unref(assetForm).location)} type="text" placeholder="Lab RPL 1" class="w-full rounded-xl border-slate-300 text-xs"></div><div><label class="font-bold text-slate-700 block mb-1">Jumlah</label><input${ssrRenderAttr("value", unref(assetForm).quantity)} type="number" min="1" required class="w-full rounded-xl border-slate-300 text-xs"></div><div><label class="font-bold text-slate-700 block mb-1">Kondisi</label><select class="w-full rounded-xl border-slate-300 text-xs"><option value="baik"${ssrIncludeBooleanAttr(Array.isArray(unref(assetForm).condition) ? ssrLooseContain(unref(assetForm).condition, "baik") : ssrLooseEqual(unref(assetForm).condition, "baik")) ? " selected" : ""}>Baik</option><option value="rusak_ringan"${ssrIncludeBooleanAttr(Array.isArray(unref(assetForm).condition) ? ssrLooseContain(unref(assetForm).condition, "rusak_ringan") : ssrLooseEqual(unref(assetForm).condition, "rusak_ringan")) ? " selected" : ""}>Rusak Ringan</option><option value="rusak_berat"${ssrIncludeBooleanAttr(Array.isArray(unref(assetForm).condition) ? ssrLooseContain(unref(assetForm).condition, "rusak_berat") : ssrLooseEqual(unref(assetForm).condition, "rusak_berat")) ? " selected" : ""}>Rusak Berat</option></select></div></div><div class="grid grid-cols-1 sm:grid-cols-3 gap-3"><div><label class="font-bold text-slate-700 block mb-1">Sumber Dana</label><select class="w-full rounded-xl border-slate-300 text-xs"><option value="BOS"${ssrIncludeBooleanAttr(Array.isArray(unref(assetForm).funding_source) ? ssrLooseContain(unref(assetForm).funding_source, "BOS") : ssrLooseEqual(unref(assetForm).funding_source, "BOS")) ? " selected" : ""}>BOS</option><option value="Yayasan"${ssrIncludeBooleanAttr(Array.isArray(unref(assetForm).funding_source) ? ssrLooseContain(unref(assetForm).funding_source, "Yayasan") : ssrLooseEqual(unref(assetForm).funding_source, "Yayasan")) ? " selected" : ""}>Yayasan</option><option value="Komite"${ssrIncludeBooleanAttr(Array.isArray(unref(assetForm).funding_source) ? ssrLooseContain(unref(assetForm).funding_source, "Komite") : ssrLooseEqual(unref(assetForm).funding_source, "Komite")) ? " selected" : ""}>Komite</option><option value="Hibah"${ssrIncludeBooleanAttr(Array.isArray(unref(assetForm).funding_source) ? ssrLooseContain(unref(assetForm).funding_source, "Hibah") : ssrLooseEqual(unref(assetForm).funding_source, "Hibah")) ? " selected" : ""}>Hibah</option></select></div><div><label class="font-bold text-slate-700 block mb-1">Tahun</label><input${ssrRenderAttr("value", unref(assetForm).purchase_year)} type="number" min="1990" max="2100" class="w-full rounded-xl border-slate-300 text-xs"></div><div><label class="font-bold text-slate-700 block mb-1">Harga Perolehan (Rp)</label><input${ssrRenderAttr("value", unref(assetForm).purchase_price)} type="number" min="0" class="w-full rounded-xl border-slate-300 text-xs"></div></div><label class="flex items-center gap-2 font-semibold text-slate-700"><input${ssrIncludeBooleanAttr(Array.isArray(unref(assetForm).is_bookable) ? ssrLooseContain(unref(assetForm).is_bookable, null) : unref(assetForm).is_bookable) ? " checked" : ""} type="checkbox" class="rounded border-slate-300 text-indigo-600"> Izinkan aset/ruangan ini dipinjam lewat menu peminjaman </label><div class="flex justify-end gap-2 pt-2 border-t border-slate-100"><button type="button" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-bold">Batal</button><button type="submit"${ssrIncludeBooleanAttr(unref(assetForm).processing) ? " disabled" : ""} class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold">Simpan Aset</button></div></form></div></div>`);
			} else _push(`<!---->`);
			if (showLoanModal.value) {
				_push(`<div class="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"><div class="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md p-6 space-y-4"><div class="flex items-center justify-between border-b border-slate-100 pb-3"><h2 class="text-sm font-bold text-slate-900">Ajukan Peminjaman Ruang / Alat</h2><button type="button" class="text-slate-400 hover:text-slate-700 font-bold">×</button></div><form class="space-y-3 text-xs"><div><label class="font-bold text-slate-700 block mb-1">Pilih Aset / Ruangan</label><select required class="w-full rounded-xl border-slate-300 text-xs"><option value=""${ssrIncludeBooleanAttr(Array.isArray(unref(loanForm).asset_id) ? ssrLooseContain(unref(loanForm).asset_id, "") : ssrLooseEqual(unref(loanForm).asset_id, "")) ? " selected" : ""}>-- Pilih yang tersedia --</option><!--[-->`);
				ssrRenderList(__props.bookableAssets, (b) => {
					_push(`<option${ssrRenderAttr("value", b.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(loanForm).asset_id) ? ssrLooseContain(unref(loanForm).asset_id, b.id) : ssrLooseEqual(unref(loanForm).asset_id, b.id)) ? " selected" : ""}>${ssrInterpolate(b.name)} (${ssrInterpolate(b.asset_code)})</option>`);
				});
				_push(`<!--]--></select></div>`);
				if (unref(loanForm).errors.start_at) _push(`<div class="rounded-lg bg-rose-50 border border-rose-200 p-2 text-rose-700 font-bold">${ssrInterpolate(unref(loanForm).errors.start_at)}</div>`);
				else _push(`<!---->`);
				_push(`<div class="grid grid-cols-2 gap-3"><div><label class="font-bold text-slate-700 block mb-1">Mulai</label><input${ssrRenderAttr("value", unref(loanForm).start_at)} type="datetime-local" required class="w-full rounded-xl border-slate-300 text-xs"></div><div><label class="font-bold text-slate-700 block mb-1">Selesai</label><input${ssrRenderAttr("value", unref(loanForm).end_at)} type="datetime-local" required class="w-full rounded-xl border-slate-300 text-xs"></div></div><div><label class="font-bold text-slate-700 block mb-1">Keperluan</label><input${ssrRenderAttr("value", unref(loanForm).purpose)} type="text" required placeholder="Contoh: Rapat MGMP / Praktikum Jaringan" class="w-full rounded-xl border-slate-300 text-xs"></div><div class="flex justify-end gap-2 pt-2"><button type="button" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-bold">Batal</button><button type="submit"${ssrIncludeBooleanAttr(unref(loanForm).processing) ? " disabled" : ""} class="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold">Ajukan Pinjam</button></div></form></div></div>`);
			} else _push(`<!---->`);
			if (returnTarget.value) _push(`<div class="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"><div class="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md p-6 space-y-4"><div class="flex items-center justify-between border-b border-slate-100 pb-3"><h2 class="text-sm font-bold text-slate-900">Catat Pengembalian Aset</h2><button type="button" class="text-slate-400 hover:text-slate-700 font-bold">×</button></div><form class="space-y-3 text-xs"><div><label class="font-bold text-slate-700 block mb-1">Kondisi Saat Dikembalikan</label><select class="w-full rounded-xl border-slate-300 text-xs"><option value="baik"${ssrIncludeBooleanAttr(Array.isArray(unref(returnForm).return_condition) ? ssrLooseContain(unref(returnForm).return_condition, "baik") : ssrLooseEqual(unref(returnForm).return_condition, "baik")) ? " selected" : ""}>Baik</option><option value="rusak_ringan"${ssrIncludeBooleanAttr(Array.isArray(unref(returnForm).return_condition) ? ssrLooseContain(unref(returnForm).return_condition, "rusak_ringan") : ssrLooseEqual(unref(returnForm).return_condition, "rusak_ringan")) ? " selected" : ""}>Rusak Ringan (otomatis perbarui status aset)</option><option value="rusak_berat"${ssrIncludeBooleanAttr(Array.isArray(unref(returnForm).return_condition) ? ssrLooseContain(unref(returnForm).return_condition, "rusak_berat") : ssrLooseEqual(unref(returnForm).return_condition, "rusak_berat")) ? " selected" : ""}>Rusak Berat (otomatis perbarui status aset)</option></select></div><div><label class="font-bold text-slate-700 block mb-1">Catatan</label><textarea rows="2" class="w-full rounded-xl border-slate-300 text-xs">${ssrInterpolate(unref(returnForm).return_notes)}</textarea></div><div class="flex justify-end gap-2 pt-2"><button type="button" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-bold">Batal</button><button type="submit"${ssrIncludeBooleanAttr(unref(returnForm).processing) ? " disabled" : ""} class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold">Simpan Pengembalian</button></div></form></div></div>`);
			else _push(`<!---->`);
			_push(`</div><!--]-->`);
		};
	}
};
var _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/FrontOffice/Facilities/Index.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
