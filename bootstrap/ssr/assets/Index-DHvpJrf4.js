import { Fragment, createBlock, createCommentVNode, createTextVNode, createVNode, openBlock, ref, renderList, toDisplayString, unref, useSSRContext, vModelCheckbox, vModelSelect, vModelText, watch, withCtx, withDirectives, withKeys, withModifiers } from "vue";
import { ssrIncludeBooleanAttr, ssrInterpolate, ssrLooseContain, ssrLooseEqual, ssrRenderAttr, ssrRenderClass, ssrRenderComponent, ssrRenderList } from "vue/server-renderer";
import { t as _sfc_main$1 } from "./AuthenticatedLayout-BjtEgjPw.js";
import { Head, Link, router, useForm } from "@inertiajs/vue3";
// resources/js/Pages/Meetings/Index.vue
var _sfc_main = {
	__name: "Index",
	__ssrInlineRender: true,
	props: {
		meetings: Object,
		teachers: Array,
		filters: Object,
		stats: Object
	},
	setup(__props) {
		const props = __props;
		const search = ref(props.filters.search || "");
		const selectedType = ref(props.filters.type || "all");
		const selectedStatus = ref(props.filters.status || "all");
		const applyFilter = () => {
			router.get(route("academic.meetings.index"), {
				search: search.value,
				type: selectedType.value,
				status: selectedStatus.value
			}, {
				preserveState: true,
				replace: true
			});
		};
		const resetFilter = () => {
			search.value = "";
			selectedType.value = "all";
			selectedStatus.value = "all";
			applyFilter();
		};
		const isCreateModalOpen = ref(false);
		const form = useForm({
			title: "",
			meeting_type: "dewan_guru",
			meeting_date: (/* @__PURE__ */ new Date()).toISOString().substring(0, 10),
			start_time: "08:30",
			end_time: "11:00",
			location: "Ruang Guru & Meeting Hall",
			meeting_link: "",
			leader_user_id: "",
			secretary_user_id: "",
			agenda: "",
			target_audience: "Seluruh Dewan Guru & Staf TU",
			auto_invite_teachers: true,
			auto_invite_parents: false
		});
		watch(() => form.meeting_type, (newType) => {
			if (newType === "wali_murid") {
				form.auto_invite_teachers = false;
				form.auto_invite_parents = true;
				form.target_audience = "Orang Tua / Wali Murid";
			} else if (newType === "komite") {
				form.auto_invite_teachers = false;
				form.auto_invite_parents = true;
				form.target_audience = "Pengurus & Anggota Komite Sekolah";
			} else {
				form.auto_invite_teachers = true;
				form.auto_invite_parents = false;
				form.target_audience = "Seluruh Dewan Guru & Staf TU";
			}
		});
		const openCreateModal = () => {
			form.reset();
			form.meeting_date = (/* @__PURE__ */ new Date()).toISOString().substring(0, 10);
			form.start_time = "08:30";
			form.end_time = "11:00";
			form.location = "Ruang Guru & Meeting Hall";
			form.target_audience = "Seluruh Dewan Guru & Staf TU";
			form.auto_invite_teachers = true;
			form.auto_invite_parents = false;
			if (props.teachers.length > 0) form.leader_user_id = props.teachers[0].id;
			isCreateModalOpen.value = true;
		};
		const submitCreate = () => {
			form.post(route("academic.meetings.store"), { onSuccess: () => isCreateModalOpen.value = false });
		};
		const deleteMeeting = (meeting) => {
			if (confirm(`Yakin ingin menghapus agenda rapat '${meeting.title}'?`)) router.delete(route("academic.meetings.destroy", meeting.id));
		};
		const meetingTypeLabels = {
			dewan_guru: "Rapat Dewan Guru",
			pleno: "Rapat Pleno",
			wali_murid: "Pertemuan Orang Tua / Wali",
			komite: "Rapat Komite Sekolah",
			koordinasi_jurusan: "Koordinasi Jurusan / KKG",
			kedisiplinan: "Evaluasi & Kedisiplinan",
			lainnya: "Rapat Umum"
		};
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push(ssrRenderComponent(unref(Head), { title: "Manajemen Rapat, Notulen & BAP Digital" }, null, _parent));
			_push(ssrRenderComponent(_sfc_main$1, { "section-title": "Operasional Sekolah" }, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(`<div class="p-4 sm:p-8 max-w-7xl w-full min-w-0 mx-auto space-y-6 sm:space-y-8"${_scopeId}><div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4"${_scopeId}><div${_scopeId}><h1 class="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2"${_scopeId}><span${_scopeId}>📋</span> Manajemen Rapat, Notulen &amp; BAP Digital </h1><p class="text-xs text-slate-500 mt-1"${_scopeId}> Paperless meeting management: penjadwalan, presensi tanda tangan digital di HP, notulen, dan cetak Berita Acara (BAP) PDF resmi. </p></div><button class="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black shadow-md shadow-indigo-600/30 flex items-center gap-2 transition-all self-start sm:self-auto"${_scopeId}><span${_scopeId}>+</span> Jadwalkan Rapat Baru </button></div><div class="grid grid-cols-2 sm:grid-cols-4 gap-4"${_scopeId}><div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs"${_scopeId}><span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider block"${_scopeId}>Total Agenda Rapat</span><span class="text-2xl font-black text-slate-900 mt-1 block"${_scopeId}>${ssrInterpolate(__props.stats.total)}</span></div><div class="bg-white p-5 rounded-2xl border border-blue-200 bg-blue-50/20 shadow-2xs"${_scopeId}><span class="text-[10px] font-bold text-blue-600 uppercase tracking-wider block"${_scopeId}>Rapat Mendatang</span><span class="text-2xl font-black text-blue-700 mt-1 block"${_scopeId}>${ssrInterpolate(__props.stats.scheduled)}</span></div><div class="bg-white p-5 rounded-2xl border border-amber-200 bg-amber-50/20 shadow-2xs"${_scopeId}><span class="text-[10px] font-bold text-amber-600 uppercase tracking-wider block"${_scopeId}>Sedang Berlangsung</span><span class="text-2xl font-black text-amber-700 mt-1 block"${_scopeId}>${ssrInterpolate(__props.stats.ongoing)}</span></div><div class="bg-white p-5 rounded-2xl border border-emerald-200 bg-emerald-50/20 shadow-2xs"${_scopeId}><span class="text-[10px] font-bold text-emerald-600 uppercase tracking-wider block"${_scopeId}>BAP Resmi Terbit (Selesai)</span><span class="text-2xl font-black text-emerald-700 mt-1 block"${_scopeId}>${ssrInterpolate(__props.stats.completed)}</span></div></div><div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3"${_scopeId}><div class="flex flex-wrap items-center gap-2 flex-1 min-w-0"${_scopeId}><input${ssrRenderAttr("value", search.value)} type="text" placeholder="Cari Judul / Tempat / Agenda / No. BAP..." class="px-3.5 py-1.5 border border-slate-300 rounded-xl text-xs w-full sm:w-64 focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"${_scopeId}><select class="w-full sm:w-auto px-3 py-1.5 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"${_scopeId}><option value="all"${ssrIncludeBooleanAttr(Array.isArray(selectedType.value) ? ssrLooseContain(selectedType.value, "all") : ssrLooseEqual(selectedType.value, "all")) ? " selected" : ""}${_scopeId}>Semua Jenis Rapat</option><option value="dewan_guru"${ssrIncludeBooleanAttr(Array.isArray(selectedType.value) ? ssrLooseContain(selectedType.value, "dewan_guru") : ssrLooseEqual(selectedType.value, "dewan_guru")) ? " selected" : ""}${_scopeId}>Rapat Dewan Guru</option><option value="pleno"${ssrIncludeBooleanAttr(Array.isArray(selectedType.value) ? ssrLooseContain(selectedType.value, "pleno") : ssrLooseEqual(selectedType.value, "pleno")) ? " selected" : ""}${_scopeId}>Rapat Pleno</option><option value="wali_murid"${ssrIncludeBooleanAttr(Array.isArray(selectedType.value) ? ssrLooseContain(selectedType.value, "wali_murid") : ssrLooseEqual(selectedType.value, "wali_murid")) ? " selected" : ""}${_scopeId}>Pertemuan Orang Tua</option><option value="komite"${ssrIncludeBooleanAttr(Array.isArray(selectedType.value) ? ssrLooseContain(selectedType.value, "komite") : ssrLooseEqual(selectedType.value, "komite")) ? " selected" : ""}${_scopeId}>Rapat Komite Sekolah</option><option value="koordinasi_jurusan"${ssrIncludeBooleanAttr(Array.isArray(selectedType.value) ? ssrLooseContain(selectedType.value, "koordinasi_jurusan") : ssrLooseEqual(selectedType.value, "koordinasi_jurusan")) ? " selected" : ""}${_scopeId}>Koordinasi Jurusan</option><option value="kedisiplinan"${ssrIncludeBooleanAttr(Array.isArray(selectedType.value) ? ssrLooseContain(selectedType.value, "kedisiplinan") : ssrLooseEqual(selectedType.value, "kedisiplinan")) ? " selected" : ""}${_scopeId}>Kedisiplinan</option></select><select class="px-3 py-1.5 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"${_scopeId}><option value="all"${ssrIncludeBooleanAttr(Array.isArray(selectedStatus.value) ? ssrLooseContain(selectedStatus.value, "all") : ssrLooseEqual(selectedStatus.value, "all")) ? " selected" : ""}${_scopeId}>Semua Status</option><option value="scheduled"${ssrIncludeBooleanAttr(Array.isArray(selectedStatus.value) ? ssrLooseContain(selectedStatus.value, "scheduled") : ssrLooseEqual(selectedStatus.value, "scheduled")) ? " selected" : ""}${_scopeId}>Terjadwal</option><option value="ongoing"${ssrIncludeBooleanAttr(Array.isArray(selectedStatus.value) ? ssrLooseContain(selectedStatus.value, "ongoing") : ssrLooseEqual(selectedStatus.value, "ongoing")) ? " selected" : ""}${_scopeId}>Sedang Berlangsung</option><option value="completed"${ssrIncludeBooleanAttr(Array.isArray(selectedStatus.value) ? ssrLooseContain(selectedStatus.value, "completed") : ssrLooseEqual(selectedStatus.value, "completed")) ? " selected" : ""}${_scopeId}>Selesai (BAP Terbit)</option><option value="cancelled"${ssrIncludeBooleanAttr(Array.isArray(selectedStatus.value) ? ssrLooseContain(selectedStatus.value, "cancelled") : ssrLooseEqual(selectedStatus.value, "cancelled")) ? " selected" : ""}${_scopeId}>Dibatalkan</option></select><button class="px-3 py-1.5 bg-slate-800 text-white rounded-xl text-xs font-bold hover:bg-slate-900"${_scopeId}> Filter </button><button class="px-3 py-1.5 bg-slate-100 text-slate-600 rounded-xl text-xs hover:bg-slate-200"${_scopeId}> Reset </button></div></div>`);
						if (__props.meetings.data.length === 0) _push(`<div class="text-center py-16 bg-white rounded-3xl border border-slate-200 shadow-xs space-y-2"${_scopeId}><span class="text-4xl block"${_scopeId}>📅</span><h3 class="text-base font-bold text-slate-700"${_scopeId}>Belum Ada Agenda Rapat</h3><p class="text-xs text-slate-400"${_scopeId}>Jadwalkan rapat dewan guru, pleno, atau komite sekolah dengan menekan tombol di atas.</p></div>`);
						else {
							_push(`<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"${_scopeId}><!--[-->`);
							ssrRenderList(__props.meetings.data, (m) => {
								_push(`<div class="bg-white rounded-3xl border border-slate-200 shadow-xs hover:shadow-lg transition-all p-6 flex flex-col justify-between space-y-5"${_scopeId}><div${_scopeId}><div class="flex items-center justify-between gap-2"${_scopeId}><span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-100"${_scopeId}>${ssrInterpolate(meetingTypeLabels[m.meeting_type] || "Rapat")}</span><span class="${ssrRenderClass(["px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider", m.status === "completed" ? "bg-emerald-100 text-emerald-800" : m.status === "ongoing" ? "bg-amber-100 text-amber-800 animate-pulse" : m.status === "cancelled" ? "bg-rose-100 text-rose-800" : "bg-blue-100 text-blue-800"])}"${_scopeId}>${ssrInterpolate(m.status === "completed" ? "BAP Terbit" : m.status)}</span></div><h3 class="font-extrabold text-slate-900 text-base mt-2.5 leading-snug"${_scopeId}>${ssrInterpolate(m.title)}</h3><span class="text-[10px] font-mono text-slate-400 block mt-0.5"${_scopeId}> No. BAP: ${ssrInterpolate(m.meeting_number || "-")}</span><div class="mt-4 pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-600"${_scopeId}><div class="flex items-center gap-2"${_scopeId}><span${_scopeId}>📅</span><span class="font-bold text-slate-800"${_scopeId}>${ssrInterpolate(new Date(m.meeting_date).toLocaleDateString("id-ID", {
									weekday: "long",
									year: "numeric",
									month: "short",
									day: "numeric"
								}))}</span></div><div class="flex items-center gap-2"${_scopeId}><span${_scopeId}>⏰</span><span${_scopeId}>${ssrInterpolate(m.start_time)} WIB ${ssrInterpolate(m.end_time ? `s/d ${m.end_time} WIB` : "s/d Selesai")}</span></div><div class="flex items-center gap-2"${_scopeId}><span${_scopeId}>📍</span><span class="truncate"${_scopeId}>${ssrInterpolate(m.location)}</span></div><div class="flex items-center gap-2 text-slate-500"${_scopeId}><span${_scopeId}>👤</span><span${_scopeId}>Pimpinan: <strong${_scopeId}>${ssrInterpolate(m.leader_name || m.leader_user?.name || "Kepala Sekolah")}</strong></span></div><div class="flex items-center gap-2 text-slate-500"${_scopeId}><span${_scopeId}>👥</span><span${_scopeId}>Presensi: <strong${_scopeId}>${ssrInterpolate(m.attendances_count || 0)} Peserta Terdaftar</strong></span></div></div></div><div class="flex items-center justify-between pt-3 border-t border-slate-100 gap-2"${_scopeId}>`);
								_push(ssrRenderComponent(unref(Link), {
									href: _ctx.route("academic.meetings.show", m.id),
									class: "px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-2xs flex-1 justify-center"
								}, {
									default: withCtx((_, _push, _parent, _scopeId) => {
										if (_push) _push(`<span${_scopeId}>📝</span> Ruang Rapat &amp; Notulen `);
										else return [createVNode("span", null, "📝"), createTextVNode(" Ruang Rapat & Notulen ")];
									}),
									_: 2
								}, _parent, _scopeId));
								_push(`<a${ssrRenderAttr("href", _ctx.route("academic.meetings.invitation-pdf", m.id))} target="_blank" class="p-2 bg-sky-50 hover:bg-sky-100 text-sky-700 rounded-xl text-xs font-bold transition-colors" title="Unduh / Cetak Surat Undangan Rapat PDF"${_scopeId}><span${_scopeId}>✉️</span></a><a${ssrRenderAttr("href", _ctx.route("academic.meetings.bap-pdf", m.id))} target="_blank" class="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors" title="Unduh / Cetak Berita Acara (BAP) PDF"${_scopeId}><span${_scopeId}>🖨️</span></a><button class="p-2 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl text-xs transition-colors" title="Hapus Agenda"${_scopeId}><span${_scopeId}>🗑️</span></button></div></div>`);
							});
							_push(`<!--]--></div>`);
						}
						_push(`</div>`);
						if (isCreateModalOpen.value) {
							_push(`<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"${_scopeId}><div class="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-150"${_scopeId}><div class="flex items-center justify-between border-b border-slate-100 pb-3"${_scopeId}><h3 class="font-extrabold text-slate-900 text-base"${_scopeId}>Jadwalkan Agenda Rapat Baru</h3><button class="text-slate-400 hover:text-slate-600"${_scopeId}>✕</button></div><form class="space-y-4 text-xs"${_scopeId}><div${_scopeId}><label class="block font-bold text-slate-700 mb-1"${_scopeId}>Nama / Judul Rapat <span class="text-rose-500"${_scopeId}>*</span></label><input${ssrRenderAttr("value", unref(form).title)} type="text" placeholder="Contoh: Rapat Pleno Evaluasi Kurikulum &amp; KBM" required class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"${_scopeId}></div><div class="grid grid-cols-1 sm:grid-cols-2 gap-3"${_scopeId}><div${_scopeId}><label class="block font-bold text-slate-700 mb-1"${_scopeId}>Jenis Rapat</label><select class="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"${_scopeId}><option value="dewan_guru"${ssrIncludeBooleanAttr(Array.isArray(unref(form).meeting_type) ? ssrLooseContain(unref(form).meeting_type, "dewan_guru") : ssrLooseEqual(unref(form).meeting_type, "dewan_guru")) ? " selected" : ""}${_scopeId}>Rapat Dewan Guru</option><option value="pleno"${ssrIncludeBooleanAttr(Array.isArray(unref(form).meeting_type) ? ssrLooseContain(unref(form).meeting_type, "pleno") : ssrLooseEqual(unref(form).meeting_type, "pleno")) ? " selected" : ""}${_scopeId}>Rapat Pleno Sekolah</option><option value="wali_murid"${ssrIncludeBooleanAttr(Array.isArray(unref(form).meeting_type) ? ssrLooseContain(unref(form).meeting_type, "wali_murid") : ssrLooseEqual(unref(form).meeting_type, "wali_murid")) ? " selected" : ""}${_scopeId}>Pertemuan Orang Tua / Wali</option><option value="komite"${ssrIncludeBooleanAttr(Array.isArray(unref(form).meeting_type) ? ssrLooseContain(unref(form).meeting_type, "komite") : ssrLooseEqual(unref(form).meeting_type, "komite")) ? " selected" : ""}${_scopeId}>Rapat Komite Sekolah</option><option value="koordinasi_jurusan"${ssrIncludeBooleanAttr(Array.isArray(unref(form).meeting_type) ? ssrLooseContain(unref(form).meeting_type, "koordinasi_jurusan") : ssrLooseEqual(unref(form).meeting_type, "koordinasi_jurusan")) ? " selected" : ""}${_scopeId}>Koordinasi Jurusan / KKG</option><option value="kedisiplinan"${ssrIncludeBooleanAttr(Array.isArray(unref(form).meeting_type) ? ssrLooseContain(unref(form).meeting_type, "kedisiplinan") : ssrLooseEqual(unref(form).meeting_type, "kedisiplinan")) ? " selected" : ""}${_scopeId}>Rapat Evaluasi Kedisiplinan</option><option value="lainnya"${ssrIncludeBooleanAttr(Array.isArray(unref(form).meeting_type) ? ssrLooseContain(unref(form).meeting_type, "lainnya") : ssrLooseEqual(unref(form).meeting_type, "lainnya")) ? " selected" : ""}${_scopeId}>Lainnya / Umum</option></select></div><div${_scopeId}><label class="block font-bold text-slate-700 mb-1"${_scopeId}>Tanggal Rapat <span class="text-rose-500"${_scopeId}>*</span></label><input${ssrRenderAttr("value", unref(form).meeting_date)} type="date" required class="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"${_scopeId}></div></div><div class="grid grid-cols-2 gap-3"${_scopeId}><div${_scopeId}><label class="block font-bold text-slate-700 mb-1"${_scopeId}>Waktu Mulai <span class="text-rose-500"${_scopeId}>*</span></label><input${ssrRenderAttr("value", unref(form).start_time)} type="time" required class="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"${_scopeId}></div><div${_scopeId}><label class="block font-bold text-slate-700 mb-1"${_scopeId}>Waktu Selesai</label><input${ssrRenderAttr("value", unref(form).end_time)} type="time" class="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"${_scopeId}></div></div><div${_scopeId}><label class="block font-bold text-slate-700 mb-1"${_scopeId}>Tempat / Ruang Pertemuan <span class="text-rose-500"${_scopeId}>*</span></label><input${ssrRenderAttr("value", unref(form).location)} type="text" placeholder="Contoh: Ruang Guru / Meeting Hall / Lab Multimedia" required class="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"${_scopeId}></div><div${_scopeId}><label class="block font-bold text-slate-700 mb-1"${_scopeId}>Tautan Rapat Online (Opsional - Zoom / Google Meet)</label><input${ssrRenderAttr("value", unref(form).meeting_link)} type="url" placeholder="https://meet.google.com/xyz-abcd-efg" class="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"${_scopeId}></div><div class="grid grid-cols-1 sm:grid-cols-2 gap-3"${_scopeId}><div${_scopeId}><label class="block font-bold text-slate-700 mb-1"${_scopeId}>Pimpinan Rapat</label><select class="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"${_scopeId}><option value=""${ssrIncludeBooleanAttr(Array.isArray(unref(form).leader_user_id) ? ssrLooseContain(unref(form).leader_user_id, "") : ssrLooseEqual(unref(form).leader_user_id, "")) ? " selected" : ""}${_scopeId}>-- Pilih Pimpinan Rapat --</option><!--[-->`);
							ssrRenderList(__props.teachers, (t) => {
								_push(`<option${ssrRenderAttr("value", t.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(form).leader_user_id) ? ssrLooseContain(unref(form).leader_user_id, t.id) : ssrLooseEqual(unref(form).leader_user_id, t.id)) ? " selected" : ""}${_scopeId}>${ssrInterpolate(t.name)}</option>`);
							});
							_push(`<!--]--></select></div><div${_scopeId}><label class="block font-bold text-slate-700 mb-1"${_scopeId}>Notulis / Sekretaris</label><select class="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"${_scopeId}><option value=""${ssrIncludeBooleanAttr(Array.isArray(unref(form).secretary_user_id) ? ssrLooseContain(unref(form).secretary_user_id, "") : ssrLooseEqual(unref(form).secretary_user_id, "")) ? " selected" : ""}${_scopeId}>-- Pilih Notulis Rapat --</option><!--[-->`);
							ssrRenderList(__props.teachers, (t) => {
								_push(`<option${ssrRenderAttr("value", t.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(form).secretary_user_id) ? ssrLooseContain(unref(form).secretary_user_id, t.id) : ssrLooseEqual(unref(form).secretary_user_id, t.id)) ? " selected" : ""}${_scopeId}>${ssrInterpolate(t.name)}</option>`);
							});
							_push(`<!--]--></select></div></div><div${_scopeId}><label class="block font-bold text-slate-700 mb-1"${_scopeId}>Pokok Bahasan / Agenda</label><textarea rows="3" placeholder="Tuliskan poin-poin agenda yang akan dibahas..." class="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"${_scopeId}>${ssrInterpolate(unref(form).agenda)}</textarea></div><div class="p-3 bg-indigo-50/60 border border-indigo-100 rounded-2xl space-y-2"${_scopeId}><label class="flex items-center gap-2.5 cursor-pointer"${_scopeId}><input type="checkbox"${ssrIncludeBooleanAttr(Array.isArray(unref(form).auto_invite_teachers) ? ssrLooseContain(unref(form).auto_invite_teachers, null) : unref(form).auto_invite_teachers) ? " checked" : ""} class="accent-indigo-600 rounded"${_scopeId}><span class="font-bold text-indigo-900"${_scopeId}>Otomatis Masukkan Seluruh Dewan Guru ke Lembar Presensi</span></label><label class="flex items-center gap-2.5 cursor-pointer"${_scopeId}><input type="checkbox"${ssrIncludeBooleanAttr(Array.isArray(unref(form).auto_invite_parents) ? ssrLooseContain(unref(form).auto_invite_parents, null) : unref(form).auto_invite_parents) ? " checked" : ""} class="accent-indigo-600 rounded"${_scopeId}><span class="font-bold text-sky-900"${_scopeId}>Otomatis Masukkan Seluruh Orang Tua / Wali Murid ke Lembar Presensi (Cocok untuk Rapat Wali Murid)</span></label></div><div class="flex items-center justify-between pt-3 border-t border-slate-100"${_scopeId}><button type="button" class="px-4 py-2 border rounded-xl text-slate-600"${_scopeId}>Batal</button><button type="submit"${ssrIncludeBooleanAttr(unref(form).processing) ? " disabled" : ""} class="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-md shadow-indigo-600/20"${_scopeId}>${ssrInterpolate(unref(form).processing ? "Menyimpan..." : "Jadwalkan Rapat")}</button></div></form></div></div>`);
						} else _push(`<!---->`);
					} else return [createVNode("div", { class: "p-4 sm:p-8 max-w-7xl w-full min-w-0 mx-auto space-y-6 sm:space-y-8" }, [
						createVNode("div", { class: "flex flex-col sm:flex-row sm:items-center justify-between gap-4" }, [createVNode("div", null, [createVNode("h1", { class: "text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2" }, [createVNode("span", null, "📋"), createTextVNode(" Manajemen Rapat, Notulen & BAP Digital ")]), createVNode("p", { class: "text-xs text-slate-500 mt-1" }, " Paperless meeting management: penjadwalan, presensi tanda tangan digital di HP, notulen, dan cetak Berita Acara (BAP) PDF resmi. ")]), createVNode("button", {
							onClick: openCreateModal,
							class: "px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black shadow-md shadow-indigo-600/30 flex items-center gap-2 transition-all self-start sm:self-auto"
						}, [createVNode("span", null, "+"), createTextVNode(" Jadwalkan Rapat Baru ")])]),
						createVNode("div", { class: "grid grid-cols-2 sm:grid-cols-4 gap-4" }, [
							createVNode("div", { class: "bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs" }, [createVNode("span", { class: "text-[10px] font-bold text-slate-400 uppercase tracking-wider block" }, "Total Agenda Rapat"), createVNode("span", { class: "text-2xl font-black text-slate-900 mt-1 block" }, toDisplayString(__props.stats.total), 1)]),
							createVNode("div", { class: "bg-white p-5 rounded-2xl border border-blue-200 bg-blue-50/20 shadow-2xs" }, [createVNode("span", { class: "text-[10px] font-bold text-blue-600 uppercase tracking-wider block" }, "Rapat Mendatang"), createVNode("span", { class: "text-2xl font-black text-blue-700 mt-1 block" }, toDisplayString(__props.stats.scheduled), 1)]),
							createVNode("div", { class: "bg-white p-5 rounded-2xl border border-amber-200 bg-amber-50/20 shadow-2xs" }, [createVNode("span", { class: "text-[10px] font-bold text-amber-600 uppercase tracking-wider block" }, "Sedang Berlangsung"), createVNode("span", { class: "text-2xl font-black text-amber-700 mt-1 block" }, toDisplayString(__props.stats.ongoing), 1)]),
							createVNode("div", { class: "bg-white p-5 rounded-2xl border border-emerald-200 bg-emerald-50/20 shadow-2xs" }, [createVNode("span", { class: "text-[10px] font-bold text-emerald-600 uppercase tracking-wider block" }, "BAP Resmi Terbit (Selesai)"), createVNode("span", { class: "text-2xl font-black text-emerald-700 mt-1 block" }, toDisplayString(__props.stats.completed), 1)])
						]),
						createVNode("div", { class: "bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3" }, [createVNode("div", { class: "flex flex-wrap items-center gap-2 flex-1 min-w-0" }, [
							withDirectives(createVNode("input", {
								"onUpdate:modelValue": ($event) => search.value = $event,
								onKeyup: withKeys(applyFilter, ["enter"]),
								type: "text",
								placeholder: "Cari Judul / Tempat / Agenda / No. BAP...",
								class: "px-3.5 py-1.5 border border-slate-300 rounded-xl text-xs w-full sm:w-64 focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
							}, null, 40, ["onUpdate:modelValue"]), [[vModelText, search.value]]),
							withDirectives(createVNode("select", {
								"onUpdate:modelValue": ($event) => selectedType.value = $event,
								onChange: applyFilter,
								class: "w-full sm:w-auto px-3 py-1.5 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
							}, [
								createVNode("option", { value: "all" }, "Semua Jenis Rapat"),
								createVNode("option", { value: "dewan_guru" }, "Rapat Dewan Guru"),
								createVNode("option", { value: "pleno" }, "Rapat Pleno"),
								createVNode("option", { value: "wali_murid" }, "Pertemuan Orang Tua"),
								createVNode("option", { value: "komite" }, "Rapat Komite Sekolah"),
								createVNode("option", { value: "koordinasi_jurusan" }, "Koordinasi Jurusan"),
								createVNode("option", { value: "kedisiplinan" }, "Kedisiplinan")
							], 40, ["onUpdate:modelValue"]), [[vModelSelect, selectedType.value]]),
							withDirectives(createVNode("select", {
								"onUpdate:modelValue": ($event) => selectedStatus.value = $event,
								onChange: applyFilter,
								class: "px-3 py-1.5 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
							}, [
								createVNode("option", { value: "all" }, "Semua Status"),
								createVNode("option", { value: "scheduled" }, "Terjadwal"),
								createVNode("option", { value: "ongoing" }, "Sedang Berlangsung"),
								createVNode("option", { value: "completed" }, "Selesai (BAP Terbit)"),
								createVNode("option", { value: "cancelled" }, "Dibatalkan")
							], 40, ["onUpdate:modelValue"]), [[vModelSelect, selectedStatus.value]]),
							createVNode("button", {
								onClick: applyFilter,
								class: "px-3 py-1.5 bg-slate-800 text-white rounded-xl text-xs font-bold hover:bg-slate-900"
							}, " Filter "),
							createVNode("button", {
								onClick: resetFilter,
								class: "px-3 py-1.5 bg-slate-100 text-slate-600 rounded-xl text-xs hover:bg-slate-200"
							}, " Reset ")
						])]),
						__props.meetings.data.length === 0 ? (openBlock(), createBlock("div", {
							key: 0,
							class: "text-center py-16 bg-white rounded-3xl border border-slate-200 shadow-xs space-y-2"
						}, [
							createVNode("span", { class: "text-4xl block" }, "📅"),
							createVNode("h3", { class: "text-base font-bold text-slate-700" }, "Belum Ada Agenda Rapat"),
							createVNode("p", { class: "text-xs text-slate-400" }, "Jadwalkan rapat dewan guru, pleno, atau komite sekolah dengan menekan tombol di atas.")
						])) : (openBlock(), createBlock("div", {
							key: 1,
							class: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
						}, [(openBlock(true), createBlock(Fragment, null, renderList(__props.meetings.data, (m) => {
							return openBlock(), createBlock("div", {
								key: m.id,
								class: "bg-white rounded-3xl border border-slate-200 shadow-xs hover:shadow-lg transition-all p-6 flex flex-col justify-between space-y-5"
							}, [createVNode("div", null, [
								createVNode("div", { class: "flex items-center justify-between gap-2" }, [createVNode("span", { class: "px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-100" }, toDisplayString(meetingTypeLabels[m.meeting_type] || "Rapat"), 1), createVNode("span", { class: ["px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider", m.status === "completed" ? "bg-emerald-100 text-emerald-800" : m.status === "ongoing" ? "bg-amber-100 text-amber-800 animate-pulse" : m.status === "cancelled" ? "bg-rose-100 text-rose-800" : "bg-blue-100 text-blue-800"] }, toDisplayString(m.status === "completed" ? "BAP Terbit" : m.status), 3)]),
								createVNode("h3", { class: "font-extrabold text-slate-900 text-base mt-2.5 leading-snug" }, toDisplayString(m.title), 1),
								createVNode("span", { class: "text-[10px] font-mono text-slate-400 block mt-0.5" }, " No. BAP: " + toDisplayString(m.meeting_number || "-"), 1),
								createVNode("div", { class: "mt-4 pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-600" }, [
									createVNode("div", { class: "flex items-center gap-2" }, [createVNode("span", null, "📅"), createVNode("span", { class: "font-bold text-slate-800" }, toDisplayString(new Date(m.meeting_date).toLocaleDateString("id-ID", {
										weekday: "long",
										year: "numeric",
										month: "short",
										day: "numeric"
									})), 1)]),
									createVNode("div", { class: "flex items-center gap-2" }, [createVNode("span", null, "⏰"), createVNode("span", null, toDisplayString(m.start_time) + " WIB " + toDisplayString(m.end_time ? `s/d ${m.end_time} WIB` : "s/d Selesai"), 1)]),
									createVNode("div", { class: "flex items-center gap-2" }, [createVNode("span", null, "📍"), createVNode("span", { class: "truncate" }, toDisplayString(m.location), 1)]),
									createVNode("div", { class: "flex items-center gap-2 text-slate-500" }, [createVNode("span", null, "👤"), createVNode("span", null, [createTextVNode("Pimpinan: "), createVNode("strong", null, toDisplayString(m.leader_name || m.leader_user?.name || "Kepala Sekolah"), 1)])]),
									createVNode("div", { class: "flex items-center gap-2 text-slate-500" }, [createVNode("span", null, "👥"), createVNode("span", null, [createTextVNode("Presensi: "), createVNode("strong", null, toDisplayString(m.attendances_count || 0) + " Peserta Terdaftar", 1)])])
								])
							]), createVNode("div", { class: "flex items-center justify-between pt-3 border-t border-slate-100 gap-2" }, [
								createVNode(unref(Link), {
									href: _ctx.route("academic.meetings.show", m.id),
									class: "px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-2xs flex-1 justify-center"
								}, {
									default: withCtx(() => [createVNode("span", null, "📝"), createTextVNode(" Ruang Rapat & Notulen ")]),
									_: 1
								}, 8, ["href"]),
								createVNode("a", {
									href: _ctx.route("academic.meetings.invitation-pdf", m.id),
									target: "_blank",
									class: "p-2 bg-sky-50 hover:bg-sky-100 text-sky-700 rounded-xl text-xs font-bold transition-colors",
									title: "Unduh / Cetak Surat Undangan Rapat PDF"
								}, [createVNode("span", null, "✉️")], 8, ["href"]),
								createVNode("a", {
									href: _ctx.route("academic.meetings.bap-pdf", m.id),
									target: "_blank",
									class: "p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors",
									title: "Unduh / Cetak Berita Acara (BAP) PDF"
								}, [createVNode("span", null, "🖨️")], 8, ["href"]),
								createVNode("button", {
									onClick: ($event) => deleteMeeting(m),
									class: "p-2 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl text-xs transition-colors",
									title: "Hapus Agenda"
								}, [createVNode("span", null, "🗑️")], 8, ["onClick"])
							])]);
						}), 128))]))
					]), isCreateModalOpen.value ? (openBlock(), createBlock("div", {
						key: 0,
						class: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
					}, [createVNode("div", { class: "bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-150" }, [createVNode("div", { class: "flex items-center justify-between border-b border-slate-100 pb-3" }, [createVNode("h3", { class: "font-extrabold text-slate-900 text-base" }, "Jadwalkan Agenda Rapat Baru"), createVNode("button", {
						onClick: ($event) => isCreateModalOpen.value = false,
						class: "text-slate-400 hover:text-slate-600"
					}, "✕", 8, ["onClick"])]), createVNode("form", {
						onSubmit: withModifiers(submitCreate, ["prevent"]),
						class: "space-y-4 text-xs"
					}, [
						createVNode("div", null, [createVNode("label", { class: "block font-bold text-slate-700 mb-1" }, [createTextVNode("Nama / Judul Rapat "), createVNode("span", { class: "text-rose-500" }, "*")]), withDirectives(createVNode("input", {
							"onUpdate:modelValue": ($event) => unref(form).title = $event,
							type: "text",
							placeholder: "Contoh: Rapat Pleno Evaluasi Kurikulum & KBM",
							required: "",
							class: "w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
						}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(form).title]])]),
						createVNode("div", { class: "grid grid-cols-1 sm:grid-cols-2 gap-3" }, [createVNode("div", null, [createVNode("label", { class: "block font-bold text-slate-700 mb-1" }, "Jenis Rapat"), withDirectives(createVNode("select", {
							"onUpdate:modelValue": ($event) => unref(form).meeting_type = $event,
							class: "w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
						}, [
							createVNode("option", { value: "dewan_guru" }, "Rapat Dewan Guru"),
							createVNode("option", { value: "pleno" }, "Rapat Pleno Sekolah"),
							createVNode("option", { value: "wali_murid" }, "Pertemuan Orang Tua / Wali"),
							createVNode("option", { value: "komite" }, "Rapat Komite Sekolah"),
							createVNode("option", { value: "koordinasi_jurusan" }, "Koordinasi Jurusan / KKG"),
							createVNode("option", { value: "kedisiplinan" }, "Rapat Evaluasi Kedisiplinan"),
							createVNode("option", { value: "lainnya" }, "Lainnya / Umum")
						], 8, ["onUpdate:modelValue"]), [[vModelSelect, unref(form).meeting_type]])]), createVNode("div", null, [createVNode("label", { class: "block font-bold text-slate-700 mb-1" }, [createTextVNode("Tanggal Rapat "), createVNode("span", { class: "text-rose-500" }, "*")]), withDirectives(createVNode("input", {
							"onUpdate:modelValue": ($event) => unref(form).meeting_date = $event,
							type: "date",
							required: "",
							class: "w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
						}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(form).meeting_date]])])]),
						createVNode("div", { class: "grid grid-cols-2 gap-3" }, [createVNode("div", null, [createVNode("label", { class: "block font-bold text-slate-700 mb-1" }, [createTextVNode("Waktu Mulai "), createVNode("span", { class: "text-rose-500" }, "*")]), withDirectives(createVNode("input", {
							"onUpdate:modelValue": ($event) => unref(form).start_time = $event,
							type: "time",
							required: "",
							class: "w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
						}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(form).start_time]])]), createVNode("div", null, [createVNode("label", { class: "block font-bold text-slate-700 mb-1" }, "Waktu Selesai"), withDirectives(createVNode("input", {
							"onUpdate:modelValue": ($event) => unref(form).end_time = $event,
							type: "time",
							class: "w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
						}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(form).end_time]])])]),
						createVNode("div", null, [createVNode("label", { class: "block font-bold text-slate-700 mb-1" }, [createTextVNode("Tempat / Ruang Pertemuan "), createVNode("span", { class: "text-rose-500" }, "*")]), withDirectives(createVNode("input", {
							"onUpdate:modelValue": ($event) => unref(form).location = $event,
							type: "text",
							placeholder: "Contoh: Ruang Guru / Meeting Hall / Lab Multimedia",
							required: "",
							class: "w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
						}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(form).location]])]),
						createVNode("div", null, [createVNode("label", { class: "block font-bold text-slate-700 mb-1" }, "Tautan Rapat Online (Opsional - Zoom / Google Meet)"), withDirectives(createVNode("input", {
							"onUpdate:modelValue": ($event) => unref(form).meeting_link = $event,
							type: "url",
							placeholder: "https://meet.google.com/xyz-abcd-efg",
							class: "w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
						}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(form).meeting_link]])]),
						createVNode("div", { class: "grid grid-cols-1 sm:grid-cols-2 gap-3" }, [createVNode("div", null, [createVNode("label", { class: "block font-bold text-slate-700 mb-1" }, "Pimpinan Rapat"), withDirectives(createVNode("select", {
							"onUpdate:modelValue": ($event) => unref(form).leader_user_id = $event,
							class: "w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
						}, [createVNode("option", { value: "" }, "-- Pilih Pimpinan Rapat --"), (openBlock(true), createBlock(Fragment, null, renderList(__props.teachers, (t) => {
							return openBlock(), createBlock("option", {
								key: t.id,
								value: t.id
							}, toDisplayString(t.name), 9, ["value"]);
						}), 128))], 8, ["onUpdate:modelValue"]), [[vModelSelect, unref(form).leader_user_id]])]), createVNode("div", null, [createVNode("label", { class: "block font-bold text-slate-700 mb-1" }, "Notulis / Sekretaris"), withDirectives(createVNode("select", {
							"onUpdate:modelValue": ($event) => unref(form).secretary_user_id = $event,
							class: "w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
						}, [createVNode("option", { value: "" }, "-- Pilih Notulis Rapat --"), (openBlock(true), createBlock(Fragment, null, renderList(__props.teachers, (t) => {
							return openBlock(), createBlock("option", {
								key: t.id,
								value: t.id
							}, toDisplayString(t.name), 9, ["value"]);
						}), 128))], 8, ["onUpdate:modelValue"]), [[vModelSelect, unref(form).secretary_user_id]])])]),
						createVNode("div", null, [createVNode("label", { class: "block font-bold text-slate-700 mb-1" }, "Pokok Bahasan / Agenda"), withDirectives(createVNode("textarea", {
							"onUpdate:modelValue": ($event) => unref(form).agenda = $event,
							rows: "3",
							placeholder: "Tuliskan poin-poin agenda yang akan dibahas...",
							class: "w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
						}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(form).agenda]])]),
						createVNode("div", { class: "p-3 bg-indigo-50/60 border border-indigo-100 rounded-2xl space-y-2" }, [createVNode("label", { class: "flex items-center gap-2.5 cursor-pointer" }, [withDirectives(createVNode("input", {
							type: "checkbox",
							"onUpdate:modelValue": ($event) => unref(form).auto_invite_teachers = $event,
							class: "accent-indigo-600 rounded"
						}, null, 8, ["onUpdate:modelValue"]), [[vModelCheckbox, unref(form).auto_invite_teachers]]), createVNode("span", { class: "font-bold text-indigo-900" }, "Otomatis Masukkan Seluruh Dewan Guru ke Lembar Presensi")]), createVNode("label", { class: "flex items-center gap-2.5 cursor-pointer" }, [withDirectives(createVNode("input", {
							type: "checkbox",
							"onUpdate:modelValue": ($event) => unref(form).auto_invite_parents = $event,
							class: "accent-indigo-600 rounded"
						}, null, 8, ["onUpdate:modelValue"]), [[vModelCheckbox, unref(form).auto_invite_parents]]), createVNode("span", { class: "font-bold text-sky-900" }, "Otomatis Masukkan Seluruh Orang Tua / Wali Murid ke Lembar Presensi (Cocok untuk Rapat Wali Murid)")])]),
						createVNode("div", { class: "flex items-center justify-between pt-3 border-t border-slate-100" }, [createVNode("button", {
							type: "button",
							onClick: ($event) => isCreateModalOpen.value = false,
							class: "px-4 py-2 border rounded-xl text-slate-600"
						}, "Batal", 8, ["onClick"]), createVNode("button", {
							type: "submit",
							disabled: unref(form).processing,
							class: "px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-md shadow-indigo-600/20"
						}, toDisplayString(unref(form).processing ? "Menyimpan..." : "Jadwalkan Rapat"), 9, ["disabled"])])
					], 32)])])) : createCommentVNode("", true)];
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
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Meetings/Index.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
