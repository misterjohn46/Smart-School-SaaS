import { Fragment, createBlock, createCommentVNode, createTextVNode, createVNode, openBlock, ref, renderList, toDisplayString, unref, useSSRContext, vModelRadio, vModelSelect, vModelText, watch, withCtx, withDirectives, withKeys, withModifiers } from "vue";
import { ssrIncludeBooleanAttr, ssrInterpolate, ssrLooseContain, ssrLooseEqual, ssrRenderAttr, ssrRenderClass, ssrRenderComponent, ssrRenderList } from "vue/server-renderer";
import { t as _sfc_main$1 } from "./AuthenticatedLayout-BjtEgjPw.js";
import { t as _sfc_main$2 } from "./ImportSpreadsheetModal-D6fzCEL5.js";
import { Head, Link, router, useForm, usePage } from "@inertiajs/vue3";
// resources/js/Pages/Academic/Teachers/Index.vue
var _sfc_main = {
	__name: "Index",
	__ssrInlineRender: true,
	props: {
		teachers: Object,
		filters: Object,
		stats: Object
	},
	setup(__props) {
		const props = __props;
		const page = usePage();
		const search = ref(props.filters.search || "");
		const gender = ref(props.filters.gender || "");
		const isModalOpen = ref(false);
		const isEditing = ref(false);
		const editingId = ref(null);
		const isCredentialModalOpen = ref(false);
		const activeCredential = ref(null);
		const copySuccess = ref(false);
		const isImportModalOpen = ref(false);
		const form = useForm({
			full_name: "",
			email: "",
			nip: "",
			nuptk: "",
			gender: "L",
			phone_wa: "",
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
			router.get(route("academic.teachers.index"), {
				search: search.value || void 0,
				gender: gender.value || void 0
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
			form.gender = "L";
			isModalOpen.value = true;
		};
		const openEditModal = (teacher) => {
			isEditing.value = true;
			editingId.value = teacher.id;
			form.clearErrors();
			form.full_name = teacher.full_name;
			form.email = teacher.user?.email || "";
			form.nip = teacher.nip || "";
			form.nuptk = teacher.nuptk || "";
			form.gender = teacher.gender || "L";
			form.phone_wa = teacher.phone_wa || "";
			form.address = teacher.address || "";
			form.password = "";
			isModalOpen.value = true;
		};
		const submitForm = () => {
			if (isEditing.value) form.put(route("academic.teachers.update", editingId.value), {
				preserveScroll: true,
				onSuccess: () => {
					isModalOpen.value = false;
					form.reset();
				}
			});
			else form.post(route("academic.teachers.store"), {
				preserveScroll: true,
				onSuccess: () => {
					isModalOpen.value = false;
					form.reset();
				}
			});
		};
		const deleteTeacher = (teacher) => {
			if (confirm(`Apakah Anda yakin ingin menghapus data guru "${teacher.full_name}"?`)) router.delete(route("academic.teachers.destroy", teacher.id), { preserveScroll: true });
		};
		const resetPassword = (teacher) => {
			if (confirm(`Reset kata sandi akun login untuk guru "${teacher.full_name}"?`)) router.post(route("academic.teachers.reset-password", teacher.id), {}, { preserveScroll: true });
		};
		const copyCredential = () => {
			if (!activeCredential.value) return;
			const text = `KREDENSIAL LOGIN SIAKAD GURU\nNama: ${activeCredential.value.name}\nNIP: ${activeCredential.value.nip || "-"}\nEmail: ${activeCredential.value.email}\nPassword: ${activeCredential.value.password}\nLogin di: ${window.location.origin}/login`;
			navigator.clipboard.writeText(text).then(() => {
				copySuccess.value = true;
				setTimeout(() => {
					copySuccess.value = false;
				}, 3e3);
			});
		};
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push(ssrRenderComponent(unref(Head), { title: "Master Data Guru & PTK - SIAKAD" }, null, _parent));
			_push(ssrRenderComponent(_sfc_main$1, { "section-title": "Master Data Akademik" }, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(`<div class="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto"${_scopeId}><div class="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 shadow-2xl p-6 sm:p-8 text-white"${_scopeId}><div class="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-purple-500/10 blur-3xl pointer-events-none"${_scopeId}></div><div class="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none"${_scopeId}></div><div class="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6"${_scopeId}><div${_scopeId}><div class="flex flex-wrap items-center gap-2 mb-3"${_scopeId}><span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-purple-500/20 text-purple-300 border border-purple-400/30"${_scopeId}><span class="w-2 h-2 rounded-full bg-purple-400"${_scopeId}></span> Dewan Guru &amp; Tenaga Kependidikan </span><span class="inline-flex items-center px-3 py-1 rounded-full text-xs font-mono font-medium bg-slate-800/80 text-slate-300 border border-slate-700/60"${_scopeId}>${ssrInterpolate(__props.stats.total)} Pengajar Aktif </span></div><h1 class="text-2xl sm:text-3xl font-black tracking-tight text-white flex items-center gap-3"${_scopeId}> Data Guru &amp; Tenaga Kependidikan (PTK) </h1><p class="text-sm text-slate-300 mt-2 max-w-3xl leading-relaxed"${_scopeId}> Manajemen dewan guru pengajar, Nomor Induk Pegawai (NIP), NUPTK, akun portal SIAKAD &amp; LMS, serta nomor kontak resmi madrasah/sekolah. </p></div><div class="flex flex-wrap items-center gap-3 shrink-0"${_scopeId}><button type="button" class="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-slate-800/90 hover:bg-slate-700 text-slate-200 hover:text-white font-semibold text-xs border border-slate-700 transition"${_scopeId}> Import CSV/Excel </button>`);
						_push(ssrRenderComponent(unref(Link), {
							href: _ctx.route("academic.schedules"),
							class: "inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-slate-800/90 hover:bg-slate-700 text-slate-200 hover:text-white font-semibold text-xs border border-slate-700 transition"
						}, {
							default: withCtx((_, _push, _parent, _scopeId) => {
								if (_push) _push(`<svg class="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"${_scopeId}></path></svg> Jadwal Mengajar Guru `);
								else return [(openBlock(), createBlock("svg", {
									class: "w-4 h-4 text-slate-400",
									fill: "none",
									stroke: "currentColor",
									viewBox: "0 0 24 24"
								}, [createVNode("path", {
									"stroke-linecap": "round",
									"stroke-linejoin": "round",
									"stroke-width": "2",
									d: "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
								})])), createTextVNode(" Jadwal Mengajar Guru ")];
							}),
							_: 1
						}, _parent, _scopeId));
						_push(`<button class="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-black text-xs shadow-lg shadow-purple-500/25 transition transform active:scale-95"${_scopeId}><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 4v16m8-8H4"${_scopeId}></path></svg> + Tambah Guru Baru </button></div></div></div>`);
						if (unref(page).props.errors?.quota || unref(form).errors?.quota) _push(`<div class="rounded-2xl bg-rose-500/10 border border-rose-500/30 p-4 text-rose-700 dark:text-rose-300 flex items-center justify-between shadow-sm"${_scopeId}><p class="text-sm font-bold"${_scopeId}>${ssrInterpolate(unref(page).props.errors?.quota || unref(form).errors?.quota)}</p></div>`);
						else _push(`<!---->`);
						if (unref(page).props.tenantSubscription?.max_teachers) {
							_push(`<div class="${ssrRenderClass([unref(page).props.tenantSubscription.active_teachers >= unref(page).props.tenantSubscription.max_teachers ? "bg-rose-50 border-rose-200 text-rose-800" : "bg-purple-50/70 border-purple-200 text-purple-800", "rounded-2xl border px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs"])}"${_scopeId}><div class="font-semibold"${_scopeId}> Kuota Guru &amp; PTK (${ssrInterpolate(unref(page).props.tenantSubscription.plan_name || "Paket Aktif")}): <span class="font-black"${_scopeId}>${ssrInterpolate(unref(page).props.tenantSubscription.active_teachers)} / ${ssrInterpolate(unref(page).props.tenantSubscription.max_teachers)}</span>`);
							if (unref(page).props.tenantSubscription.active_teachers >= unref(page).props.tenantSubscription.max_teachers) _push(`<span class="ml-1.5 font-bold text-rose-700"${_scopeId}> (Kuota penuh — upgrade paket untuk menambah guru baru) </span>`);
							else _push(`<!---->`);
							_push(`</div></div>`);
						} else _push(`<!---->`);
						if (unref(page).props.flash?.status) _push(`<div class="rounded-2xl bg-emerald-500/10 border border-emerald-500/30 p-4 text-emerald-400 flex items-center justify-between shadow-lg"${_scopeId}><div class="flex items-center gap-3"${_scopeId}><span class="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0"${_scopeId}><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"${_scopeId}></path></svg></span><p class="text-sm font-bold text-emerald-300"${_scopeId}>${ssrInterpolate(unref(page).props.flash.status)}</p></div></div>`);
						else _push(`<!---->`);
						_push(`<div class="grid grid-cols-1 sm:grid-cols-3 gap-4"${_scopeId}><div class="rounded-2xl bg-white dark:bg-slate-800 p-5 border border-gray-200/80 dark:border-slate-700/80 shadow-sm"${_scopeId}><span class="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 block"${_scopeId}>Total Guru &amp; Staf</span><div class="text-2xl font-black text-gray-900 dark:text-white mt-1"${_scopeId}>${ssrInterpolate(__props.stats.total)}</div><span class="text-xs text-purple-600 dark:text-purple-400 mt-0.5 block font-medium"${_scopeId}>Pendidik Terdaftar</span></div><div class="rounded-2xl bg-white dark:bg-slate-800 p-5 border border-blue-200 dark:border-blue-900/60 shadow-sm"${_scopeId}><span class="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 block"${_scopeId}>Guru Laki-laki</span><div class="text-2xl font-black text-blue-600 dark:text-blue-400 mt-1"${_scopeId}>${ssrInterpolate(__props.stats.male)}</div><span class="text-xs text-gray-500 mt-0.5 block"${_scopeId}>Kode Gender (L)</span></div><div class="rounded-2xl bg-white dark:bg-slate-800 p-5 border border-pink-200 dark:border-pink-900/60 shadow-sm"${_scopeId}><span class="text-xs font-bold uppercase tracking-wider text-pink-600 dark:text-pink-400 block"${_scopeId}>Guru Perempuan</span><div class="text-2xl font-black text-pink-600 dark:text-pink-400 mt-1"${_scopeId}>${ssrInterpolate(__props.stats.female)}</div><span class="text-xs text-gray-500 mt-0.5 block"${_scopeId}>Kode Gender (P)</span></div></div><div class="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-3xl border border-gray-200/80 dark:border-slate-800 shadow-sm"${_scopeId}><div class="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-4"${_scopeId}><div class="sm:col-span-8 relative"${_scopeId}><input type="text"${ssrRenderAttr("value", search.value)} placeholder="Cari nama guru, NIP, NUPTK, atau email..." class="w-full rounded-2xl border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white text-xs py-2.5 pl-9 pr-4 focus:ring-2 focus:ring-purple-500"${_scopeId}><svg class="w-4 h-4 text-gray-400 absolute left-3 top-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"${_scopeId}></path></svg></div><div class="sm:col-span-3"${_scopeId}><select class="w-full rounded-2xl border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white text-xs py-2.5 px-3 focus:ring-2 focus:ring-purple-500"${_scopeId}><option value=""${ssrIncludeBooleanAttr(Array.isArray(gender.value) ? ssrLooseContain(gender.value, "") : ssrLooseEqual(gender.value, "")) ? " selected" : ""}${_scopeId}>Semua Gender</option><option value="L"${ssrIncludeBooleanAttr(Array.isArray(gender.value) ? ssrLooseContain(gender.value, "L") : ssrLooseEqual(gender.value, "L")) ? " selected" : ""}${_scopeId}>Laki-laki (L)</option><option value="P"${ssrIncludeBooleanAttr(Array.isArray(gender.value) ? ssrLooseContain(gender.value, "P") : ssrLooseEqual(gender.value, "P")) ? " selected" : ""}${_scopeId}>Perempuan (P)</option></select></div><div class="sm:col-span-1"${_scopeId}><button class="w-full h-full py-2.5 rounded-2xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-sm transition"${_scopeId}> Cari </button></div></div></div><div class="rounded-3xl bg-white dark:bg-slate-900 border border-gray-200/80 dark:border-slate-800 shadow-sm overflow-hidden"${_scopeId}><div class="overflow-x-auto"${_scopeId}><table class="w-full text-left text-sm"${_scopeId}><thead class="bg-gray-50/80 dark:bg-slate-800/80 border-b border-gray-200 dark:border-slate-800 text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400"${_scopeId}><tr${_scopeId}><th scope="col" class="py-3.5 px-4 w-12 text-center"${_scopeId}>No</th><th scope="col" class="py-3.5 px-4 min-w-[240px]"${_scopeId}>Guru &amp; Akun Login</th><th scope="col" class="py-3.5 px-4 min-w-[150px]"${_scopeId}>NIP &amp; NUPTK</th><th scope="col" class="py-3.5 px-4 min-w-[150px]"${_scopeId}>Kontak WhatsApp</th><th scope="col" class="py-3.5 px-4 min-w-[180px]"${_scopeId}>Alamat</th><th scope="col" class="py-3.5 px-4 text-center min-w-[160px]"${_scopeId}>Aksi</th></tr></thead><tbody class="divide-y divide-gray-200/70 dark:divide-slate-800/70"${_scopeId}><!--[-->`);
						ssrRenderList(__props.teachers.data, (tc, idx) => {
							_push(`<tr class="transition hover:bg-gray-50/60 dark:hover:bg-slate-800/50"${_scopeId}><td class="py-3.5 px-4 text-center font-mono text-xs text-gray-400 font-bold"${_scopeId}>${ssrInterpolate((__props.teachers.current_page - 1) * __props.teachers.per_page + idx + 1)}</td><td class="py-3.5 px-4"${_scopeId}><div class="flex items-center gap-3"${_scopeId}><div class="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-sm"${_scopeId}>${ssrInterpolate(tc.full_name.charAt(0))}</div><div${_scopeId}><div class="font-bold text-gray-900 dark:text-white leading-tight"${_scopeId}>${ssrInterpolate(tc.full_name)}</div><div class="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5 flex items-center gap-1.5"${_scopeId}><span${_scopeId}>${ssrInterpolate(tc.user?.email || "-")}</span><span class="${ssrRenderClass(tc.gender === "L" ? "text-blue-500 font-bold" : "text-pink-500 font-bold")}"${_scopeId}> (${ssrInterpolate(tc.gender)}) </span></div></div></div></td><td class="py-3.5 px-4 font-mono text-xs"${_scopeId}><span class="font-bold text-gray-900 dark:text-white block"${_scopeId}>${ssrInterpolate(tc.nip || "-")}</span><span class="text-[11px] text-gray-400"${_scopeId}>${ssrInterpolate(tc.nuptk ? `NUPTK: ${tc.nuptk}` : "NUPTK: -")}</span></td><td class="py-3.5 px-4 text-xs font-mono"${_scopeId}>${ssrInterpolate(tc.phone_wa || "-")}</td><td class="py-3.5 px-4 text-xs text-gray-600 dark:text-gray-300"${_scopeId}>${ssrInterpolate(tc.address || "-")}</td><td class="py-3.5 px-4 text-center"${_scopeId}><div class="flex items-center justify-center gap-1"${_scopeId}><button class="p-1.5 rounded-lg text-gray-500 hover:text-purple-600 hover:bg-purple-50 dark:hover:bg-slate-800 transition" title="Edit Data Guru"${_scopeId}><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"${_scopeId}></path></svg></button><button class="p-1.5 rounded-lg text-gray-500 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-slate-800 transition" title="Reset Password Akun Guru"${_scopeId}><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"${_scopeId}></path></svg></button><button class="p-1.5 rounded-lg text-gray-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-slate-800 transition" title="Hapus Guru"${_scopeId}><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"${_scopeId}></path></svg></button></div></td></tr>`);
						});
						_push(`<!--]-->`);
						if (__props.teachers.data.length === 0) _push(`<tr${_scopeId}><td colspan="6" class="py-12 text-center text-gray-500 dark:text-gray-400"${_scopeId}><p class="text-sm font-bold"${_scopeId}>Belum ada data guru</p><p class="text-xs text-gray-400 mt-1"${_scopeId}>Klik tombol &quot;+ Tambah Guru Baru&quot; untuk menambahkan tenaga pendidik.</p></td></tr>`);
						else _push(`<!---->`);
						_push(`</tbody></table></div>`);
						if (__props.teachers.links && __props.teachers.links.length > 3) {
							_push(`<div class="p-4 border-t border-gray-200 dark:border-slate-800 flex items-center justify-between text-xs"${_scopeId}><span class="text-gray-500 dark:text-gray-400"${_scopeId}> Menampilkan ${ssrInterpolate(__props.teachers.from || 0)} - ${ssrInterpolate(__props.teachers.to || 0)} dari ${ssrInterpolate(__props.teachers.total)} guru </span><div class="flex gap-1"${_scopeId}><!--[-->`);
							ssrRenderList(__props.teachers.links, (link, i) => {
								_push(ssrRenderComponent(unref(Link), {
									key: i,
									href: link.url || "#",
									class: [
										"px-3 py-1 rounded-lg transition",
										link.active ? "bg-purple-600 text-white font-bold" : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800",
										!link.url ? "opacity-40 pointer-events-none" : ""
									]
								}, null, _parent, _scopeId));
							});
							_push(`<!--]--></div></div>`);
						} else _push(`<!---->`);
						_push(`</div>`);
						if (isModalOpen.value) {
							_push(`<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm transition-opacity"${_scopeId}><div class="relative w-full max-w-xl rounded-3xl bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 shadow-2xl overflow-hidden p-6 sm:p-8 max-h-[90vh] overflow-y-auto"${_scopeId}><div class="flex items-center justify-between mb-6 pb-4 border-b border-gray-200 dark:border-slate-800"${_scopeId}><div${_scopeId}><h3 class="text-lg font-black text-gray-900 dark:text-white"${_scopeId}>${ssrInterpolate(isEditing.value ? "Edit Data Guru" : "Tambah Guru Baru")}</h3><p class="text-xs text-gray-500 dark:text-gray-400 mt-0.5"${_scopeId}> Lengkapi biodata guru pengajar, NIP, kontak, dan akun login SIAKAD &amp; LMS. </p></div><button class="p-2 rounded-xl text-gray-400 hover:text-gray-600 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-800 transition"${_scopeId}><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"${_scopeId}></path></svg></button></div><form class="space-y-4"${_scopeId}><div class="grid grid-cols-1 sm:grid-cols-2 gap-4"${_scopeId}><div class="sm:col-span-2"${_scopeId}><label class="block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 mb-1"${_scopeId}> Nama Lengkap &amp; Gelar * </label><input type="text"${ssrRenderAttr("value", unref(form).full_name)} required placeholder="Contoh: Ahmad Fauzi, S.Kom, M.T." class="w-full rounded-xl border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white text-xs py-2.5 px-3 focus:ring-2 focus:ring-purple-500"${_scopeId}>`);
							if (unref(form).errors.full_name) _push(`<span class="text-[11px] text-rose-500 mt-1 block"${_scopeId}>${ssrInterpolate(unref(form).errors.full_name)}</span>`);
							else _push(`<!---->`);
							_push(`</div><div${_scopeId}><label class="block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 mb-1"${_scopeId}> Email Akun Login * </label><input type="email"${ssrRenderAttr("value", unref(form).email)} required placeholder="guru@sekolah.sch.id" class="w-full rounded-xl border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white text-xs py-2.5 px-3 focus:ring-2 focus:ring-purple-500"${_scopeId}>`);
							if (unref(form).errors.email) _push(`<span class="text-[11px] text-rose-500 mt-1 block"${_scopeId}>${ssrInterpolate(unref(form).errors.email)}</span>`);
							else _push(`<!---->`);
							_push(`</div><div${_scopeId}><label class="block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 mb-1"${_scopeId}> Kata Sandi ${ssrInterpolate(isEditing.value ? "(Kosongkan jika tidak diubah)" : "(Default: guru123)")}</label><input type="text"${ssrRenderAttr("value", unref(form).password)}${ssrRenderAttr("placeholder", isEditing.value ? "Biarkan kosong jika tetap" : "guru123")} class="w-full rounded-xl border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white text-xs py-2.5 px-3 focus:ring-2 focus:ring-purple-500"${_scopeId}></div><div${_scopeId}><label class="block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 mb-1"${_scopeId}> NIP (Nomor Induk Pegawai) </label><input type="text"${ssrRenderAttr("value", unref(form).nip)} placeholder="Contoh: 198507122010011005" class="w-full rounded-xl border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white text-xs py-2.5 px-3 focus:ring-2 focus:ring-purple-500"${_scopeId}></div><div${_scopeId}><label class="block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 mb-1"${_scopeId}> NUPTK </label><input type="text"${ssrRenderAttr("value", unref(form).nuptk)} placeholder="Contoh: 9876543210123456" class="w-full rounded-xl border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white text-xs py-2.5 px-3 focus:ring-2 focus:ring-purple-500"${_scopeId}></div><div${_scopeId}><label class="block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 mb-1"${_scopeId}> Jenis Kelamin * </label><div class="flex gap-4 pt-1"${_scopeId}><label class="inline-flex items-center gap-2 text-xs font-semibold text-gray-700 dark:text-gray-300"${_scopeId}><input type="radio"${ssrIncludeBooleanAttr(ssrLooseEqual(unref(form).gender, "L")) ? " checked" : ""} value="L" class="text-purple-600 focus:ring-purple-500"${_scopeId}> Laki-laki </label><label class="inline-flex items-center gap-2 text-xs font-semibold text-gray-700 dark:text-gray-300"${_scopeId}><input type="radio"${ssrIncludeBooleanAttr(ssrLooseEqual(unref(form).gender, "P")) ? " checked" : ""} value="P" class="text-purple-600 focus:ring-purple-500"${_scopeId}> Perempuan </label></div></div><div${_scopeId}><label class="block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 mb-1"${_scopeId}> No WhatsApp / HP </label><input type="text"${ssrRenderAttr("value", unref(form).phone_wa)} placeholder="Contoh: 081234567890" class="w-full rounded-xl border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white text-xs py-2.5 px-3 focus:ring-2 focus:ring-purple-500"${_scopeId}></div><div class="sm:col-span-2"${_scopeId}><label class="block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 mb-1"${_scopeId}> Alamat Domisili </label><input type="text"${ssrRenderAttr("value", unref(form).address)} placeholder="Jl. Pahlawan No. 45..." class="w-full rounded-xl border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white text-xs py-2.5 px-3 focus:ring-2 focus:ring-purple-500"${_scopeId}></div></div><div class="pt-4 mt-6 border-t border-gray-200 dark:border-slate-800 flex justify-end gap-3"${_scopeId}><button type="button" class="px-4 py-2.5 rounded-xl text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-800 font-semibold text-xs transition"${_scopeId}> Batal </button><button type="submit"${ssrIncludeBooleanAttr(unref(form).processing) ? " disabled" : ""} class="px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-md shadow-purple-600/30 transition disabled:opacity-50"${_scopeId}>${ssrInterpolate(unref(form).processing ? "Menyimpan..." : isEditing.value ? "Simpan Perubahan" : "Tambah Guru")}</button></div></form></div></div>`);
						} else _push(`<!---->`);
						if (isCredentialModalOpen.value && activeCredential.value) _push(`<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm transition-opacity"${_scopeId}><div class="relative w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 shadow-2xl overflow-hidden p-6 sm:p-8 text-center"${_scopeId}><div class="w-16 h-16 rounded-3xl bg-purple-500/10 text-purple-500 mx-auto flex items-center justify-center mb-4 border border-purple-500/20"${_scopeId}><svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"${_scopeId}></path></svg></div><h3 class="text-lg font-black text-gray-900 dark:text-white"${_scopeId}> Akun Login Guru Siap! </h3><p class="text-xs text-gray-500 dark:text-gray-400 mt-1"${_scopeId}> Kredensial login SIAKAD &amp; LMS untuk guru <strong${_scopeId}>${ssrInterpolate(activeCredential.value.name)}</strong> telah siap digunakan. </p><div class="mt-5 p-4 rounded-2xl bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-left space-y-2 font-mono text-xs"${_scopeId}><div class="flex justify-between"${_scopeId}><span class="text-gray-400"${_scopeId}>Email:</span><span class="font-bold text-purple-600 dark:text-purple-400"${_scopeId}>${ssrInterpolate(activeCredential.value.email)}</span></div><div class="flex justify-between"${_scopeId}><span class="text-gray-400"${_scopeId}>Password:</span><span class="font-bold text-emerald-600 dark:text-emerald-400"${_scopeId}>${ssrInterpolate(activeCredential.value.password)}</span></div></div><div class="mt-6 flex flex-col gap-2"${_scopeId}><button class="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-md shadow-purple-600/30 transition flex items-center justify-center gap-2"${_scopeId}><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"${_scopeId}></path></svg> ${ssrInterpolate(copySuccess.value ? "✓ Kredensial Disalin!" : "Salin Kredensial Login")}</button><button class="w-full py-2.5 rounded-xl bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-gray-300 font-semibold text-xs hover:bg-gray-200 dark:hover:bg-slate-700 transition"${_scopeId}> Tutup </button></div></div></div>`);
						else _push(`<!---->`);
						_push(`</div>`);
						_push(ssrRenderComponent(_sfc_main$2, {
							show: isImportModalOpen.value,
							title: "Import Massal Data Guru & PTK",
							description: "Unggah daftar guru dari berkas Excel (.xlsx) atau CSV.",
							"template-url": _ctx.route("academic.teachers.template"),
							"import-url": _ctx.route("academic.teachers.import"),
							"sample-columns": [
								"full_name",
								"email",
								"gender",
								"nip",
								"nuptk",
								"phone_wa",
								"address",
								"password"
							],
							onClose: ($event) => isImportModalOpen.value = false
						}, null, _parent, _scopeId));
					} else return [createVNode("div", { class: "p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto" }, [
						createVNode("div", { class: "relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 shadow-2xl p-6 sm:p-8 text-white" }, [
							createVNode("div", { class: "absolute -top-24 -right-24 w-80 h-80 rounded-full bg-purple-500/10 blur-3xl pointer-events-none" }),
							createVNode("div", { class: "absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" }),
							createVNode("div", { class: "relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6" }, [createVNode("div", null, [
								createVNode("div", { class: "flex flex-wrap items-center gap-2 mb-3" }, [createVNode("span", { class: "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-purple-500/20 text-purple-300 border border-purple-400/30" }, [createVNode("span", { class: "w-2 h-2 rounded-full bg-purple-400" }), createTextVNode(" Dewan Guru & Tenaga Kependidikan ")]), createVNode("span", { class: "inline-flex items-center px-3 py-1 rounded-full text-xs font-mono font-medium bg-slate-800/80 text-slate-300 border border-slate-700/60" }, toDisplayString(__props.stats.total) + " Pengajar Aktif ", 1)]),
								createVNode("h1", { class: "text-2xl sm:text-3xl font-black tracking-tight text-white flex items-center gap-3" }, " Data Guru & Tenaga Kependidikan (PTK) "),
								createVNode("p", { class: "text-sm text-slate-300 mt-2 max-w-3xl leading-relaxed" }, " Manajemen dewan guru pengajar, Nomor Induk Pegawai (NIP), NUPTK, akun portal SIAKAD & LMS, serta nomor kontak resmi madrasah/sekolah. ")
							]), createVNode("div", { class: "flex flex-wrap items-center gap-3 shrink-0" }, [
								createVNode("button", {
									type: "button",
									onClick: ($event) => isImportModalOpen.value = true,
									class: "inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-slate-800/90 hover:bg-slate-700 text-slate-200 hover:text-white font-semibold text-xs border border-slate-700 transition"
								}, " Import CSV/Excel ", 8, ["onClick"]),
								createVNode(unref(Link), {
									href: _ctx.route("academic.schedules"),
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
										d: "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
									})])), createTextVNode(" Jadwal Mengajar Guru ")]),
									_: 1
								}, 8, ["href"]),
								createVNode("button", {
									onClick: openCreateModal,
									class: "inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-black text-xs shadow-lg shadow-purple-500/25 transition transform active:scale-95"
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
								})])), createTextVNode(" + Tambah Guru Baru ")])
							])])
						]),
						unref(page).props.errors?.quota || unref(form).errors?.quota ? (openBlock(), createBlock("div", {
							key: 0,
							class: "rounded-2xl bg-rose-500/10 border border-rose-500/30 p-4 text-rose-700 dark:text-rose-300 flex items-center justify-between shadow-sm"
						}, [createVNode("p", { class: "text-sm font-bold" }, toDisplayString(unref(page).props.errors?.quota || unref(form).errors?.quota), 1)])) : createCommentVNode("", true),
						unref(page).props.tenantSubscription?.max_teachers ? (openBlock(), createBlock("div", {
							key: 1,
							class: ["rounded-2xl border px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs", unref(page).props.tenantSubscription.active_teachers >= unref(page).props.tenantSubscription.max_teachers ? "bg-rose-50 border-rose-200 text-rose-800" : "bg-purple-50/70 border-purple-200 text-purple-800"]
						}, [createVNode("div", { class: "font-semibold" }, [
							createTextVNode(" Kuota Guru & PTK (" + toDisplayString(unref(page).props.tenantSubscription.plan_name || "Paket Aktif") + "): ", 1),
							createVNode("span", { class: "font-black" }, toDisplayString(unref(page).props.tenantSubscription.active_teachers) + " / " + toDisplayString(unref(page).props.tenantSubscription.max_teachers), 1),
							unref(page).props.tenantSubscription.active_teachers >= unref(page).props.tenantSubscription.max_teachers ? (openBlock(), createBlock("span", {
								key: 0,
								class: "ml-1.5 font-bold text-rose-700"
							}, " (Kuota penuh — upgrade paket untuk menambah guru baru) ")) : createCommentVNode("", true)
						])], 2)) : createCommentVNode("", true),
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
						createVNode("div", { class: "grid grid-cols-1 sm:grid-cols-3 gap-4" }, [
							createVNode("div", { class: "rounded-2xl bg-white dark:bg-slate-800 p-5 border border-gray-200/80 dark:border-slate-700/80 shadow-sm" }, [
								createVNode("span", { class: "text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 block" }, "Total Guru & Staf"),
								createVNode("div", { class: "text-2xl font-black text-gray-900 dark:text-white mt-1" }, toDisplayString(__props.stats.total), 1),
								createVNode("span", { class: "text-xs text-purple-600 dark:text-purple-400 mt-0.5 block font-medium" }, "Pendidik Terdaftar")
							]),
							createVNode("div", { class: "rounded-2xl bg-white dark:bg-slate-800 p-5 border border-blue-200 dark:border-blue-900/60 shadow-sm" }, [
								createVNode("span", { class: "text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 block" }, "Guru Laki-laki"),
								createVNode("div", { class: "text-2xl font-black text-blue-600 dark:text-blue-400 mt-1" }, toDisplayString(__props.stats.male), 1),
								createVNode("span", { class: "text-xs text-gray-500 mt-0.5 block" }, "Kode Gender (L)")
							]),
							createVNode("div", { class: "rounded-2xl bg-white dark:bg-slate-800 p-5 border border-pink-200 dark:border-pink-900/60 shadow-sm" }, [
								createVNode("span", { class: "text-xs font-bold uppercase tracking-wider text-pink-600 dark:text-pink-400 block" }, "Guru Perempuan"),
								createVNode("div", { class: "text-2xl font-black text-pink-600 dark:text-pink-400 mt-1" }, toDisplayString(__props.stats.female), 1),
								createVNode("span", { class: "text-xs text-gray-500 mt-0.5 block" }, "Kode Gender (P)")
							])
						]),
						createVNode("div", { class: "bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-3xl border border-gray-200/80 dark:border-slate-800 shadow-sm" }, [createVNode("div", { class: "grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-4" }, [
							createVNode("div", { class: "sm:col-span-8 relative" }, [withDirectives(createVNode("input", {
								type: "text",
								"onUpdate:modelValue": ($event) => search.value = $event,
								onKeyup: withKeys(applyFilter, ["enter"]),
								placeholder: "Cari nama guru, NIP, NUPTK, atau email...",
								class: "w-full rounded-2xl border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white text-xs py-2.5 pl-9 pr-4 focus:ring-2 focus:ring-purple-500"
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
								"onUpdate:modelValue": ($event) => gender.value = $event,
								onChange: applyFilter,
								class: "w-full rounded-2xl border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white text-xs py-2.5 px-3 focus:ring-2 focus:ring-purple-500"
							}, [
								createVNode("option", { value: "" }, "Semua Gender"),
								createVNode("option", { value: "L" }, "Laki-laki (L)"),
								createVNode("option", { value: "P" }, "Perempuan (P)")
							], 40, ["onUpdate:modelValue"]), [[vModelSelect, gender.value]])]),
							createVNode("div", { class: "sm:col-span-1" }, [createVNode("button", {
								onClick: applyFilter,
								class: "w-full h-full py-2.5 rounded-2xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-sm transition"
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
							}, "Guru & Akun Login"),
							createVNode("th", {
								scope: "col",
								class: "py-3.5 px-4 min-w-[150px]"
							}, "NIP & NUPTK"),
							createVNode("th", {
								scope: "col",
								class: "py-3.5 px-4 min-w-[150px]"
							}, "Kontak WhatsApp"),
							createVNode("th", {
								scope: "col",
								class: "py-3.5 px-4 min-w-[180px]"
							}, "Alamat"),
							createVNode("th", {
								scope: "col",
								class: "py-3.5 px-4 text-center min-w-[160px]"
							}, "Aksi")
						])]), createVNode("tbody", { class: "divide-y divide-gray-200/70 dark:divide-slate-800/70" }, [(openBlock(true), createBlock(Fragment, null, renderList(__props.teachers.data, (tc, idx) => {
							return openBlock(), createBlock("tr", {
								key: tc.id,
								class: "transition hover:bg-gray-50/60 dark:hover:bg-slate-800/50"
							}, [
								createVNode("td", { class: "py-3.5 px-4 text-center font-mono text-xs text-gray-400 font-bold" }, toDisplayString((__props.teachers.current_page - 1) * __props.teachers.per_page + idx + 1), 1),
								createVNode("td", { class: "py-3.5 px-4" }, [createVNode("div", { class: "flex items-center gap-3" }, [createVNode("div", { class: "w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-sm" }, toDisplayString(tc.full_name.charAt(0)), 1), createVNode("div", null, [createVNode("div", { class: "font-bold text-gray-900 dark:text-white leading-tight" }, toDisplayString(tc.full_name), 1), createVNode("div", { class: "text-[11px] text-gray-500 dark:text-gray-400 mt-0.5 flex items-center gap-1.5" }, [createVNode("span", null, toDisplayString(tc.user?.email || "-"), 1), createVNode("span", { class: tc.gender === "L" ? "text-blue-500 font-bold" : "text-pink-500 font-bold" }, " (" + toDisplayString(tc.gender) + ") ", 3)])])])]),
								createVNode("td", { class: "py-3.5 px-4 font-mono text-xs" }, [createVNode("span", { class: "font-bold text-gray-900 dark:text-white block" }, toDisplayString(tc.nip || "-"), 1), createVNode("span", { class: "text-[11px] text-gray-400" }, toDisplayString(tc.nuptk ? `NUPTK: ${tc.nuptk}` : "NUPTK: -"), 1)]),
								createVNode("td", { class: "py-3.5 px-4 text-xs font-mono" }, toDisplayString(tc.phone_wa || "-"), 1),
								createVNode("td", { class: "py-3.5 px-4 text-xs text-gray-600 dark:text-gray-300" }, toDisplayString(tc.address || "-"), 1),
								createVNode("td", { class: "py-3.5 px-4 text-center" }, [createVNode("div", { class: "flex items-center justify-center gap-1" }, [
									createVNode("button", {
										onClick: ($event) => openEditModal(tc),
										class: "p-1.5 rounded-lg text-gray-500 hover:text-purple-600 hover:bg-purple-50 dark:hover:bg-slate-800 transition",
										title: "Edit Data Guru"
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
										onClick: ($event) => resetPassword(tc),
										class: "p-1.5 rounded-lg text-gray-500 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-slate-800 transition",
										title: "Reset Password Akun Guru"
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
										onClick: ($event) => deleteTeacher(tc),
										class: "p-1.5 rounded-lg text-gray-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-slate-800 transition",
										title: "Hapus Guru"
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
						}), 128)), __props.teachers.data.length === 0 ? (openBlock(), createBlock("tr", { key: 0 }, [createVNode("td", {
							colspan: "6",
							class: "py-12 text-center text-gray-500 dark:text-gray-400"
						}, [createVNode("p", { class: "text-sm font-bold" }, "Belum ada data guru"), createVNode("p", { class: "text-xs text-gray-400 mt-1" }, "Klik tombol \"+ Tambah Guru Baru\" untuk menambahkan tenaga pendidik.")])])) : createCommentVNode("", true)])])]), __props.teachers.links && __props.teachers.links.length > 3 ? (openBlock(), createBlock("div", {
							key: 0,
							class: "p-4 border-t border-gray-200 dark:border-slate-800 flex items-center justify-between text-xs"
						}, [createVNode("span", { class: "text-gray-500 dark:text-gray-400" }, " Menampilkan " + toDisplayString(__props.teachers.from || 0) + " - " + toDisplayString(__props.teachers.to || 0) + " dari " + toDisplayString(__props.teachers.total) + " guru ", 1), createVNode("div", { class: "flex gap-1" }, [(openBlock(true), createBlock(Fragment, null, renderList(__props.teachers.links, (link, i) => {
							return openBlock(), createBlock(unref(Link), {
								key: i,
								href: link.url || "#",
								innerHTML: link.label,
								class: [
									"px-3 py-1 rounded-lg transition",
									link.active ? "bg-purple-600 text-white font-bold" : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800",
									!link.url ? "opacity-40 pointer-events-none" : ""
								]
							}, null, 8, [
								"href",
								"innerHTML",
								"class"
							]);
						}), 128))])])) : createCommentVNode("", true)]),
						isModalOpen.value ? (openBlock(), createBlock("div", {
							key: 3,
							class: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm transition-opacity"
						}, [createVNode("div", { class: "relative w-full max-w-xl rounded-3xl bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 shadow-2xl overflow-hidden p-6 sm:p-8 max-h-[90vh] overflow-y-auto" }, [createVNode("div", { class: "flex items-center justify-between mb-6 pb-4 border-b border-gray-200 dark:border-slate-800" }, [createVNode("div", null, [createVNode("h3", { class: "text-lg font-black text-gray-900 dark:text-white" }, toDisplayString(isEditing.value ? "Edit Data Guru" : "Tambah Guru Baru"), 1), createVNode("p", { class: "text-xs text-gray-500 dark:text-gray-400 mt-0.5" }, " Lengkapi biodata guru pengajar, NIP, kontak, dan akun login SIAKAD & LMS. ")]), createVNode("button", {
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
								createVNode("label", { class: "block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 mb-1" }, " Nama Lengkap & Gelar * "),
								withDirectives(createVNode("input", {
									type: "text",
									"onUpdate:modelValue": ($event) => unref(form).full_name = $event,
									required: "",
									placeholder: "Contoh: Ahmad Fauzi, S.Kom, M.T.",
									class: "w-full rounded-xl border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white text-xs py-2.5 px-3 focus:ring-2 focus:ring-purple-500"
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
									placeholder: "guru@sekolah.sch.id",
									class: "w-full rounded-xl border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white text-xs py-2.5 px-3 focus:ring-2 focus:ring-purple-500"
								}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(form).email]]),
								unref(form).errors.email ? (openBlock(), createBlock("span", {
									key: 0,
									class: "text-[11px] text-rose-500 mt-1 block"
								}, toDisplayString(unref(form).errors.email), 1)) : createCommentVNode("", true)
							]),
							createVNode("div", null, [createVNode("label", { class: "block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 mb-1" }, " Kata Sandi " + toDisplayString(isEditing.value ? "(Kosongkan jika tidak diubah)" : "(Default: guru123)"), 1), withDirectives(createVNode("input", {
								type: "text",
								"onUpdate:modelValue": ($event) => unref(form).password = $event,
								placeholder: isEditing.value ? "Biarkan kosong jika tetap" : "guru123",
								class: "w-full rounded-xl border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white text-xs py-2.5 px-3 focus:ring-2 focus:ring-purple-500"
							}, null, 8, ["onUpdate:modelValue", "placeholder"]), [[vModelText, unref(form).password]])]),
							createVNode("div", null, [createVNode("label", { class: "block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 mb-1" }, " NIP (Nomor Induk Pegawai) "), withDirectives(createVNode("input", {
								type: "text",
								"onUpdate:modelValue": ($event) => unref(form).nip = $event,
								placeholder: "Contoh: 198507122010011005",
								class: "w-full rounded-xl border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white text-xs py-2.5 px-3 focus:ring-2 focus:ring-purple-500"
							}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(form).nip]])]),
							createVNode("div", null, [createVNode("label", { class: "block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 mb-1" }, " NUPTK "), withDirectives(createVNode("input", {
								type: "text",
								"onUpdate:modelValue": ($event) => unref(form).nuptk = $event,
								placeholder: "Contoh: 9876543210123456",
								class: "w-full rounded-xl border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white text-xs py-2.5 px-3 focus:ring-2 focus:ring-purple-500"
							}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(form).nuptk]])]),
							createVNode("div", null, [createVNode("label", { class: "block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 mb-1" }, " Jenis Kelamin * "), createVNode("div", { class: "flex gap-4 pt-1" }, [createVNode("label", { class: "inline-flex items-center gap-2 text-xs font-semibold text-gray-700 dark:text-gray-300" }, [withDirectives(createVNode("input", {
								type: "radio",
								"onUpdate:modelValue": ($event) => unref(form).gender = $event,
								value: "L",
								class: "text-purple-600 focus:ring-purple-500"
							}, null, 8, ["onUpdate:modelValue"]), [[vModelRadio, unref(form).gender]]), createTextVNode(" Laki-laki ")]), createVNode("label", { class: "inline-flex items-center gap-2 text-xs font-semibold text-gray-700 dark:text-gray-300" }, [withDirectives(createVNode("input", {
								type: "radio",
								"onUpdate:modelValue": ($event) => unref(form).gender = $event,
								value: "P",
								class: "text-purple-600 focus:ring-purple-500"
							}, null, 8, ["onUpdate:modelValue"]), [[vModelRadio, unref(form).gender]]), createTextVNode(" Perempuan ")])])]),
							createVNode("div", null, [createVNode("label", { class: "block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 mb-1" }, " No WhatsApp / HP "), withDirectives(createVNode("input", {
								type: "text",
								"onUpdate:modelValue": ($event) => unref(form).phone_wa = $event,
								placeholder: "Contoh: 081234567890",
								class: "w-full rounded-xl border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white text-xs py-2.5 px-3 focus:ring-2 focus:ring-purple-500"
							}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(form).phone_wa]])]),
							createVNode("div", { class: "sm:col-span-2" }, [createVNode("label", { class: "block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 mb-1" }, " Alamat Domisili "), withDirectives(createVNode("input", {
								type: "text",
								"onUpdate:modelValue": ($event) => unref(form).address = $event,
								placeholder: "Jl. Pahlawan No. 45...",
								class: "w-full rounded-xl border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white text-xs py-2.5 px-3 focus:ring-2 focus:ring-purple-500"
							}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(form).address]])])
						]), createVNode("div", { class: "pt-4 mt-6 border-t border-gray-200 dark:border-slate-800 flex justify-end gap-3" }, [createVNode("button", {
							type: "button",
							onClick: ($event) => isModalOpen.value = false,
							class: "px-4 py-2.5 rounded-xl text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-800 font-semibold text-xs transition"
						}, " Batal ", 8, ["onClick"]), createVNode("button", {
							type: "submit",
							disabled: unref(form).processing,
							class: "px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-md shadow-purple-600/30 transition disabled:opacity-50"
						}, toDisplayString(unref(form).processing ? "Menyimpan..." : isEditing.value ? "Simpan Perubahan" : "Tambah Guru"), 9, ["disabled"])])], 32)])])) : createCommentVNode("", true),
						isCredentialModalOpen.value && activeCredential.value ? (openBlock(), createBlock("div", {
							key: 4,
							class: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm transition-opacity"
						}, [createVNode("div", { class: "relative w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 shadow-2xl overflow-hidden p-6 sm:p-8 text-center" }, [
							createVNode("div", { class: "w-16 h-16 rounded-3xl bg-purple-500/10 text-purple-500 mx-auto flex items-center justify-center mb-4 border border-purple-500/20" }, [(openBlock(), createBlock("svg", {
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
							createVNode("h3", { class: "text-lg font-black text-gray-900 dark:text-white" }, " Akun Login Guru Siap! "),
							createVNode("p", { class: "text-xs text-gray-500 dark:text-gray-400 mt-1" }, [
								createTextVNode(" Kredensial login SIAKAD & LMS untuk guru "),
								createVNode("strong", null, toDisplayString(activeCredential.value.name), 1),
								createTextVNode(" telah siap digunakan. ")
							]),
							createVNode("div", { class: "mt-5 p-4 rounded-2xl bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-left space-y-2 font-mono text-xs" }, [createVNode("div", { class: "flex justify-between" }, [createVNode("span", { class: "text-gray-400" }, "Email:"), createVNode("span", { class: "font-bold text-purple-600 dark:text-purple-400" }, toDisplayString(activeCredential.value.email), 1)]), createVNode("div", { class: "flex justify-between" }, [createVNode("span", { class: "text-gray-400" }, "Password:"), createVNode("span", { class: "font-bold text-emerald-600 dark:text-emerald-400" }, toDisplayString(activeCredential.value.password), 1)])]),
							createVNode("div", { class: "mt-6 flex flex-col gap-2" }, [createVNode("button", {
								onClick: copyCredential,
								class: "w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-md shadow-purple-600/30 transition flex items-center justify-center gap-2"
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
					]), createVNode(_sfc_main$2, {
						show: isImportModalOpen.value,
						title: "Import Massal Data Guru & PTK",
						description: "Unggah daftar guru dari berkas Excel (.xlsx) atau CSV.",
						"template-url": _ctx.route("academic.teachers.template"),
						"import-url": _ctx.route("academic.teachers.import"),
						"sample-columns": [
							"full_name",
							"email",
							"gender",
							"nip",
							"nuptk",
							"phone_wa",
							"address",
							"password"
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
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Academic/Teachers/Index.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
