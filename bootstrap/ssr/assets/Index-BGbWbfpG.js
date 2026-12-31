import { computed, ref, unref, useSSRContext, watch } from "vue";
import { ssrIncludeBooleanAttr, ssrInterpolate, ssrLooseContain, ssrLooseEqual, ssrRenderAttr, ssrRenderClass, ssrRenderComponent, ssrRenderList, ssrRenderStyle } from "vue/server-renderer";
import { Head, Link, useForm, usePage } from "@inertiajs/vue3";
import { t as _sfc_main$1 } from "./Sidebar-sUaArL0x.js";
// resources/js/Pages/Academic/Journals/Index.vue
var _sfc_main = {
	__name: "Index",
	__ssrInlineRender: true,
	props: {
		journals: Object,
		todaySchedules: Array,
		classrooms: Array,
		subjects: Array,
		gradeLevels: {
			type: Array,
			default: () => []
		},
		teachers: Array,
		academicYears: Array,
		activeYear: Object,
		curriculumOutcomes: {
			type: Array,
			default: () => []
		},
		learningObjectives: {
			type: Array,
			default: () => []
		},
		learningMaterials: {
			type: Array,
			default: () => []
		},
		attendanceSnapshots: {
			type: Object,
			default: () => ({})
		},
		nextMeetingSuggestions: {
			type: Object,
			default: () => ({})
		},
		isTeacherOnly: Boolean,
		teachingAssignments: {
			type: Object,
			default: () => ({})
		},
		filters: Object,
		stats: Object
	},
	setup(__props) {
		const props = __props;
		const page = usePage();
		const activeTab = ref("journals");
		const filterForm = ref({
			teacher_user_id: props.filters?.teacher_user_id || "",
			classroom_id: props.filters?.classroom_id || "",
			subject_id: props.filters?.subject_id || "",
			date_from: props.filters?.date_from || "",
			date_to: props.filters?.date_to || "",
			search: props.filters?.search || ""
		});
		const curriculumFilter = ref({
			subject_id: props.subjects?.[0]?.id || "",
			grade_level_id: "",
			semester: props.activeYear?.semester || "ganjil",
			phase: ""
		});
		const filteredOutcomes = computed(() => {
			return (props.curriculumOutcomes || []).filter((cp) => {
				if (curriculumFilter.value.subject_id && Number(cp.subject_id) !== Number(curriculumFilter.value.subject_id)) return false;
				if (curriculumFilter.value.phase && cp.phase !== curriculumFilter.value.phase) return false;
				return true;
			});
		});
		const filteredObjectives = computed(() => {
			return (props.learningObjectives || []).filter((tp) => {
				if (curriculumFilter.value.subject_id && Number(tp.subject_id) !== Number(curriculumFilter.value.subject_id)) return false;
				if (curriculumFilter.value.grade_level_id && Number(tp.grade_level_id) !== Number(curriculumFilter.value.grade_level_id)) return false;
				if (curriculumFilter.value.semester && tp.semester !== curriculumFilter.value.semester) return false;
				return true;
			});
		});
		const atpProgressSummary = computed(() => {
			const groups = /* @__PURE__ */ new Map();
			for (const tp of props.learningObjectives || []) {
				const key = `${tp.subject_id}-${tp.grade_level_id || "all"}-${tp.semester}`;
				if (!groups.has(key)) groups.set(key, {
					key,
					subject_id: tp.subject_id,
					subject_name: tp.subject_name,
					grade_level_id: tp.grade_level_id,
					grade_level_name: tp.grade_level_name,
					semester: tp.semester,
					total_tp: 0,
					completed_tp: 0,
					target_jp: 0,
					realized_jp: 0
				});
				const g = groups.get(key);
				g.total_tp += 1;
				if (tp.taught_count > 0) g.completed_tp += 1;
				g.target_jp += Number(tp.jp_allocation || 0);
				g.realized_jp += Number(tp.realized_jp || 0);
			}
			return Array.from(groups.values()).map((g) => ({
				...g,
				tp_percentage: g.total_tp > 0 ? Math.round(g.completed_tp / g.total_tp * 100) : 0,
				jp_percentage: g.target_jp > 0 ? Math.min(100, Math.round(g.realized_jp / g.target_jp * 100)) : 0
			}));
		});
		const showModal = ref(false);
		const isEditing = ref(false);
		ref(null);
		const showAllObjectivesInModal = ref(false);
		const showDetailModal = ref(false);
		const detailItem = ref(null);
		const showOutcomeModal = ref(false);
		const isEditingOutcome = ref(false);
		ref(null);
		const showObjectiveModal = ref(false);
		const isEditingObjective = ref(false);
		ref(null);
		const methodSuggestions = [
			"Ceramah Interaktif",
			"Diskusi Kelompok",
			"Praktikum / Eksperimen",
			"Problem Based Learning (PBL)",
			"Project Based Learning (PjBL)",
			"Tanya Jawab & Drill Soal",
			"Penugasan Portofolio",
			"Demonstrasi & Presentasi"
		];
		const phases = [
			"A",
			"B",
			"C",
			"D",
			"E",
			"F"
		];
		const todayDateString = (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
		const form = useForm({
			academic_year_id: props.activeYear?.id || (props.academicYears[0]?.id ?? ""),
			classroom_id: "",
			subject_id: "",
			teacher_user_id: props.filters?.teacher_user_id || page.props.auth?.user?.id || "",
			lesson_schedule_id: null,
			learning_material_id: "",
			date: todayDateString,
			time_slot: "",
			meeting_number: 1,
			jp_count: 2,
			topic_title: "",
			teaching_method: "Ceramah Interaktif",
			learning_activity: "",
			assessment_type: "formatif",
			kktp_status: "tuntas",
			class_notes: "",
			teacher_reflection: "",
			attendance_present: 0,
			attendance_sick: 0,
			attendance_permission: 0,
			attendance_absent: 0,
			status: "terlaksana",
			substitute_teacher_name: "",
			learning_objective_ids: []
		});
		const outcomeForm = useForm({
			subject_id: props.subjects?.[0]?.id || "",
			phase: "E",
			code: "",
			element: "",
			description: ""
		});
		const objectiveForm = useForm({
			curriculum_outcome_id: "",
			academic_year_id: props.activeYear?.id || "",
			subject_id: props.subjects?.[0]?.id || "",
			grade_level_id: props.gradeLevels?.[0]?.id || "",
			semester: props.activeYear?.semester || "ganjil",
			code: "",
			description: "",
			kktp_criteria: "",
			sequence_order: "",
			jp_allocation: 2
		});
		const selectedClassroom = computed(() => (props.classrooms || []).find((c) => Number(c.id) === Number(form.classroom_id)) || null);
		const availableSubjects = computed(() => {
			if (!props.isTeacherOnly || !form.classroom_id || !props.teachingAssignments) return props.subjects;
			const allowedSubjectIds = props.teachingAssignments[form.classroom_id];
			if (!allowedSubjectIds || allowedSubjectIds.length === 0) return props.subjects;
			return props.subjects.filter((s) => allowedSubjectIds.includes(s.id));
		});
		const modalObjectives = computed(() => {
			if (!form.subject_id) return [];
			const targetGradeId = selectedClassroom.value?.grade_level_id;
			return (props.learningObjectives || []).filter((tp) => {
				if (Number(tp.subject_id) !== Number(form.subject_id)) return false;
				if (showAllObjectivesInModal.value) return true;
				if (targetGradeId && tp.grade_level_id && Number(tp.grade_level_id) !== Number(targetGradeId)) return false;
				return true;
			});
		});
		const selectedOutcomesPreview = computed(() => {
			const seen = /* @__PURE__ */ new Map();
			for (const id of form.learning_objective_ids) {
				const tp = (props.learningObjectives || []).find((o) => Number(o.id) === Number(id));
				if (tp && tp.cp_code && !seen.has(tp.cp_code)) seen.set(tp.cp_code, {
					code: tp.cp_code,
					phase: tp.cp_phase,
					element: tp.cp_element,
					description: tp.cp_description
				});
			}
			return Array.from(seen.values());
		});
		const availableMaterials = computed(() => {
			return (props.learningMaterials || []).filter((m) => {
				if (form.subject_id && Number(m.subject_id) !== Number(form.subject_id)) return false;
				if (form.classroom_id && m.classroom_id && Number(m.classroom_id) !== Number(form.classroom_id)) return false;
				return true;
			});
		});
		const outcomesForObjectiveForm = computed(() => {
			if (!objectiveForm.subject_id) return props.curriculumOutcomes || [];
			return (props.curriculumOutcomes || []).filter((cp) => Number(cp.subject_id) === Number(objectiveForm.subject_id));
		});
		const applyAttendanceForClassroom = (classroomId, scheduleSummary = null) => {
			if (scheduleSummary) {
				form.attendance_present = scheduleSummary.present;
				form.attendance_sick = scheduleSummary.sick;
				form.attendance_permission = scheduleSummary.permission;
				form.attendance_absent = scheduleSummary.absent;
				return;
			}
			const snap = props.attendanceSnapshots?.[String(classroomId)];
			if (snap) {
				form.attendance_present = snap.present;
				form.attendance_sick = snap.sick;
				form.attendance_permission = snap.permission;
				form.attendance_absent = snap.absent;
				return;
			}
			const cls = (props.classrooms || []).find((c) => Number(c.id) === Number(classroomId));
			form.attendance_present = cls?.students_count || 0;
			form.attendance_sick = 0;
			form.attendance_permission = 0;
			form.attendance_absent = 0;
		};
		const syncMeetingSuggestion = () => {
			if (isEditing.value || !form.classroom_id || !form.subject_id) return;
			const key = `${form.classroom_id}-${form.subject_id}`;
			form.meeting_number = props.nextMeetingSuggestions?.[key] || 1;
		};
		watch(() => form.classroom_id, (newClassId) => {
			if (!newClassId || isEditing.value) return;
			if (props.isTeacherOnly && props.teachingAssignments) {
				const allowed = props.teachingAssignments[newClassId] || [];
				if (allowed.length > 0 && !allowed.includes(form.subject_id)) form.subject_id = allowed[0];
			}
			if (!form.lesson_schedule_id) applyAttendanceForClassroom(newClassId);
			syncMeetingSuggestion();
		});
		watch(() => form.subject_id, () => {
			if (!isEditing.value) syncMeetingSuggestion();
		});
		const getStatusBadge = (status) => {
			switch (status) {
				case "terlaksana": return {
					label: "Terlaksana",
					class: "bg-emerald-50 text-emerald-700 border-emerald-200"
				};
				case "daring": return {
					label: "Daring / Online",
					class: "bg-sky-50 text-sky-700 border-sky-200"
				};
				case "tugas_mandiri": return {
					label: "Tugas Mandiri",
					class: "bg-amber-50 text-amber-700 border-amber-200"
				};
				case "pengganti": return {
					label: "Guru Pengganti",
					class: "bg-purple-50 text-purple-700 border-purple-200"
				};
				default: return {
					label: status,
					class: "bg-slate-100 text-slate-700 border-slate-200"
				};
			}
		};
		const getAssessmentLabel = (type) => {
			switch (type) {
				case "diagnostik": return "Asesmen Diagnostik";
				case "formatif": return "Asesmen Formatif";
				case "sumatif": return "Asesmen Sumatif";
				default: return "Tanpa Asesmen";
			}
		};
		const getKktpBadge = (status) => {
			switch (status) {
				case "tuntas": return {
					label: "Tuntas KKTP",
					class: "bg-emerald-50 text-emerald-700 border-emerald-200"
				};
				case "perlu_pendampingan": return {
					label: "Perlu Penguatan",
					class: "bg-amber-50 text-amber-700 border-amber-200"
				};
				case "remedial": return {
					label: "Perlu Remedial",
					class: "bg-rose-50 text-rose-700 border-rose-200"
				};
				default: return {
					label: "Belum Diisi",
					class: "bg-slate-50 text-slate-600 border-slate-200"
				};
			}
		};
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push(ssrRenderComponent(unref(Head), { title: "Jurnal Mengajar & CP/TP/ATP - Portal Sekolah" }, null, _parent));
			_push(`<div class="min-h-screen bg-slate-50 font-sans text-slate-800 flex">`);
			_push(ssrRenderComponent(_sfc_main$1, { sectionTitle: "Operasional Sekolah" }, null, _parent));
			_push(`<div class="${ssrRenderClass(["flex-1 lg:pl-64 flex flex-col min-w-0 pt-14 lg:pt-0 print:pt-0", _ctx.$page.props.auth?.user?.isTeacher ? "pb-20 lg:pb-0 print:pb-0" : ""])}"><header class="no-print h-auto min-h-16 py-2.5 border-b border-slate-200 bg-white sticky top-14 lg:top-0 z-20 lg:z-30 px-4 sm:px-6 flex flex-wrap items-center justify-between gap-3 shadow-sm"><div class="flex items-center gap-3 min-w-0"><div class="p-2 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100 shrink-0"><svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg></div><div class="min-w-0"><h1 class="font-bold text-base sm:text-lg text-slate-900 leading-tight truncate">Jurnal Mengajar &amp; Kurikulum (CP / TP / ATP)</h1><p class="text-xs text-slate-500 hidden sm:block">Dokumentasi KBM harian terhubung Alur Tujuan Pembelajaran, asesmen KKTP, &amp; supervisi akademik</p></div></div><div class="flex flex-wrap items-center gap-2 shrink-0">`);
			if (activeTab.value === "journals") _push(`<button class="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-2 transition shadow-sm"><svg class="w-4 h-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"></path></svg><span class="hidden sm:inline">Cetak Jurnal</span></button>`);
			else _push(`<!---->`);
			if (activeTab.value === "curriculum") _push(`<button class="px-3.5 py-2 rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold transition shadow-sm"> + Tambah CP </button>`);
			else _push(`<!---->`);
			if (activeTab.value === "curriculum") _push(`<button class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm transition"> + Tambah TP ke ATP </button>`);
			else _push(`<button class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm flex items-center gap-1.5 transition"><svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg><span>Tulis Jurnal</span></button>`);
			_push(`</div></header>`);
			if (_ctx.$page.props.flash?.status) _push(`<div class="no-print mx-6 mt-5 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center gap-2 text-sm shadow-sm"><svg class="w-5 h-5 text-emerald-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg><span class="font-medium">${ssrInterpolate(_ctx.$page.props.flash.status)}</span></div>`);
			else _push(`<!---->`);
			_push(`<div class="only-print p-6 border-b border-black text-black"><div class="text-center pb-4"><h2 class="text-xl font-bold uppercase tracking-wider">JURNAL MENGAJAR GURU &amp; PENCAPAIAN TP/ATP</h2><p class="text-sm font-semibold">TAHUN AJARAN ${ssrInterpolate(__props.activeYear?.name || "-")}</p><p class="text-xs text-gray-600">Dokumen Portofolio KBM Kurikulum Merdeka &amp; Bukti Fisik Supervisi Akademik</p></div><div class="grid grid-cols-2 text-xs py-2 border-t border-b border-gray-400 mt-2"><div><p><span class="font-semibold">Guru Pengajar:</span> ${ssrInterpolate(__props.filters?.teacher_user_id ? __props.teachers.find((t) => t.id === __props.filters.teacher_user_id)?.name || "Semua Guru" : "Semua Guru")}</p><p><span class="font-semibold">Kelas / Rombel:</span> ${ssrInterpolate(__props.filters?.classroom_id ? __props.classrooms.find((c) => c.id === __props.filters.classroom_id)?.name || "Semua Kelas" : "Semua Kelas")}</p></div><div class="text-right"><p><span class="font-semibold">Mata Pelajaran:</span> ${ssrInterpolate(__props.filters?.subject_id ? __props.subjects.find((s) => s.id === __props.filters.subject_id)?.name || "Semua Mapel" : "Semua Mapel")}</p><p><span class="font-semibold">Tanggal Cetak:</span> ${ssrInterpolate((/* @__PURE__ */ new Date()).toLocaleDateString("id-ID", {
				day: "numeric",
				month: "long",
				year: "numeric"
			}))}</p></div></div></div><main class="p-6 space-y-6 flex-1 max-w-7xl mx-auto w-full"><div class="no-print grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"><div class="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm flex items-center gap-3.5"><div class="p-3 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100"><svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path></svg></div><div><p class="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Total Jurnal KBM</p><h3 class="text-2xl font-black text-slate-900 mt-0.5">${ssrInterpolate(__props.stats?.total_journals || 0)}</h3><p class="text-[11px] text-slate-400">Bulan ini: ${ssrInterpolate(__props.stats?.this_month || 0)} catatan</p></div></div><div class="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm flex items-center gap-3.5"><div class="p-3 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100"><svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg></div><div><p class="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Supervisi Diverifikasi</p><h3 class="text-2xl font-black text-emerald-600 mt-0.5">${ssrInterpolate(__props.stats?.verified_count || 0)}</h3><p class="text-[11px] text-slate-400">Disetujui Kepsek / Kurikulum</p></div></div><div class="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm flex items-center gap-3.5"><div class="p-3 rounded-xl bg-blue-50 text-blue-600 border border-blue-100"><svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg></div><div><p class="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Bank CP &amp; TP (ATP)</p><h3 class="text-2xl font-black text-blue-600 mt-0.5">${ssrInterpolate(__props.stats?.total_tp || 0)} <span class="text-xs font-semibold text-slate-400">TP</span></h3><p class="text-[11px] text-slate-400">${ssrInterpolate(__props.stats?.total_cp || 0)} Capaian Pembelajaran</p></div></div><div class="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm flex items-center gap-3.5"><div class="p-3 rounded-xl bg-amber-50 text-amber-600 border border-amber-100"><svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg></div><div><p class="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Ketercapaian ATP</p><h3 class="text-2xl font-black text-amber-600 mt-0.5">${ssrInterpolate(__props.stats?.total_tp ? Math.round((__props.stats?.completed_tp || 0) / __props.stats.total_tp * 100) : 0)}% </h3><p class="text-[11px] text-slate-400">${ssrInterpolate(__props.stats?.completed_tp || 0)} dari ${ssrInterpolate(__props.stats?.total_tp || 0)} TP diajarkan</p></div></div></div><div class="no-print flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3"><button type="button" class="${ssrRenderClass(["px-4 py-2 rounded-xl text-xs font-bold transition shadow-sm", activeTab.value === "journals" ? "bg-indigo-600 text-white" : "bg-white text-slate-600 hover:text-slate-900 border border-slate-200"])}"> Jurnal Mengajar Harian (${ssrInterpolate(__props.journals.total || 0)}) </button><button type="button" class="${ssrRenderClass(["px-4 py-2 rounded-xl text-xs font-bold transition shadow-sm", activeTab.value === "curriculum" ? "bg-indigo-600 text-white" : "bg-white text-slate-600 hover:text-slate-900 border border-slate-200"])}"> Bank CP, TP &amp; ATP (${ssrInterpolate(__props.learningObjectives.length)}) </button><button type="button" class="${ssrRenderClass(["px-4 py-2 rounded-xl text-xs font-bold transition shadow-sm", activeTab.value === "progress" ? "bg-indigo-600 text-white" : "bg-white text-slate-600 hover:text-slate-900 border border-slate-200"])}"> Rekap Progres ATP (${ssrInterpolate(atpProgressSummary.value.length)}) </button></div><div class="space-y-6" style="${ssrRenderStyle(activeTab.value === "journals" ? null : { display: "none" })}">`);
			if (__props.todaySchedules && __props.todaySchedules.length > 0) {
				_push(`<div class="no-print p-5 rounded-2xl bg-white border border-indigo-200 shadow-sm"><div class="flex flex-wrap items-center justify-between gap-2 mb-3.5"><div class="flex items-center gap-2"><span class="relative flex h-2.5 w-2.5"><span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span><span class="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span></span><h3 class="text-sm font-bold text-slate-900">Jadwal Mengajar Hari Ini</h3><span class="text-xs text-slate-500">(${ssrInterpolate(__props.todaySchedules.length)} sesi pelajaran)</span></div><span class="text-xs text-indigo-600 font-semibold">Klik &quot;+ Isi Jurnal&quot; untuk mengisi otomatis dengan presensi &amp; pertemuan ke-</span></div><div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3"><!--[-->`);
				ssrRenderList(__props.todaySchedules, (sch) => {
					_push(`<div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 hover:border-indigo-300 transition flex items-center justify-between gap-3"><div class="space-y-1 min-w-0"><div class="flex items-center gap-2 flex-wrap"><span class="px-2 py-0.5 rounded-md text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">${ssrInterpolate(sch.classroom_name)}</span><span class="text-xs font-bold text-slate-800 truncate">${ssrInterpolate(sch.subject_name)}</span></div><div class="text-[11px] text-slate-500 flex items-center gap-2 flex-wrap"><span>${ssrInterpolate(sch.time_slot || "Jam KBM")}</span>`);
					if (sch.room) _push(`<span class="text-slate-400">• ${ssrInterpolate(sch.room)}</span>`);
					else _push(`<!---->`);
					_push(`</div></div><div class="shrink-0">`);
					if (sch.already_filled) _push(`<span class="px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1"><svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg><span>Terisi</span></span>`);
					else _push(`<button class="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm transition"> + Isi Jurnal </button>`);
					_push(`</div></div>`);
				});
				_push(`<!--]--></div></div>`);
			} else _push(`<!---->`);
			_push(`<div class="no-print p-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm space-y-3"><div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">`);
			if (!__props.isTeacherOnly) {
				_push(`<div><label class="block text-[11px] font-semibold text-slate-500 mb-1">Guru Pengajar</label><select class="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white"><option value=""${ssrIncludeBooleanAttr(Array.isArray(filterForm.value.teacher_user_id) ? ssrLooseContain(filterForm.value.teacher_user_id, "") : ssrLooseEqual(filterForm.value.teacher_user_id, "")) ? " selected" : ""}>Semua Guru</option><!--[-->`);
				ssrRenderList(__props.teachers, (t) => {
					_push(`<option${ssrRenderAttr("value", t.id)}${ssrIncludeBooleanAttr(Array.isArray(filterForm.value.teacher_user_id) ? ssrLooseContain(filterForm.value.teacher_user_id, t.id) : ssrLooseEqual(filterForm.value.teacher_user_id, t.id)) ? " selected" : ""}>${ssrInterpolate(t.name)}</option>`);
				});
				_push(`<!--]--></select></div>`);
			} else _push(`<!---->`);
			_push(`<div><label class="block text-[11px] font-semibold text-slate-500 mb-1">Kelas</label><select class="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white"><option value=""${ssrIncludeBooleanAttr(Array.isArray(filterForm.value.classroom_id) ? ssrLooseContain(filterForm.value.classroom_id, "") : ssrLooseEqual(filterForm.value.classroom_id, "")) ? " selected" : ""}>Semua Kelas</option><!--[-->`);
			ssrRenderList(__props.classrooms, (c) => {
				_push(`<option${ssrRenderAttr("value", c.id)}${ssrIncludeBooleanAttr(Array.isArray(filterForm.value.classroom_id) ? ssrLooseContain(filterForm.value.classroom_id, c.id) : ssrLooseEqual(filterForm.value.classroom_id, c.id)) ? " selected" : ""}>${ssrInterpolate(c.name)}</option>`);
			});
			_push(`<!--]--></select></div><div><label class="block text-[11px] font-semibold text-slate-500 mb-1">Mata Pelajaran</label><select class="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white"><option value=""${ssrIncludeBooleanAttr(Array.isArray(filterForm.value.subject_id) ? ssrLooseContain(filterForm.value.subject_id, "") : ssrLooseEqual(filterForm.value.subject_id, "")) ? " selected" : ""}>Semua Mapel</option><!--[-->`);
			ssrRenderList(__props.subjects, (s) => {
				_push(`<option${ssrRenderAttr("value", s.id)}${ssrIncludeBooleanAttr(Array.isArray(filterForm.value.subject_id) ? ssrLooseContain(filterForm.value.subject_id, s.id) : ssrLooseEqual(filterForm.value.subject_id, s.id)) ? " selected" : ""}>${ssrInterpolate(s.name)}</option>`);
			});
			_push(`<!--]--></select></div><div><label class="block text-[11px] font-semibold text-slate-500 mb-1">Dari Tanggal</label><input type="date"${ssrRenderAttr("value", filterForm.value.date_from)} class="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white"></div><div><label class="block text-[11px] font-semibold text-slate-500 mb-1">Sampai Tanggal</label><input type="date"${ssrRenderAttr("value", filterForm.value.date_to)} class="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white"></div><div><label class="block text-[11px] font-semibold text-slate-500 mb-1">Cari Materi / Kode TP</label><input type="text"${ssrRenderAttr("value", filterForm.value.search)} placeholder="Contoh: TP.10.1 atau SPLDV..." class="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white"></div></div><div class="flex items-center justify-end gap-2 pt-1"><button class="px-3.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-xs font-semibold transition"> Reset </button><button class="px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm"><svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg><span>Terapkan Filter</span></button></div></div><div class="rounded-2xl border border-slate-200/80 bg-white shadow-sm overflow-hidden print:border-black print:shadow-none"><div class="overflow-x-auto"><table class="w-full text-left text-xs text-slate-700 print:text-black"><thead class="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500 print:bg-gray-100 print:text-black print:border-black"><tr><th class="px-4 py-3 font-bold">Tgl, Jam &amp; Pert.</th><th class="px-4 py-3 font-bold">Kelas &amp; Mapel</th>`);
			if (!__props.isTeacherOnly) _push(`<th class="px-4 py-3 font-bold">Guru Pengajar</th>`);
			else _push(`<!---->`);
			_push(`<th class="px-4 py-3 font-bold">CP / TP (ATP), Materi &amp; Aktivitas</th><th class="px-4 py-3 font-bold text-center">Presensi</th><th class="px-4 py-3 font-bold text-center">Status &amp; KKTP</th><th class="px-4 py-3 font-bold text-center">Supervisi</th><th class="no-print px-4 py-3 font-bold text-right">Aksi</th></tr></thead><tbody class="divide-y divide-slate-100 print:divide-black"><!--[-->`);
			ssrRenderList(__props.journals.data, (j) => {
				_push(`<tr class="hover:bg-slate-50/80 transition print:hover:bg-transparent align-top"><td class="px-4 py-3.5 whitespace-nowrap"><div class="font-bold text-slate-900 print:text-black">${ssrInterpolate(j.date_formatted)}</div><div class="text-[11px] text-slate-500 print:text-gray-700 mt-0.5">${ssrInterpolate(j.time_slot)}</div><div class="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200 print:border-black">`);
				if (j.meeting_number) _push(`<span>Pert. #${ssrInterpolate(j.meeting_number)} • </span>`);
				else _push(`<!---->`);
				_push(`<span>${ssrInterpolate(j.jp_count || 2)} JP</span></div></td><td class="px-4 py-3.5"><span class="px-2 py-0.5 rounded-md text-[11px] font-bold bg-indigo-50 border border-indigo-200 text-indigo-700 print:border-black print:text-black print:bg-white">${ssrInterpolate(j.classroom_name)}</span><div class="font-semibold text-slate-900 mt-1.5 print:text-black">${ssrInterpolate(j.subject_name)}</div></td>`);
				if (!__props.isTeacherOnly) {
					_push(`<td class="px-4 py-3.5 whitespace-nowrap"><div class="font-semibold text-slate-800 print:text-black">${ssrInterpolate(j.teacher_name)}</div>`);
					if (j.status === "pengganti") _push(`<div class="text-[11px] text-purple-600 mt-0.5"> Pengganti: ${ssrInterpolate(j.substitute_teacher_name || "-")}</div>`);
					else _push(`<!---->`);
					_push(`</td>`);
				} else _push(`<!---->`);
				_push(`<td class="px-4 py-3.5 max-w-md">`);
				if (j.objectives && j.objectives.length > 0) {
					_push(`<div class="flex flex-wrap gap-1.5 mb-1.5"><!--[-->`);
					ssrRenderList(j.objectives, (obj) => {
						_push(`<span${ssrRenderAttr("title", obj.description)} class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200 print:border-black print:text-black print:bg-white"><span>${ssrInterpolate(obj.code)}</span>`);
						if (obj.cp_phase) _push(`<span class="text-blue-500 print:text-black">(Fase ${ssrInterpolate(obj.cp_phase)})</span>`);
						else _push(`<!---->`);
						_push(`</span>`);
					});
					_push(`<!--]--></div>`);
				} else _push(`<!---->`);
				_push(`<div class="font-bold text-slate-900 print:text-black">${ssrInterpolate(j.topic_title)}</div><div class="flex flex-wrap items-center gap-1.5 mt-1"><span class="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100 print:border-gray-400 print:text-black">${ssrInterpolate(j.teaching_method)}</span>`);
				if (j.learning_material_title) _push(`<span class="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 text-slate-700 border border-slate-200"> Modul: ${ssrInterpolate(j.learning_material_title)}</span>`);
				else _push(`<!---->`);
				_push(`</div><p class="text-[11px] text-slate-600 line-clamp-2 mt-1.5 print:line-clamp-none print:text-black">${ssrInterpolate(j.learning_activity)}</p>`);
				if (j.teacher_reflection) _push(`<p class="text-[10px] text-indigo-700 mt-1 bg-indigo-50/70 px-2 py-1 rounded border border-indigo-100 print:bg-white print:border-gray-400 print:text-black"><strong>Refleksi:</strong> ${ssrInterpolate(j.teacher_reflection)}</p>`);
				else _push(`<!---->`);
				if (j.class_notes && j.class_notes !== "-") _push(`<p class="text-[10px] text-amber-700 mt-1 italic print:text-gray-700"> Catatan: ${ssrInterpolate(j.class_notes)}</p>`);
				else _push(`<!---->`);
				_push(`</td><td class="px-4 py-3.5 whitespace-nowrap text-center"><div class="flex items-center justify-center gap-1"><span class="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200" title="Hadir"> H: ${ssrInterpolate(j.attendance_present)}</span><span class="px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200" title="Sakit"> S: ${ssrInterpolate(j.attendance_sick)}</span><span class="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200" title="Izin"> I: ${ssrInterpolate(j.attendance_permission)}</span><span class="px-1.5 py-0.5 rounded text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200" title="Alpa"> A: ${ssrInterpolate(j.attendance_absent)}</span></div></td><td class="px-4 py-3.5 whitespace-nowrap text-center space-y-1"><div><span class="${ssrRenderClass(["px-2.5 py-0.5 rounded-full text-[10px] font-bold border", getStatusBadge(j.status).class])}">${ssrInterpolate(getStatusBadge(j.status).label)}</span></div>`);
				if (j.assessment_type && j.assessment_type !== "none") _push(`<div class="text-[10px] text-slate-500">${ssrInterpolate(getAssessmentLabel(j.assessment_type))}</div>`);
				else _push(`<!---->`);
				_push(`<div><span class="${ssrRenderClass(["px-2 py-0.5 rounded-md text-[10px] font-semibold border", getKktpBadge(j.kktp_status).class])}">${ssrInterpolate(getKktpBadge(j.kktp_status).label)}</span></div></td><td class="px-4 py-3.5 whitespace-nowrap text-center">`);
				if (j.is_verified) _push(`<div><span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 inline-flex items-center gap-1"><svg class="w-3 h-3 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg><span>Verified</span></span><p class="text-[10px] text-slate-500 mt-0.5">${ssrInterpolate(j.verified_by_name)}</p></div>`);
				else {
					_push(`<div>`);
					if (!__props.isTeacherOnly) _push(`<button class="no-print px-2.5 py-1 rounded-lg text-[10px] font-bold bg-blue-50 hover:bg-blue-600 text-blue-700 hover:text-white border border-blue-200 transition"> Verifikasi </button>`);
					else _push(`<span class="text-[10px] text-slate-400 italic">Menunggu</span>`);
					_push(`</div>`);
				}
				_push(`</td><td class="no-print px-4 py-3.5 whitespace-nowrap text-right"><div class="flex items-center justify-end gap-1"><button class="p-1.5 rounded-lg text-slate-500 hover:text-indigo-700 hover:bg-indigo-50 transition" title="Lihat Detail"><svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path></svg></button><button class="p-1.5 rounded-lg text-amber-600 hover:text-amber-700 hover:bg-amber-50 transition" title="Edit Jurnal"><svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg></button><button class="p-1.5 rounded-lg text-rose-600 hover:text-rose-700 hover:bg-rose-50 transition" title="Hapus Jurnal"><svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg></button></div></td></tr>`);
			});
			_push(`<!--]-->`);
			if (!__props.journals.data || __props.journals.data.length === 0) _push(`<tr><td${ssrRenderAttr("colspan", __props.isTeacherOnly ? 7 : 8)} class="text-center py-12 text-slate-400"><div class="flex flex-col items-center justify-center gap-2"><svg class="w-10 h-10 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg><p class="text-sm font-medium text-slate-500">Belum ada catatan jurnal mengajar yang sesuai filter.</p></div></td></tr>`);
			else _push(`<!---->`);
			_push(`</tbody></table></div>`);
			if (__props.journals.links && __props.journals.links.length > 3) {
				_push(`<div class="no-print p-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 bg-slate-50/50"><div> Menampilkan ${ssrInterpolate(__props.journals.from || 0)} - ${ssrInterpolate(__props.journals.to || 0)} dari ${ssrInterpolate(__props.journals.total || 0)} catatan </div><div class="flex items-center gap-1"><!--[-->`);
				ssrRenderList(__props.journals.links, (link, i) => {
					_push(ssrRenderComponent(unref(Link), {
						key: i,
						href: link.url || "#",
						class: [
							"px-2.5 py-1 rounded-lg text-xs transition",
							link.active ? "bg-indigo-600 text-white font-bold shadow-sm" : "hover:bg-slate-200 text-slate-600",
							!link.url ? "opacity-40 cursor-not-allowed" : ""
						]
					}, null, _parent));
				});
				_push(`<!--]--></div></div>`);
			} else _push(`<!---->`);
			_push(`</div></div><div class="no-print space-y-6" style="${ssrRenderStyle(activeTab.value === "curriculum" ? null : { display: "none" })}"><div class="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"><div><label class="block text-[11px] font-semibold text-slate-500 mb-1">Mata Pelajaran</label><select class="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white"><option value=""${ssrIncludeBooleanAttr(Array.isArray(curriculumFilter.value.subject_id) ? ssrLooseContain(curriculumFilter.value.subject_id, "") : ssrLooseEqual(curriculumFilter.value.subject_id, "")) ? " selected" : ""}>Semua Mata Pelajaran</option><!--[-->`);
			ssrRenderList(__props.subjects, (s) => {
				_push(`<option${ssrRenderAttr("value", s.id)}${ssrIncludeBooleanAttr(Array.isArray(curriculumFilter.value.subject_id) ? ssrLooseContain(curriculumFilter.value.subject_id, s.id) : ssrLooseEqual(curriculumFilter.value.subject_id, s.id)) ? " selected" : ""}>${ssrInterpolate(s.name)} (${ssrInterpolate(s.code)})</option>`);
			});
			_push(`<!--]--></select></div><div><label class="block text-[11px] font-semibold text-slate-500 mb-1">Tingkat Kelas (Untuk ATP)</label><select class="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white"><option value=""${ssrIncludeBooleanAttr(Array.isArray(curriculumFilter.value.grade_level_id) ? ssrLooseContain(curriculumFilter.value.grade_level_id, "") : ssrLooseEqual(curriculumFilter.value.grade_level_id, "")) ? " selected" : ""}>Semua Tingkat Kelas</option><!--[-->`);
			ssrRenderList(__props.gradeLevels, (g) => {
				_push(`<option${ssrRenderAttr("value", g.id)}${ssrIncludeBooleanAttr(Array.isArray(curriculumFilter.value.grade_level_id) ? ssrLooseContain(curriculumFilter.value.grade_level_id, g.id) : ssrLooseEqual(curriculumFilter.value.grade_level_id, g.id)) ? " selected" : ""}>${ssrInterpolate(g.name)} (Fase ${ssrInterpolate(g.phase)})</option>`);
			});
			_push(`<!--]--></select></div><div><label class="block text-[11px] font-semibold text-slate-500 mb-1">Semester</label><select class="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white"><option value=""${ssrIncludeBooleanAttr(Array.isArray(curriculumFilter.value.semester) ? ssrLooseContain(curriculumFilter.value.semester, "") : ssrLooseEqual(curriculumFilter.value.semester, "")) ? " selected" : ""}>Semua Semester</option><option value="ganjil"${ssrIncludeBooleanAttr(Array.isArray(curriculumFilter.value.semester) ? ssrLooseContain(curriculumFilter.value.semester, "ganjil") : ssrLooseEqual(curriculumFilter.value.semester, "ganjil")) ? " selected" : ""}>Semester Ganjil</option><option value="genap"${ssrIncludeBooleanAttr(Array.isArray(curriculumFilter.value.semester) ? ssrLooseContain(curriculumFilter.value.semester, "genap") : ssrLooseEqual(curriculumFilter.value.semester, "genap")) ? " selected" : ""}>Semester Genap</option></select></div><div><label class="block text-[11px] font-semibold text-slate-500 mb-1">Fase CP</label><select class="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white"><option value=""${ssrIncludeBooleanAttr(Array.isArray(curriculumFilter.value.phase) ? ssrLooseContain(curriculumFilter.value.phase, "") : ssrLooseEqual(curriculumFilter.value.phase, "")) ? " selected" : ""}>Semua Fase</option><!--[-->`);
			ssrRenderList(phases, (p) => {
				_push(`<option${ssrRenderAttr("value", p)}${ssrIncludeBooleanAttr(Array.isArray(curriculumFilter.value.phase) ? ssrLooseContain(curriculumFilter.value.phase, p) : ssrLooseEqual(curriculumFilter.value.phase, p)) ? " selected" : ""}>Fase ${ssrInterpolate(p)}</option>`);
			});
			_push(`<!--]--></select></div></div><div class="rounded-2xl bg-white border border-slate-200/80 shadow-sm p-5 space-y-4"><div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3"><div><h3 class="text-sm font-bold text-slate-900">1. Master Capaian Pembelajaran (CP)</h3><p class="text-xs text-slate-500">Input satu kali per Fase &amp; Elemen agar otomatis terhubung saat menyusun TP dan mengisi jurnal</p></div><button class="px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-bold transition"> + Tambah CP </button></div>`);
			if (filteredOutcomes.value.length === 0) _push(`<div class="text-center py-8 text-slate-400 text-xs border border-dashed border-slate-200 rounded-xl"> Belum ada Capaian Pembelajaran (CP) untuk filter ini. Klik <strong>&quot;+ Tambah CP&quot;</strong> untuk menambahkan. </div>`);
			else {
				_push(`<div class="grid grid-cols-1 md:grid-cols-2 gap-3.5"><!--[-->`);
				ssrRenderList(filteredOutcomes.value, (cp) => {
					_push(`<div class="p-4 rounded-xl bg-slate-50 border border-slate-200 hover:border-indigo-300 transition flex flex-col justify-between gap-3"><div class="space-y-1.5"><div class="flex items-center justify-between gap-2"><div class="flex items-center gap-1.5 flex-wrap"><span class="px-2 py-0.5 rounded-md text-[10px] font-bold bg-indigo-600 text-white">Fase ${ssrInterpolate(cp.phase)}</span><span class="px-2 py-0.5 rounded-md text-[10px] font-bold bg-white border border-slate-200 text-slate-700">${ssrInterpolate(cp.code)}</span><span class="text-[11px] font-bold text-slate-800">${ssrInterpolate(cp.subject_name)}</span></div><span class="text-[10px] font-semibold text-slate-500">${ssrInterpolate(cp.objectives_count)} TP terkait</span></div><div class="text-xs font-bold text-indigo-700">Elemen: ${ssrInterpolate(cp.element)}</div><p class="text-xs text-slate-600 leading-relaxed">${ssrInterpolate(cp.description)}</p></div><div class="flex items-center justify-end gap-2 pt-2 border-t border-slate-200/70"><button class="text-[11px] font-bold text-amber-600 hover:text-amber-700">Edit</button><button class="text-[11px] font-bold text-rose-600 hover:text-rose-700">Hapus</button></div></div>`);
				});
				_push(`<!--]--></div>`);
			}
			_push(`</div><div class="rounded-2xl bg-white border border-slate-200/80 shadow-sm p-5 space-y-4"><div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3"><div><h3 class="text-sm font-bold text-slate-900">2. Alur Tujuan Pembelajaran (ATP) &amp; Daftar TP</h3><p class="text-xs text-slate-500">Daftar TP yang disusun berurutan otomatis menjadi ATP. Gunakan panah naik/turun untuk mengatur alur.</p></div><button class="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm transition"> + Tambah TP ke ATP </button></div>`);
			if (filteredObjectives.value.length === 0) _push(`<div class="text-center py-10 text-slate-400 text-xs border border-dashed border-slate-200 rounded-xl"> Belum ada Tujuan Pembelajaran (TP) pada filter ini. Klik <strong>&quot;+ Tambah TP ke ATP&quot;</strong> untuk menyusun ATP. </div>`);
			else {
				_push(`<div class="space-y-2.5"><!--[-->`);
				ssrRenderList(filteredObjectives.value, (tp, idx) => {
					_push(`<div class="p-4 rounded-xl bg-white border border-slate-200 hover:border-indigo-300 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"><div class="flex items-start gap-3.5 flex-1 min-w-0"><div class="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-700 flex flex-col items-center justify-center shrink-0"><span class="text-[9px] uppercase font-bold leading-none">ATP</span><span class="text-sm font-black leading-tight">#${ssrInterpolate(tp.sequence_order)}</span></div><div class="space-y-1 flex-1 min-w-0"><div class="flex items-center gap-1.5 flex-wrap"><span class="px-2 py-0.5 rounded-md text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200">${ssrInterpolate(tp.code)}</span><span class="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 text-slate-700">${ssrInterpolate(tp.subject_name)}</span><span class="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 text-slate-700">${ssrInterpolate(tp.grade_level_name)} • ${ssrInterpolate(tp.semester === "ganjil" ? "Ganjil" : "Genap")}</span>`);
					if (tp.cp_code) _push(`<span class="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-purple-50 text-purple-700 border border-purple-200">${ssrInterpolate(tp.cp_code)} (${ssrInterpolate(tp.cp_element)}) </span>`);
					else _push(`<!---->`);
					_push(`</div><p class="text-xs font-semibold text-slate-900 leading-relaxed">${ssrInterpolate(tp.description)}</p>`);
					if (tp.kktp_criteria) _push(`<p class="text-[11px] text-slate-500"><strong class="text-slate-700">KKTP:</strong> ${ssrInterpolate(tp.kktp_criteria)}</p>`);
					else _push(`<!---->`);
					_push(`</div></div><div class="flex items-center justify-between sm:justify-end gap-3 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100"><div class="text-right"><div class="text-xs font-bold text-slate-800">${ssrInterpolate(tp.realized_jp)} / ${ssrInterpolate(tp.jp_allocation)} JP</div><div class="${ssrRenderClass([tp.taught_count > 0 ? "text-emerald-600 font-semibold" : "text-slate-400", "text-[10px]"])}">${ssrInterpolate(tp.taught_count > 0 ? `Diajarkan ${tp.taught_count}x` : "Belum diajarkan")}</div></div><div class="flex items-center gap-1"><button${ssrIncludeBooleanAttr(idx === 0) ? " disabled" : ""} class="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-30" title="Geser Naik di ATP"> ↑ </button><button${ssrIncludeBooleanAttr(idx === filteredObjectives.value.length - 1) ? " disabled" : ""} class="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-30" title="Geser Turun di ATP"> ↓ </button><button class="px-2 py-1 rounded-lg text-[11px] font-bold text-amber-600 hover:bg-amber-50">Edit</button><button class="px-2 py-1 rounded-lg text-[11px] font-bold text-rose-600 hover:bg-rose-50">Hapus</button></div></div></div>`);
				});
				_push(`<!--]--></div>`);
			}
			_push(`</div></div><div class="no-print space-y-5" style="${ssrRenderStyle(activeTab.value === "progress" ? null : { display: "none" })}"><div class="rounded-2xl bg-white border border-slate-200/80 shadow-sm p-5"><h3 class="text-sm font-bold text-slate-900">Monitoring Ketercapaian Alur Tujuan Pembelajaran (ATP)</h3><p class="text-xs text-slate-500 mt-0.5">Rekap otomatis berdasarkan jurnal mengajar yang telah menautkan TP/ATP.</p>`);
			if (atpProgressSummary.value.length === 0) _push(`<div class="text-center py-12 text-slate-400 text-xs mt-4 border border-dashed border-slate-200 rounded-xl"> Belum ada data ATP yang disusun. Silakan buat CP &amp; TP terlebih dahulu pada tab <strong>Bank CP, TP &amp; ATP</strong>. </div>`);
			else {
				_push(`<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-5"><!--[-->`);
				ssrRenderList(atpProgressSummary.value, (item) => {
					_push(`<div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3"><div class="flex items-start justify-between gap-2"><div><span class="px-2 py-0.5 rounded-md text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">${ssrInterpolate(item.grade_level_name)} • ${ssrInterpolate(item.semester === "ganjil" ? "Ganjil" : "Genap")}</span><h4 class="text-sm font-bold text-slate-900 mt-1.5">${ssrInterpolate(item.subject_name)}</h4></div><span class="text-lg font-black text-indigo-600">${ssrInterpolate(item.tp_percentage)}%</span></div><div class="space-y-1.5"><div class="flex justify-between text-[11px] text-slate-600"><span>TP Terlaksana</span><span class="font-bold text-slate-900">${ssrInterpolate(item.completed_tp)} / ${ssrInterpolate(item.total_tp)} TP</span></div><div class="w-full h-2 rounded-full bg-slate-200 overflow-hidden"><div class="h-full rounded-full bg-indigo-600 transition-all" style="${ssrRenderStyle({ width: `${item.tp_percentage}%` })}"></div></div></div><div class="space-y-1.5"><div class="flex justify-between text-[11px] text-slate-600"><span>Realisasi Jam Pelajaran</span><span class="font-bold text-slate-900">${ssrInterpolate(item.realized_jp)} / ${ssrInterpolate(item.target_jp)} JP</span></div><div class="w-full h-2 rounded-full bg-slate-200 overflow-hidden"><div class="h-full rounded-full bg-emerald-500 transition-all" style="${ssrRenderStyle({ width: `${item.jp_percentage}%` })}"></div></div></div></div>`);
				});
				_push(`<!--]--></div>`);
			}
			_push(`</div></div><div class="only-print mt-10 pt-4 grid grid-cols-2 text-center text-xs text-black"><div><p>Mengetahui,</p><p class="font-bold">Kepala Sekolah / Waka Kurikulum</p><div class="h-20"></div><p class="font-bold underline">( .................................................. )</p><p class="text-[10px] text-gray-600">NIP. ..........................................</p></div><div><p>Dibuat Oleh,</p><p class="font-bold">Guru Mata Pelajaran</p><div class="h-20"></div><p class="font-bold underline">( .................................................. )</p><p class="text-[10px] text-gray-600">NIP. ..........................................</p></div></div></main></div></div>`);
			if (showModal.value) {
				_push(`<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm overflow-y-auto"><div class="relative w-full max-w-3xl rounded-2xl bg-white border border-slate-200 shadow-2xl p-6 text-slate-800 my-8 max-h-[92vh] overflow-y-auto"><div class="flex items-center justify-between pb-4 border-b border-slate-100"><div class="flex items-center gap-2.5"><div class="p-2 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100"><svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg></div><div><h3 class="text-base font-bold text-slate-900">${ssrInterpolate(isEditing.value ? "Edit Catatan Jurnal Mengajar" : "Catat Jurnal Mengajar Harian")}</h3><p class="text-xs text-slate-500">Pilih TP dari ATP agar Capaian Pembelajaran (CP) terhubung otomatis</p></div></div><button class="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"><svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg></button></div><form class="space-y-4 mt-4"><div class="grid grid-cols-2 sm:grid-cols-4 gap-3"><div><label class="block text-xs font-semibold text-slate-700 mb-1">Tanggal KBM *</label><input type="date"${ssrRenderAttr("value", unref(form).date)} required class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-500">`);
				if (unref(form).errors.date) _push(`<div class="text-rose-600 text-[11px] mt-1">${ssrInterpolate(unref(form).errors.date)}</div>`);
				else _push(`<!---->`);
				_push(`</div><div><label class="block text-xs font-semibold text-slate-700 mb-1">Jam Ke / Waktu</label><input type="text"${ssrRenderAttr("value", unref(form).time_slot)} placeholder="Jam 1-2 (07:15)" class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-500"></div><div><label class="block text-xs font-semibold text-slate-700 mb-1">Pertemuan Ke-</label><input type="number" min="1"${ssrRenderAttr("value", unref(form).meeting_number)} class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-500"></div><div><label class="block text-xs font-semibold text-slate-700 mb-1">Jumlah JP</label><input type="number" min="1" max="20"${ssrRenderAttr("value", unref(form).jp_count)} class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-500"></div></div><div class="grid grid-cols-1 sm:grid-cols-2 gap-3"><div><label class="block text-xs font-semibold text-slate-700 mb-1">Kelas (Rombel) *</label><select required class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-500"><option value="" disabled${ssrIncludeBooleanAttr(Array.isArray(unref(form).classroom_id) ? ssrLooseContain(unref(form).classroom_id, "") : ssrLooseEqual(unref(form).classroom_id, "")) ? " selected" : ""}>${ssrInterpolate(__props.classrooms.length === 0 ? "Belum ada rombel yang diampu" : "Pilih Kelas")}</option><!--[-->`);
				ssrRenderList(__props.classrooms, (c) => {
					_push(`<option${ssrRenderAttr("value", c.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(form).classroom_id) ? ssrLooseContain(unref(form).classroom_id, c.id) : ssrLooseEqual(unref(form).classroom_id, c.id)) ? " selected" : ""}>${ssrInterpolate(c.name)} (${ssrInterpolate(c.grade_level_name)} • Fase ${ssrInterpolate(c.phase)})</option>`);
				});
				_push(`<!--]--></select>`);
				if (unref(form).errors.classroom_id) _push(`<div class="text-rose-600 text-[11px] mt-1">${ssrInterpolate(unref(form).errors.classroom_id)}</div>`);
				else _push(`<!---->`);
				_push(`</div><div><label class="block text-xs font-semibold text-slate-700 mb-1">Mata Pelajaran *</label><select required class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-500"><option value="" disabled${ssrIncludeBooleanAttr(Array.isArray(unref(form).subject_id) ? ssrLooseContain(unref(form).subject_id, "") : ssrLooseEqual(unref(form).subject_id, "")) ? " selected" : ""}>${ssrInterpolate(availableSubjects.value.length === 0 ? "Belum ada mapel yang diampu" : "Pilih Mata Pelajaran")}</option><!--[-->`);
				ssrRenderList(availableSubjects.value, (s) => {
					_push(`<option${ssrRenderAttr("value", s.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(form).subject_id) ? ssrLooseContain(unref(form).subject_id, s.id) : ssrLooseEqual(unref(form).subject_id, s.id)) ? " selected" : ""}>${ssrInterpolate(s.name)} (${ssrInterpolate(s.code)})</option>`);
				});
				_push(`<!--]--></select>`);
				if (unref(form).errors.subject_id) _push(`<div class="text-rose-600 text-[11px] mt-1">${ssrInterpolate(unref(form).errors.subject_id)}</div>`);
				else _push(`<!---->`);
				_push(`</div></div><div class="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5"><div class="flex flex-wrap items-center justify-between gap-2"><div><label class="block text-xs font-bold text-slate-800">Pemetaan Tujuan Pembelajaran (TP / ATP)</label><p class="text-[11px] text-slate-500">Centang TP yang diajarkan hari ini; CP &amp; Elemen akan otomatis terhubung.</p></div><div class="flex items-center gap-2"><label class="inline-flex items-center gap-1 text-[11px] text-slate-600 cursor-pointer"><input type="checkbox"${ssrIncludeBooleanAttr(Array.isArray(showAllObjectivesInModal.value) ? ssrLooseContain(showAllObjectivesInModal.value, null) : showAllObjectivesInModal.value) ? " checked" : ""} class="rounded border-slate-300 text-indigo-600"><span>Semua tingkat</span></label>`);
				if (unref(form).subject_id) _push(`<button type="button" class="px-2.5 py-1 rounded-lg bg-white border border-indigo-200 text-indigo-700 hover:bg-indigo-50 text-[11px] font-bold transition"> + TP Baru </button>`);
				else _push(`<!---->`);
				_push(`</div></div>`);
				if (!unref(form).subject_id) _push(`<div class="text-xs text-slate-400 italic py-2"> Pilih Kelas dan Mata Pelajaran terlebih dahulu untuk melihat daftar TP/ATP. </div>`);
				else if (modalObjectives.value.length === 0) _push(`<div class="text-xs text-slate-500 py-2 bg-white px-3 rounded-lg border border-dashed border-slate-300"> Belum ada TP di ATP untuk mapel &amp; tingkat ini. Anda tetap dapat menulis topik langsung di kolom Materi Pokok di bawah, atau klik <strong>&quot;+ TP Baru&quot;</strong>. </div>`);
				else {
					_push(`<div class="max-h-40 overflow-y-auto space-y-1.5 pr-1"><!--[-->`);
					ssrRenderList(modalObjectives.value, (tp) => {
						_push(`<label class="${ssrRenderClass(["flex items-start gap-2.5 p-2.5 rounded-lg border text-xs cursor-pointer transition", unref(form).learning_objective_ids.includes(tp.id) ? "bg-indigo-50 border-indigo-300 text-slate-900" : "bg-white border-slate-200 hover:border-slate-300 text-slate-700"])}"><input type="checkbox"${ssrIncludeBooleanAttr(unref(form).learning_objective_ids.includes(tp.id)) ? " checked" : ""} class="mt-0.5 rounded border-slate-300 text-indigo-600 pointer-events-none"><div class="flex-1 min-w-0"><div class="flex items-center gap-1.5 flex-wrap"><span class="font-bold text-indigo-700">#${ssrInterpolate(tp.sequence_order)} • ${ssrInterpolate(tp.code)}</span><span class="text-[10px] text-slate-500">(${ssrInterpolate(tp.semester === "ganjil" ? "Ganjil" : "Genap")} • ${ssrInterpolate(tp.jp_allocation)} JP)</span>`);
						if (tp.cp_code) _push(`<span class="text-[10px] px-1.5 py-0.2 rounded bg-purple-50 text-purple-700 border border-purple-200">${ssrInterpolate(tp.cp_code)}</span>`);
						else _push(`<!---->`);
						_push(`</div><div class="text-[11px] leading-snug mt-0.5">${ssrInterpolate(tp.description)}</div></div></label>`);
					});
					_push(`<!--]--></div>`);
				}
				if (selectedOutcomesPreview.value.length > 0) {
					_push(`<div class="pt-2 border-t border-slate-200 space-y-1"><div class="text-[10px] font-bold uppercase tracking-wider text-purple-700">Capaian Pembelajaran (CP) Terhubung:</div><!--[-->`);
					ssrRenderList(selectedOutcomesPreview.value, (cp) => {
						_push(`<div class="text-[11px] bg-white p-2 rounded-lg border border-purple-200 text-slate-700"><strong class="text-purple-700">${ssrInterpolate(cp.code)} (Fase ${ssrInterpolate(cp.phase)} - ${ssrInterpolate(cp.element)}):</strong> ${ssrInterpolate(cp.description)}</div>`);
					});
					_push(`<!--]--></div>`);
				} else _push(`<!---->`);
				_push(`</div><div class="grid grid-cols-1 sm:grid-cols-2 gap-3">`);
				if (!__props.isTeacherOnly) {
					_push(`<div><label class="block text-xs font-semibold text-slate-700 mb-1">Guru Pengajar</label><select class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-500"><!--[-->`);
					ssrRenderList(__props.teachers, (t) => {
						_push(`<option${ssrRenderAttr("value", t.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(form).teacher_user_id) ? ssrLooseContain(unref(form).teacher_user_id, t.id) : ssrLooseEqual(unref(form).teacher_user_id, t.id)) ? " selected" : ""}>${ssrInterpolate(t.name)}</option>`);
					});
					_push(`<!--]--></select></div>`);
				} else _push(`<!---->`);
				_push(`<div class="${ssrRenderClass(__props.isTeacherOnly ? "sm:col-span-2" : "")}"><label class="block text-xs font-semibold text-slate-700 mb-1">Status Pelaksanaan KBM *</label><select required class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-500"><option value="terlaksana"${ssrIncludeBooleanAttr(Array.isArray(unref(form).status) ? ssrLooseContain(unref(form).status, "terlaksana") : ssrLooseEqual(unref(form).status, "terlaksana")) ? " selected" : ""}>Terlaksana (Tatap Muka Langsung)</option><option value="daring"${ssrIncludeBooleanAttr(Array.isArray(unref(form).status) ? ssrLooseContain(unref(form).status, "daring") : ssrLooseEqual(unref(form).status, "daring")) ? " selected" : ""}>Pembelajaran Jarak Jauh (Daring / LMS)</option><option value="tugas_mandiri"${ssrIncludeBooleanAttr(Array.isArray(unref(form).status) ? ssrLooseContain(unref(form).status, "tugas_mandiri") : ssrLooseEqual(unref(form).status, "tugas_mandiri")) ? " selected" : ""}>Penugasan Mandiri Terstruktur</option><option value="pengganti"${ssrIncludeBooleanAttr(Array.isArray(unref(form).status) ? ssrLooseContain(unref(form).status, "pengganti") : ssrLooseEqual(unref(form).status, "pengganti")) ? " selected" : ""}>Diisi Guru Pengganti / Piket</option></select></div></div>`);
				if (unref(form).status === "pengganti") _push(`<div><label class="block text-xs font-semibold text-purple-700 mb-1">Nama Guru Pengganti / Guru Piket</label><input type="text"${ssrRenderAttr("value", unref(form).substitute_teacher_name)} placeholder="Nama guru yang menggantikan..." class="w-full bg-white border border-purple-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-purple-500"></div>`);
				else _push(`<!---->`);
				_push(`<div class="grid grid-cols-1 sm:grid-cols-3 gap-3"><div class="sm:col-span-2"><label class="block text-xs font-semibold text-slate-700 mb-1">Materi Pokok / Topik Pertemuan *</label><input type="text"${ssrRenderAttr("value", unref(form).topic_title)} required placeholder="Contoh: Persamaan Linier Dua Variabel - Metode Eliminasi" class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-500">`);
				if (unref(form).errors.topic_title) _push(`<div class="text-rose-600 text-[11px] mt-1">${ssrInterpolate(unref(form).errors.topic_title)}</div>`);
				else _push(`<!---->`);
				_push(`</div><div><label class="block text-xs font-semibold text-slate-700 mb-1">Tautkan Modul Ajar LMS</label><select class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-500"><option value=""${ssrIncludeBooleanAttr(Array.isArray(unref(form).learning_material_id) ? ssrLooseContain(unref(form).learning_material_id, "") : ssrLooseEqual(unref(form).learning_material_id, "")) ? " selected" : ""}>-- Opsional --</option><!--[-->`);
				ssrRenderList(availableMaterials.value, (m) => {
					_push(`<option${ssrRenderAttr("value", m.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(form).learning_material_id) ? ssrLooseContain(unref(form).learning_material_id, m.id) : ssrLooseEqual(unref(form).learning_material_id, m.id)) ? " selected" : ""}>${ssrInterpolate(m.title)}</option>`);
				});
				_push(`<!--]--></select></div></div><div><div class="flex items-center justify-between mb-1"><label class="block text-xs font-semibold text-slate-700">Metode &amp; Model Pembelajaran *</label><span class="text-[10px] text-slate-400">Pilih chip atau ketik sendiri</span></div><input type="text"${ssrRenderAttr("value", unref(form).teaching_method)} required class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-500 mb-1.5"><div class="flex flex-wrap gap-1.5"><!--[-->`);
				ssrRenderList(methodSuggestions, (m) => {
					_push(`<button type="button" class="px-2.5 py-1 rounded-lg text-[10px] font-medium bg-slate-100 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 border border-slate-200 transition"> + ${ssrInterpolate(m)}</button>`);
				});
				_push(`<!--]--></div></div><div><label class="block text-xs font-semibold text-slate-700 mb-1">Uraian Aktivitas Belajar &amp; Skenario KBM *</label><textarea required rows="3" placeholder="Deskripsikan pendahuluan, kegiatan inti, diskusi/praktikum, dan penutupan..." class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-500">${ssrInterpolate(unref(form).learning_activity)}</textarea>`);
				if (unref(form).errors.learning_activity) _push(`<div class="text-rose-600 text-[11px] mt-1">${ssrInterpolate(unref(form).errors.learning_activity)}</div>`);
				else _push(`<!---->`);
				_push(`</div><div class="grid grid-cols-1 sm:grid-cols-2 gap-3"><div><label class="block text-xs font-semibold text-slate-700 mb-1">Asesmen pada Pertemuan Ini</label><select class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-500"><option value="none"${ssrIncludeBooleanAttr(Array.isArray(unref(form).assessment_type) ? ssrLooseContain(unref(form).assessment_type, "none") : ssrLooseEqual(unref(form).assessment_type, "none")) ? " selected" : ""}>Tidak Ada Asesmen Khusus</option><option value="diagnostik"${ssrIncludeBooleanAttr(Array.isArray(unref(form).assessment_type) ? ssrLooseContain(unref(form).assessment_type, "diagnostik") : ssrLooseEqual(unref(form).assessment_type, "diagnostik")) ? " selected" : ""}>Asesmen Diagnostik (Awal)</option><option value="formatif"${ssrIncludeBooleanAttr(Array.isArray(unref(form).assessment_type) ? ssrLooseContain(unref(form).assessment_type, "formatif") : ssrLooseEqual(unref(form).assessment_type, "formatif")) ? " selected" : ""}>Asesmen Formatif (Observasi / Kuis / LKPD)</option><option value="sumatif"${ssrIncludeBooleanAttr(Array.isArray(unref(form).assessment_type) ? ssrLooseContain(unref(form).assessment_type, "sumatif") : ssrLooseEqual(unref(form).assessment_type, "sumatif")) ? " selected" : ""}>Asesmen Sumatif (Lingkup Materi)</option></select></div><div><label class="block text-xs font-semibold text-slate-700 mb-1">Status Ketercapaian KKTP Kelas</label><select class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-500"><option value="tuntas"${ssrIncludeBooleanAttr(Array.isArray(unref(form).kktp_status) ? ssrLooseContain(unref(form).kktp_status, "tuntas") : ssrLooseEqual(unref(form).kktp_status, "tuntas")) ? " selected" : ""}>Tuntas Mayoritas Siswa (≥ 75%)</option><option value="perlu_pendampingan"${ssrIncludeBooleanAttr(Array.isArray(unref(form).kktp_status) ? ssrLooseContain(unref(form).kktp_status, "perlu_pendampingan") : ssrLooseEqual(unref(form).kktp_status, "perlu_pendampingan")) ? " selected" : ""}>Perlu Penguatan Materi Selanjutnya</option><option value="remedial"${ssrIncludeBooleanAttr(Array.isArray(unref(form).kktp_status) ? ssrLooseContain(unref(form).kktp_status, "remedial") : ssrLooseEqual(unref(form).kktp_status, "remedial")) ? " selected" : ""}>Perlu Remedial / Pengulangan</option></select></div></div><div class="grid grid-cols-1 sm:grid-cols-2 gap-3"><div><label class="block text-xs font-semibold text-slate-700 mb-1">Refleksi Guru (Opsional)</label><textarea rows="2" placeholder="Hal yang berjalan baik &amp; rencana perbaikan pertemuan berikutnya..." class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-500">${ssrInterpolate(unref(form).teacher_reflection)}</textarea></div><div><label class="block text-xs font-semibold text-slate-700 mb-1">Catatan Hambatan / Kejadian Kelas</label><textarea rows="2" placeholder="Siswa perlu bimbingan khusus, kendala sarana, dll..." class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-500">${ssrInterpolate(unref(form).class_notes)}</textarea></div></div><div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200"><div class="flex items-center justify-between mb-2"><label class="block text-xs font-bold text-slate-700">Ringkasan Kehadiran Siswa Saat Jam Ini</label>`);
				if (unref(form).classroom_id) _push(`<button type="button" class="text-[11px] font-semibold text-indigo-600 hover:underline"> Tarik Ulang Presensi Kelas </button>`);
				else _push(`<!---->`);
				_push(`</div><div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center"><div class="p-2 rounded-lg bg-emerald-50 border border-emerald-200"><span class="text-[11px] text-emerald-700 font-semibold block">Hadir (H)</span><input type="number" min="0"${ssrRenderAttr("value", unref(form).attendance_present)} class="w-full bg-transparent text-center font-bold text-sm text-emerald-800 focus:outline-none"></div><div class="p-2 rounded-lg bg-blue-50 border border-blue-200"><span class="text-[11px] text-blue-700 font-semibold block">Sakit (S)</span><input type="number" min="0"${ssrRenderAttr("value", unref(form).attendance_sick)} class="w-full bg-transparent text-center font-bold text-sm text-blue-800 focus:outline-none"></div><div class="p-2 rounded-lg bg-amber-50 border border-amber-200"><span class="text-[11px] text-amber-700 font-semibold block">Izin (I)</span><input type="number" min="0"${ssrRenderAttr("value", unref(form).attendance_permission)} class="w-full bg-transparent text-center font-bold text-sm text-amber-800 focus:outline-none"></div><div class="p-2 rounded-lg bg-rose-50 border border-rose-200"><span class="text-[11px] text-rose-700 font-semibold block">Alpa (A)</span><input type="number" min="0"${ssrRenderAttr("value", unref(form).attendance_absent)} class="w-full bg-transparent text-center font-bold text-sm text-rose-800 focus:outline-none"></div></div></div><div class="flex items-center justify-end gap-2 pt-3 border-t border-slate-100"><button type="button" class="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-semibold transition"> Batal </button><button type="submit"${ssrIncludeBooleanAttr(unref(form).processing) ? " disabled" : ""} class="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm transition disabled:opacity-50">${ssrInterpolate(unref(form).processing ? "Menyimpan..." : isEditing.value ? "Perbarui Jurnal" : "Simpan Jurnal")}</button></div></form></div></div>`);
			} else _push(`<!---->`);
			if (showDetailModal.value && detailItem.value) {
				_push(`<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm overflow-y-auto"><div class="relative w-full max-w-xl rounded-2xl bg-white border border-slate-200 shadow-2xl p-6 text-slate-800 max-h-[90vh] overflow-y-auto"><div class="flex items-center justify-between pb-4 border-b border-slate-100"><div><span class="text-xs text-indigo-600 font-bold uppercase tracking-wider">Detail Jurnal Mengajar</span><h3 class="text-base font-bold text-slate-900 mt-0.5">${ssrInterpolate(detailItem.value.topic_title)}</h3></div><button class="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"><svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg></button></div><div class="space-y-4 text-xs mt-4"><div class="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200"><div><span class="text-slate-500 block">Tanggal &amp; Waktu</span><span class="font-bold text-slate-900">${ssrInterpolate(detailItem.value.date_formatted)} (${ssrInterpolate(detailItem.value.time_slot)})</span></div><div><span class="text-slate-500 block">Pertemuan &amp; JP</span><span class="font-bold text-slate-900">Pertemuan #${ssrInterpolate(detailItem.value.meeting_number || "-")} • ${ssrInterpolate(detailItem.value.jp_count || 2)} JP</span></div><div><span class="text-slate-500 block">Kelas &amp; Mapel</span><span class="font-bold text-slate-900">${ssrInterpolate(detailItem.value.classroom_name)} — ${ssrInterpolate(detailItem.value.subject_name)}</span></div><div><span class="text-slate-500 block">Guru Pengajar</span><span class="font-bold text-slate-900">${ssrInterpolate(detailItem.value.teacher_name)}</span></div></div>`);
				if (detailItem.value.objectives && detailItem.value.objectives.length > 0) {
					_push(`<div class="space-y-2"><span class="text-slate-500 font-bold block">Tujuan Pembelajaran (TP/ATP) &amp; CP Terkait</span><!--[-->`);
					ssrRenderList(detailItem.value.objectives, (obj) => {
						_push(`<div class="p-3 rounded-xl bg-blue-50/70 border border-blue-200 space-y-1"><div class="flex items-center gap-2"><span class="px-2 py-0.5 rounded bg-blue-600 text-white font-bold text-[10px]">${ssrInterpolate(obj.code)}</span>`);
						if (obj.cp_code) _push(`<span class="text-[11px] font-semibold text-purple-700">${ssrInterpolate(obj.cp_code)} (Fase ${ssrInterpolate(obj.cp_phase)} - ${ssrInterpolate(obj.cp_element)})</span>`);
						else _push(`<!---->`);
						_push(`</div><p class="text-slate-800 font-medium">${ssrInterpolate(obj.description)}</p></div>`);
					});
					_push(`<!--]--></div>`);
				} else _push(`<!---->`);
				_push(`<div class="flex flex-wrap items-center gap-2"><span class="px-2.5 py-1 rounded-lg text-xs bg-indigo-50 text-indigo-700 border border-indigo-200 font-semibold">${ssrInterpolate(detailItem.value.teaching_method)}</span><span class="px-2.5 py-1 rounded-lg text-xs bg-slate-100 text-slate-700 border border-slate-200 font-semibold">${ssrInterpolate(getAssessmentLabel(detailItem.value.assessment_type))}</span><span class="${ssrRenderClass(["px-2.5 py-1 rounded-lg text-xs font-semibold border", getKktpBadge(detailItem.value.kktp_status).class])}">${ssrInterpolate(getKktpBadge(detailItem.value.kktp_status).label)}</span></div><div><span class="text-slate-500 font-bold block mb-1">Uraian Aktivitas Pembelajaran</span><p class="p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 leading-relaxed whitespace-pre-line">${ssrInterpolate(detailItem.value.learning_activity)}</p></div>`);
				if (detailItem.value.teacher_reflection) _push(`<div><span class="text-slate-500 font-bold block mb-1">Refleksi Guru</span><p class="p-3 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-900 whitespace-pre-line">${ssrInterpolate(detailItem.value.teacher_reflection)}</p></div>`);
				else _push(`<!---->`);
				if (detailItem.value.class_notes && detailItem.value.class_notes !== "-") _push(`<div><span class="text-slate-500 font-bold block mb-1">Catatan Kelas / Tindak Lanjut</span><p class="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 italic whitespace-pre-line">${ssrInterpolate(detailItem.value.class_notes)}</p></div>`);
				else _push(`<!---->`);
				_push(`<div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between"><div><span class="text-slate-500 block mb-1">Ringkasan Presensi Siswa</span><div class="flex items-center gap-2.5"><span class="text-emerald-700 font-bold">Hadir: ${ssrInterpolate(detailItem.value.attendance_present)}</span><span class="text-blue-700 font-bold">Sakit: ${ssrInterpolate(detailItem.value.attendance_sick)}</span><span class="text-amber-700 font-bold">Izin: ${ssrInterpolate(detailItem.value.attendance_permission)}</span><span class="text-rose-700 font-bold">Alpa: ${ssrInterpolate(detailItem.value.attendance_absent)}</span></div></div><span class="${ssrRenderClass(["px-2.5 py-0.5 rounded-full text-xs font-bold border", getStatusBadge(detailItem.value.status).class])}">${ssrInterpolate(getStatusBadge(detailItem.value.status).label)}</span></div><div class="${ssrRenderClass([detailItem.value.is_verified ? "bg-emerald-50 border-emerald-200" : "bg-slate-50 border-slate-200", "p-3.5 rounded-xl border"])}"><div class="flex items-center justify-between"><div><span class="text-slate-500 block font-semibold">Status Supervisi Akademik</span>`);
				if (detailItem.value.is_verified) _push(`<span class="text-emerald-700 font-bold flex items-center gap-1 mt-0.5"> Diverifikasi oleh ${ssrInterpolate(detailItem.value.verified_by_name)} (${ssrInterpolate(detailItem.value.verified_at)}) </span>`);
				else _push(`<span class="text-slate-400 italic mt-0.5 block">Belum diverifikasi supervisi</span>`);
				_push(`</div>`);
				if (!detailItem.value.is_verified && !__props.isTeacherOnly) _push(`<button class="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold transition"> Verifikasi Sekarang </button>`);
				else _push(`<!---->`);
				_push(`</div></div></div><div class="mt-5 flex justify-end"><button class="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition"> Tutup </button></div></div></div>`);
			} else _push(`<!---->`);
			if (showOutcomeModal.value) {
				_push(`<div class="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"><div class="w-full max-w-lg rounded-2xl bg-white border border-slate-200 shadow-2xl p-6 text-slate-800"><h3 class="text-base font-bold text-slate-900 pb-3 border-b border-slate-100">${ssrInterpolate(isEditingOutcome.value ? "Edit Capaian Pembelajaran (CP)" : "Tambah Capaian Pembelajaran (CP)")}</h3><form class="space-y-3.5 mt-4 text-xs"><div class="grid grid-cols-2 gap-3"><div><label class="block font-semibold text-slate-700 mb-1">Mata Pelajaran *</label><select required class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"><!--[-->`);
				ssrRenderList(__props.subjects, (s) => {
					_push(`<option${ssrRenderAttr("value", s.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(outcomeForm).subject_id) ? ssrLooseContain(unref(outcomeForm).subject_id, s.id) : ssrLooseEqual(unref(outcomeForm).subject_id, s.id)) ? " selected" : ""}>${ssrInterpolate(s.name)}</option>`);
				});
				_push(`<!--]--></select></div><div><label class="block font-semibold text-slate-700 mb-1">Fase Kurikulum *</label><select required class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"><!--[-->`);
				ssrRenderList(phases, (p) => {
					_push(`<option${ssrRenderAttr("value", p)}${ssrIncludeBooleanAttr(Array.isArray(unref(outcomeForm).phase) ? ssrLooseContain(unref(outcomeForm).phase, p) : ssrLooseEqual(unref(outcomeForm).phase, p)) ? " selected" : ""}>Fase ${ssrInterpolate(p)}</option>`);
				});
				_push(`<!--]--></select></div></div><div class="grid grid-cols-2 gap-3"><div><label class="block font-semibold text-slate-700 mb-1">Kode CP *</label><input type="text"${ssrRenderAttr("value", unref(outcomeForm).code)} required placeholder="Contoh: CP-E-01" class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"></div><div><label class="block font-semibold text-slate-700 mb-1">Elemen CP *</label><input type="text"${ssrRenderAttr("value", unref(outcomeForm).element)} required placeholder="Contoh: Aljabar &amp; Fungsi" class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"></div></div><div><label class="block font-semibold text-slate-700 mb-1">Rumusan Capaian Pembelajaran *</label><textarea required rows="4" placeholder="Salin atau tulis rumusan CP dari BSKAP..." class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900">${ssrInterpolate(unref(outcomeForm).description)}</textarea></div><div class="flex justify-end gap-2 pt-3 border-t border-slate-100"><button type="button" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold">Batal</button><button type="submit"${ssrIncludeBooleanAttr(unref(outcomeForm).processing) ? " disabled" : ""} class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold">${ssrInterpolate(unref(outcomeForm).processing ? "Menyimpan..." : "Simpan CP")}</button></div></form></div></div>`);
			} else _push(`<!---->`);
			if (showObjectiveModal.value) {
				_push(`<div class="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm overflow-y-auto"><div class="w-full max-w-lg rounded-2xl bg-white border border-slate-200 shadow-2xl p-6 text-slate-800 my-8"><h3 class="text-base font-bold text-slate-900 pb-3 border-b border-slate-100">${ssrInterpolate(isEditingObjective.value ? "Edit Tujuan Pembelajaran (TP/ATP)" : "Tambah Tujuan Pembelajaran (TP) ke ATP")}</h3><form class="space-y-3.5 mt-4 text-xs"><div class="grid grid-cols-2 gap-3"><div><label class="block font-semibold text-slate-700 mb-1">Mata Pelajaran *</label><select required class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"><!--[-->`);
				ssrRenderList(__props.subjects, (s) => {
					_push(`<option${ssrRenderAttr("value", s.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(objectiveForm).subject_id) ? ssrLooseContain(unref(objectiveForm).subject_id, s.id) : ssrLooseEqual(unref(objectiveForm).subject_id, s.id)) ? " selected" : ""}>${ssrInterpolate(s.name)}</option>`);
				});
				_push(`<!--]--></select></div><div><label class="block font-semibold text-slate-700 mb-1">Tingkat Kelas</label><select class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"><option value=""${ssrIncludeBooleanAttr(Array.isArray(unref(objectiveForm).grade_level_id) ? ssrLooseContain(unref(objectiveForm).grade_level_id, "") : ssrLooseEqual(unref(objectiveForm).grade_level_id, "")) ? " selected" : ""}>Semua Tingkat</option><!--[-->`);
				ssrRenderList(__props.gradeLevels, (g) => {
					_push(`<option${ssrRenderAttr("value", g.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(objectiveForm).grade_level_id) ? ssrLooseContain(unref(objectiveForm).grade_level_id, g.id) : ssrLooseEqual(unref(objectiveForm).grade_level_id, g.id)) ? " selected" : ""}>${ssrInterpolate(g.name)} (Fase ${ssrInterpolate(g.phase)})</option>`);
				});
				_push(`<!--]--></select></div></div><div class="grid grid-cols-3 gap-3"><div><label class="block font-semibold text-slate-700 mb-1">Semester *</label><select required class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"><option value="ganjil"${ssrIncludeBooleanAttr(Array.isArray(unref(objectiveForm).semester) ? ssrLooseContain(unref(objectiveForm).semester, "ganjil") : ssrLooseEqual(unref(objectiveForm).semester, "ganjil")) ? " selected" : ""}>Ganjil</option><option value="genap"${ssrIncludeBooleanAttr(Array.isArray(unref(objectiveForm).semester) ? ssrLooseContain(unref(objectiveForm).semester, "genap") : ssrLooseEqual(unref(objectiveForm).semester, "genap")) ? " selected" : ""}>Genap</option></select></div><div><label class="block font-semibold text-slate-700 mb-1">Kode TP *</label><input type="text"${ssrRenderAttr("value", unref(objectiveForm).code)} required placeholder="TP.10.1" class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"></div><div><label class="block font-semibold text-slate-700 mb-1">Alokasi JP *</label><input type="number" min="1" max="100"${ssrRenderAttr("value", unref(objectiveForm).jp_allocation)} required class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"></div></div><div><label class="block font-semibold text-slate-700 mb-1">Tautkan ke Capaian Pembelajaran (CP)</label><select class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"><option value=""${ssrIncludeBooleanAttr(Array.isArray(unref(objectiveForm).curriculum_outcome_id) ? ssrLooseContain(unref(objectiveForm).curriculum_outcome_id, "") : ssrLooseEqual(unref(objectiveForm).curriculum_outcome_id, "")) ? " selected" : ""}>-- Opsional (Pilih CP Induk) --</option><!--[-->`);
				ssrRenderList(outcomesForObjectiveForm.value, (cp) => {
					_push(`<option${ssrRenderAttr("value", cp.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(objectiveForm).curriculum_outcome_id) ? ssrLooseContain(unref(objectiveForm).curriculum_outcome_id, cp.id) : ssrLooseEqual(unref(objectiveForm).curriculum_outcome_id, cp.id)) ? " selected" : ""}>${ssrInterpolate(cp.code)} (Fase ${ssrInterpolate(cp.phase)} • ${ssrInterpolate(cp.element)}) </option>`);
				});
				_push(`<!--]--></select></div><div><label class="block font-semibold text-slate-700 mb-1">Rumusan Tujuan Pembelajaran (TP) *</label><textarea required rows="3" placeholder="Contoh: Peserta didik mampu menyelesaikan sistem persamaan linier dua variabel..." class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900">${ssrInterpolate(unref(objectiveForm).description)}</textarea></div><div class="grid grid-cols-3 gap-3"><div class="col-span-2"><label class="block font-semibold text-slate-700 mb-1">Kriteria Ketercapaian (KKTP) (Opsional)</label><input type="text"${ssrRenderAttr("value", unref(objectiveForm).kktp_criteria)} placeholder="Contoh: Tepat menyelesaikan min. 3 dari 4 soal" class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"></div><div><label class="block font-semibold text-slate-700 mb-1">Urutan ATP</label><input type="number" min="1"${ssrRenderAttr("value", unref(objectiveForm).sequence_order)} placeholder="Otomatis" class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"></div></div><div class="flex justify-end gap-2 pt-3 border-t border-slate-100"><button type="button" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold">Batal</button><button type="submit"${ssrIncludeBooleanAttr(unref(objectiveForm).processing) ? " disabled" : ""} class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold">${ssrInterpolate(unref(objectiveForm).processing ? "Menyimpan..." : "Simpan TP / ATP")}</button></div></form></div></div>`);
			} else _push(`<!---->`);
			_push(`<!--]-->`);
		};
	}
};
var _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Academic/Journals/Index.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
