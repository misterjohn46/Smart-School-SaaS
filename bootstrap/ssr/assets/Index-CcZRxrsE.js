import { Fragment, computed, createBlock, createCommentVNode, createTextVNode, createVNode, openBlock, ref, renderList, toDisplayString, unref, useSSRContext, vModelSelect, vModelText, withCtx, withDirectives, withModifiers } from "vue";
import { ssrIncludeBooleanAttr, ssrInterpolate, ssrLooseContain, ssrLooseEqual, ssrRenderAttr, ssrRenderClass, ssrRenderComponent, ssrRenderList } from "vue/server-renderer";
import { t as _sfc_main$1 } from "./AuthenticatedLayout-BjtEgjPw.js";
import { Head, router, useForm } from "@inertiajs/vue3";
// resources/js/Pages/Academic/Reports/Index.vue
var _sfc_main = {
	__name: "Index",
	__ssrInlineRender: true,
	props: {
		academicYears: Array,
		selectedYearId: Number,
		classrooms: Array,
		selectedClassroomId: Number,
		selectedClassroom: Object,
		subjects: Array,
		ledgerRows: Array,
		students: Array,
		stats: Object
	},
	setup(__props) {
		const props = __props;
		const activeTab = ref("ledger");
		const currentYearId = ref(props.selectedYearId);
		const currentClassroomId = ref(props.selectedClassroomId);
		const applyFilter = () => {
			router.get(route("academic.reports.index"), {
				academic_year_id: currentYearId.value,
				classroom_id: currentClassroomId.value
			}, {
				preserveState: true,
				preserveScroll: true
			});
		};
		const isRemarkModalOpen = ref(false);
		const selectedStudentForRemark = ref(null);
		const remarkForm = useForm({
			academic_year_id: props.selectedYearId,
			classroom_id: props.selectedClassroomId,
			student_profile_id: "",
			attendance_sick: 0,
			attendance_permission: 0,
			attendance_unexcused: 0,
			homeroom_notes: "",
			extracurriculars: [{
				name: "Pramuka Wajib",
				grade: "A",
				description: "Aktif dan disiplin dalam setiap perkemahan."
			}],
			promotion_status: "naik_kelas"
		});
		const openRemarkModal = (studentRow) => {
			selectedStudentForRemark.value = studentRow;
			remarkForm.academic_year_id = props.selectedYearId;
			remarkForm.classroom_id = props.selectedClassroomId;
			remarkForm.student_profile_id = studentRow.student_id;
			if (studentRow.remark) {
				remarkForm.attendance_sick = studentRow.remark.attendance_sick || 0;
				remarkForm.attendance_permission = studentRow.remark.attendance_permission || 0;
				remarkForm.attendance_unexcused = studentRow.remark.attendance_unexcused || 0;
				remarkForm.homeroom_notes = studentRow.remark.homeroom_notes || "";
				remarkForm.extracurriculars = studentRow.remark.extracurriculars && studentRow.remark.extracurriculars.length > 0 ? JSON.parse(JSON.stringify(studentRow.remark.extracurriculars)) : [{
					name: "Pramuka Wajib",
					grade: "A",
					description: "Aktif dan disiplin dalam kepramukaan."
				}];
				remarkForm.promotion_status = studentRow.remark.promotion_status || "naik_kelas";
			} else {
				remarkForm.attendance_sick = 0;
				remarkForm.attendance_permission = 0;
				remarkForm.attendance_unexcused = 0;
				remarkForm.homeroom_notes = "Tunjukkan terus semangat belajarmu dan tingkatkan keterlibatan dalam diskusi kelas.";
				remarkForm.extracurriculars = [{
					name: "Pramuka Wajib",
					grade: "A",
					description: "Sangat aktif dalam kegiatan pramuka."
				}];
				remarkForm.promotion_status = "naik_kelas";
			}
			isRemarkModalOpen.value = true;
		};
		const addEkskul = () => {
			remarkForm.extracurriculars.push({
				name: "",
				grade: "A",
				description: ""
			});
		};
		const removeEkskul = (index) => {
			if (remarkForm.extracurriculars.length > 1) remarkForm.extracurriculars.splice(index, 1);
		};
		const submitRemark = () => {
			remarkForm.post(route("academic.reports.remarks.store"), { onSuccess: () => {
				isRemarkModalOpen.value = false;
			} });
		};
		const isReportModalOpen = ref(false);
		const previewStudent = ref(null);
		const printMode = ref("single");
		const openStudentReportPreview = (studentRow) => {
			previewStudent.value = studentRow;
			printMode.value = "single";
			isReportModalOpen.value = true;
		};
		const openBatchReportPreview = () => {
			printMode.value = "batch";
			isReportModalOpen.value = true;
		};
		const printDocument = () => {
			window.print();
		};
		const reportPdfUrl = (row) => route("academic.reports.pdf", {
			hashId: row.hash_id,
			academic_year_id: props.selectedYearId
		});
		const selectedYearName = computed(() => {
			const yr = props.academicYears.find((y) => y.id === props.selectedYearId);
			return yr ? `${yr.name} - Semester ${yr.semester}` : "2026/2027";
		});
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push(ssrRenderComponent(unref(Head), { title: "Leger Nilai & Buku Rapor Siswa" }, null, _parent));
			_push(ssrRenderComponent(_sfc_main$1, null, {
				header: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(`<div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4"${_scopeId}><div${_scopeId}><h2 class="text-xl font-bold text-slate-800 flex items-center gap-2"${_scopeId}><span class="p-2 bg-indigo-50 text-indigo-600 rounded-lg"${_scopeId}>📑</span> Leger Nilai &amp; Buku Rapor Siswa </h2><p class="text-xs text-slate-500 mt-1"${_scopeId}> Rekapitulasi nilai kelas, pemeringkatan ranking paralel, cetak buku rapor resmi, dan catatan wali kelas. </p></div><div class="flex flex-wrap items-center gap-2"${_scopeId}>`);
						if (currentClassroomId.value) _push(`<a${ssrRenderAttr("href", _ctx.route("academic.reports.export", {
							academic_year_id: currentYearId.value,
							classroom_id: currentClassroomId.value
						}))} class="px-3.5 py-2 bg-emerald-600 text-white rounded-lg text-xs font-bold hover:bg-emerald-700 transition-colors shadow-xs flex items-center gap-1.5"${_scopeId}> Export Leger CSV </a>`);
						else _push(`<!---->`);
						_push(`<button class="px-3.5 py-2 bg-white border border-slate-300 text-slate-700 rounded-lg text-xs font-bold hover:bg-slate-50 transition-colors shadow-xs flex items-center gap-1.5"${_scopeId}><span${_scopeId}>🖨️</span> Cetak Leger Kelas </button><button class="px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-bold hover:bg-indigo-700 transition-colors shadow-sm flex items-center gap-1.5"${_scopeId}><span${_scopeId}>📦</span> Cetak Massal Rapor 1 Kelas </button></div></div>`);
					} else return [createVNode("div", { class: "flex flex-col md:flex-row md:items-center md:justify-between gap-4" }, [createVNode("div", null, [createVNode("h2", { class: "text-xl font-bold text-slate-800 flex items-center gap-2" }, [createVNode("span", { class: "p-2 bg-indigo-50 text-indigo-600 rounded-lg" }, "📑"), createTextVNode(" Leger Nilai & Buku Rapor Siswa ")]), createVNode("p", { class: "text-xs text-slate-500 mt-1" }, " Rekapitulasi nilai kelas, pemeringkatan ranking paralel, cetak buku rapor resmi, dan catatan wali kelas. ")]), createVNode("div", { class: "flex flex-wrap items-center gap-2" }, [
						currentClassroomId.value ? (openBlock(), createBlock("a", {
							key: 0,
							href: _ctx.route("academic.reports.export", {
								academic_year_id: currentYearId.value,
								classroom_id: currentClassroomId.value
							}),
							class: "px-3.5 py-2 bg-emerald-600 text-white rounded-lg text-xs font-bold hover:bg-emerald-700 transition-colors shadow-xs flex items-center gap-1.5"
						}, " Export Leger CSV ", 8, ["href"])) : createCommentVNode("", true),
						createVNode("button", {
							onClick: printDocument,
							class: "px-3.5 py-2 bg-white border border-slate-300 text-slate-700 rounded-lg text-xs font-bold hover:bg-slate-50 transition-colors shadow-xs flex items-center gap-1.5"
						}, [createVNode("span", null, "🖨️"), createTextVNode(" Cetak Leger Kelas ")]),
						createVNode("button", {
							onClick: openBatchReportPreview,
							class: "px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-bold hover:bg-indigo-700 transition-colors shadow-sm flex items-center gap-1.5"
						}, [createVNode("span", null, "📦"), createTextVNode(" Cetak Massal Rapor 1 Kelas ")])
					])])];
				}),
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(`<div class="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl w-full min-w-0 mx-auto"${_scopeId}>`);
						if (_ctx.$page.props.flash?.success) _push(`<div class="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-sm flex items-center gap-2"${_scopeId}><span${_scopeId}>✓</span> ${ssrInterpolate(_ctx.$page.props.flash.success)}</div>`);
						else _push(`<!---->`);
						_push(`<div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4"${_scopeId}><div class="flex flex-wrap items-center gap-4 min-w-0"${_scopeId}><div class="w-full sm:w-auto min-w-0"${_scopeId}><label class="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1"${_scopeId}> Tahun Ajaran &amp; Semester </label><select class="w-full sm:w-auto max-w-full px-3 py-1.5 border border-slate-300 rounded-xl text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"${_scopeId}><!--[-->`);
						ssrRenderList(__props.academicYears, (yr) => {
							_push(`<option${ssrRenderAttr("value", yr.id)}${ssrIncludeBooleanAttr(Array.isArray(currentYearId.value) ? ssrLooseContain(currentYearId.value, yr.id) : ssrLooseEqual(currentYearId.value, yr.id)) ? " selected" : ""}${_scopeId}>${ssrInterpolate(yr.name)} - ${ssrInterpolate(yr.semester)} ${ssrInterpolate(yr.is_active ? "● (Aktif)" : "")}</option>`);
						});
						_push(`<!--]--></select></div><div class="w-full sm:w-auto min-w-0"${_scopeId}><label class="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1"${_scopeId}> Rombongan Belajar (Kelas) </label><select class="w-full sm:w-auto max-w-full px-3 py-1.5 border border-slate-300 rounded-xl text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"${_scopeId}><!--[-->`);
						ssrRenderList(__props.classrooms, (cls) => {
							_push(`<option${ssrRenderAttr("value", cls.id)}${ssrIncludeBooleanAttr(Array.isArray(currentClassroomId.value) ? ssrLooseContain(currentClassroomId.value, cls.id) : ssrLooseEqual(currentClassroomId.value, cls.id)) ? " selected" : ""}${_scopeId}>${ssrInterpolate(cls.name)}</option>`);
						});
						_push(`<!--]--></select></div></div><div class="grid grid-cols-3 sm:flex sm:items-center gap-2 sm:gap-4 text-xs"${_scopeId}><div class="bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200/80"${_scopeId}><span class="text-slate-400 block text-[10px]"${_scopeId}>Total Siswa</span><span class="font-bold text-slate-800"${_scopeId}>${ssrInterpolate(__props.stats.total_students)} Siswa</span></div><div class="bg-indigo-50 px-3 py-1.5 rounded-xl border border-indigo-100"${_scopeId}><span class="text-indigo-400 block text-[10px]"${_scopeId}>Rata-rata Rombel</span><span class="font-extrabold text-indigo-700"${_scopeId}>${ssrInterpolate(__props.stats.class_average)}</span></div><div class="bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-100"${_scopeId}><span class="text-emerald-500 block text-[10px]"${_scopeId}>Ketuntasan KKM</span><span class="font-extrabold text-emerald-700"${_scopeId}>${ssrInterpolate(__props.stats.pass_percentage)}%</span></div></div></div><div class="flex overflow-x-auto border-b border-slate-200"${_scopeId}><button class="${ssrRenderClass(["shrink-0 whitespace-nowrap px-4 sm:px-5 py-3 text-xs font-bold flex items-center gap-2 border-b-2 transition-all", activeTab.value === "ledger" ? "border-indigo-600 text-indigo-600 bg-indigo-50/40 rounded-t-xl" : "border-transparent text-slate-500 hover:text-slate-800"])}"${_scopeId}><span${_scopeId}>📊</span> Matriks Leger Nilai Kelas </button><button class="${ssrRenderClass(["shrink-0 whitespace-nowrap px-4 sm:px-5 py-3 text-xs font-bold flex items-center gap-2 border-b-2 transition-all", activeTab.value === "students" ? "border-indigo-600 text-indigo-600 bg-indigo-50/40 rounded-t-xl" : "border-transparent text-slate-500 hover:text-slate-800"])}"${_scopeId}><span${_scopeId}>👤</span> Buku Rapor &amp; Catatan Wali Kelas (${ssrInterpolate(__props.ledgerRows.length)}) </button></div>`);
						if (activeTab.value === "ledger") {
							_push(`<div class="space-y-4"${_scopeId}><div class="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden"${_scopeId}><div class="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2"${_scopeId}><h4 class="font-bold text-slate-800 text-sm flex items-center gap-2"${_scopeId}><span${_scopeId}>📋</span> Leger Nilai Rombel: ${ssrInterpolate(__props.selectedClassroom?.name || "Pilih Kelas")}</h4><span class="text-xs text-slate-500"${_scopeId}>Tahun Ajaran: ${ssrInterpolate(selectedYearName.value)}</span></div><div class="overflow-x-auto"${_scopeId}><table class="w-full text-left text-xs text-slate-600 border-collapse"${_scopeId}><thead class="bg-slate-50 text-slate-700 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200"${_scopeId}><tr${_scopeId}><th class="px-3 py-3 text-center border-r border-slate-200 w-12"${_scopeId}>Rank</th><th class="px-4 py-3 border-r border-slate-200 min-w-[180px]"${_scopeId}>Nama Siswa &amp; NISN</th><th class="px-2 py-3 text-center border-r border-slate-200 w-10"${_scopeId}>L/P</th><!--[-->`);
							ssrRenderList(__props.subjects, (sub) => {
								_push(`<th class="px-3 py-3 text-center border-r border-slate-200 min-w-[70px]"${_scopeId}><div class="font-bold"${_scopeId}>${ssrInterpolate(sub.code)}</div><div class="text-[9px] text-slate-400 font-normal"${_scopeId}>KKM: ${ssrInterpolate(sub.kkm ?? 75)}</div></th>`);
							});
							_push(`<!--]--><th class="px-3 py-3 text-center border-r border-slate-200 bg-indigo-50/50 text-indigo-950 font-black"${_scopeId}>Total</th><th class="px-3 py-3 text-center border-r border-slate-200 bg-indigo-50 text-indigo-950 font-black"${_scopeId}>Rata2</th><th class="px-4 py-3 text-right"${_scopeId}>Aksi</th></tr></thead><tbody class="divide-y divide-slate-100"${_scopeId}><!--[-->`);
							ssrRenderList(__props.ledgerRows, (row) => {
								_push(`<tr class="hover:bg-slate-50/70 transition-colors"${_scopeId}><td class="px-3 py-2.5 text-center font-black border-r border-slate-100"${_scopeId}><span class="${ssrRenderClass(["inline-flex w-6 h-6 rounded-full items-center justify-center text-xs font-black", row.rank === 1 ? "bg-amber-100 text-amber-900 border border-amber-300 shadow-xs" : row.rank === 2 ? "bg-slate-200 text-slate-800" : row.rank === 3 ? "bg-amber-50 text-amber-800" : "text-slate-500"])}"${_scopeId}>${ssrInterpolate(row.rank)}</span></td><td class="px-4 py-2.5 border-r border-slate-100"${_scopeId}><div class="font-bold text-slate-800 text-xs"${_scopeId}>${ssrInterpolate(row.name)}</div><div class="text-[10px] text-slate-400 font-mono"${_scopeId}>NISN: ${ssrInterpolate(row.nisn)}</div></td><td class="px-2 py-2.5 text-center font-bold text-slate-600 border-r border-slate-100"${_scopeId}>${ssrInterpolate(row.gender)}</td><!--[-->`);
								ssrRenderList(__props.subjects, (sub) => {
									_push(`<td class="px-2 py-2 text-center border-r border-slate-100 font-mono"${_scopeId}>`);
									if (row.grades[sub.id]) _push(`<span class="${ssrRenderClass(["px-1.5 py-0.5 rounded-md text-xs font-bold block", row.grades[sub.id].is_passed ? "text-slate-800" : "text-rose-600 bg-rose-50 font-black"])}"${_scopeId}>${ssrInterpolate(row.grades[sub.id].overall_score)}</span>`);
									else _push(`<span class="text-slate-300 text-[10px]"${_scopeId}>-</span>`);
									_push(`</td>`);
								});
								_push(`<!--]--><td class="px-3 py-2.5 text-center font-mono font-bold text-indigo-900 bg-indigo-50/30 border-r border-slate-100"${_scopeId}>${ssrInterpolate(row.total_score)}</td><td class="px-3 py-2.5 text-center font-mono font-black text-indigo-700 bg-indigo-50/50 border-r border-slate-100"${_scopeId}>${ssrInterpolate(row.average_score)}</td><td class="px-4 py-2.5 text-right space-x-1.5"${_scopeId}><button class="px-2 py-1 text-xs font-semibold text-indigo-600 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-colors" title="Buka Rapor Siswa"${_scopeId}> Rapor </button><a${ssrRenderAttr("href", reportPdfUrl(row))} target="_blank" rel="noopener" class="inline-block px-2 py-1 text-xs font-semibold text-rose-600 bg-rose-50 rounded-lg hover:bg-rose-100 transition-colors" title="Unduh e-Raport PDF"${_scopeId}> PDF </a><button class="px-2 py-1 text-xs font-semibold text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors" title="Catatan Wali Kelas"${_scopeId}> Catatan </button></td></tr>`);
							});
							_push(`<!--]-->`);
							if (__props.ledgerRows.length === 0) _push(`<tr${_scopeId}><td${ssrRenderAttr("colspan", __props.subjects.length + 5)} class="text-center py-10 text-slate-400 text-xs"${_scopeId}> Tidak ada data siswa atau nilai pada rombel dan tahun ajaran ini. </td></tr>`);
							else _push(`<!---->`);
							_push(`</tbody></table></div></div></div>`);
						} else _push(`<!---->`);
						if (activeTab.value === "students") {
							_push(`<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"${_scopeId}><!--[-->`);
							ssrRenderList(__props.ledgerRows, (row) => {
								_push(`<div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between space-y-4 hover:shadow-md transition-shadow"${_scopeId}><div${_scopeId}><div class="flex items-start justify-between gap-2"${_scopeId}><div${_scopeId}><h4 class="font-bold text-slate-800 text-sm"${_scopeId}>${ssrInterpolate(row.name)}</h4><span class="text-[11px] text-slate-400 font-mono"${_scopeId}>NISN: ${ssrInterpolate(row.nisn)}</span></div><span class="px-2.5 py-0.5 rounded-full text-xs font-black bg-indigo-100 text-indigo-800"${_scopeId}> Rank #${ssrInterpolate(row.rank)}</span></div><div class="grid grid-cols-2 gap-2 mt-3 text-xs"${_scopeId}><div class="bg-slate-50 p-2 rounded-xl"${_scopeId}><span class="text-slate-400 block text-[10px]"${_scopeId}>Nilai Rata-rata</span><span class="font-black text-slate-800 text-sm"${_scopeId}>${ssrInterpolate(row.average_score)}</span></div><div class="bg-slate-50 p-2 rounded-xl"${_scopeId}><span class="text-slate-400 block text-[10px]"${_scopeId}>Ketuntasan Mapel</span><span class="font-bold text-emerald-600"${_scopeId}>${ssrInterpolate(row.passed_count)} / ${ssrInterpolate(row.subject_count)} Tuntas</span></div></div><div class="flex items-center gap-3 mt-3 text-xs border-t border-slate-100 pt-2 text-slate-500"${_scopeId}><span${_scopeId}>Sakit: <strong${_scopeId}>${ssrInterpolate(row.remark?.attendance_sick ?? 0)}</strong></span><span${_scopeId}>Izin: <strong${_scopeId}>${ssrInterpolate(row.remark?.attendance_permission ?? 0)}</strong></span><span${_scopeId}>Alpa: <strong class="text-rose-600"${_scopeId}>${ssrInterpolate(row.remark?.attendance_unexcused ?? 0)}</strong></span></div><div class="mt-2 text-xs text-slate-600 italic bg-slate-50/70 p-2.5 rounded-xl border border-slate-100 line-clamp-2"${_scopeId}> &quot;${ssrInterpolate(row.remark?.homeroom_notes || "Belum ada catatan wali kelas.")}&quot; </div></div><div class="flex items-center justify-between pt-3 border-t border-slate-100 gap-2"${_scopeId}><button class="px-3 py-1.5 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-xl text-xs font-semibold transition-colors"${_scopeId}> ✏️ Catatan Wali </button><button class="px-4 py-1.5 bg-indigo-600 text-white hover:bg-indigo-700 rounded-xl text-xs font-bold transition-colors shadow-xs flex items-center gap-1"${_scopeId}><span${_scopeId}>🖨️</span> Cetak Rapor </button></div></div>`);
							});
							_push(`<!--]--></div>`);
						} else _push(`<!---->`);
						_push(`</div>`);
						if (isRemarkModalOpen.value) {
							_push(`<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"${_scopeId}><div class="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-150"${_scopeId}><div class="flex items-center justify-between border-b border-slate-100 pb-3"${_scopeId}><div${_scopeId}><span class="text-[10px] text-slate-400 font-bold uppercase tracking-wider block"${_scopeId}>Catatan Rapor Siswa</span><h3 class="font-bold text-slate-800 text-base"${_scopeId}>${ssrInterpolate(selectedStudentForRemark.value?.name)}</h3></div><button class="text-slate-400 hover:text-slate-600"${_scopeId}>✕</button></div><form class="space-y-4"${_scopeId}><div class="space-y-2"${_scopeId}><label class="block text-xs font-bold text-slate-700 uppercase tracking-wider"${_scopeId}> Rekap Kehadiran Semester Ini (Hari) </label><div class="grid grid-cols-3 gap-3"${_scopeId}><div${_scopeId}><label class="text-[11px] text-slate-500 block mb-1"${_scopeId}>Sakit (S)</label><input${ssrRenderAttr("value", unref(remarkForm).attendance_sick)} type="number" min="0" class="w-full px-3 py-1.5 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"${_scopeId}></div><div${_scopeId}><label class="text-[11px] text-slate-500 block mb-1"${_scopeId}>Izin (I)</label><input${ssrRenderAttr("value", unref(remarkForm).attendance_permission)} type="number" min="0" class="w-full px-3 py-1.5 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"${_scopeId}></div><div${_scopeId}><label class="text-[11px] text-rose-600 block mb-1"${_scopeId}>Tanpa Keterangan (A)</label><input${ssrRenderAttr("value", unref(remarkForm).attendance_unexcused)} type="number" min="0" class="w-full px-3 py-1.5 border border-rose-300 rounded-xl text-xs focus:ring-2 focus:ring-rose-500 focus:outline-hidden"${_scopeId}></div></div></div><div${_scopeId}><label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1"${_scopeId}> Keputusan Kenaikan / Kelulusan </label><select class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"${_scopeId}><option value="naik_kelas"${ssrIncludeBooleanAttr(Array.isArray(unref(remarkForm).promotion_status) ? ssrLooseContain(unref(remarkForm).promotion_status, "naik_kelas") : ssrLooseEqual(unref(remarkForm).promotion_status, "naik_kelas")) ? " selected" : ""}${_scopeId}>Naik ke Tingkat Kelas Berikutnya</option><option value="tinggal_kelas"${ssrIncludeBooleanAttr(Array.isArray(unref(remarkForm).promotion_status) ? ssrLooseContain(unref(remarkForm).promotion_status, "tinggal_kelas") : ssrLooseEqual(unref(remarkForm).promotion_status, "tinggal_kelas")) ? " selected" : ""}${_scopeId}>Tinggal di Tingkat Kelas Yang Sama</option><option value="lulus"${ssrIncludeBooleanAttr(Array.isArray(unref(remarkForm).promotion_status) ? ssrLooseContain(unref(remarkForm).promotion_status, "lulus") : ssrLooseEqual(unref(remarkForm).promotion_status, "lulus")) ? " selected" : ""}${_scopeId}>Lulus dari Satuan Pendidikan</option><option value="belum_lulus"${ssrIncludeBooleanAttr(Array.isArray(unref(remarkForm).promotion_status) ? ssrLooseContain(unref(remarkForm).promotion_status, "belum_lulus") : ssrLooseEqual(unref(remarkForm).promotion_status, "belum_lulus")) ? " selected" : ""}${_scopeId}>Belum Lulus</option><option value="dalam_proses"${ssrIncludeBooleanAttr(Array.isArray(unref(remarkForm).promotion_status) ? ssrLooseContain(unref(remarkForm).promotion_status, "dalam_proses") : ssrLooseEqual(unref(remarkForm).promotion_status, "dalam_proses")) ? " selected" : ""}${_scopeId}>Dalam Proses / Semester Ganjil</option></select></div><div${_scopeId}><label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1"${_scopeId}> Catatan Perkembangan Karakter Wali Kelas </label><textarea rows="3" class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden" placeholder="Tuliskan motivasi, perkembangan sikap, dan catatan kompetensi siswa..."${_scopeId}>${ssrInterpolate(unref(remarkForm).homeroom_notes)}</textarea></div><div class="space-y-2 pt-2 border-t border-slate-100"${_scopeId}><div class="flex items-center justify-between"${_scopeId}><label class="text-xs font-bold text-slate-700 uppercase tracking-wider"${_scopeId}> Kegiatan Ekstrakurikuler </label><button type="button" class="text-xs text-indigo-600 font-bold hover:underline"${_scopeId}> + Tambah Ekskul </button></div><!--[-->`);
							ssrRenderList(unref(remarkForm).extracurriculars, (ekskul, idx) => {
								_push(`<div class="flex items-center gap-2"${_scopeId}><input${ssrRenderAttr("value", ekskul.name)} type="text" placeholder="Nama Ekskul (e.g. Pramuka / Futsal)" class="w-1/3 px-2.5 py-1.5 border border-slate-300 rounded-xl text-xs"${_scopeId}><select class="w-20 px-2 py-1.5 border border-slate-300 rounded-xl text-xs font-bold"${_scopeId}><option value="A"${ssrIncludeBooleanAttr(Array.isArray(ekskul.grade) ? ssrLooseContain(ekskul.grade, "A") : ssrLooseEqual(ekskul.grade, "A")) ? " selected" : ""}${_scopeId}>A (Sangat Baik)</option><option value="B"${ssrIncludeBooleanAttr(Array.isArray(ekskul.grade) ? ssrLooseContain(ekskul.grade, "B") : ssrLooseEqual(ekskul.grade, "B")) ? " selected" : ""}${_scopeId}>B (Baik)</option><option value="C"${ssrIncludeBooleanAttr(Array.isArray(ekskul.grade) ? ssrLooseContain(ekskul.grade, "C") : ssrLooseEqual(ekskul.grade, "C")) ? " selected" : ""}${_scopeId}>C (Cukup)</option></select><input${ssrRenderAttr("value", ekskul.description)} type="text" placeholder="Keterangan keaktifan..." class="flex-1 px-2.5 py-1.5 border border-slate-300 rounded-xl text-xs"${_scopeId}><button type="button" class="text-rose-500 hover:text-rose-700 text-xs px-2"${_scopeId}> ✕ </button></div>`);
							});
							_push(`<!--]--></div><div class="flex justify-end gap-2 pt-3 border-t border-slate-100"${_scopeId}><button type="button" class="px-4 py-2 border rounded-xl text-xs font-semibold"${_scopeId}> Batal </button><button type="submit" class="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold"${_scopeId}> Simpan Catatan Rapor </button></div></form></div></div>`);
						} else _push(`<!---->`);
						if (isReportModalOpen.value) {
							_push(`<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs"${_scopeId}><div class="bg-white rounded-3xl max-w-4xl w-full p-6 shadow-2xl space-y-6 max-h-[94vh] overflow-y-auto print:p-0 print:shadow-none print:max-w-none print:w-full"${_scopeId}><div class="flex items-center justify-between border-b border-slate-100 pb-3 print:hidden"${_scopeId}><h3 class="font-bold text-slate-800 text-base"${_scopeId}>${ssrInterpolate(printMode.value === "batch" ? "Pratinjau Cetak Massal Rapor 1 Kelas" : `Pratinjau Rapor: ${previewStudent.value?.name}`)}</h3><div class="flex flex-wrap items-center gap-2"${_scopeId}><button class="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-sm flex items-center gap-1.5"${_scopeId}><span${_scopeId}>🖨️</span> Cetak Sekarang (Print / PDF) </button><button class="text-slate-400 hover:text-slate-600 px-2 text-lg"${_scopeId}> ✕ </button></div></div><!--[-->`);
							ssrRenderList(printMode.value === "batch" ? __props.ledgerRows : [previewStudent.value], (st) => {
								_push(`<div class="space-y-6 bg-white p-8 border border-slate-200 rounded-2xl print:border-none print:p-0 print:break-after-page"${_scopeId}><div class="border-b-2 border-slate-900 pb-4 text-center space-y-1"${_scopeId}><div class="flex items-center justify-center gap-3"${_scopeId}><div class="w-12 h-12 bg-indigo-900 text-white rounded-xl flex items-center justify-center font-black text-xl"${_scopeId}> S </div><div${_scopeId}><h1 class="text-base font-black uppercase tracking-wider text-slate-900"${_scopeId}> SMK INFORMATIKA TERPADU </h1><p class="text-[11px] text-slate-600"${_scopeId}> NPSN: 20260913 • Akreditasi A (Unggul) • Program Kejuruan Teknologi Informasi </p><p class="text-[10px] text-slate-500"${_scopeId}> Jl. Pendidikan No. 45, Jakarta Selatan • Telp: (021) 7890-1234 • info@smkinformatika.sch.id </p></div></div></div><div class="text-center space-y-1"${_scopeId}><h2 class="text-sm font-black uppercase underline tracking-wide text-slate-900"${_scopeId}> LAPORAN HASIL BELAJAR PESERTA DIDIK (RAPOR) </h2></div><div class="grid grid-cols-2 gap-4 text-xs border border-slate-300 p-3 rounded-lg"${_scopeId}><div class="space-y-1"${_scopeId}><div${_scopeId}>Nama Peserta Didik: <strong${_scopeId}>${ssrInterpolate(st?.name)}</strong></div><div${_scopeId}>Nomor Induk / NISN: <strong${_scopeId}>${ssrInterpolate(st?.nisn)}</strong></div><div${_scopeId}>Sekolah: <strong${_scopeId}>SMK Informatika Terpadu</strong></div></div><div class="space-y-1 text-right sm:text-left"${_scopeId}><div${_scopeId}>Kelas / Rombel: <strong${_scopeId}>${ssrInterpolate(__props.selectedClassroom?.name)}</strong></div><div${_scopeId}>Semester / Tahun: <strong${_scopeId}>${ssrInterpolate(selectedYearName.value)}</strong></div><div${_scopeId}>Peringkat Kelas: <strong${_scopeId}>#${ssrInterpolate(st?.rank)} dari ${ssrInterpolate(__props.ledgerRows.length)} Siswa</strong></div></div></div><div class="space-y-2"${_scopeId}><h3 class="text-xs font-bold uppercase tracking-wider text-slate-900"${_scopeId}>A. Nilai Capaian Kompetensi</h3><table class="w-full text-left text-xs border border-slate-300 border-collapse"${_scopeId}><thead class="bg-slate-100 font-bold text-slate-800 uppercase text-[10px]"${_scopeId}><tr${_scopeId}><th class="border border-slate-300 px-2 py-2 text-center w-8"${_scopeId}>No</th><th class="border border-slate-300 px-3 py-2"${_scopeId}>Mata Pelajaran</th><th class="border border-slate-300 px-2 py-2 text-center w-12"${_scopeId}>KKM</th><th class="border border-slate-300 px-2 py-2 text-center w-14"${_scopeId}>Nilai</th><th class="border border-slate-300 px-2 py-2 text-center w-12"${_scopeId}>Predikat</th><th class="border border-slate-300 px-3 py-2"${_scopeId}>Keterangan / Capaian</th></tr></thead><tbody${_scopeId}><!--[-->`);
								ssrRenderList(__props.subjects, (sub, idx) => {
									_push(`<tr${_scopeId}><td class="border border-slate-300 px-2 py-1.5 text-center"${_scopeId}>${ssrInterpolate(idx + 1)}</td><td class="border border-slate-300 px-3 py-1.5 font-medium"${_scopeId}>${ssrInterpolate(sub.name)}</td><td class="border border-slate-300 px-2 py-1.5 text-center"${_scopeId}>${ssrInterpolate(sub.kkm ?? 75)}</td><td class="border border-slate-300 px-2 py-1.5 text-center font-bold"${_scopeId}>${ssrInterpolate(st?.grades[sub.id]?.overall_score ?? "-")}</td><td class="border border-slate-300 px-2 py-1.5 text-center font-bold"${_scopeId}>${ssrInterpolate(st?.grades[sub.id]?.letter_grade ?? "-")}</td><td class="border border-slate-300 px-3 py-1.5 text-[11px] text-slate-600"${_scopeId}>${ssrInterpolate(st?.grades[sub.id]?.is_passed ? "Tuntas mencapai kompetensi standar" : "Perlu pembinaan remedial")}</td></tr>`);
								});
								_push(`<!--]--></tbody></table></div><div class="grid grid-cols-2 gap-4 text-xs"${_scopeId}><div class="space-y-1"${_scopeId}><h3 class="font-bold uppercase tracking-wider text-slate-900 text-[11px]"${_scopeId}>B. Ketidakhadiran</h3><table class="w-full text-xs border border-slate-300 border-collapse"${_scopeId}><tr${_scopeId}><td class="border border-slate-300 px-3 py-1"${_scopeId}>Sakit (S)</td><td class="border border-slate-300 px-3 py-1 text-center font-bold"${_scopeId}>${ssrInterpolate(st?.remark?.attendance_sick ?? 0)} hari</td></tr><tr${_scopeId}><td class="border border-slate-300 px-3 py-1"${_scopeId}>Izin (I)</td><td class="border border-slate-300 px-3 py-1 text-center font-bold"${_scopeId}>${ssrInterpolate(st?.remark?.attendance_permission ?? 0)} hari</td></tr><tr${_scopeId}><td class="border border-slate-300 px-3 py-1"${_scopeId}>Tanpa Keterangan (A)</td><td class="border border-slate-300 px-3 py-1 text-center font-bold"${_scopeId}>${ssrInterpolate(st?.remark?.attendance_unexcused ?? 0)} hari</td></tr></table></div><div class="space-y-1"${_scopeId}><h3 class="font-bold uppercase tracking-wider text-slate-900 text-[11px]"${_scopeId}>C. Ekstrakurikuler</h3><table class="w-full text-xs border border-slate-300 border-collapse"${_scopeId}><thead${_scopeId}><tr class="bg-slate-50 text-[10px]"${_scopeId}><th class="border border-slate-300 px-2 py-1"${_scopeId}>Kegiatan</th><th class="border border-slate-300 px-2 py-1 text-center"${_scopeId}>Nilai</th></tr></thead><tbody${_scopeId}><!--[-->`);
								ssrRenderList(st?.remark?.extracurriculars || [{
									name: "Pramuka Wajib",
									grade: "A"
								}], (ex, eIdx) => {
									_push(`<tr${_scopeId}><td class="border border-slate-300 px-2 py-1"${_scopeId}>${ssrInterpolate(ex.name)}</td><td class="border border-slate-300 px-2 py-1 text-center font-bold"${_scopeId}>${ssrInterpolate(ex.grade)}</td></tr>`);
								});
								_push(`<!--]--></tbody></table></div></div><div class="space-y-2 text-xs border border-slate-300 p-3 rounded-lg"${_scopeId}><div${_scopeId}><span class="font-bold uppercase tracking-wider block text-[10px] text-slate-700"${_scopeId}>Catatan Wali Kelas:</span><p class="italic text-slate-800 mt-0.5"${_scopeId}> &quot;${ssrInterpolate(st?.remark?.homeroom_notes || "Tingkatkan terus kedisiplinan dan prestasi belajarmu!")}&quot; </p></div><div class="border-t border-slate-200 pt-2 font-bold text-slate-900"${_scopeId}> Keputusan: <span class="text-indigo-700 underline uppercase"${_scopeId}>${ssrInterpolate(st?.remark?.promotion_status ? st.remark.promotion_status.replace("_", " ") : "Dalam Proses")}</span></div></div><div class="grid grid-cols-3 gap-4 text-xs pt-4 text-center"${_scopeId}><div${_scopeId}><div${_scopeId}>Orang Tua / Wali Murid</div><div class="h-16"${_scopeId}></div><div class="border-b border-slate-400 w-32 mx-auto"${_scopeId}></div><div class="text-[10px] text-slate-500 mt-1"${_scopeId}>Tanda Tangan &amp; Nama</div></div><div${_scopeId}><div${_scopeId}>Wali Kelas</div><div class="h-16"${_scopeId}></div><div class="border-b border-slate-400 w-36 mx-auto font-bold"${_scopeId}>Dra. Hj. Siti Rohmah, M.Pd</div><div class="text-[10px] text-slate-500 mt-1"${_scopeId}>NIP. 19780412 200501 2 003</div></div><div${_scopeId}><div${_scopeId}>Kepala Sekolah</div><div class="h-16"${_scopeId}></div><div class="border-b border-slate-400 w-40 mx-auto font-bold"${_scopeId}>Dr. H. Bambang Sudarmono, M.Pd</div><div class="text-[10px] text-slate-500 mt-1"${_scopeId}>NIP. 19680315 199303 1 004</div></div></div></div>`);
							});
							_push(`<!--]--></div></div>`);
						} else _push(`<!---->`);
					} else return [
						createVNode("div", { class: "p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl w-full min-w-0 mx-auto" }, [
							_ctx.$page.props.flash?.success ? (openBlock(), createBlock("div", {
								key: 0,
								class: "p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-sm flex items-center gap-2"
							}, [createVNode("span", null, "✓"), createTextVNode(" " + toDisplayString(_ctx.$page.props.flash.success), 1)])) : createCommentVNode("", true),
							createVNode("div", { class: "bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4" }, [createVNode("div", { class: "flex flex-wrap items-center gap-4 min-w-0" }, [createVNode("div", { class: "w-full sm:w-auto min-w-0" }, [createVNode("label", { class: "block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1" }, " Tahun Ajaran & Semester "), withDirectives(createVNode("select", {
								"onUpdate:modelValue": ($event) => currentYearId.value = $event,
								onChange: applyFilter,
								class: "w-full sm:w-auto max-w-full px-3 py-1.5 border border-slate-300 rounded-xl text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
							}, [(openBlock(true), createBlock(Fragment, null, renderList(__props.academicYears, (yr) => {
								return openBlock(), createBlock("option", {
									key: yr.id,
									value: yr.id
								}, toDisplayString(yr.name) + " - " + toDisplayString(yr.semester) + " " + toDisplayString(yr.is_active ? "● (Aktif)" : ""), 9, ["value"]);
							}), 128))], 40, ["onUpdate:modelValue"]), [[vModelSelect, currentYearId.value]])]), createVNode("div", { class: "w-full sm:w-auto min-w-0" }, [createVNode("label", { class: "block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1" }, " Rombongan Belajar (Kelas) "), withDirectives(createVNode("select", {
								"onUpdate:modelValue": ($event) => currentClassroomId.value = $event,
								onChange: applyFilter,
								class: "w-full sm:w-auto max-w-full px-3 py-1.5 border border-slate-300 rounded-xl text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
							}, [(openBlock(true), createBlock(Fragment, null, renderList(__props.classrooms, (cls) => {
								return openBlock(), createBlock("option", {
									key: cls.id,
									value: cls.id
								}, toDisplayString(cls.name), 9, ["value"]);
							}), 128))], 40, ["onUpdate:modelValue"]), [[vModelSelect, currentClassroomId.value]])])]), createVNode("div", { class: "grid grid-cols-3 sm:flex sm:items-center gap-2 sm:gap-4 text-xs" }, [
								createVNode("div", { class: "bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200/80" }, [createVNode("span", { class: "text-slate-400 block text-[10px]" }, "Total Siswa"), createVNode("span", { class: "font-bold text-slate-800" }, toDisplayString(__props.stats.total_students) + " Siswa", 1)]),
								createVNode("div", { class: "bg-indigo-50 px-3 py-1.5 rounded-xl border border-indigo-100" }, [createVNode("span", { class: "text-indigo-400 block text-[10px]" }, "Rata-rata Rombel"), createVNode("span", { class: "font-extrabold text-indigo-700" }, toDisplayString(__props.stats.class_average), 1)]),
								createVNode("div", { class: "bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-100" }, [createVNode("span", { class: "text-emerald-500 block text-[10px]" }, "Ketuntasan KKM"), createVNode("span", { class: "font-extrabold text-emerald-700" }, toDisplayString(__props.stats.pass_percentage) + "%", 1)])
							])]),
							createVNode("div", { class: "flex overflow-x-auto border-b border-slate-200" }, [createVNode("button", {
								onClick: ($event) => activeTab.value = "ledger",
								class: ["shrink-0 whitespace-nowrap px-4 sm:px-5 py-3 text-xs font-bold flex items-center gap-2 border-b-2 transition-all", activeTab.value === "ledger" ? "border-indigo-600 text-indigo-600 bg-indigo-50/40 rounded-t-xl" : "border-transparent text-slate-500 hover:text-slate-800"]
							}, [createVNode("span", null, "📊"), createTextVNode(" Matriks Leger Nilai Kelas ")], 10, ["onClick"]), createVNode("button", {
								onClick: ($event) => activeTab.value = "students",
								class: ["shrink-0 whitespace-nowrap px-4 sm:px-5 py-3 text-xs font-bold flex items-center gap-2 border-b-2 transition-all", activeTab.value === "students" ? "border-indigo-600 text-indigo-600 bg-indigo-50/40 rounded-t-xl" : "border-transparent text-slate-500 hover:text-slate-800"]
							}, [createVNode("span", null, "👤"), createTextVNode(" Buku Rapor & Catatan Wali Kelas (" + toDisplayString(__props.ledgerRows.length) + ") ", 1)], 10, ["onClick"])]),
							activeTab.value === "ledger" ? (openBlock(), createBlock("div", {
								key: 1,
								class: "space-y-4"
							}, [createVNode("div", { class: "bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden" }, [createVNode("div", { class: "p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2" }, [createVNode("h4", { class: "font-bold text-slate-800 text-sm flex items-center gap-2" }, [createVNode("span", null, "📋"), createTextVNode(" Leger Nilai Rombel: " + toDisplayString(__props.selectedClassroom?.name || "Pilih Kelas"), 1)]), createVNode("span", { class: "text-xs text-slate-500" }, "Tahun Ajaran: " + toDisplayString(selectedYearName.value), 1)]), createVNode("div", { class: "overflow-x-auto" }, [createVNode("table", { class: "w-full text-left text-xs text-slate-600 border-collapse" }, [createVNode("thead", { class: "bg-slate-50 text-slate-700 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200" }, [createVNode("tr", null, [
								createVNode("th", { class: "px-3 py-3 text-center border-r border-slate-200 w-12" }, "Rank"),
								createVNode("th", { class: "px-4 py-3 border-r border-slate-200 min-w-[180px]" }, "Nama Siswa & NISN"),
								createVNode("th", { class: "px-2 py-3 text-center border-r border-slate-200 w-10" }, "L/P"),
								(openBlock(true), createBlock(Fragment, null, renderList(__props.subjects, (sub) => {
									return openBlock(), createBlock("th", {
										key: sub.id,
										class: "px-3 py-3 text-center border-r border-slate-200 min-w-[70px]"
									}, [createVNode("div", { class: "font-bold" }, toDisplayString(sub.code), 1), createVNode("div", { class: "text-[9px] text-slate-400 font-normal" }, "KKM: " + toDisplayString(sub.kkm ?? 75), 1)]);
								}), 128)),
								createVNode("th", { class: "px-3 py-3 text-center border-r border-slate-200 bg-indigo-50/50 text-indigo-950 font-black" }, "Total"),
								createVNode("th", { class: "px-3 py-3 text-center border-r border-slate-200 bg-indigo-50 text-indigo-950 font-black" }, "Rata2"),
								createVNode("th", { class: "px-4 py-3 text-right" }, "Aksi")
							])]), createVNode("tbody", { class: "divide-y divide-slate-100" }, [(openBlock(true), createBlock(Fragment, null, renderList(__props.ledgerRows, (row) => {
								return openBlock(), createBlock("tr", {
									key: row.student_id,
									class: "hover:bg-slate-50/70 transition-colors"
								}, [
									createVNode("td", { class: "px-3 py-2.5 text-center font-black border-r border-slate-100" }, [createVNode("span", { class: ["inline-flex w-6 h-6 rounded-full items-center justify-center text-xs font-black", row.rank === 1 ? "bg-amber-100 text-amber-900 border border-amber-300 shadow-xs" : row.rank === 2 ? "bg-slate-200 text-slate-800" : row.rank === 3 ? "bg-amber-50 text-amber-800" : "text-slate-500"] }, toDisplayString(row.rank), 3)]),
									createVNode("td", { class: "px-4 py-2.5 border-r border-slate-100" }, [createVNode("div", { class: "font-bold text-slate-800 text-xs" }, toDisplayString(row.name), 1), createVNode("div", { class: "text-[10px] text-slate-400 font-mono" }, "NISN: " + toDisplayString(row.nisn), 1)]),
									createVNode("td", { class: "px-2 py-2.5 text-center font-bold text-slate-600 border-r border-slate-100" }, toDisplayString(row.gender), 1),
									(openBlock(true), createBlock(Fragment, null, renderList(__props.subjects, (sub) => {
										return openBlock(), createBlock("td", {
											key: sub.id,
											class: "px-2 py-2 text-center border-r border-slate-100 font-mono"
										}, [row.grades[sub.id] ? (openBlock(), createBlock("span", {
											key: 0,
											class: ["px-1.5 py-0.5 rounded-md text-xs font-bold block", row.grades[sub.id].is_passed ? "text-slate-800" : "text-rose-600 bg-rose-50 font-black"]
										}, toDisplayString(row.grades[sub.id].overall_score), 3)) : (openBlock(), createBlock("span", {
											key: 1,
											class: "text-slate-300 text-[10px]"
										}, "-"))]);
									}), 128)),
									createVNode("td", { class: "px-3 py-2.5 text-center font-mono font-bold text-indigo-900 bg-indigo-50/30 border-r border-slate-100" }, toDisplayString(row.total_score), 1),
									createVNode("td", { class: "px-3 py-2.5 text-center font-mono font-black text-indigo-700 bg-indigo-50/50 border-r border-slate-100" }, toDisplayString(row.average_score), 1),
									createVNode("td", { class: "px-4 py-2.5 text-right space-x-1.5" }, [
										createVNode("button", {
											onClick: ($event) => openStudentReportPreview(row),
											class: "px-2 py-1 text-xs font-semibold text-indigo-600 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-colors",
											title: "Buka Rapor Siswa"
										}, " Rapor ", 8, ["onClick"]),
										createVNode("a", {
											href: reportPdfUrl(row),
											target: "_blank",
											rel: "noopener",
											class: "inline-block px-2 py-1 text-xs font-semibold text-rose-600 bg-rose-50 rounded-lg hover:bg-rose-100 transition-colors",
											title: "Unduh e-Raport PDF"
										}, " PDF ", 8, ["href"]),
										createVNode("button", {
											onClick: ($event) => openRemarkModal(row),
											class: "px-2 py-1 text-xs font-semibold text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors",
											title: "Catatan Wali Kelas"
										}, " Catatan ", 8, ["onClick"])
									])
								]);
							}), 128)), __props.ledgerRows.length === 0 ? (openBlock(), createBlock("tr", { key: 0 }, [createVNode("td", {
								colspan: __props.subjects.length + 5,
								class: "text-center py-10 text-slate-400 text-xs"
							}, " Tidak ada data siswa atau nilai pada rombel dan tahun ajaran ini. ", 8, ["colspan"])])) : createCommentVNode("", true)])])])])])) : createCommentVNode("", true),
							activeTab.value === "students" ? (openBlock(), createBlock("div", {
								key: 2,
								class: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
							}, [(openBlock(true), createBlock(Fragment, null, renderList(__props.ledgerRows, (row) => {
								return openBlock(), createBlock("div", {
									key: row.student_id,
									class: "bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between space-y-4 hover:shadow-md transition-shadow"
								}, [createVNode("div", null, [
									createVNode("div", { class: "flex items-start justify-between gap-2" }, [createVNode("div", null, [createVNode("h4", { class: "font-bold text-slate-800 text-sm" }, toDisplayString(row.name), 1), createVNode("span", { class: "text-[11px] text-slate-400 font-mono" }, "NISN: " + toDisplayString(row.nisn), 1)]), createVNode("span", { class: "px-2.5 py-0.5 rounded-full text-xs font-black bg-indigo-100 text-indigo-800" }, " Rank #" + toDisplayString(row.rank), 1)]),
									createVNode("div", { class: "grid grid-cols-2 gap-2 mt-3 text-xs" }, [createVNode("div", { class: "bg-slate-50 p-2 rounded-xl" }, [createVNode("span", { class: "text-slate-400 block text-[10px]" }, "Nilai Rata-rata"), createVNode("span", { class: "font-black text-slate-800 text-sm" }, toDisplayString(row.average_score), 1)]), createVNode("div", { class: "bg-slate-50 p-2 rounded-xl" }, [createVNode("span", { class: "text-slate-400 block text-[10px]" }, "Ketuntasan Mapel"), createVNode("span", { class: "font-bold text-emerald-600" }, toDisplayString(row.passed_count) + " / " + toDisplayString(row.subject_count) + " Tuntas", 1)])]),
									createVNode("div", { class: "flex items-center gap-3 mt-3 text-xs border-t border-slate-100 pt-2 text-slate-500" }, [
										createVNode("span", null, [createTextVNode("Sakit: "), createVNode("strong", null, toDisplayString(row.remark?.attendance_sick ?? 0), 1)]),
										createVNode("span", null, [createTextVNode("Izin: "), createVNode("strong", null, toDisplayString(row.remark?.attendance_permission ?? 0), 1)]),
										createVNode("span", null, [createTextVNode("Alpa: "), createVNode("strong", { class: "text-rose-600" }, toDisplayString(row.remark?.attendance_unexcused ?? 0), 1)])
									]),
									createVNode("div", { class: "mt-2 text-xs text-slate-600 italic bg-slate-50/70 p-2.5 rounded-xl border border-slate-100 line-clamp-2" }, " \"" + toDisplayString(row.remark?.homeroom_notes || "Belum ada catatan wali kelas.") + "\" ", 1)
								]), createVNode("div", { class: "flex items-center justify-between pt-3 border-t border-slate-100 gap-2" }, [createVNode("button", {
									onClick: ($event) => openRemarkModal(row),
									class: "px-3 py-1.5 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-xl text-xs font-semibold transition-colors"
								}, " ✏️ Catatan Wali ", 8, ["onClick"]), createVNode("button", {
									onClick: ($event) => openStudentReportPreview(row),
									class: "px-4 py-1.5 bg-indigo-600 text-white hover:bg-indigo-700 rounded-xl text-xs font-bold transition-colors shadow-xs flex items-center gap-1"
								}, [createVNode("span", null, "🖨️"), createTextVNode(" Cetak Rapor ")], 8, ["onClick"])])]);
							}), 128))])) : createCommentVNode("", true)
						]),
						isRemarkModalOpen.value ? (openBlock(), createBlock("div", {
							key: 0,
							class: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
						}, [createVNode("div", { class: "bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-150" }, [createVNode("div", { class: "flex items-center justify-between border-b border-slate-100 pb-3" }, [createVNode("div", null, [createVNode("span", { class: "text-[10px] text-slate-400 font-bold uppercase tracking-wider block" }, "Catatan Rapor Siswa"), createVNode("h3", { class: "font-bold text-slate-800 text-base" }, toDisplayString(selectedStudentForRemark.value?.name), 1)]), createVNode("button", {
							onClick: ($event) => isRemarkModalOpen.value = false,
							class: "text-slate-400 hover:text-slate-600"
						}, "✕", 8, ["onClick"])]), createVNode("form", {
							onSubmit: withModifiers(submitRemark, ["prevent"]),
							class: "space-y-4"
						}, [
							createVNode("div", { class: "space-y-2" }, [createVNode("label", { class: "block text-xs font-bold text-slate-700 uppercase tracking-wider" }, " Rekap Kehadiran Semester Ini (Hari) "), createVNode("div", { class: "grid grid-cols-3 gap-3" }, [
								createVNode("div", null, [createVNode("label", { class: "text-[11px] text-slate-500 block mb-1" }, "Sakit (S)"), withDirectives(createVNode("input", {
									"onUpdate:modelValue": ($event) => unref(remarkForm).attendance_sick = $event,
									type: "number",
									min: "0",
									class: "w-full px-3 py-1.5 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
								}, null, 8, ["onUpdate:modelValue"]), [[
									vModelText,
									unref(remarkForm).attendance_sick,
									void 0,
									{ number: true }
								]])]),
								createVNode("div", null, [createVNode("label", { class: "text-[11px] text-slate-500 block mb-1" }, "Izin (I)"), withDirectives(createVNode("input", {
									"onUpdate:modelValue": ($event) => unref(remarkForm).attendance_permission = $event,
									type: "number",
									min: "0",
									class: "w-full px-3 py-1.5 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
								}, null, 8, ["onUpdate:modelValue"]), [[
									vModelText,
									unref(remarkForm).attendance_permission,
									void 0,
									{ number: true }
								]])]),
								createVNode("div", null, [createVNode("label", { class: "text-[11px] text-rose-600 block mb-1" }, "Tanpa Keterangan (A)"), withDirectives(createVNode("input", {
									"onUpdate:modelValue": ($event) => unref(remarkForm).attendance_unexcused = $event,
									type: "number",
									min: "0",
									class: "w-full px-3 py-1.5 border border-rose-300 rounded-xl text-xs focus:ring-2 focus:ring-rose-500 focus:outline-hidden"
								}, null, 8, ["onUpdate:modelValue"]), [[
									vModelText,
									unref(remarkForm).attendance_unexcused,
									void 0,
									{ number: true }
								]])])
							])]),
							createVNode("div", null, [createVNode("label", { class: "block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1" }, " Keputusan Kenaikan / Kelulusan "), withDirectives(createVNode("select", {
								"onUpdate:modelValue": ($event) => unref(remarkForm).promotion_status = $event,
								class: "w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
							}, [
								createVNode("option", { value: "naik_kelas" }, "Naik ke Tingkat Kelas Berikutnya"),
								createVNode("option", { value: "tinggal_kelas" }, "Tinggal di Tingkat Kelas Yang Sama"),
								createVNode("option", { value: "lulus" }, "Lulus dari Satuan Pendidikan"),
								createVNode("option", { value: "belum_lulus" }, "Belum Lulus"),
								createVNode("option", { value: "dalam_proses" }, "Dalam Proses / Semester Ganjil")
							], 8, ["onUpdate:modelValue"]), [[vModelSelect, unref(remarkForm).promotion_status]])]),
							createVNode("div", null, [createVNode("label", { class: "block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1" }, " Catatan Perkembangan Karakter Wali Kelas "), withDirectives(createVNode("textarea", {
								"onUpdate:modelValue": ($event) => unref(remarkForm).homeroom_notes = $event,
								rows: "3",
								class: "w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden",
								placeholder: "Tuliskan motivasi, perkembangan sikap, dan catatan kompetensi siswa..."
							}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(remarkForm).homeroom_notes]])]),
							createVNode("div", { class: "space-y-2 pt-2 border-t border-slate-100" }, [createVNode("div", { class: "flex items-center justify-between" }, [createVNode("label", { class: "text-xs font-bold text-slate-700 uppercase tracking-wider" }, " Kegiatan Ekstrakurikuler "), createVNode("button", {
								type: "button",
								onClick: addEkskul,
								class: "text-xs text-indigo-600 font-bold hover:underline"
							}, " + Tambah Ekskul ")]), (openBlock(true), createBlock(Fragment, null, renderList(unref(remarkForm).extracurriculars, (ekskul, idx) => {
								return openBlock(), createBlock("div", {
									key: idx,
									class: "flex items-center gap-2"
								}, [
									withDirectives(createVNode("input", {
										"onUpdate:modelValue": ($event) => ekskul.name = $event,
										type: "text",
										placeholder: "Nama Ekskul (e.g. Pramuka / Futsal)",
										class: "w-1/3 px-2.5 py-1.5 border border-slate-300 rounded-xl text-xs"
									}, null, 8, ["onUpdate:modelValue"]), [[vModelText, ekskul.name]]),
									withDirectives(createVNode("select", {
										"onUpdate:modelValue": ($event) => ekskul.grade = $event,
										class: "w-20 px-2 py-1.5 border border-slate-300 rounded-xl text-xs font-bold"
									}, [
										createVNode("option", { value: "A" }, "A (Sangat Baik)"),
										createVNode("option", { value: "B" }, "B (Baik)"),
										createVNode("option", { value: "C" }, "C (Cukup)")
									], 8, ["onUpdate:modelValue"]), [[vModelSelect, ekskul.grade]]),
									withDirectives(createVNode("input", {
										"onUpdate:modelValue": ($event) => ekskul.description = $event,
										type: "text",
										placeholder: "Keterangan keaktifan...",
										class: "flex-1 px-2.5 py-1.5 border border-slate-300 rounded-xl text-xs"
									}, null, 8, ["onUpdate:modelValue"]), [[vModelText, ekskul.description]]),
									createVNode("button", {
										type: "button",
										onClick: ($event) => removeEkskul(idx),
										class: "text-rose-500 hover:text-rose-700 text-xs px-2"
									}, " ✕ ", 8, ["onClick"])
								]);
							}), 128))]),
							createVNode("div", { class: "flex justify-end gap-2 pt-3 border-t border-slate-100" }, [createVNode("button", {
								type: "button",
								onClick: ($event) => isRemarkModalOpen.value = false,
								class: "px-4 py-2 border rounded-xl text-xs font-semibold"
							}, " Batal ", 8, ["onClick"]), createVNode("button", {
								type: "submit",
								class: "px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold"
							}, " Simpan Catatan Rapor ")])
						], 32)])])) : createCommentVNode("", true),
						isReportModalOpen.value ? (openBlock(), createBlock("div", {
							key: 1,
							class: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs"
						}, [createVNode("div", { class: "bg-white rounded-3xl max-w-4xl w-full p-6 shadow-2xl space-y-6 max-h-[94vh] overflow-y-auto print:p-0 print:shadow-none print:max-w-none print:w-full" }, [createVNode("div", { class: "flex items-center justify-between border-b border-slate-100 pb-3 print:hidden" }, [createVNode("h3", { class: "font-bold text-slate-800 text-base" }, toDisplayString(printMode.value === "batch" ? "Pratinjau Cetak Massal Rapor 1 Kelas" : `Pratinjau Rapor: ${previewStudent.value?.name}`), 1), createVNode("div", { class: "flex flex-wrap items-center gap-2" }, [createVNode("button", {
							onClick: printDocument,
							class: "px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-sm flex items-center gap-1.5"
						}, [createVNode("span", null, "🖨️"), createTextVNode(" Cetak Sekarang (Print / PDF) ")]), createVNode("button", {
							onClick: ($event) => isReportModalOpen.value = false,
							class: "text-slate-400 hover:text-slate-600 px-2 text-lg"
						}, " ✕ ", 8, ["onClick"])])]), (openBlock(true), createBlock(Fragment, null, renderList(printMode.value === "batch" ? __props.ledgerRows : [previewStudent.value], (st) => {
							return openBlock(), createBlock("div", {
								key: st?.student_id,
								class: "space-y-6 bg-white p-8 border border-slate-200 rounded-2xl print:border-none print:p-0 print:break-after-page"
							}, [
								createVNode("div", { class: "border-b-2 border-slate-900 pb-4 text-center space-y-1" }, [createVNode("div", { class: "flex items-center justify-center gap-3" }, [createVNode("div", { class: "w-12 h-12 bg-indigo-900 text-white rounded-xl flex items-center justify-center font-black text-xl" }, " S "), createVNode("div", null, [
									createVNode("h1", { class: "text-base font-black uppercase tracking-wider text-slate-900" }, " SMK INFORMATIKA TERPADU "),
									createVNode("p", { class: "text-[11px] text-slate-600" }, " NPSN: 20260913 • Akreditasi A (Unggul) • Program Kejuruan Teknologi Informasi "),
									createVNode("p", { class: "text-[10px] text-slate-500" }, " Jl. Pendidikan No. 45, Jakarta Selatan • Telp: (021) 7890-1234 • info@smkinformatika.sch.id ")
								])])]),
								createVNode("div", { class: "text-center space-y-1" }, [createVNode("h2", { class: "text-sm font-black uppercase underline tracking-wide text-slate-900" }, " LAPORAN HASIL BELAJAR PESERTA DIDIK (RAPOR) ")]),
								createVNode("div", { class: "grid grid-cols-2 gap-4 text-xs border border-slate-300 p-3 rounded-lg" }, [createVNode("div", { class: "space-y-1" }, [
									createVNode("div", null, [createTextVNode("Nama Peserta Didik: "), createVNode("strong", null, toDisplayString(st?.name), 1)]),
									createVNode("div", null, [createTextVNode("Nomor Induk / NISN: "), createVNode("strong", null, toDisplayString(st?.nisn), 1)]),
									createVNode("div", null, [createTextVNode("Sekolah: "), createVNode("strong", null, "SMK Informatika Terpadu")])
								]), createVNode("div", { class: "space-y-1 text-right sm:text-left" }, [
									createVNode("div", null, [createTextVNode("Kelas / Rombel: "), createVNode("strong", null, toDisplayString(__props.selectedClassroom?.name), 1)]),
									createVNode("div", null, [createTextVNode("Semester / Tahun: "), createVNode("strong", null, toDisplayString(selectedYearName.value), 1)]),
									createVNode("div", null, [createTextVNode("Peringkat Kelas: "), createVNode("strong", null, "#" + toDisplayString(st?.rank) + " dari " + toDisplayString(__props.ledgerRows.length) + " Siswa", 1)])
								])]),
								createVNode("div", { class: "space-y-2" }, [createVNode("h3", { class: "text-xs font-bold uppercase tracking-wider text-slate-900" }, "A. Nilai Capaian Kompetensi"), createVNode("table", { class: "w-full text-left text-xs border border-slate-300 border-collapse" }, [createVNode("thead", { class: "bg-slate-100 font-bold text-slate-800 uppercase text-[10px]" }, [createVNode("tr", null, [
									createVNode("th", { class: "border border-slate-300 px-2 py-2 text-center w-8" }, "No"),
									createVNode("th", { class: "border border-slate-300 px-3 py-2" }, "Mata Pelajaran"),
									createVNode("th", { class: "border border-slate-300 px-2 py-2 text-center w-12" }, "KKM"),
									createVNode("th", { class: "border border-slate-300 px-2 py-2 text-center w-14" }, "Nilai"),
									createVNode("th", { class: "border border-slate-300 px-2 py-2 text-center w-12" }, "Predikat"),
									createVNode("th", { class: "border border-slate-300 px-3 py-2" }, "Keterangan / Capaian")
								])]), createVNode("tbody", null, [(openBlock(true), createBlock(Fragment, null, renderList(__props.subjects, (sub, idx) => {
									return openBlock(), createBlock("tr", { key: sub.id }, [
										createVNode("td", { class: "border border-slate-300 px-2 py-1.5 text-center" }, toDisplayString(idx + 1), 1),
										createVNode("td", { class: "border border-slate-300 px-3 py-1.5 font-medium" }, toDisplayString(sub.name), 1),
										createVNode("td", { class: "border border-slate-300 px-2 py-1.5 text-center" }, toDisplayString(sub.kkm ?? 75), 1),
										createVNode("td", { class: "border border-slate-300 px-2 py-1.5 text-center font-bold" }, toDisplayString(st?.grades[sub.id]?.overall_score ?? "-"), 1),
										createVNode("td", { class: "border border-slate-300 px-2 py-1.5 text-center font-bold" }, toDisplayString(st?.grades[sub.id]?.letter_grade ?? "-"), 1),
										createVNode("td", { class: "border border-slate-300 px-3 py-1.5 text-[11px] text-slate-600" }, toDisplayString(st?.grades[sub.id]?.is_passed ? "Tuntas mencapai kompetensi standar" : "Perlu pembinaan remedial"), 1)
									]);
								}), 128))])])]),
								createVNode("div", { class: "grid grid-cols-2 gap-4 text-xs" }, [createVNode("div", { class: "space-y-1" }, [createVNode("h3", { class: "font-bold uppercase tracking-wider text-slate-900 text-[11px]" }, "B. Ketidakhadiran"), createVNode("table", { class: "w-full text-xs border border-slate-300 border-collapse" }, [
									createVNode("tr", null, [createVNode("td", { class: "border border-slate-300 px-3 py-1" }, "Sakit (S)"), createVNode("td", { class: "border border-slate-300 px-3 py-1 text-center font-bold" }, toDisplayString(st?.remark?.attendance_sick ?? 0) + " hari", 1)]),
									createVNode("tr", null, [createVNode("td", { class: "border border-slate-300 px-3 py-1" }, "Izin (I)"), createVNode("td", { class: "border border-slate-300 px-3 py-1 text-center font-bold" }, toDisplayString(st?.remark?.attendance_permission ?? 0) + " hari", 1)]),
									createVNode("tr", null, [createVNode("td", { class: "border border-slate-300 px-3 py-1" }, "Tanpa Keterangan (A)"), createVNode("td", { class: "border border-slate-300 px-3 py-1 text-center font-bold" }, toDisplayString(st?.remark?.attendance_unexcused ?? 0) + " hari", 1)])
								])]), createVNode("div", { class: "space-y-1" }, [createVNode("h3", { class: "font-bold uppercase tracking-wider text-slate-900 text-[11px]" }, "C. Ekstrakurikuler"), createVNode("table", { class: "w-full text-xs border border-slate-300 border-collapse" }, [createVNode("thead", null, [createVNode("tr", { class: "bg-slate-50 text-[10px]" }, [createVNode("th", { class: "border border-slate-300 px-2 py-1" }, "Kegiatan"), createVNode("th", { class: "border border-slate-300 px-2 py-1 text-center" }, "Nilai")])]), createVNode("tbody", null, [(openBlock(true), createBlock(Fragment, null, renderList(st?.remark?.extracurriculars || [{
									name: "Pramuka Wajib",
									grade: "A"
								}], (ex, eIdx) => {
									return openBlock(), createBlock("tr", { key: eIdx }, [createVNode("td", { class: "border border-slate-300 px-2 py-1" }, toDisplayString(ex.name), 1), createVNode("td", { class: "border border-slate-300 px-2 py-1 text-center font-bold" }, toDisplayString(ex.grade), 1)]);
								}), 128))])])])]),
								createVNode("div", { class: "space-y-2 text-xs border border-slate-300 p-3 rounded-lg" }, [createVNode("div", null, [createVNode("span", { class: "font-bold uppercase tracking-wider block text-[10px] text-slate-700" }, "Catatan Wali Kelas:"), createVNode("p", { class: "italic text-slate-800 mt-0.5" }, " \"" + toDisplayString(st?.remark?.homeroom_notes || "Tingkatkan terus kedisiplinan dan prestasi belajarmu!") + "\" ", 1)]), createVNode("div", { class: "border-t border-slate-200 pt-2 font-bold text-slate-900" }, [createTextVNode(" Keputusan: "), createVNode("span", { class: "text-indigo-700 underline uppercase" }, toDisplayString(st?.remark?.promotion_status ? st.remark.promotion_status.replace("_", " ") : "Dalam Proses"), 1)])]),
								createVNode("div", { class: "grid grid-cols-3 gap-4 text-xs pt-4 text-center" }, [
									createVNode("div", null, [
										createVNode("div", null, "Orang Tua / Wali Murid"),
										createVNode("div", { class: "h-16" }),
										createVNode("div", { class: "border-b border-slate-400 w-32 mx-auto" }),
										createVNode("div", { class: "text-[10px] text-slate-500 mt-1" }, "Tanda Tangan & Nama")
									]),
									createVNode("div", null, [
										createVNode("div", null, "Wali Kelas"),
										createVNode("div", { class: "h-16" }),
										createVNode("div", { class: "border-b border-slate-400 w-36 mx-auto font-bold" }, "Dra. Hj. Siti Rohmah, M.Pd"),
										createVNode("div", { class: "text-[10px] text-slate-500 mt-1" }, "NIP. 19780412 200501 2 003")
									]),
									createVNode("div", null, [
										createVNode("div", null, "Kepala Sekolah"),
										createVNode("div", { class: "h-16" }),
										createVNode("div", { class: "border-b border-slate-400 w-40 mx-auto font-bold" }, "Dr. H. Bambang Sudarmono, M.Pd"),
										createVNode("div", { class: "text-[10px] text-slate-500 mt-1" }, "NIP. 19680315 199303 1 004")
									])
								])
							]);
						}), 128))])])) : createCommentVNode("", true)
					];
				}),
				_: 1
			}, _parent));
			_push(`<!--]-->`);
		};
	}
};
var _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Academic/Reports/Index.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
