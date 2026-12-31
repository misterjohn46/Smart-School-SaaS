import { computed, createTextVNode, ref, unref, useSSRContext, watch, withCtx } from "vue";
import { ssrIncludeBooleanAttr, ssrInterpolate, ssrLooseContain, ssrLooseEqual, ssrRenderAttr, ssrRenderClass, ssrRenderComponent, ssrRenderList, ssrRenderStyle } from "vue/server-renderer";
import { Head, Link, router, useForm, usePage } from "@inertiajs/vue3";
import { t as _sfc_main$1 } from "./Sidebar-sUaArL0x.js";
// resources/js/Pages/Academic/Classrooms/Index.vue
var _sfc_main = {
	__name: "Index",
	__ssrInlineRender: true,
	props: {
		classrooms: Object,
		academicYears: Array,
		gradeLevels: Array,
		departments: Array,
		teachers: Array,
		activeYear: Object,
		filters: Object,
		stats: Object
	},
	setup(__props) {
		const props = __props;
		usePage();
		const search = ref(props.filters.search || "");
		const gradeLevelId = ref(props.filters.grade_level_id || "");
		const departmentId = ref(props.filters.department_id || "");
		const academicYearId = ref(props.filters.academic_year_id || "");
		const groupedGradeLevels = computed(() => {
			const sds = props.gradeLevels.filter((g) => g.level_numeric >= 1 && g.level_numeric <= 6);
			const smps = props.gradeLevels.filter((g) => g.level_numeric >= 7 && g.level_numeric <= 9);
			const smas = props.gradeLevels.filter((g) => g.level_numeric >= 10 && g.level_numeric <= 12);
			const others = props.gradeLevels.filter((g) => g.level_numeric < 1 || g.level_numeric > 12);
			return [
				{
					label: "Sekolah Menengah Pertama (SMP / MTs)",
					items: smps
				},
				{
					label: "Sekolah Menengah Atas / Kejuruan (SMA / SMK / MA)",
					items: smas
				},
				{
					label: "Sekolah Dasar (SD / MI)",
					items: sds
				},
				...others.length ? [{
					label: "Tingkat Khusus Lainnya",
					items: others
				}] : []
			].filter((group) => group.items.length > 0);
		});
		const isModalOpen = ref(false);
		const isEditing = ref(false);
		ref(null);
		const isGradeLevelModalOpen = ref(false);
		const gradeLevelForm = useForm({
			name: "",
			level_numeric: ""
		});
		const form = useForm({
			name: "",
			academic_year_id: props.activeYear?.id || (props.academicYears[0]?.id ?? ""),
			grade_level_id: "",
			department_id: "",
			homeroom_teacher_id: "",
			capacity: 36
		});
		let searchTimeout = null;
		const applyFilters = () => {
			clearTimeout(searchTimeout);
			searchTimeout = setTimeout(() => {
				router.get(route("academic.classrooms.index"), {
					search: search.value || void 0,
					grade_level_id: gradeLevelId.value || void 0,
					department_id: departmentId.value || void 0,
					academic_year_id: academicYearId.value || void 0
				}, {
					preserveState: true,
					preserveScroll: true,
					replace: true
				});
			}, 300);
		};
		watch([
			search,
			gradeLevelId,
			departmentId,
			academicYearId
		], () => {
			applyFilters();
		});
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push(ssrRenderComponent(unref(Head), { title: "Master Data Rombongan Belajar (Kelas) - Portal Sekolah" }, null, _parent));
			_push(`<div class="min-h-screen bg-slate-50 font-sans text-slate-800 flex">`);
			_push(ssrRenderComponent(_sfc_main$1, { sectionTitle: "Master Data Akademik" }, null, _parent));
			_push(`<div class="flex-1 lg:pl-64 flex flex-col min-w-0"><header class="h-auto min-h-16 py-3 border-b border-slate-200 bg-white sticky top-0 z-30 px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 shadow-sm"><div class="flex items-center gap-3"><div class="p-2 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100"><svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg></div><div><h1 class="font-bold text-base sm:text-lg text-slate-900 leading-tight">Master Rombel &amp; Ruang Kelas</h1><p class="text-xs text-slate-500">Manajemen rombongan belajar, penetapan wali kelas, dan kuota kapasitas</p></div></div><div class="flex items-center gap-3">`);
			if (__props.activeYear) _push(`<span class="hidden sm:inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200"> TA Aktif: ${ssrInterpolate(__props.activeYear.name)} (${ssrInterpolate(__props.activeYear.semester)}) </span>`);
			else _push(`<!---->`);
			_push(ssrRenderComponent(unref(Link), {
				href: _ctx.route("dashboard"),
				class: "text-xs font-semibold px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 transition-colors border border-slate-300"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(` Dashboard `);
					else return [createTextVNode(" Dashboard ")];
				}),
				_: 1
			}, _parent));
			_push(`</div></header><main class="flex-1 p-4 sm:p-6 space-y-6 max-w-7xl w-full mx-auto">`);
			if (_ctx.$page.props.flash?.status) _push(`<div class="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center justify-between text-sm animate-fade-in"><div class="flex items-center gap-2"><svg class="w-5 h-5 text-emerald-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg><span>${ssrInterpolate(_ctx.$page.props.flash.status)}</span></div></div>`);
			else _push(`<!---->`);
			if (_ctx.$page.props.errors?.error) _push(`<div class="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 flex items-center justify-between text-sm animate-fade-in"><div class="flex items-center gap-2"><svg class="w-5 h-5 text-rose-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg><span>${ssrInterpolate(_ctx.$page.props.errors.error)}</span></div></div>`);
			else _push(`<!---->`);
			_push(`<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><div class="flex items-center justify-between"><span class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Rombel</span><span class="p-2 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100"><svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg></span></div><div class="mt-3 flex items-baseline gap-2"><span class="text-3xl font-black text-slate-900">${ssrInterpolate(__props.stats.total_classrooms)}</span><span class="text-xs text-slate-500">Kelas Aktif</span></div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><div class="flex items-center justify-between"><span class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Siswa Terdaftar</span><span class="p-2 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100"><svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path></svg></span></div><div class="mt-3 flex items-baseline gap-2"><span class="text-3xl font-black text-emerald-600">${ssrInterpolate(__props.stats.total_students)}</span><span class="text-xs text-slate-500">Siswa di Rombel</span></div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><div class="flex items-center justify-between"><span class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Wali Kelas Terisi</span><span class="p-2 rounded-xl bg-amber-50 text-amber-600 border border-amber-100"><svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg></span></div><div class="mt-3 flex items-baseline gap-2"><span class="text-3xl font-black text-amber-600">${ssrInterpolate(__props.stats.assigned_homeroom)}</span><span class="text-xs text-slate-500">/ ${ssrInterpolate(__props.stats.total_classrooms)} Rombel</span></div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><div class="flex items-center justify-between"><span class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Program Keahlian</span><span class="p-2 rounded-xl bg-purple-50 text-purple-600 border border-purple-100"><svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path></svg></span></div><div class="mt-3 flex items-baseline gap-2"><span class="text-3xl font-black text-purple-600">${ssrInterpolate(__props.stats.total_departments)}</span><span class="text-xs text-slate-500">Jurusan Terdaftar</span></div></div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col md:flex-row gap-4 items-center justify-between shadow-sm"><div class="flex flex-wrap items-center gap-3 w-full md:w-auto"><div class="relative w-full sm:w-64"><input${ssrRenderAttr("value", search.value)} type="text" placeholder="Cari nama kelas, jurusan, wali..." class="w-full bg-white border border-slate-300 rounded-xl px-4 py-2 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all pl-9"><svg class="w-4 h-4 text-slate-400 absolute left-3 top-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg></div><select class="bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"><option value=""${ssrIncludeBooleanAttr(Array.isArray(gradeLevelId.value) ? ssrLooseContain(gradeLevelId.value, "") : ssrLooseEqual(gradeLevelId.value, "")) ? " selected" : ""}>Semua Tingkat</option><!--[-->`);
			ssrRenderList(groupedGradeLevels.value, (group) => {
				_push(`<optgroup${ssrRenderAttr("label", group.label)}><!--[-->`);
				ssrRenderList(group.items, (level) => {
					_push(`<option${ssrRenderAttr("value", level.id)}${ssrIncludeBooleanAttr(Array.isArray(gradeLevelId.value) ? ssrLooseContain(gradeLevelId.value, level.id) : ssrLooseEqual(gradeLevelId.value, level.id)) ? " selected" : ""}>${ssrInterpolate(level.name)} (Kelas ${ssrInterpolate(level.level_numeric)}) </option>`);
				});
				_push(`<!--]--></optgroup>`);
			});
			_push(`<!--]--></select><select class="bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"><option value=""${ssrIncludeBooleanAttr(Array.isArray(departmentId.value) ? ssrLooseContain(departmentId.value, "") : ssrLooseEqual(departmentId.value, "")) ? " selected" : ""}>Semua Jurusan</option><!--[-->`);
			ssrRenderList(__props.departments, (dept) => {
				_push(`<option${ssrRenderAttr("value", dept.id)}${ssrIncludeBooleanAttr(Array.isArray(departmentId.value) ? ssrLooseContain(departmentId.value, dept.id) : ssrLooseEqual(departmentId.value, dept.id)) ? " selected" : ""}>${ssrInterpolate(dept.name)} (${ssrInterpolate(dept.code)}) </option>`);
			});
			_push(`<!--]--></select><select class="bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"><option value=""${ssrIncludeBooleanAttr(Array.isArray(academicYearId.value) ? ssrLooseContain(academicYearId.value, "") : ssrLooseEqual(academicYearId.value, "")) ? " selected" : ""}>Semua Tahun Ajaran</option><!--[-->`);
			ssrRenderList(__props.academicYears, (yr) => {
				_push(`<option${ssrRenderAttr("value", yr.id)}${ssrIncludeBooleanAttr(Array.isArray(academicYearId.value) ? ssrLooseContain(academicYearId.value, yr.id) : ssrLooseEqual(academicYearId.value, yr.id)) ? " selected" : ""}>${ssrInterpolate(yr.name)} ${ssrInterpolate(yr.is_active ? "(Aktif)" : "")}</option>`);
			});
			_push(`<!--]--></select></div><div class="flex flex-wrap items-center gap-2 w-full md:w-auto shrink-0"><button class="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl font-semibold text-xs sm:text-sm bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 transition shadow-sm" title="Konfigurasi jenjang sekolah (SMP, SMA, SD)"><svg class="w-4 h-4 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path></svg><span>Kelola Jenjang Tingkat</span></button><button class="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl font-semibold text-xs sm:text-sm bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition-all"><svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg><span>Tambah Kelas Baru</span></button></div></div><div class="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm"><div class="overflow-x-auto"><table class="w-full text-left text-sm text-slate-700"><thead class="bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200"><tr><th class="px-6 py-4">Nama Rombel</th><th class="px-6 py-4">Tingkat &amp; Jurusan</th><th class="px-6 py-4">Wali Kelas (Guru)</th><th class="px-6 py-4">Kapasitas &amp; Siswa</th><th class="px-6 py-4">Tahun Ajaran</th><th class="px-6 py-4 text-right">Aksi</th></tr></thead><tbody class="divide-y divide-slate-100 bg-white"><!--[-->`);
			ssrRenderList(__props.classrooms.data, (item) => {
				_push(`<tr class="hover:bg-slate-50/80 transition-colors"><td class="px-6 py-4 font-medium text-slate-900 whitespace-nowrap"><div class="flex items-center gap-3"><div class="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-700 font-bold">${ssrInterpolate(item.name.substring(0, 2))}</div><div><div class="font-bold text-slate-900 text-base">${ssrInterpolate(item.name)}</div><div class="text-xs text-slate-500">ID Kelas: #${ssrInterpolate(item.id)}</div></div></div></td><td class="px-6 py-4 whitespace-nowrap"><div class="flex items-center gap-2"><span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-sky-50 text-sky-700 border border-sky-200">${ssrInterpolate(item.grade_level_name)}</span><span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-200">${ssrInterpolate(item.department_code)}</span></div><div class="text-xs text-slate-500 mt-1">${ssrInterpolate(item.department_name)}</div></td><td class="px-6 py-4 whitespace-nowrap">`);
				if (item.homeroom_teacher_id) _push(`<div class="flex items-center gap-2"><div class="w-7 h-7 rounded-full bg-indigo-50 border border-indigo-200 flex items-center justify-center text-xs font-bold text-indigo-700">${ssrInterpolate(item.homeroom_teacher_name.charAt(0))}</div><div><div class="font-semibold text-slate-900">${ssrInterpolate(item.homeroom_teacher_name)}</div><div class="text-xs text-slate-500">NIP: ${ssrInterpolate(item.homeroom_teacher_nip)}</div></div></div>`);
				else _push(`<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200"> Belum Ditentukan </span>`);
				_push(`</td><td class="px-6 py-4 whitespace-nowrap"><div class="space-y-1.5 w-36"><div class="flex justify-between text-xs"><span class="font-semibold text-slate-900">${ssrInterpolate(item.students_count)} / ${ssrInterpolate(item.capacity)}</span><span class="${ssrRenderClass([item.students_count >= item.capacity ? "text-rose-600" : item.students_count / item.capacity > .8 ? "text-amber-600" : "text-emerald-600", "font-semibold"])}">${ssrInterpolate(Math.round(item.students_count / item.capacity * 100))}% </span></div><div class="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden"><div class="${ssrRenderClass([item.students_count >= item.capacity ? "bg-rose-500" : item.students_count / item.capacity > .8 ? "bg-amber-500" : "bg-emerald-500", "h-full rounded-full transition-all duration-300"])}" style="${ssrRenderStyle({ width: Math.min(100, Math.round(item.students_count / item.capacity * 100)) + "%" })}"></div></div></div></td><td class="px-6 py-4 whitespace-nowrap text-slate-600"><span class="font-medium">${ssrInterpolate(item.academic_year_name)}</span></td><td class="px-6 py-4 whitespace-nowrap text-right text-sm"><div class="inline-flex items-center gap-2"><button class="px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 transition-colors border border-slate-300 text-xs font-medium" title="Edit Data Rombel"> Edit </button><button class="px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 transition-colors text-xs font-medium" title="Hapus Rombel"> Hapus </button></div></td></tr>`);
			});
			_push(`<!--]-->`);
			if (__props.classrooms.data.length === 0) _push(`<tr><td colspan="6" class="px-6 py-12 text-center text-slate-500"><svg class="w-12 h-12 mx-auto mb-3 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg><p class="font-medium text-slate-700">Tidak ada rombongan belajar yang ditemukan</p><p class="text-xs mt-1 text-slate-500">Coba sesuaikan kata kunci pencarian atau filter tingkat/jurusan</p></td></tr>`);
			else _push(`<!---->`);
			_push(`</tbody></table></div>`);
			if (__props.classrooms.links && __props.classrooms.links.length > 3) {
				_push(`<div class="px-6 py-4 border-t border-slate-200 bg-slate-50/50 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500"><div> Menampilkan <span class="font-semibold text-slate-900">${ssrInterpolate(__props.classrooms.from || 0)}</span> - <span class="font-semibold text-slate-900">${ssrInterpolate(__props.classrooms.to || 0)}</span> dari <span class="font-semibold text-slate-900">${ssrInterpolate(__props.classrooms.total)}</span> rombel </div><div class="flex items-center gap-1"><!--[-->`);
				ssrRenderList(__props.classrooms.links, (link, i) => {
					_push(`<!--[-->`);
					if (link.url) _push(ssrRenderComponent(unref(Link), {
						href: link.url,
						class: [link.active ? "bg-indigo-600 border-indigo-600 text-white font-bold" : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50", "px-3 py-1.5 rounded-lg border transition-colors"],
						"preserve-scroll": ""
					}, null, _parent));
					else _push(`<span class="${ssrRenderClass(["px-3 py-1.5 rounded-lg text-slate-400 bg-slate-50 border border-slate-200 cursor-not-allowed opacity-60"])}">${link.label ?? ""}</span>`);
					_push(`<!--]-->`);
				});
				_push(`<!--]--></div></div>`);
			} else _push(`<!---->`);
			_push(`</div></main></div></div>`);
			if (isModalOpen.value) {
				_push(`<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"><div class="bg-white border border-slate-200 rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl text-slate-800 animate-scale-up"><div class="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/50"><div class="flex items-center gap-2.5"><div class="p-2 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100"><svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg></div><div><h3 class="font-bold text-slate-900 text-base">${ssrInterpolate(isEditing.value ? "Edit Rombongan Belajar" : "Tambah Rombel (Kelas) Baru")}</h3><p class="text-xs text-slate-500">Pastikan relasi tingkat, jurusan, dan wali kelas sudah sesuai</p></div></div><button class="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"><svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg></button></div><form class="p-6 space-y-4"><div class="grid grid-cols-1 md:grid-cols-2 gap-4"><div class="col-span-2"><label class="block text-xs font-semibold text-slate-700 mb-1.5"> Nama Kelas / Rombel <span class="text-rose-600">*</span></label><input${ssrRenderAttr("value", unref(form).name)} type="text" placeholder="Contoh: X - RPL 1, XII - TKJ 2" class="w-full bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500" required>`);
				if (unref(form).errors.name) _push(`<div class="text-xs text-rose-600 mt-1">${ssrInterpolate(unref(form).errors.name)}</div>`);
				else _push(`<!---->`);
				_push(`</div><div><label class="block text-xs font-semibold text-slate-700 mb-1.5"> Tahun Ajaran <span class="text-rose-600">*</span></label><select class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500" required><!--[-->`);
				ssrRenderList(__props.academicYears, (yr) => {
					_push(`<option${ssrRenderAttr("value", yr.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(form).academic_year_id) ? ssrLooseContain(unref(form).academic_year_id, yr.id) : ssrLooseEqual(unref(form).academic_year_id, yr.id)) ? " selected" : ""}>${ssrInterpolate(yr.name)} ${ssrInterpolate(yr.is_active ? "(Aktif)" : "")}</option>`);
				});
				_push(`<!--]--></select>`);
				if (unref(form).errors.academic_year_id) _push(`<div class="text-xs text-rose-600 mt-1">${ssrInterpolate(unref(form).errors.academic_year_id)}</div>`);
				else _push(`<!---->`);
				_push(`</div><div><label class="block text-xs font-semibold text-slate-700 mb-1.5"> Tingkat Kelas <span class="text-rose-600">*</span></label><select class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500" required><option value="" disabled${ssrIncludeBooleanAttr(Array.isArray(unref(form).grade_level_id) ? ssrLooseContain(unref(form).grade_level_id, "") : ssrLooseEqual(unref(form).grade_level_id, "")) ? " selected" : ""}>-- Pilih Tingkat Kelas --</option><!--[-->`);
				ssrRenderList(groupedGradeLevels.value, (group) => {
					_push(`<optgroup${ssrRenderAttr("label", group.label)}><!--[-->`);
					ssrRenderList(group.items, (level) => {
						_push(`<option${ssrRenderAttr("value", level.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(form).grade_level_id) ? ssrLooseContain(unref(form).grade_level_id, level.id) : ssrLooseEqual(unref(form).grade_level_id, level.id)) ? " selected" : ""}>${ssrInterpolate(level.name)} (Kelas ${ssrInterpolate(level.level_numeric)}) </option>`);
					});
					_push(`<!--]--></optgroup>`);
				});
				_push(`<!--]--></select>`);
				if (unref(form).errors.grade_level_id) _push(`<div class="text-xs text-rose-600 mt-1">${ssrInterpolate(unref(form).errors.grade_level_id)}</div>`);
				else _push(`<!---->`);
				_push(`</div><div><label class="block text-xs font-semibold text-slate-700 mb-1.5"> Program Keahlian / Jurusan </label><select class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"><option value=""${ssrIncludeBooleanAttr(Array.isArray(unref(form).department_id) ? ssrLooseContain(unref(form).department_id, "") : ssrLooseEqual(unref(form).department_id, "")) ? " selected" : ""}>Umum / Tanpa Jurusan</option><!--[-->`);
				ssrRenderList(__props.departments, (dept) => {
					_push(`<option${ssrRenderAttr("value", dept.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(form).department_id) ? ssrLooseContain(unref(form).department_id, dept.id) : ssrLooseEqual(unref(form).department_id, dept.id)) ? " selected" : ""}>${ssrInterpolate(dept.name)} (${ssrInterpolate(dept.code)}) </option>`);
				});
				_push(`<!--]--></select>`);
				if (unref(form).errors.department_id) _push(`<div class="text-xs text-rose-600 mt-1">${ssrInterpolate(unref(form).errors.department_id)}</div>`);
				else _push(`<!---->`);
				_push(`</div><div><label class="block text-xs font-semibold text-slate-700 mb-1.5"> Kapasitas Siswa <span class="text-rose-600">*</span></label><input${ssrRenderAttr("value", unref(form).capacity)} type="number" min="1" max="100" class="w-full bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500" required>`);
				if (unref(form).errors.capacity) _push(`<div class="text-xs text-rose-600 mt-1">${ssrInterpolate(unref(form).errors.capacity)}</div>`);
				else _push(`<!---->`);
				_push(`</div><div class="col-span-2"><label class="block text-xs font-semibold text-slate-700 mb-1.5"> Wali Kelas (Tenaga Pendidik) </label><select class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"><option value=""${ssrIncludeBooleanAttr(Array.isArray(unref(form).homeroom_teacher_id) ? ssrLooseContain(unref(form).homeroom_teacher_id, "") : ssrLooseEqual(unref(form).homeroom_teacher_id, "")) ? " selected" : ""}>Belum Ditentukan (Kosongkan)</option><!--[-->`);
				ssrRenderList(__props.teachers, (teacher) => {
					_push(`<option${ssrRenderAttr("value", teacher.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(form).homeroom_teacher_id) ? ssrLooseContain(unref(form).homeroom_teacher_id, teacher.id) : ssrLooseEqual(unref(form).homeroom_teacher_id, teacher.id)) ? " selected" : ""}>${ssrInterpolate(teacher.name)} (NIP: ${ssrInterpolate(teacher.nip)}) </option>`);
				});
				_push(`<!--]--></select>`);
				if (unref(form).errors.homeroom_teacher_id) _push(`<div class="text-xs text-rose-600 mt-1">${ssrInterpolate(unref(form).errors.homeroom_teacher_id)}</div>`);
				else _push(`<!---->`);
				_push(`</div></div><div class="pt-4 border-t border-slate-200 flex items-center justify-end gap-3"><button type="button" class="px-4 py-2 rounded-xl text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 transition-colors"> Batal </button><button type="submit"${ssrIncludeBooleanAttr(unref(form).processing) ? " disabled" : ""} class="px-5 py-2 rounded-xl text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition-all disabled:opacity-50">${ssrInterpolate(unref(form).processing ? "Menyimpan..." : isEditing.value ? "Perbarui Kelas" : "Simpan Kelas")}</button></div></form></div></div>`);
			} else _push(`<!---->`);
			if (isGradeLevelModalOpen.value) {
				_push(`<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in"><div class="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full p-6 shadow-2xl text-slate-800 relative max-h-[90vh] overflow-y-auto"><div class="flex items-center justify-between pb-4 border-b border-slate-200"><div class="flex items-center gap-3"><div class="p-2.5 rounded-2xl bg-indigo-50 text-indigo-600 border border-indigo-100"><svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path></svg></div><div><h3 class="text-base font-bold text-slate-900">Kelola Jenjang &amp; Tingkat Kelas</h3><p class="text-xs text-slate-500">Atur tingkat untuk SMP (7, 8, 9), SMA/SMK (10, 11, 12), atau SD (1 s/d 6)</p></div></div><button class="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"><svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg></button></div><div class="mt-4 p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2"><span class="text-xs font-bold text-slate-700 block">⚡ Terapkan Preset Jenjang Cepat:</span><div class="grid grid-cols-2 sm:grid-cols-4 gap-2"><button type="button" class="px-3 py-2 rounded-xl bg-white hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 border border-slate-300 hover:border-indigo-200 text-xs font-semibold transition text-center"> 🏫 Preset SMP (7, 8, 9) </button><button type="button" class="px-3 py-2 rounded-xl bg-white hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 border border-slate-300 hover:border-indigo-200 text-xs font-semibold transition text-center"> 🎓 Preset SMA/SMK (10, 11, 12) </button><button type="button" class="px-3 py-2 rounded-xl bg-white hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 border border-slate-300 hover:border-indigo-200 text-xs font-semibold transition text-center"> 🎒 Preset SD (1 s/d 6) </button><button type="button" class="px-3 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-bold transition text-center"> 🌐 Terapkan Semua (1-12) </button></div></div><form class="mt-4 p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3"><span class="text-xs font-bold text-slate-700 block">+ Tambah Tingkat Kustom Baru:</span><div class="grid grid-cols-1 sm:grid-cols-5 gap-3"><div class="sm:col-span-3"><label class="block text-[11px] font-semibold text-slate-700 mb-1">Nama Tingkat (Label)</label><input${ssrRenderAttr("value", unref(gradeLevelForm).name)} type="text" placeholder="Contoh: Tingkat VII atau Kelas 7" required class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"></div><div class="sm:col-span-1"><label class="block text-[11px] font-semibold text-slate-700 mb-1">Angka Level</label><input${ssrRenderAttr("value", unref(gradeLevelForm).level_numeric)} type="number" min="1" max="20" placeholder="7" required class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"></div><div class="sm:col-span-1 flex items-end"><button type="submit"${ssrIncludeBooleanAttr(unref(gradeLevelForm).processing) ? " disabled" : ""} class="w-full py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs transition disabled:opacity-50">${ssrInterpolate(unref(gradeLevelForm).processing ? "..." : "+ Tambah")}</button></div></div></form><div class="mt-4 space-y-2"><span class="text-xs font-bold text-slate-700 block">Daftar Tingkat Terdaftar di Sistem:</span><div class="grid grid-cols-1 sm:grid-cols-2 gap-2"><!--[-->`);
				ssrRenderList(__props.gradeLevels, (level) => {
					_push(`<div class="p-3 rounded-xl bg-white border border-slate-200 shadow-sm flex items-center justify-between gap-2"><div class="flex items-center gap-2.5"><span class="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200 font-mono font-bold text-xs flex items-center justify-center">${ssrInterpolate(level.level_numeric)}</span><div><span class="text-xs font-bold text-slate-900 block">${ssrInterpolate(level.name)}</span><span class="text-[10px] text-slate-500">${ssrInterpolate(level.level_numeric >= 7 && level.level_numeric <= 9 ? "SMP / MTs" : level.level_numeric >= 10 ? "SMA / SMK" : "SD / MI")}</span></div></div><button class="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition text-xs" title="Hapus tingkat ini"><svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg></button></div>`);
				});
				_push(`<!--]--></div></div><div class="mt-6 pt-4 border-t border-slate-200 flex justify-end"><button type="button" class="px-5 py-2 rounded-xl text-xs font-bold bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 transition"> Tutup </button></div></div></div>`);
			} else _push(`<!---->`);
			_push(`<!--]-->`);
		};
	}
};
var _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Academic/Classrooms/Index.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
