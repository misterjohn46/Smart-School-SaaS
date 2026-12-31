import { computed, ref, unref, useSSRContext, watch } from "vue";
import { ssrIncludeBooleanAttr, ssrInterpolate, ssrLooseContain, ssrLooseEqual, ssrRenderAttr, ssrRenderClass, ssrRenderComponent, ssrRenderList } from "vue/server-renderer";
import { Head, Link, useForm, usePage } from "@inertiajs/vue3";
import { t as _sfc_main$1 } from "./Sidebar-sUaArL0x.js";
import { t as _plugin_vue_export_helper_default } from "./_plugin-vue_export-helper-DjkACiAr.js";
// resources/js/Pages/Counseling/Violations/Index.vue
var _sfc_main = {
	__name: "Index",
	__ssrInlineRender: true,
	props: {
		violations: Object,
		radarStudents: {
			type: Array,
			default: () => []
		},
		categories: {
			type: Array,
			default: () => []
		},
		categoriesList: {
			type: Array,
			default: () => []
		},
		classrooms: {
			type: Array,
			default: () => []
		},
		students: {
			type: Array,
			default: () => []
		},
		activeYear: Object,
		filters: Object,
		stats: Object,
		schoolInfo: {
			type: Object,
			default: () => ({
				name: "Sekolah",
				npsn: "-",
				address: "-",
				phone: "-",
				email: "-",
				principal_name: "Kepala Sekolah"
			})
		}
	},
	setup(__props) {
		const props = __props;
		const page = usePage();
		const canManageCounseling = computed(() => {
			return (page.props.auth?.user?.roles || []).some((r) => [
				"admin",
				"kepala_sekolah",
				"guru_bk"
			].includes(r));
		});
		const activeTab = ref("log");
		const filterForm = ref({
			search: props.filters?.search || "",
			classroom_id: props.filters?.classroom_id || "",
			severity: props.filters?.severity || "",
			status: props.filters?.status || "",
			date_from: props.filters?.date_from || "",
			date_to: props.filters?.date_to || ""
		});
		const todayDate = (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
		const showViolationModal = ref(false);
		const isEditingViolation = ref(false);
		ref(null);
		const violationForm = useForm({
			student_id: "",
			violation_category_id: "",
			date: todayDate,
			time: "",
			notes: "",
			sanction: "",
			follow_up: "",
			status: "tercatat",
			points: null
		});
		watch(() => violationForm.violation_category_id, (newCatId) => {
			if (!newCatId || isEditingViolation.value) return;
			const found = props.categoriesList.find((c) => Number(c.id) === Number(newCatId));
			if (found) {
				violationForm.points = found.points;
				if (!violationForm.sanction && found.action_recommendation) violationForm.sanction = found.action_recommendation;
			}
		});
		const showCategoryModal = ref(false);
		const isEditingCategory = ref(false);
		ref(null);
		const categoryForm = useForm({
			code: "",
			name: "",
			type: "pelanggaran",
			severity: "ringan",
			points: 5,
			action_recommendation: "",
			is_active: true
		});
		const showLetterModal = ref(false);
		const selectedStudentLetter = ref(null);
		const severityBadgeClass = (severity) => {
			return {
				ringan: "bg-sky-50 text-sky-700 border-sky-200",
				sedang: "bg-amber-50 text-amber-700 border-amber-200",
				berat: "bg-orange-50 text-orange-700 border-orange-200",
				sangat_berat: "bg-rose-50 text-rose-700 border-rose-200",
				prestasi: "bg-emerald-50 text-emerald-700 border-emerald-200"
			}[severity] || "bg-slate-100 text-slate-700 border-slate-200";
		};
		const severityLabel = (severity) => {
			return {
				ringan: "Ringan",
				sedang: "Sedang",
				berat: "Berat",
				sangat_berat: "Sangat Berat",
				prestasi: "Prestasi"
			}[severity] || severity;
		};
		const statusBadgeClass = (status) => {
			return {
				tercatat: "bg-slate-100 text-slate-700 border-slate-200",
				dalam_pembinaan: "bg-amber-50 text-amber-700 border-amber-200",
				panggilan_orang_tua: "bg-rose-50 text-rose-700 border-rose-200",
				selesai: "bg-emerald-50 text-emerald-700 border-emerald-200"
			}[status] || "bg-slate-100 text-slate-700 border-slate-200";
		};
		const statusLabel = (status) => {
			return {
				tercatat: "Tercatat",
				dalam_pembinaan: "Dalam Pembinaan",
				panggilan_orang_tua: "Panggilan Orang Tua",
				selesai: "Selesai"
			}[status] || status;
		};
		const warningBadgeClass = (level) => {
			return {
				sp3: "bg-rose-50 text-rose-700 border-rose-200",
				sp2: "bg-amber-50 text-amber-700 border-amber-200",
				sp1: "bg-yellow-50 text-yellow-700 border-yellow-200",
				aman: "bg-emerald-50 text-emerald-700 border-emerald-200"
			}[level] || "bg-slate-100 text-slate-700 border-slate-200";
		};
		const todayFormatted = computed(() => (/* @__PURE__ */ new Date()).toLocaleDateString("id-ID", {
			day: "numeric",
			month: "long",
			year: "numeric"
		}));
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push(ssrRenderComponent(unref(Head), { title: "Tata Tertib, Kedisiplinan & Konseling BK" }, null, _parent));
			_push(`<div class="min-h-screen bg-slate-50 font-sans text-slate-800 flex" data-v-9732c561>`);
			_push(ssrRenderComponent(_sfc_main$1, {
				class: "no-print",
				sectionTitle: canManageCounseling.value ? "Operasional Sekolah" : "Navigasi Guru"
			}, null, _parent));
			_push(`<div class="${ssrRenderClass(["flex-1 lg:pl-64 flex flex-col min-w-0 pt-14 lg:pt-0 print:pt-0", _ctx.$page.props.auth?.user?.isTeacher ? "pb-20 lg:pb-0 print:pb-0" : ""])}" data-v-9732c561><header class="no-print h-auto min-h-16 py-2.5 border-b border-slate-200 bg-white sticky top-14 lg:top-0 z-20 lg:z-30 px-4 sm:px-6 flex flex-wrap items-center justify-between gap-3 shadow-sm" data-v-9732c561><div class="flex items-center gap-3 min-w-0" data-v-9732c561><div class="p-2 rounded-xl bg-rose-50 text-rose-600 border border-rose-100 shrink-0" data-v-9732c561><svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" data-v-9732c561><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" data-v-9732c561></path></svg></div><div class="min-w-0" data-v-9732c561><h1 class="font-bold text-base sm:text-lg text-slate-900 leading-tight truncate" data-v-9732c561> Tata Tertib, Kedisiplinan &amp; Konseling (BK) </h1><p class="text-xs text-slate-500 truncate" data-v-9732c561>${ssrInterpolate(__props.schoolInfo?.name)} • `);
			if (__props.activeYear) _push(`<span data-v-9732c561>Tahun Ajaran ${ssrInterpolate(__props.activeYear.name)} (${ssrInterpolate(__props.activeYear.semester)})</span>`);
			else _push(`<span data-v-9732c561>Belum ada Tahun Ajaran Aktif</span>`);
			_push(`</p></div></div><div class="flex items-center gap-2 shrink-0" data-v-9732c561>`);
			if (canManageCounseling.value && activeTab.value === "categories") _push(`<button type="button" class="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-xs sm:text-sm font-semibold transition inline-flex items-center gap-1.5" data-v-9732c561><span data-v-9732c561>+ Aturan Baru</span></button>`);
			else _push(`<!---->`);
			_push(`<button type="button" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold transition shadow-sm inline-flex items-center gap-1.5" data-v-9732c561><svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" data-v-9732c561><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" data-v-9732c561></path></svg><span data-v-9732c561>Catat Kasus / Prestasi</span></button></div></header><main class="no-print flex-1 p-4 sm:p-6 space-y-6 max-w-7xl w-full min-w-0 mx-auto" data-v-9732c561>`);
			if (_ctx.$page.props.flash?.status) _push(`<div class="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800 flex items-center justify-between" data-v-9732c561><span data-v-9732c561>${ssrInterpolate(_ctx.$page.props.flash.status)}</span></div>`);
			else _push(`<!---->`);
			if (_ctx.$page.props.errors?.error) _push(`<div class="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-800" data-v-9732c561>${ssrInterpolate(_ctx.$page.props.errors.error)}</div>`);
			else _push(`<!---->`);
			_push(`<div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4" data-v-9732c561><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm" data-v-9732c561><div class="text-xs font-medium text-slate-500" data-v-9732c561>Total Catatan</div><div class="mt-2 flex items-baseline justify-between" data-v-9732c561><span class="text-2xl font-bold text-slate-900" data-v-9732c561>${ssrInterpolate(__props.stats?.total_cases ?? 0)}</span><span class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600" data-v-9732c561>Semua</span></div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm" data-v-9732c561><div class="text-xs font-medium text-slate-500" data-v-9732c561>Dalam Pembinaan</div><div class="mt-2 flex items-baseline justify-between" data-v-9732c561><span class="text-2xl font-bold text-amber-600" data-v-9732c561>${ssrInterpolate(__props.stats?.active_cases ?? 0)}</span><span class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700" data-v-9732c561>Aktif</span></div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm" data-v-9732c561><div class="text-xs font-medium text-slate-500" data-v-9732c561>Kasus Selesai</div><div class="mt-2 flex items-baseline justify-between" data-v-9732c561><span class="text-2xl font-bold text-emerald-600" data-v-9732c561>${ssrInterpolate(__props.stats?.resolved_cases ?? 0)}</span><span class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700" data-v-9732c561>Tuntas</span></div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm" data-v-9732c561><div class="text-xs font-medium text-slate-500" data-v-9732c561>Panggilan Orang Tua</div><div class="mt-2 flex items-baseline justify-between" data-v-9732c561><span class="text-2xl font-bold text-indigo-600" data-v-9732c561>${ssrInterpolate(__props.stats?.parent_calls ?? 0)}</span><span class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700" data-v-9732c561>Terkirim</span></div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm col-span-2 sm:col-span-1" data-v-9732c561><div class="text-xs font-medium text-slate-500" data-v-9732c561>Siswa Status SP</div><div class="mt-2 flex items-baseline justify-between" data-v-9732c561><span class="text-2xl font-bold text-rose-600" data-v-9732c561>${ssrInterpolate(__props.stats?.sp_students_count ?? 0)}</span><span class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-rose-50 text-rose-700" data-v-9732c561>SP 1–3</span></div></div></div><div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3" data-v-9732c561><div class="flex flex-wrap gap-2" data-v-9732c561><button type="button" class="${ssrRenderClass(["px-4 py-2 rounded-xl text-sm font-semibold transition border", activeTab.value === "log" ? "bg-indigo-600 text-white border-indigo-600 shadow-sm" : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"])}" data-v-9732c561> Buku Catatan Kasus </button><button type="button" class="${ssrRenderClass(["px-4 py-2 rounded-xl text-sm font-semibold transition border inline-flex items-center gap-2", activeTab.value === "radar" ? "bg-indigo-600 text-white border-indigo-600 shadow-sm" : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"])}" data-v-9732c561><span data-v-9732c561>Radar Disiplin &amp; SP</span>`);
			if ((__props.stats?.sp_students_count ?? 0) > 0) _push(`<span class="${ssrRenderClass([activeTab.value === "radar" ? "bg-white/20 text-white" : "bg-rose-100 text-rose-700", "px-1.5 py-0.5 text-[11px] rounded-full font-bold"])}" data-v-9732c561>${ssrInterpolate(__props.stats.sp_students_count)}</span>`);
			else _push(`<!---->`);
			_push(`</button><button type="button" class="${ssrRenderClass(["px-4 py-2 rounded-xl text-sm font-semibold transition border", activeTab.value === "categories" ? "bg-indigo-600 text-white border-indigo-600 shadow-sm" : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"])}" data-v-9732c561> Master Aturan Tata Tertib </button></div></div>`);
			if (activeTab.value === "log") {
				_push(`<section class="space-y-4" data-v-9732c561><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm" data-v-9732c561><form class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3" data-v-9732c561><input${ssrRenderAttr("value", filterForm.value.search)} type="text" placeholder="Cari nama siswa / NISN / catatan..." class="lg:col-span-2 rounded-xl border-slate-300 text-sm focus:border-indigo-500 focus:ring-indigo-500" data-v-9732c561><select class="rounded-xl border-slate-300 text-sm focus:border-indigo-500 focus:ring-indigo-500" data-v-9732c561><option value="" data-v-9732c561${ssrIncludeBooleanAttr(Array.isArray(filterForm.value.classroom_id) ? ssrLooseContain(filterForm.value.classroom_id, "") : ssrLooseEqual(filterForm.value.classroom_id, "")) ? " selected" : ""}>Semua Kelas</option><!--[-->`);
				ssrRenderList(__props.classrooms, (cls) => {
					_push(`<option${ssrRenderAttr("value", cls.id)} data-v-9732c561${ssrIncludeBooleanAttr(Array.isArray(filterForm.value.classroom_id) ? ssrLooseContain(filterForm.value.classroom_id, cls.id) : ssrLooseEqual(filterForm.value.classroom_id, cls.id)) ? " selected" : ""}>${ssrInterpolate(cls.name)}</option>`);
				});
				_push(`<!--]--></select><select class="rounded-xl border-slate-300 text-sm focus:border-indigo-500 focus:ring-indigo-500" data-v-9732c561><option value="" data-v-9732c561${ssrIncludeBooleanAttr(Array.isArray(filterForm.value.severity) ? ssrLooseContain(filterForm.value.severity, "") : ssrLooseEqual(filterForm.value.severity, "")) ? " selected" : ""}>Semua Kategori</option><option value="ringan" data-v-9732c561${ssrIncludeBooleanAttr(Array.isArray(filterForm.value.severity) ? ssrLooseContain(filterForm.value.severity, "ringan") : ssrLooseEqual(filterForm.value.severity, "ringan")) ? " selected" : ""}>Ringan</option><option value="sedang" data-v-9732c561${ssrIncludeBooleanAttr(Array.isArray(filterForm.value.severity) ? ssrLooseContain(filterForm.value.severity, "sedang") : ssrLooseEqual(filterForm.value.severity, "sedang")) ? " selected" : ""}>Sedang</option><option value="berat" data-v-9732c561${ssrIncludeBooleanAttr(Array.isArray(filterForm.value.severity) ? ssrLooseContain(filterForm.value.severity, "berat") : ssrLooseEqual(filterForm.value.severity, "berat")) ? " selected" : ""}>Berat</option><option value="sangat_berat" data-v-9732c561${ssrIncludeBooleanAttr(Array.isArray(filterForm.value.severity) ? ssrLooseContain(filterForm.value.severity, "sangat_berat") : ssrLooseEqual(filterForm.value.severity, "sangat_berat")) ? " selected" : ""}>Sangat Berat</option><option value="prestasi" data-v-9732c561${ssrIncludeBooleanAttr(Array.isArray(filterForm.value.severity) ? ssrLooseContain(filterForm.value.severity, "prestasi") : ssrLooseEqual(filterForm.value.severity, "prestasi")) ? " selected" : ""}>Prestasi</option></select><select class="rounded-xl border-slate-300 text-sm focus:border-indigo-500 focus:ring-indigo-500" data-v-9732c561><option value="" data-v-9732c561${ssrIncludeBooleanAttr(Array.isArray(filterForm.value.status) ? ssrLooseContain(filterForm.value.status, "") : ssrLooseEqual(filterForm.value.status, "")) ? " selected" : ""}>Semua Status</option><option value="tercatat" data-v-9732c561${ssrIncludeBooleanAttr(Array.isArray(filterForm.value.status) ? ssrLooseContain(filterForm.value.status, "tercatat") : ssrLooseEqual(filterForm.value.status, "tercatat")) ? " selected" : ""}>Tercatat</option><option value="dalam_pembinaan" data-v-9732c561${ssrIncludeBooleanAttr(Array.isArray(filterForm.value.status) ? ssrLooseContain(filterForm.value.status, "dalam_pembinaan") : ssrLooseEqual(filterForm.value.status, "dalam_pembinaan")) ? " selected" : ""}>Dalam Pembinaan</option><option value="panggilan_orang_tua" data-v-9732c561${ssrIncludeBooleanAttr(Array.isArray(filterForm.value.status) ? ssrLooseContain(filterForm.value.status, "panggilan_orang_tua") : ssrLooseEqual(filterForm.value.status, "panggilan_orang_tua")) ? " selected" : ""}>Panggilan Orang Tua</option><option value="selesai" data-v-9732c561${ssrIncludeBooleanAttr(Array.isArray(filterForm.value.status) ? ssrLooseContain(filterForm.value.status, "selesai") : ssrLooseEqual(filterForm.value.status, "selesai")) ? " selected" : ""}>Selesai</option></select><div class="flex items-center gap-2" data-v-9732c561><button type="submit" class="flex-1 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition" data-v-9732c561> Filter </button><button type="button" class="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium transition" data-v-9732c561> Reset </button></div></form></div><div class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden" data-v-9732c561><div class="overflow-x-auto" data-v-9732c561><table class="min-w-full divide-y divide-slate-200 text-sm" data-v-9732c561><thead class="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500" data-v-9732c561><tr data-v-9732c561><th class="px-4 py-3 text-left" data-v-9732c561>Tanggal</th><th class="px-4 py-3 text-left" data-v-9732c561>Siswa &amp; Kelas</th><th class="px-4 py-3 text-left" data-v-9732c561>Aturan / Prestasi</th><th class="px-4 py-3 text-center" data-v-9732c561>Poin</th><th class="px-4 py-3 text-left" data-v-9732c561>Status &amp; Tindak Lanjut</th>`);
				if (canManageCounseling.value) _push(`<th class="px-4 py-3 text-right" data-v-9732c561>Aksi</th>`);
				else _push(`<!---->`);
				_push(`</tr></thead><tbody class="divide-y divide-slate-100 bg-white" data-v-9732c561><!--[-->`);
				ssrRenderList(__props.violations?.data || [], (item) => {
					_push(`<tr class="hover:bg-slate-50/80 transition" data-v-9732c561><td class="px-4 py-3.5 whitespace-nowrap" data-v-9732c561><div class="font-semibold text-slate-900" data-v-9732c561>${ssrInterpolate(item.date_formatted)}</div><div class="text-xs text-slate-500" data-v-9732c561>${ssrInterpolate(item.time)} WIB</div></td><td class="px-4 py-3.5" data-v-9732c561><div class="font-semibold text-slate-900" data-v-9732c561>${ssrInterpolate(item.student_name)}</div><div class="text-xs text-slate-500" data-v-9732c561>${ssrInterpolate(item.classroom_name)} • NISN ${ssrInterpolate(item.nisn)}</div></td><td class="px-4 py-3.5 max-w-md" data-v-9732c561><div class="flex flex-wrap items-center gap-1.5 mb-1" data-v-9732c561><span class="font-mono text-[11px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700" data-v-9732c561>${ssrInterpolate(item.category_code)}</span><span class="${ssrRenderClass([severityBadgeClass(item.severity), "text-[11px] font-semibold px-2 py-0.5 rounded-full border"])}" data-v-9732c561>${ssrInterpolate(severityLabel(item.severity))}</span></div><div class="font-medium text-slate-900" data-v-9732c561>${ssrInterpolate(item.category_name)}</div>`);
					if (item.notes) _push(`<div class="text-xs text-slate-600 mt-0.5 line-clamp-2" data-v-9732c561>${ssrInterpolate(item.notes)}</div>`);
					else _push(`<!---->`);
					_push(`<div class="text-[11px] text-slate-400 mt-1" data-v-9732c561>Pelapor: ${ssrInterpolate(item.reporter_name)}</div></td><td class="px-4 py-3.5 text-center whitespace-nowrap" data-v-9732c561><span class="${ssrRenderClass([item.category_type === "prestasi" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-rose-50 text-rose-700 border-rose-200", "inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold border"])}" data-v-9732c561>${ssrInterpolate(item.category_type === "prestasi" ? "+" : "-")}${ssrInterpolate(item.points)} Poin </span></td><td class="px-4 py-3.5" data-v-9732c561><span class="${ssrRenderClass([statusBadgeClass(item.status), "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border"])}" data-v-9732c561>${ssrInterpolate(statusLabel(item.status))}</span>`);
					if (item.sanction && item.sanction !== "-") _push(`<div class="text-xs text-slate-600 mt-1" data-v-9732c561> Sanksi: ${ssrInterpolate(item.sanction)}</div>`);
					else _push(`<!---->`);
					if (item.parent_notified) _push(`<div class="text-[11px] text-indigo-600 font-medium mt-0.5" data-v-9732c561> Ortu diberitahu (${ssrInterpolate(item.parent_notified_at)}) </div>`);
					else _push(`<!---->`);
					_push(`</td>`);
					if (canManageCounseling.value) {
						_push(`<td class="px-4 py-3.5 text-right whitespace-nowrap" data-v-9732c561><div class="inline-flex items-center gap-1.5" data-v-9732c561><button type="button" class="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition" data-v-9732c561> Edit </button>`);
						if (item.status !== "selesai") _push(`<button type="button" class="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 transition" data-v-9732c561> Selesai </button>`);
						else _push(`<!---->`);
						if (!item.parent_notified && item.category_type !== "prestasi") _push(`<button type="button" class="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 transition" data-v-9732c561> Panggil Ortu </button>`);
						else _push(`<!---->`);
						_push(`<button type="button" class="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 transition" data-v-9732c561> Hapus </button></div></td>`);
					} else _push(`<!---->`);
					_push(`</tr>`);
				});
				_push(`<!--]-->`);
				if (!__props.violations?.data?.length) _push(`<tr data-v-9732c561><td${ssrRenderAttr("colspan", canManageCounseling.value ? 6 : 5)} class="px-4 py-12 text-center text-slate-500" data-v-9732c561> Belum ada catatan pelanggaran atau prestasi yang sesuai filter. </td></tr>`);
				else _push(`<!---->`);
				_push(`</tbody></table></div>`);
				if (__props.violations?.links?.length > 3) {
					_push(`<div class="px-4 py-3 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600" data-v-9732c561><span data-v-9732c561>Menampilkan ${ssrInterpolate(__props.violations.from || 0)} - ${ssrInterpolate(__props.violations.to || 0)} dari ${ssrInterpolate(__props.violations.total || 0)} data</span><div class="flex flex-wrap gap-1" data-v-9732c561><!--[-->`);
					ssrRenderList(__props.violations.links, (link, idx) => {
						_push(`<!--[-->`);
						if (link.url) _push(ssrRenderComponent(unref(Link), {
							href: link.url,
							"preserve-scroll": "",
							class: ["px-3 py-1.5 rounded-lg border text-xs font-medium transition", link.active ? "bg-indigo-600 text-white border-indigo-600" : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"]
						}, null, _parent));
						else _push(`<span class="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-100 text-slate-400 text-xs" data-v-9732c561>${link.label ?? ""}</span>`);
						_push(`<!--]-->`);
					});
					_push(`<!--]--></div></div>`);
				} else _push(`<!---->`);
				_push(`</div></section>`);
			} else _push(`<!---->`);
			if (activeTab.value === "radar") {
				_push(`<section class="space-y-4" data-v-9732c561><div class="bg-indigo-50 border border-indigo-200 rounded-2xl p-4 text-xs sm:text-sm text-indigo-900 flex flex-col sm:flex-row sm:items-center justify-between gap-2" data-v-9732c561><div data-v-9732c561><span class="font-bold" data-v-9732c561>Ambang Batas Pembinaan BK (Khusus Poin Pelanggaran):</span><span class="ml-1" data-v-9732c561>0–20 Aman • 21–40 SP 1 • 41–74 SP 2 (Panggilan Ortu) • ≥ 75 SP 3 (Skorsing). Poin Prestasi dicatat terpisah dan tidak memicu SP.</span></div></div><div class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden" data-v-9732c561><div class="overflow-x-auto" data-v-9732c561><table class="min-w-full divide-y divide-slate-200 text-sm" data-v-9732c561><thead class="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500" data-v-9732c561><tr data-v-9732c561><th class="px-4 py-3 text-left" data-v-9732c561>Siswa</th><th class="px-4 py-3 text-left" data-v-9732c561>Kelas &amp; NISN</th><th class="px-4 py-3 text-center" data-v-9732c561>Kasus Pelanggaran</th><th class="px-4 py-3 text-center" data-v-9732c561>Poin Pelanggaran</th><th class="px-4 py-3 text-center" data-v-9732c561>Poin Prestasi</th><th class="px-4 py-3 text-left" data-v-9732c561>Status Pembinaan</th>`);
				if (canManageCounseling.value) _push(`<th class="px-4 py-3 text-right" data-v-9732c561>Surat Panggilan</th>`);
				else _push(`<!---->`);
				_push(`</tr></thead><tbody class="divide-y divide-slate-100 bg-white" data-v-9732c561><!--[-->`);
				ssrRenderList(__props.radarStudents, (s) => {
					_push(`<tr class="hover:bg-slate-50/80 transition" data-v-9732c561><td class="px-4 py-3.5 font-semibold text-slate-900" data-v-9732c561>${ssrInterpolate(s.name)}</td><td class="px-4 py-3.5 text-slate-600" data-v-9732c561><div data-v-9732c561>${ssrInterpolate(s.classroom_name)}</div><div class="text-xs text-slate-400" data-v-9732c561>NISN: ${ssrInterpolate(s.nisn || "-")}</div></td><td class="px-4 py-3.5 text-center font-semibold text-slate-700" data-v-9732c561>${ssrInterpolate(s.total_violations)}</td><td class="px-4 py-3.5 text-center" data-v-9732c561><span class="inline-flex items-center px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold" data-v-9732c561>${ssrInterpolate(s.total_points)} Poin </span></td><td class="px-4 py-3.5 text-center" data-v-9732c561>`);
					if ((s.achievement_points ?? 0) > 0) _push(`<span class="inline-flex items-center px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold" data-v-9732c561> +${ssrInterpolate(s.achievement_points)} Poin (${ssrInterpolate(s.total_achievements)}) </span>`);
					else _push(`<span class="text-xs text-slate-400" data-v-9732c561>-</span>`);
					_push(`</td><td class="px-4 py-3.5" data-v-9732c561><span class="${ssrRenderClass([warningBadgeClass(s.warning_level), "inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border"])}" data-v-9732c561>${ssrInterpolate(s.warning_label)}</span></td>`);
					if (canManageCounseling.value) _push(`<td class="px-4 py-3.5 text-right whitespace-nowrap" data-v-9732c561><div class="inline-flex items-center gap-1.5" data-v-9732c561><button type="button" class="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition" data-v-9732c561> Pratinjau </button><a${ssrRenderAttr("href", _ctx.route("counseling.violations.letter-pdf", s.id))} target="_blank" rel="noopener" class="px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition" data-v-9732c561> Unduh PDF </a></div></td>`);
					else _push(`<!---->`);
					_push(`</tr>`);
				});
				_push(`<!--]-->`);
				if (!__props.radarStudents.length) _push(`<tr data-v-9732c561><td${ssrRenderAttr("colspan", canManageCounseling.value ? 7 : 6)} class="px-4 py-12 text-center text-slate-500" data-v-9732c561> Belum ada data akumulasi poin pelanggaran atau prestasi pada tahun ajaran aktif. </td></tr>`);
				else _push(`<!---->`);
				_push(`</tbody></table></div></div></section>`);
			} else _push(`<!---->`);
			if (activeTab.value === "categories") {
				_push(`<section class="space-y-4" data-v-9732c561><div class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden" data-v-9732c561><div class="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3" data-v-9732c561><div data-v-9732c561><h2 class="text-sm font-bold text-slate-900" data-v-9732c561>Katalog Aturan Tata Tertib &amp; Bobot Poin</h2><p class="text-xs text-slate-500" data-v-9732c561>Digunakan sebagai acuan standar saat mencatat pelanggaran maupun prestasi siswa.</p></div>`);
				if (canManageCounseling.value) _push(`<button type="button" class="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition" data-v-9732c561> + Tambah Aturan </button>`);
				else _push(`<!---->`);
				_push(`</div><div class="overflow-x-auto" data-v-9732c561><table class="min-w-full divide-y divide-slate-200 text-sm" data-v-9732c561><thead class="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500" data-v-9732c561><tr data-v-9732c561><th class="px-4 py-3 text-left" data-v-9732c561>Kode</th><th class="px-4 py-3 text-left" data-v-9732c561>Nama Aturan / Prestasi</th><th class="px-4 py-3 text-left" data-v-9732c561>Jenis &amp; Level</th><th class="px-4 py-3 text-center" data-v-9732c561>Poin</th><th class="px-4 py-3 text-left" data-v-9732c561>Rekomendasi Tindak Lanjut</th><th class="px-4 py-3 text-center" data-v-9732c561>Dipakai</th>`);
				if (canManageCounseling.value) _push(`<th class="px-4 py-3 text-right" data-v-9732c561>Aksi</th>`);
				else _push(`<!---->`);
				_push(`</tr></thead><tbody class="divide-y divide-slate-100 bg-white" data-v-9732c561><!--[-->`);
				ssrRenderList(__props.categories, (cat) => {
					_push(`<tr class="hover:bg-slate-50/80 transition" data-v-9732c561><td class="px-4 py-3 font-mono text-xs font-bold text-slate-700" data-v-9732c561>${ssrInterpolate(cat.code)}</td><td class="px-4 py-3 font-semibold text-slate-900" data-v-9732c561>${ssrInterpolate(cat.name)} `);
					if (!cat.is_active) _push(`<span class="ml-2 text-[10px] px-2 py-0.5 rounded bg-slate-100 text-slate-500" data-v-9732c561>Nonaktif</span>`);
					else _push(`<!---->`);
					_push(`</td><td class="px-4 py-3" data-v-9732c561><span class="${ssrRenderClass([severityBadgeClass(cat.severity), "text-xs font-semibold px-2.5 py-0.5 rounded-full border"])}" data-v-9732c561>${ssrInterpolate(cat.type === "prestasi" ? "Prestasi" : severityLabel(cat.severity))}</span></td><td class="${ssrRenderClass([cat.type === "prestasi" ? "text-emerald-600" : "text-rose-600", "px-4 py-3 text-center font-bold"])}" data-v-9732c561>${ssrInterpolate(cat.type === "prestasi" ? "+" : "")}${ssrInterpolate(cat.points)}</td><td class="px-4 py-3 text-xs text-slate-600 max-w-xs" data-v-9732c561>${ssrInterpolate(cat.action_recommendation)}</td><td class="px-4 py-3 text-center text-xs font-semibold text-slate-600" data-v-9732c561>${ssrInterpolate(cat.cases_count)}x</td>`);
					if (canManageCounseling.value) _push(`<td class="px-4 py-3 text-right whitespace-nowrap" data-v-9732c561><div class="inline-flex items-center gap-1.5" data-v-9732c561><button type="button" class="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition" data-v-9732c561> Edit </button><button type="button" class="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 transition" data-v-9732c561> Hapus </button></div></td>`);
					else _push(`<!---->`);
					_push(`</tr>`);
				});
				_push(`<!--]-->`);
				if (!__props.categories.length) _push(`<tr data-v-9732c561><td${ssrRenderAttr("colspan", canManageCounseling.value ? 7 : 6)} class="px-4 py-12 text-center text-slate-500" data-v-9732c561> Belum ada aturan tata tertib terdaftar. </td></tr>`);
				else _push(`<!---->`);
				_push(`</tbody></table></div></div></section>`);
			} else _push(`<!---->`);
			_push(`</main></div>`);
			if (showViolationModal.value) {
				_push(`<div class="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4" data-v-9732c561><div class="bg-white border border-slate-200 rounded-2xl shadow-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto" data-v-9732c561><div class="px-6 py-4 border-b border-slate-200 flex items-center justify-between" data-v-9732c561><h3 class="text-base font-bold text-slate-900" data-v-9732c561>${ssrInterpolate(isEditingViolation.value ? "Edit Catatan Kasus / Prestasi" : "Catat Pelanggaran atau Prestasi Siswa")}</h3><button type="button" class="text-slate-400 hover:text-slate-600 text-xl leading-none" data-v-9732c561>×</button></div><form class="p-6 space-y-4 text-sm" data-v-9732c561><div class="grid grid-cols-1 sm:grid-cols-2 gap-4" data-v-9732c561><div class="sm:col-span-2" data-v-9732c561><label class="block text-xs font-semibold text-slate-700 mb-1" data-v-9732c561>Siswa</label><select required class="w-full rounded-xl border-slate-300 text-sm" data-v-9732c561><option value="" data-v-9732c561${ssrIncludeBooleanAttr(Array.isArray(unref(violationForm).student_id) ? ssrLooseContain(unref(violationForm).student_id, "") : ssrLooseEqual(unref(violationForm).student_id, "")) ? " selected" : ""}>-- Pilih Siswa --</option><!--[-->`);
				ssrRenderList(__props.students, (st) => {
					_push(`<option${ssrRenderAttr("value", st.id)} data-v-9732c561${ssrIncludeBooleanAttr(Array.isArray(unref(violationForm).student_id) ? ssrLooseContain(unref(violationForm).student_id, st.id) : ssrLooseEqual(unref(violationForm).student_id, st.id)) ? " selected" : ""}>${ssrInterpolate(st.name)} (${ssrInterpolate(st.classroom_name)} - ${ssrInterpolate(st.nisn)}) </option>`);
				});
				_push(`<!--]--></select>`);
				if (unref(violationForm).errors.student_id) _push(`<p class="text-xs text-rose-600 mt-1" data-v-9732c561>${ssrInterpolate(unref(violationForm).errors.student_id)}</p>`);
				else _push(`<!---->`);
				_push(`</div><div class="sm:col-span-2" data-v-9732c561><label class="block text-xs font-semibold text-slate-700 mb-1" data-v-9732c561>Kategori Tata Tertib / Prestasi</label><select required class="w-full rounded-xl border-slate-300 text-sm" data-v-9732c561><option value="" data-v-9732c561${ssrIncludeBooleanAttr(Array.isArray(unref(violationForm).violation_category_id) ? ssrLooseContain(unref(violationForm).violation_category_id, "") : ssrLooseEqual(unref(violationForm).violation_category_id, "")) ? " selected" : ""}>-- Pilih Kategori --</option><!--[-->`);
				ssrRenderList(__props.categoriesList, (cat) => {
					_push(`<option${ssrRenderAttr("value", cat.id)} data-v-9732c561${ssrIncludeBooleanAttr(Array.isArray(unref(violationForm).violation_category_id) ? ssrLooseContain(unref(violationForm).violation_category_id, cat.id) : ssrLooseEqual(unref(violationForm).violation_category_id, cat.id)) ? " selected" : ""}> [${ssrInterpolate(cat.code)}] ${ssrInterpolate(cat.name)} (${ssrInterpolate(cat.type === "prestasi" ? "+" : "-")}${ssrInterpolate(cat.points)} poin) </option>`);
				});
				_push(`<!--]--></select>`);
				if (unref(violationForm).errors.violation_category_id) _push(`<p class="text-xs text-rose-600 mt-1" data-v-9732c561>${ssrInterpolate(unref(violationForm).errors.violation_category_id)}</p>`);
				else _push(`<!---->`);
				_push(`</div><div data-v-9732c561><label class="block text-xs font-semibold text-slate-700 mb-1" data-v-9732c561>Tanggal Kejadian</label><input${ssrRenderAttr("value", unref(violationForm).date)} type="date" required class="w-full rounded-xl border-slate-300 text-sm" data-v-9732c561></div><div data-v-9732c561><label class="block text-xs font-semibold text-slate-700 mb-1" data-v-9732c561>Waktu (Opsional)</label><input${ssrRenderAttr("value", unref(violationForm).time)} type="time" class="w-full rounded-xl border-slate-300 text-sm" data-v-9732c561></div><div data-v-9732c561><label class="block text-xs font-semibold text-slate-700 mb-1" data-v-9732c561>Bobot Poin</label><input${ssrRenderAttr("value", unref(violationForm).points)} type="number" min="0" class="w-full rounded-xl border-slate-300 text-sm" data-v-9732c561></div>`);
				if (isEditingViolation.value) _push(`<div data-v-9732c561><label class="block text-xs font-semibold text-slate-700 mb-1" data-v-9732c561>Status Penanganan</label><select class="w-full rounded-xl border-slate-300 text-sm" data-v-9732c561><option value="tercatat" data-v-9732c561${ssrIncludeBooleanAttr(Array.isArray(unref(violationForm).status) ? ssrLooseContain(unref(violationForm).status, "tercatat") : ssrLooseEqual(unref(violationForm).status, "tercatat")) ? " selected" : ""}>Tercatat</option><option value="dalam_pembinaan" data-v-9732c561${ssrIncludeBooleanAttr(Array.isArray(unref(violationForm).status) ? ssrLooseContain(unref(violationForm).status, "dalam_pembinaan") : ssrLooseEqual(unref(violationForm).status, "dalam_pembinaan")) ? " selected" : ""}>Dalam Pembinaan</option><option value="panggilan_orang_tua" data-v-9732c561${ssrIncludeBooleanAttr(Array.isArray(unref(violationForm).status) ? ssrLooseContain(unref(violationForm).status, "panggilan_orang_tua") : ssrLooseEqual(unref(violationForm).status, "panggilan_orang_tua")) ? " selected" : ""}>Panggilan Orang Tua</option><option value="selesai" data-v-9732c561${ssrIncludeBooleanAttr(Array.isArray(unref(violationForm).status) ? ssrLooseContain(unref(violationForm).status, "selesai") : ssrLooseEqual(unref(violationForm).status, "selesai")) ? " selected" : ""}>Selesai</option></select></div>`);
				else _push(`<!---->`);
				_push(`<div class="sm:col-span-2" data-v-9732c561><label class="block text-xs font-semibold text-slate-700 mb-1" data-v-9732c561>Kronologi / Catatan Kejadian</label><textarea rows="3" placeholder="Jelaskan kronologi kejadian atau detail prestasi..." class="w-full rounded-xl border-slate-300 text-sm" data-v-9732c561>${ssrInterpolate(unref(violationForm).notes)}</textarea></div><div class="sm:col-span-2" data-v-9732c561><label class="block text-xs font-semibold text-slate-700 mb-1" data-v-9732c561>Sanksi / Pembinaan / Penghargaan</label><input${ssrRenderAttr("value", unref(violationForm).sanction)} type="text" placeholder="Contoh: Teguran tertulis &amp; surat pernyataan" class="w-full rounded-xl border-slate-300 text-sm" data-v-9732c561></div>`);
				if (isEditingViolation.value) _push(`<div class="sm:col-span-2" data-v-9732c561><label class="block text-xs font-semibold text-slate-700 mb-1" data-v-9732c561>Catatan Tindak Lanjut BK</label><textarea rows="2" class="w-full rounded-xl border-slate-300 text-sm" data-v-9732c561>${ssrInterpolate(unref(violationForm).follow_up)}</textarea></div>`);
				else _push(`<!---->`);
				_push(`</div><div class="pt-3 border-t border-slate-200 flex justify-end gap-2" data-v-9732c561><button type="button" class="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium" data-v-9732c561> Batal </button><button type="submit"${ssrIncludeBooleanAttr(unref(violationForm).processing) ? " disabled" : ""} class="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold disabled:opacity-50" data-v-9732c561>${ssrInterpolate(unref(violationForm).processing ? "Menyimpan..." : isEditingViolation.value ? "Simpan Perubahan" : "Simpan Catatan")}</button></div></form></div></div>`);
			} else _push(`<!---->`);
			if (showCategoryModal.value) {
				_push(`<div class="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4" data-v-9732c561><div class="bg-white border border-slate-200 rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto" data-v-9732c561><div class="px-6 py-4 border-b border-slate-200 flex items-center justify-between" data-v-9732c561><h3 class="text-base font-bold text-slate-900" data-v-9732c561>${ssrInterpolate(isEditingCategory.value ? "Edit Aturan Tata Tertib" : "Tambah Aturan Tata Tertib Baru")}</h3><button type="button" class="text-slate-400 hover:text-slate-600 text-xl leading-none" data-v-9732c561>×</button></div><form class="p-6 space-y-4 text-sm" data-v-9732c561><div class="grid grid-cols-1 sm:grid-cols-2 gap-4" data-v-9732c561><div data-v-9732c561><label class="block text-xs font-semibold text-slate-700 mb-1" data-v-9732c561>Kode Aturan</label><input${ssrRenderAttr("value", unref(categoryForm).code)} type="text" required placeholder="Contoh: R-01" class="w-full rounded-xl border-slate-300 text-sm" data-v-9732c561>`);
				if (unref(categoryForm).errors.code) _push(`<p class="text-xs text-rose-600 mt-1" data-v-9732c561>${ssrInterpolate(unref(categoryForm).errors.code)}</p>`);
				else _push(`<!---->`);
				_push(`</div><div data-v-9732c561><label class="block text-xs font-semibold text-slate-700 mb-1" data-v-9732c561>Jenis</label><select class="w-full rounded-xl border-slate-300 text-sm" data-v-9732c561><option value="pelanggaran" data-v-9732c561${ssrIncludeBooleanAttr(Array.isArray(unref(categoryForm).type) ? ssrLooseContain(unref(categoryForm).type, "pelanggaran") : ssrLooseEqual(unref(categoryForm).type, "pelanggaran")) ? " selected" : ""}>Pelanggaran</option><option value="prestasi" data-v-9732c561${ssrIncludeBooleanAttr(Array.isArray(unref(categoryForm).type) ? ssrLooseContain(unref(categoryForm).type, "prestasi") : ssrLooseEqual(unref(categoryForm).type, "prestasi")) ? " selected" : ""}>Prestasi</option></select></div><div class="sm:col-span-2" data-v-9732c561><label class="block text-xs font-semibold text-slate-700 mb-1" data-v-9732c561>Nama Aturan / Kriteria</label><input${ssrRenderAttr("value", unref(categoryForm).name)} type="text" required class="w-full rounded-xl border-slate-300 text-sm" data-v-9732c561></div><div data-v-9732c561><label class="block text-xs font-semibold text-slate-700 mb-1" data-v-9732c561>Tingkat Keparahan</label><select class="w-full rounded-xl border-slate-300 text-sm" data-v-9732c561><option value="ringan" data-v-9732c561${ssrIncludeBooleanAttr(Array.isArray(unref(categoryForm).severity) ? ssrLooseContain(unref(categoryForm).severity, "ringan") : ssrLooseEqual(unref(categoryForm).severity, "ringan")) ? " selected" : ""}>Ringan</option><option value="sedang" data-v-9732c561${ssrIncludeBooleanAttr(Array.isArray(unref(categoryForm).severity) ? ssrLooseContain(unref(categoryForm).severity, "sedang") : ssrLooseEqual(unref(categoryForm).severity, "sedang")) ? " selected" : ""}>Sedang</option><option value="berat" data-v-9732c561${ssrIncludeBooleanAttr(Array.isArray(unref(categoryForm).severity) ? ssrLooseContain(unref(categoryForm).severity, "berat") : ssrLooseEqual(unref(categoryForm).severity, "berat")) ? " selected" : ""}>Berat</option><option value="sangat_berat" data-v-9732c561${ssrIncludeBooleanAttr(Array.isArray(unref(categoryForm).severity) ? ssrLooseContain(unref(categoryForm).severity, "sangat_berat") : ssrLooseEqual(unref(categoryForm).severity, "sangat_berat")) ? " selected" : ""}>Sangat Berat</option><option value="prestasi" data-v-9732c561${ssrIncludeBooleanAttr(Array.isArray(unref(categoryForm).severity) ? ssrLooseContain(unref(categoryForm).severity, "prestasi") : ssrLooseEqual(unref(categoryForm).severity, "prestasi")) ? " selected" : ""}>Prestasi</option></select></div><div data-v-9732c561><label class="block text-xs font-semibold text-slate-700 mb-1" data-v-9732c561>Bobot Poin</label><input${ssrRenderAttr("value", unref(categoryForm).points)} type="number" min="0" required class="w-full rounded-xl border-slate-300 text-sm" data-v-9732c561></div><div class="sm:col-span-2" data-v-9732c561><label class="block text-xs font-semibold text-slate-700 mb-1" data-v-9732c561>Rekomendasi Tindak Lanjut</label><textarea rows="2" class="w-full rounded-xl border-slate-300 text-sm" data-v-9732c561>${ssrInterpolate(unref(categoryForm).action_recommendation)}</textarea></div><div class="sm:col-span-2 flex items-center gap-2" data-v-9732c561><input id="cat-active"${ssrIncludeBooleanAttr(Array.isArray(unref(categoryForm).is_active) ? ssrLooseContain(unref(categoryForm).is_active, null) : unref(categoryForm).is_active) ? " checked" : ""} type="checkbox" class="rounded border-slate-300 text-indigo-600" data-v-9732c561><label for="cat-active" class="text-xs font-medium text-slate-700" data-v-9732c561>Aktifkan aturan ini di form pencatatan</label></div></div><div class="pt-3 border-t border-slate-200 flex justify-end gap-2" data-v-9732c561><button type="button" class="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium" data-v-9732c561> Batal </button><button type="submit"${ssrIncludeBooleanAttr(unref(categoryForm).processing) ? " disabled" : ""} class="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold disabled:opacity-50" data-v-9732c561>${ssrInterpolate(unref(categoryForm).processing ? "Menyimpan..." : "Simpan Aturan")}</button></div></form></div></div>`);
			} else _push(`<!---->`);
			if (showLetterModal.value && selectedStudentLetter.value) {
				_push(`<div class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 print:static print:bg-white print:p-0" data-v-9732c561><div class="bg-white text-slate-900 border border-slate-200 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[92vh] overflow-y-auto p-6 sm:p-8 print:shadow-none print:border-0 print:max-h-none" data-v-9732c561><div class="no-print flex items-center justify-between gap-3 border-b border-slate-200 pb-4 mb-6" data-v-9732c561><div data-v-9732c561><h3 class="text-base font-bold text-slate-900" data-v-9732c561>Pratinjau Surat Panggilan Orang Tua / SP</h3><p class="text-xs text-slate-500" data-v-9732c561>Gunakan Unduh PDF Resmi untuk dokumen A4 berstempel kop sekolah.</p></div><div class="flex items-center gap-2" data-v-9732c561><a${ssrRenderAttr("href", _ctx.route("counseling.violations.letter-pdf", selectedStudentLetter.value.id))} target="_blank" rel="noopener" class="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition" data-v-9732c561> Unduh PDF Resmi </a><button type="button" class="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition" data-v-9732c561> Cetak </button><button type="button" class="px-2.5 py-1.5 rounded-lg text-slate-400 hover:text-slate-700 text-lg leading-none" data-v-9732c561> × </button></div></div><div class="text-center border-b-4 border-double border-slate-900 pb-4 mb-5" data-v-9732c561><div class="text-[11px] font-bold uppercase tracking-widest text-slate-600" data-v-9732c561> Unit Bimbingan &amp; Konseling (BK) / Kesiswaan </div><h1 class="text-xl font-black uppercase text-slate-900 mt-0.5" data-v-9732c561>${ssrInterpolate(__props.schoolInfo.name)}</h1><p class="text-xs text-slate-600 mt-1" data-v-9732c561> NPSN: ${ssrInterpolate(__props.schoolInfo.npsn)} • ${ssrInterpolate(__props.schoolInfo.address)}</p>`);
				if (__props.schoolInfo.phone !== "-" || __props.schoolInfo.email !== "-") _push(`<p class="text-xs text-slate-500" data-v-9732c561> Telp: ${ssrInterpolate(__props.schoolInfo.phone)} • Email: ${ssrInterpolate(__props.schoolInfo.email)}</p>`);
				else _push(`<!---->`);
				_push(`</div><div class="flex justify-between text-xs mb-4" data-v-9732c561><div data-v-9732c561><div data-v-9732c561>Perihal: <strong data-v-9732c561>Panggilan Orang Tua / Wali &amp; Pembinaan Kedisiplinan</strong></div></div><div data-v-9732c561>${ssrInterpolate(todayFormatted.value)}</div></div><div class="text-sm space-y-3 leading-relaxed" data-v-9732c561><p data-v-9732c561> Kepada Yth.<br data-v-9732c561><strong data-v-9732c561>Bapak/Ibu Orang Tua / Wali Murid dari ${ssrInterpolate(selectedStudentLetter.value.name)}</strong><br data-v-9732c561> Di Tempat </p><p data-v-9732c561> Dengan hormat, berdasarkan catatan pemantauan kedisiplinan siswa pada Tahun Ajaran <strong data-v-9732c561>${ssrInterpolate(__props.activeYear?.name || "-")}</strong>, kami informasikan akumulasi poin tata tertib putra/putri Bapak/Ibu: </p><div class="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs space-y-1.5" data-v-9732c561><div data-v-9732c561><strong data-v-9732c561>Nama Siswa:</strong> ${ssrInterpolate(selectedStudentLetter.value.name)}</div><div data-v-9732c561><strong data-v-9732c561>NISN / Kelas:</strong> ${ssrInterpolate(selectedStudentLetter.value.nisn || "-")} • ${ssrInterpolate(selectedStudentLetter.value.classroom_name)}</div><div data-v-9732c561><strong data-v-9732c561>Total Akumulasi Poin Pelanggaran:</strong> ${ssrInterpolate(selectedStudentLetter.value.total_points)} Poin (${ssrInterpolate(selectedStudentLetter.value.total_violations)} Kasus)</div><div data-v-9732c561><strong data-v-9732c561>Status Pembinaan:</strong> ${ssrInterpolate(selectedStudentLetter.value.warning_label)}</div></div><p data-v-9732c561> Mohon kehadiran Bapak/Ibu untuk berkonsultasi bersama Guru BK dan Wali Kelas di Ruang BK <strong data-v-9732c561>${ssrInterpolate(__props.schoolInfo.name)}</strong> pada hari kerja (08.00 – 14.00 WIB). </p><div class="grid grid-cols-2 gap-6 pt-8 text-xs" data-v-9732c561><div data-v-9732c561><div data-v-9732c561>Mengetahui,</div><div data-v-9732c561>Kepala ${ssrInterpolate(__props.schoolInfo.name)}</div><div class="h-14" data-v-9732c561></div><div class="font-bold underline" data-v-9732c561>${ssrInterpolate(__props.schoolInfo.principal_name)}</div></div><div class="text-right" data-v-9732c561><div data-v-9732c561>Hormat kami,</div><div data-v-9732c561>Koordinator Guru BK</div><div class="h-14" data-v-9732c561></div><div class="font-bold underline" data-v-9732c561>________________________</div></div></div></div></div></div>`);
			} else _push(`<!---->`);
			_push(`</div><!--]-->`);
		};
	}
};
var _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Counseling/Violations/Index.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var Index_default = /*#__PURE__*/ _plugin_vue_export_helper_default(_sfc_main, [["__scopeId", "data-v-9732c561"]]);
export { Index_default as default };
