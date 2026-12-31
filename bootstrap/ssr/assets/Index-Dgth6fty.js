import { ref, unref, useSSRContext } from "vue";
import { ssrIncludeBooleanAttr, ssrInterpolate, ssrLooseContain, ssrLooseEqual, ssrRenderAttr, ssrRenderClass, ssrRenderComponent, ssrRenderList } from "vue/server-renderer";
import { Head, useForm } from "@inertiajs/vue3";
import { t as _sfc_main$1 } from "./Sidebar-sUaArL0x.js";
// resources/js/Pages/Library/Index.vue
var _sfc_main = {
	__name: "Index",
	__ssrInlineRender: true,
	props: {
		books: Array,
		loans: Array,
		categories: Array,
		students: Array,
		filters: Object,
		stats: Object,
		finePerDay: Number,
		flashStatus: String
	},
	setup(__props) {
		const props = __props;
		const activeTab = ref("books");
		const showBookModal = ref(false);
		const showBorrowModal = ref(false);
		const editingBook = ref(null);
		const readerBook = ref(null);
		const filterState = ref({
			search: props.filters?.search || "",
			category: props.filters?.category || "",
			loan_status: props.filters?.loan_status || ""
		});
		const bookForm = useForm({
			code: "",
			isbn: "",
			title: "",
			author: "",
			publisher: "",
			publish_year: "",
			category: "Umum",
			shelf_location: "",
			total_copies: 1,
			ebook: null,
			description: ""
		});
		const borrowForm = useForm({
			student_profile_id: "",
			library_book_id: "",
			due_date: new Date(Date.now() + 6048e5).toISOString().slice(0, 10),
			notes: ""
		});
		const rfidInput = ref("");
		const rfidBookCode = ref("");
		const rfidLoading = ref(false);
		const rfidError = ref("");
		const rfidSuccess = ref("");
		const rfidStudent = ref(null);
		const rfidActiveLoans = ref([]);
		const formatRupiah = (val) => new Intl.NumberFormat("id-ID", {
			style: "currency",
			currency: "IDR",
			minimumFractionDigits: 0
		}).format(Number(val || 0));
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push(ssrRenderComponent(unref(Head), { title: "Perpustakaan Digital & Sirkulasi RFID" }, null, _parent));
			_push(`<div class="min-h-screen bg-slate-50 font-sans text-slate-800 flex">`);
			_push(ssrRenderComponent(_sfc_main$1, { sectionTitle: "Operasional Sekolah" }, null, _parent));
			_push(`<div class="flex-1 lg:pl-64 flex flex-col min-w-0 pt-14 lg:pt-0"><header class="h-auto min-h-16 py-3 border-b border-slate-200 bg-white sticky top-14 lg:top-0 z-20 px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 shadow-sm"><div class="flex items-center gap-3 min-w-0"><div class="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-700 flex items-center justify-center shrink-0"><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg></div><div class="min-w-0"><h1 class="text-base sm:text-lg font-bold text-slate-900 truncate">Perpustakaan Digital</h1><p class="text-xs text-slate-500 truncate"> Katalog buku fisik, sirkulasi pinjam/kembali RFID, dan pembaca e-book PDF </p></div></div><div class="flex flex-wrap items-center gap-2"><a${ssrRenderAttr("href", _ctx.route("library.export-csv"))} class="px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold"> Export CSV </a><button type="button" class="px-3 py-2 rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold"> Pinjam Buku </button><button type="button" class="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold"> + Tambah Buku / E-Book </button></div></header><main class="flex-1 p-4 sm:p-6 space-y-6 max-w-7xl w-full mx-auto">`);
			if (__props.flashStatus) _push(`<div class="rounded-2xl border border-emerald-200 bg-emerald-50 text-emerald-800 px-4 py-3 text-xs font-bold">${ssrInterpolate(__props.flashStatus)}</div>`);
			else _push(`<!---->`);
			_push(`<div class="grid grid-cols-2 lg:grid-cols-5 gap-4"><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Judul Buku</span><div class="text-2xl font-black text-slate-900 mt-1">${ssrInterpolate(__props.stats.total_titles)}</div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><span class="text-[11px] font-bold uppercase tracking-wider text-emerald-600">Stok Tersedia</span><div class="text-2xl font-black text-emerald-700 mt-1">${ssrInterpolate(__props.stats.available_copies)}</div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><span class="text-[11px] font-bold uppercase tracking-wider text-sky-600">Sedang Dipinjam</span><div class="text-2xl font-black text-sky-700 mt-1">${ssrInterpolate(__props.stats.active_loans)}</div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><span class="text-[11px] font-bold uppercase tracking-wider text-rose-600">Terlambat</span><div class="text-2xl font-black text-rose-700 mt-1">${ssrInterpolate(__props.stats.overdue_loans)}</div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm col-span-2 lg:col-span-1"><span class="text-[11px] font-bold uppercase tracking-wider text-indigo-600">E-Book PDF</span><div class="text-2xl font-black text-indigo-700 mt-1">${ssrInterpolate(__props.stats.total_ebooks)}</div></div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-3"><div class="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-bold"><button type="button" class="${ssrRenderClass(["px-3.5 py-1.5 rounded-lg transition", activeTab.value === "books" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"])}"> Katalog Buku (${ssrInterpolate(__props.books.length)}) </button><button type="button" class="${ssrRenderClass(["px-3.5 py-1.5 rounded-lg transition", activeTab.value === "loans" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"])}"> Sirkulasi (${ssrInterpolate(__props.loans.length)}) </button><button type="button" class="${ssrRenderClass(["px-3.5 py-1.5 rounded-lg transition", activeTab.value === "rfid" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"])}"> Scan RFID Cepat </button></div>`);
			if (activeTab.value !== "rfid") {
				_push(`<form class="flex flex-wrap items-center gap-2 text-xs">`);
				if (activeTab.value === "books") {
					_push(`<select class="rounded-xl border-slate-200 bg-slate-50 text-xs"><option value=""${ssrIncludeBooleanAttr(Array.isArray(filterState.value.category) ? ssrLooseContain(filterState.value.category, "") : ssrLooseEqual(filterState.value.category, "")) ? " selected" : ""}>Semua Kategori</option><!--[-->`);
					ssrRenderList(__props.categories, (c) => {
						_push(`<option${ssrRenderAttr("value", c)}${ssrIncludeBooleanAttr(Array.isArray(filterState.value.category) ? ssrLooseContain(filterState.value.category, c) : ssrLooseEqual(filterState.value.category, c)) ? " selected" : ""}>${ssrInterpolate(c)}</option>`);
					});
					_push(`<!--]--></select>`);
				} else _push(`<!---->`);
				if (activeTab.value === "loans") _push(`<select class="rounded-xl border-slate-200 bg-slate-50 text-xs"><option value=""${ssrIncludeBooleanAttr(Array.isArray(filterState.value.loan_status) ? ssrLooseContain(filterState.value.loan_status, "") : ssrLooseEqual(filterState.value.loan_status, "")) ? " selected" : ""}>Semua Status</option><option value="borrowed"${ssrIncludeBooleanAttr(Array.isArray(filterState.value.loan_status) ? ssrLooseContain(filterState.value.loan_status, "borrowed") : ssrLooseEqual(filterState.value.loan_status, "borrowed")) ? " selected" : ""}>Sedang Dipinjam</option><option value="returned"${ssrIncludeBooleanAttr(Array.isArray(filterState.value.loan_status) ? ssrLooseContain(filterState.value.loan_status, "returned") : ssrLooseEqual(filterState.value.loan_status, "returned")) ? " selected" : ""}>Dikembalikan</option></select>`);
				else _push(`<!---->`);
				_push(`<input${ssrRenderAttr("value", filterState.value.search)} type="text" placeholder="Cari judul, kode, penulis..." class="rounded-xl border-slate-200 bg-slate-50 text-xs w-52"><button type="submit" class="px-3 py-2 rounded-xl bg-slate-900 text-white font-bold">Cari</button></form>`);
			} else _push(`<!---->`);
			_push(`</div>`);
			if (activeTab.value === "books") {
				_push(`<div class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden"><div class="overflow-x-auto"><table class="w-full text-left border-collapse"><thead class="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200"><tr><th class="py-3 px-4">Kode &amp; Judul</th><th class="py-3 px-4">Penulis / Penerbit</th><th class="py-3 px-4">Kategori &amp; Rak</th><th class="py-3 px-4 text-center">Stok Fisik</th><th class="py-3 px-4 text-center">E-Book</th><th class="py-3 px-4 text-right">Aksi</th></tr></thead><tbody class="divide-y divide-slate-100 text-xs"><!--[-->`);
				ssrRenderList(__props.books, (b) => {
					_push(`<tr class="hover:bg-slate-50/70"><td class="py-3 px-4"><div class="font-bold text-slate-900">${ssrInterpolate(b.title)}</div><div class="font-mono text-[11px] text-slate-500">${ssrInterpolate(b.code)}`);
					if (b.isbn) _push(`<span> • ISBN ${ssrInterpolate(b.isbn)}</span>`);
					else _push(`<!---->`);
					_push(`</div></td><td class="py-3 px-4 text-slate-600"><div>${ssrInterpolate(b.author || "-")}</div><div class="text-[11px] text-slate-400">${ssrInterpolate(b.publisher || "")} ${ssrInterpolate(b.publish_year || "")}</div></td><td class="py-3 px-4"><span class="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold text-[11px]">${ssrInterpolate(b.category)}</span>`);
					if (b.shelf_location) _push(`<div class="text-[11px] text-slate-500 mt-0.5">${ssrInterpolate(b.shelf_location)}</div>`);
					else _push(`<!---->`);
					_push(`</td><td class="py-3 px-4 text-center"><span class="${ssrRenderClass(["font-black", b.available_copies > 0 ? "text-emerald-700" : "text-rose-600"])}">${ssrInterpolate(b.available_copies)} / ${ssrInterpolate(b.total_copies)}</span></td><td class="py-3 px-4 text-center">`);
					if (b.has_ebook) _push(`<button type="button" class="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 font-bold"> Baca PDF </button>`);
					else _push(`<span class="text-slate-300">-</span>`);
					_push(`</td><td class="py-3 px-4 text-right whitespace-nowrap"><div class="inline-flex gap-1.5">`);
					if (b.available_copies > 0) _push(`<button type="button" class="px-2 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold">Pinjam</button>`);
					else _push(`<!---->`);
					_push(`<button type="button" class="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold">Edit</button><button type="button" class="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold">Hapus</button></div></td></tr>`);
				});
				_push(`<!--]-->`);
				if (!__props.books.length) _push(`<tr><td colspan="6" class="py-10 text-center text-slate-400">Belum ada buku di katalog perpustakaan.</td></tr>`);
				else _push(`<!---->`);
				_push(`</tbody></table></div></div>`);
			} else if (activeTab.value === "loans") {
				_push(`<div class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden"><div class="overflow-x-auto"><table class="w-full text-left border-collapse"><thead class="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200"><tr><th class="py-3 px-4">No Pinjam</th><th class="py-3 px-4">Peminjam</th><th class="py-3 px-4">Buku</th><th class="py-3 px-4 text-center">Jatuh Tempo</th><th class="py-3 px-4 text-center">Metode</th><th class="py-3 px-4 text-right">Denda</th><th class="py-3 px-4 text-right">Aksi</th></tr></thead><tbody class="divide-y divide-slate-100 text-xs"><!--[-->`);
				ssrRenderList(__props.loans, (l) => {
					_push(`<tr class="hover:bg-slate-50/70"><td class="py-3 px-4 font-mono font-bold text-slate-800">${ssrInterpolate(l.loan_number)}</td><td class="py-3 px-4"><div class="font-bold text-slate-900">${ssrInterpolate(l.student_name)}</div><div class="text-[11px] text-slate-500">${ssrInterpolate(l.student_nisn)} • ${ssrInterpolate(l.classroom_name)}</div></td><td class="py-3 px-4"><div class="font-semibold text-slate-800">${ssrInterpolate(l.book_title)}</div><div class="font-mono text-[11px] text-slate-400">${ssrInterpolate(l.book_code)}</div></td><td class="py-3 px-4 text-center"><span class="${ssrRenderClass(["font-bold", l.is_overdue ? "text-rose-600" : "text-slate-700"])}">${ssrInterpolate(l.due_date)}</span>`);
					if (l.is_overdue) _push(`<div class="text-[10px] font-bold text-rose-500">TERLAMBAT</div>`);
					else _push(`<!---->`);
					_push(`</td><td class="py-3 px-4 text-center uppercase text-[10px] font-bold"><span class="px-2 py-0.5 rounded bg-slate-100 text-slate-700">${ssrInterpolate(l.borrow_method)}</span></td><td class="py-3 px-4 text-right font-mono font-bold text-slate-700">${ssrInterpolate(l.estimated_fine > 0 ? formatRupiah(l.estimated_fine) : "-")}</td><td class="py-3 px-4 text-right">`);
					if (l.status === "borrowed") _push(`<button type="button" class="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold"> Kembalikan </button>`);
					else _push(`<span class="text-[11px] text-emerald-700 font-semibold">Selesai (${ssrInterpolate(l.returned_at)})</span>`);
					_push(`</td></tr>`);
				});
				_push(`<!--]-->`);
				if (!__props.loans.length) _push(`<tr><td colspan="7" class="py-10 text-center text-slate-400">Belum ada riwayat sirkulasi peminjaman buku.</td></tr>`);
				else _push(`<!---->`);
				_push(`</tbody></table></div></div>`);
			} else {
				_push(`<div class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5"><div><h2 class="text-sm font-bold text-slate-900">Meja Sirkulasi Cepat RFID / NISN</h2><p class="text-xs text-slate-500">Tap kartu RFID siswa pada reader USB (atau ketik NISN), lalu scan kode katalog buku untuk pinjam atau klik Kembalikan.</p></div><form class="flex flex-wrap gap-2"><input${ssrRenderAttr("value", rfidInput.value)} type="text" placeholder="Tap kartu RFID atau ketik NISN..." class="flex-1 min-w-[240px] rounded-xl border-slate-300 text-sm font-mono" autofocus><button type="submit"${ssrIncludeBooleanAttr(rfidLoading.value) ? " disabled" : ""} class="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold">${ssrInterpolate(rfidLoading.value ? "Mencari..." : "Cek Kartu Siswa")}</button></form>`);
				if (rfidError.value) _push(`<div class="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs font-bold text-rose-700">${ssrInterpolate(rfidError.value)}</div>`);
				else _push(`<!---->`);
				if (rfidSuccess.value) _push(`<div class="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs font-bold text-emerald-700">${ssrInterpolate(rfidSuccess.value)}</div>`);
				else _push(`<!---->`);
				if (rfidStudent.value) {
					_push(`<div class="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2"><div class="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3"><div><div class="text-xs font-bold uppercase text-slate-400">Siswa Terdeteksi</div><div class="text-base font-black text-slate-900 mt-0.5">${ssrInterpolate(rfidStudent.value.name)}</div><div class="text-xs text-slate-600">NISN: ${ssrInterpolate(rfidStudent.value.nisn)} • ${ssrInterpolate(rfidStudent.value.classroom_name)}</div></div><form class="flex gap-2 pt-2 border-t border-slate-200"><input${ssrRenderAttr("value", rfidBookCode.value)} type="text" placeholder="Scan / ketik kode buku (mis: BK-001)" class="flex-1 rounded-xl border-slate-300 text-xs font-mono"><button type="submit"${ssrIncludeBooleanAttr(rfidLoading.value) ? " disabled" : ""} class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold"> Pinjam </button></form></div><div class="rounded-2xl border border-slate-200 p-4 space-y-2"><div class="text-xs font-bold uppercase text-slate-500">Pinjaman Aktif (${ssrInterpolate(rfidActiveLoans.value.length)})</div><!--[-->`);
					ssrRenderList(rfidActiveLoans.value, (l) => {
						_push(`<div class="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs"><div><div class="font-bold text-slate-900">${ssrInterpolate(l.book_title)}</div><div class="text-[11px] text-slate-500">${ssrInterpolate(l.book_code)} • Tempo: ${ssrInterpolate(l.due_date)}</div></div><button type="button" class="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold"> Kembalikan </button></div>`);
					});
					_push(`<!--]-->`);
					if (!rfidActiveLoans.value.length) _push(`<div class="text-xs text-slate-400 py-4 text-center">Tidak ada buku yang sedang dipinjam.</div>`);
					else _push(`<!---->`);
					_push(`</div></div>`);
				} else _push(`<!---->`);
				_push(`</div>`);
			}
			_push(`</main></div>`);
			if (showBookModal.value) {
				_push(`<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"><div class="bg-white border border-slate-200 rounded-2xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-5 space-y-4"><div class="flex items-center justify-between border-b border-slate-100 pb-3"><h3 class="text-sm font-bold text-slate-900">${ssrInterpolate(editingBook.value ? "Edit Buku / E-Book" : "Tambah Buku Baru")}</h3><button type="button" class="text-slate-400 hover:text-slate-600 text-lg">×</button></div><form class="space-y-3 text-xs"><div class="grid grid-cols-2 gap-3"><div><label class="block font-semibold text-slate-700 mb-1">Kode Katalog / Barcode</label><input${ssrRenderAttr("value", unref(bookForm).code)} type="text" placeholder="Otomatis jika kosong" class="w-full rounded-xl border-slate-200 text-xs"></div><div><label class="block font-semibold text-slate-700 mb-1">ISBN</label><input${ssrRenderAttr("value", unref(bookForm).isbn)} type="text" class="w-full rounded-xl border-slate-200 text-xs"></div></div><div><label class="block font-semibold text-slate-700 mb-1">Judul Buku</label><input${ssrRenderAttr("value", unref(bookForm).title)} type="text" required class="w-full rounded-xl border-slate-200 text-xs"></div><div class="grid grid-cols-2 gap-3"><div><label class="block font-semibold text-slate-700 mb-1">Penulis</label><input${ssrRenderAttr("value", unref(bookForm).author)} type="text" class="w-full rounded-xl border-slate-200 text-xs"></div><div><label class="block font-semibold text-slate-700 mb-1">Penerbit</label><input${ssrRenderAttr("value", unref(bookForm).publisher)} type="text" class="w-full rounded-xl border-slate-200 text-xs"></div></div><div class="grid grid-cols-3 gap-3"><div><label class="block font-semibold text-slate-700 mb-1">Kategori</label><input${ssrRenderAttr("value", unref(bookForm).category)} type="text" required class="w-full rounded-xl border-slate-200 text-xs"></div><div><label class="block font-semibold text-slate-700 mb-1">Rak</label><input${ssrRenderAttr("value", unref(bookForm).shelf_location)} type="text" placeholder="Rak A-1" class="w-full rounded-xl border-slate-200 text-xs"></div><div><label class="block font-semibold text-slate-700 mb-1">Total Stok</label><input${ssrRenderAttr("value", unref(bookForm).total_copies)} type="number" min="0" required class="w-full rounded-xl border-slate-200 text-xs"></div></div><div><label class="block font-semibold text-slate-700 mb-1">Upload E-Book PDF <span class="font-normal text-slate-400">(Opsional, maks 20 MB)</span></label><input type="file" accept=".pdf" class="w-full text-xs text-slate-600"></div>`);
				if (Object.keys(unref(bookForm).errors).length) {
					_push(`<div class="text-rose-600 text-[11px]"><!--[-->`);
					ssrRenderList(unref(bookForm).errors, (m, k) => {
						_push(`<div>${ssrInterpolate(m)}</div>`);
					});
					_push(`<!--]--></div>`);
				} else _push(`<!---->`);
				_push(`<div class="flex justify-end gap-2 pt-2 border-t border-slate-100"><button type="button" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold">Batal</button><button type="submit"${ssrIncludeBooleanAttr(unref(bookForm).processing) ? " disabled" : ""} class="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold">Simpan</button></div></form></div></div>`);
			} else _push(`<!---->`);
			if (showBorrowModal.value) {
				_push(`<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"><div class="bg-white border border-slate-200 rounded-2xl shadow-xl max-w-md w-full p-5 space-y-4"><div class="flex items-center justify-between border-b border-slate-100 pb-3"><h3 class="text-sm font-bold text-slate-900">Catat Peminjaman Buku</h3><button type="button" class="text-slate-400 hover:text-slate-600 text-lg">×</button></div><form class="space-y-3 text-xs"><div><label class="block font-semibold text-slate-700 mb-1">Siswa Peminjam</label><select required class="w-full rounded-xl border-slate-200 text-xs"><option value=""${ssrIncludeBooleanAttr(Array.isArray(unref(borrowForm).student_profile_id) ? ssrLooseContain(unref(borrowForm).student_profile_id, "") : ssrLooseEqual(unref(borrowForm).student_profile_id, "")) ? " selected" : ""}>-- Pilih Siswa --</option><!--[-->`);
				ssrRenderList(__props.students, (s) => {
					_push(`<option${ssrRenderAttr("value", s.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(borrowForm).student_profile_id) ? ssrLooseContain(unref(borrowForm).student_profile_id, s.id) : ssrLooseEqual(unref(borrowForm).student_profile_id, s.id)) ? " selected" : ""}>${ssrInterpolate(s.name)} (${ssrInterpolate(s.classroom_name)})</option>`);
				});
				_push(`<!--]--></select></div><div><label class="block font-semibold text-slate-700 mb-1">Buku</label><select required class="w-full rounded-xl border-slate-200 text-xs"><option value=""${ssrIncludeBooleanAttr(Array.isArray(unref(borrowForm).library_book_id) ? ssrLooseContain(unref(borrowForm).library_book_id, "") : ssrLooseEqual(unref(borrowForm).library_book_id, "")) ? " selected" : ""}>-- Pilih Buku --</option><!--[-->`);
				ssrRenderList(__props.books.filter((x) => x.available_copies > 0), (b) => {
					_push(`<option${ssrRenderAttr("value", b.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(borrowForm).library_book_id) ? ssrLooseContain(unref(borrowForm).library_book_id, b.id) : ssrLooseEqual(unref(borrowForm).library_book_id, b.id)) ? " selected" : ""}>${ssrInterpolate(b.code)} · ${ssrInterpolate(b.title)} (sisa ${ssrInterpolate(b.available_copies)}) </option>`);
				});
				_push(`<!--]--></select></div><div><label class="block font-semibold text-slate-700 mb-1">Jatuh Tempo Kembali</label><input${ssrRenderAttr("value", unref(borrowForm).due_date)} type="date" required class="w-full rounded-xl border-slate-200 text-xs"></div><p class="text-[11px] text-slate-500">Denda keterlambatan: ${ssrInterpolate(formatRupiah(__props.finePerDay))} / hari.</p><div class="flex justify-end gap-2 pt-2"><button type="button" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold">Batal</button><button type="submit"${ssrIncludeBooleanAttr(unref(borrowForm).processing) ? " disabled" : ""} class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold">Pinjamkan</button></div></form></div></div>`);
			} else _push(`<!---->`);
			if (readerBook.value) _push(`<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/75 backdrop-blur-sm"><div class="bg-white rounded-2xl shadow-2xl w-full max-w-5xl h-[88vh] flex flex-col overflow-hidden"><div class="px-5 py-3 border-b border-slate-200 flex items-center justify-between"><div class="min-w-0"><h3 class="text-sm font-bold text-slate-900 truncate">${ssrInterpolate(readerBook.value.title)}</h3><p class="text-[11px] text-slate-500">${ssrInterpolate(readerBook.value.author || "E-Book PDF")}</p></div><div class="flex items-center gap-2"><a${ssrRenderAttr("href", readerBook.value.ebook_url)} target="_blank" class="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold">Buka Tab Baru</a><button type="button" class="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold">Tutup</button></div></div><iframe${ssrRenderAttr("src", readerBook.value.ebook_url)} class="flex-1 w-full bg-slate-100" title="Pembaca E-Book PDF"></iframe></div></div>`);
			else _push(`<!---->`);
			_push(`</div><!--]-->`);
		};
	}
};
var _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Library/Index.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
