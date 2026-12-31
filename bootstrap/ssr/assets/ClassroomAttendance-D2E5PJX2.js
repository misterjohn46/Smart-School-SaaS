import { Fragment, computed, createBlock, createCommentVNode, createTextVNode, createVNode, openBlock, ref, renderList, toDisplayString, unref, useSSRContext, vModelSelect, vModelText, watch, withCtx, withDirectives } from "vue";
import { ssrIncludeBooleanAttr, ssrInterpolate, ssrLooseContain, ssrLooseEqual, ssrRenderAttr, ssrRenderClass, ssrRenderComponent, ssrRenderList } from "vue/server-renderer";
import { t as _sfc_main$1 } from "./AuthenticatedLayout-BjtEgjPw.js";
import { Head, router, usePage } from "@inertiajs/vue3";
// resources/js/Pages/Attendance/ClassroomAttendance.vue
var _sfc_main = {
	__name: "ClassroomAttendance",
	__ssrInlineRender: true,
	props: {
		classrooms: {
			type: Array,
			default: () => []
		},
		selectedClassroomId: [Number, String],
		selectedClassroom: Object,
		selectedDate: String,
		dayOfWeek: String,
		schedules: {
			type: Array,
			default: () => []
		},
		selectedScheduleId: [Number, String],
		students: {
			type: Array,
			default: () => []
		},
		summary: {
			type: Object,
			default: () => ({})
		},
		canEdit: {
			type: Boolean,
			default: true
		}
	},
	setup(__props) {
		const props = __props;
		const page = usePage();
		const selectedClass = ref(props.selectedClassroomId || (props.classrooms[0]?.id ?? ""));
		const dateModel = ref(props.selectedDate || (/* @__PURE__ */ new Date()).toISOString().split("T")[0]);
		const selectedSchedule = ref(props.selectedScheduleId || "");
		const searchQuery = ref("");
		const statusFilter = ref("all");
		const isSaving = ref(false);
		const saveSuccessMessage = ref("");
		const studentsList = ref(JSON.parse(JSON.stringify(props.students || [])));
		watch(() => props.students, (newVal) => {
			studentsList.value = JSON.parse(JSON.stringify(newVal || []));
		}, { deep: true });
		const onFilterChange = () => {
			router.get(route("attendance.classroom.index"), {
				classroom_id: selectedClass.value,
				date: dateModel.value,
				schedule_id: selectedSchedule.value || void 0
			}, {
				preserveState: true,
				preserveScroll: true
			});
		};
		const markAllPresent = () => {
			studentsList.value.forEach((s) => {
				s.status = "hadir";
			});
		};
		const setAllStatus = (newStatus) => {
			studentsList.value.forEach((s) => {
				s.status = newStatus;
			});
		};
		const setStudentStatus = (student, newStatus) => {
			student.status = newStatus;
		};
		const liveStats = computed(() => {
			const list = studentsList.value;
			const total = list.length;
			const hadir = list.filter((s) => s.status === "hadir").length;
			const terlambat = list.filter((s) => s.status === "terlambat").length;
			return {
				total,
				hadir,
				terlambat,
				sakit: list.filter((s) => s.status === "sakit").length,
				izin: list.filter((s) => s.status === "izin").length,
				alpa: list.filter((s) => s.status === "alpa").length,
				rate: total > 0 ? ((hadir + terlambat) / total * 100).toFixed(1) + "%" : "0%"
			};
		});
		const filteredStudents = computed(() => {
			return studentsList.value.filter((s) => {
				const matchesSearch = !searchQuery.value || s.name.toLowerCase().includes(searchQuery.value.toLowerCase()) || s.nis.toLowerCase().includes(searchQuery.value.toLowerCase());
				const matchesStatus = statusFilter.value === "all" || s.status === statusFilter.value;
				return matchesSearch && matchesStatus;
			});
		});
		const saveAttendance = () => {
			if (isSaving.value) return;
			isSaving.value = true;
			saveSuccessMessage.value = "";
			const payload = {
				classroom_id: selectedClass.value,
				lesson_schedule_id: selectedSchedule.value || null,
				date: dateModel.value,
				attendances: studentsList.value.map((s) => ({
					student_user_id: s.user_id,
					status: s.status,
					notes: s.notes || null
				}))
			};
			router.post(route("attendance.classroom.store"), payload, {
				preserveScroll: true,
				onSuccess: () => {
					isSaving.value = false;
					saveSuccessMessage.value = "Presensi kelas berhasil disimpan dan disinkronkan ke sistem harian!";
					setTimeout(() => {
						saveSuccessMessage.value = "";
					}, 4e3);
				},
				onError: () => {
					isSaving.value = false;
				}
			});
		};
		const printJournal = () => {
			window.print();
		};
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push(ssrRenderComponent(unref(Head), { title: "Presensi Kelas & Absensi Siswa - SIAKAD" }, null, _parent));
			_push(ssrRenderComponent(_sfc_main$1, { "section-title": "Presensi Kelas" }, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(`<div class="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl w-full min-w-0 mx-auto print:p-0 print:m-0 print:max-w-none"${_scopeId}><div class="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 shadow-2xl p-4 sm:p-8 text-white print:hidden"${_scopeId}><div class="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none"${_scopeId}></div><div class="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none"${_scopeId}></div><div class="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6"${_scopeId}><div${_scopeId}><div class="flex flex-wrap items-center gap-2 mb-3"${_scopeId}><span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-400/30"${_scopeId}><span class="w-2 h-2 rounded-full bg-indigo-400 animate-pulse"${_scopeId}></span> Presensi Kelas Terpadu </span><span class="inline-flex items-center px-3 py-1 rounded-full text-xs font-mono font-medium bg-slate-800/80 text-slate-300 border border-slate-700/60"${_scopeId}> Hari ${ssrInterpolate(__props.dayOfWeek)}</span><span class="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30"${_scopeId}> Realtime Sync </span></div><h1 class="text-xl sm:text-3xl font-black tracking-tight text-white flex flex-wrap items-center gap-2 sm:gap-3"${_scopeId}> Presensi Siswa per Kelas &amp; Mapel `);
						if (__props.selectedClassroom) _push(`<span class="text-xs px-2.5 py-1 rounded-lg bg-indigo-500/30 text-indigo-200 border border-indigo-400/30 font-normal"${_scopeId}>${ssrInterpolate(__props.selectedClassroom.name)}</span>`);
						else _push(`<!---->`);
						_push(`</h1><p class="text-sm text-slate-300 mt-2 max-w-3xl leading-relaxed"${_scopeId}> Pencatatan kehadiran siswa per jam pelajaran atau harian. Cukup 1-klik untuk menandai semua hadir, tombol H/S/I/A reaktif, dan otomatis tersinkronkan ke rekap harian sekolah. </p></div><div class="flex flex-wrap items-center gap-3 shrink-0"${_scopeId}>`);
						if (selectedClass.value) _push(`<a${ssrRenderAttr("href", _ctx.route("attendance.classroom.export", {
							classroom_id: selectedClass.value,
							month: (dateModel.value || "").slice(0, 7)
						}))} class="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-slate-800/90 hover:bg-slate-700 text-slate-200 hover:text-white font-semibold text-xs border border-slate-700 transition" title="Unduh rekap presensi bulanan kelas format CSV / Excel"${_scopeId}> Export Rekap CSV </a>`);
						else _push(`<!---->`);
						_push(`<button class="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-slate-800/90 hover:bg-slate-700 text-slate-200 hover:text-white font-semibold text-xs border border-slate-700 transition" title="Cetak format cetak jurnal presensi"${_scopeId}><svg class="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"${_scopeId}></path></svg> Cetak Jurnal </button><button${ssrIncludeBooleanAttr(isSaving.value) ? " disabled" : ""} class="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 disabled:opacity-50 text-slate-950 font-black text-xs shadow-lg shadow-emerald-500/25 transition transform active:scale-95"${_scopeId}>`);
						if (!isSaving.value) _push(`<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7"${_scopeId}></path></svg>`);
						else _push(`<svg class="w-4 h-4 animate-spin text-slate-950" fill="none" viewBox="0 0 24 24"${_scopeId}><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"${_scopeId}></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"${_scopeId}></path></svg>`);
						_push(`<span${_scopeId}>${ssrInterpolate(isSaving.value ? "Menyimpan..." : "Simpan Presensi Kelas")}</span></button></div></div></div><div class="hidden print:block mb-6 border-b-2 border-black pb-4 text-center"${_scopeId}><h1 class="text-xl font-bold uppercase tracking-wider"${_scopeId}>JURNAL &amp; PRESENSI KELAS SISWA</h1><p class="text-sm font-medium mt-1"${_scopeId}> Kelas: <strong${_scopeId}>${ssrInterpolate(__props.selectedClassroom?.name || "-")}</strong> • Tanggal: <strong${_scopeId}>${ssrInterpolate(__props.selectedDate)} (${ssrInterpolate(__props.dayOfWeek)})</strong></p>`);
						if (selectedSchedule.value) _push(`<p class="text-xs text-gray-700"${_scopeId}> Mata Pelajaran: <strong${_scopeId}>${ssrInterpolate(__props.schedules.find((s) => s.id === selectedSchedule.value)?.subject_name || "-")}</strong> • Guru: <strong${_scopeId}>${ssrInterpolate(__props.schedules.find((s) => s.id === selectedSchedule.value)?.teacher_name || "-")}</strong></p>`);
						else _push(`<!---->`);
						_push(`</div>`);
						if (saveSuccessMessage.value || unref(page).props.flash?.status) _push(`<div class="rounded-2xl bg-emerald-500/10 border border-emerald-500/30 p-4 text-emerald-400 flex items-center justify-between shadow-lg print:hidden"${_scopeId}><div class="flex items-center gap-3"${_scopeId}><span class="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0"${_scopeId}><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"${_scopeId}></path></svg></span><div${_scopeId}><p class="text-sm font-bold text-emerald-300"${_scopeId}>Berhasil Disimpan</p><p class="text-xs text-emerald-400/90"${_scopeId}>${ssrInterpolate(saveSuccessMessage.value || unref(page).props.flash?.status)}</p></div></div></div>`);
						else _push(`<!---->`);
						_push(`<div class="rounded-3xl bg-white dark:bg-slate-900 border border-gray-200/80 dark:border-slate-800 p-4 sm:p-6 shadow-sm print:hidden"${_scopeId}><div class="grid grid-cols-1 md:grid-cols-3 gap-4 min-w-0"${_scopeId}><div class="min-w-0"${_scopeId}><label class="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2"${_scopeId}> Pilih Rombongan Belajar (Kelas) </label><div class="relative"${_scopeId}><select class="w-full rounded-2xl border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white text-sm font-semibold py-2.5 pl-3.5 pr-8 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"${_scopeId}><!--[-->`);
						ssrRenderList(__props.classrooms, (c) => {
							_push(`<option${ssrRenderAttr("value", c.id)}${ssrIncludeBooleanAttr(Array.isArray(selectedClass.value) ? ssrLooseContain(selectedClass.value, c.id) : ssrLooseEqual(selectedClass.value, c.id)) ? " selected" : ""}${_scopeId}>${ssrInterpolate(c.name)} (${ssrInterpolate(c.department)}) </option>`);
						});
						_push(`<!--]--></select></div></div><div class="min-w-0"${_scopeId}><label class="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2"${_scopeId}> Tanggal Presensi </label><input type="date"${ssrRenderAttr("value", dateModel.value)} class="w-full rounded-2xl border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white text-sm font-semibold py-2.5 px-3.5 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"${_scopeId}></div><div class="min-w-0"${_scopeId}><label class="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2"${_scopeId}> Sesi Mapel / Jam Pelajaran </label><select class="w-full rounded-2xl border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white text-sm font-semibold py-2.5 pl-3.5 pr-8 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"${_scopeId}><option value=""${ssrIncludeBooleanAttr(Array.isArray(selectedSchedule.value) ? ssrLooseContain(selectedSchedule.value, "") : ssrLooseEqual(selectedSchedule.value, "")) ? " selected" : ""}${_scopeId}>Presensi Harian Kelas (Umum)</option><!--[-->`);
						ssrRenderList(__props.schedules, (s) => {
							_push(`<option${ssrRenderAttr("value", s.id)}${ssrIncludeBooleanAttr(Array.isArray(selectedSchedule.value) ? ssrLooseContain(selectedSchedule.value, s.id) : ssrLooseEqual(selectedSchedule.value, s.id)) ? " selected" : ""}${_scopeId}> Jam ke-${ssrInterpolate(s.order)} (${ssrInterpolate(s.time_slot)}): ${ssrInterpolate(s.subject_name)} - ${ssrInterpolate(s.teacher_name)}</option>`);
						});
						_push(`<!--]--></select></div></div></div><div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4 print:grid-cols-6"${_scopeId}><div class="rounded-2xl bg-white dark:bg-slate-800 p-4 border border-gray-200/80 dark:border-slate-700/80 shadow-sm"${_scopeId}><span class="text-[10px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 block"${_scopeId}>Total Siswa</span><div class="text-2xl font-black text-gray-900 dark:text-white mt-1"${_scopeId}>${ssrInterpolate(liveStats.value.total)}</div><span class="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5 block"${_scopeId}>1 Rombel Aktif</span></div><div class="rounded-2xl bg-white dark:bg-slate-800 p-4 border border-emerald-200 dark:border-emerald-900/60 shadow-sm"${_scopeId}><span class="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 block"${_scopeId}>Hadir (H)</span><div class="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1"${_scopeId}>${ssrInterpolate(liveStats.value.hadir)}</div><span class="text-[11px] text-emerald-700 dark:text-emerald-500 mt-0.5 block"${_scopeId}>Di Kelas</span></div><div class="rounded-2xl bg-white dark:bg-slate-800 p-4 border border-purple-200 dark:border-purple-900/60 shadow-sm"${_scopeId}><span class="text-[10px] font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400 block"${_scopeId}>Terlambat (T)</span><div class="text-2xl font-black text-purple-600 dark:text-purple-400 mt-1"${_scopeId}>${ssrInterpolate(liveStats.value.terlambat)}</div><span class="text-[11px] text-purple-700 dark:text-purple-500 mt-0.5 block"${_scopeId}>Dispensasi</span></div><div class="rounded-2xl bg-white dark:bg-slate-800 p-4 border border-amber-200 dark:border-amber-900/60 shadow-sm"${_scopeId}><span class="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 block"${_scopeId}>Sakit (S)</span><div class="text-2xl font-black text-amber-600 dark:text-amber-400 mt-1"${_scopeId}>${ssrInterpolate(liveStats.value.sakit)}</div><span class="text-[11px] text-amber-700 dark:text-amber-500 mt-0.5 block"${_scopeId}>Surat/Klinik</span></div><div class="rounded-2xl bg-white dark:bg-slate-800 p-4 border border-sky-200 dark:border-sky-900/60 shadow-sm"${_scopeId}><span class="text-[10px] font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400 block"${_scopeId}>Izin (I)</span><div class="text-2xl font-black text-sky-600 dark:text-sky-400 mt-1"${_scopeId}>${ssrInterpolate(liveStats.value.izin)}</div><span class="text-[11px] text-sky-700 dark:text-sky-500 mt-0.5 block"${_scopeId}>Dispensasi</span></div><div class="rounded-2xl bg-white dark:bg-slate-800 p-4 border border-rose-200 dark:border-rose-900/60 shadow-sm"${_scopeId}><div class="flex items-center justify-between"${_scopeId}><span class="text-[10px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400 block"${_scopeId}>Alpa (A)</span><span class="text-xs font-mono font-bold px-1.5 py-0.5 rounded bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300"${_scopeId}>${ssrInterpolate(liveStats.value.rate)}</span></div><div class="text-2xl font-black text-rose-600 dark:text-rose-400 mt-1"${_scopeId}>${ssrInterpolate(liveStats.value.alpa)}</div><span class="text-[11px] text-rose-700 dark:text-rose-500 mt-0.5 block"${_scopeId}>Kehadiran</span></div></div><div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-gray-200/80 dark:border-slate-800 shadow-sm print:hidden"${_scopeId}><div class="flex flex-wrap items-center gap-2"${_scopeId}><button type="button" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-sm transition active:scale-95"${_scopeId}><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M13 10V3L4 14h7v7l9-11h-7z"${_scopeId}></path></svg> ⚡ Tandai Semua Hadir </button><button type="button" class="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-gray-700 dark:text-gray-300 text-xs font-semibold transition"${_scopeId}> Reset Semua </button></div><div class="flex flex-wrap items-center gap-2"${_scopeId}><div class="relative w-full sm:w-auto sm:min-w-[200px]"${_scopeId}><input type="text"${ssrRenderAttr("value", searchQuery.value)} placeholder="Cari nama / NISN..." class="w-full rounded-xl border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white text-xs py-2 pl-8 pr-3 focus:ring-2 focus:ring-indigo-500"${_scopeId}><svg class="w-4 h-4 text-gray-400 absolute left-2.5 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"${_scopeId}></path></svg></div><div class="inline-flex rounded-xl bg-gray-100 dark:bg-slate-800 p-1 text-xs"${_scopeId}><!--[-->`);
						ssrRenderList([
							"all",
							"hadir",
							"sakit",
							"izin",
							"alpa"
						], (st) => {
							_push(`<button class="${ssrRenderClass(["px-2.5 py-1 rounded-lg font-bold capitalize transition", statusFilter.value === st ? "bg-white dark:bg-slate-700 text-gray-900 dark:text-white shadow-sm" : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-white"])}"${_scopeId}>${ssrInterpolate(st === "all" ? "Semua" : st)}</button>`);
						});
						_push(`<!--]--></div></div></div><div class="rounded-3xl bg-white dark:bg-slate-900 border border-gray-200/80 dark:border-slate-800 shadow-sm overflow-hidden print:border-black print:rounded-none"${_scopeId}><div class="overflow-x-auto"${_scopeId}><table class="w-full text-left text-sm"${_scopeId}><thead class="bg-gray-50/80 dark:bg-slate-800/80 border-b border-gray-200 dark:border-slate-800 text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 print:text-black print:bg-gray-100"${_scopeId}><tr${_scopeId}><th scope="col" class="py-3.5 px-4 w-12 text-center"${_scopeId}>No</th><th scope="col" class="py-3.5 px-4 min-w-[240px]"${_scopeId}>Identitas Siswa</th><th scope="col" class="py-3.5 px-4 text-center min-w-[280px]"${_scopeId}>Status Presensi (H/T/S/I/A)</th><th scope="col" class="py-3.5 px-4 min-w-[220px]"${_scopeId}>Catatan / Keterangan</th></tr></thead><tbody class="divide-y divide-gray-200/70 dark:divide-slate-800/70"${_scopeId}><!--[-->`);
						ssrRenderList(filteredStudents.value, (student, idx) => {
							_push(`<tr class="${ssrRenderClass([
								"transition hover:bg-gray-50/60 dark:hover:bg-slate-800/50",
								student.status === "alpa" ? "bg-rose-50/30 dark:bg-rose-950/10" : "",
								student.status === "sakit" ? "bg-amber-50/30 dark:bg-amber-950/10" : ""
							])}"${_scopeId}><td class="py-3.5 px-4 text-center font-mono text-xs text-gray-400 dark:text-gray-500 font-bold"${_scopeId}>${ssrInterpolate(idx + 1)}</td><td class="py-3.5 px-4"${_scopeId}><div class="flex items-center gap-3"${_scopeId}><div class="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-sm"${_scopeId}>${ssrInterpolate(student.name.charAt(0))}</div><div${_scopeId}><div class="font-bold text-gray-900 dark:text-white leading-tight"${_scopeId}>${ssrInterpolate(student.name)}</div><div class="text-[11px] text-gray-500 dark:text-gray-400 font-mono mt-0.5 flex items-center gap-2"${_scopeId}><span${_scopeId}>NIS: ${ssrInterpolate(student.nis)}</span><span${_scopeId}>•</span><span class="${ssrRenderClass(student.gender === "L" ? "text-blue-500 font-bold" : "text-pink-500 font-bold")}"${_scopeId}>${ssrInterpolate(student.gender === "L" ? "Laki-laki" : "Perempuan")}</span></div></div></div></td><td class="py-3.5 px-4"${_scopeId}><div class="flex items-center justify-center gap-1.5"${_scopeId}><button type="button" class="${ssrRenderClass(["px-3 py-1.5 rounded-xl font-bold text-xs transition-all flex items-center gap-1 active:scale-95", student.status === "hadir" ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/30 ring-2 ring-emerald-500/50" : "bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 hover:text-emerald-600"])}" title="Hadir"${_scopeId}><span class="${ssrRenderClass([student.status === "hadir" ? "bg-white" : "bg-emerald-500", "w-2 h-2 rounded-full"])}"${_scopeId}></span> H </button><button type="button" class="${ssrRenderClass(["px-3 py-1.5 rounded-xl font-bold text-xs transition-all flex items-center gap-1 active:scale-95", student.status === "terlambat" ? "bg-purple-600 text-white shadow-md shadow-purple-600/30 ring-2 ring-purple-500/50" : "bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-400 hover:bg-purple-50 dark:hover:bg-purple-950/40 hover:text-purple-600"])}" title="Terlambat"${_scopeId}><span class="${ssrRenderClass([student.status === "terlambat" ? "bg-white" : "bg-purple-500", "w-2 h-2 rounded-full"])}"${_scopeId}></span> T </button><button type="button" class="${ssrRenderClass(["px-3 py-1.5 rounded-xl font-bold text-xs transition-all flex items-center gap-1 active:scale-95", student.status === "sakit" ? "bg-amber-500 text-slate-950 shadow-md shadow-amber-500/30 ring-2 ring-amber-400/50" : "bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-400 hover:bg-amber-50 dark:hover:bg-amber-950/40 hover:text-amber-600"])}" title="Sakit"${_scopeId}><span class="${ssrRenderClass([student.status === "sakit" ? "bg-slate-950" : "bg-amber-500", "w-2 h-2 rounded-full"])}"${_scopeId}></span> S </button><button type="button" class="${ssrRenderClass(["px-3 py-1.5 rounded-xl font-bold text-xs transition-all flex items-center gap-1 active:scale-95", student.status === "izin" ? "bg-sky-600 text-white shadow-md shadow-sky-600/30 ring-2 ring-sky-500/50" : "bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-400 hover:bg-sky-50 dark:hover:bg-sky-950/40 hover:text-sky-600"])}" title="Izin"${_scopeId}><span class="${ssrRenderClass([student.status === "izin" ? "bg-white" : "bg-sky-500", "w-2 h-2 rounded-full"])}"${_scopeId}></span> I </button><button type="button" class="${ssrRenderClass(["px-3 py-1.5 rounded-xl font-bold text-xs transition-all flex items-center gap-1 active:scale-95", student.status === "alpa" ? "bg-rose-600 text-white shadow-md shadow-rose-600/30 ring-2 ring-rose-500/50" : "bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:text-rose-600"])}" title="Alpa / Tanpa Keterangan"${_scopeId}><span class="${ssrRenderClass([student.status === "alpa" ? "bg-white" : "bg-rose-500", "w-2 h-2 rounded-full"])}"${_scopeId}></span> A </button></div><div class="hidden print:block text-center font-bold uppercase"${_scopeId}>${ssrInterpolate(student.status)}</div></td><td class="py-3.5 px-4"${_scopeId}><input type="text"${ssrRenderAttr("value", student.notes)} placeholder="Keterangan (opsional)..." class="w-full rounded-xl border-gray-200 dark:border-slate-700 bg-gray-50/50 dark:bg-slate-800/60 text-gray-900 dark:text-white text-xs py-1.5 px-3 focus:ring-2 focus:ring-indigo-500 print:border-none print:bg-transparent"${_scopeId}></td></tr>`);
						});
						_push(`<!--]-->`);
						if (filteredStudents.value.length === 0) _push(`<tr${_scopeId}><td colspan="4" class="py-12 text-center text-gray-500 dark:text-gray-400"${_scopeId}><svg class="w-12 h-12 mx-auto text-gray-400 dark:text-gray-600 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"${_scopeId}></path></svg><p class="text-sm font-bold text-gray-700 dark:text-gray-300"${_scopeId}>Tidak ada siswa ditemukan</p><p class="text-xs text-gray-500 mt-1"${_scopeId}>Coba pilih kelas lain atau ubah filter pencarian Anda.</p></td></tr>`);
						else _push(`<!---->`);
						_push(`</tbody></table></div><div class="p-4 sm:p-5 bg-gray-50/80 dark:bg-slate-800/80 border-t border-gray-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 print:hidden"${_scopeId}><div class="text-xs text-gray-500 dark:text-gray-400"${_scopeId}> Menampilkan <strong${_scopeId}>${ssrInterpolate(filteredStudents.value.length)}</strong> dari <strong${_scopeId}>${ssrInterpolate(studentsList.value.length)}</strong> siswa di kelas ini. </div><div class="flex items-center gap-3"${_scopeId}><button${ssrIncludeBooleanAttr(isSaving.value) ? " disabled" : ""} class="inline-flex items-center gap-2 px-6 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 disabled:opacity-50 text-slate-950 font-black text-xs shadow-lg shadow-emerald-500/25 transition transform active:scale-95"${_scopeId}>`);
						if (!isSaving.value) _push(`<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7"${_scopeId}></path></svg>`);
						else _push(`<svg class="w-4 h-4 animate-spin text-slate-950" fill="none" viewBox="0 0 24 24"${_scopeId}><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"${_scopeId}></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"${_scopeId}></path></svg>`);
						_push(`<span${_scopeId}>${ssrInterpolate(isSaving.value ? "Menyimpan..." : "Simpan Presensi Kelas")}</span></button></div></div></div><div class="hidden print:flex justify-between items-start mt-12 px-8 text-xs text-black"${_scopeId}><div class="text-center"${_scopeId}><p${_scopeId}>Mengetahui,</p><p class="font-bold"${_scopeId}>Wali Kelas</p><div class="h-16"${_scopeId}></div><p class="font-bold underline"${_scopeId}>( ${ssrInterpolate(__props.selectedClassroom?.homeroom_teacher || "_____________________")} )</p></div><div class="text-center"${_scopeId}><p${_scopeId}>Kota Probolinggo, ${ssrInterpolate(__props.selectedDate)}</p><p class="font-bold"${_scopeId}>Guru Pengajar / Guru Piket</p><div class="h-16"${_scopeId}></div><p class="font-bold underline"${_scopeId}>( _____________________ )</p></div></div></div>`);
					} else return [createVNode("div", { class: "p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl w-full min-w-0 mx-auto print:p-0 print:m-0 print:max-w-none" }, [
						createVNode("div", { class: "relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 shadow-2xl p-4 sm:p-8 text-white print:hidden" }, [
							createVNode("div", { class: "absolute -top-24 -right-24 w-80 h-80 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" }),
							createVNode("div", { class: "absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" }),
							createVNode("div", { class: "relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6" }, [createVNode("div", null, [
								createVNode("div", { class: "flex flex-wrap items-center gap-2 mb-3" }, [
									createVNode("span", { class: "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-400/30" }, [createVNode("span", { class: "w-2 h-2 rounded-full bg-indigo-400 animate-pulse" }), createTextVNode(" Presensi Kelas Terpadu ")]),
									createVNode("span", { class: "inline-flex items-center px-3 py-1 rounded-full text-xs font-mono font-medium bg-slate-800/80 text-slate-300 border border-slate-700/60" }, " Hari " + toDisplayString(__props.dayOfWeek), 1),
									createVNode("span", { class: "inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30" }, " Realtime Sync ")
								]),
								createVNode("h1", { class: "text-xl sm:text-3xl font-black tracking-tight text-white flex flex-wrap items-center gap-2 sm:gap-3" }, [createTextVNode(" Presensi Siswa per Kelas & Mapel "), __props.selectedClassroom ? (openBlock(), createBlock("span", {
									key: 0,
									class: "text-xs px-2.5 py-1 rounded-lg bg-indigo-500/30 text-indigo-200 border border-indigo-400/30 font-normal"
								}, toDisplayString(__props.selectedClassroom.name), 1)) : createCommentVNode("", true)]),
								createVNode("p", { class: "text-sm text-slate-300 mt-2 max-w-3xl leading-relaxed" }, " Pencatatan kehadiran siswa per jam pelajaran atau harian. Cukup 1-klik untuk menandai semua hadir, tombol H/S/I/A reaktif, dan otomatis tersinkronkan ke rekap harian sekolah. ")
							]), createVNode("div", { class: "flex flex-wrap items-center gap-3 shrink-0" }, [
								selectedClass.value ? (openBlock(), createBlock("a", {
									key: 0,
									href: _ctx.route("attendance.classroom.export", {
										classroom_id: selectedClass.value,
										month: (dateModel.value || "").slice(0, 7)
									}),
									class: "inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-slate-800/90 hover:bg-slate-700 text-slate-200 hover:text-white font-semibold text-xs border border-slate-700 transition",
									title: "Unduh rekap presensi bulanan kelas format CSV / Excel"
								}, " Export Rekap CSV ", 8, ["href"])) : createCommentVNode("", true),
								createVNode("button", {
									onClick: printJournal,
									class: "inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-slate-800/90 hover:bg-slate-700 text-slate-200 hover:text-white font-semibold text-xs border border-slate-700 transition",
									title: "Cetak format cetak jurnal presensi"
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
								})])), createTextVNode(" Cetak Jurnal ")]),
								createVNode("button", {
									onClick: saveAttendance,
									disabled: isSaving.value,
									class: "inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 disabled:opacity-50 text-slate-950 font-black text-xs shadow-lg shadow-emerald-500/25 transition transform active:scale-95"
								}, [!isSaving.value ? (openBlock(), createBlock("svg", {
									key: 0,
									class: "w-4 h-4",
									fill: "none",
									stroke: "currentColor",
									viewBox: "0 0 24 24"
								}, [createVNode("path", {
									"stroke-linecap": "round",
									"stroke-linejoin": "round",
									"stroke-width": "2.5",
									d: "M5 13l4 4L19 7"
								})])) : (openBlock(), createBlock("svg", {
									key: 1,
									class: "w-4 h-4 animate-spin text-slate-950",
									fill: "none",
									viewBox: "0 0 24 24"
								}, [createVNode("circle", {
									class: "opacity-25",
									cx: "12",
									cy: "12",
									r: "10",
									stroke: "currentColor",
									"stroke-width": "4"
								}), createVNode("path", {
									class: "opacity-75",
									fill: "currentColor",
									d: "M4 12a8 8 0 018-8v8H4z"
								})])), createVNode("span", null, toDisplayString(isSaving.value ? "Menyimpan..." : "Simpan Presensi Kelas"), 1)], 8, ["disabled"])
							])])
						]),
						createVNode("div", { class: "hidden print:block mb-6 border-b-2 border-black pb-4 text-center" }, [
							createVNode("h1", { class: "text-xl font-bold uppercase tracking-wider" }, "JURNAL & PRESENSI KELAS SISWA"),
							createVNode("p", { class: "text-sm font-medium mt-1" }, [
								createTextVNode(" Kelas: "),
								createVNode("strong", null, toDisplayString(__props.selectedClassroom?.name || "-"), 1),
								createTextVNode(" • Tanggal: "),
								createVNode("strong", null, toDisplayString(__props.selectedDate) + " (" + toDisplayString(__props.dayOfWeek) + ")", 1)
							]),
							selectedSchedule.value ? (openBlock(), createBlock("p", {
								key: 0,
								class: "text-xs text-gray-700"
							}, [
								createTextVNode(" Mata Pelajaran: "),
								createVNode("strong", null, toDisplayString(__props.schedules.find((s) => s.id === selectedSchedule.value)?.subject_name || "-"), 1),
								createTextVNode(" • Guru: "),
								createVNode("strong", null, toDisplayString(__props.schedules.find((s) => s.id === selectedSchedule.value)?.teacher_name || "-"), 1)
							])) : createCommentVNode("", true)
						]),
						saveSuccessMessage.value || unref(page).props.flash?.status ? (openBlock(), createBlock("div", {
							key: 0,
							class: "rounded-2xl bg-emerald-500/10 border border-emerald-500/30 p-4 text-emerald-400 flex items-center justify-between shadow-lg print:hidden"
						}, [createVNode("div", { class: "flex items-center gap-3" }, [createVNode("span", { class: "w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0" }, [(openBlock(), createBlock("svg", {
							class: "w-5 h-5",
							fill: "none",
							stroke: "currentColor",
							viewBox: "0 0 24 24"
						}, [createVNode("path", {
							"stroke-linecap": "round",
							"stroke-linejoin": "round",
							"stroke-width": "2",
							d: "M5 13l4 4L19 7"
						})]))]), createVNode("div", null, [createVNode("p", { class: "text-sm font-bold text-emerald-300" }, "Berhasil Disimpan"), createVNode("p", { class: "text-xs text-emerald-400/90" }, toDisplayString(saveSuccessMessage.value || unref(page).props.flash?.status), 1)])])])) : createCommentVNode("", true),
						createVNode("div", { class: "rounded-3xl bg-white dark:bg-slate-900 border border-gray-200/80 dark:border-slate-800 p-4 sm:p-6 shadow-sm print:hidden" }, [createVNode("div", { class: "grid grid-cols-1 md:grid-cols-3 gap-4 min-w-0" }, [
							createVNode("div", { class: "min-w-0" }, [createVNode("label", { class: "block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2" }, " Pilih Rombongan Belajar (Kelas) "), createVNode("div", { class: "relative" }, [withDirectives(createVNode("select", {
								"onUpdate:modelValue": ($event) => selectedClass.value = $event,
								onChange: onFilterChange,
								class: "w-full rounded-2xl border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white text-sm font-semibold py-2.5 pl-3.5 pr-8 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
							}, [(openBlock(true), createBlock(Fragment, null, renderList(__props.classrooms, (c) => {
								return openBlock(), createBlock("option", {
									key: c.id,
									value: c.id
								}, toDisplayString(c.name) + " (" + toDisplayString(c.department) + ") ", 9, ["value"]);
							}), 128))], 40, ["onUpdate:modelValue"]), [[vModelSelect, selectedClass.value]])])]),
							createVNode("div", { class: "min-w-0" }, [createVNode("label", { class: "block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2" }, " Tanggal Presensi "), withDirectives(createVNode("input", {
								type: "date",
								"onUpdate:modelValue": ($event) => dateModel.value = $event,
								onChange: onFilterChange,
								class: "w-full rounded-2xl border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white text-sm font-semibold py-2.5 px-3.5 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
							}, null, 40, ["onUpdate:modelValue"]), [[vModelText, dateModel.value]])]),
							createVNode("div", { class: "min-w-0" }, [createVNode("label", { class: "block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2" }, " Sesi Mapel / Jam Pelajaran "), withDirectives(createVNode("select", {
								"onUpdate:modelValue": ($event) => selectedSchedule.value = $event,
								onChange: onFilterChange,
								class: "w-full rounded-2xl border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white text-sm font-semibold py-2.5 pl-3.5 pr-8 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
							}, [createVNode("option", { value: "" }, "Presensi Harian Kelas (Umum)"), (openBlock(true), createBlock(Fragment, null, renderList(__props.schedules, (s) => {
								return openBlock(), createBlock("option", {
									key: s.id,
									value: s.id
								}, " Jam ke-" + toDisplayString(s.order) + " (" + toDisplayString(s.time_slot) + "): " + toDisplayString(s.subject_name) + " - " + toDisplayString(s.teacher_name), 9, ["value"]);
							}), 128))], 40, ["onUpdate:modelValue"]), [[vModelSelect, selectedSchedule.value]])])
						])]),
						createVNode("div", { class: "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4 print:grid-cols-6" }, [
							createVNode("div", { class: "rounded-2xl bg-white dark:bg-slate-800 p-4 border border-gray-200/80 dark:border-slate-700/80 shadow-sm" }, [
								createVNode("span", { class: "text-[10px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 block" }, "Total Siswa"),
								createVNode("div", { class: "text-2xl font-black text-gray-900 dark:text-white mt-1" }, toDisplayString(liveStats.value.total), 1),
								createVNode("span", { class: "text-[11px] text-gray-500 dark:text-gray-400 mt-0.5 block" }, "1 Rombel Aktif")
							]),
							createVNode("div", { class: "rounded-2xl bg-white dark:bg-slate-800 p-4 border border-emerald-200 dark:border-emerald-900/60 shadow-sm" }, [
								createVNode("span", { class: "text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 block" }, "Hadir (H)"),
								createVNode("div", { class: "text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1" }, toDisplayString(liveStats.value.hadir), 1),
								createVNode("span", { class: "text-[11px] text-emerald-700 dark:text-emerald-500 mt-0.5 block" }, "Di Kelas")
							]),
							createVNode("div", { class: "rounded-2xl bg-white dark:bg-slate-800 p-4 border border-purple-200 dark:border-purple-900/60 shadow-sm" }, [
								createVNode("span", { class: "text-[10px] font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400 block" }, "Terlambat (T)"),
								createVNode("div", { class: "text-2xl font-black text-purple-600 dark:text-purple-400 mt-1" }, toDisplayString(liveStats.value.terlambat), 1),
								createVNode("span", { class: "text-[11px] text-purple-700 dark:text-purple-500 mt-0.5 block" }, "Dispensasi")
							]),
							createVNode("div", { class: "rounded-2xl bg-white dark:bg-slate-800 p-4 border border-amber-200 dark:border-amber-900/60 shadow-sm" }, [
								createVNode("span", { class: "text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 block" }, "Sakit (S)"),
								createVNode("div", { class: "text-2xl font-black text-amber-600 dark:text-amber-400 mt-1" }, toDisplayString(liveStats.value.sakit), 1),
								createVNode("span", { class: "text-[11px] text-amber-700 dark:text-amber-500 mt-0.5 block" }, "Surat/Klinik")
							]),
							createVNode("div", { class: "rounded-2xl bg-white dark:bg-slate-800 p-4 border border-sky-200 dark:border-sky-900/60 shadow-sm" }, [
								createVNode("span", { class: "text-[10px] font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400 block" }, "Izin (I)"),
								createVNode("div", { class: "text-2xl font-black text-sky-600 dark:text-sky-400 mt-1" }, toDisplayString(liveStats.value.izin), 1),
								createVNode("span", { class: "text-[11px] text-sky-700 dark:text-sky-500 mt-0.5 block" }, "Dispensasi")
							]),
							createVNode("div", { class: "rounded-2xl bg-white dark:bg-slate-800 p-4 border border-rose-200 dark:border-rose-900/60 shadow-sm" }, [
								createVNode("div", { class: "flex items-center justify-between" }, [createVNode("span", { class: "text-[10px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400 block" }, "Alpa (A)"), createVNode("span", { class: "text-xs font-mono font-bold px-1.5 py-0.5 rounded bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300" }, toDisplayString(liveStats.value.rate), 1)]),
								createVNode("div", { class: "text-2xl font-black text-rose-600 dark:text-rose-400 mt-1" }, toDisplayString(liveStats.value.alpa), 1),
								createVNode("span", { class: "text-[11px] text-rose-700 dark:text-rose-500 mt-0.5 block" }, "Kehadiran")
							])
						]),
						createVNode("div", { class: "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-gray-200/80 dark:border-slate-800 shadow-sm print:hidden" }, [createVNode("div", { class: "flex flex-wrap items-center gap-2" }, [createVNode("button", {
							onClick: markAllPresent,
							type: "button",
							class: "inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-sm transition active:scale-95"
						}, [(openBlock(), createBlock("svg", {
							class: "w-4 h-4",
							fill: "none",
							stroke: "currentColor",
							viewBox: "0 0 24 24"
						}, [createVNode("path", {
							"stroke-linecap": "round",
							"stroke-linejoin": "round",
							"stroke-width": "2.5",
							d: "M13 10V3L4 14h7v7l9-11h-7z"
						})])), createTextVNode(" ⚡ Tandai Semua Hadir ")]), createVNode("button", {
							onClick: ($event) => setAllStatus("alpa"),
							type: "button",
							class: "inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-gray-700 dark:text-gray-300 text-xs font-semibold transition"
						}, " Reset Semua ", 8, ["onClick"])]), createVNode("div", { class: "flex flex-wrap items-center gap-2" }, [createVNode("div", { class: "relative w-full sm:w-auto sm:min-w-[200px]" }, [withDirectives(createVNode("input", {
							type: "text",
							"onUpdate:modelValue": ($event) => searchQuery.value = $event,
							placeholder: "Cari nama / NISN...",
							class: "w-full rounded-xl border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white text-xs py-2 pl-8 pr-3 focus:ring-2 focus:ring-indigo-500"
						}, null, 8, ["onUpdate:modelValue"]), [[vModelText, searchQuery.value]]), (openBlock(), createBlock("svg", {
							class: "w-4 h-4 text-gray-400 absolute left-2.5 top-2.5",
							fill: "none",
							stroke: "currentColor",
							viewBox: "0 0 24 24"
						}, [createVNode("path", {
							"stroke-linecap": "round",
							"stroke-linejoin": "round",
							"stroke-width": "2",
							d: "M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
						})]))]), createVNode("div", { class: "inline-flex rounded-xl bg-gray-100 dark:bg-slate-800 p-1 text-xs" }, [(openBlock(), createBlock(Fragment, null, renderList([
							"all",
							"hadir",
							"sakit",
							"izin",
							"alpa"
						], (st) => {
							return createVNode("button", {
								key: st,
								onClick: ($event) => statusFilter.value = st,
								class: ["px-2.5 py-1 rounded-lg font-bold capitalize transition", statusFilter.value === st ? "bg-white dark:bg-slate-700 text-gray-900 dark:text-white shadow-sm" : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-white"]
							}, toDisplayString(st === "all" ? "Semua" : st), 11, ["onClick"]);
						}), 64))])])]),
						createVNode("div", { class: "rounded-3xl bg-white dark:bg-slate-900 border border-gray-200/80 dark:border-slate-800 shadow-sm overflow-hidden print:border-black print:rounded-none" }, [createVNode("div", { class: "overflow-x-auto" }, [createVNode("table", { class: "w-full text-left text-sm" }, [createVNode("thead", { class: "bg-gray-50/80 dark:bg-slate-800/80 border-b border-gray-200 dark:border-slate-800 text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 print:text-black print:bg-gray-100" }, [createVNode("tr", null, [
							createVNode("th", {
								scope: "col",
								class: "py-3.5 px-4 w-12 text-center"
							}, "No"),
							createVNode("th", {
								scope: "col",
								class: "py-3.5 px-4 min-w-[240px]"
							}, "Identitas Siswa"),
							createVNode("th", {
								scope: "col",
								class: "py-3.5 px-4 text-center min-w-[280px]"
							}, "Status Presensi (H/T/S/I/A)"),
							createVNode("th", {
								scope: "col",
								class: "py-3.5 px-4 min-w-[220px]"
							}, "Catatan / Keterangan")
						])]), createVNode("tbody", { class: "divide-y divide-gray-200/70 dark:divide-slate-800/70" }, [(openBlock(true), createBlock(Fragment, null, renderList(filteredStudents.value, (student, idx) => {
							return openBlock(), createBlock("tr", {
								key: student.id,
								class: [
									"transition hover:bg-gray-50/60 dark:hover:bg-slate-800/50",
									student.status === "alpa" ? "bg-rose-50/30 dark:bg-rose-950/10" : "",
									student.status === "sakit" ? "bg-amber-50/30 dark:bg-amber-950/10" : ""
								]
							}, [
								createVNode("td", { class: "py-3.5 px-4 text-center font-mono text-xs text-gray-400 dark:text-gray-500 font-bold" }, toDisplayString(idx + 1), 1),
								createVNode("td", { class: "py-3.5 px-4" }, [createVNode("div", { class: "flex items-center gap-3" }, [createVNode("div", { class: "w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-sm" }, toDisplayString(student.name.charAt(0)), 1), createVNode("div", null, [createVNode("div", { class: "font-bold text-gray-900 dark:text-white leading-tight" }, toDisplayString(student.name), 1), createVNode("div", { class: "text-[11px] text-gray-500 dark:text-gray-400 font-mono mt-0.5 flex items-center gap-2" }, [
									createVNode("span", null, "NIS: " + toDisplayString(student.nis), 1),
									createVNode("span", null, "•"),
									createVNode("span", { class: student.gender === "L" ? "text-blue-500 font-bold" : "text-pink-500 font-bold" }, toDisplayString(student.gender === "L" ? "Laki-laki" : "Perempuan"), 3)
								])])])]),
								createVNode("td", { class: "py-3.5 px-4" }, [createVNode("div", { class: "flex items-center justify-center gap-1.5" }, [
									createVNode("button", {
										type: "button",
										onClick: ($event) => setStudentStatus(student, "hadir"),
										class: ["px-3 py-1.5 rounded-xl font-bold text-xs transition-all flex items-center gap-1 active:scale-95", student.status === "hadir" ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/30 ring-2 ring-emerald-500/50" : "bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 hover:text-emerald-600"],
										title: "Hadir"
									}, [createVNode("span", { class: ["w-2 h-2 rounded-full", student.status === "hadir" ? "bg-white" : "bg-emerald-500"] }, null, 2), createTextVNode(" H ")], 10, ["onClick"]),
									createVNode("button", {
										type: "button",
										onClick: ($event) => setStudentStatus(student, "terlambat"),
										class: ["px-3 py-1.5 rounded-xl font-bold text-xs transition-all flex items-center gap-1 active:scale-95", student.status === "terlambat" ? "bg-purple-600 text-white shadow-md shadow-purple-600/30 ring-2 ring-purple-500/50" : "bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-400 hover:bg-purple-50 dark:hover:bg-purple-950/40 hover:text-purple-600"],
										title: "Terlambat"
									}, [createVNode("span", { class: ["w-2 h-2 rounded-full", student.status === "terlambat" ? "bg-white" : "bg-purple-500"] }, null, 2), createTextVNode(" T ")], 10, ["onClick"]),
									createVNode("button", {
										type: "button",
										onClick: ($event) => setStudentStatus(student, "sakit"),
										class: ["px-3 py-1.5 rounded-xl font-bold text-xs transition-all flex items-center gap-1 active:scale-95", student.status === "sakit" ? "bg-amber-500 text-slate-950 shadow-md shadow-amber-500/30 ring-2 ring-amber-400/50" : "bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-400 hover:bg-amber-50 dark:hover:bg-amber-950/40 hover:text-amber-600"],
										title: "Sakit"
									}, [createVNode("span", { class: ["w-2 h-2 rounded-full", student.status === "sakit" ? "bg-slate-950" : "bg-amber-500"] }, null, 2), createTextVNode(" S ")], 10, ["onClick"]),
									createVNode("button", {
										type: "button",
										onClick: ($event) => setStudentStatus(student, "izin"),
										class: ["px-3 py-1.5 rounded-xl font-bold text-xs transition-all flex items-center gap-1 active:scale-95", student.status === "izin" ? "bg-sky-600 text-white shadow-md shadow-sky-600/30 ring-2 ring-sky-500/50" : "bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-400 hover:bg-sky-50 dark:hover:bg-sky-950/40 hover:text-sky-600"],
										title: "Izin"
									}, [createVNode("span", { class: ["w-2 h-2 rounded-full", student.status === "izin" ? "bg-white" : "bg-sky-500"] }, null, 2), createTextVNode(" I ")], 10, ["onClick"]),
									createVNode("button", {
										type: "button",
										onClick: ($event) => setStudentStatus(student, "alpa"),
										class: ["px-3 py-1.5 rounded-xl font-bold text-xs transition-all flex items-center gap-1 active:scale-95", student.status === "alpa" ? "bg-rose-600 text-white shadow-md shadow-rose-600/30 ring-2 ring-rose-500/50" : "bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:text-rose-600"],
										title: "Alpa / Tanpa Keterangan"
									}, [createVNode("span", { class: ["w-2 h-2 rounded-full", student.status === "alpa" ? "bg-white" : "bg-rose-500"] }, null, 2), createTextVNode(" A ")], 10, ["onClick"])
								]), createVNode("div", { class: "hidden print:block text-center font-bold uppercase" }, toDisplayString(student.status), 1)]),
								createVNode("td", { class: "py-3.5 px-4" }, [withDirectives(createVNode("input", {
									type: "text",
									"onUpdate:modelValue": ($event) => student.notes = $event,
									placeholder: "Keterangan (opsional)...",
									class: "w-full rounded-xl border-gray-200 dark:border-slate-700 bg-gray-50/50 dark:bg-slate-800/60 text-gray-900 dark:text-white text-xs py-1.5 px-3 focus:ring-2 focus:ring-indigo-500 print:border-none print:bg-transparent"
								}, null, 8, ["onUpdate:modelValue"]), [[vModelText, student.notes]])])
							], 2);
						}), 128)), filteredStudents.value.length === 0 ? (openBlock(), createBlock("tr", { key: 0 }, [createVNode("td", {
							colspan: "4",
							class: "py-12 text-center text-gray-500 dark:text-gray-400"
						}, [
							(openBlock(), createBlock("svg", {
								class: "w-12 h-12 mx-auto text-gray-400 dark:text-gray-600 mb-3",
								fill: "none",
								stroke: "currentColor",
								viewBox: "0 0 24 24"
							}, [createVNode("path", {
								"stroke-linecap": "round",
								"stroke-linejoin": "round",
								"stroke-width": "1.5",
								d: "M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
							})])),
							createVNode("p", { class: "text-sm font-bold text-gray-700 dark:text-gray-300" }, "Tidak ada siswa ditemukan"),
							createVNode("p", { class: "text-xs text-gray-500 mt-1" }, "Coba pilih kelas lain atau ubah filter pencarian Anda.")
						])])) : createCommentVNode("", true)])])]), createVNode("div", { class: "p-4 sm:p-5 bg-gray-50/80 dark:bg-slate-800/80 border-t border-gray-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 print:hidden" }, [createVNode("div", { class: "text-xs text-gray-500 dark:text-gray-400" }, [
							createTextVNode(" Menampilkan "),
							createVNode("strong", null, toDisplayString(filteredStudents.value.length), 1),
							createTextVNode(" dari "),
							createVNode("strong", null, toDisplayString(studentsList.value.length), 1),
							createTextVNode(" siswa di kelas ini. ")
						]), createVNode("div", { class: "flex items-center gap-3" }, [createVNode("button", {
							onClick: saveAttendance,
							disabled: isSaving.value,
							class: "inline-flex items-center gap-2 px-6 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 disabled:opacity-50 text-slate-950 font-black text-xs shadow-lg shadow-emerald-500/25 transition transform active:scale-95"
						}, [!isSaving.value ? (openBlock(), createBlock("svg", {
							key: 0,
							class: "w-4 h-4",
							fill: "none",
							stroke: "currentColor",
							viewBox: "0 0 24 24"
						}, [createVNode("path", {
							"stroke-linecap": "round",
							"stroke-linejoin": "round",
							"stroke-width": "2.5",
							d: "M5 13l4 4L19 7"
						})])) : (openBlock(), createBlock("svg", {
							key: 1,
							class: "w-4 h-4 animate-spin text-slate-950",
							fill: "none",
							viewBox: "0 0 24 24"
						}, [createVNode("circle", {
							class: "opacity-25",
							cx: "12",
							cy: "12",
							r: "10",
							stroke: "currentColor",
							"stroke-width": "4"
						}), createVNode("path", {
							class: "opacity-75",
							fill: "currentColor",
							d: "M4 12a8 8 0 018-8v8H4z"
						})])), createVNode("span", null, toDisplayString(isSaving.value ? "Menyimpan..." : "Simpan Presensi Kelas"), 1)], 8, ["disabled"])])])]),
						createVNode("div", { class: "hidden print:flex justify-between items-start mt-12 px-8 text-xs text-black" }, [createVNode("div", { class: "text-center" }, [
							createVNode("p", null, "Mengetahui,"),
							createVNode("p", { class: "font-bold" }, "Wali Kelas"),
							createVNode("div", { class: "h-16" }),
							createVNode("p", { class: "font-bold underline" }, "( " + toDisplayString(__props.selectedClassroom?.homeroom_teacher || "_____________________") + " )", 1)
						]), createVNode("div", { class: "text-center" }, [
							createVNode("p", null, "Kota Probolinggo, " + toDisplayString(__props.selectedDate), 1),
							createVNode("p", { class: "font-bold" }, "Guru Pengajar / Guru Piket"),
							createVNode("div", { class: "h-16" }),
							createVNode("p", { class: "font-bold underline" }, "( _____________________ )")
						])])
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
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Attendance/ClassroomAttendance.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
