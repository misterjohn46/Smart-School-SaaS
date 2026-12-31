import { Fragment, createBlock, createCommentVNode, createTextVNode, createVNode, openBlock, ref, renderList, toDisplayString, unref, useSSRContext, vModelCheckbox, vModelRadio, vModelSelect, vModelText, withCtx, withDirectives, withKeys, withModifiers } from "vue";
import { ssrIncludeBooleanAttr, ssrInterpolate, ssrLooseContain, ssrLooseEqual, ssrRenderAttr, ssrRenderClass, ssrRenderComponent, ssrRenderList } from "vue/server-renderer";
import { t as _sfc_main$1 } from "./AuthenticatedLayout-BjtEgjPw.js";
import { Head, Link, router, useForm } from "@inertiajs/vue3";
// resources/js/Pages/Ppdb/Admin/Index.vue
var _sfc_main = {
	__name: "Index",
	__ssrInlineRender: true,
	props: {
		registrations: Object,
		batches: Array,
		departments: Array,
		classrooms: Array,
		academicYears: Array,
		filters: Object,
		stats: Object
	},
	setup(__props) {
		const props = __props;
		const activeTab = ref("registrations");
		const search = ref(props.filters.search || "");
		const selectedBatch = ref(props.filters.batch_id || "all");
		const selectedStatus = ref(props.filters.status || "all");
		const selectedTrack = ref(props.filters.track || "all");
		const selectedDepartment = ref(props.filters.department_id || "all");
		const applyFilter = () => {
			router.get(route("academic.ppdb.index"), {
				search: search.value,
				batch_id: selectedBatch.value,
				status: selectedStatus.value,
				track: selectedTrack.value,
				department_id: selectedDepartment.value
			}, {
				preserveState: true,
				replace: true
			});
		};
		const resetFilter = () => {
			search.value = "";
			selectedBatch.value = "all";
			selectedStatus.value = "all";
			selectedTrack.value = "all";
			selectedDepartment.value = "all";
			applyFilter();
		};
		const isBatchModalOpen = ref(false);
		const isEditingBatch = ref(false);
		const editingBatchId = ref(null);
		const batchForm = useForm({
			academic_year_id: props.academicYears.length > 0 ? props.academicYears[0].id : "",
			name: "",
			start_date: "",
			end_date: "",
			announcement_date: "",
			registration_fee: 0,
			quota: 100,
			is_active: true,
			description: ""
		});
		const openCreateBatchModal = () => {
			isEditingBatch.value = false;
			editingBatchId.value = null;
			batchForm.reset();
			if (props.academicYears.length > 0) batchForm.academic_year_id = props.academicYears[0].id;
			batchForm.registration_fee = 0;
			batchForm.quota = 100;
			batchForm.is_active = true;
			isBatchModalOpen.value = true;
		};
		const openEditBatchModal = (batch) => {
			isEditingBatch.value = true;
			editingBatchId.value = batch.id;
			batchForm.academic_year_id = batch.academic_year_id;
			batchForm.name = batch.name;
			batchForm.start_date = batch.start_date ? batch.start_date.substring(0, 10) : "";
			batchForm.end_date = batch.end_date ? batch.end_date.substring(0, 10) : "";
			batchForm.announcement_date = batch.announcement_date ? batch.announcement_date.substring(0, 10) : "";
			batchForm.registration_fee = batch.registration_fee;
			batchForm.quota = batch.quota;
			batchForm.is_active = Boolean(batch.is_active);
			batchForm.description = batch.description || "";
			isBatchModalOpen.value = true;
		};
		const submitBatch = () => {
			if (isEditingBatch.value && editingBatchId.value) batchForm.put(route("academic.ppdb.batches.update", editingBatchId.value), { onSuccess: () => isBatchModalOpen.value = false });
			else batchForm.post(route("academic.ppdb.batches.store"), { onSuccess: () => isBatchModalOpen.value = false });
		};
		const deleteBatch = (batch) => {
			if (confirm(`Yakin ingin menghapus gelombang '${batch.name}'? Seluruh data pendaftar di dalamnya akan ikut terhapus.`)) router.delete(route("academic.ppdb.batches.destroy", batch.id));
		};
		const isVerifyModalOpen = ref(false);
		const selectedRegForVerify = ref(null);
		const verifyForm = useForm({
			status: "verified",
			rejection_reason: "",
			verification_notes: ""
		});
		const openVerifyModal = (reg) => {
			selectedRegForVerify.value = reg;
			verifyForm.status = "verified";
			verifyForm.rejection_reason = reg.rejection_reason || "";
			verifyForm.verification_notes = reg.verification_notes || "";
			isVerifyModalOpen.value = true;
		};
		const submitVerify = () => {
			if (!selectedRegForVerify.value) return;
			verifyForm.post(route("academic.ppdb.registrations.verify", selectedRegForVerify.value.id), { onSuccess: () => isVerifyModalOpen.value = false });
		};
		const isSelectionModalOpen = ref(false);
		const selectedRegForSelection = ref(null);
		const selectionForm = useForm({ status: "accepted" });
		const openSelectionModal = (reg) => {
			selectedRegForSelection.value = reg;
			selectionForm.status = reg.status === "accepted" ? "accepted" : "accepted";
			isSelectionModalOpen.value = true;
		};
		const submitSelection = () => {
			if (!selectedRegForSelection.value) return;
			selectionForm.post(route("academic.ppdb.registrations.selection", selectedRegForSelection.value.id), { onSuccess: () => isSelectionModalOpen.value = false });
		};
		const isEnrollModalOpen = ref(false);
		const selectedRegForEnroll = ref(null);
		const enrollForm = useForm({
			classroom_id: props.classrooms.length > 0 ? props.classrooms[0].id : "",
			password: "password"
		});
		const openEnrollModal = (reg) => {
			selectedRegForEnroll.value = reg;
			if (props.classrooms.length > 0) enrollForm.classroom_id = props.classrooms[0].id;
			enrollForm.password = "password";
			isEnrollModalOpen.value = true;
		};
		const submitEnroll = () => {
			if (!selectedRegForEnroll.value) return;
			enrollForm.post(route("academic.ppdb.registrations.enroll", selectedRegForEnroll.value.id), { onSuccess: () => isEnrollModalOpen.value = false });
		};
		const isBatchEnrollModalOpen = ref(false);
		const selectedRegIds = ref([]);
		const batchEnrollForm = useForm({
			registration_ids: [],
			classroom_id: props.classrooms.length > 0 ? props.classrooms[0].id : ""
		});
		const toggleSelectAll = (e) => {
			if (e.target.checked) selectedRegIds.value = props.registrations.data.filter((r) => r.status === "accepted").map((r) => r.id);
			else selectedRegIds.value = [];
		};
		const openBatchEnrollModal = () => {
			if (selectedRegIds.value.length === 0) {
				alert("Pilih setidaknya 1 calon siswa berstatus DITERIMA untuk dikonversi massal.");
				return;
			}
			batchEnrollForm.registration_ids = [...selectedRegIds.value];
			if (props.classrooms.length > 0) batchEnrollForm.classroom_id = props.classrooms[0].id;
			isBatchEnrollModalOpen.value = true;
		};
		const submitBatchEnroll = () => {
			batchEnrollForm.post(route("academic.ppdb.registrations.batch-enroll"), { onSuccess: () => {
				isBatchEnrollModalOpen.value = false;
				selectedRegIds.value = [];
			} });
		};
		const isDetailModalOpen = ref(false);
		const activeDetailReg = ref(null);
		const openDetailModal = (reg) => {
			activeDetailReg.value = reg;
			isDetailModalOpen.value = true;
		};
		const copyCredentials = (cred) => {
			const text = `Akun Siswa Baru Sekolah:\nNama: ${cred.name}\nEmail: ${cred.email}\nPassword: ${cred.password}\nNISN: ${cred.nisn}\nKelas: ${cred.classroom}`;
			navigator.clipboard.writeText(text);
			alert("Kredensial login siswa berhasil disalin ke clipboard!");
		};
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push(ssrRenderComponent(unref(Head), { title: "Manajemen PPDB Online & Calon Siswa Baru" }, null, _parent));
			_push(ssrRenderComponent(_sfc_main$1, { "section-title": "Operasional Sekolah" }, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(`<div class="p-6 sm:p-8 max-w-7xl mx-auto space-y-8"${_scopeId}><div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4"${_scopeId}><div${_scopeId}><h1 class="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2"${_scopeId}><span${_scopeId}>🎓</span> Manajemen PPDB &amp; Calon Siswa Baru </h1><p class="text-xs text-slate-500 mt-1"${_scopeId}> Verifikasi berkas calon peserta didik baru, seleksi kelulusan, dan konversi 1-klik menjadi siswa resmi. </p></div><div class="flex items-center gap-2.5"${_scopeId}><a${ssrRenderAttr("href", _ctx.route("academic.ppdb.export"))} class="px-4 py-2.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-2xs" title="Ekspor Seluruh Pendaftar ke CSV"${_scopeId}><span${_scopeId}>📥</span> Ekspor CSV </a><a${ssrRenderAttr("href", _ctx.route("ppdb.public.index"))} target="_blank" class="px-4 py-2.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5" title="Lihat Tampilan Website Publik Calon Siswa"${_scopeId}><span${_scopeId}>🌐</span> Portal Publik </a></div></div>`);
						if (_ctx.$page.props.flash?.enrolled_credential) _push(`<div class="p-5 bg-emerald-50 border border-emerald-300 rounded-3xl space-y-3 shadow-sm animate-in fade-in duration-200"${_scopeId}><div class="flex items-center justify-between"${_scopeId}><div class="flex items-center gap-2"${_scopeId}><span class="text-2xl"${_scopeId}>🎉</span><div${_scopeId}><h3 class="font-black text-emerald-900 text-sm"${_scopeId}>Siswa Baru Berhasil Dikonversi!</h3><p class="text-xs text-emerald-700"${_scopeId}>Akun login, profil siswa, dan e-wallet tabungan otomatis diinisialisasi.</p></div></div><button class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5"${_scopeId}><span${_scopeId}>📋</span> Salin Kredensial </button></div><div class="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2 text-xs bg-white/70 p-4 rounded-2xl border border-emerald-200"${_scopeId}><div${_scopeId}><span class="text-slate-400 block text-[10px] uppercase font-bold"${_scopeId}>Nama Siswa</span><span class="font-bold text-slate-900"${_scopeId}>${ssrInterpolate(_ctx.$page.props.flash.enrolled_credential.name)}</span></div><div${_scopeId}><span class="text-slate-400 block text-[10px] uppercase font-bold"${_scopeId}>Email Login</span><span class="font-bold text-indigo-600"${_scopeId}>${ssrInterpolate(_ctx.$page.props.flash.enrolled_credential.email)}</span></div><div${_scopeId}><span class="text-slate-400 block text-[10px] uppercase font-bold"${_scopeId}>Password</span><span class="font-mono font-bold text-slate-800"${_scopeId}>${ssrInterpolate(_ctx.$page.props.flash.enrolled_credential.password)}</span></div><div${_scopeId}><span class="text-slate-400 block text-[10px] uppercase font-bold"${_scopeId}>NISN</span><span class="font-mono font-bold text-slate-800"${_scopeId}>${ssrInterpolate(_ctx.$page.props.flash.enrolled_credential.nisn)}</span></div><div${_scopeId}><span class="text-slate-400 block text-[10px] uppercase font-bold"${_scopeId}>Kelas Baru</span><span class="font-bold text-emerald-700"${_scopeId}>${ssrInterpolate(_ctx.$page.props.flash.enrolled_credential.classroom)}</span></div></div></div>`);
						else _push(`<!---->`);
						_push(`<div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4"${_scopeId}><div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs"${_scopeId}><span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider block"${_scopeId}>Total Pendaftar</span><span class="text-2xl font-black text-slate-900 mt-1 block"${_scopeId}>${ssrInterpolate(__props.stats.total)}</span></div><div class="bg-white p-4 rounded-2xl border border-amber-200 bg-amber-50/20 shadow-2xs"${_scopeId}><span class="text-[10px] font-bold text-amber-600 uppercase tracking-wider block"${_scopeId}>Pending Berkas</span><span class="text-2xl font-black text-amber-700 mt-1 block"${_scopeId}>${ssrInterpolate(__props.stats.pending)}</span></div><div class="bg-white p-4 rounded-2xl border border-blue-200 bg-blue-50/20 shadow-2xs"${_scopeId}><span class="text-[10px] font-bold text-blue-600 uppercase tracking-wider block"${_scopeId}>Berkas Valid</span><span class="text-2xl font-black text-blue-700 mt-1 block"${_scopeId}>${ssrInterpolate(__props.stats.verified)}</span></div><div class="bg-white p-4 rounded-2xl border border-emerald-200 bg-emerald-50/20 shadow-2xs"${_scopeId}><span class="text-[10px] font-bold text-emerald-600 uppercase tracking-wider block"${_scopeId}>Diterima / Lolos</span><span class="text-2xl font-black text-emerald-700 mt-1 block"${_scopeId}>${ssrInterpolate(__props.stats.accepted)}</span></div><div class="bg-white p-4 rounded-2xl border border-rose-200 bg-rose-50/20 shadow-2xs"${_scopeId}><span class="text-[10px] font-bold text-rose-600 uppercase tracking-wider block"${_scopeId}>Ditolak</span><span class="text-2xl font-black text-rose-700 mt-1 block"${_scopeId}>${ssrInterpolate(__props.stats.rejected)}</span></div><div class="bg-white p-4 rounded-2xl border border-purple-200 bg-purple-50/20 shadow-2xs"${_scopeId}><span class="text-[10px] font-bold text-purple-600 uppercase tracking-wider block"${_scopeId}>Resmi Masuk Kelas</span><span class="text-2xl font-black text-purple-700 mt-1 block"${_scopeId}>${ssrInterpolate(__props.stats.enrolled)}</span></div></div><div class="flex border-b border-slate-200"${_scopeId}><button class="${ssrRenderClass(["px-5 py-3 text-xs font-bold flex items-center gap-2 border-b-2 transition-all", activeTab.value === "registrations" ? "border-indigo-600 text-indigo-600 bg-indigo-50/40 rounded-t-xl" : "border-transparent text-slate-500 hover:text-slate-800"])}"${_scopeId}><span${_scopeId}>👥</span> Data Pendaftar &amp; Seleksi (${ssrInterpolate(__props.registrations.total || 0)}) </button><button class="${ssrRenderClass(["px-5 py-3 text-xs font-bold flex items-center gap-2 border-b-2 transition-all", activeTab.value === "batches" ? "border-indigo-600 text-indigo-600 bg-indigo-50/40 rounded-t-xl" : "border-transparent text-slate-500 hover:text-slate-800"])}"${_scopeId}><span${_scopeId}>📅</span> Gelombang Pendaftaran (${ssrInterpolate(__props.batches.length)}) </button></div>`);
						if (activeTab.value === "registrations") {
							_push(`<div class="space-y-4"${_scopeId}><div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3"${_scopeId}><div class="flex flex-wrap items-center gap-2 flex-1"${_scopeId}><input${ssrRenderAttr("value", search.value)} type="text" placeholder="Cari Nama / No. Reg / NISN / Asal Sekolah..." class="px-3.5 py-1.5 border border-slate-300 rounded-xl text-xs w-64 focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"${_scopeId}><select class="px-3 py-1.5 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"${_scopeId}><option value="all"${ssrIncludeBooleanAttr(Array.isArray(selectedBatch.value) ? ssrLooseContain(selectedBatch.value, "all") : ssrLooseEqual(selectedBatch.value, "all")) ? " selected" : ""}${_scopeId}>Semua Gelombang</option><!--[-->`);
							ssrRenderList(__props.batches, (b) => {
								_push(`<option${ssrRenderAttr("value", b.id)}${ssrIncludeBooleanAttr(Array.isArray(selectedBatch.value) ? ssrLooseContain(selectedBatch.value, b.id) : ssrLooseEqual(selectedBatch.value, b.id)) ? " selected" : ""}${_scopeId}>${ssrInterpolate(b.name)}</option>`);
							});
							_push(`<!--]--></select><select class="px-3 py-1.5 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"${_scopeId}><option value="all"${ssrIncludeBooleanAttr(Array.isArray(selectedTrack.value) ? ssrLooseContain(selectedTrack.value, "all") : ssrLooseEqual(selectedTrack.value, "all")) ? " selected" : ""}${_scopeId}>Semua Jalur</option><option value="zonasi"${ssrIncludeBooleanAttr(Array.isArray(selectedTrack.value) ? ssrLooseContain(selectedTrack.value, "zonasi") : ssrLooseEqual(selectedTrack.value, "zonasi")) ? " selected" : ""}${_scopeId}>Zonasi</option><option value="prestasi"${ssrIncludeBooleanAttr(Array.isArray(selectedTrack.value) ? ssrLooseContain(selectedTrack.value, "prestasi") : ssrLooseEqual(selectedTrack.value, "prestasi")) ? " selected" : ""}${_scopeId}>Prestasi</option><option value="afirmasi"${ssrIncludeBooleanAttr(Array.isArray(selectedTrack.value) ? ssrLooseContain(selectedTrack.value, "afirmasi") : ssrLooseEqual(selectedTrack.value, "afirmasi")) ? " selected" : ""}${_scopeId}>Afirmasi</option><option value="reguler"${ssrIncludeBooleanAttr(Array.isArray(selectedTrack.value) ? ssrLooseContain(selectedTrack.value, "reguler") : ssrLooseEqual(selectedTrack.value, "reguler")) ? " selected" : ""}${_scopeId}>Reguler</option><option value="pindahan"${ssrIncludeBooleanAttr(Array.isArray(selectedTrack.value) ? ssrLooseContain(selectedTrack.value, "pindahan") : ssrLooseEqual(selectedTrack.value, "pindahan")) ? " selected" : ""}${_scopeId}>Pindahan</option></select><select class="px-3 py-1.5 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"${_scopeId}><option value="all"${ssrIncludeBooleanAttr(Array.isArray(selectedStatus.value) ? ssrLooseContain(selectedStatus.value, "all") : ssrLooseEqual(selectedStatus.value, "all")) ? " selected" : ""}${_scopeId}>Semua Status</option><option value="pending"${ssrIncludeBooleanAttr(Array.isArray(selectedStatus.value) ? ssrLooseContain(selectedStatus.value, "pending") : ssrLooseEqual(selectedStatus.value, "pending")) ? " selected" : ""}${_scopeId}>Pending Berkas</option><option value="verified"${ssrIncludeBooleanAttr(Array.isArray(selectedStatus.value) ? ssrLooseContain(selectedStatus.value, "verified") : ssrLooseEqual(selectedStatus.value, "verified")) ? " selected" : ""}${_scopeId}>Berkas Valid</option><option value="accepted"${ssrIncludeBooleanAttr(Array.isArray(selectedStatus.value) ? ssrLooseContain(selectedStatus.value, "accepted") : ssrLooseEqual(selectedStatus.value, "accepted")) ? " selected" : ""}${_scopeId}>Diterima</option><option value="rejected"${ssrIncludeBooleanAttr(Array.isArray(selectedStatus.value) ? ssrLooseContain(selectedStatus.value, "rejected") : ssrLooseEqual(selectedStatus.value, "rejected")) ? " selected" : ""}${_scopeId}>Ditolak</option><option value="not_accepted"${ssrIncludeBooleanAttr(Array.isArray(selectedStatus.value) ? ssrLooseContain(selectedStatus.value, "not_accepted") : ssrLooseEqual(selectedStatus.value, "not_accepted")) ? " selected" : ""}${_scopeId}>Tidak Lolos</option><option value="enrolled"${ssrIncludeBooleanAttr(Array.isArray(selectedStatus.value) ? ssrLooseContain(selectedStatus.value, "enrolled") : ssrLooseEqual(selectedStatus.value, "enrolled")) ? " selected" : ""}${_scopeId}>Sudah Masuk Kelas</option></select><button class="px-3 py-1.5 bg-slate-800 text-white rounded-xl text-xs font-bold hover:bg-slate-900"${_scopeId}> Filter </button><button class="px-3 py-1.5 bg-slate-100 text-slate-600 rounded-xl text-xs hover:bg-slate-200"${_scopeId}> Reset </button></div>`);
							if (selectedRegIds.value.length > 0) _push(`<button class="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-black shadow-xs flex items-center gap-1.5 animate-pulse"${_scopeId}><span${_scopeId}>⚡</span> Konversi ${ssrInterpolate(selectedRegIds.value.length)} Siswa Diterima </button>`);
							else _push(`<!---->`);
							_push(`</div><div class="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs"${_scopeId}><div class="overflow-x-auto"${_scopeId}><table class="w-full text-left text-xs text-slate-600"${_scopeId}><thead class="bg-slate-50 text-slate-700 font-bold uppercase text-[10px] tracking-wider border-b border-slate-100"${_scopeId}><tr${_scopeId}><th class="px-4 py-3 text-center"${_scopeId}><input type="checkbox" class="rounded accent-indigo-600"${_scopeId}></th><th class="px-4 py-3"${_scopeId}>No. Pendaftaran &amp; Tgl</th><th class="px-4 py-3"${_scopeId}>Nama Siswa &amp; Identitas</th><th class="px-4 py-3"${_scopeId}>Asal Sekolah &amp; Ortu</th><th class="px-4 py-3"${_scopeId}>Jalur &amp; Pilihan Jurusan</th><th class="px-4 py-3 text-center"${_scopeId}>Status</th><th class="px-4 py-3 text-right"${_scopeId}>Aksi</th></tr></thead><tbody class="divide-y divide-slate-100"${_scopeId}><!--[-->`);
							ssrRenderList(__props.registrations.data, (reg) => {
								_push(`<tr class="hover:bg-slate-50/70 transition-colors"${_scopeId}><td class="px-4 py-3.5 text-center"${_scopeId}><input type="checkbox"${ssrRenderAttr("value", reg.id)}${ssrIncludeBooleanAttr(Array.isArray(selectedRegIds.value) ? ssrLooseContain(selectedRegIds.value, reg.id) : selectedRegIds.value) ? " checked" : ""}${ssrIncludeBooleanAttr(reg.status !== "accepted") ? " disabled" : ""} class="rounded accent-indigo-600 disabled:opacity-30"${_scopeId}></td><td class="px-4 py-3.5"${_scopeId}><span class="font-mono font-black text-slate-900 block"${_scopeId}>${ssrInterpolate(reg.registration_number)}</span><span class="text-[10px] text-slate-400 block"${_scopeId}>${ssrInterpolate(new Date(reg.created_at).toLocaleDateString("id-ID"))}</span><span class="text-[10px] text-indigo-600 font-semibold"${_scopeId}>${ssrInterpolate(reg.batch?.name)}</span></td><td class="px-4 py-3.5"${_scopeId}><div class="font-bold text-slate-800 text-sm flex items-center gap-1.5"${_scopeId}><span${_scopeId}>${ssrInterpolate(reg.full_name)}</span><span class="${ssrRenderClass([reg.gender === "L" ? "bg-blue-100 text-blue-800" : "bg-pink-100 text-pink-800", "text-[10px] px-1.5 py-0.2 rounded font-bold"])}"${_scopeId}>${ssrInterpolate(reg.gender)}</span></div><div class="text-[11px] text-slate-400 font-mono"${_scopeId}>NISN: ${ssrInterpolate(reg.nisn || "-")} | NIK: ${ssrInterpolate(reg.nik || "-")}</div></td><td class="px-4 py-3.5"${_scopeId}><div class="font-medium text-slate-800"${_scopeId}>${ssrInterpolate(reg.previous_school)}</div><div class="text-[11px] text-slate-400"${_scopeId}>Ortu: ${ssrInterpolate(reg.parent_name)} (${ssrInterpolate(reg.parent_phone)})</div></td><td class="px-4 py-3.5"${_scopeId}><span class="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-700"${_scopeId}>${ssrInterpolate(reg.track)}</span><div class="text-xs font-semibold text-slate-800 mt-1"${_scopeId}>${ssrInterpolate(reg.department?.name || "Pilihan Umum")}</div>`);
								if (reg.average_report_score) _push(`<div class="text-[10px] text-amber-600 font-bold"${_scopeId}>Rata Rapor: ${ssrInterpolate(reg.average_report_score)}</div>`);
								else _push(`<!---->`);
								if (reg.distance_meters) _push(`<div class="text-[10px] text-blue-600 font-bold"${_scopeId}>Jarak: ${ssrInterpolate(reg.distance_meters)} m</div>`);
								else _push(`<!---->`);
								_push(`</td><td class="px-4 py-3.5 text-center"${_scopeId}><span class="${ssrRenderClass(["px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider inline-block", reg.status === "accepted" ? "bg-emerald-100 text-emerald-800" : reg.status === "enrolled" ? "bg-purple-100 text-purple-800" : reg.status === "verified" ? "bg-blue-100 text-blue-800" : reg.status === "rejected" ? "bg-rose-100 text-rose-800" : reg.status === "not_accepted" ? "bg-slate-100 text-slate-600" : "bg-amber-100 text-amber-800"])}"${_scopeId}>${ssrInterpolate(reg.status)}</span>`);
								if (reg.student_profile?.classroom) _push(`<span class="text-[10px] text-purple-700 font-bold block mt-1"${_scopeId}>${ssrInterpolate(reg.student_profile.classroom.name)}</span>`);
								else _push(`<!---->`);
								_push(`</td><td class="px-4 py-3.5 text-right"${_scopeId}><div class="flex items-center justify-end gap-1.5"${_scopeId}><button class="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs" title="Lihat Detail &amp; Berkas"${_scopeId}> 👁️ </button>`);
								if (reg.status === "pending" || reg.status === "rejected") _push(`<button class="px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg text-xs font-bold" title="Verifikasi Berkas"${_scopeId}> Verifikasi </button>`);
								else _push(`<!---->`);
								if (reg.status === "verified") _push(`<button class="px-2.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-xs font-bold" title="Tentukan Kelulusan Seleksi"${_scopeId}> Seleksi </button>`);
								else _push(`<!---->`);
								if (reg.status === "accepted") _push(`<button class="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-black shadow-xs flex items-center gap-1" title="Konversi Otomatis ke Siswa Resmi"${_scopeId}><span${_scopeId}>🎓</span> Jadikan Siswa </button>`);
								else _push(`<!---->`);
								_push(ssrRenderComponent(unref(Link), {
									href: _ctx.route("ppdb.public.proof", reg.registration_number),
									target: "_blank",
									class: "p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs",
									title: "Cetak Bukti Pendaftaran"
								}, {
									default: withCtx((_, _push, _parent, _scopeId) => {
										if (_push) _push(` 🖨️ `);
										else return [createTextVNode(" 🖨️ ")];
									}),
									_: 2
								}, _parent, _scopeId));
								_push(`</div></td></tr>`);
							});
							_push(`<!--]-->`);
							if (__props.registrations.data.length === 0) _push(`<tr${_scopeId}><td colspan="7" class="text-center py-10 text-slate-400 text-xs"${_scopeId}> Tidak ada data pendaftar yang sesuai filter. </td></tr>`);
							else _push(`<!---->`);
							_push(`</tbody></table></div></div></div>`);
						} else _push(`<!---->`);
						if (activeTab.value === "batches") {
							_push(`<div class="space-y-4"${_scopeId}><div class="flex items-center justify-between bg-white p-4 rounded-2xl border border-slate-200"${_scopeId}><span class="text-xs font-bold text-slate-600"${_scopeId}>Daftar Gelombang Pendaftaran Dibuka</span><button class="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5"${_scopeId}><span${_scopeId}>+</span> Buka Gelombang Baru </button></div><div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"${_scopeId}><!--[-->`);
							ssrRenderList(__props.batches, (batch) => {
								_push(`<div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between space-y-4"${_scopeId}><div${_scopeId}><div class="flex items-center justify-between"${_scopeId}><span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700"${_scopeId}>${ssrInterpolate(batch.academic_year?.name)}</span><span class="${ssrRenderClass(["px-2 py-0.5 rounded-full text-[10px] font-bold", batch.is_active ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-500"])}"${_scopeId}>${ssrInterpolate(batch.is_active ? "Aktif" : "Nonaktif")}</span></div><h3 class="font-black text-slate-900 text-base mt-2"${_scopeId}>${ssrInterpolate(batch.name)}</h3><p class="text-xs text-slate-500 mt-0.5"${_scopeId}>${ssrInterpolate(batch.description || "Tidak ada catatan.")}</p><div class="mt-4 pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-600"${_scopeId}><div class="flex justify-between"${_scopeId}><span${_scopeId}>Periode:</span><span class="font-bold text-slate-800"${_scopeId}>${ssrInterpolate(batch.start_date)} s/d ${ssrInterpolate(batch.end_date)}</span></div><div class="flex justify-between"${_scopeId}><span${_scopeId}>Pengumuman:</span><span class="font-bold text-indigo-600"${_scopeId}>${ssrInterpolate(batch.announcement_date || "-")}</span></div><div class="flex justify-between"${_scopeId}><span${_scopeId}>Kuota:</span><span class="font-bold text-slate-900"${_scopeId}>${ssrInterpolate(batch.quota)} Siswa</span></div><div class="flex justify-between"${_scopeId}><span${_scopeId}>Biaya Formulir:</span><span class="font-bold text-slate-900"${_scopeId}>${ssrInterpolate(batch.registration_fee > 0 ? `Rp ${batch.registration_fee.toLocaleString("id-ID")}` : "Gratis")}</span></div></div></div><div class="flex items-center justify-end gap-2 pt-3 border-t border-slate-100"${_scopeId}><button class="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold"${_scopeId}> Edit </button><button class="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg text-xs font-semibold"${_scopeId}> Hapus </button></div></div>`);
							});
							_push(`<!--]--></div></div>`);
						} else _push(`<!---->`);
						_push(`</div>`);
						if (isBatchModalOpen.value) {
							_push(`<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"${_scopeId}><div class="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150"${_scopeId}><div class="flex items-center justify-between border-b border-slate-100 pb-3"${_scopeId}><h3 class="font-bold text-slate-800 text-base"${_scopeId}>${ssrInterpolate(isEditingBatch.value ? "Edit Gelombang PPDB" : "Buka Gelombang PPDB Baru")}</h3><button class="text-slate-400 hover:text-slate-600"${_scopeId}>✕</button></div><form class="space-y-4 text-xs"${_scopeId}><div${_scopeId}><label class="block font-bold text-slate-700 mb-1"${_scopeId}>Tahun Ajaran Target</label><select class="w-full px-3 py-2 border rounded-xl bg-slate-50 text-xs"${_scopeId}><!--[-->`);
							ssrRenderList(__props.academicYears, (ay) => {
								_push(`<option${ssrRenderAttr("value", ay.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(batchForm).academic_year_id) ? ssrLooseContain(unref(batchForm).academic_year_id, ay.id) : ssrLooseEqual(unref(batchForm).academic_year_id, ay.id)) ? " selected" : ""}${_scopeId}>${ssrInterpolate(ay.name)}</option>`);
							});
							_push(`<!--]--></select></div><div${_scopeId}><label class="block font-bold text-slate-700 mb-1"${_scopeId}>Nama Gelombang</label><input${ssrRenderAttr("value", unref(batchForm).name)} type="text" placeholder="Contoh: Gelombang 1 - Jalur Prestasi &amp; Zonasi" required class="w-full px-3 py-2 border rounded-xl bg-slate-50 text-xs"${_scopeId}></div><div class="grid grid-cols-2 gap-3"${_scopeId}><div${_scopeId}><label class="block font-bold text-slate-700 mb-1"${_scopeId}>Tanggal Mulai Buka</label><input${ssrRenderAttr("value", unref(batchForm).start_date)} type="date" required class="w-full px-3 py-2 border rounded-xl bg-slate-50 text-xs"${_scopeId}></div><div${_scopeId}><label class="block font-bold text-slate-700 mb-1"${_scopeId}>Tanggal Akhir Tutup</label><input${ssrRenderAttr("value", unref(batchForm).end_date)} type="date" required class="w-full px-3 py-2 border rounded-xl bg-slate-50 text-xs"${_scopeId}></div></div><div class="grid grid-cols-2 gap-3"${_scopeId}><div${_scopeId}><label class="block font-bold text-slate-700 mb-1"${_scopeId}>Tanggal Pengumuman</label><input${ssrRenderAttr("value", unref(batchForm).announcement_date)} type="date" class="w-full px-3 py-2 border rounded-xl bg-slate-50 text-xs"${_scopeId}></div><div${_scopeId}><label class="block font-bold text-slate-700 mb-1"${_scopeId}>Kuota Penerimaan (Siswa)</label><input${ssrRenderAttr("value", unref(batchForm).quota)} type="number" min="1" required class="w-full px-3 py-2 border rounded-xl bg-slate-50 text-xs"${_scopeId}></div></div><div${_scopeId}><label class="block font-bold text-slate-700 mb-1"${_scopeId}>Biaya Pendaftaran Formulir (Rp)</label><input${ssrRenderAttr("value", unref(batchForm).registration_fee)} type="number" min="0" placeholder="0 untuk gratis" class="w-full px-3 py-2 border rounded-xl bg-slate-50 text-xs"${_scopeId}></div><div${_scopeId}><label class="block font-bold text-slate-700 mb-1"${_scopeId}>Deskripsi &amp; Catatan</label><textarea rows="2" class="w-full px-3 py-2 border rounded-xl bg-slate-50 text-xs"${_scopeId}>${ssrInterpolate(unref(batchForm).description)}</textarea></div><div class="flex items-center gap-2"${_scopeId}><input type="checkbox"${ssrIncludeBooleanAttr(Array.isArray(unref(batchForm).is_active) ? ssrLooseContain(unref(batchForm).is_active, null) : unref(batchForm).is_active) ? " checked" : ""} id="batchActive" class="accent-indigo-600 rounded"${_scopeId}><label for="batchActive" class="font-bold text-slate-700"${_scopeId}>Aktifkan Gelombang Ini</label></div><div class="flex items-center justify-between pt-3 border-t border-slate-100"${_scopeId}><button type="button" class="px-4 py-2 border rounded-xl text-slate-600"${_scopeId}>Batal</button><button type="submit"${ssrIncludeBooleanAttr(unref(batchForm).processing) ? " disabled" : ""} class="px-5 py-2 bg-indigo-600 text-white rounded-xl font-bold shadow-xs"${_scopeId}> Simpan Gelombang </button></div></form></div></div>`);
						} else _push(`<!---->`);
						if (isVerifyModalOpen.value) {
							_push(`<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"${_scopeId}><div class="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150"${_scopeId}><div class="flex items-center justify-between border-b border-slate-100 pb-3"${_scopeId}><h3 class="font-bold text-slate-800 text-base"${_scopeId}>Verifikasi Berkas Calon Siswa</h3><button class="text-slate-400 hover:text-slate-600"${_scopeId}>✕</button></div><div class="bg-slate-50 p-3 rounded-2xl text-xs space-y-1"${_scopeId}><p class="font-bold text-slate-800"${_scopeId}>${ssrInterpolate(selectedRegForVerify.value?.full_name)}</p><p class="text-slate-500 font-mono"${_scopeId}>${ssrInterpolate(selectedRegForVerify.value?.registration_number)} | Jalur: ${ssrInterpolate(selectedRegForVerify.value?.track)}</p></div><form class="space-y-4 text-xs"${_scopeId}><div${_scopeId}><label class="block font-bold text-slate-700 mb-1"${_scopeId}>Hasil Keputusan Verifikasi</label><div class="grid grid-cols-2 gap-3"${_scopeId}><label class="${ssrRenderClass(["p-3 rounded-xl border cursor-pointer text-center font-bold transition-all", unref(verifyForm).status === "verified" ? "bg-emerald-50 border-emerald-500 text-emerald-800 ring-2 ring-emerald-500/20" : "bg-slate-50 border-slate-200"])}"${_scopeId}><input type="radio"${ssrIncludeBooleanAttr(ssrLooseEqual(unref(verifyForm).status, "verified")) ? " checked" : ""} value="verified" class="hidden"${_scopeId}> ✓ Berkas Valid </label><label class="${ssrRenderClass(["p-3 rounded-xl border cursor-pointer text-center font-bold transition-all", unref(verifyForm).status === "rejected" ? "bg-rose-50 border-rose-500 text-rose-800 ring-2 ring-rose-500/20" : "bg-slate-50 border-slate-200"])}"${_scopeId}><input type="radio"${ssrIncludeBooleanAttr(ssrLooseEqual(unref(verifyForm).status, "rejected")) ? " checked" : ""} value="rejected" class="hidden"${_scopeId}> ✗ Tolak Berkas </label></div></div>`);
							if (unref(verifyForm).status === "rejected") _push(`<div${_scopeId}><label class="block font-bold text-rose-700 mb-1"${_scopeId}>Alasan Penolakan / Dokumen Kurang <span class="text-rose-500"${_scopeId}>*</span></label><textarea rows="2" placeholder="Contoh: Scan Akta Kelahiran buram, mohon unggah ulang." required class="w-full px-3 py-2 border border-rose-300 bg-rose-50/40 rounded-xl text-xs"${_scopeId}>${ssrInterpolate(unref(verifyForm).rejection_reason)}</textarea></div>`);
							else _push(`<!---->`);
							_push(`<div${_scopeId}><label class="block font-bold text-slate-700 mb-1"${_scopeId}>Catatan Tambahan Panitia (Opsional)</label><input${ssrRenderAttr("value", unref(verifyForm).verification_notes)} type="text" class="w-full px-3 py-2 border rounded-xl bg-slate-50 text-xs"${_scopeId}></div><div class="flex items-center justify-between pt-3 border-t border-slate-100"${_scopeId}><button type="button" class="px-4 py-2 border rounded-xl text-slate-600"${_scopeId}>Batal</button><button type="submit"${ssrIncludeBooleanAttr(unref(verifyForm).processing) ? " disabled" : ""} class="px-5 py-2 bg-indigo-600 text-white rounded-xl font-bold shadow-xs"${_scopeId}> Simpan Verifikasi </button></div></form></div></div>`);
						} else _push(`<!---->`);
						if (isSelectionModalOpen.value) _push(`<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"${_scopeId}><div class="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150"${_scopeId}><div class="flex items-center justify-between border-b border-slate-100 pb-3"${_scopeId}><h3 class="font-bold text-slate-800 text-base"${_scopeId}>Keputusan Seleksi Kelulusan</h3><button class="text-slate-400 hover:text-slate-600"${_scopeId}>✕</button></div><div class="bg-slate-50 p-3 rounded-2xl text-xs space-y-1"${_scopeId}><p class="font-bold text-slate-800"${_scopeId}>${ssrInterpolate(selectedRegForSelection.value?.full_name)}</p><p class="text-slate-500"${_scopeId}>Pilihan Jurusan: ${ssrInterpolate(selectedRegForSelection.value?.department?.name || "Umum")}</p></div><form class="space-y-4 text-xs"${_scopeId}><div${_scopeId}><label class="block font-bold text-slate-700 mb-1"${_scopeId}>Putusan Kelulusan Siswa</label><div class="space-y-2"${_scopeId}><label class="${ssrRenderClass(["p-3 rounded-xl border cursor-pointer block font-bold transition-all", unref(selectionForm).status === "accepted" ? "bg-emerald-50 border-emerald-500 text-emerald-800 ring-2 ring-emerald-500/20" : "bg-slate-50 border-slate-200"])}"${_scopeId}><input type="radio"${ssrIncludeBooleanAttr(ssrLooseEqual(unref(selectionForm).status, "accepted")) ? " checked" : ""} value="accepted" class="mr-2"${_scopeId}> 🎉 DITERIMA (Lolos Seleksi PPDB) </label><label class="${ssrRenderClass(["p-3 rounded-xl border cursor-pointer block font-bold transition-all", unref(selectionForm).status === "not_accepted" ? "bg-rose-50 border-rose-500 text-rose-800 ring-2 ring-rose-500/20" : "bg-slate-50 border-slate-200"])}"${_scopeId}><input type="radio"${ssrIncludeBooleanAttr(ssrLooseEqual(unref(selectionForm).status, "not_accepted")) ? " checked" : ""} value="not_accepted" class="mr-2"${_scopeId}> ✗ TIDAK LOLOS SELEKSI </label></div></div><div class="flex items-center justify-between pt-3 border-t border-slate-100"${_scopeId}><button type="button" class="px-4 py-2 border rounded-xl text-slate-600"${_scopeId}>Batal</button><button type="submit"${ssrIncludeBooleanAttr(unref(selectionForm).processing) ? " disabled" : ""} class="px-5 py-2 bg-indigo-600 text-white rounded-xl font-bold shadow-xs"${_scopeId}> Simpan Keputusan </button></div></form></div></div>`);
						else _push(`<!---->`);
						if (isEnrollModalOpen.value) {
							_push(`<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"${_scopeId}><div class="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150"${_scopeId}><div class="flex items-center justify-between border-b border-slate-100 pb-3"${_scopeId}><h3 class="font-bold text-slate-800 text-base"${_scopeId}>Konversi ke Siswa Resmi Sekolah</h3><button class="text-slate-400 hover:text-slate-600"${_scopeId}>✕</button></div><div class="bg-indigo-50/60 border border-indigo-100 p-3.5 rounded-2xl text-xs text-indigo-900 space-y-1"${_scopeId}><p class="font-bold"${_scopeId}>Otomatisasi Sistem:</p><p${_scopeId}>Sistem akan membuatkan akun User login siswa baru, profil siswa resmi, dan dompet tabungan digital (e-wallet).</p></div><div class="bg-slate-50 p-3 rounded-2xl text-xs space-y-1"${_scopeId}><p class="font-bold text-slate-800"${_scopeId}>${ssrInterpolate(selectedRegForEnroll.value?.full_name)}</p><p class="text-slate-500"${_scopeId}>NISN: ${ssrInterpolate(selectedRegForEnroll.value?.nisn || "Dibuat otomatis")}</p></div><form class="space-y-4 text-xs"${_scopeId}><div${_scopeId}><label class="block font-bold text-slate-700 mb-1"${_scopeId}>Pilih Rombel / Kelas Masuk Siswa <span class="text-rose-500"${_scopeId}>*</span></label><select required class="w-full px-3 py-2 border rounded-xl bg-slate-50 text-xs"${_scopeId}><!--[-->`);
							ssrRenderList(__props.classrooms, (c) => {
								_push(`<option${ssrRenderAttr("value", c.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(enrollForm).classroom_id) ? ssrLooseContain(unref(enrollForm).classroom_id, c.id) : ssrLooseEqual(unref(enrollForm).classroom_id, c.id)) ? " selected" : ""}${_scopeId}>${ssrInterpolate(c.name)} (${ssrInterpolate(c.department?.name || "Umum")})</option>`);
							});
							_push(`<!--]--></select></div><div${_scopeId}><label class="block font-bold text-slate-700 mb-1"${_scopeId}>Password Login Awal</label><input${ssrRenderAttr("value", unref(enrollForm).password)} type="text" class="w-full px-3 py-2 border rounded-xl bg-slate-50 text-xs font-mono"${_scopeId}></div><div class="flex items-center justify-between pt-3 border-t border-slate-100"${_scopeId}><button type="button" class="px-4 py-2 border rounded-xl text-slate-600"${_scopeId}>Batal</button><button type="submit"${ssrIncludeBooleanAttr(unref(enrollForm).processing) ? " disabled" : ""} class="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-black shadow-md flex items-center gap-1.5"${_scopeId}><span${_scopeId}>🎓</span> Konversi Sekarang </button></div></form></div></div>`);
						} else _push(`<!---->`);
						if (isBatchEnrollModalOpen.value) {
							_push(`<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"${_scopeId}><div class="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150"${_scopeId}><div class="flex items-center justify-between border-b border-slate-100 pb-3"${_scopeId}><h3 class="font-bold text-slate-800 text-base"${_scopeId}>Konversi Massal ${ssrInterpolate(unref(batchEnrollForm).registration_ids.length)} Siswa</h3><button class="text-slate-400 hover:text-slate-600"${_scopeId}>✕</button></div><p class="text-xs text-slate-600 leading-relaxed"${_scopeId}> Seluruh <strong${_scopeId}>${ssrInterpolate(unref(batchEnrollForm).registration_ids.length)} calon siswa terpilih</strong> akan didaftarkan ke rombel target dengan akun login default (password: <code${_scopeId}>siswa123</code>) dan akun e-wallet otomatis. </p><form class="space-y-4 text-xs"${_scopeId}><div${_scopeId}><label class="block font-bold text-slate-700 mb-1"${_scopeId}>Pilih Rombel / Kelas Masuk Target <span class="text-rose-500"${_scopeId}>*</span></label><select required class="w-full px-3 py-2 border rounded-xl bg-slate-50 text-xs"${_scopeId}><!--[-->`);
							ssrRenderList(__props.classrooms, (c) => {
								_push(`<option${ssrRenderAttr("value", c.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(batchEnrollForm).classroom_id) ? ssrLooseContain(unref(batchEnrollForm).classroom_id, c.id) : ssrLooseEqual(unref(batchEnrollForm).classroom_id, c.id)) ? " selected" : ""}${_scopeId}>${ssrInterpolate(c.name)} (${ssrInterpolate(c.department?.name || "Umum")})</option>`);
							});
							_push(`<!--]--></select></div><div class="flex items-center justify-between pt-3 border-t border-slate-100"${_scopeId}><button type="button" class="px-4 py-2 border rounded-xl text-slate-600"${_scopeId}>Batal</button><button type="submit"${ssrIncludeBooleanAttr(unref(batchEnrollForm).processing) ? " disabled" : ""} class="px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-black shadow-md"${_scopeId}> Konversi Massal Sekarang </button></div></form></div></div>`);
						} else _push(`<!---->`);
						if (isDetailModalOpen.value && activeDetailReg.value) {
							_push(`<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"${_scopeId}><div class="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-150"${_scopeId}><div class="flex items-center justify-between border-b border-slate-100 pb-3"${_scopeId}><div${_scopeId}><h3 class="font-black text-slate-900 text-lg"${_scopeId}>${ssrInterpolate(activeDetailReg.value.full_name)}</h3><p class="text-xs text-slate-400 font-mono"${_scopeId}>${ssrInterpolate(activeDetailReg.value.registration_number)} | Jalur ${ssrInterpolate(activeDetailReg.value.track)}</p></div><button class="text-slate-400 hover:text-slate-600"${_scopeId}>✕</button></div><div class="grid grid-cols-2 gap-4 text-xs"${_scopeId}><div class="space-y-2"${_scopeId}><span class="font-bold text-slate-700 block uppercase tracking-wider text-[10px]"${_scopeId}>Data Pribadi</span><p${_scopeId}>JK: <strong${_scopeId}>${ssrInterpolate(activeDetailReg.value.gender === "L" ? "Laki-laki" : "Perempuan")}</strong></p><p${_scopeId}>NISN: <strong${_scopeId}>${ssrInterpolate(activeDetailReg.value.nisn || "-")}</strong></p><p${_scopeId}>NIK: <strong${_scopeId}>${ssrInterpolate(activeDetailReg.value.nik || "-")}</strong></p><p${_scopeId}>TTL: <strong${_scopeId}>${ssrInterpolate(activeDetailReg.value.birth_place)}, ${ssrInterpolate(activeDetailReg.value.birth_date)}</strong></p><p${_scopeId}>Asal Sekolah: <strong${_scopeId}>${ssrInterpolate(activeDetailReg.value.previous_school)}</strong></p><p${_scopeId}>Kontak: <strong${_scopeId}>${ssrInterpolate(activeDetailReg.value.phone_number)}</strong></p><p${_scopeId}>Alamat: <strong${_scopeId}>${ssrInterpolate(activeDetailReg.value.address)}</strong></p></div><div class="space-y-2"${_scopeId}><span class="font-bold text-slate-700 block uppercase tracking-wider text-[10px]"${_scopeId}>Orang Tua &amp; Peminatan</span><p${_scopeId}>Orang Tua: <strong${_scopeId}>${ssrInterpolate(activeDetailReg.value.parent_name)}</strong></p><p${_scopeId}>No HP Ortu: <strong${_scopeId}>${ssrInterpolate(activeDetailReg.value.parent_phone)}</strong></p><p${_scopeId}>Pekerjaan: <strong${_scopeId}>${ssrInterpolate(activeDetailReg.value.parent_job || "-")}</strong></p><p${_scopeId}>Jurusan 1: <strong${_scopeId}>${ssrInterpolate(activeDetailReg.value.department?.name || "Umum")}</strong></p><p${_scopeId}>Jurusan 2: <strong${_scopeId}>${ssrInterpolate(activeDetailReg.value.second_department?.name || "-")}</strong></p>`);
							if (activeDetailReg.value.distance_meters) _push(`<p${_scopeId}>Jarak Zonasi: <strong${_scopeId}>${ssrInterpolate(activeDetailReg.value.distance_meters)} m</strong></p>`);
							else _push(`<!---->`);
							if (activeDetailReg.value.average_report_score) _push(`<p${_scopeId}>Rata Rapor: <strong${_scopeId}>${ssrInterpolate(activeDetailReg.value.average_report_score)}</strong></p>`);
							else _push(`<!---->`);
							_push(`</div></div><div class="space-y-2 pt-2 border-t border-slate-100"${_scopeId}><span class="font-bold text-slate-800 text-xs block uppercase tracking-wider text-[10px]"${_scopeId}>Dokumen Berkas Lampiran</span>`);
							if (activeDetailReg.value.documents && Object.keys(activeDetailReg.value.documents).length > 0) {
								_push(`<div class="grid grid-cols-2 sm:grid-cols-4 gap-2"${_scopeId}><!--[-->`);
								ssrRenderList(activeDetailReg.value.documents, (path, key) => {
									_push(`<div class="p-2 border border-slate-200 rounded-xl bg-slate-50 text-center text-xs"${_scopeId}><span class="font-bold uppercase text-[10px] text-slate-500 block mb-1"${_scopeId}>${ssrInterpolate(key)}</span><a${ssrRenderAttr("href", `/academic/ppdb/registrations/${activeDetailReg.value.id}/documents/${key}`)} target="_blank" class="text-indigo-600 hover:underline font-bold text-[11px] block truncate"${_scopeId}> Buka Berkas ↗ </a></div>`);
								});
								_push(`<!--]--></div>`);
							} else _push(`<div class="text-xs text-slate-400 italic"${_scopeId}> Tidak ada berkas yang dilampirkan pendaftar. </div>`);
							_push(`</div><div class="flex justify-end pt-3 border-t border-slate-100"${_scopeId}><button type="button" class="px-5 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold hover:bg-slate-200"${_scopeId}> Tutup Detail </button></div></div></div>`);
						} else _push(`<!---->`);
					} else return [
						createVNode("div", { class: "p-6 sm:p-8 max-w-7xl mx-auto space-y-8" }, [
							createVNode("div", { class: "flex flex-col sm:flex-row sm:items-center justify-between gap-4" }, [createVNode("div", null, [createVNode("h1", { class: "text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2" }, [createVNode("span", null, "🎓"), createTextVNode(" Manajemen PPDB & Calon Siswa Baru ")]), createVNode("p", { class: "text-xs text-slate-500 mt-1" }, " Verifikasi berkas calon peserta didik baru, seleksi kelulusan, dan konversi 1-klik menjadi siswa resmi. ")]), createVNode("div", { class: "flex items-center gap-2.5" }, [createVNode("a", {
								href: _ctx.route("academic.ppdb.export"),
								class: "px-4 py-2.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-2xs",
								title: "Ekspor Seluruh Pendaftar ke CSV"
							}, [createVNode("span", null, "📥"), createTextVNode(" Ekspor CSV ")], 8, ["href"]), createVNode("a", {
								href: _ctx.route("ppdb.public.index"),
								target: "_blank",
								class: "px-4 py-2.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5",
								title: "Lihat Tampilan Website Publik Calon Siswa"
							}, [createVNode("span", null, "🌐"), createTextVNode(" Portal Publik ")], 8, ["href"])])]),
							_ctx.$page.props.flash?.enrolled_credential ? (openBlock(), createBlock("div", {
								key: 0,
								class: "p-5 bg-emerald-50 border border-emerald-300 rounded-3xl space-y-3 shadow-sm animate-in fade-in duration-200"
							}, [createVNode("div", { class: "flex items-center justify-between" }, [createVNode("div", { class: "flex items-center gap-2" }, [createVNode("span", { class: "text-2xl" }, "🎉"), createVNode("div", null, [createVNode("h3", { class: "font-black text-emerald-900 text-sm" }, "Siswa Baru Berhasil Dikonversi!"), createVNode("p", { class: "text-xs text-emerald-700" }, "Akun login, profil siswa, dan e-wallet tabungan otomatis diinisialisasi.")])]), createVNode("button", {
								onClick: ($event) => copyCredentials(_ctx.$page.props.flash.enrolled_credential),
								class: "px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5"
							}, [createVNode("span", null, "📋"), createTextVNode(" Salin Kredensial ")], 8, ["onClick"])]), createVNode("div", { class: "grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2 text-xs bg-white/70 p-4 rounded-2xl border border-emerald-200" }, [
								createVNode("div", null, [createVNode("span", { class: "text-slate-400 block text-[10px] uppercase font-bold" }, "Nama Siswa"), createVNode("span", { class: "font-bold text-slate-900" }, toDisplayString(_ctx.$page.props.flash.enrolled_credential.name), 1)]),
								createVNode("div", null, [createVNode("span", { class: "text-slate-400 block text-[10px] uppercase font-bold" }, "Email Login"), createVNode("span", { class: "font-bold text-indigo-600" }, toDisplayString(_ctx.$page.props.flash.enrolled_credential.email), 1)]),
								createVNode("div", null, [createVNode("span", { class: "text-slate-400 block text-[10px] uppercase font-bold" }, "Password"), createVNode("span", { class: "font-mono font-bold text-slate-800" }, toDisplayString(_ctx.$page.props.flash.enrolled_credential.password), 1)]),
								createVNode("div", null, [createVNode("span", { class: "text-slate-400 block text-[10px] uppercase font-bold" }, "NISN"), createVNode("span", { class: "font-mono font-bold text-slate-800" }, toDisplayString(_ctx.$page.props.flash.enrolled_credential.nisn), 1)]),
								createVNode("div", null, [createVNode("span", { class: "text-slate-400 block text-[10px] uppercase font-bold" }, "Kelas Baru"), createVNode("span", { class: "font-bold text-emerald-700" }, toDisplayString(_ctx.$page.props.flash.enrolled_credential.classroom), 1)])
							])])) : createCommentVNode("", true),
							createVNode("div", { class: "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4" }, [
								createVNode("div", { class: "bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs" }, [createVNode("span", { class: "text-[10px] font-bold text-slate-400 uppercase tracking-wider block" }, "Total Pendaftar"), createVNode("span", { class: "text-2xl font-black text-slate-900 mt-1 block" }, toDisplayString(__props.stats.total), 1)]),
								createVNode("div", { class: "bg-white p-4 rounded-2xl border border-amber-200 bg-amber-50/20 shadow-2xs" }, [createVNode("span", { class: "text-[10px] font-bold text-amber-600 uppercase tracking-wider block" }, "Pending Berkas"), createVNode("span", { class: "text-2xl font-black text-amber-700 mt-1 block" }, toDisplayString(__props.stats.pending), 1)]),
								createVNode("div", { class: "bg-white p-4 rounded-2xl border border-blue-200 bg-blue-50/20 shadow-2xs" }, [createVNode("span", { class: "text-[10px] font-bold text-blue-600 uppercase tracking-wider block" }, "Berkas Valid"), createVNode("span", { class: "text-2xl font-black text-blue-700 mt-1 block" }, toDisplayString(__props.stats.verified), 1)]),
								createVNode("div", { class: "bg-white p-4 rounded-2xl border border-emerald-200 bg-emerald-50/20 shadow-2xs" }, [createVNode("span", { class: "text-[10px] font-bold text-emerald-600 uppercase tracking-wider block" }, "Diterima / Lolos"), createVNode("span", { class: "text-2xl font-black text-emerald-700 mt-1 block" }, toDisplayString(__props.stats.accepted), 1)]),
								createVNode("div", { class: "bg-white p-4 rounded-2xl border border-rose-200 bg-rose-50/20 shadow-2xs" }, [createVNode("span", { class: "text-[10px] font-bold text-rose-600 uppercase tracking-wider block" }, "Ditolak"), createVNode("span", { class: "text-2xl font-black text-rose-700 mt-1 block" }, toDisplayString(__props.stats.rejected), 1)]),
								createVNode("div", { class: "bg-white p-4 rounded-2xl border border-purple-200 bg-purple-50/20 shadow-2xs" }, [createVNode("span", { class: "text-[10px] font-bold text-purple-600 uppercase tracking-wider block" }, "Resmi Masuk Kelas"), createVNode("span", { class: "text-2xl font-black text-purple-700 mt-1 block" }, toDisplayString(__props.stats.enrolled), 1)])
							]),
							createVNode("div", { class: "flex border-b border-slate-200" }, [createVNode("button", {
								onClick: ($event) => activeTab.value = "registrations",
								class: ["px-5 py-3 text-xs font-bold flex items-center gap-2 border-b-2 transition-all", activeTab.value === "registrations" ? "border-indigo-600 text-indigo-600 bg-indigo-50/40 rounded-t-xl" : "border-transparent text-slate-500 hover:text-slate-800"]
							}, [createVNode("span", null, "👥"), createTextVNode(" Data Pendaftar & Seleksi (" + toDisplayString(__props.registrations.total || 0) + ") ", 1)], 10, ["onClick"]), createVNode("button", {
								onClick: ($event) => activeTab.value = "batches",
								class: ["px-5 py-3 text-xs font-bold flex items-center gap-2 border-b-2 transition-all", activeTab.value === "batches" ? "border-indigo-600 text-indigo-600 bg-indigo-50/40 rounded-t-xl" : "border-transparent text-slate-500 hover:text-slate-800"]
							}, [createVNode("span", null, "📅"), createTextVNode(" Gelombang Pendaftaran (" + toDisplayString(__props.batches.length) + ") ", 1)], 10, ["onClick"])]),
							activeTab.value === "registrations" ? (openBlock(), createBlock("div", {
								key: 1,
								class: "space-y-4"
							}, [createVNode("div", { class: "bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3" }, [createVNode("div", { class: "flex flex-wrap items-center gap-2 flex-1" }, [
								withDirectives(createVNode("input", {
									"onUpdate:modelValue": ($event) => search.value = $event,
									onKeyup: withKeys(applyFilter, ["enter"]),
									type: "text",
									placeholder: "Cari Nama / No. Reg / NISN / Asal Sekolah...",
									class: "px-3.5 py-1.5 border border-slate-300 rounded-xl text-xs w-64 focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
								}, null, 40, ["onUpdate:modelValue"]), [[vModelText, search.value]]),
								withDirectives(createVNode("select", {
									"onUpdate:modelValue": ($event) => selectedBatch.value = $event,
									onChange: applyFilter,
									class: "px-3 py-1.5 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
								}, [createVNode("option", { value: "all" }, "Semua Gelombang"), (openBlock(true), createBlock(Fragment, null, renderList(__props.batches, (b) => {
									return openBlock(), createBlock("option", {
										key: b.id,
										value: b.id
									}, toDisplayString(b.name), 9, ["value"]);
								}), 128))], 40, ["onUpdate:modelValue"]), [[vModelSelect, selectedBatch.value]]),
								withDirectives(createVNode("select", {
									"onUpdate:modelValue": ($event) => selectedTrack.value = $event,
									onChange: applyFilter,
									class: "px-3 py-1.5 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
								}, [
									createVNode("option", { value: "all" }, "Semua Jalur"),
									createVNode("option", { value: "zonasi" }, "Zonasi"),
									createVNode("option", { value: "prestasi" }, "Prestasi"),
									createVNode("option", { value: "afirmasi" }, "Afirmasi"),
									createVNode("option", { value: "reguler" }, "Reguler"),
									createVNode("option", { value: "pindahan" }, "Pindahan")
								], 40, ["onUpdate:modelValue"]), [[vModelSelect, selectedTrack.value]]),
								withDirectives(createVNode("select", {
									"onUpdate:modelValue": ($event) => selectedStatus.value = $event,
									onChange: applyFilter,
									class: "px-3 py-1.5 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
								}, [
									createVNode("option", { value: "all" }, "Semua Status"),
									createVNode("option", { value: "pending" }, "Pending Berkas"),
									createVNode("option", { value: "verified" }, "Berkas Valid"),
									createVNode("option", { value: "accepted" }, "Diterima"),
									createVNode("option", { value: "rejected" }, "Ditolak"),
									createVNode("option", { value: "not_accepted" }, "Tidak Lolos"),
									createVNode("option", { value: "enrolled" }, "Sudah Masuk Kelas")
								], 40, ["onUpdate:modelValue"]), [[vModelSelect, selectedStatus.value]]),
								createVNode("button", {
									onClick: applyFilter,
									class: "px-3 py-1.5 bg-slate-800 text-white rounded-xl text-xs font-bold hover:bg-slate-900"
								}, " Filter "),
								createVNode("button", {
									onClick: resetFilter,
									class: "px-3 py-1.5 bg-slate-100 text-slate-600 rounded-xl text-xs hover:bg-slate-200"
								}, " Reset ")
							]), selectedRegIds.value.length > 0 ? (openBlock(), createBlock("button", {
								key: 0,
								onClick: openBatchEnrollModal,
								class: "px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-black shadow-xs flex items-center gap-1.5 animate-pulse"
							}, [createVNode("span", null, "⚡"), createTextVNode(" Konversi " + toDisplayString(selectedRegIds.value.length) + " Siswa Diterima ", 1)])) : createCommentVNode("", true)]), createVNode("div", { class: "bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs" }, [createVNode("div", { class: "overflow-x-auto" }, [createVNode("table", { class: "w-full text-left text-xs text-slate-600" }, [createVNode("thead", { class: "bg-slate-50 text-slate-700 font-bold uppercase text-[10px] tracking-wider border-b border-slate-100" }, [createVNode("tr", null, [
								createVNode("th", { class: "px-4 py-3 text-center" }, [createVNode("input", {
									type: "checkbox",
									onChange: toggleSelectAll,
									class: "rounded accent-indigo-600"
								}, null, 32)]),
								createVNode("th", { class: "px-4 py-3" }, "No. Pendaftaran & Tgl"),
								createVNode("th", { class: "px-4 py-3" }, "Nama Siswa & Identitas"),
								createVNode("th", { class: "px-4 py-3" }, "Asal Sekolah & Ortu"),
								createVNode("th", { class: "px-4 py-3" }, "Jalur & Pilihan Jurusan"),
								createVNode("th", { class: "px-4 py-3 text-center" }, "Status"),
								createVNode("th", { class: "px-4 py-3 text-right" }, "Aksi")
							])]), createVNode("tbody", { class: "divide-y divide-slate-100" }, [(openBlock(true), createBlock(Fragment, null, renderList(__props.registrations.data, (reg) => {
								return openBlock(), createBlock("tr", {
									key: reg.id,
									class: "hover:bg-slate-50/70 transition-colors"
								}, [
									createVNode("td", { class: "px-4 py-3.5 text-center" }, [withDirectives(createVNode("input", {
										type: "checkbox",
										value: reg.id,
										"onUpdate:modelValue": ($event) => selectedRegIds.value = $event,
										disabled: reg.status !== "accepted",
										class: "rounded accent-indigo-600 disabled:opacity-30"
									}, null, 8, [
										"value",
										"onUpdate:modelValue",
										"disabled"
									]), [[vModelCheckbox, selectedRegIds.value]])]),
									createVNode("td", { class: "px-4 py-3.5" }, [
										createVNode("span", { class: "font-mono font-black text-slate-900 block" }, toDisplayString(reg.registration_number), 1),
										createVNode("span", { class: "text-[10px] text-slate-400 block" }, toDisplayString(new Date(reg.created_at).toLocaleDateString("id-ID")), 1),
										createVNode("span", { class: "text-[10px] text-indigo-600 font-semibold" }, toDisplayString(reg.batch?.name), 1)
									]),
									createVNode("td", { class: "px-4 py-3.5" }, [createVNode("div", { class: "font-bold text-slate-800 text-sm flex items-center gap-1.5" }, [createVNode("span", null, toDisplayString(reg.full_name), 1), createVNode("span", { class: ["text-[10px] px-1.5 py-0.2 rounded font-bold", reg.gender === "L" ? "bg-blue-100 text-blue-800" : "bg-pink-100 text-pink-800"] }, toDisplayString(reg.gender), 3)]), createVNode("div", { class: "text-[11px] text-slate-400 font-mono" }, "NISN: " + toDisplayString(reg.nisn || "-") + " | NIK: " + toDisplayString(reg.nik || "-"), 1)]),
									createVNode("td", { class: "px-4 py-3.5" }, [createVNode("div", { class: "font-medium text-slate-800" }, toDisplayString(reg.previous_school), 1), createVNode("div", { class: "text-[11px] text-slate-400" }, "Ortu: " + toDisplayString(reg.parent_name) + " (" + toDisplayString(reg.parent_phone) + ")", 1)]),
									createVNode("td", { class: "px-4 py-3.5" }, [
										createVNode("span", { class: "px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-700" }, toDisplayString(reg.track), 1),
										createVNode("div", { class: "text-xs font-semibold text-slate-800 mt-1" }, toDisplayString(reg.department?.name || "Pilihan Umum"), 1),
										reg.average_report_score ? (openBlock(), createBlock("div", {
											key: 0,
											class: "text-[10px] text-amber-600 font-bold"
										}, "Rata Rapor: " + toDisplayString(reg.average_report_score), 1)) : createCommentVNode("", true),
										reg.distance_meters ? (openBlock(), createBlock("div", {
											key: 1,
											class: "text-[10px] text-blue-600 font-bold"
										}, "Jarak: " + toDisplayString(reg.distance_meters) + " m", 1)) : createCommentVNode("", true)
									]),
									createVNode("td", { class: "px-4 py-3.5 text-center" }, [createVNode("span", { class: ["px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider inline-block", reg.status === "accepted" ? "bg-emerald-100 text-emerald-800" : reg.status === "enrolled" ? "bg-purple-100 text-purple-800" : reg.status === "verified" ? "bg-blue-100 text-blue-800" : reg.status === "rejected" ? "bg-rose-100 text-rose-800" : reg.status === "not_accepted" ? "bg-slate-100 text-slate-600" : "bg-amber-100 text-amber-800"] }, toDisplayString(reg.status), 3), reg.student_profile?.classroom ? (openBlock(), createBlock("span", {
										key: 0,
										class: "text-[10px] text-purple-700 font-bold block mt-1"
									}, toDisplayString(reg.student_profile.classroom.name), 1)) : createCommentVNode("", true)]),
									createVNode("td", { class: "px-4 py-3.5 text-right" }, [createVNode("div", { class: "flex items-center justify-end gap-1.5" }, [
										createVNode("button", {
											onClick: ($event) => openDetailModal(reg),
											class: "p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs",
											title: "Lihat Detail & Berkas"
										}, " 👁️ ", 8, ["onClick"]),
										reg.status === "pending" || reg.status === "rejected" ? (openBlock(), createBlock("button", {
											key: 0,
											onClick: ($event) => openVerifyModal(reg),
											class: "px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg text-xs font-bold",
											title: "Verifikasi Berkas"
										}, " Verifikasi ", 8, ["onClick"])) : createCommentVNode("", true),
										reg.status === "verified" ? (openBlock(), createBlock("button", {
											key: 1,
											onClick: ($event) => openSelectionModal(reg),
											class: "px-2.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-xs font-bold",
											title: "Tentukan Kelulusan Seleksi"
										}, " Seleksi ", 8, ["onClick"])) : createCommentVNode("", true),
										reg.status === "accepted" ? (openBlock(), createBlock("button", {
											key: 2,
											onClick: ($event) => openEnrollModal(reg),
											class: "px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-black shadow-xs flex items-center gap-1",
											title: "Konversi Otomatis ke Siswa Resmi"
										}, [createVNode("span", null, "🎓"), createTextVNode(" Jadikan Siswa ")], 8, ["onClick"])) : createCommentVNode("", true),
										createVNode(unref(Link), {
											href: _ctx.route("ppdb.public.proof", reg.registration_number),
											target: "_blank",
											class: "p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs",
											title: "Cetak Bukti Pendaftaran"
										}, {
											default: withCtx(() => [createTextVNode(" 🖨️ ")]),
											_: 1
										}, 8, ["href"])
									])])
								]);
							}), 128)), __props.registrations.data.length === 0 ? (openBlock(), createBlock("tr", { key: 0 }, [createVNode("td", {
								colspan: "7",
								class: "text-center py-10 text-slate-400 text-xs"
							}, " Tidak ada data pendaftar yang sesuai filter. ")])) : createCommentVNode("", true)])])])])])) : createCommentVNode("", true),
							activeTab.value === "batches" ? (openBlock(), createBlock("div", {
								key: 2,
								class: "space-y-4"
							}, [createVNode("div", { class: "flex items-center justify-between bg-white p-4 rounded-2xl border border-slate-200" }, [createVNode("span", { class: "text-xs font-bold text-slate-600" }, "Daftar Gelombang Pendaftaran Dibuka"), createVNode("button", {
								onClick: openCreateBatchModal,
								class: "px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5"
							}, [createVNode("span", null, "+"), createTextVNode(" Buka Gelombang Baru ")])]), createVNode("div", { class: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5" }, [(openBlock(true), createBlock(Fragment, null, renderList(__props.batches, (batch) => {
								return openBlock(), createBlock("div", {
									key: batch.id,
									class: "bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between space-y-4"
								}, [createVNode("div", null, [
									createVNode("div", { class: "flex items-center justify-between" }, [createVNode("span", { class: "px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700" }, toDisplayString(batch.academic_year?.name), 1), createVNode("span", { class: ["px-2 py-0.5 rounded-full text-[10px] font-bold", batch.is_active ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-500"] }, toDisplayString(batch.is_active ? "Aktif" : "Nonaktif"), 3)]),
									createVNode("h3", { class: "font-black text-slate-900 text-base mt-2" }, toDisplayString(batch.name), 1),
									createVNode("p", { class: "text-xs text-slate-500 mt-0.5" }, toDisplayString(batch.description || "Tidak ada catatan."), 1),
									createVNode("div", { class: "mt-4 pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-600" }, [
										createVNode("div", { class: "flex justify-between" }, [createVNode("span", null, "Periode:"), createVNode("span", { class: "font-bold text-slate-800" }, toDisplayString(batch.start_date) + " s/d " + toDisplayString(batch.end_date), 1)]),
										createVNode("div", { class: "flex justify-between" }, [createVNode("span", null, "Pengumuman:"), createVNode("span", { class: "font-bold text-indigo-600" }, toDisplayString(batch.announcement_date || "-"), 1)]),
										createVNode("div", { class: "flex justify-between" }, [createVNode("span", null, "Kuota:"), createVNode("span", { class: "font-bold text-slate-900" }, toDisplayString(batch.quota) + " Siswa", 1)]),
										createVNode("div", { class: "flex justify-between" }, [createVNode("span", null, "Biaya Formulir:"), createVNode("span", { class: "font-bold text-slate-900" }, toDisplayString(batch.registration_fee > 0 ? `Rp ${batch.registration_fee.toLocaleString("id-ID")}` : "Gratis"), 1)])
									])
								]), createVNode("div", { class: "flex items-center justify-end gap-2 pt-3 border-t border-slate-100" }, [createVNode("button", {
									onClick: ($event) => openEditBatchModal(batch),
									class: "px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold"
								}, " Edit ", 8, ["onClick"]), createVNode("button", {
									onClick: ($event) => deleteBatch(batch),
									class: "px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg text-xs font-semibold"
								}, " Hapus ", 8, ["onClick"])])]);
							}), 128))])])) : createCommentVNode("", true)
						]),
						isBatchModalOpen.value ? (openBlock(), createBlock("div", {
							key: 0,
							class: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
						}, [createVNode("div", { class: "bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150" }, [createVNode("div", { class: "flex items-center justify-between border-b border-slate-100 pb-3" }, [createVNode("h3", { class: "font-bold text-slate-800 text-base" }, toDisplayString(isEditingBatch.value ? "Edit Gelombang PPDB" : "Buka Gelombang PPDB Baru"), 1), createVNode("button", {
							onClick: ($event) => isBatchModalOpen.value = false,
							class: "text-slate-400 hover:text-slate-600"
						}, "✕", 8, ["onClick"])]), createVNode("form", {
							onSubmit: withModifiers(submitBatch, ["prevent"]),
							class: "space-y-4 text-xs"
						}, [
							createVNode("div", null, [createVNode("label", { class: "block font-bold text-slate-700 mb-1" }, "Tahun Ajaran Target"), withDirectives(createVNode("select", {
								"onUpdate:modelValue": ($event) => unref(batchForm).academic_year_id = $event,
								class: "w-full px-3 py-2 border rounded-xl bg-slate-50 text-xs"
							}, [(openBlock(true), createBlock(Fragment, null, renderList(__props.academicYears, (ay) => {
								return openBlock(), createBlock("option", {
									key: ay.id,
									value: ay.id
								}, toDisplayString(ay.name), 9, ["value"]);
							}), 128))], 8, ["onUpdate:modelValue"]), [[vModelSelect, unref(batchForm).academic_year_id]])]),
							createVNode("div", null, [createVNode("label", { class: "block font-bold text-slate-700 mb-1" }, "Nama Gelombang"), withDirectives(createVNode("input", {
								"onUpdate:modelValue": ($event) => unref(batchForm).name = $event,
								type: "text",
								placeholder: "Contoh: Gelombang 1 - Jalur Prestasi & Zonasi",
								required: "",
								class: "w-full px-3 py-2 border rounded-xl bg-slate-50 text-xs"
							}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(batchForm).name]])]),
							createVNode("div", { class: "grid grid-cols-2 gap-3" }, [createVNode("div", null, [createVNode("label", { class: "block font-bold text-slate-700 mb-1" }, "Tanggal Mulai Buka"), withDirectives(createVNode("input", {
								"onUpdate:modelValue": ($event) => unref(batchForm).start_date = $event,
								type: "date",
								required: "",
								class: "w-full px-3 py-2 border rounded-xl bg-slate-50 text-xs"
							}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(batchForm).start_date]])]), createVNode("div", null, [createVNode("label", { class: "block font-bold text-slate-700 mb-1" }, "Tanggal Akhir Tutup"), withDirectives(createVNode("input", {
								"onUpdate:modelValue": ($event) => unref(batchForm).end_date = $event,
								type: "date",
								required: "",
								class: "w-full px-3 py-2 border rounded-xl bg-slate-50 text-xs"
							}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(batchForm).end_date]])])]),
							createVNode("div", { class: "grid grid-cols-2 gap-3" }, [createVNode("div", null, [createVNode("label", { class: "block font-bold text-slate-700 mb-1" }, "Tanggal Pengumuman"), withDirectives(createVNode("input", {
								"onUpdate:modelValue": ($event) => unref(batchForm).announcement_date = $event,
								type: "date",
								class: "w-full px-3 py-2 border rounded-xl bg-slate-50 text-xs"
							}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(batchForm).announcement_date]])]), createVNode("div", null, [createVNode("label", { class: "block font-bold text-slate-700 mb-1" }, "Kuota Penerimaan (Siswa)"), withDirectives(createVNode("input", {
								"onUpdate:modelValue": ($event) => unref(batchForm).quota = $event,
								type: "number",
								min: "1",
								required: "",
								class: "w-full px-3 py-2 border rounded-xl bg-slate-50 text-xs"
							}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(batchForm).quota]])])]),
							createVNode("div", null, [createVNode("label", { class: "block font-bold text-slate-700 mb-1" }, "Biaya Pendaftaran Formulir (Rp)"), withDirectives(createVNode("input", {
								"onUpdate:modelValue": ($event) => unref(batchForm).registration_fee = $event,
								type: "number",
								min: "0",
								placeholder: "0 untuk gratis",
								class: "w-full px-3 py-2 border rounded-xl bg-slate-50 text-xs"
							}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(batchForm).registration_fee]])]),
							createVNode("div", null, [createVNode("label", { class: "block font-bold text-slate-700 mb-1" }, "Deskripsi & Catatan"), withDirectives(createVNode("textarea", {
								"onUpdate:modelValue": ($event) => unref(batchForm).description = $event,
								rows: "2",
								class: "w-full px-3 py-2 border rounded-xl bg-slate-50 text-xs"
							}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(batchForm).description]])]),
							createVNode("div", { class: "flex items-center gap-2" }, [withDirectives(createVNode("input", {
								type: "checkbox",
								"onUpdate:modelValue": ($event) => unref(batchForm).is_active = $event,
								id: "batchActive",
								class: "accent-indigo-600 rounded"
							}, null, 8, ["onUpdate:modelValue"]), [[vModelCheckbox, unref(batchForm).is_active]]), createVNode("label", {
								for: "batchActive",
								class: "font-bold text-slate-700"
							}, "Aktifkan Gelombang Ini")]),
							createVNode("div", { class: "flex items-center justify-between pt-3 border-t border-slate-100" }, [createVNode("button", {
								type: "button",
								onClick: ($event) => isBatchModalOpen.value = false,
								class: "px-4 py-2 border rounded-xl text-slate-600"
							}, "Batal", 8, ["onClick"]), createVNode("button", {
								type: "submit",
								disabled: unref(batchForm).processing,
								class: "px-5 py-2 bg-indigo-600 text-white rounded-xl font-bold shadow-xs"
							}, " Simpan Gelombang ", 8, ["disabled"])])
						], 32)])])) : createCommentVNode("", true),
						isVerifyModalOpen.value ? (openBlock(), createBlock("div", {
							key: 1,
							class: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
						}, [createVNode("div", { class: "bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150" }, [
							createVNode("div", { class: "flex items-center justify-between border-b border-slate-100 pb-3" }, [createVNode("h3", { class: "font-bold text-slate-800 text-base" }, "Verifikasi Berkas Calon Siswa"), createVNode("button", {
								onClick: ($event) => isVerifyModalOpen.value = false,
								class: "text-slate-400 hover:text-slate-600"
							}, "✕", 8, ["onClick"])]),
							createVNode("div", { class: "bg-slate-50 p-3 rounded-2xl text-xs space-y-1" }, [createVNode("p", { class: "font-bold text-slate-800" }, toDisplayString(selectedRegForVerify.value?.full_name), 1), createVNode("p", { class: "text-slate-500 font-mono" }, toDisplayString(selectedRegForVerify.value?.registration_number) + " | Jalur: " + toDisplayString(selectedRegForVerify.value?.track), 1)]),
							createVNode("form", {
								onSubmit: withModifiers(submitVerify, ["prevent"]),
								class: "space-y-4 text-xs"
							}, [
								createVNode("div", null, [createVNode("label", { class: "block font-bold text-slate-700 mb-1" }, "Hasil Keputusan Verifikasi"), createVNode("div", { class: "grid grid-cols-2 gap-3" }, [createVNode("label", { class: ["p-3 rounded-xl border cursor-pointer text-center font-bold transition-all", unref(verifyForm).status === "verified" ? "bg-emerald-50 border-emerald-500 text-emerald-800 ring-2 ring-emerald-500/20" : "bg-slate-50 border-slate-200"] }, [withDirectives(createVNode("input", {
									type: "radio",
									"onUpdate:modelValue": ($event) => unref(verifyForm).status = $event,
									value: "verified",
									class: "hidden"
								}, null, 8, ["onUpdate:modelValue"]), [[vModelRadio, unref(verifyForm).status]]), createTextVNode(" ✓ Berkas Valid ")], 2), createVNode("label", { class: ["p-3 rounded-xl border cursor-pointer text-center font-bold transition-all", unref(verifyForm).status === "rejected" ? "bg-rose-50 border-rose-500 text-rose-800 ring-2 ring-rose-500/20" : "bg-slate-50 border-slate-200"] }, [withDirectives(createVNode("input", {
									type: "radio",
									"onUpdate:modelValue": ($event) => unref(verifyForm).status = $event,
									value: "rejected",
									class: "hidden"
								}, null, 8, ["onUpdate:modelValue"]), [[vModelRadio, unref(verifyForm).status]]), createTextVNode(" ✗ Tolak Berkas ")], 2)])]),
								unref(verifyForm).status === "rejected" ? (openBlock(), createBlock("div", { key: 0 }, [createVNode("label", { class: "block font-bold text-rose-700 mb-1" }, [createTextVNode("Alasan Penolakan / Dokumen Kurang "), createVNode("span", { class: "text-rose-500" }, "*")]), withDirectives(createVNode("textarea", {
									"onUpdate:modelValue": ($event) => unref(verifyForm).rejection_reason = $event,
									rows: "2",
									placeholder: "Contoh: Scan Akta Kelahiran buram, mohon unggah ulang.",
									required: "",
									class: "w-full px-3 py-2 border border-rose-300 bg-rose-50/40 rounded-xl text-xs"
								}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(verifyForm).rejection_reason]])])) : createCommentVNode("", true),
								createVNode("div", null, [createVNode("label", { class: "block font-bold text-slate-700 mb-1" }, "Catatan Tambahan Panitia (Opsional)"), withDirectives(createVNode("input", {
									"onUpdate:modelValue": ($event) => unref(verifyForm).verification_notes = $event,
									type: "text",
									class: "w-full px-3 py-2 border rounded-xl bg-slate-50 text-xs"
								}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(verifyForm).verification_notes]])]),
								createVNode("div", { class: "flex items-center justify-between pt-3 border-t border-slate-100" }, [createVNode("button", {
									type: "button",
									onClick: ($event) => isVerifyModalOpen.value = false,
									class: "px-4 py-2 border rounded-xl text-slate-600"
								}, "Batal", 8, ["onClick"]), createVNode("button", {
									type: "submit",
									disabled: unref(verifyForm).processing,
									class: "px-5 py-2 bg-indigo-600 text-white rounded-xl font-bold shadow-xs"
								}, " Simpan Verifikasi ", 8, ["disabled"])])
							], 32)
						])])) : createCommentVNode("", true),
						isSelectionModalOpen.value ? (openBlock(), createBlock("div", {
							key: 2,
							class: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
						}, [createVNode("div", { class: "bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150" }, [
							createVNode("div", { class: "flex items-center justify-between border-b border-slate-100 pb-3" }, [createVNode("h3", { class: "font-bold text-slate-800 text-base" }, "Keputusan Seleksi Kelulusan"), createVNode("button", {
								onClick: ($event) => isSelectionModalOpen.value = false,
								class: "text-slate-400 hover:text-slate-600"
							}, "✕", 8, ["onClick"])]),
							createVNode("div", { class: "bg-slate-50 p-3 rounded-2xl text-xs space-y-1" }, [createVNode("p", { class: "font-bold text-slate-800" }, toDisplayString(selectedRegForSelection.value?.full_name), 1), createVNode("p", { class: "text-slate-500" }, "Pilihan Jurusan: " + toDisplayString(selectedRegForSelection.value?.department?.name || "Umum"), 1)]),
							createVNode("form", {
								onSubmit: withModifiers(submitSelection, ["prevent"]),
								class: "space-y-4 text-xs"
							}, [createVNode("div", null, [createVNode("label", { class: "block font-bold text-slate-700 mb-1" }, "Putusan Kelulusan Siswa"), createVNode("div", { class: "space-y-2" }, [createVNode("label", { class: ["p-3 rounded-xl border cursor-pointer block font-bold transition-all", unref(selectionForm).status === "accepted" ? "bg-emerald-50 border-emerald-500 text-emerald-800 ring-2 ring-emerald-500/20" : "bg-slate-50 border-slate-200"] }, [withDirectives(createVNode("input", {
								type: "radio",
								"onUpdate:modelValue": ($event) => unref(selectionForm).status = $event,
								value: "accepted",
								class: "mr-2"
							}, null, 8, ["onUpdate:modelValue"]), [[vModelRadio, unref(selectionForm).status]]), createTextVNode(" 🎉 DITERIMA (Lolos Seleksi PPDB) ")], 2), createVNode("label", { class: ["p-3 rounded-xl border cursor-pointer block font-bold transition-all", unref(selectionForm).status === "not_accepted" ? "bg-rose-50 border-rose-500 text-rose-800 ring-2 ring-rose-500/20" : "bg-slate-50 border-slate-200"] }, [withDirectives(createVNode("input", {
								type: "radio",
								"onUpdate:modelValue": ($event) => unref(selectionForm).status = $event,
								value: "not_accepted",
								class: "mr-2"
							}, null, 8, ["onUpdate:modelValue"]), [[vModelRadio, unref(selectionForm).status]]), createTextVNode(" ✗ TIDAK LOLOS SELEKSI ")], 2)])]), createVNode("div", { class: "flex items-center justify-between pt-3 border-t border-slate-100" }, [createVNode("button", {
								type: "button",
								onClick: ($event) => isSelectionModalOpen.value = false,
								class: "px-4 py-2 border rounded-xl text-slate-600"
							}, "Batal", 8, ["onClick"]), createVNode("button", {
								type: "submit",
								disabled: unref(selectionForm).processing,
								class: "px-5 py-2 bg-indigo-600 text-white rounded-xl font-bold shadow-xs"
							}, " Simpan Keputusan ", 8, ["disabled"])])], 32)
						])])) : createCommentVNode("", true),
						isEnrollModalOpen.value ? (openBlock(), createBlock("div", {
							key: 3,
							class: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
						}, [createVNode("div", { class: "bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150" }, [
							createVNode("div", { class: "flex items-center justify-between border-b border-slate-100 pb-3" }, [createVNode("h3", { class: "font-bold text-slate-800 text-base" }, "Konversi ke Siswa Resmi Sekolah"), createVNode("button", {
								onClick: ($event) => isEnrollModalOpen.value = false,
								class: "text-slate-400 hover:text-slate-600"
							}, "✕", 8, ["onClick"])]),
							createVNode("div", { class: "bg-indigo-50/60 border border-indigo-100 p-3.5 rounded-2xl text-xs text-indigo-900 space-y-1" }, [createVNode("p", { class: "font-bold" }, "Otomatisasi Sistem:"), createVNode("p", null, "Sistem akan membuatkan akun User login siswa baru, profil siswa resmi, dan dompet tabungan digital (e-wallet).")]),
							createVNode("div", { class: "bg-slate-50 p-3 rounded-2xl text-xs space-y-1" }, [createVNode("p", { class: "font-bold text-slate-800" }, toDisplayString(selectedRegForEnroll.value?.full_name), 1), createVNode("p", { class: "text-slate-500" }, "NISN: " + toDisplayString(selectedRegForEnroll.value?.nisn || "Dibuat otomatis"), 1)]),
							createVNode("form", {
								onSubmit: withModifiers(submitEnroll, ["prevent"]),
								class: "space-y-4 text-xs"
							}, [
								createVNode("div", null, [createVNode("label", { class: "block font-bold text-slate-700 mb-1" }, [createTextVNode("Pilih Rombel / Kelas Masuk Siswa "), createVNode("span", { class: "text-rose-500" }, "*")]), withDirectives(createVNode("select", {
									"onUpdate:modelValue": ($event) => unref(enrollForm).classroom_id = $event,
									required: "",
									class: "w-full px-3 py-2 border rounded-xl bg-slate-50 text-xs"
								}, [(openBlock(true), createBlock(Fragment, null, renderList(__props.classrooms, (c) => {
									return openBlock(), createBlock("option", {
										key: c.id,
										value: c.id
									}, toDisplayString(c.name) + " (" + toDisplayString(c.department?.name || "Umum") + ")", 9, ["value"]);
								}), 128))], 8, ["onUpdate:modelValue"]), [[vModelSelect, unref(enrollForm).classroom_id]])]),
								createVNode("div", null, [createVNode("label", { class: "block font-bold text-slate-700 mb-1" }, "Password Login Awal"), withDirectives(createVNode("input", {
									"onUpdate:modelValue": ($event) => unref(enrollForm).password = $event,
									type: "text",
									class: "w-full px-3 py-2 border rounded-xl bg-slate-50 text-xs font-mono"
								}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(enrollForm).password]])]),
								createVNode("div", { class: "flex items-center justify-between pt-3 border-t border-slate-100" }, [createVNode("button", {
									type: "button",
									onClick: ($event) => isEnrollModalOpen.value = false,
									class: "px-4 py-2 border rounded-xl text-slate-600"
								}, "Batal", 8, ["onClick"]), createVNode("button", {
									type: "submit",
									disabled: unref(enrollForm).processing,
									class: "px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-black shadow-md flex items-center gap-1.5"
								}, [createVNode("span", null, "🎓"), createTextVNode(" Konversi Sekarang ")], 8, ["disabled"])])
							], 32)
						])])) : createCommentVNode("", true),
						isBatchEnrollModalOpen.value ? (openBlock(), createBlock("div", {
							key: 4,
							class: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
						}, [createVNode("div", { class: "bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150" }, [
							createVNode("div", { class: "flex items-center justify-between border-b border-slate-100 pb-3" }, [createVNode("h3", { class: "font-bold text-slate-800 text-base" }, "Konversi Massal " + toDisplayString(unref(batchEnrollForm).registration_ids.length) + " Siswa", 1), createVNode("button", {
								onClick: ($event) => isBatchEnrollModalOpen.value = false,
								class: "text-slate-400 hover:text-slate-600"
							}, "✕", 8, ["onClick"])]),
							createVNode("p", { class: "text-xs text-slate-600 leading-relaxed" }, [
								createTextVNode(" Seluruh "),
								createVNode("strong", null, toDisplayString(unref(batchEnrollForm).registration_ids.length) + " calon siswa terpilih", 1),
								createTextVNode(" akan didaftarkan ke rombel target dengan akun login default (password: "),
								createVNode("code", null, "siswa123"),
								createTextVNode(") dan akun e-wallet otomatis. ")
							]),
							createVNode("form", {
								onSubmit: withModifiers(submitBatchEnroll, ["prevent"]),
								class: "space-y-4 text-xs"
							}, [createVNode("div", null, [createVNode("label", { class: "block font-bold text-slate-700 mb-1" }, [createTextVNode("Pilih Rombel / Kelas Masuk Target "), createVNode("span", { class: "text-rose-500" }, "*")]), withDirectives(createVNode("select", {
								"onUpdate:modelValue": ($event) => unref(batchEnrollForm).classroom_id = $event,
								required: "",
								class: "w-full px-3 py-2 border rounded-xl bg-slate-50 text-xs"
							}, [(openBlock(true), createBlock(Fragment, null, renderList(__props.classrooms, (c) => {
								return openBlock(), createBlock("option", {
									key: c.id,
									value: c.id
								}, toDisplayString(c.name) + " (" + toDisplayString(c.department?.name || "Umum") + ")", 9, ["value"]);
							}), 128))], 8, ["onUpdate:modelValue"]), [[vModelSelect, unref(batchEnrollForm).classroom_id]])]), createVNode("div", { class: "flex items-center justify-between pt-3 border-t border-slate-100" }, [createVNode("button", {
								type: "button",
								onClick: ($event) => isBatchEnrollModalOpen.value = false,
								class: "px-4 py-2 border rounded-xl text-slate-600"
							}, "Batal", 8, ["onClick"]), createVNode("button", {
								type: "submit",
								disabled: unref(batchEnrollForm).processing,
								class: "px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-black shadow-md"
							}, " Konversi Massal Sekarang ", 8, ["disabled"])])], 32)
						])])) : createCommentVNode("", true),
						isDetailModalOpen.value && activeDetailReg.value ? (openBlock(), createBlock("div", {
							key: 5,
							class: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
						}, [createVNode("div", { class: "bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-150" }, [
							createVNode("div", { class: "flex items-center justify-between border-b border-slate-100 pb-3" }, [createVNode("div", null, [createVNode("h3", { class: "font-black text-slate-900 text-lg" }, toDisplayString(activeDetailReg.value.full_name), 1), createVNode("p", { class: "text-xs text-slate-400 font-mono" }, toDisplayString(activeDetailReg.value.registration_number) + " | Jalur " + toDisplayString(activeDetailReg.value.track), 1)]), createVNode("button", {
								onClick: ($event) => isDetailModalOpen.value = false,
								class: "text-slate-400 hover:text-slate-600"
							}, "✕", 8, ["onClick"])]),
							createVNode("div", { class: "grid grid-cols-2 gap-4 text-xs" }, [createVNode("div", { class: "space-y-2" }, [
								createVNode("span", { class: "font-bold text-slate-700 block uppercase tracking-wider text-[10px]" }, "Data Pribadi"),
								createVNode("p", null, [createTextVNode("JK: "), createVNode("strong", null, toDisplayString(activeDetailReg.value.gender === "L" ? "Laki-laki" : "Perempuan"), 1)]),
								createVNode("p", null, [createTextVNode("NISN: "), createVNode("strong", null, toDisplayString(activeDetailReg.value.nisn || "-"), 1)]),
								createVNode("p", null, [createTextVNode("NIK: "), createVNode("strong", null, toDisplayString(activeDetailReg.value.nik || "-"), 1)]),
								createVNode("p", null, [createTextVNode("TTL: "), createVNode("strong", null, toDisplayString(activeDetailReg.value.birth_place) + ", " + toDisplayString(activeDetailReg.value.birth_date), 1)]),
								createVNode("p", null, [createTextVNode("Asal Sekolah: "), createVNode("strong", null, toDisplayString(activeDetailReg.value.previous_school), 1)]),
								createVNode("p", null, [createTextVNode("Kontak: "), createVNode("strong", null, toDisplayString(activeDetailReg.value.phone_number), 1)]),
								createVNode("p", null, [createTextVNode("Alamat: "), createVNode("strong", null, toDisplayString(activeDetailReg.value.address), 1)])
							]), createVNode("div", { class: "space-y-2" }, [
								createVNode("span", { class: "font-bold text-slate-700 block uppercase tracking-wider text-[10px]" }, "Orang Tua & Peminatan"),
								createVNode("p", null, [createTextVNode("Orang Tua: "), createVNode("strong", null, toDisplayString(activeDetailReg.value.parent_name), 1)]),
								createVNode("p", null, [createTextVNode("No HP Ortu: "), createVNode("strong", null, toDisplayString(activeDetailReg.value.parent_phone), 1)]),
								createVNode("p", null, [createTextVNode("Pekerjaan: "), createVNode("strong", null, toDisplayString(activeDetailReg.value.parent_job || "-"), 1)]),
								createVNode("p", null, [createTextVNode("Jurusan 1: "), createVNode("strong", null, toDisplayString(activeDetailReg.value.department?.name || "Umum"), 1)]),
								createVNode("p", null, [createTextVNode("Jurusan 2: "), createVNode("strong", null, toDisplayString(activeDetailReg.value.second_department?.name || "-"), 1)]),
								activeDetailReg.value.distance_meters ? (openBlock(), createBlock("p", { key: 0 }, [createTextVNode("Jarak Zonasi: "), createVNode("strong", null, toDisplayString(activeDetailReg.value.distance_meters) + " m", 1)])) : createCommentVNode("", true),
								activeDetailReg.value.average_report_score ? (openBlock(), createBlock("p", { key: 1 }, [createTextVNode("Rata Rapor: "), createVNode("strong", null, toDisplayString(activeDetailReg.value.average_report_score), 1)])) : createCommentVNode("", true)
							])]),
							createVNode("div", { class: "space-y-2 pt-2 border-t border-slate-100" }, [createVNode("span", { class: "font-bold text-slate-800 text-xs block uppercase tracking-wider text-[10px]" }, "Dokumen Berkas Lampiran"), activeDetailReg.value.documents && Object.keys(activeDetailReg.value.documents).length > 0 ? (openBlock(), createBlock("div", {
								key: 0,
								class: "grid grid-cols-2 sm:grid-cols-4 gap-2"
							}, [(openBlock(true), createBlock(Fragment, null, renderList(activeDetailReg.value.documents, (path, key) => {
								return openBlock(), createBlock("div", {
									key,
									class: "p-2 border border-slate-200 rounded-xl bg-slate-50 text-center text-xs"
								}, [createVNode("span", { class: "font-bold uppercase text-[10px] text-slate-500 block mb-1" }, toDisplayString(key), 1), createVNode("a", {
									href: `/academic/ppdb/registrations/${activeDetailReg.value.id}/documents/${key}`,
									target: "_blank",
									class: "text-indigo-600 hover:underline font-bold text-[11px] block truncate"
								}, " Buka Berkas ↗ ", 8, ["href"])]);
							}), 128))])) : (openBlock(), createBlock("div", {
								key: 1,
								class: "text-xs text-slate-400 italic"
							}, " Tidak ada berkas yang dilampirkan pendaftar. "))]),
							createVNode("div", { class: "flex justify-end pt-3 border-t border-slate-100" }, [createVNode("button", {
								type: "button",
								onClick: ($event) => isDetailModalOpen.value = false,
								class: "px-5 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold hover:bg-slate-200"
							}, " Tutup Detail ", 8, ["onClick"])])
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
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Ppdb/Admin/Index.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
