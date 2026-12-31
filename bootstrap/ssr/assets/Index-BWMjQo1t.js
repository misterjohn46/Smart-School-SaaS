import { Fragment, computed, createBlock, createCommentVNode, createTextVNode, createVNode, openBlock, ref, renderList, toDisplayString, unref, useSSRContext, vModelCheckbox, vModelRadio, vModelSelect, vModelText, withCtx, withDirectives, withModifiers } from "vue";
import { ssrIncludeBooleanAttr, ssrInterpolate, ssrLooseContain, ssrLooseEqual, ssrRenderAttr, ssrRenderClass, ssrRenderComponent, ssrRenderList } from "vue/server-renderer";
import { t as _sfc_main$1 } from "./AuthenticatedLayout-BjtEgjPw.js";
import { Head, Link, router, useForm } from "@inertiajs/vue3";
import { t as formatMathText } from "./math-AJGADfxC.js";
// resources/js/Pages/Academic/Cbt/Index.vue
var _sfc_main = {
	__name: "Index",
	__ssrInlineRender: true,
	props: {
		exams: Array,
		banks: Array,
		submissions: Array,
		subjects: Array,
		classrooms: Array,
		students: Array,
		stats: Object
	},
	setup(__props) {
		const props = __props;
		const activeTab = ref("exams");
		const selectedBankFilter = ref("all");
		const selectedExamFilter = ref("all");
		const formatQuestionText = formatMathText;
		const isExamModalOpen = ref(false);
		const isEditingExam = ref(false);
		const editingExam = ref(null);
		const isBankModalOpen = ref(false);
		const isEditingBank = ref(false);
		const editingBank = ref(null);
		const isQuestionModalOpen = ref(false);
		const selectedBankForQuestion = ref(null);
		const isEditingQuestion = ref(false);
		const editingQuestion = ref(null);
		const isSyncModalOpen = ref(false);
		const syncExam = ref(null);
		const syncGradeType = ref("quiz_score");
		const isSimulatorModalOpen = ref(false);
		const simulatorExam = ref(null);
		const simulatorStudentId = ref("");
		const simulatorAnswers = ref({});
		const isImportModalOpen = ref(false);
		const selectedBankForImport = ref(null);
		const importForm = useForm({ file: null });
		const bankForm = useForm({
			title: "",
			subject_id: "",
			passing_score: 75,
			description: ""
		});
		const questionForm = useForm({
			question_text: "",
			question_type: "multiple_choice",
			options: [
				{
					key: "A",
					text: ""
				},
				{
					key: "B",
					text: ""
				},
				{
					key: "C",
					text: ""
				},
				{
					key: "D",
					text: ""
				}
			],
			correct_answer: "A",
			explanation: "",
			score_weight: 10
		});
		const questionKind = ref("multiple_choice");
		const complexKeys = ref([]);
		const matchingRows = ref([]);
		const addMatchingRow = () => matchingRows.value.push({
			prompt: "",
			choice: "",
			answer: ""
		});
		const matchingChoiceKey = (index) => String.fromCharCode(65 + index);
		const resetQuestionAnswer = () => {
			questionForm.clearErrors();
			questionForm.correct_answer = questionKind.value === "multiple_choice" ? "A" : "";
			complexKeys.value = [];
			matchingRows.value = [{
				prompt: "",
				choice: "",
				answer: ""
			}, {
				prompt: "",
				choice: "",
				answer: ""
			}];
		};
		const examForm = useForm({
			cbt_bank_id: "",
			classroom_id: "",
			title: "",
			duration_minutes: 60,
			start_time: "",
			end_time: "",
			randomize_questions: true,
			show_results: true,
			status: "published"
		});
		const openCreateExamModal = () => {
			isEditingExam.value = false;
			editingExam.value = null;
			examForm.reset();
			if (props.banks.length > 0) examForm.cbt_bank_id = props.banks[0].id;
			examForm.duration_minutes = 60;
			examForm.status = "published";
			isExamModalOpen.value = true;
		};
		const openEditExamModal = (exam) => {
			isEditingExam.value = true;
			editingExam.value = exam;
			examForm.cbt_bank_id = exam.cbt_bank_id;
			examForm.classroom_id = exam.classroom_id || "";
			examForm.title = exam.title;
			examForm.duration_minutes = exam.duration_minutes;
			examForm.start_time = exam.start_time ? exam.start_time.slice(0, 16) : "";
			examForm.end_time = exam.end_time ? exam.end_time.slice(0, 16) : "";
			examForm.randomize_questions = exam.randomize_questions;
			examForm.show_results = exam.show_results;
			examForm.status = exam.status;
			isExamModalOpen.value = true;
		};
		const submitExam = () => {
			if (isEditingExam.value && editingExam.value) {
				const id = editingExam.value.hashid || editingExam.value.id;
				examForm.put(route("academic.cbt.exams.update", id), { onSuccess: () => isExamModalOpen.value = false });
			} else examForm.post(route("academic.cbt.exams.store"), { onSuccess: () => isExamModalOpen.value = false });
		};
		const regenerateToken = (exam) => {
			const id = exam.hashid || exam.id;
			router.post(route("academic.cbt.exams.regenerate-token", id));
		};
		const deleteExam = (exam) => {
			if (confirm(`Yakin ingin menghapus sesi ujian '${exam.title}'?`)) {
				const id = exam.hashid || exam.id;
				router.delete(route("academic.cbt.exams.destroy", id));
			}
		};
		const openCreateBankModal = () => {
			isEditingBank.value = false;
			editingBank.value = null;
			bankForm.reset();
			if (props.subjects.length > 0) bankForm.subject_id = props.subjects[0].id;
			bankForm.passing_score = 75;
			isBankModalOpen.value = true;
		};
		const openEditBankModal = (bank) => {
			isEditingBank.value = true;
			editingBank.value = bank;
			bankForm.title = bank.title;
			bankForm.subject_id = bank.subject_id;
			bankForm.passing_score = bank.passing_score;
			bankForm.description = bank.description || "";
			isBankModalOpen.value = true;
		};
		const submitBank = () => {
			if (isEditingBank.value && editingBank.value) {
				const id = editingBank.value.hashid || editingBank.value.id;
				bankForm.put(route("academic.cbt.banks.update", id), { onSuccess: () => isBankModalOpen.value = false });
			} else bankForm.post(route("academic.cbt.banks.store"), { onSuccess: () => isBankModalOpen.value = false });
		};
		const deleteBank = (bank) => {
			if (confirm(`Yakin ingin menghapus bank soal '${bank.title}'? Seluruh butir soal di dalamnya akan terhapus.`)) {
				const id = bank.hashid || bank.id;
				router.delete(route("academic.cbt.banks.destroy", id));
			}
		};
		const openImportModal = (bank) => {
			selectedBankForImport.value = bank;
			importForm.reset();
			isImportModalOpen.value = true;
		};
		const submitImport = () => {
			if (!selectedBankForImport.value || !importForm.file) return;
			const bankId = selectedBankForImport.value.hashid || selectedBankForImport.value.id;
			importForm.post(route("academic.cbt.banks.import-questions", bankId), { onSuccess: () => {
				isImportModalOpen.value = false;
				importForm.reset();
			} });
		};
		const openCreateQuestionModal = (bank) => {
			selectedBankForQuestion.value = bank;
			isEditingQuestion.value = false;
			editingQuestion.value = null;
			questionForm.reset();
			questionKind.value = "multiple_choice";
			resetQuestionAnswer();
			questionForm.question_type = "multiple_choice";
			questionForm.options = [
				{
					key: "A",
					text: ""
				},
				{
					key: "B",
					text: ""
				},
				{
					key: "C",
					text: ""
				},
				{
					key: "D",
					text: ""
				}
			];
			questionForm.correct_answer = "A";
			questionForm.score_weight = 10;
			isQuestionModalOpen.value = true;
		};
		const submitQuestion = () => {
			if (!selectedBankForQuestion.value) return;
			const bankId = selectedBankForQuestion.value.hashid || selectedBankForQuestion.value.id;
			if (questionKind.value === "complex" && complexKeys.value.length < 2) {
				questionForm.setError("correct_answer", "Pilih minimal dua jawaban yang benar.");
				return;
			}
			questionForm.transform((data) => {
				const kind = questionKind.value;
				const multipleChoice = kind === "multiple_choice" || kind === "complex";
				return {
					...data,
					question_type: multipleChoice ? "multiple_choice" : kind,
					options: multipleChoice ? data.options : kind === "matching" ? matchingRows.value.flatMap((row, index) => [{
						key: String(index + 1),
						text: row.prompt
					}, {
						key: matchingChoiceKey(index),
						text: row.choice
					}]) : null,
					correct_answer: kind === "complex" ? complexKeys.value.join(", ") : kind === "matching" ? matchingRows.value.map((row, index) => `${index + 1}-${row.answer}`).join(", ") : data.correct_answer
				};
			});
			if (isEditingQuestion.value && editingQuestion.value) {
				const qId = editingQuestion.value.hashid || editingQuestion.value.id;
				questionForm.put(route("academic.cbt.questions.update", qId), { onSuccess: () => isQuestionModalOpen.value = false });
			} else questionForm.post(route("academic.cbt.questions.store", bankId), { onSuccess: () => isQuestionModalOpen.value = false });
		};
		const deleteQuestion = (q) => {
			if (confirm("Yakin ingin menghapus butir soal ini?")) {
				const id = q.hashid || q.id;
				router.delete(route("academic.cbt.questions.destroy", id));
			}
		};
		const openSyncModal = (exam) => {
			syncExam.value = exam;
			syncGradeType.value = "quiz_score";
			isSyncModalOpen.value = true;
		};
		const submitSyncGrades = () => {
			if (!syncExam.value) return;
			const id = syncExam.value.hashid || syncExam.value.id;
			router.post(route("academic.cbt.exams.push-grades", id), { target_grade_type: syncGradeType.value }, { onSuccess: () => isSyncModalOpen.value = false });
		};
		const openSimulatorModal = (exam) => {
			simulatorExam.value = exam;
			simulatorStudentId.value = props.students.length > 0 ? props.students[0].id : "";
			simulatorAnswers.value = {};
			if (exam.bank && exam.bank.questions) exam.bank.questions.forEach((q) => {
				simulatorAnswers.value[q.id] = "";
			});
			isSimulatorModalOpen.value = true;
		};
		const submitSimulator = () => {
			if (!simulatorExam.value || !simulatorStudentId.value) return;
			const id = simulatorExam.value.hashid || simulatorExam.value.id;
			router.post(route("academic.cbt.exams.submit-simulation", id), {
				student_profile_id: simulatorStudentId.value,
				answers: simulatorAnswers.value
			}, { onSuccess: () => isSimulatorModalOpen.value = false });
		};
		const filteredBanks = computed(() => {
			if (selectedBankFilter.value === "all") return props.banks;
			return props.banks.filter((b) => b.subject_id === Number(selectedBankFilter.value));
		});
		const filteredSubmissions = computed(() => {
			if (selectedExamFilter.value === "all") return props.submissions;
			return props.submissions.filter((s) => s.cbt_exam_id === Number(selectedExamFilter.value));
		});
		const copyToClipboard = (text) => {
			navigator.clipboard.writeText(text);
			alert(`Token '${text}' disalin ke clipboard!`);
		};
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push(ssrRenderComponent(unref(Head), { title: "CBT Ujian Online & Bank Soal" }, null, _parent));
			_push(ssrRenderComponent(_sfc_main$1, null, {
				header: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`<div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4"${_scopeId}><div${_scopeId}><h2 class="text-xl font-bold text-slate-800 flex items-center gap-2"${_scopeId}><span class="p-2 bg-indigo-50 text-indigo-600 rounded-lg"${_scopeId}>🖥️</span> CBT Ujian Online &amp; Bank Soal </h2><p class="text-xs text-slate-500 mt-1"${_scopeId}> Sistem ujian berbasis komputer, pembuatan butir soal interaktif, token ujian dinamis, dan integrasi nilai ke E-Rapor. </p></div><div class="flex flex-wrap items-center gap-2"${_scopeId}><button class="px-3.5 py-2 bg-white border border-slate-300 text-slate-700 rounded-lg text-xs font-bold hover:bg-slate-50 transition-colors shadow-xs"${_scopeId}> + Bank Soal Baru </button><button class="px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-bold hover:bg-indigo-700 transition-colors shadow-sm flex items-center gap-1.5"${_scopeId}><span${_scopeId}>+</span> Terbitkan Sesi Ujian </button></div></div>`);
					else return [createVNode("div", { class: "flex flex-col md:flex-row md:items-center md:justify-between gap-4" }, [createVNode("div", null, [createVNode("h2", { class: "text-xl font-bold text-slate-800 flex items-center gap-2" }, [createVNode("span", { class: "p-2 bg-indigo-50 text-indigo-600 rounded-lg" }, "🖥️"), createTextVNode(" CBT Ujian Online & Bank Soal ")]), createVNode("p", { class: "text-xs text-slate-500 mt-1" }, " Sistem ujian berbasis komputer, pembuatan butir soal interaktif, token ujian dinamis, dan integrasi nilai ke E-Rapor. ")]), createVNode("div", { class: "flex flex-wrap items-center gap-2" }, [createVNode("button", {
						onClick: openCreateBankModal,
						class: "px-3.5 py-2 bg-white border border-slate-300 text-slate-700 rounded-lg text-xs font-bold hover:bg-slate-50 transition-colors shadow-xs"
					}, " + Bank Soal Baru "), createVNode("button", {
						onClick: openCreateExamModal,
						class: "px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-bold hover:bg-indigo-700 transition-colors shadow-sm flex items-center gap-1.5"
					}, [createVNode("span", null, "+"), createTextVNode(" Terbitkan Sesi Ujian ")])])])];
				}),
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(`<div class="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl w-full min-w-0 mx-auto"${_scopeId}>`);
						if (_ctx.$page.props.flash?.success) _push(`<div class="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-sm flex items-center gap-2"${_scopeId}><span${_scopeId}>✓</span> ${ssrInterpolate(_ctx.$page.props.flash.success)}</div>`);
						else _push(`<!---->`);
						if (_ctx.$page.props.errors?.error) _push(`<div class="p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-sm flex items-center gap-2"${_scopeId}><span${_scopeId}>⚠️</span> ${ssrInterpolate(_ctx.$page.props.errors.error)}</div>`);
						else _push(`<!---->`);
						_push(`<div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3"${_scopeId}><div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs"${_scopeId}><div class="text-slate-400 text-xs font-bold uppercase tracking-wider"${_scopeId}>Total Ujian</div><div class="text-2xl font-black text-slate-800 mt-1"${_scopeId}>${ssrInterpolate(__props.stats.total_exams)}</div><div class="text-[10px] text-slate-500 mt-0.5"${_scopeId}>Sesi Ujian</div></div><div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs"${_scopeId}><div class="text-emerald-600 text-xs font-bold uppercase tracking-wider"${_scopeId}>Ujian Aktif</div><div class="text-2xl font-black text-emerald-600 mt-1"${_scopeId}>${ssrInterpolate(__props.stats.active_exams)}</div><div class="text-[10px] text-emerald-600 mt-0.5"${_scopeId}>Siap Dikerjakan</div></div><div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs"${_scopeId}><div class="text-indigo-600 text-xs font-bold uppercase tracking-wider"${_scopeId}>Bank Soal</div><div class="text-2xl font-black text-indigo-700 mt-1"${_scopeId}>${ssrInterpolate(__props.stats.total_banks)}</div><div class="text-[10px] text-slate-500 mt-0.5"${_scopeId}>Katalog Mapel</div></div><div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs"${_scopeId}><div class="text-purple-600 text-xs font-bold uppercase tracking-wider"${_scopeId}>Butir Soal</div><div class="text-2xl font-black text-purple-700 mt-1"${_scopeId}>${ssrInterpolate(__props.stats.total_questions)}</div><div class="text-[10px] text-slate-500 mt-0.5"${_scopeId}>Pertanyaan CBT</div></div><div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs"${_scopeId}><div class="text-blue-600 text-xs font-bold uppercase tracking-wider"${_scopeId}>Jawaban Masuk</div><div class="text-2xl font-black text-blue-700 mt-1"${_scopeId}>${ssrInterpolate(__props.stats.total_submissions)}</div><div class="text-[10px] text-slate-500 mt-0.5"${_scopeId}>Lembar Tersimpan</div></div><div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs"${_scopeId}><div class="text-amber-600 text-xs font-bold uppercase tracking-wider"${_scopeId}>Kelulusan KKM</div><div class="text-2xl font-black text-amber-600 mt-1"${_scopeId}>${ssrInterpolate(__props.stats.pass_rate)}%</div><div class="text-[10px] text-amber-600 mt-0.5"${_scopeId}>Tuntas Belajar</div></div></div><div class="flex overflow-x-auto border-b border-slate-200"${_scopeId}><button class="${ssrRenderClass(["shrink-0 whitespace-nowrap px-4 sm:px-5 py-3 text-xs font-bold flex items-center gap-2 border-b-2 transition-all", activeTab.value === "exams" ? "border-indigo-600 text-indigo-600 bg-indigo-50/40 rounded-t-xl" : "border-transparent text-slate-500 hover:text-slate-800"])}"${_scopeId}><span${_scopeId}>📅</span> Sesi Ujian &amp; Token (${ssrInterpolate(__props.exams.length)}) </button><button class="${ssrRenderClass(["shrink-0 whitespace-nowrap px-4 sm:px-5 py-3 text-xs font-bold flex items-center gap-2 border-b-2 transition-all", activeTab.value === "banks" ? "border-indigo-600 text-indigo-600 bg-indigo-50/40 rounded-t-xl" : "border-transparent text-slate-500 hover:text-slate-800"])}"${_scopeId}><span${_scopeId}>📚</span> Bank Soal &amp; Butir Soal (${ssrInterpolate(__props.banks.length)}) </button><button class="${ssrRenderClass(["shrink-0 whitespace-nowrap px-4 sm:px-5 py-3 text-xs font-bold flex items-center gap-2 border-b-2 transition-all", activeTab.value === "submissions" ? "border-indigo-600 text-indigo-600 bg-indigo-50/40 rounded-t-xl" : "border-transparent text-slate-500 hover:text-slate-800"])}"${_scopeId}><span${_scopeId}>📊</span> Hasil &amp; Nilai Siswa (${ssrInterpolate(__props.submissions.length)}) </button></div>`);
						if (activeTab.value === "exams") {
							_push(`<div class="space-y-4"${_scopeId}>`);
							if (__props.exams.length === 0) _push(`<div class="text-center py-12 bg-white rounded-2xl border border-slate-200"${_scopeId}><span class="text-4xl block"${_scopeId}>📝</span><h3 class="text-base font-bold text-slate-700 mt-2"${_scopeId}>Belum Ada Sesi Ujian</h3><p class="text-xs text-slate-400 mt-1"${_scopeId}>Buat sesi ujian baru dari bank soal yang tersedia untuk memulai CBT.</p><button class="mt-4 px-4 py-2 bg-indigo-600 text-white text-xs font-bold rounded-xl"${_scopeId}> + Buat Sesi Ujian </button></div>`);
							else {
								_push(`<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"${_scopeId}><!--[-->`);
								ssrRenderList(__props.exams, (exam) => {
									_push(`<div class="bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md transition-shadow p-5 flex flex-col justify-between space-y-4"${_scopeId}><div${_scopeId}><div class="flex items-center justify-between gap-2"${_scopeId}><span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-50 text-indigo-700 border border-indigo-100"${_scopeId}>${ssrInterpolate(exam.bank?.subject?.name || "Mata Pelajaran")}</span><span class="${ssrRenderClass(["px-2 py-0.5 rounded-full text-[10px] font-bold uppercase", exam.status === "published" ? "bg-emerald-100 text-emerald-800" : exam.status === "ongoing" ? "bg-blue-100 text-blue-800 animate-pulse" : exam.status === "completed" ? "bg-slate-100 text-slate-600" : "bg-amber-100 text-amber-800"])}"${_scopeId}>${ssrInterpolate(exam.status)}</span></div><h4 class="font-bold text-slate-800 text-base mt-2 leading-snug"${_scopeId}>${ssrInterpolate(exam.title)}</h4><p class="text-xs text-slate-500 mt-0.5"${_scopeId}> Sasaran: <strong${_scopeId}>${ssrInterpolate(exam.classroom?.name || "Semua Kelas")}</strong></p></div><div class="bg-slate-900 text-white p-3 rounded-xl flex items-center justify-between"${_scopeId}><div${_scopeId}><span class="text-[10px] text-slate-400 font-bold uppercase tracking-wider block"${_scopeId}>TOKEN UJIAN CBT</span><span class="text-xl font-mono font-black text-amber-400 tracking-widest"${_scopeId}>${ssrInterpolate(exam.token)}</span></div><div class="flex items-center gap-1.5"${_scopeId}><button title="Salin Token" class="p-1.5 bg-white/10 hover:bg-white/20 rounded-lg text-xs transition-colors"${_scopeId}> 📋 </button><button title="Generate Token Baru" class="p-1.5 bg-white/10 hover:bg-white/20 rounded-lg text-xs transition-colors"${_scopeId}> 🔄 </button></div></div><div class="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100"${_scopeId}><span${_scopeId}>⏱️ ${ssrInterpolate(exam.duration_minutes)} Menit</span><span${_scopeId}>📝 ${ssrInterpolate(exam.bank?.total_questions || 0)} Soal</span><span${_scopeId}>👥 ${ssrInterpolate(exam.submissions_count)} Peserta</span></div><div class="flex flex-wrap items-center justify-between pt-2 border-t border-slate-100 gap-1.5"${_scopeId}>`);
									_push(ssrRenderComponent(unref(Link), {
										href: _ctx.route("academic.cbt.exams.monitor", exam.hashid || exam.id),
										class: "px-2.5 py-1.5 bg-sky-50 text-sky-700 hover:bg-sky-100 border border-sky-200 rounded-lg text-xs font-bold transition-colors flex items-center gap-1",
										title: "Pantau Progres & Status Siswa Secara Live"
									}, {
										default: withCtx((_, _push, _parent, _scopeId) => {
											if (_push) _push(`<span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"${_scopeId}></span> Monitor Live `);
											else return [createVNode("span", { class: "w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" }), createTextVNode(" Monitor Live ")];
										}),
										_: 2
									}, _parent, _scopeId));
									_push(`<button class="px-2.5 py-1.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg text-xs font-bold transition-colors flex items-center gap-1" title="Uji Simulasi Ujian Siswa"${_scopeId}><span${_scopeId}>🎮</span> Tes CBT </button><button class="px-2.5 py-1.5 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-lg text-xs font-bold transition-colors flex items-center gap-1" title="Sinkronkan Nilai ke Buku Nilai Siswa"${_scopeId}><span${_scopeId}>📤</span> Sync Rapor </button><div class="flex items-center gap-1"${_scopeId}><button class="p-1.5 text-slate-500 hover:text-slate-800 rounded-lg hover:bg-slate-100 text-xs" title="Edit Sesi"${_scopeId}> ✏️ </button><button class="p-1.5 text-rose-500 hover:text-rose-700 rounded-lg hover:bg-rose-50 text-xs" title="Hapus Sesi"${_scopeId}> 🗑️ </button></div></div></div>`);
								});
								_push(`<!--]--></div>`);
							}
							_push(`</div>`);
						} else _push(`<!---->`);
						if (activeTab.value === "banks") {
							_push(`<div class="space-y-6"${_scopeId}><div class="flex items-center justify-between bg-white p-4 rounded-2xl border border-slate-200"${_scopeId}><div class="flex flex-wrap items-center gap-2"${_scopeId}><span class="text-xs font-bold text-slate-600"${_scopeId}>Filter Mata Pelajaran:</span><select class="px-3 py-1.5 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"${_scopeId}><option value="all"${ssrIncludeBooleanAttr(Array.isArray(selectedBankFilter.value) ? ssrLooseContain(selectedBankFilter.value, "all") : ssrLooseEqual(selectedBankFilter.value, "all")) ? " selected" : ""}${_scopeId}>Semua Mata Pelajaran</option><!--[-->`);
							ssrRenderList(__props.subjects, (sub) => {
								_push(`<option${ssrRenderAttr("value", sub.id)}${ssrIncludeBooleanAttr(Array.isArray(selectedBankFilter.value) ? ssrLooseContain(selectedBankFilter.value, sub.id) : ssrLooseEqual(selectedBankFilter.value, sub.id)) ? " selected" : ""}${_scopeId}>${ssrInterpolate(sub.name)}</option>`);
							});
							_push(`<!--]--></select></div><button class="px-3.5 py-1.5 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 transition-colors shadow-xs"${_scopeId}> + Tambah Bank Soal </button></div><div class="space-y-4"${_scopeId}><!--[-->`);
							ssrRenderList(filteredBanks.value, (bank) => {
								_push(`<div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4"${_scopeId}><div class="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 pb-3"${_scopeId}><div${_scopeId}><div class="flex flex-wrap items-center gap-2"${_scopeId}><span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-800"${_scopeId}>${ssrInterpolate(bank.subject?.name)}</span><span class="text-xs text-slate-400"${_scopeId}>KKM: <strong${_scopeId}>${ssrInterpolate(bank.passing_score)}</strong></span></div><h3 class="font-bold text-slate-800 text-base mt-1"${_scopeId}>${ssrInterpolate(bank.title)}</h3><p class="text-xs text-slate-400"${_scopeId}>${ssrInterpolate(bank.description || "Tidak ada catatan deskripsi")}</p></div><div class="flex flex-wrap items-center gap-2"${_scopeId}>`);
								if (!_ctx.isTeacher) _push(ssrRenderComponent(unref(Link), {
									href: _ctx.route("academic.cbt.diagnostics.index"),
									class: "px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-xl text-xs font-semibold flex items-center gap-1 transition-colors"
								}, {
									default: withCtx((_, _push, _parent, _scopeId) => {
										if (_push) _push(` Diagnostik &amp; Node LAN `);
										else return [createTextVNode(" Diagnostik & Node LAN ")];
									}),
									_: 2
								}, _parent, _scopeId));
								else _push(`<!---->`);
								_push(`<a${ssrRenderAttr("href", _ctx.route("academic.cbt.template-xlsx"))} download class="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-xl text-xs font-semibold flex items-center gap-1 transition-colors"${_scopeId}> Template Excel .XLSX </a><a${ssrRenderAttr("href", _ctx.route("academic.cbt.template-docx"))} download class="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1 transition-colors" title="Unduh template soal Word (.docx)"${_scopeId}><span${_scopeId}>📥</span> Template Word </a><button class="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-xs font-semibold flex items-center gap-1 transition-colors" title="Impor soal dari Word (.docx) atau CSV"${_scopeId}><span${_scopeId}>📤</span> Impor Soal </button><button class="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1"${_scopeId}><span${_scopeId}>+</span> Tambah Soal </button><button class="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold"${_scopeId}> Edit </button><button class="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl text-xs font-semibold"${_scopeId}> Hapus </button></div></div>`);
								if (bank.questions && bank.questions.length > 0) {
									_push(`<div class="space-y-3"${_scopeId}><!--[-->`);
									ssrRenderList(bank.questions, (q, qIdx) => {
										_push(`<div class="p-4 bg-slate-50/70 border border-slate-200/80 rounded-xl space-y-2 text-xs"${_scopeId}><div class="flex items-start justify-between gap-2"${_scopeId}><div class="flex items-start gap-2"${_scopeId}><span class="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-[11px] shrink-0"${_scopeId}>${ssrInterpolate(qIdx + 1)}</span><div${_scopeId}><div class="font-medium text-slate-800 leading-relaxed"${_scopeId}>${unref(formatQuestionText)(q.question_text) ?? ""}</div><span class="text-[10px] text-slate-400"${_scopeId}>Tipe: ${ssrInterpolate(q.question_type)} | Bobot: ${ssrInterpolate(q.score_weight)} poin</span></div></div><button class="text-rose-500 hover:text-rose-700 text-xs px-2 py-1 rounded-md hover:bg-rose-50" title="Hapus Butir Soal"${_scopeId}> Hapus </button></div>`);
										if (q.options && q.options.length > 0) {
											_push(`<div class="grid grid-cols-1 sm:grid-cols-2 gap-2 pl-8 pt-1"${_scopeId}><!--[-->`);
											ssrRenderList(q.options, (opt) => {
												_push(`<div class="${ssrRenderClass(["p-2 rounded-lg border text-xs flex items-center gap-2", (q.correct_answer || "").split(",").map((s) => s.trim().toUpperCase()).includes(opt.key) ? "bg-emerald-50 border-emerald-300 text-emerald-900 font-bold" : "bg-white border-slate-200 text-slate-600"])}"${_scopeId}><span class="${ssrRenderClass(["w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black", (q.correct_answer || "").split(",").map((s) => s.trim().toUpperCase()).includes(opt.key) ? "bg-emerald-600 text-white" : "bg-slate-200 text-slate-700"])}"${_scopeId}>${ssrInterpolate(opt.key)}</span><span${_scopeId}>${unref(formatMathText)(opt.text) ?? ""}</span>`);
												if ((q.correct_answer || "").split(",").map((s) => s.trim().toUpperCase()).includes(opt.key)) _push(`<span class="ml-auto text-[10px] text-emerald-700 font-bold"${_scopeId}>✓ Kunci</span>`);
												else _push(`<!---->`);
												_push(`</div>`);
											});
											_push(`<!--]--></div>`);
										} else _push(`<!---->`);
										_push(`</div>`);
									});
									_push(`<!--]--></div>`);
								} else _push(`<div class="text-center py-4 text-xs text-slate-400 bg-slate-50 rounded-xl"${_scopeId}> Belum ada butir soal pada bank soal ini. Klik <strong${_scopeId}>+ Tambah Soal</strong> untuk menambahkan. </div>`);
								_push(`</div>`);
							});
							_push(`<!--]--></div></div>`);
						} else _push(`<!---->`);
						if (activeTab.value === "submissions") {
							_push(`<div class="space-y-4"${_scopeId}><div class="flex items-center justify-between bg-white p-4 rounded-2xl border border-slate-200"${_scopeId}><div class="flex flex-wrap items-center gap-2"${_scopeId}><span class="text-xs font-bold text-slate-600"${_scopeId}>Filter Sesi Ujian:</span><select class="px-3 py-1.5 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"${_scopeId}><option value="all"${ssrIncludeBooleanAttr(Array.isArray(selectedExamFilter.value) ? ssrLooseContain(selectedExamFilter.value, "all") : ssrLooseEqual(selectedExamFilter.value, "all")) ? " selected" : ""}${_scopeId}>Semua Sesi Ujian</option><!--[-->`);
							ssrRenderList(__props.exams, (ex) => {
								_push(`<option${ssrRenderAttr("value", ex.id)}${ssrIncludeBooleanAttr(Array.isArray(selectedExamFilter.value) ? ssrLooseContain(selectedExamFilter.value, ex.id) : ssrLooseEqual(selectedExamFilter.value, ex.id)) ? " selected" : ""}${_scopeId}>${ssrInterpolate(ex.title)}</option>`);
							});
							_push(`<!--]--></select></div><span class="text-xs text-slate-500"${_scopeId}>${ssrInterpolate(filteredSubmissions.value.length)} hasil ujian tercatat</span></div><div class="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs"${_scopeId}><div class="overflow-x-auto"${_scopeId}><table class="w-full text-left text-xs text-slate-600"${_scopeId}><thead class="bg-slate-50 text-slate-700 font-bold uppercase text-[10px] tracking-wider border-b border-slate-100"${_scopeId}><tr${_scopeId}><th class="px-6 py-3"${_scopeId}>Nama Siswa &amp; Kelas</th><th class="px-6 py-3"${_scopeId}>Sesi Ujian &amp; Mapel</th><th class="px-6 py-3"${_scopeId}>Waktu Submit</th><th class="px-6 py-3 text-center"${_scopeId}>Skor Nilai</th><th class="px-6 py-3 text-center"${_scopeId}>Status KKM</th><th class="px-6 py-3 text-center"${_scopeId}>Pelanggaran</th><th class="px-6 py-3 text-right"${_scopeId}>Aksi</th></tr></thead><tbody class="divide-y divide-slate-100"${_scopeId}><!--[-->`);
							ssrRenderList(filteredSubmissions.value, (sub) => {
								_push(`<tr class="hover:bg-slate-50/70 transition-colors"${_scopeId}><td class="px-6 py-3.5"${_scopeId}><div class="font-bold text-slate-800 text-sm"${_scopeId}>${ssrInterpolate(sub.student_profile?.full_name || sub.student_profile?.user?.name || "Siswa")}</div><div class="text-[11px] text-slate-400"${_scopeId}>NISN: ${ssrInterpolate(sub.student_profile?.nisn)} | Kelas: ${ssrInterpolate(sub.student_profile?.classroom?.name || "-")}</div></td><td class="px-6 py-3.5"${_scopeId}><div class="font-semibold text-slate-800"${_scopeId}>${ssrInterpolate(sub.exam?.title)}</div><div class="text-[11px] text-indigo-600 font-medium"${_scopeId}>${ssrInterpolate(sub.exam?.bank?.subject?.name)}</div></td><td class="px-6 py-3.5 text-slate-500 font-mono text-[11px]"${_scopeId}>${ssrInterpolate(sub.submitted_at ? new Date(sub.submitted_at).toLocaleString("id-ID") : "-")}</td><td class="px-6 py-3.5 text-center"${_scopeId}><span class="font-mono text-base font-black text-slate-900"${_scopeId}>${ssrInterpolate(sub.total_score)}</span><span class="text-[10px] text-slate-400 block"${_scopeId}>/ 100</span></td><td class="px-6 py-3.5 text-center"${_scopeId}><span class="${ssrRenderClass(["px-3 py-1 rounded-full text-xs font-bold inline-block", sub.is_passed ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"])}"${_scopeId}>${ssrInterpolate(sub.is_passed ? "✓ TUNTAS" : "✗ REMEDIAL")}</span></td><td class="px-6 py-3.5 text-center"${_scopeId}>`);
								if ((sub.violations_count || 0) > 0) _push(`<span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-200 inline-flex items-center gap-1"${_scopeId}> ⚠️ ${ssrInterpolate(sub.violations_count)}x </span>`);
								else _push(`<span class="text-emerald-600 text-xs font-medium"${_scopeId}> ✓ Aman </span>`);
								_push(`</td><td class="px-6 py-3.5 text-right"${_scopeId}>`);
								_push(ssrRenderComponent(unref(Link), {
									href: _ctx.route("academic.cbt.submissions.show", sub.hashid || sub.id),
									class: "px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors shadow-2xs"
								}, {
									default: withCtx((_, _push, _parent, _scopeId) => {
										if (_push) _push(`<span${_scopeId}>📝</span> Koreksi / Review `);
										else return [createVNode("span", null, "📝"), createTextVNode(" Koreksi / Review ")];
									}),
									_: 2
								}, _parent, _scopeId));
								_push(`</td></tr>`);
							});
							_push(`<!--]-->`);
							if (filteredSubmissions.value.length === 0) _push(`<tr${_scopeId}><td colspan="7" class="text-center py-8 text-slate-400 text-xs"${_scopeId}> Belum ada nilai siswa yang tercatat. </td></tr>`);
							else _push(`<!---->`);
							_push(`</tbody></table></div></div></div>`);
						} else _push(`<!---->`);
						_push(`</div>`);
						if (isExamModalOpen.value) {
							_push(`<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"${_scopeId}><div class="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150"${_scopeId}><div class="flex items-center justify-between border-b border-slate-100 pb-3"${_scopeId}><h3 class="font-bold text-slate-800 text-base"${_scopeId}>${ssrInterpolate(isEditingExam.value ? "Edit Sesi Ujian CBT" : "Terbitkan Sesi Ujian CBT Baru")}</h3><button class="text-slate-400 hover:text-slate-600"${_scopeId}>✕</button></div><form class="space-y-4"${_scopeId}><div${_scopeId}><label class="block text-xs font-bold text-slate-700 mb-1"${_scopeId}>Pilih Bank Soal</label><select class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden" required${_scopeId}><!--[-->`);
							ssrRenderList(__props.banks, (b) => {
								_push(`<option${ssrRenderAttr("value", b.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(examForm).cbt_bank_id) ? ssrLooseContain(unref(examForm).cbt_bank_id, b.id) : ssrLooseEqual(unref(examForm).cbt_bank_id, b.id)) ? " selected" : ""}${_scopeId}>${ssrInterpolate(b.title)} (${ssrInterpolate(b.subject?.name)} - ${ssrInterpolate(b.total_questions)} Soal) </option>`);
							});
							_push(`<!--]--></select></div><div${_scopeId}><label class="block text-xs font-bold text-slate-700 mb-1"${_scopeId}>Judul Sesi Ujian</label><input${ssrRenderAttr("value", unref(examForm).title)} type="text" placeholder="Contoh: UTS Pemrograman Web Semester Ganjil" class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden" required${_scopeId}></div><div class="grid grid-cols-2 gap-3"${_scopeId}><div${_scopeId}><label class="block text-xs font-bold text-slate-700 mb-1"${_scopeId}>Target Kelas (Opsional)</label><select class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"${_scopeId}><option value=""${ssrIncludeBooleanAttr(Array.isArray(unref(examForm).classroom_id) ? ssrLooseContain(unref(examForm).classroom_id, "") : ssrLooseEqual(unref(examForm).classroom_id, "")) ? " selected" : ""}${_scopeId}>Semua Kelas</option><!--[-->`);
							ssrRenderList(__props.classrooms, (c) => {
								_push(`<option${ssrRenderAttr("value", c.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(examForm).classroom_id) ? ssrLooseContain(unref(examForm).classroom_id, c.id) : ssrLooseEqual(unref(examForm).classroom_id, c.id)) ? " selected" : ""}${_scopeId}>${ssrInterpolate(c.name)}</option>`);
							});
							_push(`<!--]--></select></div><div${_scopeId}><label class="block text-xs font-bold text-slate-700 mb-1"${_scopeId}>Durasi (Menit)</label><input${ssrRenderAttr("value", unref(examForm).duration_minutes)} type="number" min="5" max="360" class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden" required${_scopeId}></div></div><div class="grid grid-cols-2 gap-3"${_scopeId}><div${_scopeId}><label class="block text-xs font-bold text-slate-700 mb-1"${_scopeId}>Status Sesi</label><select class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"${_scopeId}><option value="published"${ssrIncludeBooleanAttr(Array.isArray(unref(examForm).status) ? ssrLooseContain(unref(examForm).status, "published") : ssrLooseEqual(unref(examForm).status, "published")) ? " selected" : ""}${_scopeId}>Published (Siap Dikerjakan)</option><option value="ongoing"${ssrIncludeBooleanAttr(Array.isArray(unref(examForm).status) ? ssrLooseContain(unref(examForm).status, "ongoing") : ssrLooseEqual(unref(examForm).status, "ongoing")) ? " selected" : ""}${_scopeId}>Ongoing (Sedang Berlangsung)</option><option value="draft"${ssrIncludeBooleanAttr(Array.isArray(unref(examForm).status) ? ssrLooseContain(unref(examForm).status, "draft") : ssrLooseEqual(unref(examForm).status, "draft")) ? " selected" : ""}${_scopeId}>Draft</option><option value="completed"${ssrIncludeBooleanAttr(Array.isArray(unref(examForm).status) ? ssrLooseContain(unref(examForm).status, "completed") : ssrLooseEqual(unref(examForm).status, "completed")) ? " selected" : ""}${_scopeId}>Completed (Selesai)</option></select></div><div class="flex items-center pt-5"${_scopeId}><label class="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700"${_scopeId}><input${ssrIncludeBooleanAttr(Array.isArray(unref(examForm).randomize_questions) ? ssrLooseContain(unref(examForm).randomize_questions, null) : unref(examForm).randomize_questions) ? " checked" : ""} type="checkbox" class="accent-indigo-600 rounded-sm"${_scopeId}> Acak Urutan Soal </label></div></div><div class="flex justify-end gap-2 pt-3 border-t border-slate-100"${_scopeId}><button type="button" class="px-4 py-2 border rounded-xl text-xs font-semibold"${_scopeId}> Batal </button><button type="submit" class="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold"${_scopeId}>${ssrInterpolate(isEditingExam.value ? "Simpan Perubahan" : "Terbitkan Ujian")}</button></div></form></div></div>`);
						} else _push(`<!---->`);
						if (isBankModalOpen.value) {
							_push(`<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"${_scopeId}><div class="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150"${_scopeId}><div class="flex items-center justify-between border-b border-slate-100 pb-3"${_scopeId}><h3 class="font-bold text-slate-800 text-base"${_scopeId}>${ssrInterpolate(isEditingBank.value ? "Edit Bank Soal" : "Buat Bank Soal Baru")}</h3><button class="text-slate-400 hover:text-slate-600"${_scopeId}>✕</button></div><form class="space-y-4"${_scopeId}><div${_scopeId}><label class="block text-xs font-bold text-slate-700 mb-1"${_scopeId}>Mata Pelajaran</label><select class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden" required${_scopeId}>`);
							if (__props.subjects.length === 0) _push(`<option value="" disabled${ssrIncludeBooleanAttr(Array.isArray(unref(bankForm).subject_id) ? ssrLooseContain(unref(bankForm).subject_id, "") : ssrLooseEqual(unref(bankForm).subject_id, "")) ? " selected" : ""}${_scopeId}>-- Anda belum memiliki jadwal mengajar mata pelajaran aktif --</option>`);
							else _push(`<!---->`);
							_push(`<!--[-->`);
							ssrRenderList(__props.subjects, (s) => {
								_push(`<option${ssrRenderAttr("value", s.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(bankForm).subject_id) ? ssrLooseContain(unref(bankForm).subject_id, s.id) : ssrLooseEqual(unref(bankForm).subject_id, s.id)) ? " selected" : ""}${_scopeId}>${ssrInterpolate(s.name)} (${ssrInterpolate(s.code)})</option>`);
							});
							_push(`<!--]--></select></div><div${_scopeId}><label class="block text-xs font-bold text-slate-700 mb-1"${_scopeId}>Judul Bank Soal</label><input${ssrRenderAttr("value", unref(bankForm).title)} type="text" placeholder="Contoh: Bank Soal Pemrograman Dasar Kelas X" class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden" required${_scopeId}></div><div${_scopeId}><label class="block text-xs font-bold text-slate-700 mb-1"${_scopeId}>Ambang Batas KKM (0 - 100)</label><input${ssrRenderAttr("value", unref(bankForm).passing_score)} type="number" min="0" max="100" step="0.1" class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden" required${_scopeId}></div><div${_scopeId}><label class="block text-xs font-bold text-slate-700 mb-1"${_scopeId}>Deskripsi / Catatan</label><textarea rows="2" class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden" placeholder="Keterangan cakupan materi atau kisi-kisi..."${_scopeId}>${ssrInterpolate(unref(bankForm).description)}</textarea></div><div class="flex justify-end gap-2 pt-3 border-t border-slate-100"${_scopeId}><button type="button" class="px-4 py-2 border rounded-xl text-xs font-semibold"${_scopeId}> Batal </button><button type="submit" class="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold"${_scopeId}>${ssrInterpolate(isEditingBank.value ? "Simpan Perubahan" : "Buat Bank Soal")}</button></div></form></div></div>`);
						} else _push(`<!---->`);
						if (isQuestionModalOpen.value) {
							_push(`<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"${_scopeId}><div class="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-150"${_scopeId}><div class="flex items-center justify-between border-b border-slate-100 pb-3"${_scopeId}><h3 class="font-bold text-slate-800 text-base"${_scopeId}> Tambah Butir Soal: ${ssrInterpolate(selectedBankForQuestion.value?.title)}</h3><button class="text-slate-400 hover:text-slate-600"${_scopeId}>✕</button></div><form class="space-y-4"${_scopeId}><label class="block text-xs font-bold text-slate-700"${_scopeId}> Jenis soal <select class="mt-1 block w-full rounded-xl border-slate-300 text-sm"${_scopeId}><option value="multiple_choice"${ssrIncludeBooleanAttr(Array.isArray(questionKind.value) ? ssrLooseContain(questionKind.value, "multiple_choice") : ssrLooseEqual(questionKind.value, "multiple_choice")) ? " selected" : ""}${_scopeId}>Pilihan ganda</option><option value="complex"${ssrIncludeBooleanAttr(Array.isArray(questionKind.value) ? ssrLooseContain(questionKind.value, "complex") : ssrLooseEqual(questionKind.value, "complex")) ? " selected" : ""}${_scopeId}>Pilihan ganda kompleks</option><option value="true_false"${ssrIncludeBooleanAttr(Array.isArray(questionKind.value) ? ssrLooseContain(questionKind.value, "true_false") : ssrLooseEqual(questionKind.value, "true_false")) ? " selected" : ""}${_scopeId}>Benar / Salah</option><option value="matching"${ssrIncludeBooleanAttr(Array.isArray(questionKind.value) ? ssrLooseContain(questionKind.value, "matching") : ssrLooseEqual(questionKind.value, "matching")) ? " selected" : ""}${_scopeId}>Menjodohkan</option><option value="short_answer"${ssrIncludeBooleanAttr(Array.isArray(questionKind.value) ? ssrLooseContain(questionKind.value, "short_answer") : ssrLooseEqual(questionKind.value, "short_answer")) ? " selected" : ""}${_scopeId}>Jawaban singkat</option></select></label><div${_scopeId}><label class="block text-xs font-bold text-slate-700 mb-1"${_scopeId}>Pertanyaan / Soal</label><textarea rows="3" class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden" placeholder="Tuliskan pertanyaan di sini..." required${_scopeId}>${ssrInterpolate(unref(questionForm).question_text)}</textarea></div><div class="grid grid-cols-2 gap-3"${_scopeId}><div${_scopeId}><label class="block text-xs font-bold text-slate-700 mb-1"${_scopeId}>Bobot Nilai Poin</label><input${ssrRenderAttr("value", unref(questionForm).score_weight)} type="number" min="1" class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden" required${_scopeId}></div>`);
							if (questionKind.value === "multiple_choice") _push(`<div${_scopeId}><label class="block text-xs font-bold text-slate-700 mb-1"${_scopeId}>Kunci Jawaban Benar</label><select class="w-full px-3 py-2 border border-emerald-300 bg-emerald-50 text-emerald-900 font-bold rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden" required${_scopeId}><option value="A"${ssrIncludeBooleanAttr(Array.isArray(unref(questionForm).correct_answer) ? ssrLooseContain(unref(questionForm).correct_answer, "A") : ssrLooseEqual(unref(questionForm).correct_answer, "A")) ? " selected" : ""}${_scopeId}>Opsi A</option><option value="B"${ssrIncludeBooleanAttr(Array.isArray(unref(questionForm).correct_answer) ? ssrLooseContain(unref(questionForm).correct_answer, "B") : ssrLooseEqual(unref(questionForm).correct_answer, "B")) ? " selected" : ""}${_scopeId}>Opsi B</option><option value="C"${ssrIncludeBooleanAttr(Array.isArray(unref(questionForm).correct_answer) ? ssrLooseContain(unref(questionForm).correct_answer, "C") : ssrLooseEqual(unref(questionForm).correct_answer, "C")) ? " selected" : ""}${_scopeId}>Opsi C</option><option value="D"${ssrIncludeBooleanAttr(Array.isArray(unref(questionForm).correct_answer) ? ssrLooseContain(unref(questionForm).correct_answer, "D") : ssrLooseEqual(unref(questionForm).correct_answer, "D")) ? " selected" : ""}${_scopeId}>Opsi D</option></select></div>`);
							else _push(`<!---->`);
							_push(`</div>`);
							if (["multiple_choice", "complex"].includes(questionKind.value)) {
								_push(`<div class="space-y-2 pt-2 border-t border-slate-100"${_scopeId}><p class="text-xs font-bold text-slate-700"${_scopeId}>${ssrInterpolate(questionKind.value === "complex" ? "Pilihan jawaban (centang minimal dua kunci)" : "Pilihan jawaban")}</p><!--[-->`);
								ssrRenderList(unref(questionForm).options, (opt) => {
									_push(`<div class="flex items-center gap-2"${_scopeId}>`);
									if (questionKind.value === "complex") _push(`<input${ssrIncludeBooleanAttr(Array.isArray(complexKeys.value) ? ssrLooseContain(complexKeys.value, opt.key) : complexKeys.value) ? " checked" : ""} type="checkbox"${ssrRenderAttr("value", opt.key)}${ssrRenderAttr("aria-label", `Opsi ${opt.key} benar`)}${_scopeId}>`);
									else _push(`<!---->`);
									_push(`<span class="w-6 h-6 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center text-xs font-black shrink-0"${_scopeId}>${ssrInterpolate(opt.key)}</span><input${ssrRenderAttr("value", opt.text)} type="text"${ssrRenderAttr("placeholder", `Teks pilihan ${opt.key}...`)}${ssrRenderAttr("aria-label", `Teks pilihan ${opt.key}`)} class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden" required${_scopeId}></div>`);
								});
								_push(`<!--]--></div>`);
							} else if (questionKind.value === "true_false") _push(`<label class="block text-xs font-bold text-slate-700"${_scopeId}> Kunci jawaban <select required class="mt-1 block w-full rounded-xl border-slate-300 text-sm"${_scopeId}><option value="" disabled${ssrIncludeBooleanAttr(Array.isArray(unref(questionForm).correct_answer) ? ssrLooseContain(unref(questionForm).correct_answer, "") : ssrLooseEqual(unref(questionForm).correct_answer, "")) ? " selected" : ""}${_scopeId}>Pilih kunci</option><option value="BENAR"${ssrIncludeBooleanAttr(Array.isArray(unref(questionForm).correct_answer) ? ssrLooseContain(unref(questionForm).correct_answer, "BENAR") : ssrLooseEqual(unref(questionForm).correct_answer, "BENAR")) ? " selected" : ""}${_scopeId}>Benar</option><option value="SALAH"${ssrIncludeBooleanAttr(Array.isArray(unref(questionForm).correct_answer) ? ssrLooseContain(unref(questionForm).correct_answer, "SALAH") : ssrLooseEqual(unref(questionForm).correct_answer, "SALAH")) ? " selected" : ""}${_scopeId}>Salah</option></select></label>`);
							else if (questionKind.value === "short_answer") _push(`<label class="block text-xs font-bold text-slate-700"${_scopeId}> Kunci jawaban singkat <input${ssrRenderAttr("value", unref(questionForm).correct_answer)} required type="text" placeholder="Contoh: Jakarta | DKI Jakarta" class="mt-1 block w-full rounded-xl border-slate-300 text-sm"${_scopeId}></label>`);
							else {
								_push(`<fieldset class="space-y-3"${_scopeId}><legend class="text-xs font-bold text-slate-700"${_scopeId}>Pernyataan, pilihan, dan kunci pasangan</legend><!--[-->`);
								ssrRenderList(matchingRows.value, (row, index) => {
									_push(`<div class="grid gap-2 rounded-xl border border-slate-200 p-3 sm:grid-cols-3"${_scopeId}><label class="text-xs"${_scopeId}>Pernyataan ${ssrInterpolate(index + 1)} <input${ssrRenderAttr("value", row.prompt)} required class="mt-1 block w-full rounded-lg border-slate-300 text-sm"${_scopeId}></label><label class="text-xs"${_scopeId}>Pilihan ${ssrInterpolate(matchingChoiceKey(index))} <input${ssrRenderAttr("value", row.choice)} required class="mt-1 block w-full rounded-lg border-slate-300 text-sm"${_scopeId}></label><label class="text-xs"${_scopeId}>Kunci untuk ${ssrInterpolate(index + 1)} <select required class="mt-1 block w-full rounded-lg border-slate-300 text-sm"${_scopeId}><option value="" disabled${ssrIncludeBooleanAttr(Array.isArray(row.answer) ? ssrLooseContain(row.answer, "") : ssrLooseEqual(row.answer, "")) ? " selected" : ""}${_scopeId}>Pilih pasangan</option><!--[-->`);
									ssrRenderList(matchingRows.value, (choice, choiceIndex) => {
										_push(`<option${ssrRenderAttr("value", matchingChoiceKey(choiceIndex))}${ssrIncludeBooleanAttr(Array.isArray(row.answer) ? ssrLooseContain(row.answer, matchingChoiceKey(choiceIndex)) : ssrLooseEqual(row.answer, matchingChoiceKey(choiceIndex))) ? " selected" : ""}${_scopeId}>${ssrInterpolate(matchingChoiceKey(choiceIndex))}${ssrInterpolate(choice.choice ? ` – ${choice.choice}` : "")}</option>`);
									});
									_push(`<!--]--></select></label></div>`);
								});
								_push(`<!--]-->`);
								if (matchingRows.value.length < 5) _push(`<button type="button" class="text-xs font-semibold text-indigo-700"${_scopeId}>+ Tambah baris</button>`);
								else _push(`<!---->`);
								_push(`</fieldset>`);
							}
							if (unref(questionForm).errors.correct_answer || unref(questionForm).errors.options) _push(`<p role="alert" class="text-xs text-rose-700"${_scopeId}>${ssrInterpolate(unref(questionForm).errors.correct_answer || unref(questionForm).errors.options)}</p>`);
							else _push(`<!---->`);
							_push(`<div class="flex justify-end gap-2 pt-3 border-t border-slate-100"${_scopeId}><button type="button" class="px-4 py-2 border rounded-xl text-xs font-semibold"${_scopeId}> Batal </button><button type="submit"${ssrIncludeBooleanAttr(unref(questionForm).processing) ? " disabled" : ""} class="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold disabled:opacity-50"${_scopeId}> Simpan Butir Soal </button></div></form></div></div>`);
						} else _push(`<!---->`);
						if (isSyncModalOpen.value) _push(`<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"${_scopeId}><div class="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150"${_scopeId}><div class="flex items-center justify-between border-b border-slate-100 pb-3"${_scopeId}><h3 class="font-bold text-slate-800 text-base"${_scopeId}> Sinkronkan Nilai ke Buku Nilai Siswa </h3><button class="text-slate-400 hover:text-slate-600"${_scopeId}>✕</button></div><div class="space-y-3"${_scopeId}><p class="text-xs text-slate-600"${_scopeId}> Sistem akan memasukkan nilai perolehan peserta ujian <strong${_scopeId}>${ssrInterpolate(syncExam.value?.title)}</strong> ke Buku Nilai Siswa secara otomatis. </p><div${_scopeId}><label class="block text-xs font-bold text-slate-700 mb-1"${_scopeId}>Target Komponen Nilai:</label><select class="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"${_scopeId}><option value="quiz_score"${ssrIncludeBooleanAttr(Array.isArray(syncGradeType.value) ? ssrLooseContain(syncGradeType.value, "quiz_score") : ssrLooseEqual(syncGradeType.value, "quiz_score")) ? " selected" : ""}${_scopeId}>Ulangan Harian / Kuis (UH - Bobot 20%)</option><option value="midterm_score"${ssrIncludeBooleanAttr(Array.isArray(syncGradeType.value) ? ssrLooseContain(syncGradeType.value, "midterm_score") : ssrLooseEqual(syncGradeType.value, "midterm_score")) ? " selected" : ""}${_scopeId}>Ujian Tengah Semester (UTS - Bobot 30%)</option><option value="final_score"${ssrIncludeBooleanAttr(Array.isArray(syncGradeType.value) ? ssrLooseContain(syncGradeType.value, "final_score") : ssrLooseEqual(syncGradeType.value, "final_score")) ? " selected" : ""}${_scopeId}>Ujian Akhir Semester (UAS - Bobot 30%)</option></select></div></div><div class="flex justify-end gap-2 pt-3 border-t border-slate-100"${_scopeId}><button type="button" class="px-4 py-2 border rounded-xl text-xs font-semibold"${_scopeId}> Batal </button><button type="button" class="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold"${_scopeId}> Proses Sinkronisasi </button></div></div></div>`);
						else _push(`<!---->`);
						if (isSimulatorModalOpen.value) {
							_push(`<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs"${_scopeId}><div class="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-150"${_scopeId}><div class="flex items-center justify-between border-b border-slate-100 pb-3"${_scopeId}><div${_scopeId}><span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 uppercase"${_scopeId}> SIMULASI TAMPILAN SISWA </span><h3 class="font-black text-slate-800 text-base mt-1"${_scopeId}>${ssrInterpolate(simulatorExam.value?.title)}</h3></div><div class="text-right"${_scopeId}><span class="text-[10px] text-slate-400 block uppercase font-bold"${_scopeId}>Sisa Waktu</span><span class="text-base font-mono font-black text-rose-600 bg-rose-50 px-2.5 py-0.5 rounded-lg border border-rose-200"${_scopeId}>${ssrInterpolate(simulatorExam.value?.duration_minutes)}:00 </span></div></div><div class="bg-indigo-50/50 p-3 rounded-2xl border border-indigo-100 flex items-center justify-between gap-3"${_scopeId}><span class="text-xs font-bold text-indigo-900"${_scopeId}>Siswa Penguji:</span><select class="px-3 py-1.5 border border-indigo-200 bg-white rounded-xl text-xs font-medium text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"${_scopeId}><!--[-->`);
							ssrRenderList(__props.students, (st) => {
								_push(`<option${ssrRenderAttr("value", st.id)}${ssrIncludeBooleanAttr(Array.isArray(simulatorStudentId.value) ? ssrLooseContain(simulatorStudentId.value, st.id) : ssrLooseEqual(simulatorStudentId.value, st.id)) ? " selected" : ""}${_scopeId}>${ssrInterpolate(st.full_name || st.user?.name)} (NISN: ${ssrInterpolate(st.nisn)} - ${ssrInterpolate(st.classroom?.name || "Rombel")}) </option>`);
							});
							_push(`<!--]--></select></div><div class="space-y-4 pt-2"${_scopeId}><!--[-->`);
							ssrRenderList(simulatorExam.value?.bank?.questions, (q, idx) => {
								_push(`<div class="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3 text-xs"${_scopeId}><div class="flex items-start gap-2"${_scopeId}><span class="w-6 h-6 rounded-full bg-slate-800 text-white font-bold flex items-center justify-center text-xs shrink-0"${_scopeId}>${ssrInterpolate(idx + 1)}</span><div class="font-bold text-slate-800 text-sm leading-relaxed"${_scopeId}>${unref(formatQuestionText)(q.question_text) ?? ""}</div></div>`);
								if (q.options) {
									_push(`<div class="space-y-2 pl-8"${_scopeId}><!--[-->`);
									ssrRenderList(q.options, (opt) => {
										_push(`<label class="${ssrRenderClass(["flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all", simulatorAnswers.value[q.id] === opt.key ? "bg-indigo-50 border-indigo-500 text-indigo-900 font-bold shadow-xs" : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"])}"${_scopeId}><input type="radio"${ssrRenderAttr("name", `q_${q.id}`)}${ssrRenderAttr("value", opt.key)}${ssrIncludeBooleanAttr(ssrLooseEqual(simulatorAnswers.value[q.id], opt.key)) ? " checked" : ""} class="accent-indigo-600"${_scopeId}><span class="font-black text-slate-600"${_scopeId}>${ssrInterpolate(opt.key)}.</span><span${_scopeId}>${ssrInterpolate(opt.text)}</span></label>`);
									});
									_push(`<!--]--></div>`);
								} else _push(`<!---->`);
								_push(`</div>`);
							});
							_push(`<!--]--></div><div class="flex items-center justify-between pt-4 border-t border-slate-100"${_scopeId}><button type="button" class="px-4 py-2 border rounded-xl text-xs font-semibold"${_scopeId}> Batal </button><button type="button" class="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black shadow-md flex items-center gap-1.5"${_scopeId}><span${_scopeId}>✓</span> Selesaikan &amp; Kirim Ujian </button></div></div></div>`);
						} else _push(`<!---->`);
						if (isImportModalOpen.value) {
							_push(`<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"${_scopeId}><div class="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150"${_scopeId}><div class="flex items-center justify-between border-b border-slate-100 pb-3"${_scopeId}><div${_scopeId}><h3 class="font-bold text-slate-800 text-base"${_scopeId}> Impor Soal: ${ssrInterpolate(selectedBankForImport.value?.title)}</h3><p class="text-[11px] text-slate-500"${_scopeId}>Mendukung berkas Microsoft Word (.docx) lengkap dengan gambar &amp; opsi ganda kompleks</p></div><button class="text-slate-400 hover:text-slate-600"${_scopeId}>✕</button></div><div class="bg-indigo-50/80 border border-indigo-100 p-3.5 rounded-2xl text-xs text-indigo-900 space-y-2.5"${_scopeId}><div class="flex flex-wrap items-center justify-between gap-2"${_scopeId}><span class="font-bold flex items-center gap-1.5"${_scopeId}> 📄 Unduh Template Siap Pakai: </span><a${ssrRenderAttr("href", _ctx.route("academic.cbt.template-docx"))} download class="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] shadow-sm transition"${_scopeId}><span${_scopeId}>📥</span> Template Word (.docx) </a></div><p class="text-[11px] text-slate-600 leading-relaxed"${_scopeId}><strong${_scopeId}>Aturan Pengetikan Word:</strong> Tulis nomor soal (1., 2.), opsi (A., B., C., D.), dan kunci (<em${_scopeId}>Kunci: B</em> atau untuk kompleks <em${_scopeId}>Kunci: A, C</em>). Rumus dari fitur <em${_scopeId}>Insert &gt; Equation</em> akan diproses otomatis. Gambar disisipkan langsung di Word via <em${_scopeId}>Insert &gt; Picture</em>. </p></div><form class="space-y-4"${_scopeId}><div${_scopeId}><label class="block text-xs font-bold text-slate-700 mb-1"${_scopeId}>Pilih Berkas Word (.docx) atau CSV</label><input type="file" accept=".docx,.doc,.csv,text/csv,text/plain" required class="block w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"${_scopeId}>`);
							if (unref(importForm).errors.file) _push(`<div class="text-rose-500 text-xs mt-1"${_scopeId}>${ssrInterpolate(unref(importForm).errors.file)}</div>`);
							else _push(`<!---->`);
							if (selectedBankForImport.value) _push(`<div class="mt-2 flex flex-wrap items-center gap-3"${_scopeId}><a${ssrRenderAttr("href", _ctx.route("academic.cbt.template-xlsx"))} download class="inline-block text-xs font-semibold text-emerald-700 hover:underline"${_scopeId}> Unduh Template Excel (.xlsx) </a><a${ssrRenderAttr("href", _ctx.route("academic.cbt.banks.export-xlsx", selectedBankForImport.value.hashid || selectedBankForImport.value.id))} download class="inline-block text-xs font-semibold text-sky-700 hover:underline"${_scopeId}> Ekspor Soal (.xlsx) </a><a${ssrRenderAttr("href", _ctx.route("academic.cbt.banks.export-template", selectedBankForImport.value.hashid || selectedBankForImport.value.id))} download class="inline-block text-xs font-medium text-indigo-700 hover:underline"${_scopeId}> Unduh template CSV (opsional) </a></div>`);
							else _push(`<!---->`);
							_push(`</div><div class="flex items-center justify-between pt-3 border-t border-slate-100"${_scopeId}><button type="button" class="px-4 py-2 border rounded-xl text-xs font-semibold"${_scopeId}> Batal </button><button type="submit"${ssrIncludeBooleanAttr(unref(importForm).processing || !unref(importForm).file) ? " disabled" : ""} class="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-md flex items-center gap-1.5"${_scopeId}><span${_scopeId}>📤</span> ${ssrInterpolate(unref(importForm).processing ? "Mengunggah & Memproses..." : "Unggah & Impor Soal")}</button></div></form></div></div>`);
						} else _push(`<!---->`);
					} else return [
						createVNode("div", { class: "p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl w-full min-w-0 mx-auto" }, [
							_ctx.$page.props.flash?.success ? (openBlock(), createBlock("div", {
								key: 0,
								class: "p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-sm flex items-center gap-2"
							}, [createVNode("span", null, "✓"), createTextVNode(" " + toDisplayString(_ctx.$page.props.flash.success), 1)])) : createCommentVNode("", true),
							_ctx.$page.props.errors?.error ? (openBlock(), createBlock("div", {
								key: 1,
								class: "p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-sm flex items-center gap-2"
							}, [createVNode("span", null, "⚠️"), createTextVNode(" " + toDisplayString(_ctx.$page.props.errors.error), 1)])) : createCommentVNode("", true),
							createVNode("div", { class: "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3" }, [
								createVNode("div", { class: "bg-white p-4 rounded-2xl border border-slate-200 shadow-xs" }, [
									createVNode("div", { class: "text-slate-400 text-xs font-bold uppercase tracking-wider" }, "Total Ujian"),
									createVNode("div", { class: "text-2xl font-black text-slate-800 mt-1" }, toDisplayString(__props.stats.total_exams), 1),
									createVNode("div", { class: "text-[10px] text-slate-500 mt-0.5" }, "Sesi Ujian")
								]),
								createVNode("div", { class: "bg-white p-4 rounded-2xl border border-slate-200 shadow-xs" }, [
									createVNode("div", { class: "text-emerald-600 text-xs font-bold uppercase tracking-wider" }, "Ujian Aktif"),
									createVNode("div", { class: "text-2xl font-black text-emerald-600 mt-1" }, toDisplayString(__props.stats.active_exams), 1),
									createVNode("div", { class: "text-[10px] text-emerald-600 mt-0.5" }, "Siap Dikerjakan")
								]),
								createVNode("div", { class: "bg-white p-4 rounded-2xl border border-slate-200 shadow-xs" }, [
									createVNode("div", { class: "text-indigo-600 text-xs font-bold uppercase tracking-wider" }, "Bank Soal"),
									createVNode("div", { class: "text-2xl font-black text-indigo-700 mt-1" }, toDisplayString(__props.stats.total_banks), 1),
									createVNode("div", { class: "text-[10px] text-slate-500 mt-0.5" }, "Katalog Mapel")
								]),
								createVNode("div", { class: "bg-white p-4 rounded-2xl border border-slate-200 shadow-xs" }, [
									createVNode("div", { class: "text-purple-600 text-xs font-bold uppercase tracking-wider" }, "Butir Soal"),
									createVNode("div", { class: "text-2xl font-black text-purple-700 mt-1" }, toDisplayString(__props.stats.total_questions), 1),
									createVNode("div", { class: "text-[10px] text-slate-500 mt-0.5" }, "Pertanyaan CBT")
								]),
								createVNode("div", { class: "bg-white p-4 rounded-2xl border border-slate-200 shadow-xs" }, [
									createVNode("div", { class: "text-blue-600 text-xs font-bold uppercase tracking-wider" }, "Jawaban Masuk"),
									createVNode("div", { class: "text-2xl font-black text-blue-700 mt-1" }, toDisplayString(__props.stats.total_submissions), 1),
									createVNode("div", { class: "text-[10px] text-slate-500 mt-0.5" }, "Lembar Tersimpan")
								]),
								createVNode("div", { class: "bg-white p-4 rounded-2xl border border-slate-200 shadow-xs" }, [
									createVNode("div", { class: "text-amber-600 text-xs font-bold uppercase tracking-wider" }, "Kelulusan KKM"),
									createVNode("div", { class: "text-2xl font-black text-amber-600 mt-1" }, toDisplayString(__props.stats.pass_rate) + "%", 1),
									createVNode("div", { class: "text-[10px] text-amber-600 mt-0.5" }, "Tuntas Belajar")
								])
							]),
							createVNode("div", { class: "flex overflow-x-auto border-b border-slate-200" }, [
								createVNode("button", {
									onClick: ($event) => activeTab.value = "exams",
									class: ["shrink-0 whitespace-nowrap px-4 sm:px-5 py-3 text-xs font-bold flex items-center gap-2 border-b-2 transition-all", activeTab.value === "exams" ? "border-indigo-600 text-indigo-600 bg-indigo-50/40 rounded-t-xl" : "border-transparent text-slate-500 hover:text-slate-800"]
								}, [createVNode("span", null, "📅"), createTextVNode(" Sesi Ujian & Token (" + toDisplayString(__props.exams.length) + ") ", 1)], 10, ["onClick"]),
								createVNode("button", {
									onClick: ($event) => activeTab.value = "banks",
									class: ["shrink-0 whitespace-nowrap px-4 sm:px-5 py-3 text-xs font-bold flex items-center gap-2 border-b-2 transition-all", activeTab.value === "banks" ? "border-indigo-600 text-indigo-600 bg-indigo-50/40 rounded-t-xl" : "border-transparent text-slate-500 hover:text-slate-800"]
								}, [createVNode("span", null, "📚"), createTextVNode(" Bank Soal & Butir Soal (" + toDisplayString(__props.banks.length) + ") ", 1)], 10, ["onClick"]),
								createVNode("button", {
									onClick: ($event) => activeTab.value = "submissions",
									class: ["shrink-0 whitespace-nowrap px-4 sm:px-5 py-3 text-xs font-bold flex items-center gap-2 border-b-2 transition-all", activeTab.value === "submissions" ? "border-indigo-600 text-indigo-600 bg-indigo-50/40 rounded-t-xl" : "border-transparent text-slate-500 hover:text-slate-800"]
								}, [createVNode("span", null, "📊"), createTextVNode(" Hasil & Nilai Siswa (" + toDisplayString(__props.submissions.length) + ") ", 1)], 10, ["onClick"])
							]),
							activeTab.value === "exams" ? (openBlock(), createBlock("div", {
								key: 2,
								class: "space-y-4"
							}, [__props.exams.length === 0 ? (openBlock(), createBlock("div", {
								key: 0,
								class: "text-center py-12 bg-white rounded-2xl border border-slate-200"
							}, [
								createVNode("span", { class: "text-4xl block" }, "📝"),
								createVNode("h3", { class: "text-base font-bold text-slate-700 mt-2" }, "Belum Ada Sesi Ujian"),
								createVNode("p", { class: "text-xs text-slate-400 mt-1" }, "Buat sesi ujian baru dari bank soal yang tersedia untuk memulai CBT."),
								createVNode("button", {
									onClick: openCreateExamModal,
									class: "mt-4 px-4 py-2 bg-indigo-600 text-white text-xs font-bold rounded-xl"
								}, " + Buat Sesi Ujian ")
							])) : (openBlock(), createBlock("div", {
								key: 1,
								class: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
							}, [(openBlock(true), createBlock(Fragment, null, renderList(__props.exams, (exam) => {
								return openBlock(), createBlock("div", {
									key: exam.id,
									class: "bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md transition-shadow p-5 flex flex-col justify-between space-y-4"
								}, [
									createVNode("div", null, [
										createVNode("div", { class: "flex items-center justify-between gap-2" }, [createVNode("span", { class: "px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-50 text-indigo-700 border border-indigo-100" }, toDisplayString(exam.bank?.subject?.name || "Mata Pelajaran"), 1), createVNode("span", { class: ["px-2 py-0.5 rounded-full text-[10px] font-bold uppercase", exam.status === "published" ? "bg-emerald-100 text-emerald-800" : exam.status === "ongoing" ? "bg-blue-100 text-blue-800 animate-pulse" : exam.status === "completed" ? "bg-slate-100 text-slate-600" : "bg-amber-100 text-amber-800"] }, toDisplayString(exam.status), 3)]),
										createVNode("h4", { class: "font-bold text-slate-800 text-base mt-2 leading-snug" }, toDisplayString(exam.title), 1),
										createVNode("p", { class: "text-xs text-slate-500 mt-0.5" }, [createTextVNode(" Sasaran: "), createVNode("strong", null, toDisplayString(exam.classroom?.name || "Semua Kelas"), 1)])
									]),
									createVNode("div", { class: "bg-slate-900 text-white p-3 rounded-xl flex items-center justify-between" }, [createVNode("div", null, [createVNode("span", { class: "text-[10px] text-slate-400 font-bold uppercase tracking-wider block" }, "TOKEN UJIAN CBT"), createVNode("span", { class: "text-xl font-mono font-black text-amber-400 tracking-widest" }, toDisplayString(exam.token), 1)]), createVNode("div", { class: "flex items-center gap-1.5" }, [createVNode("button", {
										onClick: ($event) => copyToClipboard(exam.token),
										title: "Salin Token",
										class: "p-1.5 bg-white/10 hover:bg-white/20 rounded-lg text-xs transition-colors"
									}, " 📋 ", 8, ["onClick"]), createVNode("button", {
										onClick: ($event) => regenerateToken(exam),
										title: "Generate Token Baru",
										class: "p-1.5 bg-white/10 hover:bg-white/20 rounded-lg text-xs transition-colors"
									}, " 🔄 ", 8, ["onClick"])])]),
									createVNode("div", { class: "flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100" }, [
										createVNode("span", null, "⏱️ " + toDisplayString(exam.duration_minutes) + " Menit", 1),
										createVNode("span", null, "📝 " + toDisplayString(exam.bank?.total_questions || 0) + " Soal", 1),
										createVNode("span", null, "👥 " + toDisplayString(exam.submissions_count) + " Peserta", 1)
									]),
									createVNode("div", { class: "flex flex-wrap items-center justify-between pt-2 border-t border-slate-100 gap-1.5" }, [
										createVNode(unref(Link), {
											href: _ctx.route("academic.cbt.exams.monitor", exam.hashid || exam.id),
											class: "px-2.5 py-1.5 bg-sky-50 text-sky-700 hover:bg-sky-100 border border-sky-200 rounded-lg text-xs font-bold transition-colors flex items-center gap-1",
											title: "Pantau Progres & Status Siswa Secara Live"
										}, {
											default: withCtx(() => [createVNode("span", { class: "w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" }), createTextVNode(" Monitor Live ")]),
											_: 1
										}, 8, ["href"]),
										createVNode("button", {
											onClick: ($event) => openSimulatorModal(exam),
											class: "px-2.5 py-1.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg text-xs font-bold transition-colors flex items-center gap-1",
											title: "Uji Simulasi Ujian Siswa"
										}, [createVNode("span", null, "🎮"), createTextVNode(" Tes CBT ")], 8, ["onClick"]),
										createVNode("button", {
											onClick: ($event) => openSyncModal(exam),
											class: "px-2.5 py-1.5 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-lg text-xs font-bold transition-colors flex items-center gap-1",
											title: "Sinkronkan Nilai ke Buku Nilai Siswa"
										}, [createVNode("span", null, "📤"), createTextVNode(" Sync Rapor ")], 8, ["onClick"]),
										createVNode("div", { class: "flex items-center gap-1" }, [createVNode("button", {
											onClick: ($event) => openEditExamModal(exam),
											class: "p-1.5 text-slate-500 hover:text-slate-800 rounded-lg hover:bg-slate-100 text-xs",
											title: "Edit Sesi"
										}, " ✏️ ", 8, ["onClick"]), createVNode("button", {
											onClick: ($event) => deleteExam(exam),
											class: "p-1.5 text-rose-500 hover:text-rose-700 rounded-lg hover:bg-rose-50 text-xs",
											title: "Hapus Sesi"
										}, " 🗑️ ", 8, ["onClick"])])
									])
								]);
							}), 128))]))])) : createCommentVNode("", true),
							activeTab.value === "banks" ? (openBlock(), createBlock("div", {
								key: 3,
								class: "space-y-6"
							}, [createVNode("div", { class: "flex items-center justify-between bg-white p-4 rounded-2xl border border-slate-200" }, [createVNode("div", { class: "flex flex-wrap items-center gap-2" }, [createVNode("span", { class: "text-xs font-bold text-slate-600" }, "Filter Mata Pelajaran:"), withDirectives(createVNode("select", {
								"onUpdate:modelValue": ($event) => selectedBankFilter.value = $event,
								class: "px-3 py-1.5 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
							}, [createVNode("option", { value: "all" }, "Semua Mata Pelajaran"), (openBlock(true), createBlock(Fragment, null, renderList(__props.subjects, (sub) => {
								return openBlock(), createBlock("option", {
									key: sub.id,
									value: sub.id
								}, toDisplayString(sub.name), 9, ["value"]);
							}), 128))], 8, ["onUpdate:modelValue"]), [[vModelSelect, selectedBankFilter.value]])]), createVNode("button", {
								onClick: openCreateBankModal,
								class: "px-3.5 py-1.5 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 transition-colors shadow-xs"
							}, " + Tambah Bank Soal ")]), createVNode("div", { class: "space-y-4" }, [(openBlock(true), createBlock(Fragment, null, renderList(filteredBanks.value, (bank) => {
								return openBlock(), createBlock("div", {
									key: bank.id,
									class: "bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4"
								}, [createVNode("div", { class: "flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 pb-3" }, [createVNode("div", null, [
									createVNode("div", { class: "flex flex-wrap items-center gap-2" }, [createVNode("span", { class: "px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-800" }, toDisplayString(bank.subject?.name), 1), createVNode("span", { class: "text-xs text-slate-400" }, [createTextVNode("KKM: "), createVNode("strong", null, toDisplayString(bank.passing_score), 1)])]),
									createVNode("h3", { class: "font-bold text-slate-800 text-base mt-1" }, toDisplayString(bank.title), 1),
									createVNode("p", { class: "text-xs text-slate-400" }, toDisplayString(bank.description || "Tidak ada catatan deskripsi"), 1)
								]), createVNode("div", { class: "flex flex-wrap items-center gap-2" }, [
									!_ctx.isTeacher ? (openBlock(), createBlock(unref(Link), {
										key: 0,
										href: _ctx.route("academic.cbt.diagnostics.index"),
										class: "px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-xl text-xs font-semibold flex items-center gap-1 transition-colors"
									}, {
										default: withCtx(() => [createTextVNode(" Diagnostik & Node LAN ")]),
										_: 1
									}, 8, ["href"])) : createCommentVNode("", true),
									createVNode("a", {
										href: _ctx.route("academic.cbt.template-xlsx"),
										download: "",
										class: "px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-xl text-xs font-semibold flex items-center gap-1 transition-colors"
									}, " Template Excel .XLSX ", 8, ["href"]),
									createVNode("a", {
										href: _ctx.route("academic.cbt.template-docx"),
										download: "",
										class: "px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1 transition-colors",
										title: "Unduh template soal Word (.docx)"
									}, [createVNode("span", null, "📥"), createTextVNode(" Template Word ")], 8, ["href"]),
									createVNode("button", {
										onClick: ($event) => openImportModal(bank),
										class: "px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-xs font-semibold flex items-center gap-1 transition-colors",
										title: "Impor soal dari Word (.docx) atau CSV"
									}, [createVNode("span", null, "📤"), createTextVNode(" Impor Soal ")], 8, ["onClick"]),
									createVNode("button", {
										onClick: ($event) => openCreateQuestionModal(bank),
										class: "px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1"
									}, [createVNode("span", null, "+"), createTextVNode(" Tambah Soal ")], 8, ["onClick"]),
									createVNode("button", {
										onClick: ($event) => openEditBankModal(bank),
										class: "px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold"
									}, " Edit ", 8, ["onClick"]),
									createVNode("button", {
										onClick: ($event) => deleteBank(bank),
										class: "px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl text-xs font-semibold"
									}, " Hapus ", 8, ["onClick"])
								])]), bank.questions && bank.questions.length > 0 ? (openBlock(), createBlock("div", {
									key: 0,
									class: "space-y-3"
								}, [(openBlock(true), createBlock(Fragment, null, renderList(bank.questions, (q, qIdx) => {
									return openBlock(), createBlock("div", {
										key: q.id,
										class: "p-4 bg-slate-50/70 border border-slate-200/80 rounded-xl space-y-2 text-xs"
									}, [createVNode("div", { class: "flex items-start justify-between gap-2" }, [createVNode("div", { class: "flex items-start gap-2" }, [createVNode("span", { class: "w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-[11px] shrink-0" }, toDisplayString(qIdx + 1), 1), createVNode("div", null, [createVNode("div", {
										class: "font-medium text-slate-800 leading-relaxed",
										innerHTML: unref(formatQuestionText)(q.question_text)
									}, null, 8, ["innerHTML"]), createVNode("span", { class: "text-[10px] text-slate-400" }, "Tipe: " + toDisplayString(q.question_type) + " | Bobot: " + toDisplayString(q.score_weight) + " poin", 1)])]), createVNode("button", {
										onClick: ($event) => deleteQuestion(q),
										class: "text-rose-500 hover:text-rose-700 text-xs px-2 py-1 rounded-md hover:bg-rose-50",
										title: "Hapus Butir Soal"
									}, " Hapus ", 8, ["onClick"])]), q.options && q.options.length > 0 ? (openBlock(), createBlock("div", {
										key: 0,
										class: "grid grid-cols-1 sm:grid-cols-2 gap-2 pl-8 pt-1"
									}, [(openBlock(true), createBlock(Fragment, null, renderList(q.options, (opt) => {
										return openBlock(), createBlock("div", {
											key: opt.key,
											class: ["p-2 rounded-lg border text-xs flex items-center gap-2", (q.correct_answer || "").split(",").map((s) => s.trim().toUpperCase()).includes(opt.key) ? "bg-emerald-50 border-emerald-300 text-emerald-900 font-bold" : "bg-white border-slate-200 text-slate-600"]
										}, [
											createVNode("span", { class: ["w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black", (q.correct_answer || "").split(",").map((s) => s.trim().toUpperCase()).includes(opt.key) ? "bg-emerald-600 text-white" : "bg-slate-200 text-slate-700"] }, toDisplayString(opt.key), 3),
											createVNode("span", { innerHTML: unref(formatMathText)(opt.text) }, null, 8, ["innerHTML"]),
											(q.correct_answer || "").split(",").map((s) => s.trim().toUpperCase()).includes(opt.key) ? (openBlock(), createBlock("span", {
												key: 0,
												class: "ml-auto text-[10px] text-emerald-700 font-bold"
											}, "✓ Kunci")) : createCommentVNode("", true)
										], 2);
									}), 128))])) : createCommentVNode("", true)]);
								}), 128))])) : (openBlock(), createBlock("div", {
									key: 1,
									class: "text-center py-4 text-xs text-slate-400 bg-slate-50 rounded-xl"
								}, [
									createTextVNode(" Belum ada butir soal pada bank soal ini. Klik "),
									createVNode("strong", null, "+ Tambah Soal"),
									createTextVNode(" untuk menambahkan. ")
								]))]);
							}), 128))])])) : createCommentVNode("", true),
							activeTab.value === "submissions" ? (openBlock(), createBlock("div", {
								key: 4,
								class: "space-y-4"
							}, [createVNode("div", { class: "flex items-center justify-between bg-white p-4 rounded-2xl border border-slate-200" }, [createVNode("div", { class: "flex flex-wrap items-center gap-2" }, [createVNode("span", { class: "text-xs font-bold text-slate-600" }, "Filter Sesi Ujian:"), withDirectives(createVNode("select", {
								"onUpdate:modelValue": ($event) => selectedExamFilter.value = $event,
								class: "px-3 py-1.5 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
							}, [createVNode("option", { value: "all" }, "Semua Sesi Ujian"), (openBlock(true), createBlock(Fragment, null, renderList(__props.exams, (ex) => {
								return openBlock(), createBlock("option", {
									key: ex.id,
									value: ex.id
								}, toDisplayString(ex.title), 9, ["value"]);
							}), 128))], 8, ["onUpdate:modelValue"]), [[vModelSelect, selectedExamFilter.value]])]), createVNode("span", { class: "text-xs text-slate-500" }, toDisplayString(filteredSubmissions.value.length) + " hasil ujian tercatat", 1)]), createVNode("div", { class: "bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs" }, [createVNode("div", { class: "overflow-x-auto" }, [createVNode("table", { class: "w-full text-left text-xs text-slate-600" }, [createVNode("thead", { class: "bg-slate-50 text-slate-700 font-bold uppercase text-[10px] tracking-wider border-b border-slate-100" }, [createVNode("tr", null, [
								createVNode("th", { class: "px-6 py-3" }, "Nama Siswa & Kelas"),
								createVNode("th", { class: "px-6 py-3" }, "Sesi Ujian & Mapel"),
								createVNode("th", { class: "px-6 py-3" }, "Waktu Submit"),
								createVNode("th", { class: "px-6 py-3 text-center" }, "Skor Nilai"),
								createVNode("th", { class: "px-6 py-3 text-center" }, "Status KKM"),
								createVNode("th", { class: "px-6 py-3 text-center" }, "Pelanggaran"),
								createVNode("th", { class: "px-6 py-3 text-right" }, "Aksi")
							])]), createVNode("tbody", { class: "divide-y divide-slate-100" }, [(openBlock(true), createBlock(Fragment, null, renderList(filteredSubmissions.value, (sub) => {
								return openBlock(), createBlock("tr", {
									key: sub.id,
									class: "hover:bg-slate-50/70 transition-colors"
								}, [
									createVNode("td", { class: "px-6 py-3.5" }, [createVNode("div", { class: "font-bold text-slate-800 text-sm" }, toDisplayString(sub.student_profile?.full_name || sub.student_profile?.user?.name || "Siswa"), 1), createVNode("div", { class: "text-[11px] text-slate-400" }, "NISN: " + toDisplayString(sub.student_profile?.nisn) + " | Kelas: " + toDisplayString(sub.student_profile?.classroom?.name || "-"), 1)]),
									createVNode("td", { class: "px-6 py-3.5" }, [createVNode("div", { class: "font-semibold text-slate-800" }, toDisplayString(sub.exam?.title), 1), createVNode("div", { class: "text-[11px] text-indigo-600 font-medium" }, toDisplayString(sub.exam?.bank?.subject?.name), 1)]),
									createVNode("td", { class: "px-6 py-3.5 text-slate-500 font-mono text-[11px]" }, toDisplayString(sub.submitted_at ? new Date(sub.submitted_at).toLocaleString("id-ID") : "-"), 1),
									createVNode("td", { class: "px-6 py-3.5 text-center" }, [createVNode("span", { class: "font-mono text-base font-black text-slate-900" }, toDisplayString(sub.total_score), 1), createVNode("span", { class: "text-[10px] text-slate-400 block" }, "/ 100")]),
									createVNode("td", { class: "px-6 py-3.5 text-center" }, [createVNode("span", { class: ["px-3 py-1 rounded-full text-xs font-bold inline-block", sub.is_passed ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"] }, toDisplayString(sub.is_passed ? "✓ TUNTAS" : "✗ REMEDIAL"), 3)]),
									createVNode("td", { class: "px-6 py-3.5 text-center" }, [(sub.violations_count || 0) > 0 ? (openBlock(), createBlock("span", {
										key: 0,
										class: "px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-200 inline-flex items-center gap-1"
									}, " ⚠️ " + toDisplayString(sub.violations_count) + "x ", 1)) : (openBlock(), createBlock("span", {
										key: 1,
										class: "text-emerald-600 text-xs font-medium"
									}, " ✓ Aman "))]),
									createVNode("td", { class: "px-6 py-3.5 text-right" }, [createVNode(unref(Link), {
										href: _ctx.route("academic.cbt.submissions.show", sub.hashid || sub.id),
										class: "px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors shadow-2xs"
									}, {
										default: withCtx(() => [createVNode("span", null, "📝"), createTextVNode(" Koreksi / Review ")]),
										_: 1
									}, 8, ["href"])])
								]);
							}), 128)), filteredSubmissions.value.length === 0 ? (openBlock(), createBlock("tr", { key: 0 }, [createVNode("td", {
								colspan: "7",
								class: "text-center py-8 text-slate-400 text-xs"
							}, " Belum ada nilai siswa yang tercatat. ")])) : createCommentVNode("", true)])])])])])) : createCommentVNode("", true)
						]),
						isExamModalOpen.value ? (openBlock(), createBlock("div", {
							key: 0,
							class: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
						}, [createVNode("div", { class: "bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150" }, [createVNode("div", { class: "flex items-center justify-between border-b border-slate-100 pb-3" }, [createVNode("h3", { class: "font-bold text-slate-800 text-base" }, toDisplayString(isEditingExam.value ? "Edit Sesi Ujian CBT" : "Terbitkan Sesi Ujian CBT Baru"), 1), createVNode("button", {
							onClick: ($event) => isExamModalOpen.value = false,
							class: "text-slate-400 hover:text-slate-600"
						}, "✕", 8, ["onClick"])]), createVNode("form", {
							onSubmit: withModifiers(submitExam, ["prevent"]),
							class: "space-y-4"
						}, [
							createVNode("div", null, [createVNode("label", { class: "block text-xs font-bold text-slate-700 mb-1" }, "Pilih Bank Soal"), withDirectives(createVNode("select", {
								"onUpdate:modelValue": ($event) => unref(examForm).cbt_bank_id = $event,
								class: "w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden",
								required: ""
							}, [(openBlock(true), createBlock(Fragment, null, renderList(__props.banks, (b) => {
								return openBlock(), createBlock("option", {
									key: b.id,
									value: b.id
								}, toDisplayString(b.title) + " (" + toDisplayString(b.subject?.name) + " - " + toDisplayString(b.total_questions) + " Soal) ", 9, ["value"]);
							}), 128))], 8, ["onUpdate:modelValue"]), [[vModelSelect, unref(examForm).cbt_bank_id]])]),
							createVNode("div", null, [createVNode("label", { class: "block text-xs font-bold text-slate-700 mb-1" }, "Judul Sesi Ujian"), withDirectives(createVNode("input", {
								"onUpdate:modelValue": ($event) => unref(examForm).title = $event,
								type: "text",
								placeholder: "Contoh: UTS Pemrograman Web Semester Ganjil",
								class: "w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden",
								required: ""
							}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(examForm).title]])]),
							createVNode("div", { class: "grid grid-cols-2 gap-3" }, [createVNode("div", null, [createVNode("label", { class: "block text-xs font-bold text-slate-700 mb-1" }, "Target Kelas (Opsional)"), withDirectives(createVNode("select", {
								"onUpdate:modelValue": ($event) => unref(examForm).classroom_id = $event,
								class: "w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
							}, [createVNode("option", { value: "" }, "Semua Kelas"), (openBlock(true), createBlock(Fragment, null, renderList(__props.classrooms, (c) => {
								return openBlock(), createBlock("option", {
									key: c.id,
									value: c.id
								}, toDisplayString(c.name), 9, ["value"]);
							}), 128))], 8, ["onUpdate:modelValue"]), [[vModelSelect, unref(examForm).classroom_id]])]), createVNode("div", null, [createVNode("label", { class: "block text-xs font-bold text-slate-700 mb-1" }, "Durasi (Menit)"), withDirectives(createVNode("input", {
								"onUpdate:modelValue": ($event) => unref(examForm).duration_minutes = $event,
								type: "number",
								min: "5",
								max: "360",
								class: "w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden",
								required: ""
							}, null, 8, ["onUpdate:modelValue"]), [[
								vModelText,
								unref(examForm).duration_minutes,
								void 0,
								{ number: true }
							]])])]),
							createVNode("div", { class: "grid grid-cols-2 gap-3" }, [createVNode("div", null, [createVNode("label", { class: "block text-xs font-bold text-slate-700 mb-1" }, "Status Sesi"), withDirectives(createVNode("select", {
								"onUpdate:modelValue": ($event) => unref(examForm).status = $event,
								class: "w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
							}, [
								createVNode("option", { value: "published" }, "Published (Siap Dikerjakan)"),
								createVNode("option", { value: "ongoing" }, "Ongoing (Sedang Berlangsung)"),
								createVNode("option", { value: "draft" }, "Draft"),
								createVNode("option", { value: "completed" }, "Completed (Selesai)")
							], 8, ["onUpdate:modelValue"]), [[vModelSelect, unref(examForm).status]])]), createVNode("div", { class: "flex items-center pt-5" }, [createVNode("label", { class: "flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700" }, [withDirectives(createVNode("input", {
								"onUpdate:modelValue": ($event) => unref(examForm).randomize_questions = $event,
								type: "checkbox",
								class: "accent-indigo-600 rounded-sm"
							}, null, 8, ["onUpdate:modelValue"]), [[vModelCheckbox, unref(examForm).randomize_questions]]), createTextVNode(" Acak Urutan Soal ")])])]),
							createVNode("div", { class: "flex justify-end gap-2 pt-3 border-t border-slate-100" }, [createVNode("button", {
								type: "button",
								onClick: ($event) => isExamModalOpen.value = false,
								class: "px-4 py-2 border rounded-xl text-xs font-semibold"
							}, " Batal ", 8, ["onClick"]), createVNode("button", {
								type: "submit",
								class: "px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold"
							}, toDisplayString(isEditingExam.value ? "Simpan Perubahan" : "Terbitkan Ujian"), 1)])
						], 32)])])) : createCommentVNode("", true),
						isBankModalOpen.value ? (openBlock(), createBlock("div", {
							key: 1,
							class: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
						}, [createVNode("div", { class: "bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150" }, [createVNode("div", { class: "flex items-center justify-between border-b border-slate-100 pb-3" }, [createVNode("h3", { class: "font-bold text-slate-800 text-base" }, toDisplayString(isEditingBank.value ? "Edit Bank Soal" : "Buat Bank Soal Baru"), 1), createVNode("button", {
							onClick: ($event) => isBankModalOpen.value = false,
							class: "text-slate-400 hover:text-slate-600"
						}, "✕", 8, ["onClick"])]), createVNode("form", {
							onSubmit: withModifiers(submitBank, ["prevent"]),
							class: "space-y-4"
						}, [
							createVNode("div", null, [createVNode("label", { class: "block text-xs font-bold text-slate-700 mb-1" }, "Mata Pelajaran"), withDirectives(createVNode("select", {
								"onUpdate:modelValue": ($event) => unref(bankForm).subject_id = $event,
								class: "w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden",
								required: ""
							}, [__props.subjects.length === 0 ? (openBlock(), createBlock("option", {
								key: 0,
								value: "",
								disabled: ""
							}, "-- Anda belum memiliki jadwal mengajar mata pelajaran aktif --")) : createCommentVNode("", true), (openBlock(true), createBlock(Fragment, null, renderList(__props.subjects, (s) => {
								return openBlock(), createBlock("option", {
									key: s.id,
									value: s.id
								}, toDisplayString(s.name) + " (" + toDisplayString(s.code) + ")", 9, ["value"]);
							}), 128))], 8, ["onUpdate:modelValue"]), [[vModelSelect, unref(bankForm).subject_id]])]),
							createVNode("div", null, [createVNode("label", { class: "block text-xs font-bold text-slate-700 mb-1" }, "Judul Bank Soal"), withDirectives(createVNode("input", {
								"onUpdate:modelValue": ($event) => unref(bankForm).title = $event,
								type: "text",
								placeholder: "Contoh: Bank Soal Pemrograman Dasar Kelas X",
								class: "w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden",
								required: ""
							}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(bankForm).title]])]),
							createVNode("div", null, [createVNode("label", { class: "block text-xs font-bold text-slate-700 mb-1" }, "Ambang Batas KKM (0 - 100)"), withDirectives(createVNode("input", {
								"onUpdate:modelValue": ($event) => unref(bankForm).passing_score = $event,
								type: "number",
								min: "0",
								max: "100",
								step: "0.1",
								class: "w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden",
								required: ""
							}, null, 8, ["onUpdate:modelValue"]), [[
								vModelText,
								unref(bankForm).passing_score,
								void 0,
								{ number: true }
							]])]),
							createVNode("div", null, [createVNode("label", { class: "block text-xs font-bold text-slate-700 mb-1" }, "Deskripsi / Catatan"), withDirectives(createVNode("textarea", {
								"onUpdate:modelValue": ($event) => unref(bankForm).description = $event,
								rows: "2",
								class: "w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden",
								placeholder: "Keterangan cakupan materi atau kisi-kisi..."
							}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(bankForm).description]])]),
							createVNode("div", { class: "flex justify-end gap-2 pt-3 border-t border-slate-100" }, [createVNode("button", {
								type: "button",
								onClick: ($event) => isBankModalOpen.value = false,
								class: "px-4 py-2 border rounded-xl text-xs font-semibold"
							}, " Batal ", 8, ["onClick"]), createVNode("button", {
								type: "submit",
								class: "px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold"
							}, toDisplayString(isEditingBank.value ? "Simpan Perubahan" : "Buat Bank Soal"), 1)])
						], 32)])])) : createCommentVNode("", true),
						isQuestionModalOpen.value ? (openBlock(), createBlock("div", {
							key: 2,
							class: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
						}, [createVNode("div", { class: "bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-150" }, [createVNode("div", { class: "flex items-center justify-between border-b border-slate-100 pb-3" }, [createVNode("h3", { class: "font-bold text-slate-800 text-base" }, " Tambah Butir Soal: " + toDisplayString(selectedBankForQuestion.value?.title), 1), createVNode("button", {
							onClick: ($event) => isQuestionModalOpen.value = false,
							class: "text-slate-400 hover:text-slate-600"
						}, "✕", 8, ["onClick"])]), createVNode("form", {
							onSubmit: withModifiers(submitQuestion, ["prevent"]),
							class: "space-y-4"
						}, [
							createVNode("label", { class: "block text-xs font-bold text-slate-700" }, [createTextVNode(" Jenis soal "), withDirectives(createVNode("select", {
								"onUpdate:modelValue": ($event) => questionKind.value = $event,
								onChange: resetQuestionAnswer,
								class: "mt-1 block w-full rounded-xl border-slate-300 text-sm"
							}, [
								createVNode("option", { value: "multiple_choice" }, "Pilihan ganda"),
								createVNode("option", { value: "complex" }, "Pilihan ganda kompleks"),
								createVNode("option", { value: "true_false" }, "Benar / Salah"),
								createVNode("option", { value: "matching" }, "Menjodohkan"),
								createVNode("option", { value: "short_answer" }, "Jawaban singkat")
							], 40, ["onUpdate:modelValue"]), [[vModelSelect, questionKind.value]])]),
							createVNode("div", null, [createVNode("label", { class: "block text-xs font-bold text-slate-700 mb-1" }, "Pertanyaan / Soal"), withDirectives(createVNode("textarea", {
								"onUpdate:modelValue": ($event) => unref(questionForm).question_text = $event,
								rows: "3",
								class: "w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden",
								placeholder: "Tuliskan pertanyaan di sini...",
								required: ""
							}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(questionForm).question_text]])]),
							createVNode("div", { class: "grid grid-cols-2 gap-3" }, [createVNode("div", null, [createVNode("label", { class: "block text-xs font-bold text-slate-700 mb-1" }, "Bobot Nilai Poin"), withDirectives(createVNode("input", {
								"onUpdate:modelValue": ($event) => unref(questionForm).score_weight = $event,
								type: "number",
								min: "1",
								class: "w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden",
								required: ""
							}, null, 8, ["onUpdate:modelValue"]), [[
								vModelText,
								unref(questionForm).score_weight,
								void 0,
								{ number: true }
							]])]), questionKind.value === "multiple_choice" ? (openBlock(), createBlock("div", { key: 0 }, [createVNode("label", { class: "block text-xs font-bold text-slate-700 mb-1" }, "Kunci Jawaban Benar"), withDirectives(createVNode("select", {
								"onUpdate:modelValue": ($event) => unref(questionForm).correct_answer = $event,
								class: "w-full px-3 py-2 border border-emerald-300 bg-emerald-50 text-emerald-900 font-bold rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden",
								required: ""
							}, [
								createVNode("option", { value: "A" }, "Opsi A"),
								createVNode("option", { value: "B" }, "Opsi B"),
								createVNode("option", { value: "C" }, "Opsi C"),
								createVNode("option", { value: "D" }, "Opsi D")
							], 8, ["onUpdate:modelValue"]), [[vModelSelect, unref(questionForm).correct_answer]])])) : createCommentVNode("", true)]),
							["multiple_choice", "complex"].includes(questionKind.value) ? (openBlock(), createBlock("div", {
								key: 0,
								class: "space-y-2 pt-2 border-t border-slate-100"
							}, [createVNode("p", { class: "text-xs font-bold text-slate-700" }, toDisplayString(questionKind.value === "complex" ? "Pilihan jawaban (centang minimal dua kunci)" : "Pilihan jawaban"), 1), (openBlock(true), createBlock(Fragment, null, renderList(unref(questionForm).options, (opt) => {
								return openBlock(), createBlock("div", {
									key: opt.key,
									class: "flex items-center gap-2"
								}, [
									questionKind.value === "complex" ? withDirectives((openBlock(), createBlock("input", {
										key: 0,
										"onUpdate:modelValue": ($event) => complexKeys.value = $event,
										type: "checkbox",
										value: opt.key,
										"aria-label": `Opsi ${opt.key} benar`
									}, null, 8, [
										"onUpdate:modelValue",
										"value",
										"aria-label"
									])), [[vModelCheckbox, complexKeys.value]]) : createCommentVNode("", true),
									createVNode("span", { class: "w-6 h-6 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center text-xs font-black shrink-0" }, toDisplayString(opt.key), 1),
									withDirectives(createVNode("input", {
										"onUpdate:modelValue": ($event) => opt.text = $event,
										type: "text",
										placeholder: `Teks pilihan ${opt.key}...`,
										"aria-label": `Teks pilihan ${opt.key}`,
										class: "w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden",
										required: ""
									}, null, 8, [
										"onUpdate:modelValue",
										"placeholder",
										"aria-label"
									]), [[vModelText, opt.text]])
								]);
							}), 128))])) : questionKind.value === "true_false" ? (openBlock(), createBlock("label", {
								key: 1,
								class: "block text-xs font-bold text-slate-700"
							}, [createTextVNode(" Kunci jawaban "), withDirectives(createVNode("select", {
								"onUpdate:modelValue": ($event) => unref(questionForm).correct_answer = $event,
								required: "",
								class: "mt-1 block w-full rounded-xl border-slate-300 text-sm"
							}, [
								createVNode("option", {
									value: "",
									disabled: ""
								}, "Pilih kunci"),
								createVNode("option", { value: "BENAR" }, "Benar"),
								createVNode("option", { value: "SALAH" }, "Salah")
							], 8, ["onUpdate:modelValue"]), [[vModelSelect, unref(questionForm).correct_answer]])])) : questionKind.value === "short_answer" ? (openBlock(), createBlock("label", {
								key: 2,
								class: "block text-xs font-bold text-slate-700"
							}, [createTextVNode(" Kunci jawaban singkat "), withDirectives(createVNode("input", {
								"onUpdate:modelValue": ($event) => unref(questionForm).correct_answer = $event,
								required: "",
								type: "text",
								placeholder: "Contoh: Jakarta | DKI Jakarta",
								class: "mt-1 block w-full rounded-xl border-slate-300 text-sm"
							}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(questionForm).correct_answer]])])) : (openBlock(), createBlock("fieldset", {
								key: 3,
								class: "space-y-3"
							}, [
								createVNode("legend", { class: "text-xs font-bold text-slate-700" }, "Pernyataan, pilihan, dan kunci pasangan"),
								(openBlock(true), createBlock(Fragment, null, renderList(matchingRows.value, (row, index) => {
									return openBlock(), createBlock("div", {
										key: index,
										class: "grid gap-2 rounded-xl border border-slate-200 p-3 sm:grid-cols-3"
									}, [
										createVNode("label", { class: "text-xs" }, [createTextVNode("Pernyataan " + toDisplayString(index + 1) + " ", 1), withDirectives(createVNode("input", {
											"onUpdate:modelValue": ($event) => row.prompt = $event,
											required: "",
											class: "mt-1 block w-full rounded-lg border-slate-300 text-sm"
										}, null, 8, ["onUpdate:modelValue"]), [[vModelText, row.prompt]])]),
										createVNode("label", { class: "text-xs" }, [createTextVNode("Pilihan " + toDisplayString(matchingChoiceKey(index)) + " ", 1), withDirectives(createVNode("input", {
											"onUpdate:modelValue": ($event) => row.choice = $event,
											required: "",
											class: "mt-1 block w-full rounded-lg border-slate-300 text-sm"
										}, null, 8, ["onUpdate:modelValue"]), [[vModelText, row.choice]])]),
										createVNode("label", { class: "text-xs" }, [createTextVNode("Kunci untuk " + toDisplayString(index + 1) + " ", 1), withDirectives(createVNode("select", {
											"onUpdate:modelValue": ($event) => row.answer = $event,
											required: "",
											class: "mt-1 block w-full rounded-lg border-slate-300 text-sm"
										}, [createVNode("option", {
											value: "",
											disabled: ""
										}, "Pilih pasangan"), (openBlock(true), createBlock(Fragment, null, renderList(matchingRows.value, (choice, choiceIndex) => {
											return openBlock(), createBlock("option", {
												key: choiceIndex,
												value: matchingChoiceKey(choiceIndex)
											}, toDisplayString(matchingChoiceKey(choiceIndex)) + toDisplayString(choice.choice ? ` – ${choice.choice}` : ""), 9, ["value"]);
										}), 128))], 8, ["onUpdate:modelValue"]), [[vModelSelect, row.answer]])])
									]);
								}), 128)),
								matchingRows.value.length < 5 ? (openBlock(), createBlock("button", {
									key: 0,
									type: "button",
									class: "text-xs font-semibold text-indigo-700",
									onClick: addMatchingRow
								}, "+ Tambah baris")) : createCommentVNode("", true)
							])),
							unref(questionForm).errors.correct_answer || unref(questionForm).errors.options ? (openBlock(), createBlock("p", {
								key: 4,
								role: "alert",
								class: "text-xs text-rose-700"
							}, toDisplayString(unref(questionForm).errors.correct_answer || unref(questionForm).errors.options), 1)) : createCommentVNode("", true),
							createVNode("div", { class: "flex justify-end gap-2 pt-3 border-t border-slate-100" }, [createVNode("button", {
								type: "button",
								onClick: ($event) => isQuestionModalOpen.value = false,
								class: "px-4 py-2 border rounded-xl text-xs font-semibold"
							}, " Batal ", 8, ["onClick"]), createVNode("button", {
								type: "submit",
								disabled: unref(questionForm).processing,
								class: "px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold disabled:opacity-50"
							}, " Simpan Butir Soal ", 8, ["disabled"])])
						], 32)])])) : createCommentVNode("", true),
						isSyncModalOpen.value ? (openBlock(), createBlock("div", {
							key: 3,
							class: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
						}, [createVNode("div", { class: "bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150" }, [
							createVNode("div", { class: "flex items-center justify-between border-b border-slate-100 pb-3" }, [createVNode("h3", { class: "font-bold text-slate-800 text-base" }, " Sinkronkan Nilai ke Buku Nilai Siswa "), createVNode("button", {
								onClick: ($event) => isSyncModalOpen.value = false,
								class: "text-slate-400 hover:text-slate-600"
							}, "✕", 8, ["onClick"])]),
							createVNode("div", { class: "space-y-3" }, [createVNode("p", { class: "text-xs text-slate-600" }, [
								createTextVNode(" Sistem akan memasukkan nilai perolehan peserta ujian "),
								createVNode("strong", null, toDisplayString(syncExam.value?.title), 1),
								createTextVNode(" ke Buku Nilai Siswa secara otomatis. ")
							]), createVNode("div", null, [createVNode("label", { class: "block text-xs font-bold text-slate-700 mb-1" }, "Target Komponen Nilai:"), withDirectives(createVNode("select", {
								"onUpdate:modelValue": ($event) => syncGradeType.value = $event,
								class: "w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
							}, [
								createVNode("option", { value: "quiz_score" }, "Ulangan Harian / Kuis (UH - Bobot 20%)"),
								createVNode("option", { value: "midterm_score" }, "Ujian Tengah Semester (UTS - Bobot 30%)"),
								createVNode("option", { value: "final_score" }, "Ujian Akhir Semester (UAS - Bobot 30%)")
							], 8, ["onUpdate:modelValue"]), [[vModelSelect, syncGradeType.value]])])]),
							createVNode("div", { class: "flex justify-end gap-2 pt-3 border-t border-slate-100" }, [createVNode("button", {
								type: "button",
								onClick: ($event) => isSyncModalOpen.value = false,
								class: "px-4 py-2 border rounded-xl text-xs font-semibold"
							}, " Batal ", 8, ["onClick"]), createVNode("button", {
								type: "button",
								onClick: submitSyncGrades,
								class: "px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold"
							}, " Proses Sinkronisasi ")])
						])])) : createCommentVNode("", true),
						isSimulatorModalOpen.value ? (openBlock(), createBlock("div", {
							key: 4,
							class: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs"
						}, [createVNode("div", { class: "bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-150" }, [
							createVNode("div", { class: "flex items-center justify-between border-b border-slate-100 pb-3" }, [createVNode("div", null, [createVNode("span", { class: "px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 uppercase" }, " SIMULASI TAMPILAN SISWA "), createVNode("h3", { class: "font-black text-slate-800 text-base mt-1" }, toDisplayString(simulatorExam.value?.title), 1)]), createVNode("div", { class: "text-right" }, [createVNode("span", { class: "text-[10px] text-slate-400 block uppercase font-bold" }, "Sisa Waktu"), createVNode("span", { class: "text-base font-mono font-black text-rose-600 bg-rose-50 px-2.5 py-0.5 rounded-lg border border-rose-200" }, toDisplayString(simulatorExam.value?.duration_minutes) + ":00 ", 1)])]),
							createVNode("div", { class: "bg-indigo-50/50 p-3 rounded-2xl border border-indigo-100 flex items-center justify-between gap-3" }, [createVNode("span", { class: "text-xs font-bold text-indigo-900" }, "Siswa Penguji:"), withDirectives(createVNode("select", {
								"onUpdate:modelValue": ($event) => simulatorStudentId.value = $event,
								class: "px-3 py-1.5 border border-indigo-200 bg-white rounded-xl text-xs font-medium text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
							}, [(openBlock(true), createBlock(Fragment, null, renderList(__props.students, (st) => {
								return openBlock(), createBlock("option", {
									key: st.id,
									value: st.id
								}, toDisplayString(st.full_name || st.user?.name) + " (NISN: " + toDisplayString(st.nisn) + " - " + toDisplayString(st.classroom?.name || "Rombel") + ") ", 9, ["value"]);
							}), 128))], 8, ["onUpdate:modelValue"]), [[vModelSelect, simulatorStudentId.value]])]),
							createVNode("div", { class: "space-y-4 pt-2" }, [(openBlock(true), createBlock(Fragment, null, renderList(simulatorExam.value?.bank?.questions, (q, idx) => {
								return openBlock(), createBlock("div", {
									key: q.id,
									class: "p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3 text-xs"
								}, [createVNode("div", { class: "flex items-start gap-2" }, [createVNode("span", { class: "w-6 h-6 rounded-full bg-slate-800 text-white font-bold flex items-center justify-center text-xs shrink-0" }, toDisplayString(idx + 1), 1), createVNode("div", {
									class: "font-bold text-slate-800 text-sm leading-relaxed",
									innerHTML: unref(formatQuestionText)(q.question_text)
								}, null, 8, ["innerHTML"])]), q.options ? (openBlock(), createBlock("div", {
									key: 0,
									class: "space-y-2 pl-8"
								}, [(openBlock(true), createBlock(Fragment, null, renderList(q.options, (opt) => {
									return openBlock(), createBlock("label", {
										key: opt.key,
										class: ["flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all", simulatorAnswers.value[q.id] === opt.key ? "bg-indigo-50 border-indigo-500 text-indigo-900 font-bold shadow-xs" : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"]
									}, [
										withDirectives(createVNode("input", {
											type: "radio",
											name: `q_${q.id}`,
											value: opt.key,
											"onUpdate:modelValue": ($event) => simulatorAnswers.value[q.id] = $event,
											class: "accent-indigo-600"
										}, null, 8, [
											"name",
											"value",
											"onUpdate:modelValue"
										]), [[vModelRadio, simulatorAnswers.value[q.id]]]),
										createVNode("span", { class: "font-black text-slate-600" }, toDisplayString(opt.key) + ".", 1),
										createVNode("span", null, toDisplayString(opt.text), 1)
									], 2);
								}), 128))])) : createCommentVNode("", true)]);
							}), 128))]),
							createVNode("div", { class: "flex items-center justify-between pt-4 border-t border-slate-100" }, [createVNode("button", {
								type: "button",
								onClick: ($event) => isSimulatorModalOpen.value = false,
								class: "px-4 py-2 border rounded-xl text-xs font-semibold"
							}, " Batal ", 8, ["onClick"]), createVNode("button", {
								type: "button",
								onClick: submitSimulator,
								class: "px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black shadow-md flex items-center gap-1.5"
							}, [createVNode("span", null, "✓"), createTextVNode(" Selesaikan & Kirim Ujian ")])])
						])])) : createCommentVNode("", true),
						isImportModalOpen.value ? (openBlock(), createBlock("div", {
							key: 5,
							class: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
						}, [createVNode("div", { class: "bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150" }, [
							createVNode("div", { class: "flex items-center justify-between border-b border-slate-100 pb-3" }, [createVNode("div", null, [createVNode("h3", { class: "font-bold text-slate-800 text-base" }, " Impor Soal: " + toDisplayString(selectedBankForImport.value?.title), 1), createVNode("p", { class: "text-[11px] text-slate-500" }, "Mendukung berkas Microsoft Word (.docx) lengkap dengan gambar & opsi ganda kompleks")]), createVNode("button", {
								onClick: ($event) => isImportModalOpen.value = false,
								class: "text-slate-400 hover:text-slate-600"
							}, "✕", 8, ["onClick"])]),
							createVNode("div", { class: "bg-indigo-50/80 border border-indigo-100 p-3.5 rounded-2xl text-xs text-indigo-900 space-y-2.5" }, [createVNode("div", { class: "flex flex-wrap items-center justify-between gap-2" }, [createVNode("span", { class: "font-bold flex items-center gap-1.5" }, " 📄 Unduh Template Siap Pakai: "), createVNode("a", {
								href: _ctx.route("academic.cbt.template-docx"),
								download: "",
								class: "inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] shadow-sm transition"
							}, [createVNode("span", null, "📥"), createTextVNode(" Template Word (.docx) ")], 8, ["href"])]), createVNode("p", { class: "text-[11px] text-slate-600 leading-relaxed" }, [
								createVNode("strong", null, "Aturan Pengetikan Word:"),
								createTextVNode(" Tulis nomor soal (1., 2.), opsi (A., B., C., D.), dan kunci ("),
								createVNode("em", null, "Kunci: B"),
								createTextVNode(" atau untuk kompleks "),
								createVNode("em", null, "Kunci: A, C"),
								createTextVNode("). Rumus dari fitur "),
								createVNode("em", null, "Insert > Equation"),
								createTextVNode(" akan diproses otomatis. Gambar disisipkan langsung di Word via "),
								createVNode("em", null, "Insert > Picture"),
								createTextVNode(". ")
							])]),
							createVNode("form", {
								onSubmit: withModifiers(submitImport, ["prevent"]),
								class: "space-y-4"
							}, [createVNode("div", null, [
								createVNode("label", { class: "block text-xs font-bold text-slate-700 mb-1" }, "Pilih Berkas Word (.docx) atau CSV"),
								createVNode("input", {
									type: "file",
									accept: ".docx,.doc,.csv,text/csv,text/plain",
									required: "",
									onChange: (e) => unref(importForm).file = e.target.files[0],
									class: "block w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
								}, null, 40, ["onChange"]),
								unref(importForm).errors.file ? (openBlock(), createBlock("div", {
									key: 0,
									class: "text-rose-500 text-xs mt-1"
								}, toDisplayString(unref(importForm).errors.file), 1)) : createCommentVNode("", true),
								selectedBankForImport.value ? (openBlock(), createBlock("div", {
									key: 1,
									class: "mt-2 flex flex-wrap items-center gap-3"
								}, [
									createVNode("a", {
										href: _ctx.route("academic.cbt.template-xlsx"),
										download: "",
										class: "inline-block text-xs font-semibold text-emerald-700 hover:underline"
									}, " Unduh Template Excel (.xlsx) ", 8, ["href"]),
									createVNode("a", {
										href: _ctx.route("academic.cbt.banks.export-xlsx", selectedBankForImport.value.hashid || selectedBankForImport.value.id),
										download: "",
										class: "inline-block text-xs font-semibold text-sky-700 hover:underline"
									}, " Ekspor Soal (.xlsx) ", 8, ["href"]),
									createVNode("a", {
										href: _ctx.route("academic.cbt.banks.export-template", selectedBankForImport.value.hashid || selectedBankForImport.value.id),
										download: "",
										class: "inline-block text-xs font-medium text-indigo-700 hover:underline"
									}, " Unduh template CSV (opsional) ", 8, ["href"])
								])) : createCommentVNode("", true)
							]), createVNode("div", { class: "flex items-center justify-between pt-3 border-t border-slate-100" }, [createVNode("button", {
								type: "button",
								onClick: ($event) => isImportModalOpen.value = false,
								class: "px-4 py-2 border rounded-xl text-xs font-semibold"
							}, " Batal ", 8, ["onClick"]), createVNode("button", {
								type: "submit",
								disabled: unref(importForm).processing || !unref(importForm).file,
								class: "px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-md flex items-center gap-1.5"
							}, [createVNode("span", null, "📤"), createTextVNode(" " + toDisplayString(unref(importForm).processing ? "Mengunggah & Memproses..." : "Unggah & Impor Soal"), 1)], 8, ["disabled"])])], 32)
						])])) : createCommentVNode("", true)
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
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Academic/Cbt/Index.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
