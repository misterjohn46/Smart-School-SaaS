import { Fragment, computed, createBlock, createCommentVNode, createTextVNode, createVNode, onMounted, openBlock, ref, renderList, toDisplayString, unref, useSSRContext, vModelRadio, vModelSelect, vModelText, withCtx, withDirectives, withModifiers } from "vue";
import { ssrIncludeBooleanAttr, ssrInterpolate, ssrLooseContain, ssrLooseEqual, ssrRenderAttr, ssrRenderClass, ssrRenderComponent, ssrRenderList } from "vue/server-renderer";
import { t as _sfc_main$1 } from "./AuthenticatedLayout-BjtEgjPw.js";
import { Head, Link, useForm, usePage } from "@inertiajs/vue3";
// resources/js/Pages/Meetings/Show.vue
var _sfc_main = {
	__name: "Show",
	__ssrInlineRender: true,
	props: {
		meeting: Object,
		currentUser: Object,
		userAttendance: Object,
		teachers: Array,
		attendancesStats: Object
	},
	setup(__props) {
		const props = __props;
		const page = usePage();
		const canManageMeeting = computed(() => Boolean(page.props.auth?.user?.isAdmin));
		const params = typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
		const initialTab = params?.get("tab") || (canManageMeeting.value ? "notes" : "attendances");
		const activeTab = ref(initialTab);
		onMounted(() => {
			if (params?.get("sign") === "1") openSignatureModal();
		});
		const notesForm = useForm({
			notes: props.meeting.notes || "",
			decisions: props.meeting.decisions || "",
			status: props.meeting.status || "scheduled",
			action_items: props.meeting.action_items ? [...props.meeting.action_items] : []
		});
		const addActionItem = () => {
			notesForm.action_items.push({
				task: "",
				pic: "",
				due_date: "",
				is_done: false
			});
		};
		const removeActionItem = (index) => {
			notesForm.action_items.splice(index, 1);
		};
		const submitNotes = () => {
			notesForm.put(route("academic.meetings.notes", props.meeting.id));
		};
		const isSignatureModalOpen = ref(false);
		const signatureCanvas = ref(null);
		const isDrawing = ref(false);
		const hasDrawn = ref(false);
		const signForm = useForm({
			status: props.userAttendance?.status || "hadir",
			notes: props.userAttendance?.notes || "",
			signature: null
		});
		const openSignatureModal = () => {
			signForm.status = props.userAttendance?.status || "hadir";
			signForm.notes = props.userAttendance?.notes || "";
			isSignatureModalOpen.value = true;
			hasDrawn.value = false;
			setTimeout(() => {
				initCanvas();
			}, 150);
		};
		const initCanvas = () => {
			const canvas = signatureCanvas.value;
			if (!canvas) return;
			const ctx = canvas.getContext("2d");
			ctx.lineWidth = 2.5;
			ctx.lineCap = "round";
			ctx.lineJoin = "round";
			ctx.strokeStyle = "#0f172a";
			clearCanvas();
		};
		const clearCanvas = () => {
			const canvas = signatureCanvas.value;
			if (!canvas) return;
			canvas.getContext("2d").clearRect(0, 0, canvas.width, canvas.height);
			hasDrawn.value = false;
		};
		const startDrawing = (e) => {
			isDrawing.value = true;
			hasDrawn.value = true;
			draw(e);
		};
		const stopDrawing = () => {
			isDrawing.value = false;
			const canvas = signatureCanvas.value;
			if (canvas) canvas.getContext("2d").beginPath();
		};
		const getPos = (e) => {
			const rect = signatureCanvas.value.getBoundingClientRect();
			if (e.touches && e.touches.length > 0) return {
				x: e.touches[0].clientX - rect.left,
				y: e.touches[0].clientY - rect.top
			};
			return {
				x: e.clientX - rect.left,
				y: e.clientY - rect.top
			};
		};
		const draw = (e) => {
			if (!isDrawing.value) return;
			const ctx = signatureCanvas.value.getContext("2d");
			const pos = getPos(e);
			ctx.lineTo(pos.x, pos.y);
			ctx.stroke();
			ctx.beginPath();
			ctx.moveTo(pos.x, pos.y);
		};
		const submitSignature = () => {
			if (signForm.status === "hadir" && !hasDrawn.value && !props.userAttendance?.signature) {
				alert("Mohon bubuhkan tanda tangan Anda pada bidang kanvas.");
				return;
			}
			if (signatureCanvas.value && hasDrawn.value) signForm.signature = signatureCanvas.value.toDataURL("image/png");
			signForm.post(route("academic.meetings.sign", props.meeting.id), { onSuccess: () => isSignatureModalOpen.value = false });
		};
		const isWaModalOpen = ref(false);
		const waText = ref("");
		const waUrl = ref("");
		const openWaModal = async () => {
			try {
				const data = await (await fetch(route("academic.meetings.wa-text", props.meeting.id))).json();
				waText.value = data.text;
				waUrl.value = data.wa_url;
				isWaModalOpen.value = true;
			} catch (e) {
				alert("Gagal mengambil format teks WhatsApp");
			}
		};
		const copyWaText = () => {
			navigator.clipboard.writeText(waText.value);
			alert("Teks undangan rapat berhasil disalin ke clipboard!");
		};
		const isGuestSignModalOpen = ref(false);
		const guestSignCanvas = ref(null);
		const isGuestDrawing = ref(false);
		const hasGuestDrawn = ref(false);
		const guestSignForm = useForm({
			attendance_id: "",
			participant_name: "",
			participant_role: "Orang Tua / Wali Murid",
			status: "hadir",
			notes: "",
			signature: null
		});
		const openGuestSignModal = (presetAttendance = null) => {
			guestSignForm.reset();
			guestSignForm.clearErrors();
			guestSignForm.status = "hadir";
			if (presetAttendance) {
				guestSignForm.attendance_id = presetAttendance.id;
				guestSignForm.participant_name = presetAttendance.participant_name;
				guestSignForm.participant_role = presetAttendance.participant_role || "Orang Tua / Wali Murid";
			} else guestSignForm.participant_role = props.meeting.meeting_type === "wali_murid" ? "Orang Tua / Wali Murid" : "Tamu / Undangan";
			hasGuestDrawn.value = false;
			isGuestSignModalOpen.value = true;
			setTimeout(() => {
				initGuestCanvas();
			}, 150);
		};
		const onSelectExistingAttendance = () => {
			const found = (props.meeting.attendances || []).find((a) => Number(a.id) === Number(guestSignForm.attendance_id));
			if (found) {
				guestSignForm.participant_name = found.participant_name;
				guestSignForm.participant_role = found.participant_role || "Peserta";
			}
		};
		const initGuestCanvas = () => {
			const canvas = guestSignCanvas.value;
			if (!canvas) return;
			const ctx = canvas.getContext("2d");
			ctx.lineWidth = 2.5;
			ctx.lineCap = "round";
			ctx.lineJoin = "round";
			ctx.strokeStyle = "#0f172a";
			clearGuestCanvas();
		};
		const clearGuestCanvas = () => {
			const canvas = guestSignCanvas.value;
			if (!canvas) return;
			canvas.getContext("2d").clearRect(0, 0, canvas.width, canvas.height);
			hasGuestDrawn.value = false;
		};
		const getGuestPos = (e) => {
			const canvas = guestSignCanvas.value;
			const rect = canvas.getBoundingClientRect();
			const scaleX = canvas.width / rect.width;
			const scaleY = canvas.height / rect.height;
			if (e.touches && e.touches.length > 0) return {
				x: (e.touches[0].clientX - rect.left) * scaleX,
				y: (e.touches[0].clientY - rect.top) * scaleY
			};
			return {
				x: (e.clientX - rect.left) * scaleX,
				y: (e.clientY - rect.top) * scaleY
			};
		};
		const startGuestDrawing = (e) => {
			isGuestDrawing.value = true;
			hasGuestDrawn.value = true;
			drawGuest(e);
		};
		const stopGuestDrawing = () => {
			isGuestDrawing.value = false;
			const canvas = guestSignCanvas.value;
			if (canvas) canvas.getContext("2d").beginPath();
		};
		const drawGuest = (e) => {
			if (!isGuestDrawing.value) return;
			const ctx = guestSignCanvas.value.getContext("2d");
			const pos = getGuestPos(e);
			ctx.lineTo(pos.x, pos.y);
			ctx.stroke();
			ctx.beginPath();
			ctx.moveTo(pos.x, pos.y);
		};
		const submitGuestSign = () => {
			if (guestSignForm.status === "hadir" && !hasGuestDrawn.value) {
				alert("Mohon bubuhkan tanda tangan peserta pada kotak kanvas.");
				return;
			}
			if (guestSignCanvas.value && hasGuestDrawn.value) guestSignForm.signature = guestSignCanvas.value.toDataURL("image/png");
			guestSignForm.post(route("academic.meetings.sign-participant", props.meeting.id), {
				preserveScroll: true,
				onSuccess: () => {
					isGuestSignModalOpen.value = false;
				}
			});
		};
		const isAddParticipantModalOpen = ref(false);
		const participantForm = useForm({
			user_id: "",
			participant_name: "",
			participant_role: "Guru Pengajar",
			status: "hadir"
		});
		const onTeacherSelect = () => {
			const t = props.teachers.find((item) => item.id === participantForm.user_id);
			if (t) participantForm.participant_name = t.name;
		};
		const submitAddParticipant = () => {
			participantForm.post(route("academic.meetings.participants.store", props.meeting.id), { onSuccess: () => {
				isAddParticipantModalOpen.value = false;
				participantForm.reset();
			} });
		};
		const photoInput = ref(null);
		const uploadPhoto = (e) => {
			const file = e.target.files[0];
			if (!file) return;
			useForm({ photo: file }).post(route("academic.meetings.photos.store", props.meeting.id), { forceFormData: true });
		};
		const isUploadModalOpen = ref(false);
		const uploadForm = useForm({
			title: "",
			file: null
		});
		const submitUploadAttachment = () => {
			uploadForm.post(route("academic.meetings.attachments.store", props.meeting.id), {
				forceFormData: true,
				onSuccess: () => {
					isUploadModalOpen.value = false;
					uploadForm.reset();
				}
			});
		};
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push(ssrRenderComponent(unref(Head), { title: `Ruang Rapat - ${__props.meeting.title}` }, null, _parent));
			_push(ssrRenderComponent(_sfc_main$1, { "section-title": "Operasional Sekolah" }, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(`<div class="p-4 sm:p-8 max-w-7xl w-full min-w-0 mx-auto space-y-6"${_scopeId}><div class="flex flex-wrap items-center justify-between gap-2"${_scopeId}>`);
						_push(ssrRenderComponent(unref(Link), {
							href: canManageMeeting.value ? _ctx.route("academic.meetings.index") : _ctx.route("dashboard"),
							class: "text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors flex items-center gap-1.5"
						}, {
							default: withCtx((_, _push, _parent, _scopeId) => {
								if (_push) _push(`<span${_scopeId}>←</span> ${ssrInterpolate(canManageMeeting.value ? "Kembali ke Daftar Rapat" : "Kembali ke Dashboard")}`);
								else return [createVNode("span", null, "←"), createTextVNode(" " + toDisplayString(canManageMeeting.value ? "Kembali ke Daftar Rapat" : "Kembali ke Dashboard"), 1)];
							}),
							_: 1
						}, _parent, _scopeId));
						_push(`<span class="text-[11px] font-mono font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 px-3 py-1 rounded-full"${_scopeId}> No. BAP: ${ssrInterpolate(__props.meeting.meeting_number)}</span></div><div class="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-6"${_scopeId}><div class="space-y-2 max-w-3xl"${_scopeId}><div class="flex flex-wrap items-center gap-2"${_scopeId}><span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-100"${_scopeId}>${ssrInterpolate(__props.meeting.type_label)}</span><span class="${ssrRenderClass(["px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider", __props.meeting.status === "completed" ? "bg-emerald-100 text-emerald-800" : __props.meeting.status === "ongoing" ? "bg-amber-100 text-amber-800 animate-pulse" : __props.meeting.status === "cancelled" ? "bg-rose-100 text-rose-800" : "bg-blue-100 text-blue-800"])}"${_scopeId}>${ssrInterpolate(__props.meeting.status === "completed" ? "Selesai (BAP Terbit)" : __props.meeting.status)}</span></div><h1 class="text-xl sm:text-2xl font-black text-slate-900 tracking-tight leading-snug"${_scopeId}>${ssrInterpolate(__props.meeting.title)}</h1><div class="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-500 pt-1"${_scopeId}><div class="flex items-center gap-1"${_scopeId}><span${_scopeId}>📅</span><span class="font-bold text-slate-700"${_scopeId}>${ssrInterpolate(new Date(__props.meeting.meeting_date).toLocaleDateString("id-ID", {
							weekday: "long",
							year: "numeric",
							month: "long",
							day: "numeric"
						}))}</span></div><div class="flex items-center gap-1"${_scopeId}><span${_scopeId}>⏰</span><span${_scopeId}>${ssrInterpolate(__props.meeting.start_time)} WIB ${ssrInterpolate(__props.meeting.end_time ? `s/d ${__props.meeting.end_time} WIB` : "")}</span></div><div class="flex items-center gap-1"${_scopeId}><span${_scopeId}>📍</span><span class="font-semibold text-slate-700"${_scopeId}>${ssrInterpolate(__props.meeting.location)}</span></div><div class="flex items-center gap-1"${_scopeId}><span${_scopeId}>👤</span><span${_scopeId}>Pimpinan: <strong${_scopeId}>${ssrInterpolate(__props.meeting.leader_name || __props.meeting.leader_user?.name || "Kepala Sekolah")}</strong></span></div></div></div><div class="flex flex-wrap items-center gap-2.5 self-start lg:self-auto"${_scopeId}><button class="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black shadow-md shadow-emerald-600/20 transition-all flex items-center gap-1.5"${_scopeId}><span${_scopeId}>✍️</span> Presensi &amp; TTD Saya </button>`);
						if (canManageMeeting.value) _push(`<button class="px-4 py-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5" title="Siarkan Undangan WhatsApp"${_scopeId}><span${_scopeId}>📲</span> Broadcast WA </button>`);
						else _push(`<!---->`);
						_push(`<a${ssrRenderAttr("href", _ctx.route("academic.meetings.invitation-pdf", __props.meeting.id))} target="_blank" class="px-4 py-2.5 bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5" title="Unduh Surat Undangan Rapat Resmi PDF"${_scopeId}><span${_scopeId}>✉️</span> Undangan PDF </a><a${ssrRenderAttr("href", _ctx.route("academic.meetings.bap-pdf", __props.meeting.id))} target="_blank" class="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black shadow-md shadow-indigo-600/20 transition-all flex items-center gap-1.5" title="Unduh Berita Acara Rapat PDF"${_scopeId}><span${_scopeId}>🖨️</span> Unduh BAP PDF </a></div></div><div class="flex border-b border-slate-200"${_scopeId}>`);
						if (canManageMeeting.value) _push(`<button class="${ssrRenderClass(["px-5 py-3 text-xs font-bold flex items-center gap-2 border-b-2 transition-all", activeTab.value === "notes" ? "border-indigo-600 text-indigo-600 bg-indigo-50/40 rounded-t-xl" : "border-transparent text-slate-500 hover:text-slate-800"])}"${_scopeId}><span${_scopeId}>📝</span> Notulen, Keputusan &amp; Tindak Lanjut </button>`);
						else _push(`<!---->`);
						_push(`<button class="${ssrRenderClass(["px-5 py-3 text-xs font-bold flex items-center gap-2 border-b-2 transition-all", activeTab.value === "attendances" ? "border-indigo-600 text-indigo-600 bg-indigo-50/40 rounded-t-xl" : "border-transparent text-slate-500 hover:text-slate-800"])}"${_scopeId}><span${_scopeId}>👥</span> Lembar Presensi &amp; Tanda Tangan (${ssrInterpolate(__props.attendancesStats.total)}) </button><button class="${ssrRenderClass(["px-5 py-3 text-xs font-bold flex items-center gap-2 border-b-2 transition-all", activeTab.value === "media" ? "border-indigo-600 text-indigo-600 bg-indigo-50/40 rounded-t-xl" : "border-transparent text-slate-500 hover:text-slate-800"])}"${_scopeId}><span${_scopeId}>📸</span> Dokumentasi &amp; Materi Lampiran (${ssrInterpolate((__props.meeting.photos?.length || 0) + (__props.meeting.attachments?.length || 0))}) </button></div>`);
						if (activeTab.value === "notes") {
							_push(`<div class="space-y-6"${_scopeId}><form class="space-y-6"${_scopeId}><div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4"${_scopeId}><div${_scopeId}><span class="text-xs font-bold text-slate-800 block"${_scopeId}>Status Pelaksanaan Rapat</span><span class="text-[11px] text-slate-400"${_scopeId}>Ubah status menjadi &#39;Selesai&#39; untuk meresmikan Berita Acara (BAP).</span></div><select class="px-4 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"${_scopeId}><option value="scheduled"${ssrIncludeBooleanAttr(Array.isArray(unref(notesForm).status) ? ssrLooseContain(unref(notesForm).status, "scheduled") : ssrLooseEqual(unref(notesForm).status, "scheduled")) ? " selected" : ""}${_scopeId}>Terjadwal</option><option value="ongoing"${ssrIncludeBooleanAttr(Array.isArray(unref(notesForm).status) ? ssrLooseContain(unref(notesForm).status, "ongoing") : ssrLooseEqual(unref(notesForm).status, "ongoing")) ? " selected" : ""}${_scopeId}>Sedang Berlangsung</option><option value="completed"${ssrIncludeBooleanAttr(Array.isArray(unref(notesForm).status) ? ssrLooseContain(unref(notesForm).status, "completed") : ssrLooseEqual(unref(notesForm).status, "completed")) ? " selected" : ""}${_scopeId}>Selesai (Resmikan BAP)</option><option value="cancelled"${ssrIncludeBooleanAttr(Array.isArray(unref(notesForm).status) ? ssrLooseContain(unref(notesForm).status, "cancelled") : ssrLooseEqual(unref(notesForm).status, "cancelled")) ? " selected" : ""}${_scopeId}>Dibatalkan</option></select></div><div class="grid grid-cols-1 lg:grid-cols-2 gap-6"${_scopeId}><div class="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-3"${_scopeId}><h3 class="font-black text-slate-900 text-sm flex items-center gap-2"${_scopeId}><span${_scopeId}>📖</span> Pokok Agenda &amp; Pembahasan </h3><div class="p-4 bg-slate-50 border border-slate-200 rounded-2xl text-xs text-slate-700 whitespace-pre-line leading-relaxed"${_scopeId}>${ssrInterpolate(__props.meeting.agenda || "Tidak ada catatan agenda spesifik.")}</div></div><div class="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-3"${_scopeId}><h3 class="font-black text-slate-900 text-sm flex items-center gap-2"${_scopeId}><span${_scopeId}>✍️</span> Notulen / Jalannya Rapat Real-Time </h3><textarea rows="8" placeholder="Notulis mencatat jalannya rapat, pertanyaan peserta, respon pimpinan, dan poin penting..." class="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-2xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden leading-relaxed"${_scopeId}>${ssrInterpolate(unref(notesForm).notes)}</textarea></div></div><div class="bg-white p-6 rounded-3xl border border-emerald-200 shadow-xs space-y-3"${_scopeId}><div class="flex items-center justify-between"${_scopeId}><h3 class="font-black text-emerald-950 text-sm flex items-center gap-2"${_scopeId}><span${_scopeId}>🎯</span> Kesimpulan &amp; Keputusan Resmi Rapat </h3><span class="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200"${_scopeId}> Masuk ke Lembar BAP Resmi </span></div><textarea rows="4" placeholder="Tuliskan butir-butir keputusan yang disepakati bersama dalam forum rapat..." class="w-full px-4 py-3 bg-emerald-50/30 border border-emerald-300 rounded-2xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-hidden leading-relaxed"${_scopeId}>${ssrInterpolate(unref(notesForm).decisions)}</textarea></div><div class="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4"${_scopeId}><div class="flex items-center justify-between"${_scopeId}><div${_scopeId}><h3 class="font-black text-slate-900 text-sm flex items-center gap-2"${_scopeId}><span${_scopeId}>🚀</span> Tindak Lanjut &amp; Penanggung Jawab (*Action Items &amp; PIC*) </h3><p class="text-xs text-slate-400 mt-0.5"${_scopeId}>Pantau tugas dan PIC yang harus menindaklanjuti keputusan rapat.</p></div><button type="button" class="px-3.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-xs font-bold transition-colors flex items-center gap-1"${_scopeId}><span${_scopeId}>+</span> Tambah Tugas (PIC) </button></div>`);
							if (unref(notesForm).action_items.length === 0) _push(`<div class="text-center py-6 text-xs text-slate-400 bg-slate-50 rounded-2xl border border-dashed border-slate-200"${_scopeId}> Belum ada action item tindak lanjut. Klik <strong${_scopeId}>+ Tambah Tugas (PIC)</strong> untuk menambahkan. </div>`);
							else {
								_push(`<div class="space-y-3"${_scopeId}><!--[-->`);
								ssrRenderList(unref(notesForm).action_items, (item, idx) => {
									_push(`<div class="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col sm:flex-row items-center gap-3 text-xs"${_scopeId}><div class="flex-1 w-full sm:w-auto"${_scopeId}><label class="block text-[10px] font-bold text-slate-500 uppercase mb-1"${_scopeId}>Rincian Tugas</label><input${ssrRenderAttr("value", item.task)} type="text" placeholder="Contoh: Cetak kisi-kisi dan distribusi naskah soal" required class="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-xl text-xs"${_scopeId}></div><div class="w-full sm:w-48"${_scopeId}><label class="block text-[10px] font-bold text-slate-500 uppercase mb-1"${_scopeId}>Penanggung Jawab (PIC)</label><input${ssrRenderAttr("value", item.pic)} type="text" placeholder="Nama Guru / Staf" required class="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-xl text-xs font-bold"${_scopeId}></div><div class="w-full sm:w-36"${_scopeId}><label class="block text-[10px] font-bold text-slate-500 uppercase mb-1"${_scopeId}>Tenggat Waktu</label><input${ssrRenderAttr("value", item.due_date)} type="date" class="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-xl text-xs"${_scopeId}></div><button type="button" class="p-2 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-xl mt-4 sm:mt-5" title="Hapus"${_scopeId}> 🗑️ </button></div>`);
								});
								_push(`<!--]--></div>`);
							}
							_push(`</div><div class="flex justify-end pt-2"${_scopeId}><button type="submit"${ssrIncludeBooleanAttr(unref(notesForm).processing) ? " disabled" : ""} class="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-2xl text-xs font-black shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-2"${_scopeId}><span${_scopeId}>💾</span> ${ssrInterpolate(unref(notesForm).processing ? "Menyimpan Notulen..." : "Simpan Notulen & Keputusan")}</button></div></form></div>`);
						} else _push(`<!---->`);
						if (activeTab.value === "attendances") {
							_push(`<div class="space-y-4"${_scopeId}><div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4"${_scopeId}><div class="flex flex-wrap items-center gap-4 text-xs font-bold"${_scopeId}><span class="text-slate-600"${_scopeId}>Total: ${ssrInterpolate(__props.attendancesStats.total)} Peserta</span><span class="text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200"${_scopeId}>✓ Hadir: ${ssrInterpolate(__props.attendancesStats.hadir)}</span><span class="text-amber-700 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200"${_scopeId}>Izin: ${ssrInterpolate(__props.attendancesStats.izin)}</span><span class="text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-200"${_scopeId}>Sakit: ${ssrInterpolate(__props.attendancesStats.sakit)}</span><span class="text-purple-700 bg-purple-50 px-2.5 py-1 rounded-lg border border-purple-200"${_scopeId}>✍️ Sudah TTD: ${ssrInterpolate(__props.attendancesStats.signed)}</span></div><div class="flex flex-wrap items-center gap-2"${_scopeId}><button type="button" class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-xs"${_scopeId}><span${_scopeId}>✍️</span> Meja Registrasi / TTD Wali Murid </button><button class="px-4 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5"${_scopeId}><span${_scopeId}>+</span> Tambah Peserta Manual </button></div></div><div class="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs"${_scopeId}><div class="overflow-x-auto"${_scopeId}><table class="w-full text-left text-xs text-slate-600"${_scopeId}><thead class="bg-slate-50 text-slate-700 font-bold uppercase text-[10px] tracking-wider border-b border-slate-100"${_scopeId}><tr${_scopeId}><th class="px-5 py-3"${_scopeId}>No</th><th class="px-5 py-3"${_scopeId}>Nama Peserta Rapat</th><th class="px-5 py-3"${_scopeId}>Peran / Jabatan</th><th class="px-5 py-3 text-center"${_scopeId}>Status Kehadiran</th><th class="px-5 py-3 text-center"${_scopeId}>Waktu Presensi</th><th class="px-5 py-3 text-center"${_scopeId}>Tanda Tangan Digital</th></tr></thead><tbody class="divide-y divide-slate-100"${_scopeId}><!--[-->`);
							ssrRenderList(__props.meeting.attendances, (att, idx) => {
								_push(`<tr class="hover:bg-slate-50/70 transition-colors"${_scopeId}><td class="px-5 py-3.5 text-center font-bold text-slate-400"${_scopeId}>${ssrInterpolate(idx + 1)}</td><td class="px-5 py-3.5"${_scopeId}><div class="font-bold text-slate-900 text-sm"${_scopeId}>${ssrInterpolate(att.participant_name)}</div>`);
								if (att.notes) _push(`<div class="text-[11px] text-amber-700 italic"${_scopeId}>&quot;${ssrInterpolate(att.notes)}&quot;</div>`);
								else _push(`<!---->`);
								_push(`</td><td class="px-5 py-3.5 font-medium text-slate-700"${_scopeId}>${ssrInterpolate(att.participant_role || "Peserta Rapat")}</td><td class="px-5 py-3.5 text-center"${_scopeId}><span class="${ssrRenderClass(["px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider", att.status === "hadir" ? "bg-emerald-100 text-emerald-800" : att.status === "izin" ? "bg-amber-100 text-amber-800" : att.status === "sakit" ? "bg-blue-100 text-blue-800" : "bg-rose-100 text-rose-800"])}"${_scopeId}>${ssrInterpolate(att.status)}</span></td><td class="px-5 py-3.5 text-center font-mono text-[11px] text-slate-500"${_scopeId}>${ssrInterpolate(att.signed_at ? new Date(att.signed_at).toLocaleTimeString("id-ID", {
									hour: "2-digit",
									minute: "2-digit"
								}) + " WIB" : "-")}</td><td class="px-5 py-3.5 text-center"${_scopeId}>`);
								if (att.signature) _push(`<div class="inline-block p-1 bg-white border border-slate-200 rounded-lg shadow-2xs"${_scopeId}><img${ssrRenderAttr("src", att.signature)} alt="TTD" class="h-8 max-w-[120px] object-contain mx-auto"${_scopeId}></div>`);
								else _push(`<span class="text-[11px] text-slate-400 italic"${_scopeId}>Belum Tanda Tangan</span>`);
								_push(`</td></tr>`);
							});
							_push(`<!--]-->`);
							if (__props.meeting.attendances.length === 0) _push(`<tr${_scopeId}><td colspan="6" class="text-center py-8 text-slate-400 text-xs"${_scopeId}>Belum ada peserta yang terdaftar pada rapat ini.</td></tr>`);
							else _push(`<!---->`);
							_push(`</tbody></table></div></div></div>`);
						} else _push(`<!---->`);
						if (activeTab.value === "media") {
							_push(`<div class="space-y-6"${_scopeId}><div class="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4"${_scopeId}><div class="flex items-center justify-between"${_scopeId}><div${_scopeId}><h3 class="font-black text-slate-900 text-sm flex items-center gap-2"${_scopeId}><span${_scopeId}>📸</span> Galeri Dokumentasi Foto Rapat </h3><p class="text-xs text-slate-400 mt-0.5"${_scopeId}>Unggah foto suasana jalannya rapat untuk arsip visual sekolah.</p></div><div${_scopeId}><input type="file" accept="image/*" class="hidden"${_scopeId}><button class="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5"${_scopeId}><span${_scopeId}>+</span> Unggah Foto </button></div></div>`);
							if (!__props.meeting.photos || __props.meeting.photos.length === 0) _push(`<div class="text-center py-8 bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-xs text-slate-400"${_scopeId}> Belum ada dokumentasi foto yang diunggah. </div>`);
							else {
								_push(`<div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4"${_scopeId}><!--[-->`);
								ssrRenderList(__props.meeting.photos, (photo, pIdx) => {
									_push(`<div class="group relative rounded-2xl overflow-hidden border border-slate-200 aspect-video bg-slate-100"${_scopeId}><img${ssrRenderAttr("src", _ctx.route("academic.meetings.media", {
										id: __props.meeting.id,
										type: "photo",
										index: pIdx
									}))} alt="Dokumentasi" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"${_scopeId}><a${ssrRenderAttr("href", _ctx.route("academic.meetings.media", {
										id: __props.meeting.id,
										type: "photo",
										index: pIdx
									}))} target="_blank" class="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-bold"${_scopeId}> Perbesar ↗ </a></div>`);
								});
								_push(`<!--]--></div>`);
							}
							_push(`</div><div class="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4"${_scopeId}><div class="flex items-center justify-between"${_scopeId}><div${_scopeId}><h3 class="font-black text-slate-900 text-sm flex items-center gap-2"${_scopeId}><span${_scopeId}>📁</span> Berkas Materi &amp; Lampiran Presentasi (PDF / PPT) </h3><p class="text-xs text-slate-400 mt-0.5"${_scopeId}>Materi tayang, modul, atau dokumen pendukung agenda rapat.</p></div><button class="px-4 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5"${_scopeId}><span${_scopeId}>+</span> Unggah Berkas Materi </button></div>`);
							if (!__props.meeting.attachments || __props.meeting.attachments.length === 0) _push(`<div class="text-center py-8 bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-xs text-slate-400"${_scopeId}> Belum ada lampiran berkas materi presentasi. </div>`);
							else {
								_push(`<div class="grid grid-cols-1 sm:grid-cols-2 gap-3"${_scopeId}><!--[-->`);
								ssrRenderList(__props.meeting.attachments, (att, aIdx) => {
									_push(`<div class="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between gap-3 text-xs"${_scopeId}><div class="flex items-center gap-3"${_scopeId}><span class="text-2xl"${_scopeId}>📄</span><div${_scopeId}><h4 class="font-bold text-slate-900"${_scopeId}>${ssrInterpolate(att.title)}</h4><span class="text-[11px] text-slate-400 block"${_scopeId}>${ssrInterpolate(att.name)} (${ssrInterpolate(att.size)}) — ${ssrInterpolate(att.uploaded_at)}</span></div></div><a${ssrRenderAttr("href", _ctx.route("academic.meetings.media", {
										id: __props.meeting.id,
										type: "attachment",
										index: aIdx
									}))} target="_blank" class="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 rounded-xl text-xs font-bold text-slate-700 shadow-2xs"${_scopeId}> Unduh ↓ </a></div>`);
								});
								_push(`<!--]--></div>`);
							}
							_push(`</div></div>`);
						} else _push(`<!---->`);
						_push(`</div>`);
						if (isSignatureModalOpen.value) {
							_push(`<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"${_scopeId}><div class="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150"${_scopeId}><div class="flex items-center justify-between border-b border-slate-100 pb-3"${_scopeId}><h3 class="font-extrabold text-slate-900 text-base"${_scopeId}>Presensi &amp; Tanda Tangan Digital</h3><button class="text-slate-400 hover:text-slate-600"${_scopeId}>✕</button></div><div class="bg-slate-50 p-3 rounded-2xl text-xs space-y-0.5"${_scopeId}><span class="text-[10px] text-slate-400 uppercase font-bold block"${_scopeId}>Peserta Rapat</span><p class="font-black text-slate-900 text-sm"${_scopeId}>${ssrInterpolate(__props.currentUser.name)}</p></div><form class="space-y-4 text-xs"${_scopeId}><div${_scopeId}><label class="block font-bold text-slate-700 mb-1.5"${_scopeId}>Status Kehadiran</label><div class="grid grid-cols-3 gap-2"${_scopeId}><label class="${ssrRenderClass(["p-2.5 rounded-xl border cursor-pointer text-center font-bold transition-all", unref(signForm).status === "hadir" ? "bg-emerald-50 border-emerald-500 text-emerald-800 ring-2 ring-emerald-500/20" : "bg-slate-50 border-slate-200"])}"${_scopeId}><input type="radio"${ssrIncludeBooleanAttr(ssrLooseEqual(unref(signForm).status, "hadir")) ? " checked" : ""} value="hadir" class="hidden"${_scopeId}> Hadir </label><label class="${ssrRenderClass(["p-2.5 rounded-xl border cursor-pointer text-center font-bold transition-all", unref(signForm).status === "izin" ? "bg-amber-50 border-amber-500 text-amber-800 ring-2 ring-amber-500/20" : "bg-slate-50 border-slate-200"])}"${_scopeId}><input type="radio"${ssrIncludeBooleanAttr(ssrLooseEqual(unref(signForm).status, "izin")) ? " checked" : ""} value="izin" class="hidden"${_scopeId}> Izin </label><label class="${ssrRenderClass(["p-2.5 rounded-xl border cursor-pointer text-center font-bold transition-all", unref(signForm).status === "sakit" ? "bg-blue-50 border-blue-500 text-blue-800 ring-2 ring-blue-500/20" : "bg-slate-50 border-slate-200"])}"${_scopeId}><input type="radio"${ssrIncludeBooleanAttr(ssrLooseEqual(unref(signForm).status, "sakit")) ? " checked" : ""} value="sakit" class="hidden"${_scopeId}> Sakit </label></div></div>`);
							if (unref(signForm).status !== "hadir") _push(`<div${_scopeId}><label class="block font-bold text-slate-700 mb-1"${_scopeId}>Keterangan / Alasan Izin</label><input${ssrRenderAttr("value", unref(signForm).notes)} type="text" placeholder="Contoh: Mengikuti dinas luar / pelatihan kurikulum" class="w-full px-3 py-2 border rounded-xl bg-slate-50 text-xs"${_scopeId}></div>`);
							else _push(`<!---->`);
							if (unref(signForm).status === "hadir") _push(`<div class="space-y-1.5"${_scopeId}><div class="flex items-center justify-between"${_scopeId}><label class="font-bold text-slate-700"${_scopeId}>Tanda Tangan di Layar (Sentuh / Mouse)</label><button type="button" class="text-[11px] text-rose-600 hover:underline font-bold"${_scopeId}> ✕ Bersihkan </button></div><div class="border-2 border-dashed border-slate-300 rounded-2xl p-1 bg-slate-50"${_scopeId}><canvas width="360" height="150" class="w-full h-36 bg-white rounded-xl cursor-crosshair touch-none"${_scopeId}></canvas></div><span class="text-[10px] text-slate-400 block text-center"${_scopeId}>Goreskan tanda tangan Anda pada kotak di atas.</span></div>`);
							else _push(`<!---->`);
							_push(`<div class="flex items-center justify-between pt-3 border-t border-slate-100"${_scopeId}><button type="button" class="px-4 py-2 border rounded-xl text-slate-600"${_scopeId}>Batal</button><button type="submit"${ssrIncludeBooleanAttr(unref(signForm).processing) ? " disabled" : ""} class="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-md shadow-emerald-600/20"${_scopeId}>${ssrInterpolate(unref(signForm).processing ? "Menyimpan..." : "Simpan Presensi Saya")}</button></div></form></div></div>`);
						} else _push(`<!---->`);
						if (isWaModalOpen.value) _push(`<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"${_scopeId}><div class="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150"${_scopeId}><div class="flex items-center justify-between border-b border-slate-100 pb-3"${_scopeId}><h3 class="font-extrabold text-slate-900 text-base"${_scopeId}>Siarkan Undangan Rapat WhatsApp</h3><button class="text-slate-400 hover:text-slate-600"${_scopeId}>✕</button></div><div class="space-y-2"${_scopeId}><label class="block text-xs font-bold text-slate-700"${_scopeId}>Format Pesan Undangan Resmi:</label><textarea rows="10" readonly class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-2xl text-xs font-mono leading-relaxed select-all"${_scopeId}>${ssrInterpolate(waText.value)}</textarea></div><div class="flex items-center justify-between pt-3 border-t border-slate-100"${_scopeId}><button class="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5"${_scopeId}><span${_scopeId}>📋</span> Salin Teks Undangan </button><a${ssrRenderAttr("href", waUrl.value)} target="_blank" class="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black shadow-md flex items-center gap-1.5"${_scopeId}><span${_scopeId}>📲</span> Buka WhatsApp Web / App </a></div></div></div>`);
						else _push(`<!---->`);
						if (isAddParticipantModalOpen.value) {
							_push(`<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"${_scopeId}><div class="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150"${_scopeId}><div class="flex items-center justify-between border-b border-slate-100 pb-3"${_scopeId}><h3 class="font-extrabold text-slate-900 text-base"${_scopeId}>Tambah Peserta Rapat Manual</h3><button class="text-slate-400 hover:text-slate-600"${_scopeId}>✕</button></div><form class="space-y-4 text-xs"${_scopeId}><div${_scopeId}><label class="block font-bold text-slate-700 mb-1"${_scopeId}>Pilih dari Daftar Guru / Pegawai</label><select class="w-full px-3 py-2 border rounded-xl bg-slate-50 text-xs"${_scopeId}><option value=""${ssrIncludeBooleanAttr(Array.isArray(unref(participantForm).user_id) ? ssrLooseContain(unref(participantForm).user_id, "") : ssrLooseEqual(unref(participantForm).user_id, "")) ? " selected" : ""}${_scopeId}>-- Input Manual / Non-Guru --</option><!--[-->`);
							ssrRenderList(__props.teachers, (t) => {
								_push(`<option${ssrRenderAttr("value", t.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(participantForm).user_id) ? ssrLooseContain(unref(participantForm).user_id, t.id) : ssrLooseEqual(unref(participantForm).user_id, t.id)) ? " selected" : ""}${_scopeId}>${ssrInterpolate(t.name)}</option>`);
							});
							_push(`<!--]--></select></div><div${_scopeId}><label class="block font-bold text-slate-700 mb-1"${_scopeId}>Nama Lengkap Peserta <span class="text-rose-500"${_scopeId}>*</span></label><input${ssrRenderAttr("value", unref(participantForm).participant_name)} type="text" required class="w-full px-3 py-2 border rounded-xl bg-slate-50 text-xs"${_scopeId}></div><div${_scopeId}><label class="block font-bold text-slate-700 mb-1"${_scopeId}>Peran / Jabatan</label><input${ssrRenderAttr("value", unref(participantForm).participant_role)} type="text" placeholder="Guru Mapel / Wali Murid / Pengurus Komite" class="w-full px-3 py-2 border rounded-xl bg-slate-50 text-xs"${_scopeId}></div><div${_scopeId}><label class="block font-bold text-slate-700 mb-1"${_scopeId}>Status Kehadiran Awal</label><select class="w-full px-3 py-2 border rounded-xl bg-slate-50 text-xs"${_scopeId}><option value="hadir"${ssrIncludeBooleanAttr(Array.isArray(unref(participantForm).status) ? ssrLooseContain(unref(participantForm).status, "hadir") : ssrLooseEqual(unref(participantForm).status, "hadir")) ? " selected" : ""}${_scopeId}>Hadir</option><option value="izin"${ssrIncludeBooleanAttr(Array.isArray(unref(participantForm).status) ? ssrLooseContain(unref(participantForm).status, "izin") : ssrLooseEqual(unref(participantForm).status, "izin")) ? " selected" : ""}${_scopeId}>Izin</option><option value="sakit"${ssrIncludeBooleanAttr(Array.isArray(unref(participantForm).status) ? ssrLooseContain(unref(participantForm).status, "sakit") : ssrLooseEqual(unref(participantForm).status, "sakit")) ? " selected" : ""}${_scopeId}>Sakit</option><option value="alpa"${ssrIncludeBooleanAttr(Array.isArray(unref(participantForm).status) ? ssrLooseContain(unref(participantForm).status, "alpa") : ssrLooseEqual(unref(participantForm).status, "alpa")) ? " selected" : ""}${_scopeId}>Alpa / Belum Hadir</option></select></div><div class="flex items-center justify-between pt-3 border-t border-slate-100"${_scopeId}><button type="button" class="px-4 py-2 border rounded-xl text-slate-600"${_scopeId}>Batal</button><button type="submit"${ssrIncludeBooleanAttr(unref(participantForm).processing) ? " disabled" : ""} class="px-5 py-2 bg-indigo-600 text-white rounded-xl font-bold shadow-xs"${_scopeId}> Tambahkan </button></div></form></div></div>`);
						} else _push(`<!---->`);
						if (isGuestSignModalOpen.value) {
							_push(`<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"${_scopeId}><div class="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto"${_scopeId}><div class="flex items-center justify-between border-b border-slate-100 pb-3"${_scopeId}><h3 class="font-extrabold text-slate-900 text-base"${_scopeId}>Meja Registrasi &amp; Tanda Tangan Peserta</h3><button type="button" class="text-slate-400 hover:text-slate-600"${_scopeId}>✕</button></div><form class="space-y-3.5 text-xs"${_scopeId}>`);
							if (__props.meeting.attendances?.length) {
								_push(`<div${_scopeId}><label class="block font-bold text-slate-700 mb-1"${_scopeId}>Pilih dari Daftar Undangan (Opsional)</label><select class="w-full px-3 py-2 border rounded-xl bg-slate-50 text-xs"${_scopeId}><option value=""${ssrIncludeBooleanAttr(Array.isArray(unref(guestSignForm).attendance_id) ? ssrLooseContain(unref(guestSignForm).attendance_id, "") : ssrLooseEqual(unref(guestSignForm).attendance_id, "")) ? " selected" : ""}${_scopeId}>-- Tamu / Peserta Baru --</option><!--[-->`);
								ssrRenderList(__props.meeting.attendances, (att) => {
									_push(`<option${ssrRenderAttr("value", att.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(guestSignForm).attendance_id) ? ssrLooseContain(unref(guestSignForm).attendance_id, att.id) : ssrLooseEqual(unref(guestSignForm).attendance_id, att.id)) ? " selected" : ""}${_scopeId}>${ssrInterpolate(att.participant_name)} (${ssrInterpolate(att.participant_role)}) </option>`);
								});
								_push(`<!--]--></select></div>`);
							} else _push(`<!---->`);
							if (!unref(guestSignForm).attendance_id) _push(`<div${_scopeId}><label class="block font-bold text-slate-700 mb-1"${_scopeId}>Nama Lengkap <span class="text-rose-500"${_scopeId}>*</span></label><input${ssrRenderAttr("value", unref(guestSignForm).participant_name)} type="text" required placeholder="Nama wali murid / peserta..." class="w-full px-3 py-2 border rounded-xl bg-slate-50 text-xs"${_scopeId}></div>`);
							else _push(`<!---->`);
							if (!unref(guestSignForm).attendance_id) _push(`<div${_scopeId}><label class="block font-bold text-slate-700 mb-1"${_scopeId}>Peran / Keterangan</label><input${ssrRenderAttr("value", unref(guestSignForm).participant_role)} type="text" placeholder="Wali Murid X RPL 1 / Komite" class="w-full px-3 py-2 border rounded-xl bg-slate-50 text-xs"${_scopeId}></div>`);
							else _push(`<!---->`);
							_push(`<div${_scopeId}><label class="block font-bold text-slate-700 mb-1"${_scopeId}>Status Kehadiran</label><select class="w-full px-3 py-2 border rounded-xl bg-slate-50 text-xs"${_scopeId}><option value="hadir"${ssrIncludeBooleanAttr(Array.isArray(unref(guestSignForm).status) ? ssrLooseContain(unref(guestSignForm).status, "hadir") : ssrLooseEqual(unref(guestSignForm).status, "hadir")) ? " selected" : ""}${_scopeId}>Hadir</option><option value="izin"${ssrIncludeBooleanAttr(Array.isArray(unref(guestSignForm).status) ? ssrLooseContain(unref(guestSignForm).status, "izin") : ssrLooseEqual(unref(guestSignForm).status, "izin")) ? " selected" : ""}${_scopeId}>Izin</option><option value="sakit"${ssrIncludeBooleanAttr(Array.isArray(unref(guestSignForm).status) ? ssrLooseContain(unref(guestSignForm).status, "sakit") : ssrLooseEqual(unref(guestSignForm).status, "sakit")) ? " selected" : ""}${_scopeId}>Sakit</option></select></div>`);
							if (unref(guestSignForm).status === "hadir") _push(`<div class="space-y-1.5"${_scopeId}><div class="flex items-center justify-between"${_scopeId}><label class="font-bold text-slate-700"${_scopeId}>Tanda Tangan Digital Peserta</label><button type="button" class="text-[11px] font-bold text-indigo-600 hover:underline"${_scopeId}>Bersihkan</button></div><div class="border-2 border-dashed border-slate-300 rounded-2xl bg-slate-50 overflow-hidden"${_scopeId}><canvas width="360" height="140" class="w-full h-36 cursor-crosshair touch-none block mx-auto"${_scopeId}></canvas></div></div>`);
							else _push(`<!---->`);
							_push(`<div class="flex items-center justify-between pt-3 border-t border-slate-100"${_scopeId}><button type="button" class="px-4 py-2 border rounded-xl text-slate-600"${_scopeId}>Batal</button><button type="submit"${ssrIncludeBooleanAttr(unref(guestSignForm).processing) ? " disabled" : ""} class="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-xs"${_scopeId}>${ssrInterpolate(unref(guestSignForm).processing ? "Menyimpan..." : "Simpan Kehadiran & TTD")}</button></div></form></div></div>`);
						} else _push(`<!---->`);
						if (isUploadModalOpen.value) _push(`<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"${_scopeId}><div class="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150"${_scopeId}><div class="flex items-center justify-between border-b border-slate-100 pb-3"${_scopeId}><h3 class="font-extrabold text-slate-900 text-base"${_scopeId}>Unggah Berkas Materi Presentasi</h3><button class="text-slate-400 hover:text-slate-600"${_scopeId}>✕</button></div><form class="space-y-4 text-xs"${_scopeId}><div${_scopeId}><label class="block font-bold text-slate-700 mb-1"${_scopeId}>Judul Dokumen / Materi <span class="text-rose-500"${_scopeId}>*</span></label><input${ssrRenderAttr("value", unref(uploadForm).title)} type="text" placeholder="Contoh: Slide Presentasi Evaluasi KBM Semester Ganjil" required class="w-full px-3 py-2 border rounded-xl bg-slate-50 text-xs"${_scopeId}></div><div${_scopeId}><label class="block font-bold text-slate-700 mb-1"${_scopeId}>Pilih Berkas (PDF, PPT, DOCX, XLSX maks 10MB) <span class="text-rose-500"${_scopeId}>*</span></label><input type="file" accept=".pdf,.ppt,.pptx,.doc,.docx,.xls,.xlsx" required class="block w-full text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-indigo-50 file:text-indigo-700"${_scopeId}></div><div class="flex items-center justify-between pt-3 border-t border-slate-100"${_scopeId}><button type="button" class="px-4 py-2 border rounded-xl text-slate-600"${_scopeId}>Batal</button><button type="submit"${ssrIncludeBooleanAttr(unref(uploadForm).processing || !unref(uploadForm).file) ? " disabled" : ""} class="px-5 py-2.5 bg-indigo-600 text-white rounded-xl font-bold shadow-xs"${_scopeId}>${ssrInterpolate(unref(uploadForm).processing ? "Mengunggah..." : "Unggah Materi")}</button></div></form></div></div>`);
						else _push(`<!---->`);
					} else return [
						createVNode("div", { class: "p-4 sm:p-8 max-w-7xl w-full min-w-0 mx-auto space-y-6" }, [
							createVNode("div", { class: "flex flex-wrap items-center justify-between gap-2" }, [createVNode(unref(Link), {
								href: canManageMeeting.value ? _ctx.route("academic.meetings.index") : _ctx.route("dashboard"),
								class: "text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors flex items-center gap-1.5"
							}, {
								default: withCtx(() => [createVNode("span", null, "←"), createTextVNode(" " + toDisplayString(canManageMeeting.value ? "Kembali ke Daftar Rapat" : "Kembali ke Dashboard"), 1)]),
								_: 1
							}, 8, ["href"]), createVNode("span", { class: "text-[11px] font-mono font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 px-3 py-1 rounded-full" }, " No. BAP: " + toDisplayString(__props.meeting.meeting_number), 1)]),
							createVNode("div", { class: "bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-6" }, [createVNode("div", { class: "space-y-2 max-w-3xl" }, [
								createVNode("div", { class: "flex flex-wrap items-center gap-2" }, [createVNode("span", { class: "px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-100" }, toDisplayString(__props.meeting.type_label), 1), createVNode("span", { class: ["px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider", __props.meeting.status === "completed" ? "bg-emerald-100 text-emerald-800" : __props.meeting.status === "ongoing" ? "bg-amber-100 text-amber-800 animate-pulse" : __props.meeting.status === "cancelled" ? "bg-rose-100 text-rose-800" : "bg-blue-100 text-blue-800"] }, toDisplayString(__props.meeting.status === "completed" ? "Selesai (BAP Terbit)" : __props.meeting.status), 3)]),
								createVNode("h1", { class: "text-xl sm:text-2xl font-black text-slate-900 tracking-tight leading-snug" }, toDisplayString(__props.meeting.title), 1),
								createVNode("div", { class: "flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-500 pt-1" }, [
									createVNode("div", { class: "flex items-center gap-1" }, [createVNode("span", null, "📅"), createVNode("span", { class: "font-bold text-slate-700" }, toDisplayString(new Date(__props.meeting.meeting_date).toLocaleDateString("id-ID", {
										weekday: "long",
										year: "numeric",
										month: "long",
										day: "numeric"
									})), 1)]),
									createVNode("div", { class: "flex items-center gap-1" }, [createVNode("span", null, "⏰"), createVNode("span", null, toDisplayString(__props.meeting.start_time) + " WIB " + toDisplayString(__props.meeting.end_time ? `s/d ${__props.meeting.end_time} WIB` : ""), 1)]),
									createVNode("div", { class: "flex items-center gap-1" }, [createVNode("span", null, "📍"), createVNode("span", { class: "font-semibold text-slate-700" }, toDisplayString(__props.meeting.location), 1)]),
									createVNode("div", { class: "flex items-center gap-1" }, [createVNode("span", null, "👤"), createVNode("span", null, [createTextVNode("Pimpinan: "), createVNode("strong", null, toDisplayString(__props.meeting.leader_name || __props.meeting.leader_user?.name || "Kepala Sekolah"), 1)])])
								])
							]), createVNode("div", { class: "flex flex-wrap items-center gap-2.5 self-start lg:self-auto" }, [
								createVNode("button", {
									onClick: openSignatureModal,
									class: "px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black shadow-md shadow-emerald-600/20 transition-all flex items-center gap-1.5"
								}, [createVNode("span", null, "✍️"), createTextVNode(" Presensi & TTD Saya ")]),
								canManageMeeting.value ? (openBlock(), createBlock("button", {
									key: 0,
									onClick: openWaModal,
									class: "px-4 py-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5",
									title: "Siarkan Undangan WhatsApp"
								}, [createVNode("span", null, "📲"), createTextVNode(" Broadcast WA ")])) : createCommentVNode("", true),
								createVNode("a", {
									href: _ctx.route("academic.meetings.invitation-pdf", __props.meeting.id),
									target: "_blank",
									class: "px-4 py-2.5 bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5",
									title: "Unduh Surat Undangan Rapat Resmi PDF"
								}, [createVNode("span", null, "✉️"), createTextVNode(" Undangan PDF ")], 8, ["href"]),
								createVNode("a", {
									href: _ctx.route("academic.meetings.bap-pdf", __props.meeting.id),
									target: "_blank",
									class: "px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black shadow-md shadow-indigo-600/20 transition-all flex items-center gap-1.5",
									title: "Unduh Berita Acara Rapat PDF"
								}, [createVNode("span", null, "🖨️"), createTextVNode(" Unduh BAP PDF ")], 8, ["href"])
							])]),
							createVNode("div", { class: "flex border-b border-slate-200" }, [
								canManageMeeting.value ? (openBlock(), createBlock("button", {
									key: 0,
									onClick: ($event) => activeTab.value = "notes",
									class: ["px-5 py-3 text-xs font-bold flex items-center gap-2 border-b-2 transition-all", activeTab.value === "notes" ? "border-indigo-600 text-indigo-600 bg-indigo-50/40 rounded-t-xl" : "border-transparent text-slate-500 hover:text-slate-800"]
								}, [createVNode("span", null, "📝"), createTextVNode(" Notulen, Keputusan & Tindak Lanjut ")], 10, ["onClick"])) : createCommentVNode("", true),
								createVNode("button", {
									onClick: ($event) => activeTab.value = "attendances",
									class: ["px-5 py-3 text-xs font-bold flex items-center gap-2 border-b-2 transition-all", activeTab.value === "attendances" ? "border-indigo-600 text-indigo-600 bg-indigo-50/40 rounded-t-xl" : "border-transparent text-slate-500 hover:text-slate-800"]
								}, [createVNode("span", null, "👥"), createTextVNode(" Lembar Presensi & Tanda Tangan (" + toDisplayString(__props.attendancesStats.total) + ") ", 1)], 10, ["onClick"]),
								createVNode("button", {
									onClick: ($event) => activeTab.value = "media",
									class: ["px-5 py-3 text-xs font-bold flex items-center gap-2 border-b-2 transition-all", activeTab.value === "media" ? "border-indigo-600 text-indigo-600 bg-indigo-50/40 rounded-t-xl" : "border-transparent text-slate-500 hover:text-slate-800"]
								}, [createVNode("span", null, "📸"), createTextVNode(" Dokumentasi & Materi Lampiran (" + toDisplayString((__props.meeting.photos?.length || 0) + (__props.meeting.attachments?.length || 0)) + ") ", 1)], 10, ["onClick"])
							]),
							activeTab.value === "notes" ? (openBlock(), createBlock("div", {
								key: 0,
								class: "space-y-6"
							}, [createVNode("form", {
								onSubmit: withModifiers(submitNotes, ["prevent"]),
								class: "space-y-6"
							}, [
								createVNode("div", { class: "bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4" }, [createVNode("div", null, [createVNode("span", { class: "text-xs font-bold text-slate-800 block" }, "Status Pelaksanaan Rapat"), createVNode("span", { class: "text-[11px] text-slate-400" }, "Ubah status menjadi 'Selesai' untuk meresmikan Berita Acara (BAP).")]), withDirectives(createVNode("select", {
									"onUpdate:modelValue": ($event) => unref(notesForm).status = $event,
									class: "px-4 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
								}, [
									createVNode("option", { value: "scheduled" }, "Terjadwal"),
									createVNode("option", { value: "ongoing" }, "Sedang Berlangsung"),
									createVNode("option", { value: "completed" }, "Selesai (Resmikan BAP)"),
									createVNode("option", { value: "cancelled" }, "Dibatalkan")
								], 8, ["onUpdate:modelValue"]), [[vModelSelect, unref(notesForm).status]])]),
								createVNode("div", { class: "grid grid-cols-1 lg:grid-cols-2 gap-6" }, [createVNode("div", { class: "bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-3" }, [createVNode("h3", { class: "font-black text-slate-900 text-sm flex items-center gap-2" }, [createVNode("span", null, "📖"), createTextVNode(" Pokok Agenda & Pembahasan ")]), createVNode("div", { class: "p-4 bg-slate-50 border border-slate-200 rounded-2xl text-xs text-slate-700 whitespace-pre-line leading-relaxed" }, toDisplayString(__props.meeting.agenda || "Tidak ada catatan agenda spesifik."), 1)]), createVNode("div", { class: "bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-3" }, [createVNode("h3", { class: "font-black text-slate-900 text-sm flex items-center gap-2" }, [createVNode("span", null, "✍️"), createTextVNode(" Notulen / Jalannya Rapat Real-Time ")]), withDirectives(createVNode("textarea", {
									"onUpdate:modelValue": ($event) => unref(notesForm).notes = $event,
									rows: "8",
									placeholder: "Notulis mencatat jalannya rapat, pertanyaan peserta, respon pimpinan, dan poin penting...",
									class: "w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-2xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden leading-relaxed"
								}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(notesForm).notes]])])]),
								createVNode("div", { class: "bg-white p-6 rounded-3xl border border-emerald-200 shadow-xs space-y-3" }, [createVNode("div", { class: "flex items-center justify-between" }, [createVNode("h3", { class: "font-black text-emerald-950 text-sm flex items-center gap-2" }, [createVNode("span", null, "🎯"), createTextVNode(" Kesimpulan & Keputusan Resmi Rapat ")]), createVNode("span", { class: "text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200" }, " Masuk ke Lembar BAP Resmi ")]), withDirectives(createVNode("textarea", {
									"onUpdate:modelValue": ($event) => unref(notesForm).decisions = $event,
									rows: "4",
									placeholder: "Tuliskan butir-butir keputusan yang disepakati bersama dalam forum rapat...",
									class: "w-full px-4 py-3 bg-emerald-50/30 border border-emerald-300 rounded-2xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-hidden leading-relaxed"
								}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(notesForm).decisions]])]),
								createVNode("div", { class: "bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4" }, [createVNode("div", { class: "flex items-center justify-between" }, [createVNode("div", null, [createVNode("h3", { class: "font-black text-slate-900 text-sm flex items-center gap-2" }, [createVNode("span", null, "🚀"), createTextVNode(" Tindak Lanjut & Penanggung Jawab (*Action Items & PIC*) ")]), createVNode("p", { class: "text-xs text-slate-400 mt-0.5" }, "Pantau tugas dan PIC yang harus menindaklanjuti keputusan rapat.")]), createVNode("button", {
									type: "button",
									onClick: addActionItem,
									class: "px-3.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-xs font-bold transition-colors flex items-center gap-1"
								}, [createVNode("span", null, "+"), createTextVNode(" Tambah Tugas (PIC) ")])]), unref(notesForm).action_items.length === 0 ? (openBlock(), createBlock("div", {
									key: 0,
									class: "text-center py-6 text-xs text-slate-400 bg-slate-50 rounded-2xl border border-dashed border-slate-200"
								}, [
									createTextVNode(" Belum ada action item tindak lanjut. Klik "),
									createVNode("strong", null, "+ Tambah Tugas (PIC)"),
									createTextVNode(" untuk menambahkan. ")
								])) : (openBlock(), createBlock("div", {
									key: 1,
									class: "space-y-3"
								}, [(openBlock(true), createBlock(Fragment, null, renderList(unref(notesForm).action_items, (item, idx) => {
									return openBlock(), createBlock("div", {
										key: idx,
										class: "p-4 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col sm:flex-row items-center gap-3 text-xs"
									}, [
										createVNode("div", { class: "flex-1 w-full sm:w-auto" }, [createVNode("label", { class: "block text-[10px] font-bold text-slate-500 uppercase mb-1" }, "Rincian Tugas"), withDirectives(createVNode("input", {
											"onUpdate:modelValue": ($event) => item.task = $event,
											type: "text",
											placeholder: "Contoh: Cetak kisi-kisi dan distribusi naskah soal",
											required: "",
											class: "w-full px-3 py-1.5 bg-white border border-slate-300 rounded-xl text-xs"
										}, null, 8, ["onUpdate:modelValue"]), [[vModelText, item.task]])]),
										createVNode("div", { class: "w-full sm:w-48" }, [createVNode("label", { class: "block text-[10px] font-bold text-slate-500 uppercase mb-1" }, "Penanggung Jawab (PIC)"), withDirectives(createVNode("input", {
											"onUpdate:modelValue": ($event) => item.pic = $event,
											type: "text",
											placeholder: "Nama Guru / Staf",
											required: "",
											class: "w-full px-3 py-1.5 bg-white border border-slate-300 rounded-xl text-xs font-bold"
										}, null, 8, ["onUpdate:modelValue"]), [[vModelText, item.pic]])]),
										createVNode("div", { class: "w-full sm:w-36" }, [createVNode("label", { class: "block text-[10px] font-bold text-slate-500 uppercase mb-1" }, "Tenggat Waktu"), withDirectives(createVNode("input", {
											"onUpdate:modelValue": ($event) => item.due_date = $event,
											type: "date",
											class: "w-full px-3 py-1.5 bg-white border border-slate-300 rounded-xl text-xs"
										}, null, 8, ["onUpdate:modelValue"]), [[vModelText, item.due_date]])]),
										createVNode("button", {
											type: "button",
											onClick: ($event) => removeActionItem(idx),
											class: "p-2 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-xl mt-4 sm:mt-5",
											title: "Hapus"
										}, " 🗑️ ", 8, ["onClick"])
									]);
								}), 128))]))]),
								createVNode("div", { class: "flex justify-end pt-2" }, [createVNode("button", {
									type: "submit",
									disabled: unref(notesForm).processing,
									class: "px-8 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-2xl text-xs font-black shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-2"
								}, [createVNode("span", null, "💾"), createTextVNode(" " + toDisplayString(unref(notesForm).processing ? "Menyimpan Notulen..." : "Simpan Notulen & Keputusan"), 1)], 8, ["disabled"])])
							], 32)])) : createCommentVNode("", true),
							activeTab.value === "attendances" ? (openBlock(), createBlock("div", {
								key: 1,
								class: "space-y-4"
							}, [createVNode("div", { class: "bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4" }, [createVNode("div", { class: "flex flex-wrap items-center gap-4 text-xs font-bold" }, [
								createVNode("span", { class: "text-slate-600" }, "Total: " + toDisplayString(__props.attendancesStats.total) + " Peserta", 1),
								createVNode("span", { class: "text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200" }, "✓ Hadir: " + toDisplayString(__props.attendancesStats.hadir), 1),
								createVNode("span", { class: "text-amber-700 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200" }, "Izin: " + toDisplayString(__props.attendancesStats.izin), 1),
								createVNode("span", { class: "text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-200" }, "Sakit: " + toDisplayString(__props.attendancesStats.sakit), 1),
								createVNode("span", { class: "text-purple-700 bg-purple-50 px-2.5 py-1 rounded-lg border border-purple-200" }, "✍️ Sudah TTD: " + toDisplayString(__props.attendancesStats.signed), 1)
							]), createVNode("div", { class: "flex flex-wrap items-center gap-2" }, [createVNode("button", {
								type: "button",
								onClick: ($event) => openGuestSignModal(),
								class: "px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-xs"
							}, [createVNode("span", null, "✍️"), createTextVNode(" Meja Registrasi / TTD Wali Murid ")], 8, ["onClick"]), createVNode("button", {
								onClick: ($event) => isAddParticipantModalOpen.value = true,
								class: "px-4 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5"
							}, [createVNode("span", null, "+"), createTextVNode(" Tambah Peserta Manual ")], 8, ["onClick"])])]), createVNode("div", { class: "bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs" }, [createVNode("div", { class: "overflow-x-auto" }, [createVNode("table", { class: "w-full text-left text-xs text-slate-600" }, [createVNode("thead", { class: "bg-slate-50 text-slate-700 font-bold uppercase text-[10px] tracking-wider border-b border-slate-100" }, [createVNode("tr", null, [
								createVNode("th", { class: "px-5 py-3" }, "No"),
								createVNode("th", { class: "px-5 py-3" }, "Nama Peserta Rapat"),
								createVNode("th", { class: "px-5 py-3" }, "Peran / Jabatan"),
								createVNode("th", { class: "px-5 py-3 text-center" }, "Status Kehadiran"),
								createVNode("th", { class: "px-5 py-3 text-center" }, "Waktu Presensi"),
								createVNode("th", { class: "px-5 py-3 text-center" }, "Tanda Tangan Digital")
							])]), createVNode("tbody", { class: "divide-y divide-slate-100" }, [(openBlock(true), createBlock(Fragment, null, renderList(__props.meeting.attendances, (att, idx) => {
								return openBlock(), createBlock("tr", {
									key: att.id,
									class: "hover:bg-slate-50/70 transition-colors"
								}, [
									createVNode("td", { class: "px-5 py-3.5 text-center font-bold text-slate-400" }, toDisplayString(idx + 1), 1),
									createVNode("td", { class: "px-5 py-3.5" }, [createVNode("div", { class: "font-bold text-slate-900 text-sm" }, toDisplayString(att.participant_name), 1), att.notes ? (openBlock(), createBlock("div", {
										key: 0,
										class: "text-[11px] text-amber-700 italic"
									}, "\"" + toDisplayString(att.notes) + "\"", 1)) : createCommentVNode("", true)]),
									createVNode("td", { class: "px-5 py-3.5 font-medium text-slate-700" }, toDisplayString(att.participant_role || "Peserta Rapat"), 1),
									createVNode("td", { class: "px-5 py-3.5 text-center" }, [createVNode("span", { class: ["px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider", att.status === "hadir" ? "bg-emerald-100 text-emerald-800" : att.status === "izin" ? "bg-amber-100 text-amber-800" : att.status === "sakit" ? "bg-blue-100 text-blue-800" : "bg-rose-100 text-rose-800"] }, toDisplayString(att.status), 3)]),
									createVNode("td", { class: "px-5 py-3.5 text-center font-mono text-[11px] text-slate-500" }, toDisplayString(att.signed_at ? new Date(att.signed_at).toLocaleTimeString("id-ID", {
										hour: "2-digit",
										minute: "2-digit"
									}) + " WIB" : "-"), 1),
									createVNode("td", { class: "px-5 py-3.5 text-center" }, [att.signature ? (openBlock(), createBlock("div", {
										key: 0,
										class: "inline-block p-1 bg-white border border-slate-200 rounded-lg shadow-2xs"
									}, [createVNode("img", {
										src: att.signature,
										alt: "TTD",
										class: "h-8 max-w-[120px] object-contain mx-auto"
									}, null, 8, ["src"])])) : (openBlock(), createBlock("span", {
										key: 1,
										class: "text-[11px] text-slate-400 italic"
									}, "Belum Tanda Tangan"))])
								]);
							}), 128)), __props.meeting.attendances.length === 0 ? (openBlock(), createBlock("tr", { key: 0 }, [createVNode("td", {
								colspan: "6",
								class: "text-center py-8 text-slate-400 text-xs"
							}, "Belum ada peserta yang terdaftar pada rapat ini.")])) : createCommentVNode("", true)])])])])])) : createCommentVNode("", true),
							activeTab.value === "media" ? (openBlock(), createBlock("div", {
								key: 2,
								class: "space-y-6"
							}, [createVNode("div", { class: "bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4" }, [createVNode("div", { class: "flex items-center justify-between" }, [createVNode("div", null, [createVNode("h3", { class: "font-black text-slate-900 text-sm flex items-center gap-2" }, [createVNode("span", null, "📸"), createTextVNode(" Galeri Dokumentasi Foto Rapat ")]), createVNode("p", { class: "text-xs text-slate-400 mt-0.5" }, "Unggah foto suasana jalannya rapat untuk arsip visual sekolah.")]), createVNode("div", null, [createVNode("input", {
								ref_key: "photoInput",
								ref: photoInput,
								type: "file",
								accept: "image/*",
								class: "hidden",
								onChange: uploadPhoto
							}, null, 544), createVNode("button", {
								onClick: ($event) => photoInput.value?.click(),
								class: "px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5"
							}, [createVNode("span", null, "+"), createTextVNode(" Unggah Foto ")], 8, ["onClick"])])]), !__props.meeting.photos || __props.meeting.photos.length === 0 ? (openBlock(), createBlock("div", {
								key: 0,
								class: "text-center py-8 bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-xs text-slate-400"
							}, " Belum ada dokumentasi foto yang diunggah. ")) : (openBlock(), createBlock("div", {
								key: 1,
								class: "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4"
							}, [(openBlock(true), createBlock(Fragment, null, renderList(__props.meeting.photos, (photo, pIdx) => {
								return openBlock(), createBlock("div", {
									key: pIdx,
									class: "group relative rounded-2xl overflow-hidden border border-slate-200 aspect-video bg-slate-100"
								}, [createVNode("img", {
									src: _ctx.route("academic.meetings.media", {
										id: __props.meeting.id,
										type: "photo",
										index: pIdx
									}),
									alt: "Dokumentasi",
									class: "w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
								}, null, 8, ["src"]), createVNode("a", {
									href: _ctx.route("academic.meetings.media", {
										id: __props.meeting.id,
										type: "photo",
										index: pIdx
									}),
									target: "_blank",
									class: "absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-bold"
								}, " Perbesar ↗ ", 8, ["href"])]);
							}), 128))]))]), createVNode("div", { class: "bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4" }, [createVNode("div", { class: "flex items-center justify-between" }, [createVNode("div", null, [createVNode("h3", { class: "font-black text-slate-900 text-sm flex items-center gap-2" }, [createVNode("span", null, "📁"), createTextVNode(" Berkas Materi & Lampiran Presentasi (PDF / PPT) ")]), createVNode("p", { class: "text-xs text-slate-400 mt-0.5" }, "Materi tayang, modul, atau dokumen pendukung agenda rapat.")]), createVNode("button", {
								onClick: ($event) => isUploadModalOpen.value = true,
								class: "px-4 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5"
							}, [createVNode("span", null, "+"), createTextVNode(" Unggah Berkas Materi ")], 8, ["onClick"])]), !__props.meeting.attachments || __props.meeting.attachments.length === 0 ? (openBlock(), createBlock("div", {
								key: 0,
								class: "text-center py-8 bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-xs text-slate-400"
							}, " Belum ada lampiran berkas materi presentasi. ")) : (openBlock(), createBlock("div", {
								key: 1,
								class: "grid grid-cols-1 sm:grid-cols-2 gap-3"
							}, [(openBlock(true), createBlock(Fragment, null, renderList(__props.meeting.attachments, (att, aIdx) => {
								return openBlock(), createBlock("div", {
									key: aIdx,
									class: "p-4 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between gap-3 text-xs"
								}, [createVNode("div", { class: "flex items-center gap-3" }, [createVNode("span", { class: "text-2xl" }, "📄"), createVNode("div", null, [createVNode("h4", { class: "font-bold text-slate-900" }, toDisplayString(att.title), 1), createVNode("span", { class: "text-[11px] text-slate-400 block" }, toDisplayString(att.name) + " (" + toDisplayString(att.size) + ") — " + toDisplayString(att.uploaded_at), 1)])]), createVNode("a", {
									href: _ctx.route("academic.meetings.media", {
										id: __props.meeting.id,
										type: "attachment",
										index: aIdx
									}),
									target: "_blank",
									class: "px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 rounded-xl text-xs font-bold text-slate-700 shadow-2xs"
								}, " Unduh ↓ ", 8, ["href"])]);
							}), 128))]))])])) : createCommentVNode("", true)
						]),
						isSignatureModalOpen.value ? (openBlock(), createBlock("div", {
							key: 0,
							class: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
						}, [createVNode("div", { class: "bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150" }, [
							createVNode("div", { class: "flex items-center justify-between border-b border-slate-100 pb-3" }, [createVNode("h3", { class: "font-extrabold text-slate-900 text-base" }, "Presensi & Tanda Tangan Digital"), createVNode("button", {
								onClick: ($event) => isSignatureModalOpen.value = false,
								class: "text-slate-400 hover:text-slate-600"
							}, "✕", 8, ["onClick"])]),
							createVNode("div", { class: "bg-slate-50 p-3 rounded-2xl text-xs space-y-0.5" }, [createVNode("span", { class: "text-[10px] text-slate-400 uppercase font-bold block" }, "Peserta Rapat"), createVNode("p", { class: "font-black text-slate-900 text-sm" }, toDisplayString(__props.currentUser.name), 1)]),
							createVNode("form", {
								onSubmit: withModifiers(submitSignature, ["prevent"]),
								class: "space-y-4 text-xs"
							}, [
								createVNode("div", null, [createVNode("label", { class: "block font-bold text-slate-700 mb-1.5" }, "Status Kehadiran"), createVNode("div", { class: "grid grid-cols-3 gap-2" }, [
									createVNode("label", { class: ["p-2.5 rounded-xl border cursor-pointer text-center font-bold transition-all", unref(signForm).status === "hadir" ? "bg-emerald-50 border-emerald-500 text-emerald-800 ring-2 ring-emerald-500/20" : "bg-slate-50 border-slate-200"] }, [withDirectives(createVNode("input", {
										type: "radio",
										"onUpdate:modelValue": ($event) => unref(signForm).status = $event,
										value: "hadir",
										class: "hidden"
									}, null, 8, ["onUpdate:modelValue"]), [[vModelRadio, unref(signForm).status]]), createTextVNode(" Hadir ")], 2),
									createVNode("label", { class: ["p-2.5 rounded-xl border cursor-pointer text-center font-bold transition-all", unref(signForm).status === "izin" ? "bg-amber-50 border-amber-500 text-amber-800 ring-2 ring-amber-500/20" : "bg-slate-50 border-slate-200"] }, [withDirectives(createVNode("input", {
										type: "radio",
										"onUpdate:modelValue": ($event) => unref(signForm).status = $event,
										value: "izin",
										class: "hidden"
									}, null, 8, ["onUpdate:modelValue"]), [[vModelRadio, unref(signForm).status]]), createTextVNode(" Izin ")], 2),
									createVNode("label", { class: ["p-2.5 rounded-xl border cursor-pointer text-center font-bold transition-all", unref(signForm).status === "sakit" ? "bg-blue-50 border-blue-500 text-blue-800 ring-2 ring-blue-500/20" : "bg-slate-50 border-slate-200"] }, [withDirectives(createVNode("input", {
										type: "radio",
										"onUpdate:modelValue": ($event) => unref(signForm).status = $event,
										value: "sakit",
										class: "hidden"
									}, null, 8, ["onUpdate:modelValue"]), [[vModelRadio, unref(signForm).status]]), createTextVNode(" Sakit ")], 2)
								])]),
								unref(signForm).status !== "hadir" ? (openBlock(), createBlock("div", { key: 0 }, [createVNode("label", { class: "block font-bold text-slate-700 mb-1" }, "Keterangan / Alasan Izin"), withDirectives(createVNode("input", {
									"onUpdate:modelValue": ($event) => unref(signForm).notes = $event,
									type: "text",
									placeholder: "Contoh: Mengikuti dinas luar / pelatihan kurikulum",
									class: "w-full px-3 py-2 border rounded-xl bg-slate-50 text-xs"
								}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(signForm).notes]])])) : createCommentVNode("", true),
								unref(signForm).status === "hadir" ? (openBlock(), createBlock("div", {
									key: 1,
									class: "space-y-1.5"
								}, [
									createVNode("div", { class: "flex items-center justify-between" }, [createVNode("label", { class: "font-bold text-slate-700" }, "Tanda Tangan di Layar (Sentuh / Mouse)"), createVNode("button", {
										type: "button",
										onClick: clearCanvas,
										class: "text-[11px] text-rose-600 hover:underline font-bold"
									}, " ✕ Bersihkan ")]),
									createVNode("div", { class: "border-2 border-dashed border-slate-300 rounded-2xl p-1 bg-slate-50" }, [createVNode("canvas", {
										ref_key: "signatureCanvas",
										ref: signatureCanvas,
										width: "360",
										height: "150",
										class: "w-full h-36 bg-white rounded-xl cursor-crosshair touch-none",
										onMousedown: startDrawing,
										onMousemove: draw,
										onMouseup: stopDrawing,
										onMouseleave: stopDrawing,
										onTouchstart: withModifiers(startDrawing, ["prevent"]),
										onTouchmove: withModifiers(draw, ["prevent"]),
										onTouchend: withModifiers(stopDrawing, ["prevent"])
									}, null, 544)]),
									createVNode("span", { class: "text-[10px] text-slate-400 block text-center" }, "Goreskan tanda tangan Anda pada kotak di atas.")
								])) : createCommentVNode("", true),
								createVNode("div", { class: "flex items-center justify-between pt-3 border-t border-slate-100" }, [createVNode("button", {
									type: "button",
									onClick: ($event) => isSignatureModalOpen.value = false,
									class: "px-4 py-2 border rounded-xl text-slate-600"
								}, "Batal", 8, ["onClick"]), createVNode("button", {
									type: "submit",
									disabled: unref(signForm).processing,
									class: "px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-md shadow-emerald-600/20"
								}, toDisplayString(unref(signForm).processing ? "Menyimpan..." : "Simpan Presensi Saya"), 9, ["disabled"])])
							], 32)
						])])) : createCommentVNode("", true),
						isWaModalOpen.value ? (openBlock(), createBlock("div", {
							key: 1,
							class: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
						}, [createVNode("div", { class: "bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150" }, [
							createVNode("div", { class: "flex items-center justify-between border-b border-slate-100 pb-3" }, [createVNode("h3", { class: "font-extrabold text-slate-900 text-base" }, "Siarkan Undangan Rapat WhatsApp"), createVNode("button", {
								onClick: ($event) => isWaModalOpen.value = false,
								class: "text-slate-400 hover:text-slate-600"
							}, "✕", 8, ["onClick"])]),
							createVNode("div", { class: "space-y-2" }, [createVNode("label", { class: "block text-xs font-bold text-slate-700" }, "Format Pesan Undangan Resmi:"), withDirectives(createVNode("textarea", {
								"onUpdate:modelValue": ($event) => waText.value = $event,
								rows: "10",
								readonly: "",
								class: "w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-2xl text-xs font-mono leading-relaxed select-all"
							}, null, 8, ["onUpdate:modelValue"]), [[vModelText, waText.value]])]),
							createVNode("div", { class: "flex items-center justify-between pt-3 border-t border-slate-100" }, [createVNode("button", {
								onClick: copyWaText,
								class: "px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5"
							}, [createVNode("span", null, "📋"), createTextVNode(" Salin Teks Undangan ")]), createVNode("a", {
								href: waUrl.value,
								target: "_blank",
								class: "px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black shadow-md flex items-center gap-1.5"
							}, [createVNode("span", null, "📲"), createTextVNode(" Buka WhatsApp Web / App ")], 8, ["href"])])
						])])) : createCommentVNode("", true),
						isAddParticipantModalOpen.value ? (openBlock(), createBlock("div", {
							key: 2,
							class: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
						}, [createVNode("div", { class: "bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150" }, [createVNode("div", { class: "flex items-center justify-between border-b border-slate-100 pb-3" }, [createVNode("h3", { class: "font-extrabold text-slate-900 text-base" }, "Tambah Peserta Rapat Manual"), createVNode("button", {
							onClick: ($event) => isAddParticipantModalOpen.value = false,
							class: "text-slate-400 hover:text-slate-600"
						}, "✕", 8, ["onClick"])]), createVNode("form", {
							onSubmit: withModifiers(submitAddParticipant, ["prevent"]),
							class: "space-y-4 text-xs"
						}, [
							createVNode("div", null, [createVNode("label", { class: "block font-bold text-slate-700 mb-1" }, "Pilih dari Daftar Guru / Pegawai"), withDirectives(createVNode("select", {
								"onUpdate:modelValue": ($event) => unref(participantForm).user_id = $event,
								onChange: onTeacherSelect,
								class: "w-full px-3 py-2 border rounded-xl bg-slate-50 text-xs"
							}, [createVNode("option", { value: "" }, "-- Input Manual / Non-Guru --"), (openBlock(true), createBlock(Fragment, null, renderList(__props.teachers, (t) => {
								return openBlock(), createBlock("option", {
									key: t.id,
									value: t.id
								}, toDisplayString(t.name), 9, ["value"]);
							}), 128))], 40, ["onUpdate:modelValue"]), [[vModelSelect, unref(participantForm).user_id]])]),
							createVNode("div", null, [createVNode("label", { class: "block font-bold text-slate-700 mb-1" }, [createTextVNode("Nama Lengkap Peserta "), createVNode("span", { class: "text-rose-500" }, "*")]), withDirectives(createVNode("input", {
								"onUpdate:modelValue": ($event) => unref(participantForm).participant_name = $event,
								type: "text",
								required: "",
								class: "w-full px-3 py-2 border rounded-xl bg-slate-50 text-xs"
							}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(participantForm).participant_name]])]),
							createVNode("div", null, [createVNode("label", { class: "block font-bold text-slate-700 mb-1" }, "Peran / Jabatan"), withDirectives(createVNode("input", {
								"onUpdate:modelValue": ($event) => unref(participantForm).participant_role = $event,
								type: "text",
								placeholder: "Guru Mapel / Wali Murid / Pengurus Komite",
								class: "w-full px-3 py-2 border rounded-xl bg-slate-50 text-xs"
							}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(participantForm).participant_role]])]),
							createVNode("div", null, [createVNode("label", { class: "block font-bold text-slate-700 mb-1" }, "Status Kehadiran Awal"), withDirectives(createVNode("select", {
								"onUpdate:modelValue": ($event) => unref(participantForm).status = $event,
								class: "w-full px-3 py-2 border rounded-xl bg-slate-50 text-xs"
							}, [
								createVNode("option", { value: "hadir" }, "Hadir"),
								createVNode("option", { value: "izin" }, "Izin"),
								createVNode("option", { value: "sakit" }, "Sakit"),
								createVNode("option", { value: "alpa" }, "Alpa / Belum Hadir")
							], 8, ["onUpdate:modelValue"]), [[vModelSelect, unref(participantForm).status]])]),
							createVNode("div", { class: "flex items-center justify-between pt-3 border-t border-slate-100" }, [createVNode("button", {
								type: "button",
								onClick: ($event) => isAddParticipantModalOpen.value = false,
								class: "px-4 py-2 border rounded-xl text-slate-600"
							}, "Batal", 8, ["onClick"]), createVNode("button", {
								type: "submit",
								disabled: unref(participantForm).processing,
								class: "px-5 py-2 bg-indigo-600 text-white rounded-xl font-bold shadow-xs"
							}, " Tambahkan ", 8, ["disabled"])])
						], 32)])])) : createCommentVNode("", true),
						isGuestSignModalOpen.value ? (openBlock(), createBlock("div", {
							key: 3,
							class: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
						}, [createVNode("div", { class: "bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto" }, [createVNode("div", { class: "flex items-center justify-between border-b border-slate-100 pb-3" }, [createVNode("h3", { class: "font-extrabold text-slate-900 text-base" }, "Meja Registrasi & Tanda Tangan Peserta"), createVNode("button", {
							type: "button",
							onClick: ($event) => isGuestSignModalOpen.value = false,
							class: "text-slate-400 hover:text-slate-600"
						}, "✕", 8, ["onClick"])]), createVNode("form", {
							onSubmit: withModifiers(submitGuestSign, ["prevent"]),
							class: "space-y-3.5 text-xs"
						}, [
							__props.meeting.attendances?.length ? (openBlock(), createBlock("div", { key: 0 }, [createVNode("label", { class: "block font-bold text-slate-700 mb-1" }, "Pilih dari Daftar Undangan (Opsional)"), withDirectives(createVNode("select", {
								"onUpdate:modelValue": ($event) => unref(guestSignForm).attendance_id = $event,
								onChange: onSelectExistingAttendance,
								class: "w-full px-3 py-2 border rounded-xl bg-slate-50 text-xs"
							}, [createVNode("option", { value: "" }, "-- Tamu / Peserta Baru --"), (openBlock(true), createBlock(Fragment, null, renderList(__props.meeting.attendances, (att) => {
								return openBlock(), createBlock("option", {
									key: att.id,
									value: att.id
								}, toDisplayString(att.participant_name) + " (" + toDisplayString(att.participant_role) + ") ", 9, ["value"]);
							}), 128))], 40, ["onUpdate:modelValue"]), [[vModelSelect, unref(guestSignForm).attendance_id]])])) : createCommentVNode("", true),
							!unref(guestSignForm).attendance_id ? (openBlock(), createBlock("div", { key: 1 }, [createVNode("label", { class: "block font-bold text-slate-700 mb-1" }, [createTextVNode("Nama Lengkap "), createVNode("span", { class: "text-rose-500" }, "*")]), withDirectives(createVNode("input", {
								"onUpdate:modelValue": ($event) => unref(guestSignForm).participant_name = $event,
								type: "text",
								required: "",
								placeholder: "Nama wali murid / peserta...",
								class: "w-full px-3 py-2 border rounded-xl bg-slate-50 text-xs"
							}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(guestSignForm).participant_name]])])) : createCommentVNode("", true),
							!unref(guestSignForm).attendance_id ? (openBlock(), createBlock("div", { key: 2 }, [createVNode("label", { class: "block font-bold text-slate-700 mb-1" }, "Peran / Keterangan"), withDirectives(createVNode("input", {
								"onUpdate:modelValue": ($event) => unref(guestSignForm).participant_role = $event,
								type: "text",
								placeholder: "Wali Murid X RPL 1 / Komite",
								class: "w-full px-3 py-2 border rounded-xl bg-slate-50 text-xs"
							}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(guestSignForm).participant_role]])])) : createCommentVNode("", true),
							createVNode("div", null, [createVNode("label", { class: "block font-bold text-slate-700 mb-1" }, "Status Kehadiran"), withDirectives(createVNode("select", {
								"onUpdate:modelValue": ($event) => unref(guestSignForm).status = $event,
								class: "w-full px-3 py-2 border rounded-xl bg-slate-50 text-xs"
							}, [
								createVNode("option", { value: "hadir" }, "Hadir"),
								createVNode("option", { value: "izin" }, "Izin"),
								createVNode("option", { value: "sakit" }, "Sakit")
							], 8, ["onUpdate:modelValue"]), [[vModelSelect, unref(guestSignForm).status]])]),
							unref(guestSignForm).status === "hadir" ? (openBlock(), createBlock("div", {
								key: 3,
								class: "space-y-1.5"
							}, [createVNode("div", { class: "flex items-center justify-between" }, [createVNode("label", { class: "font-bold text-slate-700" }, "Tanda Tangan Digital Peserta"), createVNode("button", {
								type: "button",
								onClick: clearGuestCanvas,
								class: "text-[11px] font-bold text-indigo-600 hover:underline"
							}, "Bersihkan")]), createVNode("div", { class: "border-2 border-dashed border-slate-300 rounded-2xl bg-slate-50 overflow-hidden" }, [createVNode("canvas", {
								ref_key: "guestSignCanvas",
								ref: guestSignCanvas,
								width: "360",
								height: "140",
								class: "w-full h-36 cursor-crosshair touch-none block mx-auto",
								onMousedown: startGuestDrawing,
								onMousemove: drawGuest,
								onMouseup: stopGuestDrawing,
								onMouseleave: stopGuestDrawing,
								onTouchstart: withModifiers(startGuestDrawing, ["prevent"]),
								onTouchmove: withModifiers(drawGuest, ["prevent"]),
								onTouchend: withModifiers(stopGuestDrawing, ["prevent"])
							}, null, 544)])])) : createCommentVNode("", true),
							createVNode("div", { class: "flex items-center justify-between pt-3 border-t border-slate-100" }, [createVNode("button", {
								type: "button",
								onClick: ($event) => isGuestSignModalOpen.value = false,
								class: "px-4 py-2 border rounded-xl text-slate-600"
							}, "Batal", 8, ["onClick"]), createVNode("button", {
								type: "submit",
								disabled: unref(guestSignForm).processing,
								class: "px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-xs"
							}, toDisplayString(unref(guestSignForm).processing ? "Menyimpan..." : "Simpan Kehadiran & TTD"), 9, ["disabled"])])
						], 32)])])) : createCommentVNode("", true),
						isUploadModalOpen.value ? (openBlock(), createBlock("div", {
							key: 4,
							class: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
						}, [createVNode("div", { class: "bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150" }, [createVNode("div", { class: "flex items-center justify-between border-b border-slate-100 pb-3" }, [createVNode("h3", { class: "font-extrabold text-slate-900 text-base" }, "Unggah Berkas Materi Presentasi"), createVNode("button", {
							onClick: ($event) => isUploadModalOpen.value = false,
							class: "text-slate-400 hover:text-slate-600"
						}, "✕", 8, ["onClick"])]), createVNode("form", {
							onSubmit: withModifiers(submitUploadAttachment, ["prevent"]),
							class: "space-y-4 text-xs"
						}, [
							createVNode("div", null, [createVNode("label", { class: "block font-bold text-slate-700 mb-1" }, [createTextVNode("Judul Dokumen / Materi "), createVNode("span", { class: "text-rose-500" }, "*")]), withDirectives(createVNode("input", {
								"onUpdate:modelValue": ($event) => unref(uploadForm).title = $event,
								type: "text",
								placeholder: "Contoh: Slide Presentasi Evaluasi KBM Semester Ganjil",
								required: "",
								class: "w-full px-3 py-2 border rounded-xl bg-slate-50 text-xs"
							}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(uploadForm).title]])]),
							createVNode("div", null, [createVNode("label", { class: "block font-bold text-slate-700 mb-1" }, [createTextVNode("Pilih Berkas (PDF, PPT, DOCX, XLSX maks 10MB) "), createVNode("span", { class: "text-rose-500" }, "*")]), createVNode("input", {
								type: "file",
								accept: ".pdf,.ppt,.pptx,.doc,.docx,.xls,.xlsx",
								required: "",
								onChange: (e) => unref(uploadForm).file = e.target.files[0],
								class: "block w-full text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-indigo-50 file:text-indigo-700"
							}, null, 40, ["onChange"])]),
							createVNode("div", { class: "flex items-center justify-between pt-3 border-t border-slate-100" }, [createVNode("button", {
								type: "button",
								onClick: ($event) => isUploadModalOpen.value = false,
								class: "px-4 py-2 border rounded-xl text-slate-600"
							}, "Batal", 8, ["onClick"]), createVNode("button", {
								type: "submit",
								disabled: unref(uploadForm).processing || !unref(uploadForm).file,
								class: "px-5 py-2.5 bg-indigo-600 text-white rounded-xl font-bold shadow-xs"
							}, toDisplayString(unref(uploadForm).processing ? "Mengunggah..." : "Unggah Materi"), 9, ["disabled"])])
						], 32)])])) : createCommentVNode("", true)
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
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Meetings/Show.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
