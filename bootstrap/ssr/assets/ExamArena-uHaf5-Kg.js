import { computed, onBeforeUnmount, onMounted, ref, unref, useSSRContext } from "vue";
import { ssrIncludeBooleanAttr, ssrInterpolate, ssrRenderAttr, ssrRenderClass, ssrRenderComponent, ssrRenderList } from "vue/server-renderer";
import { Head, router } from "@inertiajs/vue3";
import { t as formatMathText } from "./math-AJGADfxC.js";
// resources/js/Pages/Portal/Cbt/ExamArena.vue
var _sfc_main = {
	__name: "ExamArena",
	__ssrInlineRender: true,
	props: {
		exam: Object,
		questions: Array,
		savedAnswers: Object,
		savedDoubts: Array,
		violationsCount: Number,
		student: Object
	},
	setup(__props) {
		const props = __props;
		const currentIndex = ref(0);
		const answers = ref({ ...props.savedAnswers || {} });
		const doubts = ref([...props.savedDoubts || []]);
		const isSyncing = ref(false);
		ref("");
		const remainingSeconds = ref(props.exam.remaining_seconds || 3600);
		let timerInterval = null;
		let heartbeatInterval = null;
		const isFullscreen = ref(false);
		const violations = ref(props.violationsCount || 0);
		const showViolationWarning = ref(false);
		const violationMessage = ref("");
		const isSubmitting = ref(false);
		const showConfirmModal = ref(false);
		const currentQuestion = computed(() => {
			return props.questions[currentIndex.value] || null;
		});
		const isCurrentDoubtful = computed(() => {
			if (!currentQuestion.value) return false;
			return doubts.value.includes(currentQuestion.value.id);
		});
		const currentAnswer = computed(() => {
			if (!currentQuestion.value) return "";
			return answers.value[currentQuestion.value.id] || "";
		});
		const answeredCount = computed(() => {
			return Object.keys(answers.value).filter((k) => answers.value[k] !== "" && answers.value[k] !== null).length;
		});
		const doubtfulCount = computed(() => {
			return doubts.value.length;
		});
		const unansweredCount = computed(() => {
			return Math.max(0, props.questions.length - answeredCount.value);
		});
		const formattedTime = computed(() => {
			const totalSecs = Math.max(0, Math.floor(remainingSeconds.value));
			const hours = Math.floor(totalSecs / 3600);
			const minutes = Math.floor(totalSecs % 3600 / 60);
			const seconds = totalSecs % 60;
			const pad = (n) => String(n).padStart(2, "0");
			if (hours > 0) return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
			return `${pad(minutes)}:${pad(seconds)}`;
		});
		const formatQuestionText = formatMathText;
		const isComplexQuestion = computed(() => {
			return currentQuestion.value?.is_complex || currentQuestion.value?.question_type === "multiple_choice_complex";
		});
		const isOptionSelected = (key) => {
			const val = currentAnswer.value;
			if (!val) return false;
			if (isComplexQuestion.value) return String(val).split(",").map((s) => s.trim().toUpperCase()).includes(key.toUpperCase());
			return val === key;
		};
		const getMatchingPairsList = (q) => {
			return (q?.matching_keys?.length ? q.matching_keys : [
				"1",
				"2",
				"3"
			]).map((key) => ({
				key,
				text: q?.options?.find((option) => option.key === key)?.text
			}));
		};
		const getMatchingTargetChoices = (q) => {
			const choices = (q?.options || []).filter((option) => /^[A-E]$/.test(option.key));
			return choices.length ? choices : [
				"A",
				"B",
				"C",
				"D",
				"E"
			].map((key) => ({ key }));
		};
		const getSelectedMatchingChoice = (qId, pairKey) => {
			const raw = answers.value[qId] || "";
			const parts = String(raw).split(",").map((s) => s.trim());
			for (const p of parts) {
				const [k, v] = p.split(/[\-:\>]/).map((s) => s?.trim());
				if (k === String(pairKey)) return v || "";
			}
			return "";
		};
		const requestFullscreenMode = () => {
			const elem = document.documentElement;
			if (elem.requestFullscreen) elem.requestFullscreen().catch(() => {});
			else if (elem.webkitRequestFullscreen) elem.webkitRequestFullscreen();
		};
		const handleFullscreenChange = () => {
			isFullscreen.value = !!(document.fullscreenElement || document.webkitFullscreenElement);
			if (!isFullscreen.value && !isSubmitting.value) recordCheatingViolation("Terdeteksi keluar dari mode layar penuh (Fullscreen)!");
		};
		const handleVisibilityChange = () => {
			if (document.hidden && !isSubmitting.value) recordCheatingViolation("Terdeteksi berpindah tab atau meminimalkan jendela ujian!");
		};
		const handleWindowBlur = () => {
			if (!isSubmitting.value) recordCheatingViolation("Terdeteksi beralih fokus ke aplikasi lain di luar browser ujian!");
		};
		const recordCheatingViolation = async (reason) => {
			violations.value++;
			violationMessage.value = reason;
			showViolationWarning.value = true;
			try {
				const response = await fetch(route("portal.cbt.violation", props.exam.id), {
					method: "POST",
					headers: {
						"Content-Type": "application/json",
						"X-CSRF-TOKEN": document.querySelector("meta[name=\"csrf-token\"]")?.getAttribute("content") || ""
					},
					body: JSON.stringify({ reason })
				});
				if (response.ok) {
					const data = await response.json();
					violations.value = data.violations_count;
				}
			} catch (e) {}
			if (violations.value >= 3) {
				alert("PERINGATAN KERAS: Batas toleransi kecurangan (3 kali) telah habis! Ujian Anda otomatis dikunci dan dikirimkan ke server.");
				submitFinalExam();
			}
		};
		const preventKeyShortcuts = (e) => {
			if (e.key === "F12" || e.ctrlKey && [
				"c",
				"v",
				"u",
				"s",
				"p",
				"a"
			].includes(e.key.toLowerCase()) || e.ctrlKey && e.shiftKey && [
				"i",
				"j",
				"c"
			].includes(e.key.toLowerCase())) {
				e.preventDefault();
				return false;
			}
		};
		const preventContextMenu = (e) => {
			e.preventDefault();
			return false;
		};
		const submitFinalExam = () => {
			isSubmitting.value = true;
			showConfirmModal.value = false;
			localStorage.removeItem(`cbt_ans_${props.exam.id}`);
			localStorage.removeItem(`cbt_doubts_${props.exam.id}`);
			router.post(route("portal.cbt.finish", props.exam.id), { answers: answers.value });
		};
		const sendHeartbeat = async () => {
			if (isSubmitting.value) return;
			try {
				await fetch(route("portal.cbt.heartbeat", props.exam.id), {
					method: "POST",
					headers: {
						"Content-Type": "application/json",
						"X-CSRF-TOKEN": document.querySelector("meta[name=\"csrf-token\"]")?.getAttribute("content") || ""
					},
					body: JSON.stringify({ focused: document.visibilityState === "visible" && document.hasFocus() })
				});
			} catch (e) {}
		};
		onMounted(() => {
			timerInterval = setInterval(() => {
				if (remainingSeconds.value > 0) remainingSeconds.value--;
				else {
					clearInterval(timerInterval);
					submitFinalExam();
				}
			}, 1e3);
			sendHeartbeat();
			heartbeatInterval = setInterval(sendHeartbeat, 2e4);
			document.addEventListener("fullscreenchange", handleFullscreenChange);
			document.addEventListener("webkitfullscreenchange", handleFullscreenChange);
			document.addEventListener("visibilitychange", handleVisibilityChange);
			window.addEventListener("blur", handleWindowBlur);
			document.addEventListener("keydown", preventKeyShortcuts);
			document.addEventListener("contextmenu", preventContextMenu);
			setTimeout(() => {
				requestFullscreenMode();
			}, 500);
		});
		onBeforeUnmount(() => {
			if (timerInterval) clearInterval(timerInterval);
			if (heartbeatInterval) clearInterval(heartbeatInterval);
			document.removeEventListener("fullscreenchange", handleFullscreenChange);
			document.removeEventListener("webkitfullscreenchange", handleFullscreenChange);
			document.removeEventListener("visibilitychange", handleVisibilityChange);
			window.removeEventListener("blur", handleWindowBlur);
			document.removeEventListener("keydown", preventKeyShortcuts);
			document.removeEventListener("contextmenu", preventContextMenu);
		});
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push(ssrRenderComponent(unref(Head), { title: `Ujian: ${__props.exam.title}` }, null, _parent));
			_push(`<div class="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans select-none overflow-x-hidden"><header class="sticky top-0 z-40 bg-slate-900 border-b border-slate-800 px-4 py-2.5 flex items-center justify-between shadow-lg"><div class="flex items-center gap-3"><div class="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center font-black text-white text-xs"> CBT </div><div><h1 class="text-xs sm:text-sm font-black text-white tracking-wide truncate max-w-xs sm:max-w-md">${ssrInterpolate(__props.exam.title)}</h1><p class="text-[10px] text-slate-400 font-medium">${ssrInterpolate(__props.student.name)} • ${ssrInterpolate(__props.student.classroom)} (NISN: ${ssrInterpolate(__props.student.nisn)}) </p></div></div><div class="flex items-center gap-3"><div class="${ssrRenderClass(["flex items-center gap-2 px-3 sm:px-4 py-1.5 rounded-2xl border font-mono font-black text-xs sm:text-sm transition-all", remainingSeconds.value < 300 ? "bg-rose-500/20 text-rose-400 border-rose-500/40 animate-pulse" : "bg-slate-950 text-amber-300 border-slate-700"])}"><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg><span>${ssrInterpolate(formattedTime.value)}</span></div>`);
			if (isSyncing.value) _push(`<div class="hidden md:flex items-center gap-1.5 text-[10px] text-slate-400"><span class="w-2 h-2 rounded-full bg-indigo-400 animate-ping"></span><span>Menyimpan...</span></div>`);
			else _push(`<!---->`);
			_push(`</div><div class="flex items-center gap-2"><button class="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md shadow-emerald-600/30 transition flex items-center gap-1.5"><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg><span>Selesai Ujian</span></button></div></header><div class="flex-1 max-w-7xl w-full mx-auto p-3 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-5"><div class="lg:col-span-8 flex flex-col justify-between rounded-3xl bg-slate-900 border border-slate-800 p-5 sm:p-6 shadow-xl relative min-h-[480px]">`);
			if (currentQuestion.value) {
				_push(`<div class="space-y-5"><div class="flex items-center justify-between pb-3 border-b border-slate-800"><div class="flex items-center gap-2"><span class="px-3 py-1 rounded-xl bg-indigo-600 text-white font-black text-xs"> Soal No. ${ssrInterpolate(currentIndex.value + 1)}</span>`);
				if (isComplexQuestion.value) _push(`<span class="px-2.5 py-0.5 rounded-lg text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30"> ☑️ Pilihan Ganda Kompleks (Bisa pilih &gt; 1) </span>`);
				else _push(`<!---->`);
				_push(`<span class="text-xs text-slate-400 font-medium"> dari ${ssrInterpolate(__props.questions.length)} soal </span></div><div class="flex items-center gap-2"><span class="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-slate-800 text-amber-400 border border-slate-700"> Bobot: ${ssrInterpolate(currentQuestion.value.score_weight)} Poin </span></div></div><div class="text-sm sm:text-base text-slate-100 font-medium leading-relaxed">${unref(formatQuestionText)(currentQuestion.value.question_text) ?? ""}</div>`);
				if (currentQuestion.value.question_type === "multiple_choice" || currentQuestion.value.question_type === "multiple_choice_complex") {
					_push(`<div class="space-y-3 pt-2"><!--[-->`);
					ssrRenderList(currentQuestion.value.options, (opt) => {
						_push(`<div class="${ssrRenderClass(["flex items-center gap-3.5 p-3.5 rounded-2xl border cursor-pointer transition-all duration-150", isOptionSelected(opt.key) ? "bg-indigo-600/20 border-indigo-500 text-white shadow-md shadow-indigo-600/10 ring-1 ring-indigo-500/50" : "bg-slate-950/60 border-slate-800/80 text-slate-300 hover:bg-slate-800/60 hover:border-slate-700"])}"><div class="${ssrRenderClass(["w-7 h-7 rounded-xl flex items-center justify-center font-mono font-bold text-xs shrink-0 transition", isOptionSelected(opt.key) ? "bg-indigo-600 text-white shadow-sm" : "bg-slate-800 text-slate-400"])}">`);
						if (isComplexQuestion.value && isOptionSelected(opt.key)) _push(`<span>✓</span>`);
						else _push(`<span>${ssrInterpolate(opt.key)}</span>`);
						_push(`</div><span class="text-xs sm:text-sm font-medium leading-snug">${unref(formatMathText)(opt.text) ?? ""}</span></div>`);
					});
					_push(`<!--]--></div>`);
				} else if (currentQuestion.value.question_type === "essay") _push(`<div class="pt-2"><label class="block text-xs font-semibold text-slate-400 mb-2">Tuliskan jawaban lengkap Anda di bawah:</label><textarea rows="6" placeholder="Ketik uraian jawaban di sini..." class="w-full px-4 py-3 rounded-2xl bg-slate-950 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 font-sans leading-relaxed">${ssrInterpolate(currentAnswer.value)}</textarea></div>`);
				else if (currentQuestion.value.question_type === "short_answer") _push(`<div class="pt-2"><label class="block text-xs font-semibold text-slate-400 mb-2">Tuliskan kata, angka, atau istilah jawaban singkat Anda di bawah:</label><input type="text"${ssrRenderAttr("value", currentAnswer.value)} placeholder="Ketik jawaban singkat di sini..." class="w-full max-w-lg px-4 py-3 rounded-2xl bg-slate-950 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"></div>`);
				else if (currentQuestion.value.question_type === "matching") {
					_push(`<div class="pt-2 space-y-3"><label class="block text-xs font-semibold text-slate-400 mb-1"> Pilih pasangan yang sesuai untuk setiap butir pernyataan: </label><div class="space-y-2.5"><!--[-->`);
					ssrRenderList(getMatchingPairsList(currentQuestion.value), (pair) => {
						_push(`<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800"><div class="flex items-center gap-2.5"><span class="w-7 h-7 rounded-xl bg-indigo-600/30 text-indigo-400 border border-indigo-500/40 font-mono font-bold text-xs flex items-center justify-center shrink-0">${ssrInterpolate(pair.key)}</span><span class="text-xs sm:text-sm text-slate-200 font-medium">${ssrInterpolate(pair.text || `Pernyataan No. ${pair.key}`)}</span></div><div class="flex items-center gap-2"><span class="text-xs text-slate-400">Pasangkan ke:</span><select${ssrRenderAttr("value", getSelectedMatchingChoice(currentQuestion.value.id, pair.key))} class="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 text-xs font-bold focus:ring-2 focus:ring-indigo-500 cursor-pointer"><option value="">-- Pilih Opsi --</option><!--[-->`);
						ssrRenderList(getMatchingTargetChoices(currentQuestion.value), (choice) => {
							_push(`<option${ssrRenderAttr("value", choice.key)}>${ssrInterpolate(choice.key)} · ${ssrInterpolate(choice.text || `Opsi ${choice.key}`)}</option>`);
						});
						_push(`<!--]--></select></div></div>`);
					});
					_push(`<!--]--></div></div>`);
				} else if (currentQuestion.value.question_type === "true_false") _push(`<div class="grid grid-cols-2 gap-4 pt-2"><button type="button" class="${ssrRenderClass(["py-4 rounded-2xl font-bold text-sm border transition", currentAnswer.value === "TRUE" ? "bg-emerald-600 text-white border-emerald-500 shadow-lg shadow-emerald-600/30" : "bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800"])}"> BENAR (TRUE) </button><button type="button" class="${ssrRenderClass(["py-4 rounded-2xl font-bold text-sm border transition", currentAnswer.value === "FALSE" ? "bg-rose-600 text-white border-rose-500 shadow-lg shadow-rose-600/30" : "bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800"])}"> SALAH (FALSE) </button></div>`);
				else _push(`<!---->`);
				_push(`</div>`);
			} else _push(`<!---->`);
			_push(`<div class="mt-8 pt-4 border-t border-slate-800 flex items-center justify-between gap-2"><button${ssrIncludeBooleanAttr(currentIndex.value === 0) ? " disabled" : ""} class="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-300 text-xs font-bold transition flex items-center gap-1.5"><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path></svg><span>Sebelumnya</span></button><button class="${ssrRenderClass(["px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 border", isCurrentDoubtful.value ? "bg-amber-500 text-slate-950 border-amber-400 font-black shadow-md shadow-amber-500/20" : "bg-slate-800 text-slate-400 border-slate-700 hover:text-amber-400 hover:border-amber-400/50"])}"><input type="checkbox"${ssrIncludeBooleanAttr(isCurrentDoubtful.value) ? " checked" : ""} class="rounded text-amber-500 focus:ring-0 cursor-pointer pointer-events-none"><span>Ragu-Ragu</span></button><button${ssrIncludeBooleanAttr(currentIndex.value === __props.questions.length - 1) ? " disabled" : ""} class="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-xs font-bold transition flex items-center gap-1.5"><span>Selanjutnya</span><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path></svg></button></div></div><div class="lg:col-span-4 space-y-4"><div class="rounded-3xl bg-slate-900 border border-slate-800 p-5 shadow-xl space-y-4"><div class="flex items-center justify-between border-b border-slate-800 pb-3"><h3 class="text-xs font-black uppercase tracking-wider text-slate-300"> Navigasi Nomor Soal </h3><span class="text-[11px] font-mono text-slate-400">${ssrInterpolate(answeredCount.value)} / ${ssrInterpolate(__props.questions.length)} Dijawab </span></div><div class="grid grid-cols-5 gap-2 max-h-[300px] overflow-y-auto pr-1"><!--[-->`);
			ssrRenderList(__props.questions, (q, idx) => {
				_push(`<button class="${ssrRenderClass([
					"h-10 rounded-xl font-mono text-xs font-bold transition-all relative flex items-center justify-center border",
					idx === currentIndex.value ? "ring-2 ring-indigo-400 border-indigo-400 scale-105 z-10" : "border-transparent",
					doubts.value.includes(q.id) ? "bg-amber-500 text-slate-950 border-amber-400 shadow-sm shadow-amber-500/20" : answers.value[q.id] && answers.value[q.id] !== "" ? "bg-emerald-600 text-white border-emerald-500 shadow-sm shadow-emerald-600/20" : "bg-slate-800 text-slate-400 hover:bg-slate-700"
				])}">${ssrInterpolate(idx + 1)}</button>`);
			});
			_push(`<!--]--></div><div class="pt-3 border-t border-slate-800 space-y-1.5 text-[11px] text-slate-400"><div class="flex items-center justify-between"><span class="flex items-center gap-2"><span class="w-3 h-3 rounded bg-emerald-600 inline-block"></span><span>Sudah Dijawab:</span></span><span class="font-bold text-white">${ssrInterpolate(answeredCount.value)}</span></div><div class="flex items-center justify-between"><span class="flex items-center gap-2"><span class="w-3 h-3 rounded bg-amber-500 inline-block"></span><span>Ragu-Ragu:</span></span><span class="font-bold text-white">${ssrInterpolate(doubtfulCount.value)}</span></div><div class="flex items-center justify-between"><span class="flex items-center gap-2"><span class="w-3 h-3 rounded bg-slate-800 inline-block border border-slate-700"></span><span>Belum Dijawab:</span></span><span class="font-bold text-white">${ssrInterpolate(unansweredCount.value)}</span></div></div></div><div class="rounded-3xl bg-slate-900 border border-slate-800 p-4 shadow-xl space-y-2"><div class="flex items-center justify-between"><span class="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5"><svg class="w-3.5 h-3.5 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path></svg><span>Anti-Cheat AI Proctor</span></span><span class="${ssrRenderClass(["px-2 py-0.5 rounded text-[10px] font-mono font-bold", violations.value === 0 ? "bg-emerald-500/20 text-emerald-400" : "bg-rose-500/20 text-rose-400"])}">${ssrInterpolate(violations.value)} / 3 Pelanggaran </span></div><p class="text-[11px] text-slate-400 leading-normal"> Dilarang membuka tab baru, keluar dari layar penuh, atau menggunakan aplikasi lain. Seluruh interaksi dicatat oleh sistem. </p></div></div></div>`);
			if (showViolationWarning.value) _push(`<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-rose-950/90 backdrop-blur-md"><div class="bg-slate-900 border-2 border-rose-500 rounded-3xl max-w-md w-full p-6 text-center space-y-4 shadow-2xl"><div class="w-16 h-16 rounded-2xl bg-rose-500/20 text-rose-500 mx-auto flex items-center justify-center animate-bounce"><svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg></div><div class="space-y-1.5"><h3 class="text-lg font-black text-white">PERINGATAN PELANGGARAN!</h3><p class="text-xs text-rose-400 font-bold uppercase tracking-wider"> Pelanggaran Ke-${ssrInterpolate(violations.value)} dari Maksimal 3 </p><p class="text-xs text-slate-300 mt-2">${ssrInterpolate(violationMessage.value)}</p><p class="text-[11px] text-slate-400 mt-1"> Jika Anda terdeteksi melakukan pelanggaran hingga 3 kali, sesi ujian akan langsung dihentikan dan dikunci otomatis. </p></div><div class="pt-3"><button class="w-full py-3 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-rose-600/30 transition"> Saya Mengerti, Kembali ke Ujian </button></div></div></div>`);
			else _push(`<!---->`);
			if (showConfirmModal.value) {
				_push(`<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm"><div class="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl"><div class="flex items-center justify-between border-b border-slate-800 pb-3"><div class="flex items-center gap-2"><div class="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center"><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg></div><h3 class="text-sm font-bold text-white">Konfirmasi Selesai Ujian</h3></div><button class="text-slate-400 hover:text-white"><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg></button></div><div class="space-y-3 bg-slate-950 p-4 rounded-2xl border border-slate-800 text-xs"><p class="text-slate-300 leading-relaxed"> Pastikan Anda telah memeriksa kembali seluruh jawaban sebelum mengirimkan lembar ujian: </p><div class="grid grid-cols-3 gap-2 text-center pt-1"><div class="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20"><span class="text-lg font-black text-emerald-400 block">${ssrInterpolate(answeredCount.value)}</span><span class="text-[10px] text-slate-400">Terjawab</span></div><div class="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20"><span class="text-lg font-black text-amber-400 block">${ssrInterpolate(doubtfulCount.value)}</span><span class="text-[10px] text-slate-400">Ragu-ragu</span></div><div class="p-2 rounded-xl bg-slate-800 border border-slate-700"><span class="text-lg font-black text-slate-300 block">${ssrInterpolate(unansweredCount.value)}</span><span class="text-[10px] text-slate-400">Kosong</span></div></div>`);
				if (doubtfulCount.value > 0 || unansweredCount.value > 0) _push(`<p class="text-[11px] text-amber-400 mt-2 font-medium"> ⚠️ Perhatian: Anda masih memiliki ${ssrInterpolate(doubtfulCount.value)} soal ragu-ragu dan ${ssrInterpolate(unansweredCount.value)} soal belum dijawab! </p>`);
				else _push(`<!---->`);
				_push(`</div><div class="flex justify-end gap-2 pt-2"><button type="button" class="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold hover:bg-slate-700"> Kembali Periksa </button><button type="button"${ssrIncludeBooleanAttr(isSubmitting.value) ? " disabled" : ""} class="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/30 transition disabled:opacity-50">${ssrInterpolate(isSubmitting.value ? "Mengirimkan..." : "Ya, Selesaikan Sekarang")}</button></div></div></div>`);
			} else _push(`<!---->`);
			_push(`</div><!--]-->`);
		};
	}
};
var _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Portal/Cbt/ExamArena.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
