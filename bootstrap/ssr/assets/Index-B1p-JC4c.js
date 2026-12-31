import { Fragment, createBlock, createCommentVNode, createTextVNode, createVNode, openBlock, ref, renderList, toDisplayString, unref, useSSRContext, vModelSelect, vModelText, withCtx, withDirectives, withKeys, withModifiers } from "vue";
import { ssrIncludeBooleanAttr, ssrInterpolate, ssrLooseContain, ssrLooseEqual, ssrRenderAttr, ssrRenderClass, ssrRenderComponent, ssrRenderList } from "vue/server-renderer";
import { Head, router, useForm } from "@inertiajs/vue3";
import { t as _sfc_main$1 } from "./AuthenticatedLayout-BjtEgjPw.js";
// resources/js/Pages/Central/Tenants/Index.vue
var _sfc_main = {
	__name: "Index",
	__ssrInlineRender: true,
	props: {
		tenants: Object,
		plans: {
			type: Array,
			default: () => []
		},
		centralDomain: {
			type: String,
			default: "localhost"
		},
		vpsIp: {
			type: String,
			default: "38.47.176.199"
		},
		filters: Object,
		stats: Object,
		flash: Object
	},
	setup(__props) {
		const props = __props;
		const menus = [
			{
				label: "Sekolah Mitra (Tenants)",
				route: "central.tenants.index",
				icon: "database"
			},
			{
				label: "Paket Langganan SaaS",
				route: "central.plans.index",
				icon: "rectangle-stack"
			},
			{
				label: "Tagihan SaaS (Invoices)",
				route: "central.invoices.index",
				icon: "credit-card"
			},
			{
				label: "Sistem & Maintenance",
				route: "central.maintenance.index",
				icon: "cog"
			},
			{
				label: "Dashboard Operasional",
				route: "dashboard",
				icon: "home"
			}
		];
		const searchQuery = ref(props.filters.search || "");
		const handleSearch = () => {
			router.get(route("central.tenants.index"), { search: searchQuery.value }, {
				preserveState: true,
				replace: true
			});
		};
		const showCreateModal = ref(false);
		const showEditModal = ref(false);
		const showDomainModal = ref(false);
		const showCredsModal = ref(!!props.flash?.credentials);
		const activeCredentials = ref(props.flash?.credentials || null);
		const selectedTenant = ref(null);
		const copySuccess = ref(false);
		const createForm = useForm({
			school_name: "",
			npsn: "",
			subdomain: "",
			admin_name: "",
			admin_email: "",
			admin_phone: "",
			trial_days: 14,
			plan_id: "",
			subscription_status: "trial"
		});
		const editForm = useForm({
			school_name: "",
			admin_name: "",
			admin_phone: "",
			trial_ends_at: "",
			plan_id: "",
			subscription_status: "trial",
			ends_at: ""
		});
		const domainForm = useForm({ domain: "" });
		const openDomainModal = (tenant) => {
			selectedTenant.value = tenant;
			domainForm.reset();
			domainForm.clearErrors();
			showDomainModal.value = true;
		};
		const submitAddDomain = () => {
			if (!selectedTenant.value) return;
			domainForm.post(route("central.tenants.domains.store", selectedTenant.value.id), {
				preserveScroll: true,
				onSuccess: () => {
					domainForm.reset();
					const updated = (props.tenants?.data || []).find((t) => t.id === selectedTenant.value.id);
					if (updated) selectedTenant.value = updated;
				}
			});
		};
		const triggerDeleteDomain = (dom) => {
			if (!selectedTenant.value) return;
			if (confirm(`Lepas domain "${dom.domain}" dari sekolah ini?`)) router.delete(route("central.tenants.domains.destroy", [selectedTenant.value.id, dom.id]), {
				preserveScroll: true,
				onSuccess: () => {
					const updated = (props.tenants?.data || []).find((t) => t.id === selectedTenant.value.id);
					if (updated) selectedTenant.value = updated;
				}
			});
		};
		const submitCreate = () => {
			createForm.post(route("central.tenants.store"), { onSuccess: (page) => {
				showCreateModal.value = false;
				createForm.reset();
				if (page.props.flash?.credentials) {
					activeCredentials.value = page.props.flash.credentials;
					showCredsModal.value = true;
				}
			} });
		};
		const openEditModal = (tenant) => {
			selectedTenant.value = tenant;
			editForm.school_name = tenant.school_name;
			editForm.admin_name = tenant.admin_name;
			editForm.admin_phone = tenant.admin_phone || "";
			editForm.trial_ends_at = tenant.trial_ends_at ? tenant.trial_ends_at.substring(0, 10) : "";
			editForm.plan_id = tenant.active_subscription?.plan_id || tenant.plan_id || "";
			editForm.subscription_status = tenant.active_subscription?.status || "trial";
			editForm.ends_at = tenant.active_subscription?.ends_at ? tenant.active_subscription.ends_at.substring(0, 10) : tenant.trial_ends_at ? tenant.trial_ends_at.substring(0, 10) : "";
			showEditModal.value = true;
		};
		const submitEdit = () => {
			if (!selectedTenant.value) return;
			editForm.put(route("central.tenants.update", selectedTenant.value.id), { onSuccess: () => {
				showEditModal.value = false;
			} });
		};
		const openCredentialsModal = (tenant) => {
			activeCredentials.value = {
				school_name: tenant.school_name,
				npsn: tenant.npsn,
				admin_name: tenant.admin_name,
				admin_email: tenant.admin_email,
				admin_password: "(Gunakan Sinkron Akun jika lupa sandi)",
				subdomain: tenant.domains && tenant.domains[0] ? tenant.domains[0].domain : "-",
				login_url: window.location.origin + "/login"
			};
			showCredsModal.value = true;
		};
		const triggerSyncAdmin = (tenant) => {
			if (confirm(`Sinkronkan akun administrator untuk sekolah "${tenant.school_name}"? Password baru akan digenerate otomatis.`)) router.post(route("central.tenants.sync-admin", tenant.id), {}, { onSuccess: (page) => {
				if (page.props.flash?.credentials) {
					activeCredentials.value = page.props.flash.credentials;
					showCredsModal.value = true;
				}
			} });
		};
		const triggerDelete = (tenant) => {
			if (confirm(`Apakah Anda yakin ingin menghapus sekolah "${tenant.school_name}"? Aksi ini akan mencabut seluruh domain dan data terkait.`)) router.delete(route("central.tenants.destroy", tenant.id));
		};
		const copyToClipboard = (text) => {
			navigator.clipboard.writeText(text);
			copySuccess.value = true;
			setTimeout(() => {
				copySuccess.value = false;
			}, 2e3);
		};
		const formatDate = (dateStr) => {
			if (!dateStr) return "-";
			return new Date(dateStr).toLocaleDateString("id-ID", {
				day: "2-digit",
				month: "short",
				year: "numeric"
			});
		};
		const isTrialActive = (dateStr) => {
			if (!dateStr) return false;
			return new Date(dateStr) > /* @__PURE__ */ new Date();
		};
		const subscriptionBadge = (tenant) => {
			const sub = tenant.active_subscription;
			if (sub) {
				const expDate = sub.status === "trial" ? sub.trial_ends_at || sub.ends_at : sub.ends_at;
				const stillValid = sub.status === "active" ? !expDate || isTrialActive(expDate) : sub.status === "trial" && isTrialActive(expDate);
				const label = sub.status === "active" && stillValid ? "AKTIF" : sub.status === "trial" && stillValid ? "TRIAL" : sub.status.toUpperCase();
				return {
					planName: sub.plan?.name || "Paket Kustom",
					label,
					valid: stillValid,
					dateText: expDate ? formatDate(expDate) : "Tanpa Batas"
				};
			}
			return {
				planName: tenant.plan_id ? `Plan #${tenant.plan_id}` : "Belum Diset",
				label: tenant.trial_ends_at ? isTrialActive(tenant.trial_ends_at) ? "TRIAL" : "BERAKHIR" : "BEBAS",
				valid: !tenant.trial_ends_at || isTrialActive(tenant.trial_ends_at),
				dateText: tenant.trial_ends_at ? formatDate(tenant.trial_ends_at) : "-"
			};
		};
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push(ssrRenderComponent(unref(Head), { title: "Manajemen Sekolah Mitra (Tenants) - Central SaaS" }, null, _parent));
			_push(ssrRenderComponent(_sfc_main$1, {
				menus,
				"section-title": "SaaS Platform Central"
			}, {
				header: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`<div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"${_scopeId}><div${_scopeId}><h1 class="text-xl font-black text-slate-800 dark:text-white tracking-wide"${_scopeId}> Mitra Sekolah (Tenants) </h1><p class="text-xs text-slate-500 dark:text-slate-400 mt-1"${_scopeId}> Pusat kendali multi-sekolah, pendaftaran instan, provisioning domain, dan lisensi SaaS. </p></div><div${_scopeId}><button class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-lg shadow-indigo-600/20 transition-all"${_scopeId}><svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"${_scopeId}></path></svg> Daftarkan Sekolah Baru </button></div></div>`);
					else return [createVNode("div", { class: "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4" }, [createVNode("div", null, [createVNode("h1", { class: "text-xl font-black text-slate-800 dark:text-white tracking-wide" }, " Mitra Sekolah (Tenants) "), createVNode("p", { class: "text-xs text-slate-500 dark:text-slate-400 mt-1" }, " Pusat kendali multi-sekolah, pendaftaran instan, provisioning domain, dan lisensi SaaS. ")]), createVNode("div", null, [createVNode("button", {
						onClick: ($event) => showCreateModal.value = true,
						class: "inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-lg shadow-indigo-600/20 transition-all"
					}, [(openBlock(), createBlock("svg", {
						class: "w-4 h-4",
						fill: "none",
						viewBox: "0 0 24 24",
						stroke: "currentColor"
					}, [createVNode("path", {
						"stroke-linecap": "round",
						"stroke-linejoin": "round",
						"stroke-width": "2",
						d: "M12 4v16m8-8H4"
					})])), createTextVNode(" Daftarkan Sekolah Baru ")], 8, ["onClick"])])])];
				}),
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(`<div class="p-6 space-y-6"${_scopeId}><div class="grid grid-cols-1 sm:grid-cols-3 gap-5"${_scopeId}><div class="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-200 dark:border-slate-700/60 shadow-sm"${_scopeId}><div class="flex items-center justify-between"${_scopeId}><div${_scopeId}><span class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block"${_scopeId}>Total Mitra Sekolah</span><span class="text-3xl font-black text-slate-900 dark:text-white mt-1 block"${_scopeId}>${ssrInterpolate(__props.stats.total_tenants)}</span></div><div class="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 flex items-center justify-center text-indigo-600 dark:text-indigo-400"${_scopeId}><svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"${_scopeId}></path></svg></div></div></div><div class="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-200 dark:border-slate-700/60 shadow-sm"${_scopeId}><div class="flex items-center justify-between"${_scopeId}><div${_scopeId}><span class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block"${_scopeId}>Masa Trial Aktif</span><span class="text-3xl font-black text-emerald-600 dark:text-emerald-400 mt-1 block"${_scopeId}>${ssrInterpolate(__props.stats.active_trials)}</span></div><div class="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 flex items-center justify-center text-emerald-600 dark:text-emerald-400"${_scopeId}><svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"${_scopeId}></path></svg></div></div></div><div class="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-200 dark:border-slate-700/60 shadow-sm"${_scopeId}><div class="flex items-center justify-between"${_scopeId}><div${_scopeId}><span class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block"${_scopeId}>Trial Berakhir / Expired</span><span class="text-3xl font-black text-amber-600 dark:text-amber-400 mt-1 block"${_scopeId}>${ssrInterpolate(__props.stats.expired_trials)}</span></div><div class="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950/50 flex items-center justify-center text-amber-600 dark:text-amber-400"${_scopeId}><svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"${_scopeId}></path></svg></div></div></div></div><div class="flex items-center justify-between gap-4 bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-200 dark:border-slate-700/60 shadow-sm"${_scopeId}><div class="relative flex-1 max-w-md"${_scopeId}><input${ssrRenderAttr("value", searchQuery.value)} type="text" placeholder="Cari nama sekolah, NPSN, atau email admin..." class="w-full pl-10 pr-4 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"${_scopeId}><svg class="w-4 h-4 absolute left-3.5 top-3 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"${_scopeId}></path></svg></div><button class="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 text-xs font-semibold transition"${_scopeId}> Filter </button></div><div class="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700/60 shadow-sm overflow-hidden"${_scopeId}><div class="overflow-x-auto"${_scopeId}><table class="w-full text-left border-collapse"${_scopeId}><thead${_scopeId}><tr class="border-b border-slate-200 dark:border-slate-700/80 bg-slate-50/75 dark:bg-slate-900/40 text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider"${_scopeId}><th class="py-3.5 px-4"${_scopeId}>Instansi Sekolah</th><th class="py-3.5 px-4"${_scopeId}>Subdomain / URL</th><th class="py-3.5 px-4"${_scopeId}>Penanggung Jawab</th><th class="py-3.5 px-4"${_scopeId}>Kontak Admin</th><th class="py-3.5 px-4"${_scopeId}>Paket &amp; Langganan</th><th class="py-3.5 px-4 text-center"${_scopeId}>Aksi Cepat</th></tr></thead><tbody class="divide-y divide-slate-100 dark:divide-slate-700/50 text-xs"${_scopeId}><!--[-->`);
						ssrRenderList(__props.tenants.data, (tenant) => {
							_push(`<tr class="hover:bg-slate-50/50 dark:hover:bg-slate-700/30 transition-colors"${_scopeId}><td class="py-3.5 px-4"${_scopeId}><div class="font-bold text-slate-900 dark:text-white"${_scopeId}>${ssrInterpolate(tenant.school_name)}</div><div class="text-[11px] text-indigo-600 dark:text-indigo-400 font-mono mt-0.5"${_scopeId}> NPSN: ${ssrInterpolate(tenant.npsn)}</div></td><td class="py-3.5 px-4"${_scopeId}><div class="flex flex-col gap-1 items-start"${_scopeId}><!--[-->`);
							ssrRenderList(tenant.domains || [], (dom) => {
								_push(`<a${ssrRenderAttr("href", "https://" + dom.domain)} target="_blank" class="inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-mono font-medium bg-slate-100 dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 border border-slate-200 dark:border-slate-700 hover:underline"${_scopeId}>${ssrInterpolate(dom.domain)}</a>`);
							});
							_push(`<!--]-->`);
							if (!tenant.domains || tenant.domains.length === 0) _push(`<span class="text-slate-400"${_scopeId}>-</span>`);
							else _push(`<!---->`);
							_push(`</div></td><td class="py-3.5 px-4 font-medium text-slate-800 dark:text-slate-200"${_scopeId}>${ssrInterpolate(tenant.admin_name)}</td><td class="py-3.5 px-4"${_scopeId}><div class="text-slate-700 dark:text-slate-300"${_scopeId}>${ssrInterpolate(tenant.admin_email)}</div><div class="text-[11px] text-slate-400 mt-0.5"${_scopeId}>${ssrInterpolate(tenant.admin_phone || "-")}</div></td><td class="py-3.5 px-4"${_scopeId}><div class="font-bold text-slate-800 dark:text-slate-100 text-[11px] mb-1"${_scopeId}>${ssrInterpolate(subscriptionBadge(tenant).planName)}</div><div class="flex flex-wrap items-center gap-1.5"${_scopeId}><span class="${ssrRenderClass(["inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider", subscriptionBadge(tenant).valid ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300" : "bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300"])}"${_scopeId}>${ssrInterpolate(subscriptionBadge(tenant).label)}</span><span class="text-[11px] text-slate-500 dark:text-slate-400"${_scopeId}> s.d ${ssrInterpolate(subscriptionBadge(tenant).dateText)}</span></div></td><td class="py-3.5 px-4 text-center"${_scopeId}><div class="inline-flex items-center gap-1.5"${_scopeId}><button title="Lihat Kredensial" class="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition"${_scopeId}><svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"${_scopeId}></path></svg></button><button title="Sinkron / Reset Akun Admin" class="p-1.5 rounded-lg text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/40 transition"${_scopeId}><svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"${_scopeId}></path></svg></button><button title="Kelola Custom Domain" class="p-1.5 rounded-lg text-sky-600 hover:bg-sky-50 dark:hover:bg-sky-950/40 transition"${_scopeId}><svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"${_scopeId}></path></svg></button><button title="Edit Info Sekolah" class="p-1.5 rounded-lg text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 transition"${_scopeId}><svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"${_scopeId}></path></svg></button><button title="Hapus Sekolah" class="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"${_scopeId}><svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"${_scopeId}></path></svg></button></div></td></tr>`);
						});
						_push(`<!--]-->`);
						if (!__props.tenants.data || __props.tenants.data.length === 0) _push(`<tr${_scopeId}><td colspan="6" class="py-8 text-center text-slate-400"${_scopeId}> Belum ada data sekolah yang terdaftar. </td></tr>`);
						else _push(`<!---->`);
						_push(`</tbody></table></div></div></div>`);
						if (showCreateModal.value) {
							_push(`<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"${_scopeId}><div class="bg-white dark:bg-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-700 space-y-4"${_scopeId}><div class="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-3"${_scopeId}><h3 class="text-sm font-bold text-slate-900 dark:text-white"${_scopeId}>Pendaftaran Sekolah Baru</h3><button class="text-slate-400 hover:text-slate-500"${_scopeId}><svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"${_scopeId}></path></svg></button></div><form class="space-y-3.5 text-xs"${_scopeId}><div${_scopeId}><label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1"${_scopeId}>Nama Resmi Sekolah</label><input${ssrRenderAttr("value", unref(createForm).school_name)} required type="text" placeholder="Contoh: SMA Negeri 1 Bangsa" class="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white focus:ring-2 focus:ring-indigo-500"${_scopeId}>`);
							if (unref(createForm).errors.school_name) _push(`<span class="text-rose-500 text-[11px] mt-0.5"${_scopeId}>${ssrInterpolate(unref(createForm).errors.school_name)}</span>`);
							else _push(`<!---->`);
							_push(`</div><div class="grid grid-cols-2 gap-3"${_scopeId}><div${_scopeId}><label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1"${_scopeId}>NPSN</label><input${ssrRenderAttr("value", unref(createForm).npsn)} required type="text" placeholder="8 digit NPSN" class="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white focus:ring-2 focus:ring-indigo-500"${_scopeId}>`);
							if (unref(createForm).errors.npsn) _push(`<span class="text-rose-500 text-[11px] mt-0.5"${_scopeId}>${ssrInterpolate(unref(createForm).errors.npsn)}</span>`);
							else _push(`<!---->`);
							_push(`</div><div${_scopeId}><label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1"${_scopeId}>Subdomain</label><div class="flex items-center"${_scopeId}><input${ssrRenderAttr("value", unref(createForm).subdomain)} required type="text" placeholder="sman1" class="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white focus:ring-2 focus:ring-indigo-500 font-mono"${_scopeId}></div>`);
							if (unref(createForm).errors.subdomain) _push(`<span class="text-rose-500 text-[11px] mt-0.5"${_scopeId}>${ssrInterpolate(unref(createForm).errors.subdomain)}</span>`);
							else _push(`<!---->`);
							_push(`</div></div><div class="grid grid-cols-2 gap-3"${_scopeId}><div${_scopeId}><label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1"${_scopeId}>Nama PIC / Admin</label><input${ssrRenderAttr("value", unref(createForm).admin_name)} required type="text" placeholder="Budi Santoso, S.Kom" class="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white focus:ring-2 focus:ring-indigo-500"${_scopeId}>`);
							if (unref(createForm).errors.admin_name) _push(`<span class="text-rose-500 text-[11px] mt-0.5"${_scopeId}>${ssrInterpolate(unref(createForm).errors.admin_name)}</span>`);
							else _push(`<!---->`);
							_push(`</div><div${_scopeId}><label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1"${_scopeId}>No. WhatsApp PIC</label><input${ssrRenderAttr("value", unref(createForm).admin_phone)} type="text" placeholder="081234567890" class="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white focus:ring-2 focus:ring-indigo-500"${_scopeId}></div></div><div class="grid grid-cols-2 gap-3"${_scopeId}><div${_scopeId}><label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1"${_scopeId}>Email Login Admin</label><input${ssrRenderAttr("value", unref(createForm).admin_email)} required type="email" placeholder="admin@sman1.sch.id" class="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white focus:ring-2 focus:ring-indigo-500"${_scopeId}>`);
							if (unref(createForm).errors.admin_email) _push(`<span class="text-rose-500 text-[11px] mt-0.5"${_scopeId}>${ssrInterpolate(unref(createForm).errors.admin_email)}</span>`);
							else _push(`<!---->`);
							_push(`</div><div${_scopeId}><label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1"${_scopeId}>Paket Langganan</label><select class="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white"${_scopeId}><option value=""${ssrIncludeBooleanAttr(Array.isArray(unref(createForm).plan_id) ? ssrLooseContain(unref(createForm).plan_id, "") : ssrLooseEqual(unref(createForm).plan_id, "")) ? " selected" : ""}${_scopeId}>Otomatis (Paket Awal Aktif)</option><!--[-->`);
							ssrRenderList(__props.plans, (plan) => {
								_push(`<option${ssrRenderAttr("value", plan.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(createForm).plan_id) ? ssrLooseContain(unref(createForm).plan_id, plan.id) : ssrLooseEqual(unref(createForm).plan_id, plan.id)) ? " selected" : ""}${_scopeId}>${ssrInterpolate(plan.name)} (${ssrInterpolate(plan.max_students)} siswa / ${ssrInterpolate(plan.max_teachers)} guru) </option>`);
							});
							_push(`<!--]--></select></div><div class="grid grid-cols-2 gap-3"${_scopeId}><div${_scopeId}><label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1"${_scopeId}>Status Awal</label><select class="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white"${_scopeId}><option value="trial"${ssrIncludeBooleanAttr(Array.isArray(unref(createForm).subscription_status) ? ssrLooseContain(unref(createForm).subscription_status, "trial") : ssrLooseEqual(unref(createForm).subscription_status, "trial")) ? " selected" : ""}${_scopeId}>Free Trial</option><option value="active"${ssrIncludeBooleanAttr(Array.isArray(unref(createForm).subscription_status) ? ssrLooseContain(unref(createForm).subscription_status, "active") : ssrLooseEqual(unref(createForm).subscription_status, "active")) ? " selected" : ""}${_scopeId}>Aktif Berbayar</option></select></div><div${_scopeId}><label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1"${_scopeId}>Durasi (Hari)</label><input${ssrRenderAttr("value", unref(createForm).trial_days)} type="number" min="1" class="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white focus:ring-2 focus:ring-indigo-500"${_scopeId}></div></div></div><div class="pt-3 flex justify-end gap-2 border-t border-slate-200 dark:border-slate-700"${_scopeId}><button type="button" class="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold"${_scopeId}> Batal </button><button type="submit"${ssrIncludeBooleanAttr(unref(createForm).processing) ? " disabled" : ""} class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold disabled:opacity-50"${_scopeId}>${ssrInterpolate(unref(createForm).processing ? "Memproses..." : "Daftarkan & Generate Kredensial")}</button></div></form></div></div>`);
						} else _push(`<!---->`);
						if (showEditModal.value) {
							_push(`<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"${_scopeId}><div class="bg-white dark:bg-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-700 space-y-4"${_scopeId}><div class="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-3"${_scopeId}><h3 class="text-sm font-bold text-slate-900 dark:text-white"${_scopeId}>Perbarui Data Sekolah</h3><button class="text-slate-400 hover:text-slate-500"${_scopeId}><svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"${_scopeId}></path></svg></button></div><form class="space-y-3.5 text-xs"${_scopeId}><div${_scopeId}><label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1"${_scopeId}>Nama Resmi Sekolah</label><input${ssrRenderAttr("value", unref(editForm).school_name)} required type="text" class="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white"${_scopeId}></div><div${_scopeId}><label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1"${_scopeId}>Nama PIC Admin</label><input${ssrRenderAttr("value", unref(editForm).admin_name)} required type="text" class="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white"${_scopeId}></div><div${_scopeId}><label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1"${_scopeId}>Nomor Kontak / WhatsApp</label><input${ssrRenderAttr("value", unref(editForm).admin_phone)} type="text" class="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white"${_scopeId}></div><div class="grid grid-cols-2 gap-3"${_scopeId}><div${_scopeId}><label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1"${_scopeId}>Paket Langganan</label><select class="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white"${_scopeId}><option value=""${ssrIncludeBooleanAttr(Array.isArray(unref(editForm).plan_id) ? ssrLooseContain(unref(editForm).plan_id, "") : ssrLooseEqual(unref(editForm).plan_id, "")) ? " selected" : ""}${_scopeId}>-- Pilih Paket --</option><!--[-->`);
							ssrRenderList(__props.plans, (plan) => {
								_push(`<option${ssrRenderAttr("value", plan.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(editForm).plan_id) ? ssrLooseContain(unref(editForm).plan_id, plan.id) : ssrLooseEqual(unref(editForm).plan_id, plan.id)) ? " selected" : ""}${_scopeId}>${ssrInterpolate(plan.name)} (${ssrInterpolate(plan.max_students)}/${ssrInterpolate(plan.max_teachers)}) </option>`);
							});
							_push(`<!--]--></select></div><div${_scopeId}><label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1"${_scopeId}>Status Langganan</label><select class="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white"${_scopeId}><option value="trial"${ssrIncludeBooleanAttr(Array.isArray(unref(editForm).subscription_status) ? ssrLooseContain(unref(editForm).subscription_status, "trial") : ssrLooseEqual(unref(editForm).subscription_status, "trial")) ? " selected" : ""}${_scopeId}>Trial</option><option value="active"${ssrIncludeBooleanAttr(Array.isArray(unref(editForm).subscription_status) ? ssrLooseContain(unref(editForm).subscription_status, "active") : ssrLooseEqual(unref(editForm).subscription_status, "active")) ? " selected" : ""}${_scopeId}>Aktif</option><option value="past_due"${ssrIncludeBooleanAttr(Array.isArray(unref(editForm).subscription_status) ? ssrLooseContain(unref(editForm).subscription_status, "past_due") : ssrLooseEqual(unref(editForm).subscription_status, "past_due")) ? " selected" : ""}${_scopeId}>Menunggak (Past Due)</option><option value="expired"${ssrIncludeBooleanAttr(Array.isArray(unref(editForm).subscription_status) ? ssrLooseContain(unref(editForm).subscription_status, "expired") : ssrLooseEqual(unref(editForm).subscription_status, "expired")) ? " selected" : ""}${_scopeId}>Berakhir (Expired)</option><option value="cancelled"${ssrIncludeBooleanAttr(Array.isArray(unref(editForm).subscription_status) ? ssrLooseContain(unref(editForm).subscription_status, "cancelled") : ssrLooseEqual(unref(editForm).subscription_status, "cancelled")) ? " selected" : ""}${_scopeId}>Dibatalkan</option></select></div></div><div class="grid grid-cols-2 gap-3"${_scopeId}><div${_scopeId}><label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1"${_scopeId}>Batas Masa Trial</label><input${ssrRenderAttr("value", unref(editForm).trial_ends_at)} type="date" class="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white"${_scopeId}></div><div${_scopeId}><label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1"${_scopeId}>Berlaku Paket s.d</label><input${ssrRenderAttr("value", unref(editForm).ends_at)} type="date" class="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white"${_scopeId}></div></div><div class="pt-3 flex justify-end gap-2 border-t border-slate-200 dark:border-slate-700"${_scopeId}><button type="button" class="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold"${_scopeId}> Batal </button><button type="submit"${ssrIncludeBooleanAttr(unref(editForm).processing) ? " disabled" : ""} class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold"${_scopeId}> Simpan Perubahan </button></div></form></div></div>`);
						} else _push(`<!---->`);
						if (showDomainModal.value && selectedTenant.value) {
							_push(`<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"${_scopeId}><div class="bg-white dark:bg-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-700 space-y-4 text-xs"${_scopeId}><div class="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-3"${_scopeId}><div${_scopeId}><h3 class="text-sm font-bold text-slate-900 dark:text-white"${_scopeId}>Custom Domain Sekolah</h3><p class="text-[11px] text-slate-500 mt-0.5"${_scopeId}>${ssrInterpolate(selectedTenant.value.school_name)}</p></div><button class="text-slate-400 hover:text-slate-500"${_scopeId}><svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"${_scopeId}></path></svg></button></div><div class="space-y-2"${_scopeId}><label class="block font-bold text-slate-700 dark:text-slate-200"${_scopeId}>Domain Aktif Sekolah Ini</label><!--[-->`);
							ssrRenderList(selectedTenant.value.domains || [], (dom) => {
								_push(`<div class="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700"${_scopeId}><span class="font-mono font-semibold text-slate-800 dark:text-slate-200"${_scopeId}>${ssrInterpolate(dom.domain)}</span>`);
								if ((selectedTenant.value.domains || []).length > 1) _push(`<button class="text-rose-600 hover:underline font-semibold"${_scopeId}> Lepas </button>`);
								else _push(`<span class="text-[10px] text-emerald-600 font-bold"${_scopeId}>Domain Utama</span>`);
								_push(`</div>`);
							});
							_push(`<!--]--></div><form class="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-700"${_scopeId}><label class="block font-bold text-slate-700 dark:text-slate-200"${_scopeId}>Tambah Custom Domain Baru</label><div class="flex gap-2"${_scopeId}><input${ssrRenderAttr("value", unref(domainForm).domain)} type="text" required placeholder="contoh: sman1maju.sch.id atau portal.sman1maju.sch.id" class="flex-1 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white font-mono"${_scopeId}><button type="submit"${ssrIncludeBooleanAttr(unref(domainForm).processing) ? " disabled" : ""} class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold disabled:opacity-50"${_scopeId}> Tautkan </button></div>`);
							if (unref(domainForm).errors.domain) _push(`<div class="text-rose-500 text-[11px]"${_scopeId}>${ssrInterpolate(unref(domainForm).errors.domain)}</div>`);
							else _push(`<!---->`);
							_push(`</form><div class="p-3.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/50 text-[11px] text-slate-700 dark:text-slate-300 space-y-1"${_scopeId}><p class="font-bold text-indigo-700 dark:text-indigo-300"${_scopeId}>Panduan Setup DNS Sekolah:</p><p${_scopeId}>1. Minta sekolah mengarahkan <strong${_scopeId}>A Record</strong> domain/subdomain mereka ke IP VPS: <code class="px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 font-bold"${_scopeId}>${ssrInterpolate(__props.vpsIp)}</code> (atau CNAME ke <code class="px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 font-bold"${_scopeId}>${ssrInterpolate(__props.centralDomain)}</code>).</p><p${_scopeId}>2. Tambahkan domain tersebut di panel web server VPS (CloudPanel / Nginx) dan aktifkan SSL Let&#39;s Encrypt agar HTTPS berjalan normal.</p></div></div></div>`);
						} else _push(`<!---->`);
						if (showCredsModal.value && activeCredentials.value) _push(`<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"${_scopeId}><div class="bg-white dark:bg-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-700 space-y-4"${_scopeId}><div class="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-3"${_scopeId}><div class="flex items-center gap-2"${_scopeId}><div class="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center"${_scopeId}><svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"${_scopeId}></path></svg></div><h3 class="text-sm font-bold text-slate-900 dark:text-white"${_scopeId}>Kredensial Akses Administrator</h3></div><button class="text-slate-400 hover:text-slate-500"${_scopeId}><svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"${_scopeId}></path></svg></button></div><div class="space-y-3 bg-slate-50 dark:bg-slate-900/60 p-4 rounded-xl border border-slate-200 dark:border-slate-800 text-xs"${_scopeId}><div${_scopeId}><span class="text-[10px] uppercase font-bold text-slate-400 block"${_scopeId}>Nama Sekolah</span><span class="font-bold text-slate-900 dark:text-white text-sm"${_scopeId}>${ssrInterpolate(activeCredentials.value.school_name)}</span></div><div class="grid grid-cols-2 gap-2"${_scopeId}><div${_scopeId}><span class="text-[10px] uppercase font-bold text-slate-400 block"${_scopeId}>NPSN</span><span class="font-mono text-slate-700 dark:text-slate-300"${_scopeId}>${ssrInterpolate(activeCredentials.value.npsn)}</span></div><div${_scopeId}><span class="text-[10px] uppercase font-bold text-slate-400 block"${_scopeId}>Subdomain</span><span class="font-mono text-indigo-600 dark:text-indigo-400 break-all"${_scopeId}>${ssrInterpolate(activeCredentials.value.subdomain)}</span></div></div><div${_scopeId}><span class="text-[10px] uppercase font-bold text-slate-400 block"${_scopeId}>Email Login PIC</span><span class="font-mono text-slate-900 dark:text-white font-semibold"${_scopeId}>${ssrInterpolate(activeCredentials.value.admin_email)}</span></div><div${_scopeId}><span class="text-[10px] uppercase font-bold text-slate-400 block"${_scopeId}>Kata Sandi Baru</span><div class="flex items-center justify-between gap-2 bg-amber-50 dark:bg-amber-950/40 p-2.5 rounded-lg border border-amber-200 dark:border-amber-800/60 mt-1"${_scopeId}><span class="font-mono text-amber-900 dark:text-amber-300 font-bold select-all"${_scopeId}>${ssrInterpolate(activeCredentials.value.admin_password)}</span><button class="text-[11px] text-amber-700 dark:text-amber-300 font-semibold hover:underline"${_scopeId}>${ssrInterpolate(copySuccess.value ? "Tersalin!" : "Salin")}</button></div></div></div><div class="flex justify-end pt-2"${_scopeId}><button class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition"${_scopeId}> Tutup &amp; Simpan </button></div></div></div>`);
						else _push(`<!---->`);
					} else return [
						createVNode("div", { class: "p-6 space-y-6" }, [
							createVNode("div", { class: "grid grid-cols-1 sm:grid-cols-3 gap-5" }, [
								createVNode("div", { class: "bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-200 dark:border-slate-700/60 shadow-sm" }, [createVNode("div", { class: "flex items-center justify-between" }, [createVNode("div", null, [createVNode("span", { class: "text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block" }, "Total Mitra Sekolah"), createVNode("span", { class: "text-3xl font-black text-slate-900 dark:text-white mt-1 block" }, toDisplayString(__props.stats.total_tenants), 1)]), createVNode("div", { class: "w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 flex items-center justify-center text-indigo-600 dark:text-indigo-400" }, [(openBlock(), createBlock("svg", {
									class: "w-6 h-6",
									fill: "none",
									viewBox: "0 0 24 24",
									stroke: "currentColor"
								}, [createVNode("path", {
									"stroke-linecap": "round",
									"stroke-linejoin": "round",
									"stroke-width": "2",
									d: "M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
								})]))])])]),
								createVNode("div", { class: "bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-200 dark:border-slate-700/60 shadow-sm" }, [createVNode("div", { class: "flex items-center justify-between" }, [createVNode("div", null, [createVNode("span", { class: "text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block" }, "Masa Trial Aktif"), createVNode("span", { class: "text-3xl font-black text-emerald-600 dark:text-emerald-400 mt-1 block" }, toDisplayString(__props.stats.active_trials), 1)]), createVNode("div", { class: "w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 flex items-center justify-center text-emerald-600 dark:text-emerald-400" }, [(openBlock(), createBlock("svg", {
									class: "w-6 h-6",
									fill: "none",
									viewBox: "0 0 24 24",
									stroke: "currentColor"
								}, [createVNode("path", {
									"stroke-linecap": "round",
									"stroke-linejoin": "round",
									"stroke-width": "2",
									d: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
								})]))])])]),
								createVNode("div", { class: "bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-200 dark:border-slate-700/60 shadow-sm" }, [createVNode("div", { class: "flex items-center justify-between" }, [createVNode("div", null, [createVNode("span", { class: "text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block" }, "Trial Berakhir / Expired"), createVNode("span", { class: "text-3xl font-black text-amber-600 dark:text-amber-400 mt-1 block" }, toDisplayString(__props.stats.expired_trials), 1)]), createVNode("div", { class: "w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950/50 flex items-center justify-center text-amber-600 dark:text-amber-400" }, [(openBlock(), createBlock("svg", {
									class: "w-6 h-6",
									fill: "none",
									viewBox: "0 0 24 24",
									stroke: "currentColor"
								}, [createVNode("path", {
									"stroke-linecap": "round",
									"stroke-linejoin": "round",
									"stroke-width": "2",
									d: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
								})]))])])])
							]),
							createVNode("div", { class: "flex items-center justify-between gap-4 bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-200 dark:border-slate-700/60 shadow-sm" }, [createVNode("div", { class: "relative flex-1 max-w-md" }, [withDirectives(createVNode("input", {
								"onUpdate:modelValue": ($event) => searchQuery.value = $event,
								onKeyup: withKeys(handleSearch, ["enter"]),
								type: "text",
								placeholder: "Cari nama sekolah, NPSN, atau email admin...",
								class: "w-full pl-10 pr-4 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
							}, null, 40, ["onUpdate:modelValue"]), [[vModelText, searchQuery.value]]), (openBlock(), createBlock("svg", {
								class: "w-4 h-4 absolute left-3.5 top-3 text-slate-400",
								fill: "none",
								viewBox: "0 0 24 24",
								stroke: "currentColor"
							}, [createVNode("path", {
								"stroke-linecap": "round",
								"stroke-linejoin": "round",
								"stroke-width": "2",
								d: "M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
							})]))]), createVNode("button", {
								onClick: handleSearch,
								class: "px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 text-xs font-semibold transition"
							}, " Filter ")]),
							createVNode("div", { class: "bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700/60 shadow-sm overflow-hidden" }, [createVNode("div", { class: "overflow-x-auto" }, [createVNode("table", { class: "w-full text-left border-collapse" }, [createVNode("thead", null, [createVNode("tr", { class: "border-b border-slate-200 dark:border-slate-700/80 bg-slate-50/75 dark:bg-slate-900/40 text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider" }, [
								createVNode("th", { class: "py-3.5 px-4" }, "Instansi Sekolah"),
								createVNode("th", { class: "py-3.5 px-4" }, "Subdomain / URL"),
								createVNode("th", { class: "py-3.5 px-4" }, "Penanggung Jawab"),
								createVNode("th", { class: "py-3.5 px-4" }, "Kontak Admin"),
								createVNode("th", { class: "py-3.5 px-4" }, "Paket & Langganan"),
								createVNode("th", { class: "py-3.5 px-4 text-center" }, "Aksi Cepat")
							])]), createVNode("tbody", { class: "divide-y divide-slate-100 dark:divide-slate-700/50 text-xs" }, [(openBlock(true), createBlock(Fragment, null, renderList(__props.tenants.data, (tenant) => {
								return openBlock(), createBlock("tr", {
									key: tenant.id,
									class: "hover:bg-slate-50/50 dark:hover:bg-slate-700/30 transition-colors"
								}, [
									createVNode("td", { class: "py-3.5 px-4" }, [createVNode("div", { class: "font-bold text-slate-900 dark:text-white" }, toDisplayString(tenant.school_name), 1), createVNode("div", { class: "text-[11px] text-indigo-600 dark:text-indigo-400 font-mono mt-0.5" }, " NPSN: " + toDisplayString(tenant.npsn), 1)]),
									createVNode("td", { class: "py-3.5 px-4" }, [createVNode("div", { class: "flex flex-col gap-1 items-start" }, [(openBlock(true), createBlock(Fragment, null, renderList(tenant.domains || [], (dom) => {
										return openBlock(), createBlock("a", {
											key: dom.id,
											href: "https://" + dom.domain,
											target: "_blank",
											class: "inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-mono font-medium bg-slate-100 dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 border border-slate-200 dark:border-slate-700 hover:underline"
										}, toDisplayString(dom.domain), 9, ["href"]);
									}), 128)), !tenant.domains || tenant.domains.length === 0 ? (openBlock(), createBlock("span", {
										key: 0,
										class: "text-slate-400"
									}, "-")) : createCommentVNode("", true)])]),
									createVNode("td", { class: "py-3.5 px-4 font-medium text-slate-800 dark:text-slate-200" }, toDisplayString(tenant.admin_name), 1),
									createVNode("td", { class: "py-3.5 px-4" }, [createVNode("div", { class: "text-slate-700 dark:text-slate-300" }, toDisplayString(tenant.admin_email), 1), createVNode("div", { class: "text-[11px] text-slate-400 mt-0.5" }, toDisplayString(tenant.admin_phone || "-"), 1)]),
									createVNode("td", { class: "py-3.5 px-4" }, [createVNode("div", { class: "font-bold text-slate-800 dark:text-slate-100 text-[11px] mb-1" }, toDisplayString(subscriptionBadge(tenant).planName), 1), createVNode("div", { class: "flex flex-wrap items-center gap-1.5" }, [createVNode("span", { class: ["inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider", subscriptionBadge(tenant).valid ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300" : "bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300"] }, toDisplayString(subscriptionBadge(tenant).label), 3), createVNode("span", { class: "text-[11px] text-slate-500 dark:text-slate-400" }, " s.d " + toDisplayString(subscriptionBadge(tenant).dateText), 1)])]),
									createVNode("td", { class: "py-3.5 px-4 text-center" }, [createVNode("div", { class: "inline-flex items-center gap-1.5" }, [
										createVNode("button", {
											onClick: ($event) => openCredentialsModal(tenant),
											title: "Lihat Kredensial",
											class: "p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition"
										}, [(openBlock(), createBlock("svg", {
											class: "w-4 h-4",
											fill: "none",
											viewBox: "0 0 24 24",
											stroke: "currentColor"
										}, [createVNode("path", {
											"stroke-linecap": "round",
											"stroke-linejoin": "round",
											"stroke-width": "2",
											d: "M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"
										})]))], 8, ["onClick"]),
										createVNode("button", {
											onClick: ($event) => triggerSyncAdmin(tenant),
											title: "Sinkron / Reset Akun Admin",
											class: "p-1.5 rounded-lg text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/40 transition"
										}, [(openBlock(), createBlock("svg", {
											class: "w-4 h-4",
											fill: "none",
											viewBox: "0 0 24 24",
											stroke: "currentColor"
										}, [createVNode("path", {
											"stroke-linecap": "round",
											"stroke-linejoin": "round",
											"stroke-width": "2",
											d: "M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
										})]))], 8, ["onClick"]),
										createVNode("button", {
											onClick: ($event) => openDomainModal(tenant),
											title: "Kelola Custom Domain",
											class: "p-1.5 rounded-lg text-sky-600 hover:bg-sky-50 dark:hover:bg-sky-950/40 transition"
										}, [(openBlock(), createBlock("svg", {
											class: "w-4 h-4",
											fill: "none",
											viewBox: "0 0 24 24",
											stroke: "currentColor"
										}, [createVNode("path", {
											"stroke-linecap": "round",
											"stroke-linejoin": "round",
											"stroke-width": "2",
											d: "M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"
										})]))], 8, ["onClick"]),
										createVNode("button", {
											onClick: ($event) => openEditModal(tenant),
											title: "Edit Info Sekolah",
											class: "p-1.5 rounded-lg text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 transition"
										}, [(openBlock(), createBlock("svg", {
											class: "w-4 h-4",
											fill: "none",
											viewBox: "0 0 24 24",
											stroke: "currentColor"
										}, [createVNode("path", {
											"stroke-linecap": "round",
											"stroke-linejoin": "round",
											"stroke-width": "2",
											d: "M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
										})]))], 8, ["onClick"]),
										createVNode("button", {
											onClick: ($event) => triggerDelete(tenant),
											title: "Hapus Sekolah",
											class: "p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
										}, [(openBlock(), createBlock("svg", {
											class: "w-4 h-4",
											fill: "none",
											viewBox: "0 0 24 24",
											stroke: "currentColor"
										}, [createVNode("path", {
											"stroke-linecap": "round",
											"stroke-linejoin": "round",
											"stroke-width": "2",
											d: "M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
										})]))], 8, ["onClick"])
									])])
								]);
							}), 128)), !__props.tenants.data || __props.tenants.data.length === 0 ? (openBlock(), createBlock("tr", { key: 0 }, [createVNode("td", {
								colspan: "6",
								class: "py-8 text-center text-slate-400"
							}, " Belum ada data sekolah yang terdaftar. ")])) : createCommentVNode("", true)])])])])
						]),
						showCreateModal.value ? (openBlock(), createBlock("div", {
							key: 0,
							class: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
						}, [createVNode("div", { class: "bg-white dark:bg-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-700 space-y-4" }, [createVNode("div", { class: "flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-3" }, [createVNode("h3", { class: "text-sm font-bold text-slate-900 dark:text-white" }, "Pendaftaran Sekolah Baru"), createVNode("button", {
							onClick: ($event) => showCreateModal.value = false,
							class: "text-slate-400 hover:text-slate-500"
						}, [(openBlock(), createBlock("svg", {
							class: "w-5 h-5",
							fill: "none",
							viewBox: "0 0 24 24",
							stroke: "currentColor"
						}, [createVNode("path", {
							"stroke-linecap": "round",
							"stroke-linejoin": "round",
							"stroke-width": "2",
							d: "M6 18L18 6M6 6l12 12"
						})]))], 8, ["onClick"])]), createVNode("form", {
							onSubmit: withModifiers(submitCreate, ["prevent"]),
							class: "space-y-3.5 text-xs"
						}, [
							createVNode("div", null, [
								createVNode("label", { class: "block font-semibold text-slate-700 dark:text-slate-300 mb-1" }, "Nama Resmi Sekolah"),
								withDirectives(createVNode("input", {
									"onUpdate:modelValue": ($event) => unref(createForm).school_name = $event,
									required: "",
									type: "text",
									placeholder: "Contoh: SMA Negeri 1 Bangsa",
									class: "w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white focus:ring-2 focus:ring-indigo-500"
								}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(createForm).school_name]]),
								unref(createForm).errors.school_name ? (openBlock(), createBlock("span", {
									key: 0,
									class: "text-rose-500 text-[11px] mt-0.5"
								}, toDisplayString(unref(createForm).errors.school_name), 1)) : createCommentVNode("", true)
							]),
							createVNode("div", { class: "grid grid-cols-2 gap-3" }, [createVNode("div", null, [
								createVNode("label", { class: "block font-semibold text-slate-700 dark:text-slate-300 mb-1" }, "NPSN"),
								withDirectives(createVNode("input", {
									"onUpdate:modelValue": ($event) => unref(createForm).npsn = $event,
									required: "",
									type: "text",
									placeholder: "8 digit NPSN",
									class: "w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white focus:ring-2 focus:ring-indigo-500"
								}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(createForm).npsn]]),
								unref(createForm).errors.npsn ? (openBlock(), createBlock("span", {
									key: 0,
									class: "text-rose-500 text-[11px] mt-0.5"
								}, toDisplayString(unref(createForm).errors.npsn), 1)) : createCommentVNode("", true)
							]), createVNode("div", null, [
								createVNode("label", { class: "block font-semibold text-slate-700 dark:text-slate-300 mb-1" }, "Subdomain"),
								createVNode("div", { class: "flex items-center" }, [withDirectives(createVNode("input", {
									"onUpdate:modelValue": ($event) => unref(createForm).subdomain = $event,
									required: "",
									type: "text",
									placeholder: "sman1",
									class: "w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white focus:ring-2 focus:ring-indigo-500 font-mono"
								}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(createForm).subdomain]])]),
								unref(createForm).errors.subdomain ? (openBlock(), createBlock("span", {
									key: 0,
									class: "text-rose-500 text-[11px] mt-0.5"
								}, toDisplayString(unref(createForm).errors.subdomain), 1)) : createCommentVNode("", true)
							])]),
							createVNode("div", { class: "grid grid-cols-2 gap-3" }, [createVNode("div", null, [
								createVNode("label", { class: "block font-semibold text-slate-700 dark:text-slate-300 mb-1" }, "Nama PIC / Admin"),
								withDirectives(createVNode("input", {
									"onUpdate:modelValue": ($event) => unref(createForm).admin_name = $event,
									required: "",
									type: "text",
									placeholder: "Budi Santoso, S.Kom",
									class: "w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white focus:ring-2 focus:ring-indigo-500"
								}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(createForm).admin_name]]),
								unref(createForm).errors.admin_name ? (openBlock(), createBlock("span", {
									key: 0,
									class: "text-rose-500 text-[11px] mt-0.5"
								}, toDisplayString(unref(createForm).errors.admin_name), 1)) : createCommentVNode("", true)
							]), createVNode("div", null, [createVNode("label", { class: "block font-semibold text-slate-700 dark:text-slate-300 mb-1" }, "No. WhatsApp PIC"), withDirectives(createVNode("input", {
								"onUpdate:modelValue": ($event) => unref(createForm).admin_phone = $event,
								type: "text",
								placeholder: "081234567890",
								class: "w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white focus:ring-2 focus:ring-indigo-500"
							}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(createForm).admin_phone]])])]),
							createVNode("div", { class: "grid grid-cols-2 gap-3" }, [
								createVNode("div", null, [
									createVNode("label", { class: "block font-semibold text-slate-700 dark:text-slate-300 mb-1" }, "Email Login Admin"),
									withDirectives(createVNode("input", {
										"onUpdate:modelValue": ($event) => unref(createForm).admin_email = $event,
										required: "",
										type: "email",
										placeholder: "admin@sman1.sch.id",
										class: "w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white focus:ring-2 focus:ring-indigo-500"
									}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(createForm).admin_email]]),
									unref(createForm).errors.admin_email ? (openBlock(), createBlock("span", {
										key: 0,
										class: "text-rose-500 text-[11px] mt-0.5"
									}, toDisplayString(unref(createForm).errors.admin_email), 1)) : createCommentVNode("", true)
								]),
								createVNode("div", null, [createVNode("label", { class: "block font-semibold text-slate-700 dark:text-slate-300 mb-1" }, "Paket Langganan"), withDirectives(createVNode("select", {
									"onUpdate:modelValue": ($event) => unref(createForm).plan_id = $event,
									class: "w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white"
								}, [createVNode("option", { value: "" }, "Otomatis (Paket Awal Aktif)"), (openBlock(true), createBlock(Fragment, null, renderList(__props.plans, (plan) => {
									return openBlock(), createBlock("option", {
										key: plan.id,
										value: plan.id
									}, toDisplayString(plan.name) + " (" + toDisplayString(plan.max_students) + " siswa / " + toDisplayString(plan.max_teachers) + " guru) ", 9, ["value"]);
								}), 128))], 8, ["onUpdate:modelValue"]), [[vModelSelect, unref(createForm).plan_id]])]),
								createVNode("div", { class: "grid grid-cols-2 gap-3" }, [createVNode("div", null, [createVNode("label", { class: "block font-semibold text-slate-700 dark:text-slate-300 mb-1" }, "Status Awal"), withDirectives(createVNode("select", {
									"onUpdate:modelValue": ($event) => unref(createForm).subscription_status = $event,
									class: "w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white"
								}, [createVNode("option", { value: "trial" }, "Free Trial"), createVNode("option", { value: "active" }, "Aktif Berbayar")], 8, ["onUpdate:modelValue"]), [[vModelSelect, unref(createForm).subscription_status]])]), createVNode("div", null, [createVNode("label", { class: "block font-semibold text-slate-700 dark:text-slate-300 mb-1" }, "Durasi (Hari)"), withDirectives(createVNode("input", {
									"onUpdate:modelValue": ($event) => unref(createForm).trial_days = $event,
									type: "number",
									min: "1",
									class: "w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white focus:ring-2 focus:ring-indigo-500"
								}, null, 8, ["onUpdate:modelValue"]), [[
									vModelText,
									unref(createForm).trial_days,
									void 0,
									{ number: true }
								]])])])
							]),
							createVNode("div", { class: "pt-3 flex justify-end gap-2 border-t border-slate-200 dark:border-slate-700" }, [createVNode("button", {
								type: "button",
								onClick: ($event) => showCreateModal.value = false,
								class: "px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold"
							}, " Batal ", 8, ["onClick"]), createVNode("button", {
								type: "submit",
								disabled: unref(createForm).processing,
								class: "px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold disabled:opacity-50"
							}, toDisplayString(unref(createForm).processing ? "Memproses..." : "Daftarkan & Generate Kredensial"), 9, ["disabled"])])
						], 32)])])) : createCommentVNode("", true),
						showEditModal.value ? (openBlock(), createBlock("div", {
							key: 1,
							class: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
						}, [createVNode("div", { class: "bg-white dark:bg-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-700 space-y-4" }, [createVNode("div", { class: "flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-3" }, [createVNode("h3", { class: "text-sm font-bold text-slate-900 dark:text-white" }, "Perbarui Data Sekolah"), createVNode("button", {
							onClick: ($event) => showEditModal.value = false,
							class: "text-slate-400 hover:text-slate-500"
						}, [(openBlock(), createBlock("svg", {
							class: "w-5 h-5",
							fill: "none",
							viewBox: "0 0 24 24",
							stroke: "currentColor"
						}, [createVNode("path", {
							"stroke-linecap": "round",
							"stroke-linejoin": "round",
							"stroke-width": "2",
							d: "M6 18L18 6M6 6l12 12"
						})]))], 8, ["onClick"])]), createVNode("form", {
							onSubmit: withModifiers(submitEdit, ["prevent"]),
							class: "space-y-3.5 text-xs"
						}, [
							createVNode("div", null, [createVNode("label", { class: "block font-semibold text-slate-700 dark:text-slate-300 mb-1" }, "Nama Resmi Sekolah"), withDirectives(createVNode("input", {
								"onUpdate:modelValue": ($event) => unref(editForm).school_name = $event,
								required: "",
								type: "text",
								class: "w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white"
							}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(editForm).school_name]])]),
							createVNode("div", null, [createVNode("label", { class: "block font-semibold text-slate-700 dark:text-slate-300 mb-1" }, "Nama PIC Admin"), withDirectives(createVNode("input", {
								"onUpdate:modelValue": ($event) => unref(editForm).admin_name = $event,
								required: "",
								type: "text",
								class: "w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white"
							}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(editForm).admin_name]])]),
							createVNode("div", null, [createVNode("label", { class: "block font-semibold text-slate-700 dark:text-slate-300 mb-1" }, "Nomor Kontak / WhatsApp"), withDirectives(createVNode("input", {
								"onUpdate:modelValue": ($event) => unref(editForm).admin_phone = $event,
								type: "text",
								class: "w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white"
							}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(editForm).admin_phone]])]),
							createVNode("div", { class: "grid grid-cols-2 gap-3" }, [createVNode("div", null, [createVNode("label", { class: "block font-semibold text-slate-700 dark:text-slate-300 mb-1" }, "Paket Langganan"), withDirectives(createVNode("select", {
								"onUpdate:modelValue": ($event) => unref(editForm).plan_id = $event,
								class: "w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white"
							}, [createVNode("option", { value: "" }, "-- Pilih Paket --"), (openBlock(true), createBlock(Fragment, null, renderList(__props.plans, (plan) => {
								return openBlock(), createBlock("option", {
									key: plan.id,
									value: plan.id
								}, toDisplayString(plan.name) + " (" + toDisplayString(plan.max_students) + "/" + toDisplayString(plan.max_teachers) + ") ", 9, ["value"]);
							}), 128))], 8, ["onUpdate:modelValue"]), [[vModelSelect, unref(editForm).plan_id]])]), createVNode("div", null, [createVNode("label", { class: "block font-semibold text-slate-700 dark:text-slate-300 mb-1" }, "Status Langganan"), withDirectives(createVNode("select", {
								"onUpdate:modelValue": ($event) => unref(editForm).subscription_status = $event,
								class: "w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white"
							}, [
								createVNode("option", { value: "trial" }, "Trial"),
								createVNode("option", { value: "active" }, "Aktif"),
								createVNode("option", { value: "past_due" }, "Menunggak (Past Due)"),
								createVNode("option", { value: "expired" }, "Berakhir (Expired)"),
								createVNode("option", { value: "cancelled" }, "Dibatalkan")
							], 8, ["onUpdate:modelValue"]), [[vModelSelect, unref(editForm).subscription_status]])])]),
							createVNode("div", { class: "grid grid-cols-2 gap-3" }, [createVNode("div", null, [createVNode("label", { class: "block font-semibold text-slate-700 dark:text-slate-300 mb-1" }, "Batas Masa Trial"), withDirectives(createVNode("input", {
								"onUpdate:modelValue": ($event) => unref(editForm).trial_ends_at = $event,
								type: "date",
								class: "w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white"
							}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(editForm).trial_ends_at]])]), createVNode("div", null, [createVNode("label", { class: "block font-semibold text-slate-700 dark:text-slate-300 mb-1" }, "Berlaku Paket s.d"), withDirectives(createVNode("input", {
								"onUpdate:modelValue": ($event) => unref(editForm).ends_at = $event,
								type: "date",
								class: "w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white"
							}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(editForm).ends_at]])])]),
							createVNode("div", { class: "pt-3 flex justify-end gap-2 border-t border-slate-200 dark:border-slate-700" }, [createVNode("button", {
								type: "button",
								onClick: ($event) => showEditModal.value = false,
								class: "px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold"
							}, " Batal ", 8, ["onClick"]), createVNode("button", {
								type: "submit",
								disabled: unref(editForm).processing,
								class: "px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold"
							}, " Simpan Perubahan ", 8, ["disabled"])])
						], 32)])])) : createCommentVNode("", true),
						showDomainModal.value && selectedTenant.value ? (openBlock(), createBlock("div", {
							key: 2,
							class: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
						}, [createVNode("div", { class: "bg-white dark:bg-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-700 space-y-4 text-xs" }, [
							createVNode("div", { class: "flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-3" }, [createVNode("div", null, [createVNode("h3", { class: "text-sm font-bold text-slate-900 dark:text-white" }, "Custom Domain Sekolah"), createVNode("p", { class: "text-[11px] text-slate-500 mt-0.5" }, toDisplayString(selectedTenant.value.school_name), 1)]), createVNode("button", {
								onClick: ($event) => showDomainModal.value = false,
								class: "text-slate-400 hover:text-slate-500"
							}, [(openBlock(), createBlock("svg", {
								class: "w-5 h-5",
								fill: "none",
								viewBox: "0 0 24 24",
								stroke: "currentColor"
							}, [createVNode("path", {
								"stroke-linecap": "round",
								"stroke-linejoin": "round",
								"stroke-width": "2",
								d: "M6 18L18 6M6 6l12 12"
							})]))], 8, ["onClick"])]),
							createVNode("div", { class: "space-y-2" }, [createVNode("label", { class: "block font-bold text-slate-700 dark:text-slate-200" }, "Domain Aktif Sekolah Ini"), (openBlock(true), createBlock(Fragment, null, renderList(selectedTenant.value.domains || [], (dom) => {
								return openBlock(), createBlock("div", {
									key: dom.id,
									class: "flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
								}, [createVNode("span", { class: "font-mono font-semibold text-slate-800 dark:text-slate-200" }, toDisplayString(dom.domain), 1), (selectedTenant.value.domains || []).length > 1 ? (openBlock(), createBlock("button", {
									key: 0,
									onClick: ($event) => triggerDeleteDomain(dom),
									class: "text-rose-600 hover:underline font-semibold"
								}, " Lepas ", 8, ["onClick"])) : (openBlock(), createBlock("span", {
									key: 1,
									class: "text-[10px] text-emerald-600 font-bold"
								}, "Domain Utama"))]);
							}), 128))]),
							createVNode("form", {
								onSubmit: withModifiers(submitAddDomain, ["prevent"]),
								class: "space-y-2 pt-2 border-t border-slate-200 dark:border-slate-700"
							}, [
								createVNode("label", { class: "block font-bold text-slate-700 dark:text-slate-200" }, "Tambah Custom Domain Baru"),
								createVNode("div", { class: "flex gap-2" }, [withDirectives(createVNode("input", {
									"onUpdate:modelValue": ($event) => unref(domainForm).domain = $event,
									type: "text",
									required: "",
									placeholder: "contoh: sman1maju.sch.id atau portal.sman1maju.sch.id",
									class: "flex-1 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white font-mono"
								}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(domainForm).domain]]), createVNode("button", {
									type: "submit",
									disabled: unref(domainForm).processing,
									class: "px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold disabled:opacity-50"
								}, " Tautkan ", 8, ["disabled"])]),
								unref(domainForm).errors.domain ? (openBlock(), createBlock("div", {
									key: 0,
									class: "text-rose-500 text-[11px]"
								}, toDisplayString(unref(domainForm).errors.domain), 1)) : createCommentVNode("", true)
							], 32),
							createVNode("div", { class: "p-3.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/50 text-[11px] text-slate-700 dark:text-slate-300 space-y-1" }, [
								createVNode("p", { class: "font-bold text-indigo-700 dark:text-indigo-300" }, "Panduan Setup DNS Sekolah:"),
								createVNode("p", null, [
									createTextVNode("1. Minta sekolah mengarahkan "),
									createVNode("strong", null, "A Record"),
									createTextVNode(" domain/subdomain mereka ke IP VPS: "),
									createVNode("code", { class: "px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 font-bold" }, toDisplayString(__props.vpsIp), 1),
									createTextVNode(" (atau CNAME ke "),
									createVNode("code", { class: "px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 font-bold" }, toDisplayString(__props.centralDomain), 1),
									createTextVNode(").")
								]),
								createVNode("p", null, "2. Tambahkan domain tersebut di panel web server VPS (CloudPanel / Nginx) dan aktifkan SSL Let's Encrypt agar HTTPS berjalan normal.")
							])
						])])) : createCommentVNode("", true),
						showCredsModal.value && activeCredentials.value ? (openBlock(), createBlock("div", {
							key: 3,
							class: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
						}, [createVNode("div", { class: "bg-white dark:bg-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-700 space-y-4" }, [
							createVNode("div", { class: "flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-3" }, [createVNode("div", { class: "flex items-center gap-2" }, [createVNode("div", { class: "w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center" }, [(openBlock(), createBlock("svg", {
								class: "w-4 h-4",
								fill: "none",
								viewBox: "0 0 24 24",
								stroke: "currentColor"
							}, [createVNode("path", {
								"stroke-linecap": "round",
								"stroke-linejoin": "round",
								"stroke-width": "2",
								d: "M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"
							})]))]), createVNode("h3", { class: "text-sm font-bold text-slate-900 dark:text-white" }, "Kredensial Akses Administrator")]), createVNode("button", {
								onClick: ($event) => showCredsModal.value = false,
								class: "text-slate-400 hover:text-slate-500"
							}, [(openBlock(), createBlock("svg", {
								class: "w-5 h-5",
								fill: "none",
								viewBox: "0 0 24 24",
								stroke: "currentColor"
							}, [createVNode("path", {
								"stroke-linecap": "round",
								"stroke-linejoin": "round",
								"stroke-width": "2",
								d: "M6 18L18 6M6 6l12 12"
							})]))], 8, ["onClick"])]),
							createVNode("div", { class: "space-y-3 bg-slate-50 dark:bg-slate-900/60 p-4 rounded-xl border border-slate-200 dark:border-slate-800 text-xs" }, [
								createVNode("div", null, [createVNode("span", { class: "text-[10px] uppercase font-bold text-slate-400 block" }, "Nama Sekolah"), createVNode("span", { class: "font-bold text-slate-900 dark:text-white text-sm" }, toDisplayString(activeCredentials.value.school_name), 1)]),
								createVNode("div", { class: "grid grid-cols-2 gap-2" }, [createVNode("div", null, [createVNode("span", { class: "text-[10px] uppercase font-bold text-slate-400 block" }, "NPSN"), createVNode("span", { class: "font-mono text-slate-700 dark:text-slate-300" }, toDisplayString(activeCredentials.value.npsn), 1)]), createVNode("div", null, [createVNode("span", { class: "text-[10px] uppercase font-bold text-slate-400 block" }, "Subdomain"), createVNode("span", { class: "font-mono text-indigo-600 dark:text-indigo-400 break-all" }, toDisplayString(activeCredentials.value.subdomain), 1)])]),
								createVNode("div", null, [createVNode("span", { class: "text-[10px] uppercase font-bold text-slate-400 block" }, "Email Login PIC"), createVNode("span", { class: "font-mono text-slate-900 dark:text-white font-semibold" }, toDisplayString(activeCredentials.value.admin_email), 1)]),
								createVNode("div", null, [createVNode("span", { class: "text-[10px] uppercase font-bold text-slate-400 block" }, "Kata Sandi Baru"), createVNode("div", { class: "flex items-center justify-between gap-2 bg-amber-50 dark:bg-amber-950/40 p-2.5 rounded-lg border border-amber-200 dark:border-amber-800/60 mt-1" }, [createVNode("span", { class: "font-mono text-amber-900 dark:text-amber-300 font-bold select-all" }, toDisplayString(activeCredentials.value.admin_password), 1), createVNode("button", {
									onClick: ($event) => copyToClipboard(activeCredentials.value.admin_password),
									class: "text-[11px] text-amber-700 dark:text-amber-300 font-semibold hover:underline"
								}, toDisplayString(copySuccess.value ? "Tersalin!" : "Salin"), 9, ["onClick"])])])
							]),
							createVNode("div", { class: "flex justify-end pt-2" }, [createVNode("button", {
								onClick: ($event) => showCredsModal.value = false,
								class: "px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition"
							}, " Tutup & Simpan ", 8, ["onClick"])])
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
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Central/Tenants/Index.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
