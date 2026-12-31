import { computed, reactive, ref, unref, useSSRContext } from "vue";
import { ssrIncludeBooleanAttr, ssrInterpolate, ssrLooseContain, ssrLooseEqual, ssrRenderAttr, ssrRenderClass, ssrRenderComponent, ssrRenderList } from "vue/server-renderer";
import { Head, useForm, usePage } from "@inertiajs/vue3";
import { t as _sfc_main$1 } from "./Sidebar-sUaArL0x.js";
// resources/js/Pages/Academic/Grades/Index.vue
var _sfc_main = {
	__name: "Index",
	__ssrInlineRender: true,
	props: {
		gradeItems: Array,
		classrooms: Array,
		subjects: Array,
		academicYears: Array,
		currentSubject: Object,
		currentClassroom: Object,
		activeYear: Object,
		filters: Object,
		stats: Object
	},
	setup(__props) {
		const props = __props;
		usePage();
		const selectedClassroom = ref(props.filters.classroom_id || props.classrooms[0]?.id || "");
		const selectedSubject = ref(props.filters.subject_id || props.subjects[0]?.id || "");
		const selectedYear = ref(props.filters.academic_year_id || props.activeYear?.id || "");
		const kkm = computed(() => Number(props.currentSubject?.kkm) || 75);
		const localGrades = reactive((props.gradeItems || []).map((item) => ({
			student_id: item.student_id,
			name: item.name,
			nisn: item.nisn,
			gender: item.gender,
			assignment_score: item.assignment_score || 0,
			quiz_score: item.quiz_score || 0,
			midterm_score: item.midterm_score || 0,
			final_score: item.final_score || 0,
			notes: item.notes || ""
		})));
		const calculateOverall = (row) => {
			const a = Number(row.assignment_score) || 0;
			const q = Number(row.quiz_score) || 0;
			const m = Number(row.midterm_score) || 0;
			const f = Number(row.final_score) || 0;
			const overall = a * .2 + q * .2 + m * .3 + f * .3;
			return Math.round(overall * 100) / 100;
		};
		const calculateLetter = (overall) => {
			if (overall <= 0) return "-";
			if (overall >= 90) return "A";
			if (overall >= 80) return "B";
			if (overall >= kkm.value) return "C";
			return "D";
		};
		const isPassed = (overall) => {
			if (overall <= 0) return false;
			return overall >= kkm.value;
		};
		const liveStats = computed(() => {
			const scoredRows = localGrades.map((r) => calculateOverall(r)).filter((s) => s > 0);
			return {
				total: localGrades.length,
				avg: scoredRows.length > 0 ? (scoredRows.reduce((a, b) => a + b, 0) / scoredRows.length).toFixed(1) : 0,
				passed: scoredRows.filter((s) => s >= kkm.value).length,
				remedial: scoredRows.filter((s) => s < kkm.value).length,
				max: scoredRows.length > 0 ? Math.max(...scoredRows) : 0,
				min: scoredRows.length > 0 ? Math.min(...scoredRows) : 0
			};
		});
		const form = useForm({
			academic_year_id: selectedYear.value,
			classroom_id: selectedClassroom.value,
			subject_id: selectedSubject.value,
			grades: []
		});
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push(ssrRenderComponent(unref(Head), { title: "Buku Nilai Guru & Penilaian Siswa - Portal Sekolah" }, null, _parent));
			_push(`<div class="min-h-screen bg-slate-50 font-sans text-slate-800 flex"><div class="print:hidden">`);
			_push(ssrRenderComponent(_sfc_main$1, { sectionTitle: "Operasional Sekolah" }, null, _parent));
			_push(`</div><div class="${ssrRenderClass(["flex-1 lg:pl-64 flex flex-col min-w-0 pt-14 lg:pt-0 print:pl-0 print:pt-0", _ctx.$page.props.auth?.user?.isTeacher ? "pb-20 lg:pb-0 print:pb-0" : ""])}"><header class="h-auto min-h-16 py-3 border-b border-slate-200 bg-white sticky top-14 lg:top-0 z-20 lg:z-30 px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 shadow-sm print:hidden"><div class="flex items-center gap-3"><div class="p-2 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100"><svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path></svg></div><div><h1 class="font-bold text-base sm:text-lg text-slate-900 leading-tight">Buku Nilai Guru &amp; Penilaian Siswa</h1><p class="text-xs text-slate-500">Lembar penilaian interaktif, kalkulasi otomatis predikat, dan validasi KKM</p></div></div><div class="flex items-center gap-3">`);
			if (__props.currentSubject) _push(`<span class="hidden sm:inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200"> KKM: ${ssrInterpolate(__props.currentSubject.kkm)}</span>`);
			else _push(`<!---->`);
			_push(`<button class="text-xs font-semibold px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 transition-colors border border-slate-300 inline-flex items-center gap-1.5"><svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"></path></svg><span>Cetak Rekap</span></button><button${ssrIncludeBooleanAttr(unref(form).processing || localGrades.length === 0) ? " disabled" : ""} class="text-xs font-bold px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white transition-all shadow-sm disabled:opacity-50 inline-flex items-center gap-1.5"><svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"></path></svg><span>${ssrInterpolate(unref(form).processing ? "Menyimpan..." : "Simpan Semua Nilai")}</span></button></div></header><main class="flex-1 p-4 sm:p-6 space-y-6 max-w-7xl w-full mx-auto print:p-2 print:text-black"><div class="hidden print:block text-center border-b-2 border-black pb-4 mb-4"><h2 class="text-xl font-bold uppercase">Rekapitulasi Penilaian Hasil Belajar Siswa</h2><h3 class="text-base font-semibold">SMK INFORMATIKA TERPADU</h3><p class="text-xs">Kelas: ${ssrInterpolate(__props.currentClassroom?.name)} | Mata Pelajaran: ${ssrInterpolate(__props.currentSubject?.name)} (${ssrInterpolate(__props.currentSubject?.code)}) | Ambang KKM: ${ssrInterpolate(__props.currentSubject?.kkm)}</p></div>`);
			if (_ctx.$page.props.flash?.status) _push(`<div class="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center justify-between text-sm animate-fade-in print:hidden"><div class="flex items-center gap-2"><svg class="w-5 h-5 text-emerald-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg><span>${ssrInterpolate(_ctx.$page.props.flash.status)}</span></div></div>`);
			else _push(`<!---->`);
			_push(`<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 print:hidden"><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><div class="flex items-center justify-between"><span class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Rata-Rata Kelas</span><span class="p-2 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100"><svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path></svg></span></div><div class="mt-3 flex items-baseline gap-2"><span class="text-3xl font-black text-slate-900">${ssrInterpolate(liveStats.value.avg)}</span><span class="text-xs text-slate-500">/ 100 Poin</span></div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><div class="flex items-center justify-between"><span class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Tuntas KKM</span><span class="p-2 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100"><svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg></span></div><div class="mt-3 flex items-baseline gap-2"><span class="text-3xl font-black text-emerald-600">${ssrInterpolate(liveStats.value.passed)}</span><span class="text-xs text-slate-500">/ ${ssrInterpolate(liveStats.value.total)} Siswa</span></div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><div class="flex items-center justify-between"><span class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Perlu Remedial</span><span class="p-2 rounded-xl bg-rose-50 text-rose-600 border border-rose-100"><svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg></span></div><div class="mt-3 flex items-baseline gap-2"><span class="text-3xl font-black text-rose-600">${ssrInterpolate(liveStats.value.remedial)}</span><span class="text-xs text-slate-500">Siswa &lt; KKM (${ssrInterpolate(kkm.value)})</span></div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><div class="flex items-center justify-between"><span class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Rentang Skor</span><span class="p-2 rounded-xl bg-amber-50 text-amber-600 border border-amber-100"><svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4"></path></svg></span></div><div class="mt-3 flex items-baseline gap-2"><span class="text-2xl font-black text-slate-900">${ssrInterpolate(liveStats.value.max)}</span><span class="text-xs text-slate-500">Maks / Min: ${ssrInterpolate(liveStats.value.min)}</span></div></div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col md:flex-row gap-4 items-center justify-between shadow-sm print:hidden"><div class="flex flex-wrap items-center gap-3 w-full md:w-auto"><div><label class="block text-xs font-semibold text-slate-600 mb-1">Rombel Kelas</label><select class="bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-semibold"><!--[-->`);
			ssrRenderList(__props.classrooms, (c) => {
				_push(`<option${ssrRenderAttr("value", c.id)}${ssrIncludeBooleanAttr(Array.isArray(selectedClassroom.value) ? ssrLooseContain(selectedClassroom.value, c.id) : ssrLooseEqual(selectedClassroom.value, c.id)) ? " selected" : ""}>${ssrInterpolate(c.name)}</option>`);
			});
			_push(`<!--]--></select></div><div><label class="block text-xs font-semibold text-slate-600 mb-1">Mata Pelajaran</label><select class="bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-semibold"><!--[-->`);
			ssrRenderList(__props.subjects, (s) => {
				_push(`<option${ssrRenderAttr("value", s.id)}${ssrIncludeBooleanAttr(Array.isArray(selectedSubject.value) ? ssrLooseContain(selectedSubject.value, s.id) : ssrLooseEqual(selectedSubject.value, s.id)) ? " selected" : ""}>${ssrInterpolate(s.name)} (KKM: ${ssrInterpolate(s.kkm)}) </option>`);
			});
			_push(`<!--]--></select></div><div><label class="block text-xs font-semibold text-slate-600 mb-1">Tahun Ajaran</label><select class="bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"><!--[-->`);
			ssrRenderList(__props.academicYears, (yr) => {
				_push(`<option${ssrRenderAttr("value", yr.id)}${ssrIncludeBooleanAttr(Array.isArray(selectedYear.value) ? ssrLooseContain(selectedYear.value, yr.id) : ssrLooseEqual(selectedYear.value, yr.id)) ? " selected" : ""}>${ssrInterpolate(yr.name)} (${ssrInterpolate(yr.semester)}) </option>`);
			});
			_push(`<!--]--></select></div></div><div class="text-xs text-slate-600 bg-slate-50 px-3 py-2 rounded-xl border border-slate-200"><span class="font-bold text-slate-800">Bobot Nilai:</span> Tugas: 20% • UH: 20% • UTS: 30% • UAS: 30% </div></div><div class="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm print:bg-white print:border-black"><div class="overflow-x-auto"><table class="w-full text-left text-sm text-slate-700 print:text-black print:border-collapse"><thead class="bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200 print:bg-gray-100 print:text-black"><tr><th class="px-4 py-3 w-12 text-center">No</th><th class="px-6 py-3">Nama Lengkap &amp; NISN</th><th class="px-3 py-3 w-24 text-center">Tugas (20%)</th><th class="px-3 py-3 w-24 text-center">Kuis/UH (20%)</th><th class="px-3 py-3 w-24 text-center">UTS (30%)</th><th class="px-3 py-3 w-24 text-center">UAS (30%)</th><th class="px-4 py-3 w-24 text-center">Nilai Akhir</th><th class="px-3 py-3 w-16 text-center">Predikat</th><th class="px-4 py-3 w-28 text-center">Status</th><th class="px-4 py-3 print:hidden">Catatan Guru</th></tr></thead><tbody class="divide-y divide-slate-100 bg-white print:divide-gray-300"><!--[-->`);
			ssrRenderList(localGrades, (row, idx) => {
				_push(`<tr class="hover:bg-slate-50/80 transition-colors"><td class="px-4 py-3 text-center text-xs text-slate-500 print:text-black font-medium">${ssrInterpolate(idx + 1)}</td><td class="px-6 py-3 whitespace-nowrap"><div class="font-bold text-slate-900 print:text-black">${ssrInterpolate(row.name)}</div><div class="text-xs text-slate-500 print:text-gray-600">NISN: ${ssrInterpolate(row.nisn)}</div></td><td class="px-3 py-3 text-center"><input${ssrRenderAttr("value", row.assignment_score)} type="number" min="0" max="100" class="w-16 bg-white border border-slate-300 rounded-lg px-2 py-1 text-center text-sm text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 print:border-none print:text-black print:bg-transparent"></td><td class="px-3 py-3 text-center"><input${ssrRenderAttr("value", row.quiz_score)} type="number" min="0" max="100" class="w-16 bg-white border border-slate-300 rounded-lg px-2 py-1 text-center text-sm text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 print:border-none print:text-black print:bg-transparent"></td><td class="px-3 py-3 text-center"><input${ssrRenderAttr("value", row.midterm_score)} type="number" min="0" max="100" class="w-16 bg-white border border-slate-300 rounded-lg px-2 py-1 text-center text-sm text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 print:border-none print:text-black print:bg-transparent"></td><td class="px-3 py-3 text-center"><input${ssrRenderAttr("value", row.final_score)} type="number" min="0" max="100" class="w-16 bg-white border border-slate-300 rounded-lg px-2 py-1 text-center text-sm text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 print:border-none print:text-black print:bg-transparent"></td><td class="px-4 py-3 text-center font-bold text-base whitespace-nowrap"><span class="${ssrRenderClass([calculateOverall(row) >= kkm.value ? "text-emerald-600 print:text-black" : "text-rose-600 print:text-black"])}">${ssrInterpolate(calculateOverall(row))}</span></td><td class="px-3 py-3 text-center font-bold"><span class="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-indigo-50 border border-indigo-200 text-xs text-indigo-700 font-black print:bg-transparent print:text-black">${ssrInterpolate(calculateLetter(calculateOverall(row)))}</span></td><td class="px-4 py-3 text-center whitespace-nowrap">`);
				if (isPassed(calculateOverall(row))) _push(`<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 print:border-none print:text-black"> Tuntas </span>`);
				else if (calculateOverall(row) > 0) _push(`<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200 print:border-none print:text-black"> Remedial </span>`);
				else _push(`<span class="text-xs text-slate-500"> Belum Ada Nilai </span>`);
				_push(`</td><td class="px-4 py-3 print:hidden"><input${ssrRenderAttr("value", row.notes)} type="text" placeholder="Saran / catatan..." class="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"></td></tr>`);
			});
			_push(`<!--]-->`);
			if (localGrades.length === 0) _push(`<tr><td colspan="10" class="px-6 py-12 text-center text-slate-500"><svg class="w-12 h-12 mx-auto mb-3 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path></svg><p class="font-medium text-slate-700">Tidak ada siswa yang terdaftar di kelas ini</p><p class="text-xs mt-1 text-slate-500">Pilih kelas lain atau tambahkan siswa melalui menu Master Data Siswa</p></td></tr>`);
			else _push(`<!---->`);
			_push(`</tbody></table></div>`);
			if (localGrades.length > 0) _push(`<div class="px-6 py-4 border-t border-slate-200 bg-slate-50/50 flex flex-wrap items-center justify-between gap-4 print:hidden"><div class="text-xs text-slate-500"> Total <span class="font-bold text-slate-900">${ssrInterpolate(localGrades.length)}</span> siswa dalam lembar penilaian. Pastikan untuk menekan tombol Simpan sebelum berpindah halaman. </div><button${ssrIncludeBooleanAttr(unref(form).processing) ? " disabled" : ""} class="px-5 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition-all disabled:opacity-50 inline-flex items-center gap-2"><svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg><span>${ssrInterpolate(unref(form).processing ? "Menyimpan..." : "Simpan Semua Nilai Siswa")}</span></button></div>`);
			else _push(`<!---->`);
			_push(`</div></main></div></div><!--]-->`);
		};
	}
};
var _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Academic/Grades/Index.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
