import { computed, onUnmounted, ref, unref, useSSRContext, watch } from "vue";
import { ssrIncludeBooleanAttr, ssrInterpolate, ssrLooseContain, ssrLooseEqual, ssrRenderAttr, ssrRenderClass, ssrRenderComponent, ssrRenderList } from "vue/server-renderer";
import { Head, Link, useForm } from "@inertiajs/vue3";
import { t as _sfc_main$1 } from "./Sidebar-sUaArL0x.js";
// resources/js/Pages/FrontOffice/Guestbook/Index.vue
var _sfc_main = {
	__name: "Index",
	__ssrInlineRender: true,
	props: {
		entries: Object,
		staffList: {
			type: Array,
			default: () => []
		},
		stats: Object,
		filters: Object,
		schoolInfo: {
			type: Object,
			default: () => ({
				name: "Sekolah",
				npsn: "-",
				address: "-",
				phone: "-",
				email: "-"
			})
		},
		flashStatus: String
	},
	setup(__props) {
		const props = __props;
		const visitorTypeOptions = [
			{
				value: "wali_murid",
				label: "Wali Murid"
			},
			{
				value: "tamu_dinas",
				label: "Tamu Dinas"
			},
			{
				value: "mitra_industri",
				label: "Mitra / DUDI"
			},
			{
				value: "calon_siswa",
				label: "Calon Siswa / PPDB"
			},
			{
				value: "alumni",
				label: "Alumni"
			},
			{
				value: "tamu_umum",
				label: "Tamu Umum"
			}
		];
		const visitorTypeLabel = (type) => {
			const found = visitorTypeOptions.find((t) => t.value === type);
			return found ? found.label : type;
		};
		const visitorTypeBadgeClass = (type) => {
			return {
				wali_murid: "bg-sky-50 text-sky-700 border-sky-200",
				tamu_dinas: "bg-indigo-50 text-indigo-700 border-indigo-200",
				mitra_industri: "bg-purple-50 text-purple-700 border-purple-200",
				calon_siswa: "bg-amber-50 text-amber-700 border-amber-200",
				alumni: "bg-teal-50 text-teal-700 border-teal-200",
				tamu_umum: "bg-slate-100 text-slate-700 border-slate-200"
			}[type] || "bg-slate-100 text-slate-700 border-slate-200";
		};
		const filterForm = ref({
			search: props.filters?.search || "",
			visitor_type: props.filters?.visitor_type || "all",
			status: props.filters?.status || "all",
			date_from: props.filters?.date_from || "",
			date_to: props.filters?.date_to || ""
		});
		const exportPdfUrl = computed(() => route("front-office.guestbook.export-pdf", filterForm.value));
		const copiedKiosk = ref(false);
		const showCreateModal = ref(false);
		const form = useForm({
			full_name: "",
			visitor_type: "wali_murid",
			institution: "",
			phone: "",
			identity_number: "",
			vehicle_plate: "",
			host_user_id: "",
			host_name: "",
			purpose: "",
			badge_number: "",
			notes: "",
			photo: null,
			photo_data: "",
			signature: ""
		});
		watch(() => form.host_user_id, (newId) => {
			if (!newId) return;
			const staff = props.staffList.find((s) => Number(s.id) === Number(newId));
			if (staff) form.host_name = staff.name;
		});
		ref(null);
		const cameraActive = ref(false);
		const cameraError = ref("");
		const capturedPreview = ref("");
		let mediaStream = null;
		const stopCamera = () => {
			if (mediaStream) {
				mediaStream.getTracks().forEach((track) => track.stop());
				mediaStream = null;
			}
			cameraActive.value = false;
		};
		ref(null);
		const detailEntry = ref(null);
		onUnmounted(() => {
			stopCamera();
		});
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push(ssrRenderComponent(unref(Head), { title: "Buku Tamu Digital & Front Office" }, null, _parent));
			_push(`<div class="min-h-screen bg-slate-50 font-sans text-slate-800 flex">`);
			_push(ssrRenderComponent(_sfc_main$1, { sectionTitle: "Operasional Sekolah" }, null, _parent));
			_push(`<div class="flex-1 lg:pl-64 flex flex-col min-w-0"><header class="h-16 border-b border-slate-200 bg-white sticky top-0 z-30 px-4 sm:px-6 flex items-center justify-between gap-4 shadow-sm"><div class="flex items-center gap-3 min-w-0"><div class="p-2 rounded-xl bg-sky-50 text-sky-600 border border-sky-100 shrink-0"><svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2"></path></svg></div><div class="min-w-0"><h1 class="font-bold text-base sm:text-lg text-slate-900 leading-tight truncate"> Buku Tamu Digital &amp; Front Office </h1><p class="text-xs text-slate-500 truncate">${ssrInterpolate(__props.schoolInfo.name)} • Pencatatan Tamu, Kios Lobi &amp; Laporan Kunjungan </p></div></div><div class="flex items-center gap-2 shrink-0"><a${ssrRenderAttr("href", _ctx.route("guestbook.kiosk"))} target="_blank" rel="noopener" class="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-xs sm:text-sm font-semibold transition"><span>Mode Kios Lobi</span><svg class="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path></svg></a><a${ssrRenderAttr("href", exportPdfUrl.value)} target="_blank" rel="noopener" class="hidden md:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-xs sm:text-sm font-semibold transition"><span>Unduh PDF</span></a><button type="button" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold transition shadow-sm inline-flex items-center gap-1.5"><svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg><span>Catat Tamu</span></button></div></header><main class="flex-1 p-4 sm:p-6 space-y-6 max-w-7xl w-full mx-auto">`);
			if (__props.flashStatus) _push(`<div class="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800">${ssrInterpolate(__props.flashStatus)}</div>`);
			else _push(`<!---->`);
			_push(`<div class="bg-indigo-50 border border-indigo-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"><div class="text-xs sm:text-sm text-indigo-900"><span class="font-bold">Tautan Tablet Kios Lobi Sekolah:</span><span class="ml-1 text-indigo-700">Tamu dapat mengisi daftar hadir &amp; tanda tangan mandiri di resepsionis melalui URL</span><code class="ml-1 px-2 py-0.5 rounded bg-white border border-indigo-200 text-xs font-mono text-indigo-700">/buku-tamu</code></div><div class="flex items-center gap-2 shrink-0"><button type="button" class="px-3 py-1.5 rounded-lg bg-white hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-semibold transition">${ssrInterpolate(copiedKiosk.value ? "Tersalin!" : "Salin Link Kios")}</button><a${ssrRenderAttr("href", _ctx.route("guestbook.kiosk"))} target="_blank" rel="noopener" class="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition"> Buka Kios </a></div></div><div class="grid grid-cols-2 lg:grid-cols-4 gap-4"><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><div class="text-xs font-medium text-slate-500">Tamu Hari Ini</div><div class="mt-2 flex items-baseline justify-between"><span class="text-2xl font-bold text-slate-900">${ssrInterpolate(__props.stats?.today_total ?? 0)}</span><span class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-sky-50 text-sky-700">Hari Ini</span></div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><div class="text-xs font-medium text-slate-500">Sedang Di Sekolah</div><div class="mt-2 flex items-baseline justify-between"><span class="text-2xl font-bold text-amber-600">${ssrInterpolate(__props.stats?.currently_in ?? 0)}</span><span class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700">Aktif</span></div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><div class="text-xs font-medium text-slate-500">Sudah Check-Out Hari Ini</div><div class="mt-2 flex items-baseline justify-between"><span class="text-2xl font-bold text-emerald-600">${ssrInterpolate(__props.stats?.today_checked_out ?? 0)}</span><span class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">Selesai</span></div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><div class="text-xs font-medium text-slate-500">Total Kunjungan Bulan Ini</div><div class="mt-2 flex items-baseline justify-between"><span class="text-2xl font-bold text-indigo-600">${ssrInterpolate(__props.stats?.month_total ?? 0)}</span><span class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700">Bulanan</span></div></div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><form class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3"><input${ssrRenderAttr("value", filterForm.value.search)} type="text" placeholder="Cari nama, kode, instansi, HP, tujuan..." class="lg:col-span-2 rounded-xl border-slate-300 text-sm focus:border-indigo-500 focus:ring-indigo-500"><select class="rounded-xl border-slate-300 text-sm focus:border-indigo-500 focus:ring-indigo-500"><option value="all"${ssrIncludeBooleanAttr(Array.isArray(filterForm.value.visitor_type) ? ssrLooseContain(filterForm.value.visitor_type, "all") : ssrLooseEqual(filterForm.value.visitor_type, "all")) ? " selected" : ""}>Semua Kategori Tamu</option><!--[-->`);
			ssrRenderList(visitorTypeOptions, (opt) => {
				_push(`<option${ssrRenderAttr("value", opt.value)}${ssrIncludeBooleanAttr(Array.isArray(filterForm.value.visitor_type) ? ssrLooseContain(filterForm.value.visitor_type, opt.value) : ssrLooseEqual(filterForm.value.visitor_type, opt.value)) ? " selected" : ""}>${ssrInterpolate(opt.label)}</option>`);
			});
			_push(`<!--]--></select><select class="rounded-xl border-slate-300 text-sm focus:border-indigo-500 focus:ring-indigo-500"><option value="all"${ssrIncludeBooleanAttr(Array.isArray(filterForm.value.status) ? ssrLooseContain(filterForm.value.status, "all") : ssrLooseEqual(filterForm.value.status, "all")) ? " selected" : ""}>Semua Status</option><option value="checked_in"${ssrIncludeBooleanAttr(Array.isArray(filterForm.value.status) ? ssrLooseContain(filterForm.value.status, "checked_in") : ssrLooseEqual(filterForm.value.status, "checked_in")) ? " selected" : ""}>Sedang Berkunjung</option><option value="checked_out"${ssrIncludeBooleanAttr(Array.isArray(filterForm.value.status) ? ssrLooseContain(filterForm.value.status, "checked_out") : ssrLooseEqual(filterForm.value.status, "checked_out")) ? " selected" : ""}>Sudah Pulang</option></select><input${ssrRenderAttr("value", filterForm.value.date_from)} type="date" title="Dari Tanggal" class="rounded-xl border-slate-300 text-sm focus:border-indigo-500 focus:ring-indigo-500"><div class="flex items-center gap-2"><button type="submit" class="flex-1 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition"> Filter </button><button type="button" class="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium transition"> Reset </button></div></form></div><div class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden"><div class="overflow-x-auto"><table class="min-w-full divide-y divide-slate-200 text-sm"><thead class="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500"><tr><th class="px-4 py-3 text-left">Kode &amp; Waktu</th><th class="px-4 py-3 text-left">Identitas Tamu</th><th class="px-4 py-3 text-left">Kategori</th><th class="px-4 py-3 text-left">Tujuan &amp; Keperluan</th><th class="px-4 py-3 text-center">Status</th><th class="px-4 py-3 text-right">Aksi</th></tr></thead><tbody class="divide-y divide-slate-100 bg-white"><!--[-->`);
			ssrRenderList(__props.entries?.data || [], (item) => {
				_push(`<tr class="hover:bg-slate-50/80 transition"><td class="px-4 py-3.5 whitespace-nowrap"><div class="font-mono text-xs font-bold text-indigo-700">${ssrInterpolate(item.visitor_code)}</div><div class="text-xs text-slate-600 mt-0.5">Masuk: ${ssrInterpolate(item.checked_in_at)}</div>`);
				if (item.checked_out_at) _push(`<div class="text-[11px] text-emerald-600"> Pulang: ${ssrInterpolate(item.checked_out_at)}</div>`);
				else _push(`<!---->`);
				_push(`</td><td class="px-4 py-3.5"><div class="flex items-center gap-3">`);
				if (item.has_photo) _push(`<img${ssrRenderAttr("src", item.photo_url)} alt="Foto tamu" class="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0">`);
				else _push(`<div class="w-10 h-10 rounded-full bg-slate-100 text-slate-600 font-bold flex items-center justify-center shrink-0">${ssrInterpolate(item.full_name.charAt(0).toUpperCase())}</div>`);
				_push(`<div><div class="font-semibold text-slate-900">${ssrInterpolate(item.full_name)}</div><div class="text-xs text-slate-500">${ssrInterpolate(item.institution)} `);
				if (item.phone !== "-") _push(`<span>• ${ssrInterpolate(item.phone)}</span>`);
				else _push(`<!---->`);
				_push(`</div>`);
				if (item.vehicle_plate !== "-") _push(`<div class="text-[11px] text-slate-400"> Nopol: ${ssrInterpolate(item.vehicle_plate)}</div>`);
				else _push(`<!---->`);
				_push(`</div></div></td><td class="px-4 py-3.5 whitespace-nowrap"><span class="${ssrRenderClass([visitorTypeBadgeClass(item.visitor_type), "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border"])}">${ssrInterpolate(visitorTypeLabel(item.visitor_type))}</span>`);
				if (item.badge_number !== "-") _push(`<div class="text-[11px] text-slate-500 mt-1"> Kartu Tamu: <strong>${ssrInterpolate(item.badge_number)}</strong></div>`);
				else _push(`<!---->`);
				_push(`</td><td class="px-4 py-3.5 max-w-sm"><div class="font-medium text-slate-900">Bertemu: ${ssrInterpolate(item.host_name)}</div><div class="text-xs text-slate-600 mt-0.5 line-clamp-2">${ssrInterpolate(item.purpose)}</div><div class="text-[11px] text-slate-400 mt-1">Dicatat oleh: ${ssrInterpolate(item.recorded_by)}</div></td><td class="px-4 py-3.5 text-center whitespace-nowrap"><span class="${ssrRenderClass([item.status === "checked_out" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-amber-50 text-amber-700 border-amber-200", "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border"])}">${ssrInterpolate(item.status === "checked_out" ? "Sudah Pulang" : "Sedang Berkunjung")}</span></td><td class="px-4 py-3.5 text-right whitespace-nowrap"><div class="inline-flex items-center gap-1.5"><button type="button" class="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition"> Detail </button>`);
				if (item.status === "checked_in") _push(`<button type="button" class="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 transition"> Check-Out </button>`);
				else _push(`<!---->`);
				_push(`<button type="button" class="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 transition"> Hapus </button></div></td></tr>`);
			});
			_push(`<!--]-->`);
			if (!__props.entries?.data?.length) _push(`<tr><td colspan="6" class="px-4 py-12 text-center text-slate-500"> Belum ada data kunjungan tamu yang tercatat. </td></tr>`);
			else _push(`<!---->`);
			_push(`</tbody></table></div>`);
			if (__props.entries?.links?.length > 3) {
				_push(`<div class="px-4 py-3 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600"><span>Menampilkan ${ssrInterpolate(__props.entries.from || 0)} - ${ssrInterpolate(__props.entries.to || 0)} dari ${ssrInterpolate(__props.entries.total || 0)} kunjungan</span><div class="flex flex-wrap gap-1"><!--[-->`);
				ssrRenderList(__props.entries.links, (link, idx) => {
					_push(`<!--[-->`);
					if (link.url) _push(ssrRenderComponent(unref(Link), {
						href: link.url,
						"preserve-scroll": "",
						class: ["px-3 py-1.5 rounded-lg border text-xs font-medium transition", link.active ? "bg-indigo-600 text-white border-indigo-600" : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"]
					}, null, _parent));
					else _push(`<span class="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-100 text-slate-400 text-xs">${link.label ?? ""}</span>`);
					_push(`<!--]-->`);
				});
				_push(`<!--]--></div></div>`);
			} else _push(`<!---->`);
			_push(`</div></main></div>`);
			if (showCreateModal.value) {
				_push(`<div class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4"><div class="bg-white border border-slate-200 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[92vh] overflow-y-auto"><div class="px-6 py-4 border-b border-slate-200 flex items-center justify-between"><h3 class="text-base font-bold text-slate-900">Catat Kunjungan Tamu Baru</h3><button type="button" class="text-slate-400 hover:text-slate-600 text-xl leading-none">×</button></div><form class="p-6 space-y-4 text-sm"><div class="grid grid-cols-1 sm:grid-cols-2 gap-4"><div><label class="block text-xs font-semibold text-slate-700 mb-1">Nama Lengkap Tamu *</label><input${ssrRenderAttr("value", unref(form).full_name)} type="text" required class="w-full rounded-xl border-slate-300 text-sm">`);
				if (unref(form).errors.full_name) _push(`<p class="text-xs text-rose-600 mt-1">${ssrInterpolate(unref(form).errors.full_name)}</p>`);
				else _push(`<!---->`);
				_push(`</div><div><label class="block text-xs font-semibold text-slate-700 mb-1">Kategori Tamu *</label><select required class="w-full rounded-xl border-slate-300 text-sm"><!--[-->`);
				ssrRenderList(visitorTypeOptions, (opt) => {
					_push(`<option${ssrRenderAttr("value", opt.value)}${ssrIncludeBooleanAttr(Array.isArray(unref(form).visitor_type) ? ssrLooseContain(unref(form).visitor_type, opt.value) : ssrLooseEqual(unref(form).visitor_type, opt.value)) ? " selected" : ""}>${ssrInterpolate(opt.label)}</option>`);
				});
				_push(`<!--]--></select></div><div><label class="block text-xs font-semibold text-slate-700 mb-1">Asal Instansi / Alamat / Kelas Siswa</label><input${ssrRenderAttr("value", unref(form).institution)} type="text" placeholder="Contoh: Wali dari Budi (X RPL 1) / Dinas Pendidikan" class="w-full rounded-xl border-slate-300 text-sm"></div><div><label class="block text-xs font-semibold text-slate-700 mb-1">No. HP / WhatsApp</label><input${ssrRenderAttr("value", unref(form).phone)} type="text" placeholder="0812..." class="w-full rounded-xl border-slate-300 text-sm"></div><div><label class="block text-xs font-semibold text-slate-700 mb-1">No. Identitas (KTP/SIM - Opsional)</label><input${ssrRenderAttr("value", unref(form).identity_number)} type="text" class="w-full rounded-xl border-slate-300 text-sm"></div><div class="grid grid-cols-2 gap-2"><div><label class="block text-xs font-semibold text-slate-700 mb-1">Nopol Kendaraan</label><input${ssrRenderAttr("value", unref(form).vehicle_plate)} type="text" placeholder="B 1234 XYZ" class="w-full rounded-xl border-slate-300 text-sm uppercase"></div><div><label class="block text-xs font-semibold text-slate-700 mb-1">No. Kartu Tamu</label><input${ssrRenderAttr("value", unref(form).badge_number)} type="text" placeholder="VIS-01" class="w-full rounded-xl border-slate-300 text-sm"></div></div><div><label class="block text-xs font-semibold text-slate-700 mb-1">Pilih Guru / Staf Tujuan</label><select class="w-full rounded-xl border-slate-300 text-sm"><option value=""${ssrIncludeBooleanAttr(Array.isArray(unref(form).host_user_id) ? ssrLooseContain(unref(form).host_user_id, "") : ssrLooseEqual(unref(form).host_user_id, "")) ? " selected" : ""}>-- Pilih atau ketik manual --</option><!--[-->`);
				ssrRenderList(__props.staffList, (st) => {
					_push(`<option${ssrRenderAttr("value", st.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(form).host_user_id) ? ssrLooseContain(unref(form).host_user_id, st.id) : ssrLooseEqual(unref(form).host_user_id, st.id)) ? " selected" : ""}>${ssrInterpolate(st.name)}</option>`);
				});
				_push(`<!--]--></select></div><div><label class="block text-xs font-semibold text-slate-700 mb-1">Bertemu Dengan *</label><input${ssrRenderAttr("value", unref(form).host_name)} type="text" required placeholder="Contoh: Kepala Sekolah / Staf TU / Guru BK" class="w-full rounded-xl border-slate-300 text-sm">`);
				if (unref(form).errors.host_name) _push(`<p class="text-xs text-rose-600 mt-1">${ssrInterpolate(unref(form).errors.host_name)}</p>`);
				else _push(`<!---->`);
				_push(`</div><div class="sm:col-span-2"><label class="block text-xs font-semibold text-slate-700 mb-1">Keperluan Kunjungan *</label><textarea rows="2" required placeholder="Jelaskan maksud kunjungan..." class="w-full rounded-xl border-slate-300 text-sm">${ssrInterpolate(unref(form).purpose)}</textarea>`);
				if (unref(form).errors.purpose) _push(`<p class="text-xs text-rose-600 mt-1">${ssrInterpolate(unref(form).errors.purpose)}</p>`);
				else _push(`<!---->`);
				_push(`</div><div class="sm:col-span-2 rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2"><div class="flex flex-wrap items-center justify-between gap-2"><span class="text-xs font-semibold text-slate-700">Foto Tamu (Opsional)</span><div class="flex items-center gap-2">`);
				if (!cameraActive.value) _push(`<button type="button" class="px-3 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"> Buka Kamera </button>`);
				else _push(`<button type="button" class="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"> Ambil Foto </button>`);
				if (cameraActive.value) _push(`<button type="button" class="px-3 py-1 rounded-lg bg-slate-200 text-slate-700 text-xs font-semibold"> Tutup Kamera </button>`);
				else _push(`<!---->`);
				_push(`<label class="px-3 py-1 rounded-lg bg-white border border-slate-300 text-slate-700 text-xs font-semibold cursor-pointer hover:bg-slate-100"> Unggah File <input type="file" accept="image/*" class="hidden"></label></div></div>`);
				if (cameraError.value) _push(`<p class="text-xs text-rose-600">${ssrInterpolate(cameraError.value)}</p>`);
				else _push(`<!---->`);
				if (cameraActive.value) _push(`<video autoplay playsinline class="w-full max-h-48 rounded-lg bg-black object-cover"></video>`);
				else _push(`<!---->`);
				if (capturedPreview.value) _push(`<div class="flex items-center gap-3"><img${ssrRenderAttr("src", capturedPreview.value)} alt="Preview Foto Tamu" class="w-20 h-20 rounded-lg object-cover border border-slate-300"><button type="button" class="text-xs text-rose-600 hover:underline font-semibold">Hapus Foto</button></div>`);
				else _push(`<!---->`);
				_push(`</div><div class="sm:col-span-2"><div class="flex items-center justify-between mb-1"><label class="text-xs font-semibold text-slate-700">Tanda Tangan Digital Tamu</label><button type="button" class="text-xs font-semibold text-indigo-600 hover:underline"> Bersihkan TTD </button></div><canvas width="560" height="140" class="w-full h-32 rounded-xl border border-slate-300 bg-white cursor-crosshair touch-none"></canvas></div></div><div class="pt-3 border-t border-slate-200 flex justify-end gap-2"><button type="button" class="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium"> Batal </button><button type="submit"${ssrIncludeBooleanAttr(unref(form).processing) ? " disabled" : ""} class="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold disabled:opacity-50">${ssrInterpolate(unref(form).processing ? "Menyimpan..." : "Simpan Check-In Tamu")}</button></div></form></div></div>`);
			} else _push(`<!---->`);
			if (detailEntry.value) {
				_push(`<div class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4"><div class="bg-white border border-slate-200 rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"><div class="px-6 py-4 border-b border-slate-200 flex items-center justify-between"><div><div class="text-xs font-mono font-bold text-indigo-600">${ssrInterpolate(detailEntry.value.visitor_code)}</div><h3 class="text-base font-bold text-slate-900">${ssrInterpolate(detailEntry.value.full_name)}</h3></div><button type="button" class="text-slate-400 hover:text-slate-600 text-xl leading-none">×</button></div><div class="p-6 space-y-4 text-sm">`);
				if (detailEntry.value.has_photo) _push(`<div class="flex justify-center"><img${ssrRenderAttr("src", detailEntry.value.photo_url)} alt="Foto Tamu" class="w-40 h-40 rounded-xl object-cover border border-slate-200 shadow-sm"></div>`);
				else _push(`<!---->`);
				_push(`<div class="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200"><div><div class="text-slate-400">Kategori</div><div class="font-semibold text-slate-800">${ssrInterpolate(visitorTypeLabel(detailEntry.value.visitor_type))}</div></div><div><div class="text-slate-400">Instansi / Asal</div><div class="font-semibold text-slate-800">${ssrInterpolate(detailEntry.value.institution)}</div></div><div><div class="text-slate-400">No. HP / WhatsApp</div><div class="font-semibold text-slate-800">${ssrInterpolate(detailEntry.value.phone)}</div></div><div><div class="text-slate-400">Identitas / Nopol</div><div class="font-semibold text-slate-800">${ssrInterpolate(detailEntry.value.identity_number)} / ${ssrInterpolate(detailEntry.value.vehicle_plate)}</div></div><div><div class="text-slate-400">Bertemu Dengan</div><div class="font-semibold text-slate-800">${ssrInterpolate(detailEntry.value.host_name)}</div></div><div><div class="text-slate-400">No. Kartu Tamu</div><div class="font-semibold text-slate-800">${ssrInterpolate(detailEntry.value.badge_number)}</div></div><div><div class="text-slate-400">Check-In</div><div class="font-semibold text-slate-800">${ssrInterpolate(detailEntry.value.checked_in_at)}</div></div><div><div class="text-slate-400">Check-Out</div><div class="font-semibold text-slate-800">${ssrInterpolate(detailEntry.value.checked_out_at || "Belum Pulang")}</div></div></div><div><div class="text-xs font-semibold text-slate-500 mb-1">Keperluan</div><p class="text-sm text-slate-800 bg-slate-50 p-3 rounded-xl border border-slate-200">${ssrInterpolate(detailEntry.value.purpose)}</p></div>`);
				if (detailEntry.value.signature) _push(`<div><div class="text-xs font-semibold text-slate-500 mb-1">Tanda Tangan Tamu</div><div class="p-3 rounded-xl border border-slate-200 bg-white flex justify-center"><img${ssrRenderAttr("src", detailEntry.value.signature)} alt="Tanda tangan tamu" class="max-h-24"></div></div>`);
				else _push(`<!---->`);
				_push(`<div class="pt-3 border-t border-slate-200 flex justify-end gap-2">`);
				if (detailEntry.value.status === "checked_in") _push(`<button type="button" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"> Proses Check-Out Sekarang </button>`);
				else _push(`<!---->`);
				_push(`<button type="button" class="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"> Tutup </button></div></div></div></div>`);
			} else _push(`<!---->`);
			_push(`</div><!--]-->`);
		};
	}
};
var _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/FrontOffice/Guestbook/Index.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
