import { computed, createBlock, createVNode, openBlock, ref, unref, useSSRContext, watch, withCtx } from "vue";
import { ssrIncludeBooleanAttr, ssrInterpolate, ssrLooseContain, ssrLooseEqual, ssrRenderAttr, ssrRenderClass, ssrRenderComponent, ssrRenderList } from "vue/server-renderer";
import { Head, Link, router, useForm } from "@inertiajs/vue3";
import { t as _sfc_main$1 } from "./Sidebar-sUaArL0x.js";
// resources/js/Pages/Academic/Learning/Index.vue
var _sfc_main = {
	__name: "Index",
	__ssrInlineRender: true,
	props: {
		canManage: {
			type: Boolean,
			default: false
		},
		isTeacher: {
			type: Boolean,
			default: false
		},
		teachingAssignments: {
			type: Object,
			default: () => ({})
		},
		studentProfile: Object,
		materials: {
			type: Array,
			default: () => []
		},
		announcements: {
			type: Array,
			default: () => []
		},
		classrooms: {
			type: Array,
			default: () => []
		},
		subjects: {
			type: Array,
			default: () => []
		},
		stats: {
			type: Object,
			default: () => ({
				total_materials: 0,
				total_assignments: 0,
				total_submissions: 0,
				total_announcements: 0
			})
		},
		filters: {
			type: Object,
			default: () => ({
				search: "",
				classroom_id: "",
				subject_id: "",
				type: ""
			})
		}
	},
	setup(__props) {
		const props = __props;
		const activeTab = ref("materials");
		const search = ref(props.filters?.search || "");
		const classroomId = ref(props.filters?.classroom_id || "");
		const subjectId = ref(props.filters?.subject_id || "");
		const typeFilter = ref(props.filters?.type || "");
		let filterTimeout = null;
		const applyFilters = () => {
			clearTimeout(filterTimeout);
			filterTimeout = setTimeout(() => {
				router.get(route("academic.learning.index"), {
					search: search.value || void 0,
					classroom_id: classroomId.value || void 0,
					subject_id: subjectId.value || void 0,
					type: typeFilter.value || void 0
				}, {
					preserveState: true,
					preserveScroll: true,
					replace: true
				});
			}, 300);
		};
		watch([
			search,
			classroomId,
			subjectId,
			typeFilter
		], () => {
			applyFilters();
		});
		const isMaterialModalOpen = ref(false);
		const editingMaterial = ref(null);
		const materialForm = useForm({
			subject_id: props.subjects?.[0]?.id || "",
			classroom_id: props.classrooms?.[0]?.id || "",
			type: "material",
			title: "",
			description: "",
			reference_url: "",
			due_date: "",
			max_score: 100,
			is_published: true
		});
		const availableSubjectsForModal = computed(() => {
			if (!props.isTeacher || !props.teachingAssignments || Object.keys(props.teachingAssignments).length === 0) return props.subjects;
			const currentClassId = Number(materialForm.classroom_id);
			if (!currentClassId) return props.subjects;
			const allowedIds = props.teachingAssignments[currentClassId] || [];
			if (allowedIds.length === 0) return props.subjects;
			return props.subjects.filter((s) => allowedIds.includes(s.id));
		});
		watch(() => materialForm.classroom_id, (newClassId) => {
			if (props.isTeacher && props.teachingAssignments) {
				const allowed = props.teachingAssignments[Number(newClassId)] || [];
				if (allowed.length > 0 && !allowed.includes(Number(materialForm.subject_id))) materialForm.subject_id = allowed[0];
			}
		});
		const isSubmitModalOpen = ref(false);
		const activeAssignment = ref(null);
		const submissionForm = useForm({
			answer_text: "",
			attachment_url: ""
		});
		const isGradingModalOpen = ref(false);
		const selectedMaterialForGrading = ref(null);
		const activeSubmissionToGrade = ref(null);
		const gradeForm = useForm({
			score: 85,
			teacher_feedback: "",
			sync_to_gradebook: true
		});
		const isAnnouncementModalOpen = ref(false);
		const editingAnnouncement = ref(null);
		const announcementForm = useForm({
			title: "",
			content: "",
			category: "akademik",
			target_audience: "semua",
			is_pinned: false,
			is_published: true
		});
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push(ssrRenderComponent(unref(Head), { title: "E-Learning (Materi & Tugas) & Pengumuman Sekolah" }, null, _parent));
			_push(`<div class="min-h-screen bg-slate-50 font-sans text-slate-800 flex">`);
			if (__props.canManage) _push(ssrRenderComponent(_sfc_main$1, { sectionTitle: "Operasional Sekolah" }, null, _parent));
			else _push(`<!---->`);
			_push(`<div class="${ssrRenderClass([
				"flex-1 flex flex-col min-w-0",
				__props.canManage ? "lg:pl-64 pt-14 lg:pt-0" : "",
				_ctx.$page.props.auth?.user?.isTeacher ? "pb-20 lg:pb-0" : ""
			])}"><header class="${ssrRenderClass(["h-auto min-h-16 py-2.5 border-b border-slate-200 bg-white sticky z-20 lg:z-30 px-4 sm:px-6 flex flex-wrap items-center justify-between gap-3 shadow-sm", __props.canManage ? "top-14 lg:top-0" : "top-0"])}"><div class="flex items-center gap-3 min-w-0">`);
			if (!__props.canManage) _push(ssrRenderComponent(unref(Link), {
				href: _ctx.route("portal.student"),
				class: "p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 transition"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"${_scopeId}></path></svg>`);
					else return [(openBlock(), createBlock("svg", {
						class: "w-5 h-5",
						fill: "none",
						stroke: "currentColor",
						viewBox: "0 0 24 24"
					}, [createVNode("path", {
						"stroke-linecap": "round",
						"stroke-linejoin": "round",
						"stroke-width": "2",
						d: "M10 19l-7-7m0 0l7-7m-7 7h18"
					})]))];
				}),
				_: 1
			}, _parent));
			else _push(`<!---->`);
			_push(`<div class="p-2 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100"><svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg></div><div><h1 class="font-bold text-base sm:text-lg text-slate-900 leading-tight"> E-Learning (Materi &amp; Tugas Harian) &amp; Pengumuman </h1><p class="text-xs text-slate-500 hidden sm:block"> Distribusi modul ajar digital, pengumpulan tugas siswa terintegrasi buku nilai, dan informasi resmi sekolah </p></div></div>`);
			if (__props.canManage) _push(`<div class="flex items-center gap-2"><button type="button" class="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm transition"> + Materi / Tugas </button><button type="button" class="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-sm transition"> + Pengumuman </button></div>`);
			else _push(`<!---->`);
			_push(`</header><main class="p-6 space-y-6 flex-1 max-w-6xl mx-auto w-full">`);
			if (_ctx.$page.props.flash?.status) _push(`<div class="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center gap-2 text-sm shadow-sm"><span>✅</span><span>${ssrInterpolate(_ctx.$page.props.flash.status)}</span></div>`);
			else _push(`<!---->`);
			if (_ctx.$page.props.errors?.error) _push(`<div class="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 flex items-center gap-2 text-sm shadow-sm"><span>⚠️</span><span>${ssrInterpolate(_ctx.$page.props.errors.error)}</span></div>`);
			else _push(`<!---->`);
			_push(`<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"><div class="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm"><span class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Modul &amp; Materi Ajar</span><div class="text-2xl font-black text-slate-900 mt-2">${ssrInterpolate(__props.stats.total_materials)}</div><div class="text-xs text-slate-400 mt-0.5">Bahan bacaan &amp; referensi</div></div><div class="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm"><span class="text-xs font-semibold text-indigo-600 uppercase tracking-wider">Tugas Harian Kelas</span><div class="text-2xl font-black text-indigo-600 mt-2">${ssrInterpolate(__props.stats.total_assignments)}</div><div class="text-xs text-slate-400 mt-0.5">Penugasan terstruktur</div></div><div class="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm"><span class="text-xs font-semibold text-emerald-600 uppercase tracking-wider">Jawaban Tugas Masuk</span><div class="text-2xl font-black text-emerald-600 mt-2">${ssrInterpolate(__props.stats.total_submissions)}</div><div class="text-xs text-slate-400 mt-0.5">Siap dinilai &amp; sinkron rapor</div></div><div class="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm"><span class="text-xs font-semibold text-amber-600 uppercase tracking-wider">Pengumuman Resmi</span><div class="text-2xl font-black text-amber-600 mt-2">${ssrInterpolate(__props.stats.total_announcements)}</div><div class="text-xs text-slate-400 mt-0.5">Informasi warga sekolah</div></div></div><div class="flex items-center gap-2 border-b border-slate-200 pb-3"><button type="button" class="${ssrRenderClass(["px-4 py-2 rounded-xl text-xs font-bold transition shadow-sm", activeTab.value === "materials" ? "bg-indigo-600 text-white" : "bg-white text-slate-600 hover:text-slate-900 border border-slate-200"])}"> 📚 Materi &amp; Tugas Harian (${ssrInterpolate(__props.materials.length)}) </button><button type="button" class="${ssrRenderClass(["px-4 py-2 rounded-xl text-xs font-bold transition shadow-sm", activeTab.value === "announcements" ? "bg-amber-600 text-white" : "bg-white text-slate-600 hover:text-slate-900 border border-slate-200"])}"> 📢 Papan Pengumuman Sekolah (${ssrInterpolate(__props.announcements.length)}) </button></div>`);
			if (activeTab.value === "materials") {
				_push(`<div class="space-y-5"><div class="bg-white border border-slate-200/80 rounded-2xl p-4 flex flex-wrap items-center gap-3 shadow-sm"><div class="relative flex-1 w-full sm:min-w-[200px]"><input${ssrRenderAttr("value", search.value)} type="text" placeholder="Cari judul materi atau instruksi tugas..." class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white pl-9"><svg class="w-4 h-4 text-slate-400 absolute left-3 top-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg></div>`);
				if (__props.canManage) {
					_push(`<select class="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 focus:outline-none focus:border-indigo-500 focus:bg-white"><option value=""${ssrIncludeBooleanAttr(Array.isArray(classroomId.value) ? ssrLooseContain(classroomId.value, "") : ssrLooseEqual(classroomId.value, "")) ? " selected" : ""}>Semua Kelas</option><!--[-->`);
					ssrRenderList(__props.classrooms, (c) => {
						_push(`<option${ssrRenderAttr("value", c.id)}${ssrIncludeBooleanAttr(Array.isArray(classroomId.value) ? ssrLooseContain(classroomId.value, c.id) : ssrLooseEqual(classroomId.value, c.id)) ? " selected" : ""}>${ssrInterpolate(c.name)}</option>`);
					});
					_push(`<!--]--></select>`);
				} else _push(`<!---->`);
				_push(`<select class="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 focus:outline-none focus:border-indigo-500 focus:bg-white"><option value=""${ssrIncludeBooleanAttr(Array.isArray(subjectId.value) ? ssrLooseContain(subjectId.value, "") : ssrLooseEqual(subjectId.value, "")) ? " selected" : ""}>Semua Mata Pelajaran</option><!--[-->`);
				ssrRenderList(__props.subjects, (s) => {
					_push(`<option${ssrRenderAttr("value", s.id)}${ssrIncludeBooleanAttr(Array.isArray(subjectId.value) ? ssrLooseContain(subjectId.value, s.id) : ssrLooseEqual(subjectId.value, s.id)) ? " selected" : ""}>${ssrInterpolate(s.name)}</option>`);
				});
				_push(`<!--]--></select><select class="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 focus:outline-none focus:border-indigo-500 focus:bg-white"><option value=""${ssrIncludeBooleanAttr(Array.isArray(typeFilter.value) ? ssrLooseContain(typeFilter.value, "") : ssrLooseEqual(typeFilter.value, "")) ? " selected" : ""}>Semua Tipe</option><option value="material"${ssrIncludeBooleanAttr(Array.isArray(typeFilter.value) ? ssrLooseContain(typeFilter.value, "material") : ssrLooseEqual(typeFilter.value, "material")) ? " selected" : ""}>📘 Materi Bacaan</option><option value="assignment"${ssrIncludeBooleanAttr(Array.isArray(typeFilter.value) ? ssrLooseContain(typeFilter.value, "assignment") : ssrLooseEqual(typeFilter.value, "assignment")) ? " selected" : ""}>📝 Tugas Harian</option></select></div>`);
				if (__props.materials.length === 0) _push(`<div class="bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-400 shadow-sm"> Belum ada materi pembelajaran atau tugas harian yang diterbitkan. </div>`);
				else _push(`<!---->`);
				_push(`<div class="grid grid-cols-1 md:grid-cols-2 gap-4"><!--[-->`);
				ssrRenderList(__props.materials, (item) => {
					_push(`<div class="bg-white border border-slate-200/80 hover:border-indigo-200 hover:shadow-md rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-sm transition"><div class="space-y-2.5"><div class="flex items-center justify-between gap-2"><div class="flex items-center gap-2"><span class="${ssrRenderClass(["px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider", item.type === "assignment" ? "bg-amber-50 text-amber-700 border border-amber-200" : "bg-indigo-50 text-indigo-700 border border-indigo-200"])}">${ssrInterpolate(item.type === "assignment" ? "📝 Tugas Harian" : "📘 Materi Modul")}</span><span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">${ssrInterpolate(item.classroom_name)}</span></div><span class="text-[11px] text-slate-400">${ssrInterpolate(item.created_at_formatted)}</span></div><div><div class="text-xs font-semibold text-indigo-600">${ssrInterpolate(item.subject_name)} • Oleh: ${ssrInterpolate(item.teacher_name)}</div><h3 class="text-base font-bold text-slate-900 mt-0.5">${ssrInterpolate(item.title)}</h3></div><p class="text-xs text-slate-600 leading-relaxed whitespace-pre-line">${ssrInterpolate(item.description || "Silakan pelajari modul dan kerjakan sesuai instruksi guru pengampu.")}</p>`);
					if (item.reference_url) _push(`<div class="pt-1"><a${ssrRenderAttr("href", item.reference_url)} target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 underline"> 🔗 Buka Lampiran / Tautan Modul Pembelajaran </a></div>`);
					else _push(`<!---->`);
					if (item.type === "assignment") _push(`<div class="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs"><div><span class="text-slate-500">Batas Pengumpulan: </span><span class="${ssrRenderClass(item.is_overdue ? "text-rose-600 font-bold" : "text-amber-700 font-semibold")}">${ssrInterpolate(item.due_date_formatted || "Fleksibel")}</span></div><span class="font-mono text-slate-500">Skor Maks: ${ssrInterpolate(item.max_score)}</span></div>`);
					else _push(`<!---->`);
					if (__props.studentProfile && item.type === "assignment" && item.my_submission) {
						_push(`<div class="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs space-y-1"><div class="flex items-center justify-between"><span class="font-bold text-emerald-800">✓ Sudah Dikumpulkan (${ssrInterpolate(item.my_submission.submitted_at_formatted)})</span>`);
						if (item.my_submission.score !== null) _push(`<span class="px-2 py-0.5 rounded bg-emerald-600 text-white font-black font-mono"> Nilai: ${ssrInterpolate(item.my_submission.score)}</span>`);
						else _push(`<span class="text-amber-700 font-semibold text-[11px]">Menunggu Penilaian Guru</span>`);
						_push(`</div>`);
						if (item.my_submission.teacher_feedback) _push(`<p class="text-slate-600 italic"> Catatan Guru: &quot;${ssrInterpolate(item.my_submission.teacher_feedback)}&quot; </p>`);
						else _push(`<!---->`);
						_push(`</div>`);
					} else _push(`<!---->`);
					_push(`</div><div class="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">`);
					if (__props.canManage) {
						_push(`<!--[-->`);
						if (item.type === "assignment") _push(`<button type="button" class="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-bold transition"> 📥 Jawaban Siswa (${ssrInterpolate(item.submissions_count)}) </button>`);
						else _push(`<span class="text-xs text-slate-400 font-medium">Materi Terpublikasi</span>`);
						_push(`<div class="flex items-center gap-1.5"><button type="button" class="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition"> Edit </button><button type="button" class="px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 text-xs font-semibold transition"> Hapus </button></div><!--]-->`);
					} else if (__props.studentProfile && item.type === "assignment") _push(`<button type="button" class="w-full py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm transition">${ssrInterpolate(item.my_submission ? "✏️ Perbarui Jawaban Tugas" : "📤 Kumpulkan Jawaban Tugas")}</button>`);
					else _push(`<!---->`);
					_push(`</div></div>`);
				});
				_push(`<!--]--></div></div>`);
			} else _push(`<!---->`);
			if (activeTab.value === "announcements") {
				_push(`<div class="space-y-4">`);
				if (__props.announcements.length === 0) _push(`<div class="bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-400 shadow-sm"> Belum ada pengumuman resmi sekolah yang dipublikasikan. </div>`);
				else _push(`<!---->`);
				_push(`<!--[-->`);
				ssrRenderList(__props.announcements, (ann) => {
					_push(`<div class="${ssrRenderClass(["rounded-2xl p-5 border shadow-sm space-y-3 transition", ann.is_pinned ? "bg-amber-50/50 border-amber-200" : "bg-white border-slate-200/80"])}"><div class="flex flex-wrap items-center justify-between gap-2"><div class="flex items-center gap-2">`);
					if (ann.is_pinned) _push(`<span class="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-amber-500 text-white"> 📌 Disematkan </span>`);
					else _push(`<!---->`);
					_push(`<span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-indigo-50 text-indigo-700 border border-indigo-200">${ssrInterpolate(ann.category)}</span><span class="px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase bg-slate-100 text-slate-700 border border-slate-200"> Target: ${ssrInterpolate(ann.target_audience.replace("_", " "))}</span></div><div class="flex items-center gap-2 text-xs text-slate-500"><span>Oleh: <strong class="text-slate-800 font-semibold">${ssrInterpolate(ann.author_name)}</strong> • ${ssrInterpolate(ann.created_at_formatted)}</span>`);
					if (__props.canManage) _push(`<!--[--><button type="button" class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold transition"> Edit </button><button type="button" class="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 font-semibold transition"> Hapus </button><!--]-->`);
					else _push(`<!---->`);
					_push(`</div></div><h3 class="text-base font-bold text-slate-900">${ssrInterpolate(ann.title)}</h3><p class="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line">${ssrInterpolate(ann.content)}</p></div>`);
				});
				_push(`<!--]--></div>`);
			} else _push(`<!---->`);
			_push(`</main></div>`);
			if (isMaterialModalOpen.value) {
				_push(`<div class="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4"><div class="bg-white border border-slate-200 rounded-2xl w-full max-w-lg p-6 space-y-4 shadow-xl text-slate-800"><div class="flex items-center justify-between border-b border-slate-100 pb-3"><h3 class="text-sm font-bold text-slate-900">${ssrInterpolate(editingMaterial.value ? "Edit Materi / Tugas Kelas" : "Terbitkan Materi / Tugas Kelas Baru")}</h3><button type="button" class="text-slate-400 hover:text-slate-600 font-bold">✕</button></div><form class="space-y-4"><div class="grid grid-cols-2 gap-3"><button type="button" class="${ssrRenderClass(["py-2 rounded-xl text-xs font-bold border transition", unref(materialForm).type === "material" ? "bg-indigo-600 border-indigo-600 text-white shadow-sm" : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"])}"> 📘 Materi Pembelajaran </button><button type="button" class="${ssrRenderClass(["py-2 rounded-xl text-xs font-bold border transition", unref(materialForm).type === "assignment" ? "bg-amber-600 border-amber-600 text-white shadow-sm" : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"])}"> 📝 Tugas Harian Kelas </button></div><div class="grid grid-cols-1 sm:grid-cols-2 gap-3"><div><label class="block text-xs font-semibold text-slate-700 mb-1">Rombel Kelas *</label><select required class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white">`);
				if (__props.classrooms.length === 0) _push(`<option value="" disabled${ssrIncludeBooleanAttr(Array.isArray(unref(materialForm).classroom_id) ? ssrLooseContain(unref(materialForm).classroom_id, "") : ssrLooseEqual(unref(materialForm).classroom_id, "")) ? " selected" : ""}>-- Tidak ada rombel kelas yang diajar --</option>`);
				else _push(`<!---->`);
				_push(`<!--[-->`);
				ssrRenderList(__props.classrooms, (c) => {
					_push(`<option${ssrRenderAttr("value", c.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(materialForm).classroom_id) ? ssrLooseContain(unref(materialForm).classroom_id, c.id) : ssrLooseEqual(unref(materialForm).classroom_id, c.id)) ? " selected" : ""}>${ssrInterpolate(c.name)}</option>`);
				});
				_push(`<!--]--></select></div><div><label class="block text-xs font-semibold text-slate-700 mb-1">Mata Pelajaran *</label><select required class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white">`);
				if (availableSubjectsForModal.value.length === 0) _push(`<option value="" disabled${ssrIncludeBooleanAttr(Array.isArray(unref(materialForm).subject_id) ? ssrLooseContain(unref(materialForm).subject_id, "") : ssrLooseEqual(unref(materialForm).subject_id, "")) ? " selected" : ""}>-- Tidak ada mata pelajaran yang diajar di kelas ini --</option>`);
				else _push(`<!---->`);
				_push(`<!--[-->`);
				ssrRenderList(availableSubjectsForModal.value, (s) => {
					_push(`<option${ssrRenderAttr("value", s.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(materialForm).subject_id) ? ssrLooseContain(unref(materialForm).subject_id, s.id) : ssrLooseEqual(unref(materialForm).subject_id, s.id)) ? " selected" : ""}>${ssrInterpolate(s.name)}</option>`);
				});
				_push(`<!--]--></select></div></div><div><label class="block text-xs font-semibold text-slate-700 mb-1">Judul Materi / Tugas *</label><input${ssrRenderAttr("value", unref(materialForm).title)} type="text" placeholder="Contoh: Modul Bab 3 - Arsitektur REST API &amp; Latihan Praktikum" required class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white"></div><div><label class="block text-xs font-semibold text-slate-700 mb-1">Uraian Materi / Instruksi Pengerjaan</label><textarea rows="3" placeholder="Tuliskan ringkasan materi atau langkah-langkah pengerjaan tugas..." class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white">${ssrInterpolate(unref(materialForm).description)}</textarea></div><div><label class="block text-xs font-semibold text-slate-700 mb-1">Tautan Modul / Video / Google Drive (Opsional)</label><input${ssrRenderAttr("value", unref(materialForm).reference_url)} type="text" placeholder="https://drive.google.com/..." class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white"></div>`);
				if (unref(materialForm).type === "assignment") _push(`<div class="grid grid-cols-2 gap-3"><div><label class="block text-xs font-semibold text-slate-700 mb-1">Batas Waktu Pengumpulan</label><input${ssrRenderAttr("value", unref(materialForm).due_date)} type="datetime-local" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white"></div><div><label class="block text-xs font-semibold text-slate-700 mb-1">Skor Maksimal</label><input${ssrRenderAttr("value", unref(materialForm).max_score)} type="number" min="10" max="100" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white"></div></div>`);
				else _push(`<!---->`);
				_push(`<div class="flex justify-end gap-2 pt-2 border-t border-slate-100"><button type="button" class="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 transition">Batal</button><button type="submit"${ssrIncludeBooleanAttr(unref(materialForm).processing) ? " disabled" : ""} class="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm transition">${ssrInterpolate(unref(materialForm).processing ? "Menyimpan..." : "Simpan & Publikasikan")}</button></div></form></div></div>`);
			} else _push(`<!---->`);
			if (isSubmitModalOpen.value && activeAssignment.value) _push(`<div class="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4"><div class="bg-white border border-slate-200 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-xl text-slate-800"><div class="flex items-center justify-between border-b border-slate-100 pb-3"><h3 class="text-sm font-bold text-slate-900">Kumpulkan Tugas: ${ssrInterpolate(activeAssignment.value.title)}</h3><button type="button" class="text-slate-400 hover:text-slate-600 font-bold">✕</button></div><form class="space-y-4"><div><label class="block text-xs font-semibold text-slate-700 mb-1">Jawaban Tertulis / Ringkasan Pengerjaan *</label><textarea rows="4" required placeholder="Tuliskan jawaban Anda di sini..." class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white">${ssrInterpolate(unref(submissionForm).answer_text)}</textarea></div><div><label class="block text-xs font-semibold text-slate-700 mb-1">Tautan Berkas Tugas / Repository / Google Drive (Opsional)</label><input${ssrRenderAttr("value", unref(submissionForm).attachment_url)} type="text" placeholder="https://..." class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white"></div><div class="flex justify-end gap-2 pt-2 border-t border-slate-100"><button type="button" class="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 transition">Batal</button><button type="submit"${ssrIncludeBooleanAttr(unref(submissionForm).processing) ? " disabled" : ""} class="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition">${ssrInterpolate(unref(submissionForm).processing ? "Mengirim..." : "Kirim Jawaban Tugas")}</button></div></form></div></div>`);
			else _push(`<!---->`);
			if (isGradingModalOpen.value && selectedMaterialForGrading.value) {
				_push(`<div class="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4"><div class="bg-white border border-slate-200 rounded-2xl w-full max-w-2xl p-6 space-y-4 shadow-xl max-h-[85vh] overflow-y-auto text-slate-800"><div class="flex items-center justify-between border-b border-slate-100 pb-3"><div><h3 class="text-sm font-bold text-slate-900">Jawaban Siswa: ${ssrInterpolate(selectedMaterialForGrading.value.title)}</h3><p class="text-xs text-slate-500">${ssrInterpolate(selectedMaterialForGrading.value.classroom_name)} • ${ssrInterpolate(selectedMaterialForGrading.value.subject_name)}</p></div><button type="button" class="text-slate-400 hover:text-slate-600 font-bold">✕</button></div>`);
				if (!selectedMaterialForGrading.value.submissions || selectedMaterialForGrading.value.submissions.length === 0) _push(`<div class="py-10 text-center text-xs text-slate-400"> Belum ada siswa yang mengumpulkan jawaban untuk tugas ini. </div>`);
				else {
					_push(`<div class="space-y-3"><!--[-->`);
					ssrRenderList(selectedMaterialForGrading.value.submissions, (sub) => {
						_push(`<div class="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs"><div class="flex items-center justify-between"><div><span class="font-bold text-slate-900">${ssrInterpolate(sub.student_name)}</span><span class="text-slate-500 ml-2">(NISN: ${ssrInterpolate(sub.student_nisn)})</span></div><div class="flex items-center gap-2"><span class="text-[11px] text-slate-400">${ssrInterpolate(sub.submitted_at_formatted)}</span>`);
						if (sub.score !== null) _push(`<span class="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold font-mono"> Nilai: ${ssrInterpolate(sub.score)}</span>`);
						else _push(`<!---->`);
						_push(`<button type="button" class="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold transition shadow-sm">${ssrInterpolate(sub.score !== null ? "Ubah Nilai" : "Beri Nilai")}</button></div></div><p class="text-slate-700 bg-white p-3 rounded-lg border border-slate-200 whitespace-pre-line">${ssrInterpolate(sub.answer_text)}</p>`);
						if (sub.attachment_url) _push(`<div><a${ssrRenderAttr("href", sub.attachment_url)} target="_blank" class="text-blue-600 hover:underline font-semibold"> 📎 Buka Lampiran Tugas Siswa </a></div>`);
						else _push(`<!---->`);
						if (activeSubmissionToGrade.value && activeSubmissionToGrade.value.id === sub.id) _push(`<form class="pt-3 mt-2 border-t border-slate-200 space-y-3"><div class="grid grid-cols-1 sm:grid-cols-3 gap-3"><div><label class="block text-[11px] font-semibold text-slate-700 mb-1">Nilai (0 - 100) *</label><input${ssrRenderAttr("value", unref(gradeForm).score)} type="number" min="0" max="100" required class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 font-mono focus:outline-none focus:border-indigo-500"></div><div class="sm:col-span-2"><label class="block text-[11px] font-semibold text-slate-700 mb-1">Umpan Balik / Komentar Guru</label><input${ssrRenderAttr("value", unref(gradeForm).teacher_feedback)} type="text" placeholder="Kerja bagus, pertahankan..." class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-500"></div></div><div class="flex items-center justify-between"><label class="flex items-center gap-2 text-xs text-slate-700 cursor-pointer"><input type="checkbox"${ssrIncludeBooleanAttr(Array.isArray(unref(gradeForm).sync_to_gradebook) ? ssrLooseContain(unref(gradeForm).sync_to_gradebook, null) : unref(gradeForm).sync_to_gradebook) ? " checked" : ""} class="rounded bg-white border-slate-300 text-emerald-600 focus:ring-emerald-500"><span>Sinkronkan otomatis ke Nilai Harian di Buku Nilai (Gradebook)</span></label><button type="submit"${ssrIncludeBooleanAttr(unref(gradeForm).processing) ? " disabled" : ""} class="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-sm transition"> Simpan Nilai </button></div></form>`);
						else _push(`<!---->`);
						_push(`</div>`);
					});
					_push(`<!--]--></div>`);
				}
				_push(`</div></div>`);
			} else _push(`<!---->`);
			if (isAnnouncementModalOpen.value) _push(`<div class="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4"><div class="bg-white border border-slate-200 rounded-2xl w-full max-w-lg p-6 space-y-4 shadow-xl text-slate-800"><div class="flex items-center justify-between border-b border-slate-100 pb-3"><h3 class="text-sm font-bold text-slate-900">${ssrInterpolate(editingAnnouncement.value ? "Edit Pengumuman Sekolah" : "Publikasikan Pengumuman Sekolah Baru")}</h3><button type="button" class="text-slate-400 hover:text-slate-600 font-bold">✕</button></div><form class="space-y-4"><div><label class="block text-xs font-semibold text-slate-700 mb-1">Judul Pengumuman *</label><input${ssrRenderAttr("value", unref(announcementForm).title)} type="text" required placeholder="Contoh: Jadwal Pelaksanaan Ujian Tengah Semester Ganjil" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white"></div><div class="grid grid-cols-2 gap-3"><div><label class="block text-xs font-semibold text-slate-700 mb-1">Kategori *</label><select class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white"><option value="akademik"${ssrIncludeBooleanAttr(Array.isArray(unref(announcementForm).category) ? ssrLooseContain(unref(announcementForm).category, "akademik") : ssrLooseEqual(unref(announcementForm).category, "akademik")) ? " selected" : ""}>Akademik</option><option value="keuangan"${ssrIncludeBooleanAttr(Array.isArray(unref(announcementForm).category) ? ssrLooseContain(unref(announcementForm).category, "keuangan") : ssrLooseEqual(unref(announcementForm).category, "keuangan")) ? " selected" : ""}>Keuangan &amp; SPP</option><option value="kegiatan"${ssrIncludeBooleanAttr(Array.isArray(unref(announcementForm).category) ? ssrLooseContain(unref(announcementForm).category, "kegiatan") : ssrLooseEqual(unref(announcementForm).category, "kegiatan")) ? " selected" : ""}>Kegiatan &amp; Ekskul</option><option value="penting"${ssrIncludeBooleanAttr(Array.isArray(unref(announcementForm).category) ? ssrLooseContain(unref(announcementForm).category, "penting") : ssrLooseEqual(unref(announcementForm).category, "penting")) ? " selected" : ""}>Informasi Penting</option></select></div><div><label class="block text-xs font-semibold text-slate-700 mb-1">Target Pembaca *</label><select class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white"><option value="semua"${ssrIncludeBooleanAttr(Array.isArray(unref(announcementForm).target_audience) ? ssrLooseContain(unref(announcementForm).target_audience, "semua") : ssrLooseEqual(unref(announcementForm).target_audience, "semua")) ? " selected" : ""}>Seluruh Warga Sekolah</option><option value="siswa"${ssrIncludeBooleanAttr(Array.isArray(unref(announcementForm).target_audience) ? ssrLooseContain(unref(announcementForm).target_audience, "siswa") : ssrLooseEqual(unref(announcementForm).target_audience, "siswa")) ? " selected" : ""}>Khusus Siswa</option><option value="guru"${ssrIncludeBooleanAttr(Array.isArray(unref(announcementForm).target_audience) ? ssrLooseContain(unref(announcementForm).target_audience, "guru") : ssrLooseEqual(unref(announcementForm).target_audience, "guru")) ? " selected" : ""}>Khusus Dewan Guru</option><option value="orang_tua"${ssrIncludeBooleanAttr(Array.isArray(unref(announcementForm).target_audience) ? ssrLooseContain(unref(announcementForm).target_audience, "orang_tua") : ssrLooseEqual(unref(announcementForm).target_audience, "orang_tua")) ? " selected" : ""}>Khusus Orang Tua / Wali</option></select></div></div><div><label class="block text-xs font-semibold text-slate-700 mb-1">Isi Pengumuman *</label><textarea rows="4" required placeholder="Tuliskan isi pengumuman lengkap..." class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white">${ssrInterpolate(unref(announcementForm).content)}</textarea></div><label class="flex items-center gap-2 text-xs text-slate-700 cursor-pointer"><input type="checkbox"${ssrIncludeBooleanAttr(Array.isArray(unref(announcementForm).is_pinned) ? ssrLooseContain(unref(announcementForm).is_pinned, null) : unref(announcementForm).is_pinned) ? " checked" : ""} class="rounded bg-white border-slate-300 text-amber-500 focus:ring-amber-500"><span>📌 Sematkan di bagian paling atas papan pengumuman</span></label><div class="flex justify-end gap-2 pt-2 border-t border-slate-100"><button type="button" class="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 transition">Batal</button><button type="submit"${ssrIncludeBooleanAttr(unref(announcementForm).processing) ? " disabled" : ""} class="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-sm transition">${ssrInterpolate(unref(announcementForm).processing ? "Mempublikasikan..." : "Publikasikan Pengumuman")}</button></div></form></div></div>`);
			else _push(`<!---->`);
			_push(`</div><!--]-->`);
		};
	}
};
var _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Academic/Learning/Index.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
