import { Fragment, createBlock, createCommentVNode, createTextVNode, createVNode, openBlock, ref, renderList, toDisplayString, unref, useSSRContext, vModelSelect, vModelText, watch, withCtx, withDirectives, withModifiers } from "vue";
import { ssrIncludeBooleanAttr, ssrInterpolate, ssrLooseContain, ssrLooseEqual, ssrRenderAttr, ssrRenderClass, ssrRenderComponent, ssrRenderList } from "vue/server-renderer";
import { t as _sfc_main$1 } from "./AuthenticatedLayout-BjtEgjPw.js";
import { t as _sfc_main$2 } from "./ImportSpreadsheetModal-D6fzCEL5.js";
import { Head, router, useForm } from "@inertiajs/vue3";
// resources/js/Pages/Academic/Schedules.vue
var _sfc_main = {
	__name: "Schedules",
	__ssrInlineRender: true,
	props: {
		viewMode: {
			type: String,
			default: "my_schedule"
		},
		canManage: {
			type: Boolean,
			default: false
		},
		isTeacher: {
			type: Boolean,
			default: false
		},
		teacherName: {
			type: String,
			default: "Guru Pengajar"
		},
		classrooms: Array,
		selectedClassroomId: [Number, String],
		selectedClassroom: Object,
		schedules: Object,
		academicYear: String,
		subjects: {
			type: Array,
			default: () => []
		},
		teachers: {
			type: Array,
			default: () => []
		}
	},
	setup(__props) {
		const props = __props;
		const daysConfig = [
			{
				key: "senin",
				label: "Senin",
				iconBg: "bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300"
			},
			{
				key: "selasa",
				label: "Selasa",
				iconBg: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
			},
			{
				key: "rabu",
				label: "Rabu",
				iconBg: "bg-sky-50 text-sky-700 dark:bg-sky-950 dark:text-sky-300"
			},
			{
				key: "kamis",
				label: "Kamis",
				iconBg: "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300"
			},
			{
				key: "jumat",
				label: "Jumat",
				iconBg: "bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-300"
			},
			{
				key: "sabtu",
				label: "Sabtu",
				iconBg: "bg-purple-50 text-purple-700 dark:bg-purple-950 dark:text-purple-300"
			}
		];
		const presetTimeSlots = [
			{
				label: "Jam 1",
				start: "07:15",
				end: "08:45",
				order: 1
			},
			{
				label: "Jam 2",
				start: "09:00",
				end: "10:30",
				order: 2
			},
			{
				label: "Jam 3",
				start: "10:45",
				end: "12:15",
				order: 3
			},
			{
				label: "Jam 4",
				start: "13:00",
				end: "14:30",
				order: 4
			},
			{
				label: "Jam 5",
				start: "14:30",
				end: "16:00",
				order: 5
			}
		];
		const currentViewMode = ref(props.viewMode || "my_schedule");
		const selectedDayTab = ref("senin");
		const showModal = ref(false);
		const isImportModalOpen = ref(false);
		const switchViewMode = (mode) => {
			currentViewMode.value = mode;
			router.get(route("academic.schedules"), {
				view_mode: mode,
				classroom_id: props.selectedClassroomId
			}, {
				preserveState: true,
				replace: true
			});
		};
		const form = useForm({
			classroom_id: props.selectedClassroomId,
			subject_id: "",
			teacher_user_id: "",
			day_of_week: "senin",
			start_time: "07:15",
			end_time: "08:45",
			room: "Ruang Kelas",
			order: 1
		});
		watch(() => props.selectedClassroomId, (newVal) => {
			form.classroom_id = newVal;
		});
		const onClassChange = (e) => {
			const classId = e.target.value;
			router.get(route("academic.schedules"), {
				view_mode: "classroom",
				classroom_id: classId
			}, {
				preserveState: true,
				preserveScroll: true
			});
		};
		const openModalForDay = (dayKey) => {
			form.day_of_week = dayKey;
			form.classroom_id = props.selectedClassroomId;
			const nextOrder = (props.schedules[dayKey] || []).length + 1;
			form.order = nextOrder;
			const matchedPreset = presetTimeSlots.find((p) => p.order === nextOrder) || presetTimeSlots[0];
			if (matchedPreset) {
				form.start_time = matchedPreset.start;
				form.end_time = matchedPreset.end;
			}
			showModal.value = true;
		};
		const applyPreset = (preset) => {
			form.start_time = preset.start;
			form.end_time = preset.end;
			form.order = preset.order;
		};
		const submitSchedule = () => {
			form.post(route("academic.schedules.store"), {
				preserveScroll: true,
				onSuccess: () => {
					showModal.value = false;
					form.reset("subject_id", "teacher_user_id");
				}
			});
		};
		const deleteSchedule = (scheduleId, subjectName) => {
			if (confirm(`Hapus jadwal pelajaran "${subjectName}"?`)) router.delete(route("academic.schedules.destroy", scheduleId), { preserveScroll: true });
		};
		const printTimetable = () => {
			window.print();
		};
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push(ssrRenderComponent(unref(Head), { title: currentViewMode.value === "my_schedule" ? "Jadwal Mengajar Saya - SIAKAD" : "Jadwal Pelajaran Rombel - SIAKAD" }, null, _parent));
			_push(ssrRenderComponent(_sfc_main$1, { "section-title": __props.canManage ? "Operasional Sekolah" : "Navigasi Guru" }, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(`<div class="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl w-full min-w-0 mx-auto print:p-0"${_scopeId}><div class="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 shadow-2xl p-4 sm:p-8 text-white print:hidden"${_scopeId}><div class="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6"${_scopeId}><div${_scopeId}><div class="flex flex-wrap items-center gap-2 mb-2"${_scopeId}><span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-400/30"${_scopeId}>${ssrInterpolate(currentViewMode.value === "my_schedule" ? "👨‍🏫 Agenda Mengajar Pribadi" : "🏫 Master Jadwal Rombel")}</span><span class="inline-flex items-center px-3 py-1 rounded-full text-xs font-mono font-medium bg-slate-800 text-slate-300 border border-slate-700"${_scopeId}> TA ${ssrInterpolate(__props.academicYear)}</span></div><h1 class="text-2xl sm:text-3xl font-black tracking-tight text-white"${_scopeId}>${ssrInterpolate(currentViewMode.value === "my_schedule" ? "Jadwal Mengajar Saya" : "Jadwal Pelajaran Kelas")}</h1><p class="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl"${_scopeId}>${ssrInterpolate(currentViewMode.value === "my_schedule" ? `Selamat datang, ${__props.teacherName}. Berikut adalah alokasi jam tatap muka Anda di setiap rombel kelas.` : "Master alokasi jam belajar dan jadwal mata pelajaran seluruh rombongan belajar sekolah.")}</p></div><div class="flex flex-wrap items-center gap-3 shrink-0"${_scopeId}>`);
						if (__props.canManage) _push(`<button type="button" class="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white font-semibold text-xs border border-slate-700 transition"${_scopeId}> Import CSV/Excel </button>`);
						else _push(`<!---->`);
						if (__props.canManage) _push(`<button class="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-black text-xs shadow-lg shadow-emerald-500/25 transition transform active:scale-95"${_scopeId}><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 4v16m8-8H4"${_scopeId}></path></svg> + Tambah Jadwal Baru </button>`);
						else _push(`<!---->`);
						_push(`<button class="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white font-semibold text-xs border border-slate-700 transition"${_scopeId}><svg class="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"${_scopeId}></path></svg> Cetak Jadwal </button></div></div><div class="mt-6 pt-5 border-t border-slate-800 flex flex-wrap items-center justify-between gap-4"${_scopeId}><div class="grid grid-cols-2 w-full sm:w-auto sm:inline-flex p-1 rounded-2xl bg-slate-950/80 border border-slate-800"${_scopeId}><button class="${ssrRenderClass([currentViewMode.value === "my_schedule" ? "bg-indigo-600 text-white shadow-md" : "text-slate-400 hover:text-white", "inline-flex items-center justify-center text-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-2 rounded-xl text-xs font-bold transition"])}"${_scopeId}><svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"${_scopeId}></path></svg><span${_scopeId}>Jadwal Mengajar Saya</span></button><button class="${ssrRenderClass([currentViewMode.value === "classroom" ? "bg-indigo-600 text-white shadow-md" : "text-slate-400 hover:text-white", "inline-flex items-center justify-center text-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-2 rounded-xl text-xs font-bold transition"])}"${_scopeId}><svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"${_scopeId}></path></svg><span${_scopeId}>Jadwal Per Rombel / Kelas</span></button></div><div class="text-xs text-slate-300 flex items-center gap-2"${_scopeId}><span class="${ssrRenderClass([__props.canManage ? "bg-amber-400" : "bg-emerald-400", "w-2 h-2 rounded-full"])}"${_scopeId}></span>`);
						if (__props.canManage) _push(`<span class="text-slate-400"${_scopeId}>Pencatat Jadwal: <strong class="text-amber-300"${_scopeId}>Admin TU / Kurikulum</strong></span>`);
						else _push(`<span class="text-slate-400"${_scopeId}>Pencatat Jadwal: <strong class="text-emerald-300"${_scopeId}>Admin TU</strong> • Status Anda: <strong class="text-white"${_scopeId}>Guru Pengajar</strong></span>`);
						_push(`</div></div></div>`);
						if (currentViewMode.value === "classroom") {
							_push(`<div class="rounded-2xl bg-white dark:bg-slate-800 border border-gray-200/80 dark:border-slate-700/80 p-4 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 print:hidden"${_scopeId}><div class="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 min-w-0"${_scopeId}><label class="text-xs font-bold text-gray-700 dark:text-gray-300 whitespace-nowrap"${_scopeId}> Pilih Rombel / Kelas: </label><select${ssrRenderAttr("value", __props.selectedClassroomId)} class="w-full sm:w-auto max-w-full rounded-xl border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-gray-900 dark:text-white text-xs font-bold focus:ring-indigo-500 focus:border-indigo-500 py-2 px-3 shadow-sm"${_scopeId}><!--[-->`);
							ssrRenderList(__props.classrooms, (cls) => {
								_push(`<option${ssrRenderAttr("value", cls.id)}${_scopeId}> Kelas ${ssrInterpolate(cls.name)} (${ssrInterpolate(cls.department)}) </option>`);
							});
							_push(`<!--]--></select></div><div class="flex sm:hidden overflow-x-auto gap-1 pb-1"${_scopeId}><!--[-->`);
							ssrRenderList(daysConfig, (d) => {
								_push(`<button class="${ssrRenderClass([selectedDayTab.value === d.key ? "bg-indigo-600 text-white shadow-sm" : "bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-300", "px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap"])}"${_scopeId}>${ssrInterpolate(d.label)}</button>`);
							});
							_push(`<!--]--></div><div class="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-2"${_scopeId}><span class="font-bold text-gray-900 dark:text-white"${_scopeId}>${ssrInterpolate(__props.selectedClassroom ? __props.selectedClassroom.name : "Kelas Terpilih")}</span><span${_scopeId}>•</span><span${_scopeId}>${ssrInterpolate(__props.selectedClassroom ? __props.selectedClassroom.department : "Jurusan")}</span></div></div>`);
						} else {
							_push(`<div class="rounded-2xl bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-200/80 dark:border-indigo-800/60 p-4 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-indigo-950 dark:text-indigo-200 print:hidden"${_scopeId}><div class="flex items-start sm:items-center gap-3 min-w-0"${_scopeId}><span class="p-2 rounded-xl bg-indigo-600 text-white font-black text-xs shrink-0"${_scopeId}>👨‍🏫</span><div class="min-w-0 flex-1"${_scopeId}><h4 class="text-xs font-bold text-slate-900 dark:text-white"${_scopeId}>Alokasi Jam Mengajar Pribadi</h4><p class="text-[11px] text-slate-600 dark:text-slate-300"${_scopeId}> Menampilkan seluruh jam mengajar Anda di berbagai kelas. Untuk melihat jadwal mata pelajaran lain di kelas binaan, pilih tab <strong${_scopeId}>&quot;Jadwal Per Rombel / Kelas&quot;</strong> di atas. </p></div></div><div class="flex sm:hidden overflow-x-auto gap-1 pb-1"${_scopeId}><!--[-->`);
							ssrRenderList(daysConfig, (d) => {
								_push(`<button class="${ssrRenderClass([selectedDayTab.value === d.key ? "bg-indigo-600 text-white shadow-sm" : "bg-white dark:bg-slate-800 text-gray-600 dark:text-gray-300", "px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap"])}"${_scopeId}>${ssrInterpolate(d.label)}</button>`);
							});
							_push(`<!--]--></div></div>`);
						}
						_push(`<div class="hidden print:block text-center mb-6"${_scopeId}><h2 class="text-xl font-bold text-black uppercase"${_scopeId}>${ssrInterpolate(currentViewMode.value === "my_schedule" ? `Jadwal Mengajar Guru: ${__props.teacherName}` : `Jadwal Pelajaran Kelas: ${__props.selectedClassroom ? __props.selectedClassroom.name : ""}`)}</h2><p class="text-sm text-gray-700"${_scopeId}>SMK Informatika • Tahun Ajaran ${ssrInterpolate(__props.academicYear)}</p></div><div class="hidden sm:grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 print:grid print:grid-cols-6"${_scopeId}><!--[-->`);
						ssrRenderList(daysConfig, (day) => {
							_push(`<div class="rounded-2xl bg-white dark:bg-slate-800 border border-gray-200/80 dark:border-slate-700/80 shadow-sm flex flex-col overflow-hidden group/col"${_scopeId}><div class="px-4 py-3 border-b border-gray-200 dark:border-slate-700 bg-gray-50/70 dark:bg-slate-850 flex items-center justify-between"${_scopeId}><div class="flex items-center gap-2"${_scopeId}><h3 class="text-xs font-black uppercase tracking-wider text-gray-900 dark:text-white"${_scopeId}>${ssrInterpolate(day.label)}</h3><span class="${ssrRenderClass([day.iconBg, "px-2 py-0.5 rounded-md text-[10px] font-bold"])}"${_scopeId}>${ssrInterpolate((__props.schedules[day.key] || []).length)}</span></div>`);
							if (__props.canManage) _push(`<button class="p-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950 dark:hover:bg-indigo-900 text-indigo-600 dark:text-indigo-300 transition print:hidden" title="Tambah jadwal di hari ini"${_scopeId}><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 4v16m8-8H4"${_scopeId}></path></svg></button>`);
							else _push(`<!---->`);
							_push(`</div><div class="p-3 space-y-2.5 flex-1 overflow-y-auto min-h-[300px] flex flex-col justify-between"${_scopeId}><div class="space-y-2.5"${_scopeId}><!--[-->`);
							ssrRenderList(__props.schedules[day.key] || [], (item, idx) => {
								_push(`<div class="${ssrRenderClass([[item.is_my_subject ? "border-indigo-400 dark:border-indigo-500 bg-indigo-50/40 dark:bg-indigo-950/30 ring-1 ring-indigo-400/30" : "border-gray-200/70 dark:border-slate-700/60 bg-gray-50/50 dark:bg-slate-900/50"], "relative group p-3 rounded-xl border transition hover:shadow-sm"])}"${_scopeId}><div class="flex items-center justify-between gap-1 mb-1.5"${_scopeId}><span class="px-2 py-0.5 rounded-md bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 font-mono text-[10px] font-bold text-indigo-600 dark:text-indigo-400"${_scopeId}>${ssrInterpolate(item.time)}</span><div class="flex items-center gap-1"${_scopeId}>`);
								if (item.is_my_subject && currentViewMode.value === "classroom") _push(`<span class="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-300/50"${_scopeId}> Jam Anda </span>`);
								else _push(`<!---->`);
								_push(`<span class="${ssrRenderClass([{
									"bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300": item.subject_type === "kejuruan",
									"bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300": item.subject_type === "umum",
									"bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300": item.subject_type === "mulok"
								}, "text-[9px] font-black uppercase px-1.5 py-0.2 rounded"])}"${_scopeId}>${ssrInterpolate(item.subject_code)}</span>`);
								if (__props.canManage && item.id) _push(`<button class="opacity-0 group-hover:opacity-100 p-0.5 rounded hover:bg-rose-100 text-rose-500 transition print:hidden" title="Hapus jadwal ini"${_scopeId}><svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"${_scopeId}></path></svg></button>`);
								else _push(`<!---->`);
								_push(`</div></div>`);
								if (currentViewMode.value === "my_schedule" || item.classroom) _push(`<div class="mb-1"${_scopeId}><span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-indigo-100 dark:bg-indigo-900/50 text-indigo-800 dark:text-indigo-200 text-[10px] font-extrabold"${_scopeId}> 🏫 ${ssrInterpolate(item.classroom)}</span></div>`);
								else _push(`<!---->`);
								_push(`<h4 class="text-xs font-bold text-gray-900 dark:text-white leading-snug"${_scopeId}>${ssrInterpolate(item.subject)}</h4>`);
								if (currentViewMode.value !== "my_schedule") _push(`<p class="text-[11px] text-gray-600 dark:text-gray-300 mt-1 flex items-center gap-1.5"${_scopeId}><svg class="w-3 h-3 text-slate-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"${_scopeId}></path></svg><span class="truncate"${_scopeId}>${ssrInterpolate(item.teacher)}</span></p>`);
								else _push(`<!---->`);
								_push(`<div class="mt-2 pt-2 border-t border-gray-200/50 dark:border-slate-700/40 text-[10px] text-gray-500 dark:text-gray-400 flex items-center justify-between"${_scopeId}><span class="truncate"${_scopeId}>📍 ${ssrInterpolate(item.room)}</span><span class="font-mono text-[9px] text-slate-400"${_scopeId}>Jam ke-${ssrInterpolate(item.order)}</span></div></div>`);
							});
							_push(`<!--]-->`);
							if (!__props.schedules[day.key] || __props.schedules[day.key].length === 0) _push(`<div class="py-6 text-center text-xs text-gray-400 dark:text-gray-500"${_scopeId}> Belum ada jadwal </div>`);
							else _push(`<!---->`);
							_push(`</div>`);
							if (__props.canManage) _push(`<button class="w-full mt-3 py-2.5 px-3 rounded-xl border border-dashed border-gray-300 dark:border-slate-700 hover:border-indigo-500 dark:hover:border-indigo-500 text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-300 text-xs font-bold flex items-center justify-center gap-1.5 transition bg-white/40 dark:bg-slate-800/40 hover:bg-indigo-50/50 dark:hover:bg-indigo-950/20 print:hidden"${_scopeId}><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"${_scopeId}></path></svg> Tambah (${ssrInterpolate(day.label)}) </button>`);
							else _push(`<!---->`);
							_push(`</div></div>`);
						});
						_push(`<!--]--></div><div class="sm:hidden print:hidden space-y-4"${_scopeId}><div class="rounded-2xl bg-white dark:bg-slate-800 border border-gray-200/80 dark:border-slate-700/80 p-4 shadow-sm space-y-3"${_scopeId}><div class="flex items-center justify-between"${_scopeId}><h3 class="text-sm font-black uppercase text-gray-900 dark:text-white flex items-center gap-2"${_scopeId}><span class="w-2.5 h-2.5 rounded-full bg-indigo-600"${_scopeId}></span> Jadwal Hari ${ssrInterpolate(daysConfig.find((d) => d.key === selectedDayTab.value)?.label)}</h3>`);
						if (__props.canManage) _push(`<button class="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold flex items-center gap-1 shadow"${_scopeId}> + Tambah </button>`);
						else _push(`<!---->`);
						_push(`</div><!--[-->`);
						ssrRenderList(__props.schedules[selectedDayTab.value] || [], (item, idx) => {
							_push(`<div class="p-4 rounded-xl border border-gray-200/70 dark:border-slate-700/60 bg-gray-50/50 dark:bg-slate-900/50 space-y-2 relative"${_scopeId}><div class="flex items-center justify-between"${_scopeId}><span class="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400 px-2 py-0.5 rounded bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700"${_scopeId}>${ssrInterpolate(item.time)}</span><div class="flex items-center gap-2"${_scopeId}><span class="text-[10px] font-bold px-2 py-0.5 rounded uppercase bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300"${_scopeId}>${ssrInterpolate(item.subject_type)}</span>`);
							if (__props.canManage && item.id) _push(`<button class="text-rose-500 p-1"${_scopeId}> 🗑️ </button>`);
							else _push(`<!---->`);
							_push(`</div></div><h4 class="text-sm font-bold text-gray-900 dark:text-white"${_scopeId}>${ssrInterpolate(item.subject)}</h4><p class="text-xs text-gray-600 dark:text-gray-300"${_scopeId}>👨‍🏫 ${ssrInterpolate(item.teacher)}</p><p class="text-xs text-gray-500 dark:text-gray-400"${_scopeId}>📍 ${ssrInterpolate(item.room)} (Jam ke-${ssrInterpolate(item.order)})</p></div>`);
						});
						_push(`<!--]-->`);
						if (!__props.schedules[selectedDayTab.value] || __props.schedules[selectedDayTab.value].length === 0) _push(`<div class="py-6 text-center text-xs text-gray-400"${_scopeId}> Tidak ada kegiatan belajar mengajar pada hari ini. </div>`);
						else _push(`<!---->`);
						_push(`</div></div>`);
						if (showModal.value) {
							_push(`<div class="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4"${_scopeId}><div class="relative w-full max-w-lg rounded-3xl bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200"${_scopeId}><div class="px-6 py-5 border-b border-gray-200 dark:border-slate-800 flex items-center justify-between bg-gray-50/70 dark:bg-slate-850"${_scopeId}><div${_scopeId}><h3 class="text-base font-black text-gray-900 dark:text-white flex items-center gap-2"${_scopeId}><span class="p-1.5 rounded-lg bg-indigo-600 text-white"${_scopeId}><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 4v16m8-8H4"${_scopeId}></path></svg></span> Tambah Jadwal Pelajaran </h3><p class="text-xs text-gray-500 dark:text-gray-400 mt-0.5"${_scopeId}> Kelas: <strong class="text-indigo-600 dark:text-indigo-400"${_scopeId}>${ssrInterpolate(__props.selectedClassroom ? __props.selectedClassroom.name : "-")}</strong></p></div><button class="p-2 rounded-xl text-gray-400 hover:text-gray-700 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-800 transition"${_scopeId}> ✕ </button></div><form class="p-6 space-y-4"${_scopeId}><div${_scopeId}><label class="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5"${_scopeId}> Hari Pelajaran: </label><div class="grid grid-cols-6 gap-1.5"${_scopeId}><!--[-->`);
							ssrRenderList(daysConfig, (d) => {
								_push(`<button type="button" class="${ssrRenderClass([unref(form).day_of_week === d.key ? "bg-indigo-600 text-white shadow" : "bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200", "py-1.5 px-2 rounded-xl text-xs font-bold transition text-center"])}"${_scopeId}>${ssrInterpolate(d.label)}</button>`);
							});
							_push(`<!--]--></div></div><div${_scopeId}><label class="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5"${_scopeId}> Mata Pelajaran: </label><select required class="w-full rounded-xl border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white text-xs font-semibold focus:ring-indigo-500 focus:border-indigo-500 py-2.5 px-3"${_scopeId}><option value="" disabled${ssrIncludeBooleanAttr(Array.isArray(unref(form).subject_id) ? ssrLooseContain(unref(form).subject_id, "") : ssrLooseEqual(unref(form).subject_id, "")) ? " selected" : ""}${_scopeId}>Pilih Mata Pelajaran...</option><!--[-->`);
							ssrRenderList(__props.subjects, (sub) => {
								_push(`<option${ssrRenderAttr("value", sub.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(form).subject_id) ? ssrLooseContain(unref(form).subject_id, sub.id) : ssrLooseEqual(unref(form).subject_id, sub.id)) ? " selected" : ""}${_scopeId}> [${ssrInterpolate(sub.code)}] ${ssrInterpolate(sub.name)} (${ssrInterpolate(sub.type)}) </option>`);
							});
							_push(`<!--]--></select>`);
							if (__props.subjects.length === 0) _push(`<p class="text-[11px] text-amber-500 mt-1"${_scopeId}> Belum ada mata pelajaran terdaftar. Silakan buat di Database Master. </p>`);
							else _push(`<!---->`);
							_push(`</div><div${_scopeId}><label class="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5"${_scopeId}> Guru Pengajar: </label><select required class="w-full rounded-xl border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white text-xs font-semibold focus:ring-indigo-500 focus:border-indigo-500 py-2.5 px-3"${_scopeId}><option value="" disabled${ssrIncludeBooleanAttr(Array.isArray(unref(form).teacher_user_id) ? ssrLooseContain(unref(form).teacher_user_id, "") : ssrLooseEqual(unref(form).teacher_user_id, "")) ? " selected" : ""}${_scopeId}>Pilih Guru Pengajar...</option><!--[-->`);
							ssrRenderList(__props.teachers, (teacher) => {
								_push(`<option${ssrRenderAttr("value", teacher.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(form).teacher_user_id) ? ssrLooseContain(unref(form).teacher_user_id, teacher.id) : ssrLooseEqual(unref(form).teacher_user_id, teacher.id)) ? " selected" : ""}${_scopeId}>${ssrInterpolate(teacher.name)}</option>`);
							});
							_push(`<!--]--></select></div><div${_scopeId}><div class="flex items-center justify-between mb-1.5"${_scopeId}><label class="text-xs font-bold text-gray-700 dark:text-gray-300"${_scopeId}> Preset Slot Jam Pelajaran: </label><span class="text-[10px] text-indigo-600 dark:text-indigo-400 font-semibold"${_scopeId}> Klik salah satu untuk isi otomatis </span></div><div class="grid grid-cols-5 gap-1.5"${_scopeId}><!--[-->`);
							ssrRenderList(presetTimeSlots, (p) => {
								_push(`<button type="button" class="${ssrRenderClass([unref(form).order === p.order ? "bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-700 dark:text-emerald-300 font-black" : "bg-gray-50 dark:bg-slate-800 border-gray-200 dark:border-slate-700 text-gray-600 dark:text-gray-400 hover:border-gray-400", "p-1.5 rounded-xl border text-center transition"])}"${_scopeId}><div class="text-[11px] font-bold"${_scopeId}>${ssrInterpolate(p.label)}</div><div class="text-[9px] font-mono mt-0.5"${_scopeId}>${ssrInterpolate(p.start)}</div></button>`);
							});
							_push(`<!--]--></div></div><div class="grid grid-cols-3 gap-3"${_scopeId}><div${_scopeId}><label class="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1"${_scopeId}> Jam Ke-: </label><input${ssrRenderAttr("value", unref(form).order)} type="number" min="1" max="12" required class="w-full rounded-xl border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white text-xs font-bold py-2 px-3"${_scopeId}></div><div${_scopeId}><label class="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1"${_scopeId}> Jam Mulai: </label><input${ssrRenderAttr("value", unref(form).start_time)} type="time" required class="w-full rounded-xl border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white text-xs font-mono font-bold py-2 px-3"${_scopeId}></div><div${_scopeId}><label class="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1"${_scopeId}> Jam Selesai: </label><input${ssrRenderAttr("value", unref(form).end_time)} type="time" required class="w-full rounded-xl border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white text-xs font-mono font-bold py-2 px-3"${_scopeId}></div></div><div${_scopeId}><label class="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1"${_scopeId}> Ruangan / Laboratorium: </label><input${ssrRenderAttr("value", unref(form).room)} type="text" placeholder="Contoh: Lab Komputer 1, Ruang 101" class="w-full rounded-xl border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white text-xs py-2 px-3"${_scopeId}></div><div class="pt-3 border-t border-gray-200 dark:border-slate-800 flex items-center justify-end gap-3"${_scopeId}><button type="button" class="px-4 py-2.5 rounded-xl border border-gray-300 dark:border-slate-700 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-800 text-xs font-semibold transition"${_scopeId}> Batal </button><button type="submit"${ssrIncludeBooleanAttr(unref(form).processing) ? " disabled" : ""} class="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-black text-xs shadow-lg shadow-emerald-500/25 transition disabled:opacity-50"${_scopeId}>${ssrInterpolate(unref(form).processing ? "Menyimpan..." : "Simpan Jadwal Pelajaran")}</button></div></form></div></div>`);
						} else _push(`<!---->`);
						_push(`</div>`);
						_push(ssrRenderComponent(_sfc_main$2, {
							show: isImportModalOpen.value,
							title: "Import Massal Jadwal Pelajaran",
							description: "Unggah alokasi jadwal kelas, mapel, dan guru pengajar dari CSV atau Excel (.xlsx).",
							"template-url": _ctx.route("academic.schedules.template"),
							"import-url": _ctx.route("academic.schedules.import"),
							"sample-columns": [
								"classroom_name",
								"day_of_week",
								"start_time",
								"end_time",
								"subject_code",
								"teacher_email",
								"room",
								"order"
							],
							onClose: ($event) => isImportModalOpen.value = false
						}, null, _parent, _scopeId));
					} else return [createVNode("div", { class: "p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl w-full min-w-0 mx-auto print:p-0" }, [
						createVNode("div", { class: "relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 shadow-2xl p-4 sm:p-8 text-white print:hidden" }, [createVNode("div", { class: "relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6" }, [createVNode("div", null, [
							createVNode("div", { class: "flex flex-wrap items-center gap-2 mb-2" }, [createVNode("span", { class: "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-400/30" }, toDisplayString(currentViewMode.value === "my_schedule" ? "👨‍🏫 Agenda Mengajar Pribadi" : "🏫 Master Jadwal Rombel"), 1), createVNode("span", { class: "inline-flex items-center px-3 py-1 rounded-full text-xs font-mono font-medium bg-slate-800 text-slate-300 border border-slate-700" }, " TA " + toDisplayString(__props.academicYear), 1)]),
							createVNode("h1", { class: "text-2xl sm:text-3xl font-black tracking-tight text-white" }, toDisplayString(currentViewMode.value === "my_schedule" ? "Jadwal Mengajar Saya" : "Jadwal Pelajaran Kelas"), 1),
							createVNode("p", { class: "text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl" }, toDisplayString(currentViewMode.value === "my_schedule" ? `Selamat datang, ${__props.teacherName}. Berikut adalah alokasi jam tatap muka Anda di setiap rombel kelas.` : "Master alokasi jam belajar dan jadwal mata pelajaran seluruh rombongan belajar sekolah."), 1)
						]), createVNode("div", { class: "flex flex-wrap items-center gap-3 shrink-0" }, [
							__props.canManage ? (openBlock(), createBlock("button", {
								key: 0,
								type: "button",
								onClick: ($event) => isImportModalOpen.value = true,
								class: "inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white font-semibold text-xs border border-slate-700 transition"
							}, " Import CSV/Excel ", 8, ["onClick"])) : createCommentVNode("", true),
							__props.canManage ? (openBlock(), createBlock("button", {
								key: 1,
								onClick: ($event) => openModalForDay(selectedDayTab.value),
								class: "inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-black text-xs shadow-lg shadow-emerald-500/25 transition transform active:scale-95"
							}, [(openBlock(), createBlock("svg", {
								class: "w-4 h-4",
								fill: "none",
								stroke: "currentColor",
								viewBox: "0 0 24 24"
							}, [createVNode("path", {
								"stroke-linecap": "round",
								"stroke-linejoin": "round",
								"stroke-width": "2.5",
								d: "M12 4v16m8-8H4"
							})])), createTextVNode(" + Tambah Jadwal Baru ")], 8, ["onClick"])) : createCommentVNode("", true),
							createVNode("button", {
								onClick: printTimetable,
								class: "inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white font-semibold text-xs border border-slate-700 transition"
							}, [(openBlock(), createBlock("svg", {
								class: "w-4 h-4 text-slate-400",
								fill: "none",
								stroke: "currentColor",
								viewBox: "0 0 24 24"
							}, [createVNode("path", {
								"stroke-linecap": "round",
								"stroke-linejoin": "round",
								"stroke-width": "2",
								d: "M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
							})])), createTextVNode(" Cetak Jadwal ")])
						])]), createVNode("div", { class: "mt-6 pt-5 border-t border-slate-800 flex flex-wrap items-center justify-between gap-4" }, [createVNode("div", { class: "grid grid-cols-2 w-full sm:w-auto sm:inline-flex p-1 rounded-2xl bg-slate-950/80 border border-slate-800" }, [createVNode("button", {
							onClick: ($event) => switchViewMode("my_schedule"),
							class: [currentViewMode.value === "my_schedule" ? "bg-indigo-600 text-white shadow-md" : "text-slate-400 hover:text-white", "inline-flex items-center justify-center text-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-2 rounded-xl text-xs font-bold transition"]
						}, [(openBlock(), createBlock("svg", {
							class: "w-4 h-4 shrink-0",
							fill: "none",
							stroke: "currentColor",
							viewBox: "0 0 24 24"
						}, [createVNode("path", {
							"stroke-linecap": "round",
							"stroke-linejoin": "round",
							"stroke-width": "2",
							d: "M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
						})])), createVNode("span", null, "Jadwal Mengajar Saya")], 10, ["onClick"]), createVNode("button", {
							onClick: ($event) => switchViewMode("classroom"),
							class: [currentViewMode.value === "classroom" ? "bg-indigo-600 text-white shadow-md" : "text-slate-400 hover:text-white", "inline-flex items-center justify-center text-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-2 rounded-xl text-xs font-bold transition"]
						}, [(openBlock(), createBlock("svg", {
							class: "w-4 h-4 shrink-0",
							fill: "none",
							stroke: "currentColor",
							viewBox: "0 0 24 24"
						}, [createVNode("path", {
							"stroke-linecap": "round",
							"stroke-linejoin": "round",
							"stroke-width": "2",
							d: "M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
						})])), createVNode("span", null, "Jadwal Per Rombel / Kelas")], 10, ["onClick"])]), createVNode("div", { class: "text-xs text-slate-300 flex items-center gap-2" }, [createVNode("span", { class: ["w-2 h-2 rounded-full", __props.canManage ? "bg-amber-400" : "bg-emerald-400"] }, null, 2), __props.canManage ? (openBlock(), createBlock("span", {
							key: 0,
							class: "text-slate-400"
						}, [createTextVNode("Pencatat Jadwal: "), createVNode("strong", { class: "text-amber-300" }, "Admin TU / Kurikulum")])) : (openBlock(), createBlock("span", {
							key: 1,
							class: "text-slate-400"
						}, [
							createTextVNode("Pencatat Jadwal: "),
							createVNode("strong", { class: "text-emerald-300" }, "Admin TU"),
							createTextVNode(" • Status Anda: "),
							createVNode("strong", { class: "text-white" }, "Guru Pengajar")
						]))])])]),
						currentViewMode.value === "classroom" ? (openBlock(), createBlock("div", {
							key: 0,
							class: "rounded-2xl bg-white dark:bg-slate-800 border border-gray-200/80 dark:border-slate-700/80 p-4 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 print:hidden"
						}, [
							createVNode("div", { class: "flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 min-w-0" }, [createVNode("label", { class: "text-xs font-bold text-gray-700 dark:text-gray-300 whitespace-nowrap" }, " Pilih Rombel / Kelas: "), createVNode("select", {
								value: __props.selectedClassroomId,
								onChange: onClassChange,
								class: "w-full sm:w-auto max-w-full rounded-xl border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-gray-900 dark:text-white text-xs font-bold focus:ring-indigo-500 focus:border-indigo-500 py-2 px-3 shadow-sm"
							}, [(openBlock(true), createBlock(Fragment, null, renderList(__props.classrooms, (cls) => {
								return openBlock(), createBlock("option", {
									key: cls.id,
									value: cls.id
								}, " Kelas " + toDisplayString(cls.name) + " (" + toDisplayString(cls.department) + ") ", 9, ["value"]);
							}), 128))], 40, ["value"])]),
							createVNode("div", { class: "flex sm:hidden overflow-x-auto gap-1 pb-1" }, [(openBlock(), createBlock(Fragment, null, renderList(daysConfig, (d) => {
								return createVNode("button", {
									key: d.key,
									onClick: ($event) => selectedDayTab.value = d.key,
									class: ["px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap", selectedDayTab.value === d.key ? "bg-indigo-600 text-white shadow-sm" : "bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-300"]
								}, toDisplayString(d.label), 11, ["onClick"]);
							}), 64))]),
							createVNode("div", { class: "text-xs text-gray-500 dark:text-gray-400 flex items-center gap-2" }, [
								createVNode("span", { class: "font-bold text-gray-900 dark:text-white" }, toDisplayString(__props.selectedClassroom ? __props.selectedClassroom.name : "Kelas Terpilih"), 1),
								createVNode("span", null, "•"),
								createVNode("span", null, toDisplayString(__props.selectedClassroom ? __props.selectedClassroom.department : "Jurusan"), 1)
							])
						])) : (openBlock(), createBlock("div", {
							key: 1,
							class: "rounded-2xl bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-200/80 dark:border-indigo-800/60 p-4 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-indigo-950 dark:text-indigo-200 print:hidden"
						}, [createVNode("div", { class: "flex items-start sm:items-center gap-3 min-w-0" }, [createVNode("span", { class: "p-2 rounded-xl bg-indigo-600 text-white font-black text-xs shrink-0" }, "👨‍🏫"), createVNode("div", { class: "min-w-0 flex-1" }, [createVNode("h4", { class: "text-xs font-bold text-slate-900 dark:text-white" }, "Alokasi Jam Mengajar Pribadi"), createVNode("p", { class: "text-[11px] text-slate-600 dark:text-slate-300" }, [
							createTextVNode(" Menampilkan seluruh jam mengajar Anda di berbagai kelas. Untuk melihat jadwal mata pelajaran lain di kelas binaan, pilih tab "),
							createVNode("strong", null, "\"Jadwal Per Rombel / Kelas\""),
							createTextVNode(" di atas. ")
						])])]), createVNode("div", { class: "flex sm:hidden overflow-x-auto gap-1 pb-1" }, [(openBlock(), createBlock(Fragment, null, renderList(daysConfig, (d) => {
							return createVNode("button", {
								key: d.key,
								onClick: ($event) => selectedDayTab.value = d.key,
								class: ["px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap", selectedDayTab.value === d.key ? "bg-indigo-600 text-white shadow-sm" : "bg-white dark:bg-slate-800 text-gray-600 dark:text-gray-300"]
							}, toDisplayString(d.label), 11, ["onClick"]);
						}), 64))])])),
						createVNode("div", { class: "hidden print:block text-center mb-6" }, [createVNode("h2", { class: "text-xl font-bold text-black uppercase" }, toDisplayString(currentViewMode.value === "my_schedule" ? `Jadwal Mengajar Guru: ${__props.teacherName}` : `Jadwal Pelajaran Kelas: ${__props.selectedClassroom ? __props.selectedClassroom.name : ""}`), 1), createVNode("p", { class: "text-sm text-gray-700" }, "SMK Informatika • Tahun Ajaran " + toDisplayString(__props.academicYear), 1)]),
						createVNode("div", { class: "hidden sm:grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 print:grid print:grid-cols-6" }, [(openBlock(), createBlock(Fragment, null, renderList(daysConfig, (day) => {
							return createVNode("div", {
								key: day.key,
								class: "rounded-2xl bg-white dark:bg-slate-800 border border-gray-200/80 dark:border-slate-700/80 shadow-sm flex flex-col overflow-hidden group/col"
							}, [createVNode("div", { class: "px-4 py-3 border-b border-gray-200 dark:border-slate-700 bg-gray-50/70 dark:bg-slate-850 flex items-center justify-between" }, [createVNode("div", { class: "flex items-center gap-2" }, [createVNode("h3", { class: "text-xs font-black uppercase tracking-wider text-gray-900 dark:text-white" }, toDisplayString(day.label), 1), createVNode("span", { class: ["px-2 py-0.5 rounded-md text-[10px] font-bold", day.iconBg] }, toDisplayString((__props.schedules[day.key] || []).length), 3)]), __props.canManage ? (openBlock(), createBlock("button", {
								key: 0,
								onClick: ($event) => openModalForDay(day.key),
								class: "p-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950 dark:hover:bg-indigo-900 text-indigo-600 dark:text-indigo-300 transition print:hidden",
								title: "Tambah jadwal di hari ini"
							}, [(openBlock(), createBlock("svg", {
								class: "w-4 h-4",
								fill: "none",
								stroke: "currentColor",
								viewBox: "0 0 24 24"
							}, [createVNode("path", {
								"stroke-linecap": "round",
								"stroke-linejoin": "round",
								"stroke-width": "2.5",
								d: "M12 4v16m8-8H4"
							})]))], 8, ["onClick"])) : createCommentVNode("", true)]), createVNode("div", { class: "p-3 space-y-2.5 flex-1 overflow-y-auto min-h-[300px] flex flex-col justify-between" }, [createVNode("div", { class: "space-y-2.5" }, [(openBlock(true), createBlock(Fragment, null, renderList(__props.schedules[day.key] || [], (item, idx) => {
								return openBlock(), createBlock("div", {
									key: idx,
									class: ["relative group p-3 rounded-xl border transition hover:shadow-sm", [item.is_my_subject ? "border-indigo-400 dark:border-indigo-500 bg-indigo-50/40 dark:bg-indigo-950/30 ring-1 ring-indigo-400/30" : "border-gray-200/70 dark:border-slate-700/60 bg-gray-50/50 dark:bg-slate-900/50"]]
								}, [
									createVNode("div", { class: "flex items-center justify-between gap-1 mb-1.5" }, [createVNode("span", { class: "px-2 py-0.5 rounded-md bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 font-mono text-[10px] font-bold text-indigo-600 dark:text-indigo-400" }, toDisplayString(item.time), 1), createVNode("div", { class: "flex items-center gap-1" }, [
										item.is_my_subject && currentViewMode.value === "classroom" ? (openBlock(), createBlock("span", {
											key: 0,
											class: "text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-300/50"
										}, " Jam Anda ")) : createCommentVNode("", true),
										createVNode("span", { class: ["text-[9px] font-black uppercase px-1.5 py-0.2 rounded", {
											"bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300": item.subject_type === "kejuruan",
											"bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300": item.subject_type === "umum",
											"bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300": item.subject_type === "mulok"
										}] }, toDisplayString(item.subject_code), 3),
										__props.canManage && item.id ? (openBlock(), createBlock("button", {
											key: 1,
											onClick: ($event) => deleteSchedule(item.id, item.subject),
											class: "opacity-0 group-hover:opacity-100 p-0.5 rounded hover:bg-rose-100 text-rose-500 transition print:hidden",
											title: "Hapus jadwal ini"
										}, [(openBlock(), createBlock("svg", {
											class: "w-3.5 h-3.5",
											fill: "none",
											stroke: "currentColor",
											viewBox: "0 0 24 24"
										}, [createVNode("path", {
											"stroke-linecap": "round",
											"stroke-linejoin": "round",
											"stroke-width": "2",
											d: "M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
										})]))], 8, ["onClick"])) : createCommentVNode("", true)
									])]),
									currentViewMode.value === "my_schedule" || item.classroom ? (openBlock(), createBlock("div", {
										key: 0,
										class: "mb-1"
									}, [createVNode("span", { class: "inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-indigo-100 dark:bg-indigo-900/50 text-indigo-800 dark:text-indigo-200 text-[10px] font-extrabold" }, " 🏫 " + toDisplayString(item.classroom), 1)])) : createCommentVNode("", true),
									createVNode("h4", { class: "text-xs font-bold text-gray-900 dark:text-white leading-snug" }, toDisplayString(item.subject), 1),
									currentViewMode.value !== "my_schedule" ? (openBlock(), createBlock("p", {
										key: 1,
										class: "text-[11px] text-gray-600 dark:text-gray-300 mt-1 flex items-center gap-1.5"
									}, [(openBlock(), createBlock("svg", {
										class: "w-3 h-3 text-slate-400 shrink-0",
										fill: "none",
										stroke: "currentColor",
										viewBox: "0 0 24 24"
									}, [createVNode("path", {
										"stroke-linecap": "round",
										"stroke-linejoin": "round",
										"stroke-width": "2",
										d: "M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
									})])), createVNode("span", { class: "truncate" }, toDisplayString(item.teacher), 1)])) : createCommentVNode("", true),
									createVNode("div", { class: "mt-2 pt-2 border-t border-gray-200/50 dark:border-slate-700/40 text-[10px] text-gray-500 dark:text-gray-400 flex items-center justify-between" }, [createVNode("span", { class: "truncate" }, "📍 " + toDisplayString(item.room), 1), createVNode("span", { class: "font-mono text-[9px] text-slate-400" }, "Jam ke-" + toDisplayString(item.order), 1)])
								], 2);
							}), 128)), !__props.schedules[day.key] || __props.schedules[day.key].length === 0 ? (openBlock(), createBlock("div", {
								key: 0,
								class: "py-6 text-center text-xs text-gray-400 dark:text-gray-500"
							}, " Belum ada jadwal ")) : createCommentVNode("", true)]), __props.canManage ? (openBlock(), createBlock("button", {
								key: 0,
								onClick: ($event) => openModalForDay(day.key),
								class: "w-full mt-3 py-2.5 px-3 rounded-xl border border-dashed border-gray-300 dark:border-slate-700 hover:border-indigo-500 dark:hover:border-indigo-500 text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-300 text-xs font-bold flex items-center justify-center gap-1.5 transition bg-white/40 dark:bg-slate-800/40 hover:bg-indigo-50/50 dark:hover:bg-indigo-950/20 print:hidden"
							}, [(openBlock(), createBlock("svg", {
								class: "w-4 h-4",
								fill: "none",
								stroke: "currentColor",
								viewBox: "0 0 24 24"
							}, [createVNode("path", {
								"stroke-linecap": "round",
								"stroke-linejoin": "round",
								"stroke-width": "2",
								d: "M12 4v16m8-8H4"
							})])), createTextVNode(" Tambah (" + toDisplayString(day.label) + ") ", 1)], 8, ["onClick"])) : createCommentVNode("", true)])]);
						}), 64))]),
						createVNode("div", { class: "sm:hidden print:hidden space-y-4" }, [createVNode("div", { class: "rounded-2xl bg-white dark:bg-slate-800 border border-gray-200/80 dark:border-slate-700/80 p-4 shadow-sm space-y-3" }, [
							createVNode("div", { class: "flex items-center justify-between" }, [createVNode("h3", { class: "text-sm font-black uppercase text-gray-900 dark:text-white flex items-center gap-2" }, [createVNode("span", { class: "w-2.5 h-2.5 rounded-full bg-indigo-600" }), createTextVNode(" Jadwal Hari " + toDisplayString(daysConfig.find((d) => d.key === selectedDayTab.value)?.label), 1)]), __props.canManage ? (openBlock(), createBlock("button", {
								key: 0,
								onClick: ($event) => openModalForDay(selectedDayTab.value),
								class: "px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold flex items-center gap-1 shadow"
							}, " + Tambah ", 8, ["onClick"])) : createCommentVNode("", true)]),
							(openBlock(true), createBlock(Fragment, null, renderList(__props.schedules[selectedDayTab.value] || [], (item, idx) => {
								return openBlock(), createBlock("div", {
									key: idx,
									class: "p-4 rounded-xl border border-gray-200/70 dark:border-slate-700/60 bg-gray-50/50 dark:bg-slate-900/50 space-y-2 relative"
								}, [
									createVNode("div", { class: "flex items-center justify-between" }, [createVNode("span", { class: "font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400 px-2 py-0.5 rounded bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700" }, toDisplayString(item.time), 1), createVNode("div", { class: "flex items-center gap-2" }, [createVNode("span", { class: "text-[10px] font-bold px-2 py-0.5 rounded uppercase bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300" }, toDisplayString(item.subject_type), 1), __props.canManage && item.id ? (openBlock(), createBlock("button", {
										key: 0,
										onClick: ($event) => deleteSchedule(item.id, item.subject),
										class: "text-rose-500 p-1"
									}, " 🗑️ ", 8, ["onClick"])) : createCommentVNode("", true)])]),
									createVNode("h4", { class: "text-sm font-bold text-gray-900 dark:text-white" }, toDisplayString(item.subject), 1),
									createVNode("p", { class: "text-xs text-gray-600 dark:text-gray-300" }, "👨‍🏫 " + toDisplayString(item.teacher), 1),
									createVNode("p", { class: "text-xs text-gray-500 dark:text-gray-400" }, "📍 " + toDisplayString(item.room) + " (Jam ke-" + toDisplayString(item.order) + ")", 1)
								]);
							}), 128)),
							!__props.schedules[selectedDayTab.value] || __props.schedules[selectedDayTab.value].length === 0 ? (openBlock(), createBlock("div", {
								key: 0,
								class: "py-6 text-center text-xs text-gray-400"
							}, " Tidak ada kegiatan belajar mengajar pada hari ini. ")) : createCommentVNode("", true)
						])]),
						showModal.value ? (openBlock(), createBlock("div", {
							key: 2,
							class: "fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4"
						}, [createVNode("div", { class: "relative w-full max-w-lg rounded-3xl bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200" }, [createVNode("div", { class: "px-6 py-5 border-b border-gray-200 dark:border-slate-800 flex items-center justify-between bg-gray-50/70 dark:bg-slate-850" }, [createVNode("div", null, [createVNode("h3", { class: "text-base font-black text-gray-900 dark:text-white flex items-center gap-2" }, [createVNode("span", { class: "p-1.5 rounded-lg bg-indigo-600 text-white" }, [(openBlock(), createBlock("svg", {
							class: "w-4 h-4",
							fill: "none",
							stroke: "currentColor",
							viewBox: "0 0 24 24"
						}, [createVNode("path", {
							"stroke-linecap": "round",
							"stroke-linejoin": "round",
							"stroke-width": "2.5",
							d: "M12 4v16m8-8H4"
						})]))]), createTextVNode(" Tambah Jadwal Pelajaran ")]), createVNode("p", { class: "text-xs text-gray-500 dark:text-gray-400 mt-0.5" }, [createTextVNode(" Kelas: "), createVNode("strong", { class: "text-indigo-600 dark:text-indigo-400" }, toDisplayString(__props.selectedClassroom ? __props.selectedClassroom.name : "-"), 1)])]), createVNode("button", {
							onClick: ($event) => showModal.value = false,
							class: "p-2 rounded-xl text-gray-400 hover:text-gray-700 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-800 transition"
						}, " ✕ ", 8, ["onClick"])]), createVNode("form", {
							onSubmit: withModifiers(submitSchedule, ["prevent"]),
							class: "p-6 space-y-4"
						}, [
							createVNode("div", null, [createVNode("label", { class: "block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5" }, " Hari Pelajaran: "), createVNode("div", { class: "grid grid-cols-6 gap-1.5" }, [(openBlock(), createBlock(Fragment, null, renderList(daysConfig, (d) => {
								return createVNode("button", {
									type: "button",
									key: d.key,
									onClick: ($event) => unref(form).day_of_week = d.key,
									class: ["py-1.5 px-2 rounded-xl text-xs font-bold transition text-center", unref(form).day_of_week === d.key ? "bg-indigo-600 text-white shadow" : "bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200"]
								}, toDisplayString(d.label), 11, ["onClick"]);
							}), 64))])]),
							createVNode("div", null, [
								createVNode("label", { class: "block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5" }, " Mata Pelajaran: "),
								withDirectives(createVNode("select", {
									"onUpdate:modelValue": ($event) => unref(form).subject_id = $event,
									required: "",
									class: "w-full rounded-xl border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white text-xs font-semibold focus:ring-indigo-500 focus:border-indigo-500 py-2.5 px-3"
								}, [createVNode("option", {
									value: "",
									disabled: ""
								}, "Pilih Mata Pelajaran..."), (openBlock(true), createBlock(Fragment, null, renderList(__props.subjects, (sub) => {
									return openBlock(), createBlock("option", {
										key: sub.id,
										value: sub.id
									}, " [" + toDisplayString(sub.code) + "] " + toDisplayString(sub.name) + " (" + toDisplayString(sub.type) + ") ", 9, ["value"]);
								}), 128))], 8, ["onUpdate:modelValue"]), [[vModelSelect, unref(form).subject_id]]),
								__props.subjects.length === 0 ? (openBlock(), createBlock("p", {
									key: 0,
									class: "text-[11px] text-amber-500 mt-1"
								}, " Belum ada mata pelajaran terdaftar. Silakan buat di Database Master. ")) : createCommentVNode("", true)
							]),
							createVNode("div", null, [createVNode("label", { class: "block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5" }, " Guru Pengajar: "), withDirectives(createVNode("select", {
								"onUpdate:modelValue": ($event) => unref(form).teacher_user_id = $event,
								required: "",
								class: "w-full rounded-xl border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white text-xs font-semibold focus:ring-indigo-500 focus:border-indigo-500 py-2.5 px-3"
							}, [createVNode("option", {
								value: "",
								disabled: ""
							}, "Pilih Guru Pengajar..."), (openBlock(true), createBlock(Fragment, null, renderList(__props.teachers, (teacher) => {
								return openBlock(), createBlock("option", {
									key: teacher.id,
									value: teacher.id
								}, toDisplayString(teacher.name), 9, ["value"]);
							}), 128))], 8, ["onUpdate:modelValue"]), [[vModelSelect, unref(form).teacher_user_id]])]),
							createVNode("div", null, [createVNode("div", { class: "flex items-center justify-between mb-1.5" }, [createVNode("label", { class: "text-xs font-bold text-gray-700 dark:text-gray-300" }, " Preset Slot Jam Pelajaran: "), createVNode("span", { class: "text-[10px] text-indigo-600 dark:text-indigo-400 font-semibold" }, " Klik salah satu untuk isi otomatis ")]), createVNode("div", { class: "grid grid-cols-5 gap-1.5" }, [(openBlock(), createBlock(Fragment, null, renderList(presetTimeSlots, (p) => {
								return createVNode("button", {
									type: "button",
									key: p.order,
									onClick: ($event) => applyPreset(p),
									class: ["p-1.5 rounded-xl border text-center transition", unref(form).order === p.order ? "bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-700 dark:text-emerald-300 font-black" : "bg-gray-50 dark:bg-slate-800 border-gray-200 dark:border-slate-700 text-gray-600 dark:text-gray-400 hover:border-gray-400"]
								}, [createVNode("div", { class: "text-[11px] font-bold" }, toDisplayString(p.label), 1), createVNode("div", { class: "text-[9px] font-mono mt-0.5" }, toDisplayString(p.start), 1)], 10, ["onClick"]);
							}), 64))])]),
							createVNode("div", { class: "grid grid-cols-3 gap-3" }, [
								createVNode("div", null, [createVNode("label", { class: "block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1" }, " Jam Ke-: "), withDirectives(createVNode("input", {
									"onUpdate:modelValue": ($event) => unref(form).order = $event,
									type: "number",
									min: "1",
									max: "12",
									required: "",
									class: "w-full rounded-xl border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white text-xs font-bold py-2 px-3"
								}, null, 8, ["onUpdate:modelValue"]), [[
									vModelText,
									unref(form).order,
									void 0,
									{ number: true }
								]])]),
								createVNode("div", null, [createVNode("label", { class: "block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1" }, " Jam Mulai: "), withDirectives(createVNode("input", {
									"onUpdate:modelValue": ($event) => unref(form).start_time = $event,
									type: "time",
									required: "",
									class: "w-full rounded-xl border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white text-xs font-mono font-bold py-2 px-3"
								}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(form).start_time]])]),
								createVNode("div", null, [createVNode("label", { class: "block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1" }, " Jam Selesai: "), withDirectives(createVNode("input", {
									"onUpdate:modelValue": ($event) => unref(form).end_time = $event,
									type: "time",
									required: "",
									class: "w-full rounded-xl border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white text-xs font-mono font-bold py-2 px-3"
								}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(form).end_time]])])
							]),
							createVNode("div", null, [createVNode("label", { class: "block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1" }, " Ruangan / Laboratorium: "), withDirectives(createVNode("input", {
								"onUpdate:modelValue": ($event) => unref(form).room = $event,
								type: "text",
								placeholder: "Contoh: Lab Komputer 1, Ruang 101",
								class: "w-full rounded-xl border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white text-xs py-2 px-3"
							}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(form).room]])]),
							createVNode("div", { class: "pt-3 border-t border-gray-200 dark:border-slate-800 flex items-center justify-end gap-3" }, [createVNode("button", {
								type: "button",
								onClick: ($event) => showModal.value = false,
								class: "px-4 py-2.5 rounded-xl border border-gray-300 dark:border-slate-700 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-800 text-xs font-semibold transition"
							}, " Batal ", 8, ["onClick"]), createVNode("button", {
								type: "submit",
								disabled: unref(form).processing,
								class: "px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-black text-xs shadow-lg shadow-emerald-500/25 transition disabled:opacity-50"
							}, toDisplayString(unref(form).processing ? "Menyimpan..." : "Simpan Jadwal Pelajaran"), 9, ["disabled"])])
						], 32)])])) : createCommentVNode("", true)
					]), createVNode(_sfc_main$2, {
						show: isImportModalOpen.value,
						title: "Import Massal Jadwal Pelajaran",
						description: "Unggah alokasi jadwal kelas, mapel, dan guru pengajar dari CSV atau Excel (.xlsx).",
						"template-url": _ctx.route("academic.schedules.template"),
						"import-url": _ctx.route("academic.schedules.import"),
						"sample-columns": [
							"classroom_name",
							"day_of_week",
							"start_time",
							"end_time",
							"subject_code",
							"teacher_email",
							"room",
							"order"
						],
						onClose: ($event) => isImportModalOpen.value = false
					}, null, 8, [
						"show",
						"template-url",
						"import-url",
						"onClose"
					])];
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
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Academic/Schedules.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
