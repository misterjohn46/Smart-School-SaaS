import { computed, createTextVNode, ref, unref, useSSRContext, withCtx } from "vue";
import { ssrIncludeBooleanAttr, ssrInterpolate, ssrLooseContain, ssrLooseEqual, ssrRenderAttr, ssrRenderClass, ssrRenderComponent, ssrRenderList, ssrRenderStyle } from "vue/server-renderer";
import { Head, Link, usePage } from "@inertiajs/vue3";
import { t as _sfc_main$1 } from "./Sidebar-sUaArL0x.js";
// resources/js/Pages/Academic/BukuInduk/Index.vue
var _sfc_main = {
	__name: "Index",
	__ssrInlineRender: true,
	props: {
		students: Object,
		classrooms: {
			type: Array,
			default: () => []
		},
		filters: {
			type: Object,
			default: () => ({
				search: "",
				classroom_id: "",
				academic_status: "all"
			})
		},
		stats: {
			type: Object,
			default: () => ({
				total: 0,
				active: 0,
				graduated: 0,
				mutated: 0,
				with_nis: 0
			})
		}
	},
	setup(__props) {
		const props = __props;
		const page = usePage();
		const flashStatus = computed(() => page.props.flash?.status || "");
		const search = ref(props.filters.search || "");
		const classroomId = ref(props.filters.classroom_id || "");
		const academicStatus = ref(props.filters.academic_status || "all");
		const statusBadge = (status) => {
			if (status === "graduated") return {
				label: "Lulus / Alumni",
				cls: "bg-emerald-50 text-emerald-700 border-emerald-200"
			};
			if (status === "mutated" || status === "inactive") return {
				label: "Pindah / Keluar",
				cls: "bg-amber-50 text-amber-700 border-amber-200"
			};
			return {
				label: "Siswa Aktif",
				cls: "bg-blue-50 text-blue-700 border-blue-200"
			};
		};
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push(ssrRenderComponent(unref(Head), { title: "Buku Induk Siswa Digital - SIAKAD" }, null, _parent));
			_push(`<div class="min-h-screen bg-slate-50 font-sans text-slate-800 flex">`);
			_push(ssrRenderComponent(_sfc_main$1, { sectionTitle: "Master Data Akademik" }, null, _parent));
			_push(`<div class="flex-1 lg:pl-64 flex flex-col min-w-0"><header class="h-auto min-h-16 py-3 border-b border-slate-200 bg-white sticky top-0 z-30 px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 shadow-sm"><div class="flex items-center gap-3"><div class="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-sm shrink-0"><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg></div><div><h1 class="text-lg font-bold text-slate-900 leading-tight">Buku Induk Siswa Digital</h1><p class="text-xs text-slate-500">Arsip permanen biodata, data orang tua/wali, riwayat nilai lintas semester, dan mutasi siswa</p></div></div><div class="flex flex-wrap items-center gap-2"><a${ssrRenderAttr("href", _ctx.route("academic.buku-induk.export", {
				classroom_id: classroomId.value || void 0,
				academic_status: academicStatus.value
			}))} class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition"> Export Buku Induk CSV </a></div></header><main class="flex-1 p-4 sm:p-6 space-y-6 max-w-7xl w-full mx-auto">`);
			if (flashStatus.value) _push(`<div class="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">${ssrInterpolate(flashStatus.value)}</div>`);
			else _push(`<!---->`);
			_push(`<div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4"><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><div class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Arsip Siswa</div><div class="text-2xl font-extrabold text-slate-900 mt-1">${ssrInterpolate(__props.stats.total)}</div><div class="text-[11px] text-slate-500 mt-0.5">Seluruh angkatan</div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><div class="text-[11px] font-bold uppercase tracking-wider text-blue-500">Siswa Aktif</div><div class="text-2xl font-extrabold text-blue-600 mt-1">${ssrInterpolate(__props.stats.active)}</div><div class="text-[11px] text-slate-500 mt-0.5">Sedang menempuh studi</div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><div class="text-[11px] font-bold uppercase tracking-wider text-emerald-600">Lulus / Alumni</div><div class="text-2xl font-extrabold text-emerald-600 mt-1">${ssrInterpolate(__props.stats.graduated)}</div><div class="text-[11px] text-slate-500 mt-0.5">Tamat belajar</div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><div class="text-[11px] font-bold uppercase tracking-wider text-amber-600">Pindah / Keluar</div><div class="text-2xl font-extrabold text-amber-600 mt-1">${ssrInterpolate(__props.stats.mutated)}</div><div class="text-[11px] text-slate-500 mt-0.5">Mutasi keluar</div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm col-span-2 sm:col-span-1"><div class="text-[11px] font-bold uppercase tracking-wider text-indigo-600">Memiliki NIS</div><div class="text-2xl font-extrabold text-indigo-600 mt-1">${ssrInterpolate(__props.stats.with_nis)}</div><div class="text-[11px] text-slate-500 mt-0.5">Nomor Induk Sekolah</div></div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm grid grid-cols-1 sm:grid-cols-12 gap-3"><div class="sm:col-span-5"><input${ssrRenderAttr("value", search.value)} type="text" placeholder="Cari nama siswa, NIS, NISN, atau NIK..." class="w-full rounded-xl border-slate-200 text-xs focus:border-blue-500 focus:ring-blue-500"></div><div class="sm:col-span-3"><select class="w-full rounded-xl border-slate-200 text-xs focus:border-blue-500 focus:ring-blue-500"><option value=""${ssrIncludeBooleanAttr(Array.isArray(classroomId.value) ? ssrLooseContain(classroomId.value, "") : ssrLooseEqual(classroomId.value, "")) ? " selected" : ""}>Semua Kelas</option><!--[-->`);
			ssrRenderList(__props.classrooms, (c) => {
				_push(`<option${ssrRenderAttr("value", c.id)}${ssrIncludeBooleanAttr(Array.isArray(classroomId.value) ? ssrLooseContain(classroomId.value, c.id) : ssrLooseEqual(classroomId.value, c.id)) ? " selected" : ""}>${ssrInterpolate(c.name)}</option>`);
			});
			_push(`<!--]--></select></div><div class="sm:col-span-2"><select class="w-full rounded-xl border-slate-200 text-xs focus:border-blue-500 focus:ring-blue-500"><option value="all"${ssrIncludeBooleanAttr(Array.isArray(academicStatus.value) ? ssrLooseContain(academicStatus.value, "all") : ssrLooseEqual(academicStatus.value, "all")) ? " selected" : ""}>Semua Status</option><option value="active"${ssrIncludeBooleanAttr(Array.isArray(academicStatus.value) ? ssrLooseContain(academicStatus.value, "active") : ssrLooseEqual(academicStatus.value, "active")) ? " selected" : ""}>Siswa Aktif</option><option value="graduated"${ssrIncludeBooleanAttr(Array.isArray(academicStatus.value) ? ssrLooseContain(academicStatus.value, "graduated") : ssrLooseEqual(academicStatus.value, "graduated")) ? " selected" : ""}>Lulus / Alumni</option><option value="mutated"${ssrIncludeBooleanAttr(Array.isArray(academicStatus.value) ? ssrLooseContain(academicStatus.value, "mutated") : ssrLooseEqual(academicStatus.value, "mutated")) ? " selected" : ""}>Pindah / Keluar</option></select></div><div class="sm:col-span-2"><button type="button" class="w-full h-full py-2 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition"> Terapkan Filter </button></div></div><div class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden"><div class="overflow-x-auto"><table class="w-full text-left text-sm"><thead class="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200"><tr><th class="py-3.5 px-4">NIS / NISN</th><th class="py-3.5 px-4">Peserta Didik</th><th class="py-3.5 px-4">Kelas &amp; Status</th><th class="py-3.5 px-4">Kelengkapan Induk</th><th class="py-3.5 px-4 text-center">Arsip Nilai &amp; Mutasi</th><th class="py-3.5 px-4 text-right">Aksi</th></tr></thead><tbody class="divide-y divide-slate-100 text-xs"><!--[-->`);
			ssrRenderList(__props.students.data, (st) => {
				_push(`<tr class="hover:bg-slate-50/70 transition"><td class="py-3.5 px-4 font-mono"><div class="font-bold text-slate-900">${ssrInterpolate(st.nis || "NIS belum diisi")}</div><div class="text-[11px] text-slate-500">NISN: ${ssrInterpolate(st.nisn)}</div></td><td class="py-3.5 px-4"><div class="flex items-center gap-3">`);
				if (st.photo_url) _push(`<img${ssrRenderAttr("src", st.photo_url)}${ssrRenderAttr("alt", st.full_name)} class="w-9 h-9 rounded-lg object-cover border border-slate-200 shrink-0">`);
				else _push(`<div class="w-9 h-9 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 flex items-center justify-center font-bold shrink-0">${ssrInterpolate(st.full_name.charAt(0))}</div>`);
				_push(`<div><div class="font-bold text-slate-900">${ssrInterpolate(st.full_name)}</div><div class="text-[11px] text-slate-500">${ssrInterpolate(st.gender === "L" ? "Laki-laki" : "Perempuan")} • ${ssrInterpolate(st.birth_place || "-")}, ${ssrInterpolate(st.birth_date_label || "-")}</div></div></div></td><td class="py-3.5 px-4 space-y-1"><div class="font-semibold text-slate-800">${ssrInterpolate(st.classroom || "Tanpa Rombel")}</div><span class="${ssrRenderClass([statusBadge(st.academic_status).cls, "inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold border"])}">${ssrInterpolate(statusBadge(st.academic_status).label)}</span></td><td class="py-3.5 px-4"><div class="flex items-center gap-2"><div class="w-24 h-2 rounded-full bg-slate-100 overflow-hidden"><div class="${ssrRenderClass([st.completeness >= 80 ? "bg-emerald-500" : st.completeness >= 50 ? "bg-amber-500" : "bg-rose-500", "h-full rounded-full transition-all"])}" style="${ssrRenderStyle({ width: `${st.completeness}%` })}"></div></div><span class="font-bold text-slate-700">${ssrInterpolate(st.completeness)}%</span></div></td><td class="py-3.5 px-4 text-center text-slate-600"><div>${ssrInterpolate(st.grades_count)} Nilai Mapel</div><div class="text-[11px] text-slate-400">${ssrInterpolate(st.mutations_count)} Catatan Mutasi</div></td><td class="py-3.5 px-4 text-right space-x-2 whitespace-nowrap">`);
				_push(ssrRenderComponent(unref(Link), {
					href: _ctx.route("academic.buku-induk.show", st.hash_id),
					class: "inline-flex items-center px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold transition"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(` Detail &amp; Edit `);
						else return [createTextVNode(" Detail & Edit ")];
					}),
					_: 2
				}, _parent));
				_push(`<a${ssrRenderAttr("href", _ctx.route("academic.buku-induk.pdf", st.hash_id))} target="_blank" class="inline-flex items-center px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold border border-slate-200 transition"> PDF </a></td></tr>`);
			});
			_push(`<!--]-->`);
			if (!__props.students.data?.length) _push(`<tr><td colspan="6" class="py-10 text-center text-slate-400 text-xs"> Belum ada arsip siswa yang cocok dengan filter pencarian. </td></tr>`);
			else _push(`<!---->`);
			_push(`</tbody></table></div>`);
			if (__props.students.links?.length > 3) {
				_push(`<div class="px-4 py-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 bg-slate-50 text-xs"><span class="text-slate-500"> Menampilkan ${ssrInterpolate(__props.students.from || 0)} - ${ssrInterpolate(__props.students.to || 0)} dari ${ssrInterpolate(__props.students.total || 0)} siswa </span><div class="flex flex-wrap gap-1"><!--[-->`);
				ssrRenderList(__props.students.links, (link, i) => {
					_push(ssrRenderComponent(unref(Link), {
						key: i,
						href: link.url || "#",
						class: ["px-2.5 py-1 rounded-lg border text-xs font-semibold", link.active ? "bg-blue-600 text-white border-blue-600" : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"]
					}, null, _parent));
				});
				_push(`<!--]--></div></div>`);
			} else _push(`<!---->`);
			_push(`</div></main></div></div><!--]-->`);
		};
	}
};
var _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Academic/BukuInduk/Index.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
