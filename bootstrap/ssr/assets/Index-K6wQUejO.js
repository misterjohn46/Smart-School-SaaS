import { Fragment, createBlock, createCommentVNode, createTextVNode, createVNode, onMounted, openBlock, ref, renderList, toDisplayString, unref, useSSRContext, vModelCheckbox, vModelRadio, vModelSelect, vModelText, watch, withCtx, withDirectives, withKeys, withModifiers } from "vue";
import { ssrIncludeBooleanAttr, ssrInterpolate, ssrLooseContain, ssrLooseEqual, ssrRenderAttr, ssrRenderClass, ssrRenderComponent, ssrRenderList } from "vue/server-renderer";
import { t as _sfc_main$1 } from "./AuthenticatedLayout-BjtEgjPw.js";
import { t as _sfc_main$2 } from "./ImportSpreadsheetModal-D6fzCEL5.js";
import { Head, Link, router, useForm, usePage, usePoll } from "@inertiajs/vue3";
// resources/js/Pages/Academic/Students/Index.vue
var _sfc_main = {
	__name: "Index",
	__ssrInlineRender: true,
	props: {
		students: Object,
		classrooms: Array,
		filters: Object,
		stats: Object,
		studentImports: {
			type: Array,
			default: () => []
		}
	},
	setup(__props) {
		const props = __props;
		const page = usePage();
		const importStatuses = {
			queued: "Menunggu antrean",
			running: "Sedang diproses",
			completed: "Selesai",
			failed: "Gagal"
		};
		const { start: startImportPoll, stop: stopImportPoll } = usePoll(4e3, { only: [
			"studentImports",
			"students",
			"stats"
		] }, { autoStart: false });
		onMounted(() => {
			watch(() => props.studentImports.some(({ status }) => status === "queued" || status === "running"), (active) => active ? startImportPoll() : stopImportPoll(), { immediate: true });
		});
		const search = ref(props.filters.search || "");
		const classroomId = ref(props.filters.classroom_id || "");
		const gender = ref(props.filters.gender || "");
		const academicStatus = ref(props.filters.academic_status || "");
		const isModalOpen = ref(false);
		const isEditing = ref(false);
		const editingId = ref(null);
		const isCredentialModalOpen = ref(false);
		const activeCredential = ref(null);
		const copySuccess = ref(false);
		const isImportModalOpen = ref(false);
		const isPromoteModalOpen = ref(false);
		const promoteForm = useForm({
			action: "promote",
			source_classroom_id: props.classrooms?.[0]?.id || "",
			target_classroom_id: props.classrooms?.[1]?.id || props.classrooms?.[0]?.id || "",
			clear_classroom_on_graduate: true
		});
		const openPromoteModal = () => {
			promoteForm.clearErrors();
			if (!promoteForm.source_classroom_id && props.classrooms?.length) promoteForm.source_classroom_id = props.classrooms[0].id;
			if (!promoteForm.target_classroom_id && props.classrooms?.length > 1) promoteForm.target_classroom_id = props.classrooms[1].id;
			isPromoteModalOpen.value = true;
		};
		const submitPromote = () => {
			promoteForm.post(route("academic.students.batch-promote"), {
				preserveScroll: true,
				onSuccess: () => {
					isPromoteModalOpen.value = false;
				}
			});
		};
		const form = useForm({
			full_name: "",
			email: "",
			nisn: "",
			nik: "",
			classroom_id: "",
			gender: "L",
			parent_name: "",
			parent_phone_wa: "",
			address: "",
			password: ""
		});
		watch(() => page.props.flash?.created_credential, (cred) => {
			if (cred) {
				activeCredential.value = cred;
				isCredentialModalOpen.value = true;
			}
		}, { immediate: true });
		watch(() => page.props.flash?.reset_credential, (cred) => {
			if (cred) {
				activeCredential.value = cred;
				isCredentialModalOpen.value = true;
			}
		}, { immediate: true });
		const applyFilter = () => {
			router.get(route("academic.students.index"), {
				search: search.value || void 0,
				classroom_id: classroomId.value || void 0,
				gender: gender.value || void 0,
				academic_status: academicStatus.value || void 0
			}, {
				preserveState: true,
				preserveScroll: true
			});
		};
		const openCreateModal = () => {
			isEditing.value = false;
			editingId.value = null;
			form.reset();
			form.clearErrors();
			form.classroom_id = props.classrooms[0]?.id || "";
			form.gender = "L";
			isModalOpen.value = true;
		};
		const openEditModal = (student) => {
			isEditing.value = true;
			editingId.value = student.id;
			form.clearErrors();
			form.full_name = student.full_name;
			form.email = student.user?.email || "";
			form.nisn = student.nisn;
			form.nik = student.nik || "";
			form.classroom_id = student.classroom_id;
			form.gender = student.gender || "L";
			form.parent_name = student.parent_name || "";
			form.parent_phone_wa = student.parent_phone_wa || "";
			form.address = student.address || "";
			form.password = "";
			isModalOpen.value = true;
		};
		const submitForm = () => {
			if (isEditing.value) form.put(route("academic.students.update", editingId.value), {
				preserveScroll: true,
				onSuccess: () => {
					isModalOpen.value = false;
					form.reset();
				}
			});
			else form.post(route("academic.students.store"), {
				preserveScroll: true,
				onSuccess: () => {
					isModalOpen.value = false;
					form.reset();
				}
			});
		};
		const deleteStudent = (student) => {
			if (confirm(`Apakah Anda yakin ingin menghapus data siswa "${student.full_name}"? Seluruh data akun dan profil akan terhapus.`)) router.delete(route("academic.students.destroy", student.id), { preserveScroll: true });
		};
		const resetPassword = (student) => {
			if (confirm(`Reset kata sandi akun login untuk siswa "${student.full_name}"?`)) router.post(route("academic.students.reset-password", student.id), {}, { preserveScroll: true });
		};
		const copyCredential = () => {
			if (!activeCredential.value) return;
			const text = `KREDENSIAL LOGIN SIAKAD SISWA\nNama: ${activeCredential.value.name}\nNISN: ${activeCredential.value.nisn || "-"}\nEmail: ${activeCredential.value.email}\nPassword: ${activeCredential.value.password}\nLogin di: ${window.location.origin}/login`;
			navigator.clipboard.writeText(text).then(() => {
				copySuccess.value = true;
				setTimeout(() => {
					copySuccess.value = false;
				}, 3e3);
			});
		};
		const formatRupiah = (val) => {
			return "Rp " + Number(val || 0).toLocaleString("id-ID");
		};
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push(ssrRenderComponent(unref(Head), { title: "Master Data Siswa & Rombel - SIAKAD" }, null, _parent));
			_push(ssrRenderComponent(_sfc_main$1, { "section-title": "Master Data Akademik" }, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(`<div class="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto"${_scopeId}><div class="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 shadow-2xl p-6 sm:p-8 text-white"${_scopeId}><div class="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none"${_scopeId}></div><div class="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-blue-500/10 blur-3xl pointer-events-none"${_scopeId}></div><div class="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6"${_scopeId}><div${_scopeId}><div class="flex flex-wrap items-center gap-2 mb-3"${_scopeId}><span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-400/30"${_scopeId}><span class="w-2 h-2 rounded-full bg-indigo-400"${_scopeId}></span> Master Data Akademik </span><span class="inline-flex items-center px-3 py-1 rounded-full text-xs font-mono font-medium bg-slate-800/80 text-slate-300 border border-slate-700/60"${_scopeId}>${ssrInterpolate(__props.stats.classrooms_count)} Rombongan Belajar </span></div><h1 class="text-2xl sm:text-3xl font-black tracking-tight text-white flex items-center gap-3"${_scopeId}> Data Siswa &amp; Rombongan Belajar </h1><p class="text-sm text-slate-300 mt-2 max-w-3xl leading-relaxed"${_scopeId}> Pusat manajemen biodata siswa, pembagian rombel kelas, akun portal login siswa, dompet digital, serta nomor identitas (NISN / NIK) dalam satu antarmuka terpadu. </p></div><div class="flex flex-wrap items-center gap-3 shrink-0"${_scopeId}><button type="button" class="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-slate-800/90 hover:bg-slate-700 text-slate-200 hover:text-white font-semibold text-xs border border-slate-700 transition"${_scopeId}> Import CSV/Excel </button><button type="button" class="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs border border-emerald-500/40 transition"${_scopeId}> Naik Kelas / Lulus </button>`);
						_push(ssrRenderComponent(unref(Link), {
							href: _ctx.route("kts.batch"),
							class: "inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-slate-800/90 hover:bg-slate-700 text-slate-200 hover:text-white font-semibold text-xs border border-slate-700 transition"
						}, {
							default: withCtx((_, _push, _parent, _scopeId) => {
								if (_push) _push(`<svg class="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2"${_scopeId}></path></svg> Cetak Kartu KTS `);
								else return [(openBlock(), createBlock("svg", {
									class: "w-4 h-4 text-slate-400",
									fill: "none",
									stroke: "currentColor",
									viewBox: "0 0 24 24"
								}, [createVNode("path", {
									"stroke-linecap": "round",
									"stroke-linejoin": "round",
									"stroke-width": "2",
									d: "M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2"
								})])), createTextVNode(" Cetak Kartu KTS ")];
							}),
							_: 1
						}, _parent, _scopeId));
						_push(`<button class="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-indigo-500 to-blue-600 hover:from-indigo-400 hover:to-blue-500 text-white font-black text-xs shadow-lg shadow-indigo-500/25 transition transform active:scale-95"${_scopeId}><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 4v16m8-8H4"${_scopeId}></path></svg> + Tambah Siswa Baru </button></div></div></div>`);
						if (unref(page).props.errors?.quota || unref(form).errors?.quota) _push(`<div class="rounded-2xl bg-rose-500/10 border border-rose-500/30 p-4 text-rose-700 dark:text-rose-300 flex items-center justify-between shadow-sm"${_scopeId}><p class="text-sm font-bold"${_scopeId}>${ssrInterpolate(unref(page).props.errors?.quota || unref(form).errors?.quota)}</p></div>`);
						else _push(`<!---->`);
						if (unref(page).props.tenantSubscription?.max_students) {
							_push(`<div class="${ssrRenderClass([unref(page).props.tenantSubscription.active_students >= unref(page).props.tenantSubscription.max_students ? "bg-rose-50 border-rose-200 text-rose-800" : "bg-indigo-50/70 border-indigo-200 text-indigo-800", "rounded-2xl border px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs"])}"${_scopeId}><div class="font-semibold"${_scopeId}> Kuota Siswa Aktif (${ssrInterpolate(unref(page).props.tenantSubscription.plan_name || "Paket Aktif")}): <span class="font-black"${_scopeId}>${ssrInterpolate(unref(page).props.tenantSubscription.active_students)} / ${ssrInterpolate(unref(page).props.tenantSubscription.max_students)}</span>`);
							if (unref(page).props.tenantSubscription.active_students >= unref(page).props.tenantSubscription.max_students) _push(`<span class="ml-1.5 font-bold text-rose-700"${_scopeId}> (Kuota penuh — luluskan alumni atau upgrade paket) </span>`);
							else _push(`<!---->`);
							_push(`</div><span class="text-[11px] opacity-80"${_scopeId}>Alumni / lulus otomatis tidak mengurangi kuota aktif</span></div>`);
						} else _push(`<!---->`);
						if (unref(page).props.flash?.status) _push(`<div class="rounded-2xl bg-emerald-500/10 border border-emerald-500/30 p-4 text-emerald-400 flex items-center justify-between shadow-lg"${_scopeId}><div class="flex items-center gap-3"${_scopeId}><span class="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0"${_scopeId}><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"${_scopeId}></path></svg></span><p class="text-sm font-bold text-emerald-300"${_scopeId}>${ssrInterpolate(unref(page).props.flash.status)}</p></div></div>`);
						else _push(`<!---->`);
						if (__props.studentImports.length) {
							_push(`<section class="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"${_scopeId}><h2 class="border-b border-slate-200 px-4 py-3 text-sm font-bold text-slate-900"${_scopeId}>Impor siswa terakhir</h2><ul class="divide-y divide-slate-100"${_scopeId}><!--[-->`);
							ssrRenderList(__props.studentImports, (item) => {
								_push(`<li class="space-y-2 px-4 py-3 text-sm text-slate-700"${_scopeId}><div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1"${_scopeId}><p class="font-semibold"${_scopeId}>Impor #${ssrInterpolate(item.id)} · ${ssrInterpolate(importStatuses[item.status])}</p><span${_scopeId}>${ssrInterpolate(item.imported)} berhasil, ${ssrInterpolate(item.skipped)} dilewati`);
								if (item.total) _push(`<span${_scopeId}> dari ${ssrInterpolate(item.total)} baris</span>`);
								else _push(`<!---->`);
								_push(`</span></div>`);
								if (item.status === "running") _push(`<progress aria-label="Progres impor siswa" class="h-2 w-full accent-indigo-600"${ssrRenderAttr("value", item.imported + item.skipped)}${ssrRenderAttr("max", item.total)}${_scopeId}></progress>`);
								else _push(`<!---->`);
								if (item.failure) _push(`<p class="text-rose-700"${_scopeId}>${ssrInterpolate(item.failure)}</p>`);
								else _push(`<!---->`);
								if (item.errors?.length) {
									_push(`<ul class="list-disc space-y-1 pl-5 text-xs text-slate-600"${_scopeId}><!--[-->`);
									ssrRenderList(item.errors, (error) => {
										_push(`<li${_scopeId}>${ssrInterpolate(error)}</li>`);
									});
									_push(`<!--]--></ul>`);
								} else _push(`<!---->`);
								if (item.skipped > item.errors?.length) _push(`<p class="text-xs text-slate-500"${_scopeId}>Menampilkan 15 catatan pertama.</p>`);
								else _push(`<!---->`);
								_push(`</li>`);
							});
							_push(`<!--]--></ul></section>`);
						} else _push(`<!---->`);
						_push(`<div class="grid grid-cols-2 sm:grid-cols-4 gap-4"${_scopeId}><div class="rounded-2xl bg-white dark:bg-slate-800 p-5 border border-gray-200/80 dark:border-slate-700/80 shadow-sm"${_scopeId}><span class="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 block"${_scopeId}>Total Siswa</span><div class="text-2xl font-black text-gray-900 dark:text-white mt-1"${_scopeId}>${ssrInterpolate(__props.stats.total)}</div><span class="text-xs text-indigo-600 dark:text-indigo-400 mt-0.5 block font-medium"${_scopeId}>Terdaftar di Database</span></div><div class="rounded-2xl bg-white dark:bg-slate-800 p-5 border border-blue-200 dark:border-blue-900/60 shadow-sm"${_scopeId}><span class="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 block"${_scopeId}>Siswa Laki-laki</span><div class="text-2xl font-black text-blue-600 dark:text-blue-400 mt-1"${_scopeId}>${ssrInterpolate(__props.stats.male)}</div><span class="text-xs text-gray-500 mt-0.5 block"${_scopeId}>Kode Gender (L)</span></div><div class="rounded-2xl bg-white dark:bg-slate-800 p-5 border border-pink-200 dark:border-pink-900/60 shadow-sm"${_scopeId}><span class="text-xs font-bold uppercase tracking-wider text-pink-600 dark:text-pink-400 block"${_scopeId}>Siswa Perempuan</span><div class="text-2xl font-black text-pink-600 dark:text-pink-400 mt-1"${_scopeId}>${ssrInterpolate(__props.stats.female)}</div><span class="text-xs text-gray-500 mt-0.5 block"${_scopeId}>Kode Gender (P)</span></div><div class="rounded-2xl bg-white dark:bg-slate-800 p-5 border border-emerald-200 dark:border-emerald-900/60 shadow-sm"${_scopeId}><span class="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 block"${_scopeId}>Rombel Kelas</span><div class="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1"${_scopeId}>${ssrInterpolate(__props.stats.classrooms_count)}</div><span class="text-xs text-emerald-700 dark:text-emerald-500 mt-0.5 block font-medium"${_scopeId}>Kelas Aktif</span></div></div><div class="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-3xl border border-gray-200/80 dark:border-slate-800 shadow-sm"${_scopeId}><div class="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-4"${_scopeId}><div class="sm:col-span-4 relative"${_scopeId}><input type="text"${ssrRenderAttr("value", search.value)} placeholder="Cari nama, NISN, NIK, atau email..." class="w-full rounded-2xl border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white text-xs py-2.5 pl-9 pr-4 focus:ring-2 focus:ring-indigo-500"${_scopeId}><svg class="w-4 h-4 text-gray-400 absolute left-3 top-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"${_scopeId}></path></svg></div><div class="sm:col-span-3"${_scopeId}><select class="w-full rounded-2xl border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white text-xs py-2.5 px-3 focus:ring-2 focus:ring-indigo-500"${_scopeId}><option value=""${ssrIncludeBooleanAttr(Array.isArray(classroomId.value) ? ssrLooseContain(classroomId.value, "") : ssrLooseEqual(classroomId.value, "")) ? " selected" : ""}${_scopeId}>Semua Rombel Kelas</option><!--[-->`);
						ssrRenderList(__props.classrooms, (c) => {
							_push(`<option${ssrRenderAttr("value", c.id)}${ssrIncludeBooleanAttr(Array.isArray(classroomId.value) ? ssrLooseContain(classroomId.value, c.id) : ssrLooseEqual(classroomId.value, c.id)) ? " selected" : ""}${_scopeId}>${ssrInterpolate(c.name)}</option>`);
						});
						_push(`<!--]--></select></div><div class="sm:col-span-2"${_scopeId}><select class="w-full rounded-2xl border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white text-xs py-2.5 px-3 focus:ring-2 focus:ring-indigo-500"${_scopeId}><option value=""${ssrIncludeBooleanAttr(Array.isArray(gender.value) ? ssrLooseContain(gender.value, "") : ssrLooseEqual(gender.value, "")) ? " selected" : ""}${_scopeId}>Semua Gender</option><option value="L"${ssrIncludeBooleanAttr(Array.isArray(gender.value) ? ssrLooseContain(gender.value, "L") : ssrLooseEqual(gender.value, "L")) ? " selected" : ""}${_scopeId}>Laki-laki (L)</option><option value="P"${ssrIncludeBooleanAttr(Array.isArray(gender.value) ? ssrLooseContain(gender.value, "P") : ssrLooseEqual(gender.value, "P")) ? " selected" : ""}${_scopeId}>Perempuan (P)</option></select></div><div class="sm:col-span-2"${_scopeId}><select class="w-full rounded-2xl border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white text-xs py-2.5 px-3 focus:ring-2 focus:ring-indigo-500"${_scopeId}><option value=""${ssrIncludeBooleanAttr(Array.isArray(academicStatus.value) ? ssrLooseContain(academicStatus.value, "") : ssrLooseEqual(academicStatus.value, "")) ? " selected" : ""}${_scopeId}>Semua Status</option><option value="active"${ssrIncludeBooleanAttr(Array.isArray(academicStatus.value) ? ssrLooseContain(academicStatus.value, "active") : ssrLooseEqual(academicStatus.value, "active")) ? " selected" : ""}${_scopeId}>Aktif</option><option value="graduated"${ssrIncludeBooleanAttr(Array.isArray(academicStatus.value) ? ssrLooseContain(academicStatus.value, "graduated") : ssrLooseEqual(academicStatus.value, "graduated")) ? " selected" : ""}${_scopeId}>Lulus / Alumni</option></select></div><div class="sm:col-span-1"${_scopeId}><button class="w-full h-full py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-sm transition"${_scopeId}> Cari </button></div></div></div><div class="rounded-3xl bg-white dark:bg-slate-900 border border-gray-200/80 dark:border-slate-800 shadow-sm overflow-hidden"${_scopeId}><div class="overflow-x-auto"${_scopeId}><table class="w-full text-left text-sm"${_scopeId}><thead class="bg-gray-50/80 dark:bg-slate-800/80 border-b border-gray-200 dark:border-slate-800 text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400"${_scopeId}><tr${_scopeId}><th scope="col" class="py-3.5 px-4 w-12 text-center"${_scopeId}>No</th><th scope="col" class="py-3.5 px-4 min-w-[240px]"${_scopeId}>Siswa &amp; Akun</th><th scope="col" class="py-3.5 px-4 min-w-[140px]"${_scopeId}>NISN &amp; NIK</th><th scope="col" class="py-3.5 px-4 min-w-[140px]"${_scopeId}>Kelas &amp; Jurusan</th><th scope="col" class="py-3.5 px-4 min-w-[150px]"${_scopeId}>Kontak Orang Tua</th><th scope="col" class="py-3.5 px-4 min-w-[120px]"${_scopeId}>Dompet Digital</th><th scope="col" class="py-3.5 px-4 text-center min-w-[160px]"${_scopeId}>Aksi</th></tr></thead><tbody class="divide-y divide-gray-200/70 dark:divide-slate-800/70"${_scopeId}><!--[-->`);
						ssrRenderList(__props.students.data, (st, idx) => {
							_push(`<tr class="transition hover:bg-gray-50/60 dark:hover:bg-slate-800/50"${_scopeId}><td class="py-3.5 px-4 text-center font-mono text-xs text-gray-400 font-bold"${_scopeId}>${ssrInterpolate((__props.students.current_page - 1) * __props.students.per_page + idx + 1)}</td><td class="py-3.5 px-4"${_scopeId}><div class="flex items-center gap-3"${_scopeId}><div class="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 to-blue-600 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-sm"${_scopeId}>${ssrInterpolate(st.full_name.charAt(0))}</div><div${_scopeId}><div class="font-bold text-gray-900 dark:text-white leading-tight"${_scopeId}>${ssrInterpolate(st.full_name)}</div><div class="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5 flex items-center gap-1.5"${_scopeId}><span${_scopeId}>${ssrInterpolate(st.user?.email || "-")}</span><span class="${ssrRenderClass(st.gender === "L" ? "text-blue-500 font-bold" : "text-pink-500 font-bold")}"${_scopeId}> (${ssrInterpolate(st.gender)}) </span></div></div></div></td><td class="py-3.5 px-4 font-mono text-xs"${_scopeId}><span class="font-bold text-gray-900 dark:text-white block"${_scopeId}>${ssrInterpolate(st.nisn)}</span><span class="text-[11px] text-gray-400"${_scopeId}>${ssrInterpolate(st.nik || "NIK: -")}</span></td><td class="py-3.5 px-4"${_scopeId}>`);
							if (st.academic_status === "graduated") _push(`<span class="inline-flex px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200"${_scopeId}> Lulus / Alumni </span>`);
							else _push(`<span class="inline-flex px-2.5 py-1 rounded-lg text-xs font-bold bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800"${_scopeId}>${ssrInterpolate(st.classroom?.name || "Belum Masuk Kelas")}</span>`);
							_push(`</td><td class="py-3.5 px-4 text-xs"${_scopeId}><div class="font-semibold text-gray-800 dark:text-gray-200"${_scopeId}>${ssrInterpolate(st.parent_name || "Wali: -")}</div><div class="text-[11px] text-gray-400 font-mono mt-0.5"${_scopeId}>${ssrInterpolate(st.parent_phone_wa || "-")}</div></td><td class="py-3.5 px-4 text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400"${_scopeId}>${ssrInterpolate(formatRupiah(st.wallet?.balance))}</td><td class="py-3.5 px-4 text-center"${_scopeId}><div class="flex items-center justify-center gap-1"${_scopeId}><button class="p-1.5 rounded-lg text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-slate-800 transition" title="Edit Data Siswa"${_scopeId}><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"${_scopeId}></path></svg></button><button class="p-1.5 rounded-lg text-gray-500 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-slate-800 transition" title="Reset Password Akun"${_scopeId}><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"${_scopeId}></path></svg></button><button class="p-1.5 rounded-lg text-gray-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-slate-800 transition" title="Hapus Siswa"${_scopeId}><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"${_scopeId}></path></svg></button></div></td></tr>`);
						});
						_push(`<!--]-->`);
						if (__props.students.data.length === 0) _push(`<tr${_scopeId}><td colspan="7" class="py-12 text-center text-gray-500 dark:text-gray-400"${_scopeId}><p class="text-sm font-bold"${_scopeId}>Belum ada data siswa</p><p class="text-xs text-gray-400 mt-1"${_scopeId}>Klik tombol &quot;+ Tambah Siswa Baru&quot; untuk menambahkan siswa ke rombel.</p></td></tr>`);
						else _push(`<!---->`);
						_push(`</tbody></table></div>`);
						if (__props.students.links && __props.students.links.length > 3) {
							_push(`<div class="p-4 border-t border-gray-200 dark:border-slate-800 flex items-center justify-between text-xs"${_scopeId}><span class="text-gray-500 dark:text-gray-400"${_scopeId}> Menampilkan ${ssrInterpolate(__props.students.from || 0)} - ${ssrInterpolate(__props.students.to || 0)} dari ${ssrInterpolate(__props.students.total)} siswa </span><div class="flex gap-1"${_scopeId}><!--[-->`);
							ssrRenderList(__props.students.links, (link, i) => {
								_push(ssrRenderComponent(unref(Link), {
									key: i,
									href: link.url || "#",
									class: [
										"px-3 py-1 rounded-lg transition",
										link.active ? "bg-indigo-600 text-white font-bold" : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800",
										!link.url ? "opacity-40 pointer-events-none" : ""
									]
								}, null, _parent, _scopeId));
							});
							_push(`<!--]--></div></div>`);
						} else _push(`<!---->`);
						_push(`</div>`);
						if (isModalOpen.value) {
							_push(`<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm transition-opacity"${_scopeId}><div class="relative w-full max-w-2xl rounded-3xl bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 shadow-2xl overflow-hidden p-6 sm:p-8 max-h-[90vh] overflow-y-auto"${_scopeId}><div class="flex items-center justify-between mb-6 pb-4 border-b border-gray-200 dark:border-slate-800"${_scopeId}><div${_scopeId}><h3 class="text-lg font-black text-gray-900 dark:text-white"${_scopeId}>${ssrInterpolate(isEditing.value ? "Edit Data Siswa" : "Tambah Siswa Baru")}</h3><p class="text-xs text-gray-500 dark:text-gray-400 mt-0.5"${_scopeId}> Lengkapi biodata siswa, pemilihan rombel, dan informasi akun portal login. </p></div><button class="p-2 rounded-xl text-gray-400 hover:text-gray-600 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-800 transition"${_scopeId}><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"${_scopeId}></path></svg></button></div><form class="space-y-4"${_scopeId}><div class="grid grid-cols-1 sm:grid-cols-2 gap-4"${_scopeId}><div class="sm:col-span-2"${_scopeId}><label class="block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 mb-1"${_scopeId}> Nama Lengkap Siswa * </label><input type="text"${ssrRenderAttr("value", unref(form).full_name)} required placeholder="Contoh: Muhammad Rizky Pratama" class="w-full rounded-xl border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white text-xs py-2.5 px-3 focus:ring-2 focus:ring-indigo-500"${_scopeId}>`);
							if (unref(form).errors.full_name) _push(`<span class="text-[11px] text-rose-500 mt-1 block"${_scopeId}>${ssrInterpolate(unref(form).errors.full_name)}</span>`);
							else _push(`<!---->`);
							_push(`</div><div${_scopeId}><label class="block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 mb-1"${_scopeId}> Email Akun Login * </label><input type="email"${ssrRenderAttr("value", unref(form).email)} required placeholder="siswa@sekolah.sch.id" class="w-full rounded-xl border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white text-xs py-2.5 px-3 focus:ring-2 focus:ring-indigo-500"${_scopeId}>`);
							if (unref(form).errors.email) _push(`<span class="text-[11px] text-rose-500 mt-1 block"${_scopeId}>${ssrInterpolate(unref(form).errors.email)}</span>`);
							else _push(`<!---->`);
							_push(`</div><div${_scopeId}><label class="block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 mb-1"${_scopeId}> Kata Sandi ${ssrInterpolate(isEditing.value ? "(Kosongkan jika tidak diubah)" : "(Default: siswa123)")}</label><input type="text"${ssrRenderAttr("value", unref(form).password)}${ssrRenderAttr("placeholder", isEditing.value ? "Biarkan kosong jika tetap" : "siswa123")} class="w-full rounded-xl border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white text-xs py-2.5 px-3 focus:ring-2 focus:ring-indigo-500"${_scopeId}>`);
							if (unref(form).errors.password) _push(`<span class="text-[11px] text-rose-500 mt-1 block"${_scopeId}>${ssrInterpolate(unref(form).errors.password)}</span>`);
							else _push(`<!---->`);
							_push(`</div><div${_scopeId}><label class="block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 mb-1"${_scopeId}> NISN (10 Digit) * </label><input type="text"${ssrRenderAttr("value", unref(form).nisn)} required placeholder="Contoh: 0089123456" class="w-full rounded-xl border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white text-xs py-2.5 px-3 focus:ring-2 focus:ring-indigo-500"${_scopeId}>`);
							if (unref(form).errors.nisn) _push(`<span class="text-[11px] text-rose-500 mt-1 block"${_scopeId}>${ssrInterpolate(unref(form).errors.nisn)}</span>`);
							else _push(`<!---->`);
							_push(`</div><div${_scopeId}><label class="block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 mb-1"${_scopeId}> NIK (Nomor Induk Kependudukan) </label><input type="text"${ssrRenderAttr("value", unref(form).nik)} placeholder="Contoh: 3513012345670001" class="w-full rounded-xl border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white text-xs py-2.5 px-3 focus:ring-2 focus:ring-indigo-500"${_scopeId}></div><div${_scopeId}><label class="block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 mb-1"${_scopeId}> Rombongan Belajar (Kelas) * </label><select required class="w-full rounded-xl border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white text-xs py-2.5 px-3 focus:ring-2 focus:ring-indigo-500"${_scopeId}><!--[-->`);
							ssrRenderList(__props.classrooms, (c) => {
								_push(`<option${ssrRenderAttr("value", c.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(form).classroom_id) ? ssrLooseContain(unref(form).classroom_id, c.id) : ssrLooseEqual(unref(form).classroom_id, c.id)) ? " selected" : ""}${_scopeId}>${ssrInterpolate(c.name)} (${ssrInterpolate(c.department)}) </option>`);
							});
							_push(`<!--]--></select></div><div${_scopeId}><label class="block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 mb-1"${_scopeId}> Jenis Kelamin * </label><div class="flex gap-4 pt-1"${_scopeId}><label class="inline-flex items-center gap-2 text-xs font-semibold text-gray-700 dark:text-gray-300"${_scopeId}><input type="radio"${ssrIncludeBooleanAttr(ssrLooseEqual(unref(form).gender, "L")) ? " checked" : ""} value="L" class="text-indigo-600 focus:ring-indigo-500"${_scopeId}> Laki-laki </label><label class="inline-flex items-center gap-2 text-xs font-semibold text-gray-700 dark:text-gray-300"${_scopeId}><input type="radio"${ssrIncludeBooleanAttr(ssrLooseEqual(unref(form).gender, "P")) ? " checked" : ""} value="P" class="text-indigo-600 focus:ring-indigo-500"${_scopeId}> Perempuan </label></div></div><div${_scopeId}><label class="block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 mb-1"${_scopeId}> Nama Orang Tua / Wali </label><input type="text"${ssrRenderAttr("value", unref(form).parent_name)} placeholder="Nama Ayah/Ibu/Wali" class="w-full rounded-xl border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white text-xs py-2.5 px-3 focus:ring-2 focus:ring-indigo-500"${_scopeId}></div><div${_scopeId}><label class="block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 mb-1"${_scopeId}> No WhatsApp Orang Tua </label><input type="text"${ssrRenderAttr("value", unref(form).parent_phone_wa)} placeholder="Contoh: 081234567890" class="w-full rounded-xl border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white text-xs py-2.5 px-3 focus:ring-2 focus:ring-indigo-500"${_scopeId}></div><div class="sm:col-span-2"${_scopeId}><label class="block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 mb-1"${_scopeId}> Alamat Domisili </label><input type="text"${ssrRenderAttr("value", unref(form).address)} placeholder="Jl. Mawar No. 12, Kelurahan..." class="w-full rounded-xl border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white text-xs py-2.5 px-3 focus:ring-2 focus:ring-indigo-500"${_scopeId}></div></div><div class="pt-4 mt-6 border-t border-gray-200 dark:border-slate-800 flex justify-end gap-3"${_scopeId}><button type="button" class="px-4 py-2.5 rounded-xl text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-800 font-semibold text-xs transition"${_scopeId}> Batal </button><button type="submit"${ssrIncludeBooleanAttr(unref(form).processing) ? " disabled" : ""} class="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md shadow-indigo-600/30 transition disabled:opacity-50"${_scopeId}>${ssrInterpolate(unref(form).processing ? "Menyimpan..." : isEditing.value ? "Simpan Perubahan" : "Tambah Siswa")}</button></div></form></div></div>`);
						} else _push(`<!---->`);
						if (isCredentialModalOpen.value && activeCredential.value) _push(`<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm transition-opacity"${_scopeId}><div class="relative w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 shadow-2xl overflow-hidden p-6 sm:p-8 text-center"${_scopeId}><div class="w-16 h-16 rounded-3xl bg-emerald-500/10 text-emerald-500 mx-auto flex items-center justify-center mb-4 border border-emerald-500/20"${_scopeId}><svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"${_scopeId}></path></svg></div><h3 class="text-lg font-black text-gray-900 dark:text-white"${_scopeId}> Akun Login Siswa Siap! </h3><p class="text-xs text-gray-500 dark:text-gray-400 mt-1"${_scopeId}> Kredensial login untuk siswa <strong${_scopeId}>${ssrInterpolate(activeCredential.value.name)}</strong> telah berhasil digenerate. </p><div class="mt-5 p-4 rounded-2xl bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-left space-y-2 font-mono text-xs"${_scopeId}><div class="flex justify-between"${_scopeId}><span class="text-gray-400"${_scopeId}>Email:</span><span class="font-bold text-indigo-600 dark:text-indigo-400"${_scopeId}>${ssrInterpolate(activeCredential.value.email)}</span></div><div class="flex justify-between"${_scopeId}><span class="text-gray-400"${_scopeId}>Password:</span><span class="font-bold text-emerald-600 dark:text-emerald-400"${_scopeId}>${ssrInterpolate(activeCredential.value.password)}</span></div></div><div class="mt-6 flex flex-col gap-2"${_scopeId}><button class="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md shadow-indigo-600/30 transition flex items-center justify-center gap-2"${_scopeId}><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"${_scopeId}></path></svg> ${ssrInterpolate(copySuccess.value ? "✓ Kredensial Disalin!" : "Salin Kredensial Login")}</button><button class="w-full py-2.5 rounded-xl bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-gray-300 font-semibold text-xs hover:bg-gray-200 dark:hover:bg-slate-700 transition"${_scopeId}> Tutup </button></div></div></div>`);
						else _push(`<!---->`);
						_push(`</div>`);
						_push(ssrRenderComponent(_sfc_main$2, {
							show: isImportModalOpen.value,
							title: "Import Massal Data Siswa",
							description: "Unggah Excel (.xlsx) atau CSV hingga 3.000 baris (5 MB). Impor berjalan di latar belakang.",
							"template-url": _ctx.route("academic.students.template"),
							"import-url": _ctx.route("academic.students.import"),
							"sample-columns": [
								"full_name",
								"email",
								"nisn",
								"classroom_name",
								"gender",
								"nik",
								"parent_name",
								"parent_phone_wa",
								"address",
								"password"
							],
							onClose: ($event) => isImportModalOpen.value = false,
							onSubmitted: ($event) => isImportModalOpen.value = false
						}, null, _parent, _scopeId));
						if (isPromoteModalOpen.value) {
							_push(`<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"${_scopeId}><div class="w-full max-w-lg rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden text-slate-800"${_scopeId}><div class="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50"${_scopeId}><div${_scopeId}><h3 class="text-base font-bold text-slate-900"${_scopeId}>Kenaikan Kelas &amp; Kelulusan Massal</h3><p class="text-xs text-slate-500 mt-0.5"${_scopeId}>Pindahkan seluruh siswa satu rombel ke tingkat berikutnya atau tandai lulus.</p></div><button type="button" class="p-1.5 rounded-lg text-slate-400 hover:text-slate-600"${_scopeId}>✕</button></div><form class="p-6 space-y-4"${_scopeId}><div${_scopeId}><label class="block text-xs font-bold text-slate-700 mb-1.5"${_scopeId}>Jenis Aksi Massal</label><div class="grid grid-cols-2 gap-2"${_scopeId}><button type="button" class="${ssrRenderClass([unref(promoteForm).action === "promote" ? "bg-indigo-600 text-white border-indigo-600" : "bg-white text-slate-700 border-slate-300", "py-2.5 px-3 rounded-xl border text-xs font-bold transition"])}"${_scopeId}> Naik Kelas / Pindah Rombel </button><button type="button" class="${ssrRenderClass([unref(promoteForm).action === "graduate" ? "bg-emerald-600 text-white border-emerald-600" : "bg-white text-slate-700 border-slate-300", "py-2.5 px-3 rounded-xl border text-xs font-bold transition"])}"${_scopeId}> Luluskan Siswa (Alumni) </button></div></div><div${_scopeId}><label class="block text-xs font-bold text-slate-700 mb-1"${_scopeId}>Rombel Kelas Asal</label><select required class="w-full rounded-xl border-slate-300 text-xs"${_scopeId}><option value=""${ssrIncludeBooleanAttr(Array.isArray(unref(promoteForm).source_classroom_id) ? ssrLooseContain(unref(promoteForm).source_classroom_id, "") : ssrLooseEqual(unref(promoteForm).source_classroom_id, "")) ? " selected" : ""}${_scopeId}>-- Pilih Kelas Asal --</option><!--[-->`);
							ssrRenderList(__props.classrooms, (c) => {
								_push(`<option${ssrRenderAttr("value", c.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(promoteForm).source_classroom_id) ? ssrLooseContain(unref(promoteForm).source_classroom_id, c.id) : ssrLooseEqual(unref(promoteForm).source_classroom_id, c.id)) ? " selected" : ""}${_scopeId}>${ssrInterpolate(c.name)}</option>`);
							});
							_push(`<!--]--></select>`);
							if (unref(promoteForm).errors.source_classroom_id) _push(`<p class="text-xs text-rose-600 mt-1"${_scopeId}>${ssrInterpolate(unref(promoteForm).errors.source_classroom_id)}</p>`);
							else _push(`<!---->`);
							_push(`</div>`);
							if (unref(promoteForm).action === "promote") {
								_push(`<div${_scopeId}><label class="block text-xs font-bold text-slate-700 mb-1"${_scopeId}>Rombel Kelas Tujuan</label><select required class="w-full rounded-xl border-slate-300 text-xs"${_scopeId}><option value=""${ssrIncludeBooleanAttr(Array.isArray(unref(promoteForm).target_classroom_id) ? ssrLooseContain(unref(promoteForm).target_classroom_id, "") : ssrLooseEqual(unref(promoteForm).target_classroom_id, "")) ? " selected" : ""}${_scopeId}>-- Pilih Kelas Tujuan --</option><!--[-->`);
								ssrRenderList(__props.classrooms, (c) => {
									_push(`<option${ssrRenderAttr("value", c.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(promoteForm).target_classroom_id) ? ssrLooseContain(unref(promoteForm).target_classroom_id, c.id) : ssrLooseEqual(unref(promoteForm).target_classroom_id, c.id)) ? " selected" : ""}${_scopeId}>${ssrInterpolate(c.name)}</option>`);
								});
								_push(`<!--]--></select>`);
								if (unref(promoteForm).errors.target_classroom_id) _push(`<p class="text-xs text-rose-600 mt-1"${_scopeId}>${ssrInterpolate(unref(promoteForm).errors.target_classroom_id)}</p>`);
								else _push(`<!---->`);
								_push(`</div>`);
							} else _push(`<label class="flex items-center gap-2 text-xs text-slate-700"${_scopeId}><input${ssrIncludeBooleanAttr(Array.isArray(unref(promoteForm).clear_classroom_on_graduate) ? ssrLooseContain(unref(promoteForm).clear_classroom_on_graduate, null) : unref(promoteForm).clear_classroom_on_graduate) ? " checked" : ""} type="checkbox" class="rounded border-slate-300 text-emerald-600"${_scopeId}> Keluarkan siswa lulus dari daftar rombel kelas aktif </label>`);
							_push(`<div class="pt-3 border-t border-slate-200 flex items-center justify-end gap-2"${_scopeId}><button type="button" class="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold"${_scopeId}> Batal </button><button type="submit"${ssrIncludeBooleanAttr(unref(promoteForm).processing) ? " disabled" : ""} class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold"${_scopeId}>${ssrInterpolate(unref(promoteForm).processing ? "Memproses..." : "Jalankan Proses Massal")}</button></div></form></div></div>`);
						} else _push(`<!---->`);
					} else return [
						createVNode("div", { class: "p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto" }, [
							createVNode("div", { class: "relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 shadow-2xl p-6 sm:p-8 text-white" }, [
								createVNode("div", { class: "absolute -top-24 -right-24 w-80 h-80 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" }),
								createVNode("div", { class: "absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-blue-500/10 blur-3xl pointer-events-none" }),
								createVNode("div", { class: "relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6" }, [createVNode("div", null, [
									createVNode("div", { class: "flex flex-wrap items-center gap-2 mb-3" }, [createVNode("span", { class: "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-400/30" }, [createVNode("span", { class: "w-2 h-2 rounded-full bg-indigo-400" }), createTextVNode(" Master Data Akademik ")]), createVNode("span", { class: "inline-flex items-center px-3 py-1 rounded-full text-xs font-mono font-medium bg-slate-800/80 text-slate-300 border border-slate-700/60" }, toDisplayString(__props.stats.classrooms_count) + " Rombongan Belajar ", 1)]),
									createVNode("h1", { class: "text-2xl sm:text-3xl font-black tracking-tight text-white flex items-center gap-3" }, " Data Siswa & Rombongan Belajar "),
									createVNode("p", { class: "text-sm text-slate-300 mt-2 max-w-3xl leading-relaxed" }, " Pusat manajemen biodata siswa, pembagian rombel kelas, akun portal login siswa, dompet digital, serta nomor identitas (NISN / NIK) dalam satu antarmuka terpadu. ")
								]), createVNode("div", { class: "flex flex-wrap items-center gap-3 shrink-0" }, [
									createVNode("button", {
										type: "button",
										onClick: ($event) => isImportModalOpen.value = true,
										class: "inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-slate-800/90 hover:bg-slate-700 text-slate-200 hover:text-white font-semibold text-xs border border-slate-700 transition"
									}, " Import CSV/Excel ", 8, ["onClick"]),
									createVNode("button", {
										type: "button",
										onClick: openPromoteModal,
										class: "inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs border border-emerald-500/40 transition"
									}, " Naik Kelas / Lulus "),
									createVNode(unref(Link), {
										href: _ctx.route("kts.batch"),
										class: "inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-slate-800/90 hover:bg-slate-700 text-slate-200 hover:text-white font-semibold text-xs border border-slate-700 transition"
									}, {
										default: withCtx(() => [(openBlock(), createBlock("svg", {
											class: "w-4 h-4 text-slate-400",
											fill: "none",
											stroke: "currentColor",
											viewBox: "0 0 24 24"
										}, [createVNode("path", {
											"stroke-linecap": "round",
											"stroke-linejoin": "round",
											"stroke-width": "2",
											d: "M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2"
										})])), createTextVNode(" Cetak Kartu KTS ")]),
										_: 1
									}, 8, ["href"]),
									createVNode("button", {
										onClick: openCreateModal,
										class: "inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-indigo-500 to-blue-600 hover:from-indigo-400 hover:to-blue-500 text-white font-black text-xs shadow-lg shadow-indigo-500/25 transition transform active:scale-95"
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
									})])), createTextVNode(" + Tambah Siswa Baru ")])
								])])
							]),
							unref(page).props.errors?.quota || unref(form).errors?.quota ? (openBlock(), createBlock("div", {
								key: 0,
								class: "rounded-2xl bg-rose-500/10 border border-rose-500/30 p-4 text-rose-700 dark:text-rose-300 flex items-center justify-between shadow-sm"
							}, [createVNode("p", { class: "text-sm font-bold" }, toDisplayString(unref(page).props.errors?.quota || unref(form).errors?.quota), 1)])) : createCommentVNode("", true),
							unref(page).props.tenantSubscription?.max_students ? (openBlock(), createBlock("div", {
								key: 1,
								class: ["rounded-2xl border px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs", unref(page).props.tenantSubscription.active_students >= unref(page).props.tenantSubscription.max_students ? "bg-rose-50 border-rose-200 text-rose-800" : "bg-indigo-50/70 border-indigo-200 text-indigo-800"]
							}, [createVNode("div", { class: "font-semibold" }, [
								createTextVNode(" Kuota Siswa Aktif (" + toDisplayString(unref(page).props.tenantSubscription.plan_name || "Paket Aktif") + "): ", 1),
								createVNode("span", { class: "font-black" }, toDisplayString(unref(page).props.tenantSubscription.active_students) + " / " + toDisplayString(unref(page).props.tenantSubscription.max_students), 1),
								unref(page).props.tenantSubscription.active_students >= unref(page).props.tenantSubscription.max_students ? (openBlock(), createBlock("span", {
									key: 0,
									class: "ml-1.5 font-bold text-rose-700"
								}, " (Kuota penuh — luluskan alumni atau upgrade paket) ")) : createCommentVNode("", true)
							]), createVNode("span", { class: "text-[11px] opacity-80" }, "Alumni / lulus otomatis tidak mengurangi kuota aktif")], 2)) : createCommentVNode("", true),
							unref(page).props.flash?.status ? (openBlock(), createBlock("div", {
								key: 2,
								class: "rounded-2xl bg-emerald-500/10 border border-emerald-500/30 p-4 text-emerald-400 flex items-center justify-between shadow-lg"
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
							})]))]), createVNode("p", { class: "text-sm font-bold text-emerald-300" }, toDisplayString(unref(page).props.flash.status), 1)])])) : createCommentVNode("", true),
							__props.studentImports.length ? (openBlock(), createBlock("section", {
								key: 3,
								class: "overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
							}, [createVNode("h2", { class: "border-b border-slate-200 px-4 py-3 text-sm font-bold text-slate-900" }, "Impor siswa terakhir"), createVNode("ul", { class: "divide-y divide-slate-100" }, [(openBlock(true), createBlock(Fragment, null, renderList(__props.studentImports, (item) => {
								return openBlock(), createBlock("li", {
									key: item.id,
									class: "space-y-2 px-4 py-3 text-sm text-slate-700"
								}, [
									createVNode("div", { class: "flex flex-wrap items-center justify-between gap-x-4 gap-y-1" }, [createVNode("p", { class: "font-semibold" }, "Impor #" + toDisplayString(item.id) + " · " + toDisplayString(importStatuses[item.status]), 1), createVNode("span", null, [createTextVNode(toDisplayString(item.imported) + " berhasil, " + toDisplayString(item.skipped) + " dilewati", 1), item.total ? (openBlock(), createBlock("span", { key: 0 }, " dari " + toDisplayString(item.total) + " baris", 1)) : createCommentVNode("", true)])]),
									item.status === "running" ? (openBlock(), createBlock("progress", {
										key: 0,
										"aria-label": "Progres impor siswa",
										class: "h-2 w-full accent-indigo-600",
										value: item.imported + item.skipped,
										max: item.total
									}, null, 8, ["value", "max"])) : createCommentVNode("", true),
									item.failure ? (openBlock(), createBlock("p", {
										key: 1,
										class: "text-rose-700"
									}, toDisplayString(item.failure), 1)) : createCommentVNode("", true),
									item.errors?.length ? (openBlock(), createBlock("ul", {
										key: 2,
										class: "list-disc space-y-1 pl-5 text-xs text-slate-600"
									}, [(openBlock(true), createBlock(Fragment, null, renderList(item.errors, (error) => {
										return openBlock(), createBlock("li", { key: error }, toDisplayString(error), 1);
									}), 128))])) : createCommentVNode("", true),
									item.skipped > item.errors?.length ? (openBlock(), createBlock("p", {
										key: 3,
										class: "text-xs text-slate-500"
									}, "Menampilkan 15 catatan pertama.")) : createCommentVNode("", true)
								]);
							}), 128))])])) : createCommentVNode("", true),
							createVNode("div", { class: "grid grid-cols-2 sm:grid-cols-4 gap-4" }, [
								createVNode("div", { class: "rounded-2xl bg-white dark:bg-slate-800 p-5 border border-gray-200/80 dark:border-slate-700/80 shadow-sm" }, [
									createVNode("span", { class: "text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 block" }, "Total Siswa"),
									createVNode("div", { class: "text-2xl font-black text-gray-900 dark:text-white mt-1" }, toDisplayString(__props.stats.total), 1),
									createVNode("span", { class: "text-xs text-indigo-600 dark:text-indigo-400 mt-0.5 block font-medium" }, "Terdaftar di Database")
								]),
								createVNode("div", { class: "rounded-2xl bg-white dark:bg-slate-800 p-5 border border-blue-200 dark:border-blue-900/60 shadow-sm" }, [
									createVNode("span", { class: "text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 block" }, "Siswa Laki-laki"),
									createVNode("div", { class: "text-2xl font-black text-blue-600 dark:text-blue-400 mt-1" }, toDisplayString(__props.stats.male), 1),
									createVNode("span", { class: "text-xs text-gray-500 mt-0.5 block" }, "Kode Gender (L)")
								]),
								createVNode("div", { class: "rounded-2xl bg-white dark:bg-slate-800 p-5 border border-pink-200 dark:border-pink-900/60 shadow-sm" }, [
									createVNode("span", { class: "text-xs font-bold uppercase tracking-wider text-pink-600 dark:text-pink-400 block" }, "Siswa Perempuan"),
									createVNode("div", { class: "text-2xl font-black text-pink-600 dark:text-pink-400 mt-1" }, toDisplayString(__props.stats.female), 1),
									createVNode("span", { class: "text-xs text-gray-500 mt-0.5 block" }, "Kode Gender (P)")
								]),
								createVNode("div", { class: "rounded-2xl bg-white dark:bg-slate-800 p-5 border border-emerald-200 dark:border-emerald-900/60 shadow-sm" }, [
									createVNode("span", { class: "text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 block" }, "Rombel Kelas"),
									createVNode("div", { class: "text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1" }, toDisplayString(__props.stats.classrooms_count), 1),
									createVNode("span", { class: "text-xs text-emerald-700 dark:text-emerald-500 mt-0.5 block font-medium" }, "Kelas Aktif")
								])
							]),
							createVNode("div", { class: "bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-3xl border border-gray-200/80 dark:border-slate-800 shadow-sm" }, [createVNode("div", { class: "grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-4" }, [
								createVNode("div", { class: "sm:col-span-4 relative" }, [withDirectives(createVNode("input", {
									type: "text",
									"onUpdate:modelValue": ($event) => search.value = $event,
									onKeyup: withKeys(applyFilter, ["enter"]),
									placeholder: "Cari nama, NISN, NIK, atau email...",
									class: "w-full rounded-2xl border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white text-xs py-2.5 pl-9 pr-4 focus:ring-2 focus:ring-indigo-500"
								}, null, 40, ["onUpdate:modelValue"]), [[vModelText, search.value]]), (openBlock(), createBlock("svg", {
									class: "w-4 h-4 text-gray-400 absolute left-3 top-3",
									fill: "none",
									stroke: "currentColor",
									viewBox: "0 0 24 24"
								}, [createVNode("path", {
									"stroke-linecap": "round",
									"stroke-linejoin": "round",
									"stroke-width": "2",
									d: "M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
								})]))]),
								createVNode("div", { class: "sm:col-span-3" }, [withDirectives(createVNode("select", {
									"onUpdate:modelValue": ($event) => classroomId.value = $event,
									onChange: applyFilter,
									class: "w-full rounded-2xl border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white text-xs py-2.5 px-3 focus:ring-2 focus:ring-indigo-500"
								}, [createVNode("option", { value: "" }, "Semua Rombel Kelas"), (openBlock(true), createBlock(Fragment, null, renderList(__props.classrooms, (c) => {
									return openBlock(), createBlock("option", {
										key: c.id,
										value: c.id
									}, toDisplayString(c.name), 9, ["value"]);
								}), 128))], 40, ["onUpdate:modelValue"]), [[vModelSelect, classroomId.value]])]),
								createVNode("div", { class: "sm:col-span-2" }, [withDirectives(createVNode("select", {
									"onUpdate:modelValue": ($event) => gender.value = $event,
									onChange: applyFilter,
									class: "w-full rounded-2xl border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white text-xs py-2.5 px-3 focus:ring-2 focus:ring-indigo-500"
								}, [
									createVNode("option", { value: "" }, "Semua Gender"),
									createVNode("option", { value: "L" }, "Laki-laki (L)"),
									createVNode("option", { value: "P" }, "Perempuan (P)")
								], 40, ["onUpdate:modelValue"]), [[vModelSelect, gender.value]])]),
								createVNode("div", { class: "sm:col-span-2" }, [withDirectives(createVNode("select", {
									"onUpdate:modelValue": ($event) => academicStatus.value = $event,
									onChange: applyFilter,
									class: "w-full rounded-2xl border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white text-xs py-2.5 px-3 focus:ring-2 focus:ring-indigo-500"
								}, [
									createVNode("option", { value: "" }, "Semua Status"),
									createVNode("option", { value: "active" }, "Aktif"),
									createVNode("option", { value: "graduated" }, "Lulus / Alumni")
								], 40, ["onUpdate:modelValue"]), [[vModelSelect, academicStatus.value]])]),
								createVNode("div", { class: "sm:col-span-1" }, [createVNode("button", {
									onClick: applyFilter,
									class: "w-full h-full py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-sm transition"
								}, " Cari ")])
							])]),
							createVNode("div", { class: "rounded-3xl bg-white dark:bg-slate-900 border border-gray-200/80 dark:border-slate-800 shadow-sm overflow-hidden" }, [createVNode("div", { class: "overflow-x-auto" }, [createVNode("table", { class: "w-full text-left text-sm" }, [createVNode("thead", { class: "bg-gray-50/80 dark:bg-slate-800/80 border-b border-gray-200 dark:border-slate-800 text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400" }, [createVNode("tr", null, [
								createVNode("th", {
									scope: "col",
									class: "py-3.5 px-4 w-12 text-center"
								}, "No"),
								createVNode("th", {
									scope: "col",
									class: "py-3.5 px-4 min-w-[240px]"
								}, "Siswa & Akun"),
								createVNode("th", {
									scope: "col",
									class: "py-3.5 px-4 min-w-[140px]"
								}, "NISN & NIK"),
								createVNode("th", {
									scope: "col",
									class: "py-3.5 px-4 min-w-[140px]"
								}, "Kelas & Jurusan"),
								createVNode("th", {
									scope: "col",
									class: "py-3.5 px-4 min-w-[150px]"
								}, "Kontak Orang Tua"),
								createVNode("th", {
									scope: "col",
									class: "py-3.5 px-4 min-w-[120px]"
								}, "Dompet Digital"),
								createVNode("th", {
									scope: "col",
									class: "py-3.5 px-4 text-center min-w-[160px]"
								}, "Aksi")
							])]), createVNode("tbody", { class: "divide-y divide-gray-200/70 dark:divide-slate-800/70" }, [(openBlock(true), createBlock(Fragment, null, renderList(__props.students.data, (st, idx) => {
								return openBlock(), createBlock("tr", {
									key: st.id,
									class: "transition hover:bg-gray-50/60 dark:hover:bg-slate-800/50"
								}, [
									createVNode("td", { class: "py-3.5 px-4 text-center font-mono text-xs text-gray-400 font-bold" }, toDisplayString((__props.students.current_page - 1) * __props.students.per_page + idx + 1), 1),
									createVNode("td", { class: "py-3.5 px-4" }, [createVNode("div", { class: "flex items-center gap-3" }, [createVNode("div", { class: "w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 to-blue-600 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-sm" }, toDisplayString(st.full_name.charAt(0)), 1), createVNode("div", null, [createVNode("div", { class: "font-bold text-gray-900 dark:text-white leading-tight" }, toDisplayString(st.full_name), 1), createVNode("div", { class: "text-[11px] text-gray-500 dark:text-gray-400 mt-0.5 flex items-center gap-1.5" }, [createVNode("span", null, toDisplayString(st.user?.email || "-"), 1), createVNode("span", { class: st.gender === "L" ? "text-blue-500 font-bold" : "text-pink-500 font-bold" }, " (" + toDisplayString(st.gender) + ") ", 3)])])])]),
									createVNode("td", { class: "py-3.5 px-4 font-mono text-xs" }, [createVNode("span", { class: "font-bold text-gray-900 dark:text-white block" }, toDisplayString(st.nisn), 1), createVNode("span", { class: "text-[11px] text-gray-400" }, toDisplayString(st.nik || "NIK: -"), 1)]),
									createVNode("td", { class: "py-3.5 px-4" }, [st.academic_status === "graduated" ? (openBlock(), createBlock("span", {
										key: 0,
										class: "inline-flex px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200"
									}, " Lulus / Alumni ")) : (openBlock(), createBlock("span", {
										key: 1,
										class: "inline-flex px-2.5 py-1 rounded-lg text-xs font-bold bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800"
									}, toDisplayString(st.classroom?.name || "Belum Masuk Kelas"), 1))]),
									createVNode("td", { class: "py-3.5 px-4 text-xs" }, [createVNode("div", { class: "font-semibold text-gray-800 dark:text-gray-200" }, toDisplayString(st.parent_name || "Wali: -"), 1), createVNode("div", { class: "text-[11px] text-gray-400 font-mono mt-0.5" }, toDisplayString(st.parent_phone_wa || "-"), 1)]),
									createVNode("td", { class: "py-3.5 px-4 text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400" }, toDisplayString(formatRupiah(st.wallet?.balance)), 1),
									createVNode("td", { class: "py-3.5 px-4 text-center" }, [createVNode("div", { class: "flex items-center justify-center gap-1" }, [
										createVNode("button", {
											onClick: ($event) => openEditModal(st),
											class: "p-1.5 rounded-lg text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-slate-800 transition",
											title: "Edit Data Siswa"
										}, [(openBlock(), createBlock("svg", {
											class: "w-4 h-4",
											fill: "none",
											stroke: "currentColor",
											viewBox: "0 0 24 24"
										}, [createVNode("path", {
											"stroke-linecap": "round",
											"stroke-linejoin": "round",
											"stroke-width": "2",
											d: "M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
										})]))], 8, ["onClick"]),
										createVNode("button", {
											onClick: ($event) => resetPassword(st),
											class: "p-1.5 rounded-lg text-gray-500 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-slate-800 transition",
											title: "Reset Password Akun"
										}, [(openBlock(), createBlock("svg", {
											class: "w-4 h-4",
											fill: "none",
											stroke: "currentColor",
											viewBox: "0 0 24 24"
										}, [createVNode("path", {
											"stroke-linecap": "round",
											"stroke-linejoin": "round",
											"stroke-width": "2",
											d: "M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"
										})]))], 8, ["onClick"]),
										createVNode("button", {
											onClick: ($event) => deleteStudent(st),
											class: "p-1.5 rounded-lg text-gray-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-slate-800 transition",
											title: "Hapus Siswa"
										}, [(openBlock(), createBlock("svg", {
											class: "w-4 h-4",
											fill: "none",
											stroke: "currentColor",
											viewBox: "0 0 24 24"
										}, [createVNode("path", {
											"stroke-linecap": "round",
											"stroke-linejoin": "round",
											"stroke-width": "2",
											d: "M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
										})]))], 8, ["onClick"])
									])])
								]);
							}), 128)), __props.students.data.length === 0 ? (openBlock(), createBlock("tr", { key: 0 }, [createVNode("td", {
								colspan: "7",
								class: "py-12 text-center text-gray-500 dark:text-gray-400"
							}, [createVNode("p", { class: "text-sm font-bold" }, "Belum ada data siswa"), createVNode("p", { class: "text-xs text-gray-400 mt-1" }, "Klik tombol \"+ Tambah Siswa Baru\" untuk menambahkan siswa ke rombel.")])])) : createCommentVNode("", true)])])]), __props.students.links && __props.students.links.length > 3 ? (openBlock(), createBlock("div", {
								key: 0,
								class: "p-4 border-t border-gray-200 dark:border-slate-800 flex items-center justify-between text-xs"
							}, [createVNode("span", { class: "text-gray-500 dark:text-gray-400" }, " Menampilkan " + toDisplayString(__props.students.from || 0) + " - " + toDisplayString(__props.students.to || 0) + " dari " + toDisplayString(__props.students.total) + " siswa ", 1), createVNode("div", { class: "flex gap-1" }, [(openBlock(true), createBlock(Fragment, null, renderList(__props.students.links, (link, i) => {
								return openBlock(), createBlock(unref(Link), {
									key: i,
									href: link.url || "#",
									innerHTML: link.label,
									class: [
										"px-3 py-1 rounded-lg transition",
										link.active ? "bg-indigo-600 text-white font-bold" : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800",
										!link.url ? "opacity-40 pointer-events-none" : ""
									]
								}, null, 8, [
									"href",
									"innerHTML",
									"class"
								]);
							}), 128))])])) : createCommentVNode("", true)]),
							isModalOpen.value ? (openBlock(), createBlock("div", {
								key: 4,
								class: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm transition-opacity"
							}, [createVNode("div", { class: "relative w-full max-w-2xl rounded-3xl bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 shadow-2xl overflow-hidden p-6 sm:p-8 max-h-[90vh] overflow-y-auto" }, [createVNode("div", { class: "flex items-center justify-between mb-6 pb-4 border-b border-gray-200 dark:border-slate-800" }, [createVNode("div", null, [createVNode("h3", { class: "text-lg font-black text-gray-900 dark:text-white" }, toDisplayString(isEditing.value ? "Edit Data Siswa" : "Tambah Siswa Baru"), 1), createVNode("p", { class: "text-xs text-gray-500 dark:text-gray-400 mt-0.5" }, " Lengkapi biodata siswa, pemilihan rombel, dan informasi akun portal login. ")]), createVNode("button", {
								onClick: ($event) => isModalOpen.value = false,
								class: "p-2 rounded-xl text-gray-400 hover:text-gray-600 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-800 transition"
							}, [(openBlock(), createBlock("svg", {
								class: "w-5 h-5",
								fill: "none",
								stroke: "currentColor",
								viewBox: "0 0 24 24"
							}, [createVNode("path", {
								"stroke-linecap": "round",
								"stroke-linejoin": "round",
								"stroke-width": "2",
								d: "M6 18L18 6M6 6l12 12"
							})]))], 8, ["onClick"])]), createVNode("form", {
								onSubmit: withModifiers(submitForm, ["prevent"]),
								class: "space-y-4"
							}, [createVNode("div", { class: "grid grid-cols-1 sm:grid-cols-2 gap-4" }, [
								createVNode("div", { class: "sm:col-span-2" }, [
									createVNode("label", { class: "block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 mb-1" }, " Nama Lengkap Siswa * "),
									withDirectives(createVNode("input", {
										type: "text",
										"onUpdate:modelValue": ($event) => unref(form).full_name = $event,
										required: "",
										placeholder: "Contoh: Muhammad Rizky Pratama",
										class: "w-full rounded-xl border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white text-xs py-2.5 px-3 focus:ring-2 focus:ring-indigo-500"
									}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(form).full_name]]),
									unref(form).errors.full_name ? (openBlock(), createBlock("span", {
										key: 0,
										class: "text-[11px] text-rose-500 mt-1 block"
									}, toDisplayString(unref(form).errors.full_name), 1)) : createCommentVNode("", true)
								]),
								createVNode("div", null, [
									createVNode("label", { class: "block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 mb-1" }, " Email Akun Login * "),
									withDirectives(createVNode("input", {
										type: "email",
										"onUpdate:modelValue": ($event) => unref(form).email = $event,
										required: "",
										placeholder: "siswa@sekolah.sch.id",
										class: "w-full rounded-xl border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white text-xs py-2.5 px-3 focus:ring-2 focus:ring-indigo-500"
									}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(form).email]]),
									unref(form).errors.email ? (openBlock(), createBlock("span", {
										key: 0,
										class: "text-[11px] text-rose-500 mt-1 block"
									}, toDisplayString(unref(form).errors.email), 1)) : createCommentVNode("", true)
								]),
								createVNode("div", null, [
									createVNode("label", { class: "block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 mb-1" }, " Kata Sandi " + toDisplayString(isEditing.value ? "(Kosongkan jika tidak diubah)" : "(Default: siswa123)"), 1),
									withDirectives(createVNode("input", {
										type: "text",
										"onUpdate:modelValue": ($event) => unref(form).password = $event,
										placeholder: isEditing.value ? "Biarkan kosong jika tetap" : "siswa123",
										class: "w-full rounded-xl border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white text-xs py-2.5 px-3 focus:ring-2 focus:ring-indigo-500"
									}, null, 8, ["onUpdate:modelValue", "placeholder"]), [[vModelText, unref(form).password]]),
									unref(form).errors.password ? (openBlock(), createBlock("span", {
										key: 0,
										class: "text-[11px] text-rose-500 mt-1 block"
									}, toDisplayString(unref(form).errors.password), 1)) : createCommentVNode("", true)
								]),
								createVNode("div", null, [
									createVNode("label", { class: "block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 mb-1" }, " NISN (10 Digit) * "),
									withDirectives(createVNode("input", {
										type: "text",
										"onUpdate:modelValue": ($event) => unref(form).nisn = $event,
										required: "",
										placeholder: "Contoh: 0089123456",
										class: "w-full rounded-xl border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white text-xs py-2.5 px-3 focus:ring-2 focus:ring-indigo-500"
									}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(form).nisn]]),
									unref(form).errors.nisn ? (openBlock(), createBlock("span", {
										key: 0,
										class: "text-[11px] text-rose-500 mt-1 block"
									}, toDisplayString(unref(form).errors.nisn), 1)) : createCommentVNode("", true)
								]),
								createVNode("div", null, [createVNode("label", { class: "block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 mb-1" }, " NIK (Nomor Induk Kependudukan) "), withDirectives(createVNode("input", {
									type: "text",
									"onUpdate:modelValue": ($event) => unref(form).nik = $event,
									placeholder: "Contoh: 3513012345670001",
									class: "w-full rounded-xl border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white text-xs py-2.5 px-3 focus:ring-2 focus:ring-indigo-500"
								}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(form).nik]])]),
								createVNode("div", null, [createVNode("label", { class: "block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 mb-1" }, " Rombongan Belajar (Kelas) * "), withDirectives(createVNode("select", {
									"onUpdate:modelValue": ($event) => unref(form).classroom_id = $event,
									required: "",
									class: "w-full rounded-xl border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white text-xs py-2.5 px-3 focus:ring-2 focus:ring-indigo-500"
								}, [(openBlock(true), createBlock(Fragment, null, renderList(__props.classrooms, (c) => {
									return openBlock(), createBlock("option", {
										key: c.id,
										value: c.id
									}, toDisplayString(c.name) + " (" + toDisplayString(c.department) + ") ", 9, ["value"]);
								}), 128))], 8, ["onUpdate:modelValue"]), [[vModelSelect, unref(form).classroom_id]])]),
								createVNode("div", null, [createVNode("label", { class: "block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 mb-1" }, " Jenis Kelamin * "), createVNode("div", { class: "flex gap-4 pt-1" }, [createVNode("label", { class: "inline-flex items-center gap-2 text-xs font-semibold text-gray-700 dark:text-gray-300" }, [withDirectives(createVNode("input", {
									type: "radio",
									"onUpdate:modelValue": ($event) => unref(form).gender = $event,
									value: "L",
									class: "text-indigo-600 focus:ring-indigo-500"
								}, null, 8, ["onUpdate:modelValue"]), [[vModelRadio, unref(form).gender]]), createTextVNode(" Laki-laki ")]), createVNode("label", { class: "inline-flex items-center gap-2 text-xs font-semibold text-gray-700 dark:text-gray-300" }, [withDirectives(createVNode("input", {
									type: "radio",
									"onUpdate:modelValue": ($event) => unref(form).gender = $event,
									value: "P",
									class: "text-indigo-600 focus:ring-indigo-500"
								}, null, 8, ["onUpdate:modelValue"]), [[vModelRadio, unref(form).gender]]), createTextVNode(" Perempuan ")])])]),
								createVNode("div", null, [createVNode("label", { class: "block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 mb-1" }, " Nama Orang Tua / Wali "), withDirectives(createVNode("input", {
									type: "text",
									"onUpdate:modelValue": ($event) => unref(form).parent_name = $event,
									placeholder: "Nama Ayah/Ibu/Wali",
									class: "w-full rounded-xl border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white text-xs py-2.5 px-3 focus:ring-2 focus:ring-indigo-500"
								}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(form).parent_name]])]),
								createVNode("div", null, [createVNode("label", { class: "block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 mb-1" }, " No WhatsApp Orang Tua "), withDirectives(createVNode("input", {
									type: "text",
									"onUpdate:modelValue": ($event) => unref(form).parent_phone_wa = $event,
									placeholder: "Contoh: 081234567890",
									class: "w-full rounded-xl border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white text-xs py-2.5 px-3 focus:ring-2 focus:ring-indigo-500"
								}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(form).parent_phone_wa]])]),
								createVNode("div", { class: "sm:col-span-2" }, [createVNode("label", { class: "block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 mb-1" }, " Alamat Domisili "), withDirectives(createVNode("input", {
									type: "text",
									"onUpdate:modelValue": ($event) => unref(form).address = $event,
									placeholder: "Jl. Mawar No. 12, Kelurahan...",
									class: "w-full rounded-xl border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white text-xs py-2.5 px-3 focus:ring-2 focus:ring-indigo-500"
								}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(form).address]])])
							]), createVNode("div", { class: "pt-4 mt-6 border-t border-gray-200 dark:border-slate-800 flex justify-end gap-3" }, [createVNode("button", {
								type: "button",
								onClick: ($event) => isModalOpen.value = false,
								class: "px-4 py-2.5 rounded-xl text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-800 font-semibold text-xs transition"
							}, " Batal ", 8, ["onClick"]), createVNode("button", {
								type: "submit",
								disabled: unref(form).processing,
								class: "px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md shadow-indigo-600/30 transition disabled:opacity-50"
							}, toDisplayString(unref(form).processing ? "Menyimpan..." : isEditing.value ? "Simpan Perubahan" : "Tambah Siswa"), 9, ["disabled"])])], 32)])])) : createCommentVNode("", true),
							isCredentialModalOpen.value && activeCredential.value ? (openBlock(), createBlock("div", {
								key: 5,
								class: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm transition-opacity"
							}, [createVNode("div", { class: "relative w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 shadow-2xl overflow-hidden p-6 sm:p-8 text-center" }, [
								createVNode("div", { class: "w-16 h-16 rounded-3xl bg-emerald-500/10 text-emerald-500 mx-auto flex items-center justify-center mb-4 border border-emerald-500/20" }, [(openBlock(), createBlock("svg", {
									class: "w-8 h-8",
									fill: "none",
									stroke: "currentColor",
									viewBox: "0 0 24 24"
								}, [createVNode("path", {
									"stroke-linecap": "round",
									"stroke-linejoin": "round",
									"stroke-width": "2",
									d: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
								})]))]),
								createVNode("h3", { class: "text-lg font-black text-gray-900 dark:text-white" }, " Akun Login Siswa Siap! "),
								createVNode("p", { class: "text-xs text-gray-500 dark:text-gray-400 mt-1" }, [
									createTextVNode(" Kredensial login untuk siswa "),
									createVNode("strong", null, toDisplayString(activeCredential.value.name), 1),
									createTextVNode(" telah berhasil digenerate. ")
								]),
								createVNode("div", { class: "mt-5 p-4 rounded-2xl bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-left space-y-2 font-mono text-xs" }, [createVNode("div", { class: "flex justify-between" }, [createVNode("span", { class: "text-gray-400" }, "Email:"), createVNode("span", { class: "font-bold text-indigo-600 dark:text-indigo-400" }, toDisplayString(activeCredential.value.email), 1)]), createVNode("div", { class: "flex justify-between" }, [createVNode("span", { class: "text-gray-400" }, "Password:"), createVNode("span", { class: "font-bold text-emerald-600 dark:text-emerald-400" }, toDisplayString(activeCredential.value.password), 1)])]),
								createVNode("div", { class: "mt-6 flex flex-col gap-2" }, [createVNode("button", {
									onClick: copyCredential,
									class: "w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md shadow-indigo-600/30 transition flex items-center justify-center gap-2"
								}, [(openBlock(), createBlock("svg", {
									class: "w-4 h-4",
									fill: "none",
									stroke: "currentColor",
									viewBox: "0 0 24 24"
								}, [createVNode("path", {
									"stroke-linecap": "round",
									"stroke-linejoin": "round",
									"stroke-width": "2",
									d: "M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"
								})])), createTextVNode(" " + toDisplayString(copySuccess.value ? "✓ Kredensial Disalin!" : "Salin Kredensial Login"), 1)]), createVNode("button", {
									onClick: ($event) => isCredentialModalOpen.value = false,
									class: "w-full py-2.5 rounded-xl bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-gray-300 font-semibold text-xs hover:bg-gray-200 dark:hover:bg-slate-700 transition"
								}, " Tutup ", 8, ["onClick"])])
							])])) : createCommentVNode("", true)
						]),
						createVNode(_sfc_main$2, {
							show: isImportModalOpen.value,
							title: "Import Massal Data Siswa",
							description: "Unggah Excel (.xlsx) atau CSV hingga 3.000 baris (5 MB). Impor berjalan di latar belakang.",
							"template-url": _ctx.route("academic.students.template"),
							"import-url": _ctx.route("academic.students.import"),
							"sample-columns": [
								"full_name",
								"email",
								"nisn",
								"classroom_name",
								"gender",
								"nik",
								"parent_name",
								"parent_phone_wa",
								"address",
								"password"
							],
							onClose: ($event) => isImportModalOpen.value = false,
							onSubmitted: ($event) => isImportModalOpen.value = false
						}, null, 8, [
							"show",
							"template-url",
							"import-url",
							"onClose",
							"onSubmitted"
						]),
						isPromoteModalOpen.value ? (openBlock(), createBlock("div", {
							key: 0,
							class: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm",
							onClick: withModifiers(($event) => isPromoteModalOpen.value = false, ["self"])
						}, [createVNode("div", { class: "w-full max-w-lg rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden text-slate-800" }, [createVNode("div", { class: "px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50" }, [createVNode("div", null, [createVNode("h3", { class: "text-base font-bold text-slate-900" }, "Kenaikan Kelas & Kelulusan Massal"), createVNode("p", { class: "text-xs text-slate-500 mt-0.5" }, "Pindahkan seluruh siswa satu rombel ke tingkat berikutnya atau tandai lulus.")]), createVNode("button", {
							type: "button",
							onClick: ($event) => isPromoteModalOpen.value = false,
							class: "p-1.5 rounded-lg text-slate-400 hover:text-slate-600"
						}, "✕", 8, ["onClick"])]), createVNode("form", {
							onSubmit: withModifiers(submitPromote, ["prevent"]),
							class: "p-6 space-y-4"
						}, [
							createVNode("div", null, [createVNode("label", { class: "block text-xs font-bold text-slate-700 mb-1.5" }, "Jenis Aksi Massal"), createVNode("div", { class: "grid grid-cols-2 gap-2" }, [createVNode("button", {
								type: "button",
								onClick: ($event) => unref(promoteForm).action = "promote",
								class: ["py-2.5 px-3 rounded-xl border text-xs font-bold transition", unref(promoteForm).action === "promote" ? "bg-indigo-600 text-white border-indigo-600" : "bg-white text-slate-700 border-slate-300"]
							}, " Naik Kelas / Pindah Rombel ", 10, ["onClick"]), createVNode("button", {
								type: "button",
								onClick: ($event) => unref(promoteForm).action = "graduate",
								class: ["py-2.5 px-3 rounded-xl border text-xs font-bold transition", unref(promoteForm).action === "graduate" ? "bg-emerald-600 text-white border-emerald-600" : "bg-white text-slate-700 border-slate-300"]
							}, " Luluskan Siswa (Alumni) ", 10, ["onClick"])])]),
							createVNode("div", null, [
								createVNode("label", { class: "block text-xs font-bold text-slate-700 mb-1" }, "Rombel Kelas Asal"),
								withDirectives(createVNode("select", {
									"onUpdate:modelValue": ($event) => unref(promoteForm).source_classroom_id = $event,
									required: "",
									class: "w-full rounded-xl border-slate-300 text-xs"
								}, [createVNode("option", { value: "" }, "-- Pilih Kelas Asal --"), (openBlock(true), createBlock(Fragment, null, renderList(__props.classrooms, (c) => {
									return openBlock(), createBlock("option", {
										key: c.id,
										value: c.id
									}, toDisplayString(c.name), 9, ["value"]);
								}), 128))], 8, ["onUpdate:modelValue"]), [[vModelSelect, unref(promoteForm).source_classroom_id]]),
								unref(promoteForm).errors.source_classroom_id ? (openBlock(), createBlock("p", {
									key: 0,
									class: "text-xs text-rose-600 mt-1"
								}, toDisplayString(unref(promoteForm).errors.source_classroom_id), 1)) : createCommentVNode("", true)
							]),
							unref(promoteForm).action === "promote" ? (openBlock(), createBlock("div", { key: 0 }, [
								createVNode("label", { class: "block text-xs font-bold text-slate-700 mb-1" }, "Rombel Kelas Tujuan"),
								withDirectives(createVNode("select", {
									"onUpdate:modelValue": ($event) => unref(promoteForm).target_classroom_id = $event,
									required: "",
									class: "w-full rounded-xl border-slate-300 text-xs"
								}, [createVNode("option", { value: "" }, "-- Pilih Kelas Tujuan --"), (openBlock(true), createBlock(Fragment, null, renderList(__props.classrooms, (c) => {
									return openBlock(), createBlock("option", {
										key: c.id,
										value: c.id
									}, toDisplayString(c.name), 9, ["value"]);
								}), 128))], 8, ["onUpdate:modelValue"]), [[vModelSelect, unref(promoteForm).target_classroom_id]]),
								unref(promoteForm).errors.target_classroom_id ? (openBlock(), createBlock("p", {
									key: 0,
									class: "text-xs text-rose-600 mt-1"
								}, toDisplayString(unref(promoteForm).errors.target_classroom_id), 1)) : createCommentVNode("", true)
							])) : (openBlock(), createBlock("label", {
								key: 1,
								class: "flex items-center gap-2 text-xs text-slate-700"
							}, [withDirectives(createVNode("input", {
								"onUpdate:modelValue": ($event) => unref(promoteForm).clear_classroom_on_graduate = $event,
								type: "checkbox",
								class: "rounded border-slate-300 text-emerald-600"
							}, null, 8, ["onUpdate:modelValue"]), [[vModelCheckbox, unref(promoteForm).clear_classroom_on_graduate]]), createTextVNode(" Keluarkan siswa lulus dari daftar rombel kelas aktif ")])),
							createVNode("div", { class: "pt-3 border-t border-slate-200 flex items-center justify-end gap-2" }, [createVNode("button", {
								type: "button",
								onClick: ($event) => isPromoteModalOpen.value = false,
								class: "px-4 py-2 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold"
							}, " Batal ", 8, ["onClick"]), createVNode("button", {
								type: "submit",
								disabled: unref(promoteForm).processing,
								class: "px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold"
							}, toDisplayString(unref(promoteForm).processing ? "Memproses..." : "Jalankan Proses Massal"), 9, ["disabled"])])
						], 32)])], 8, ["onClick"])) : createCommentVNode("", true)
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
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Academic/Students/Index.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
