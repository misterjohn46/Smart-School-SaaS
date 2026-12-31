import { Fragment, createBlock, createCommentVNode, createTextVNode, createVNode, openBlock, ref, renderList, toDisplayString, unref, useSSRContext, vModelCheckbox, vModelText, withCtx, withDirectives, withModifiers } from "vue";
import { ssrIncludeBooleanAttr, ssrInterpolate, ssrLooseContain, ssrRenderAttr, ssrRenderClass, ssrRenderComponent, ssrRenderList } from "vue/server-renderer";
import { Head, router, useForm } from "@inertiajs/vue3";
import { t as _sfc_main$1 } from "./AuthenticatedLayout-BjtEgjPw.js";
// resources/js/Pages/Central/Plans/Index.vue
var _sfc_main = {
	__name: "Index",
	__ssrInlineRender: true,
	props: { plans: Array },
	setup(__props) {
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
				label: "Dashboard Operasional",
				route: "dashboard",
				icon: "home"
			}
		];
		const showModal = ref(false);
		const isEditing = ref(false);
		const selectedPlanId = ref(null);
		const form = useForm({
			name: "",
			slug: "",
			price_monthly: 0,
			price_yearly: 0,
			max_students: 500,
			max_teachers: 50,
			max_storage_mb: 5120,
			is_active: true,
			is_popular: false,
			description: ""
		});
		const openCreateModal = () => {
			isEditing.value = false;
			selectedPlanId.value = null;
			form.reset();
			form.is_active = true;
			form.is_popular = false;
			showModal.value = true;
		};
		const openEditModal = (plan) => {
			isEditing.value = true;
			selectedPlanId.value = plan.id;
			form.name = plan.name;
			form.slug = plan.slug;
			form.price_monthly = plan.price_monthly;
			form.price_yearly = plan.price_yearly;
			form.max_students = plan.max_students;
			form.max_teachers = plan.max_teachers || 50;
			form.max_storage_mb = plan.max_storage_mb || 5120;
			form.is_active = Boolean(plan.is_active);
			form.is_popular = Boolean(plan.is_popular);
			form.description = plan.description || "";
			showModal.value = true;
		};
		const submitForm = () => {
			if (isEditing.value) form.put(route("central.plans.update", selectedPlanId.value), { onSuccess: () => {
				showModal.value = false;
			} });
			else form.post(route("central.plans.store"), { onSuccess: () => {
				showModal.value = false;
			} });
		};
		const triggerDelete = (plan) => {
			if (confirm(`Hapus paket langganan "${plan.name}"?`)) router.delete(route("central.plans.destroy", plan.id));
		};
		const formatRupiah = (val) => {
			return new Intl.NumberFormat("id-ID", {
				style: "currency",
				currency: "IDR",
				maximumFractionDigits: 0
			}).format(val || 0);
		};
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push(ssrRenderComponent(unref(Head), { title: "Paket Langganan SaaS - Central Management" }, null, _parent));
			_push(ssrRenderComponent(_sfc_main$1, {
				menus,
				"section-title": "SaaS Platform Central"
			}, {
				header: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`<div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"${_scopeId}><div${_scopeId}><h1 class="text-xl font-black text-slate-800 dark:text-white tracking-wide"${_scopeId}> Paket Langganan (SaaS Plans) </h1><p class="text-xs text-slate-500 dark:text-slate-400 mt-1"${_scopeId}> Katalog paket langganan, tarif bulanan/tahunan, kuota kapasitas, dan fitur lisensi. </p></div><div${_scopeId}><button class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-lg shadow-indigo-600/20 transition-all"${_scopeId}><svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"${_scopeId}></path></svg> Tambah Paket Baru </button></div></div>`);
					else return [createVNode("div", { class: "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4" }, [createVNode("div", null, [createVNode("h1", { class: "text-xl font-black text-slate-800 dark:text-white tracking-wide" }, " Paket Langganan (SaaS Plans) "), createVNode("p", { class: "text-xs text-slate-500 dark:text-slate-400 mt-1" }, " Katalog paket langganan, tarif bulanan/tahunan, kuota kapasitas, dan fitur lisensi. ")]), createVNode("div", null, [createVNode("button", {
						onClick: openCreateModal,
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
					})])), createTextVNode(" Tambah Paket Baru ")])])])];
				}),
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(`<div class="p-6 space-y-6"${_scopeId}><div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"${_scopeId}><!--[-->`);
						ssrRenderList(__props.plans, (plan) => {
							_push(`<div class="${ssrRenderClass(["rounded-2xl p-6 border transition-all relative flex flex-col justify-between", plan.is_popular ? "bg-gradient-to-b from-indigo-50/50 to-white dark:from-indigo-950/20 dark:to-slate-800 border-indigo-500 shadow-md ring-1 ring-indigo-500/20" : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700/60 shadow-sm"])}"${_scopeId}>`);
							if (plan.is_popular) _push(`<div class="absolute -top-3 right-6 px-3 py-1 rounded-full bg-indigo-600 text-[10px] font-black uppercase tracking-wider text-white shadow-sm"${_scopeId}> Terpopuler </div>`);
							else _push(`<!---->`);
							_push(`<div${_scopeId}><div class="flex items-center justify-between"${_scopeId}><div${_scopeId}><h3 class="text-lg font-black text-slate-900 dark:text-white"${_scopeId}>${ssrInterpolate(plan.name)}</h3><span class="text-[11px] font-mono text-indigo-600 dark:text-indigo-400 font-semibold"${_scopeId}>${ssrInterpolate(plan.slug)}</span></div><span class="${ssrRenderClass(["px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider", plan.is_active ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300" : "bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300"])}"${_scopeId}>${ssrInterpolate(plan.is_active ? "Aktif" : "Nonaktif")}</span></div><p class="text-xs text-slate-500 dark:text-slate-400 mt-3 line-clamp-2"${_scopeId}>${ssrInterpolate(plan.description || "Paket solusi komprehensif untuk digitalisasi sekolah.")}</p><div class="mt-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-700/60"${_scopeId}><div class="flex items-baseline gap-1"${_scopeId}><span class="text-2xl font-black text-slate-900 dark:text-white"${_scopeId}>${ssrInterpolate(formatRupiah(plan.price_monthly))}</span><span class="text-xs text-slate-400"${_scopeId}>/ bulan</span></div><div class="text-[11px] text-slate-500 dark:text-slate-400 mt-1"${_scopeId}> atau ${ssrInterpolate(formatRupiah(plan.price_yearly))} / tahun </div></div><div class="mt-4 space-y-2 text-xs"${_scopeId}><div class="flex items-center justify-between text-slate-600 dark:text-slate-300"${_scopeId}><span${_scopeId}>Maksimal Siswa</span><span class="font-bold text-slate-900 dark:text-white"${_scopeId}>${ssrInterpolate(plan.max_students)} Siswa</span></div><div class="flex items-center justify-between text-slate-600 dark:text-slate-300"${_scopeId}><span${_scopeId}>Maksimal Tenaga Pendidik</span><span class="font-bold text-slate-900 dark:text-white"${_scopeId}>${ssrInterpolate(plan.max_teachers || 50)} Guru</span></div><div class="flex items-center justify-between text-slate-600 dark:text-slate-300"${_scopeId}><span${_scopeId}>Penyimpanan Aset</span><span class="font-bold text-slate-900 dark:text-white"${_scopeId}>${ssrInterpolate((plan.max_storage_mb || 5120) / 1024)} GB</span></div><div class="flex items-center justify-between text-slate-600 dark:text-slate-300 pt-2 border-t border-slate-100 dark:border-slate-700/50"${_scopeId}><span${_scopeId}>Langganan Sekolah Aktif</span><span class="font-bold text-indigo-600 dark:text-indigo-400"${_scopeId}>${ssrInterpolate(plan.subscriptions_count || 0)} Sekolah</span></div></div></div><div class="mt-6 pt-4 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-end gap-2"${_scopeId}><button class="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition"${_scopeId}> Edit Paket </button><button class="px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"${_scopeId}> Hapus </button></div></div>`);
						});
						_push(`<!--]--></div></div>`);
						if (showModal.value) _push(`<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"${_scopeId}><div class="bg-white dark:bg-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-700 space-y-4"${_scopeId}><div class="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-3"${_scopeId}><h3 class="text-sm font-bold text-slate-900 dark:text-white"${_scopeId}>${ssrInterpolate(isEditing.value ? "Edit Paket Langganan" : "Tambah Paket Baru")}</h3><button class="text-slate-400 hover:text-slate-500"${_scopeId}><svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"${_scopeId}></path></svg></button></div><form class="space-y-3.5 text-xs"${_scopeId}><div class="grid grid-cols-2 gap-3"${_scopeId}><div${_scopeId}><label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1"${_scopeId}>Nama Paket</label><input${ssrRenderAttr("value", unref(form).name)} required type="text" placeholder="Starter Plan" class="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white focus:ring-2 focus:ring-indigo-500"${_scopeId}></div><div${_scopeId}><label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1"${_scopeId}>Slug / Identitas Paket</label><input${ssrRenderAttr("value", unref(form).slug)} required type="text" placeholder="starter" class="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white focus:ring-2 focus:ring-indigo-500 font-mono"${_scopeId}></div></div><div class="grid grid-cols-2 gap-3"${_scopeId}><div${_scopeId}><label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1"${_scopeId}>Tarif Bulanan (Rp)</label><input${ssrRenderAttr("value", unref(form).price_monthly)} required type="number" min="0" class="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white focus:ring-2 focus:ring-indigo-500"${_scopeId}></div><div${_scopeId}><label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1"${_scopeId}>Tarif Tahunan (Rp)</label><input${ssrRenderAttr("value", unref(form).price_yearly)} required type="number" min="0" class="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white focus:ring-2 focus:ring-indigo-500"${_scopeId}></div></div><div class="grid grid-cols-3 gap-3"${_scopeId}><div${_scopeId}><label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1"${_scopeId}>Maks. Siswa</label><input${ssrRenderAttr("value", unref(form).max_students)} required type="number" min="1" class="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white focus:ring-2 focus:ring-indigo-500"${_scopeId}></div><div${_scopeId}><label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1"${_scopeId}>Maks. Guru</label><input${ssrRenderAttr("value", unref(form).max_teachers)} type="number" min="1" class="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white focus:ring-2 focus:ring-indigo-500"${_scopeId}></div><div${_scopeId}><label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1"${_scopeId}>Storage (MB)</label><input${ssrRenderAttr("value", unref(form).max_storage_mb)} type="number" min="100" class="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white focus:ring-2 focus:ring-indigo-500"${_scopeId}></div></div><div${_scopeId}><label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1"${_scopeId}>Deskripsi Paket</label><textarea rows="2" placeholder="Deskripsi singkat keunggulan paket..." class="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white focus:ring-2 focus:ring-indigo-500"${_scopeId}>${ssrInterpolate(unref(form).description)}</textarea></div><div class="flex items-center gap-6 pt-1"${_scopeId}><label class="flex items-center gap-2 cursor-pointer"${_scopeId}><input${ssrIncludeBooleanAttr(Array.isArray(unref(form).is_active) ? ssrLooseContain(unref(form).is_active, null) : unref(form).is_active) ? " checked" : ""} type="checkbox" class="rounded text-indigo-600 focus:ring-indigo-500"${_scopeId}><span class="text-slate-700 dark:text-slate-300 font-medium"${_scopeId}>Aktif Dijual</span></label><label class="flex items-center gap-2 cursor-pointer"${_scopeId}><input${ssrIncludeBooleanAttr(Array.isArray(unref(form).is_popular) ? ssrLooseContain(unref(form).is_popular, null) : unref(form).is_popular) ? " checked" : ""} type="checkbox" class="rounded text-indigo-600 focus:ring-indigo-500"${_scopeId}><span class="text-slate-700 dark:text-slate-300 font-medium"${_scopeId}>Tandai Populer</span></label></div><div class="pt-3 flex justify-end gap-2 border-t border-slate-200 dark:border-slate-700"${_scopeId}><button type="button" class="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold"${_scopeId}> Batal </button><button type="submit"${ssrIncludeBooleanAttr(unref(form).processing) ? " disabled" : ""} class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold disabled:opacity-50"${_scopeId}>${ssrInterpolate(isEditing.value ? "Simpan Perubahan" : "Buat Paket Baru")}</button></div></form></div></div>`);
						else _push(`<!---->`);
					} else return [createVNode("div", { class: "p-6 space-y-6" }, [createVNode("div", { class: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" }, [(openBlock(true), createBlock(Fragment, null, renderList(__props.plans, (plan) => {
						return openBlock(), createBlock("div", {
							key: plan.id,
							class: ["rounded-2xl p-6 border transition-all relative flex flex-col justify-between", plan.is_popular ? "bg-gradient-to-b from-indigo-50/50 to-white dark:from-indigo-950/20 dark:to-slate-800 border-indigo-500 shadow-md ring-1 ring-indigo-500/20" : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700/60 shadow-sm"]
						}, [
							plan.is_popular ? (openBlock(), createBlock("div", {
								key: 0,
								class: "absolute -top-3 right-6 px-3 py-1 rounded-full bg-indigo-600 text-[10px] font-black uppercase tracking-wider text-white shadow-sm"
							}, " Terpopuler ")) : createCommentVNode("", true),
							createVNode("div", null, [
								createVNode("div", { class: "flex items-center justify-between" }, [createVNode("div", null, [createVNode("h3", { class: "text-lg font-black text-slate-900 dark:text-white" }, toDisplayString(plan.name), 1), createVNode("span", { class: "text-[11px] font-mono text-indigo-600 dark:text-indigo-400 font-semibold" }, toDisplayString(plan.slug), 1)]), createVNode("span", { class: ["px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider", plan.is_active ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300" : "bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300"] }, toDisplayString(plan.is_active ? "Aktif" : "Nonaktif"), 3)]),
								createVNode("p", { class: "text-xs text-slate-500 dark:text-slate-400 mt-3 line-clamp-2" }, toDisplayString(plan.description || "Paket solusi komprehensif untuk digitalisasi sekolah."), 1),
								createVNode("div", { class: "mt-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-700/60" }, [createVNode("div", { class: "flex items-baseline gap-1" }, [createVNode("span", { class: "text-2xl font-black text-slate-900 dark:text-white" }, toDisplayString(formatRupiah(plan.price_monthly)), 1), createVNode("span", { class: "text-xs text-slate-400" }, "/ bulan")]), createVNode("div", { class: "text-[11px] text-slate-500 dark:text-slate-400 mt-1" }, " atau " + toDisplayString(formatRupiah(plan.price_yearly)) + " / tahun ", 1)]),
								createVNode("div", { class: "mt-4 space-y-2 text-xs" }, [
									createVNode("div", { class: "flex items-center justify-between text-slate-600 dark:text-slate-300" }, [createVNode("span", null, "Maksimal Siswa"), createVNode("span", { class: "font-bold text-slate-900 dark:text-white" }, toDisplayString(plan.max_students) + " Siswa", 1)]),
									createVNode("div", { class: "flex items-center justify-between text-slate-600 dark:text-slate-300" }, [createVNode("span", null, "Maksimal Tenaga Pendidik"), createVNode("span", { class: "font-bold text-slate-900 dark:text-white" }, toDisplayString(plan.max_teachers || 50) + " Guru", 1)]),
									createVNode("div", { class: "flex items-center justify-between text-slate-600 dark:text-slate-300" }, [createVNode("span", null, "Penyimpanan Aset"), createVNode("span", { class: "font-bold text-slate-900 dark:text-white" }, toDisplayString((plan.max_storage_mb || 5120) / 1024) + " GB", 1)]),
									createVNode("div", { class: "flex items-center justify-between text-slate-600 dark:text-slate-300 pt-2 border-t border-slate-100 dark:border-slate-700/50" }, [createVNode("span", null, "Langganan Sekolah Aktif"), createVNode("span", { class: "font-bold text-indigo-600 dark:text-indigo-400" }, toDisplayString(plan.subscriptions_count || 0) + " Sekolah", 1)])
								])
							]),
							createVNode("div", { class: "mt-6 pt-4 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-end gap-2" }, [createVNode("button", {
								onClick: ($event) => openEditModal(plan),
								class: "px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition"
							}, " Edit Paket ", 8, ["onClick"]), createVNode("button", {
								onClick: ($event) => triggerDelete(plan),
								class: "px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
							}, " Hapus ", 8, ["onClick"])])
						], 2);
					}), 128))])]), showModal.value ? (openBlock(), createBlock("div", {
						key: 0,
						class: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
					}, [createVNode("div", { class: "bg-white dark:bg-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-700 space-y-4" }, [createVNode("div", { class: "flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-3" }, [createVNode("h3", { class: "text-sm font-bold text-slate-900 dark:text-white" }, toDisplayString(isEditing.value ? "Edit Paket Langganan" : "Tambah Paket Baru"), 1), createVNode("button", {
						onClick: ($event) => showModal.value = false,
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
						onSubmit: withModifiers(submitForm, ["prevent"]),
						class: "space-y-3.5 text-xs"
					}, [
						createVNode("div", { class: "grid grid-cols-2 gap-3" }, [createVNode("div", null, [createVNode("label", { class: "block font-semibold text-slate-700 dark:text-slate-300 mb-1" }, "Nama Paket"), withDirectives(createVNode("input", {
							"onUpdate:modelValue": ($event) => unref(form).name = $event,
							required: "",
							type: "text",
							placeholder: "Starter Plan",
							class: "w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white focus:ring-2 focus:ring-indigo-500"
						}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(form).name]])]), createVNode("div", null, [createVNode("label", { class: "block font-semibold text-slate-700 dark:text-slate-300 mb-1" }, "Slug / Identitas Paket"), withDirectives(createVNode("input", {
							"onUpdate:modelValue": ($event) => unref(form).slug = $event,
							required: "",
							type: "text",
							placeholder: "starter",
							class: "w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white focus:ring-2 focus:ring-indigo-500 font-mono"
						}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(form).slug]])])]),
						createVNode("div", { class: "grid grid-cols-2 gap-3" }, [createVNode("div", null, [createVNode("label", { class: "block font-semibold text-slate-700 dark:text-slate-300 mb-1" }, "Tarif Bulanan (Rp)"), withDirectives(createVNode("input", {
							"onUpdate:modelValue": ($event) => unref(form).price_monthly = $event,
							required: "",
							type: "number",
							min: "0",
							class: "w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white focus:ring-2 focus:ring-indigo-500"
						}, null, 8, ["onUpdate:modelValue"]), [[
							vModelText,
							unref(form).price_monthly,
							void 0,
							{ number: true }
						]])]), createVNode("div", null, [createVNode("label", { class: "block font-semibold text-slate-700 dark:text-slate-300 mb-1" }, "Tarif Tahunan (Rp)"), withDirectives(createVNode("input", {
							"onUpdate:modelValue": ($event) => unref(form).price_yearly = $event,
							required: "",
							type: "number",
							min: "0",
							class: "w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white focus:ring-2 focus:ring-indigo-500"
						}, null, 8, ["onUpdate:modelValue"]), [[
							vModelText,
							unref(form).price_yearly,
							void 0,
							{ number: true }
						]])])]),
						createVNode("div", { class: "grid grid-cols-3 gap-3" }, [
							createVNode("div", null, [createVNode("label", { class: "block font-semibold text-slate-700 dark:text-slate-300 mb-1" }, "Maks. Siswa"), withDirectives(createVNode("input", {
								"onUpdate:modelValue": ($event) => unref(form).max_students = $event,
								required: "",
								type: "number",
								min: "1",
								class: "w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white focus:ring-2 focus:ring-indigo-500"
							}, null, 8, ["onUpdate:modelValue"]), [[
								vModelText,
								unref(form).max_students,
								void 0,
								{ number: true }
							]])]),
							createVNode("div", null, [createVNode("label", { class: "block font-semibold text-slate-700 dark:text-slate-300 mb-1" }, "Maks. Guru"), withDirectives(createVNode("input", {
								"onUpdate:modelValue": ($event) => unref(form).max_teachers = $event,
								type: "number",
								min: "1",
								class: "w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white focus:ring-2 focus:ring-indigo-500"
							}, null, 8, ["onUpdate:modelValue"]), [[
								vModelText,
								unref(form).max_teachers,
								void 0,
								{ number: true }
							]])]),
							createVNode("div", null, [createVNode("label", { class: "block font-semibold text-slate-700 dark:text-slate-300 mb-1" }, "Storage (MB)"), withDirectives(createVNode("input", {
								"onUpdate:modelValue": ($event) => unref(form).max_storage_mb = $event,
								type: "number",
								min: "100",
								class: "w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white focus:ring-2 focus:ring-indigo-500"
							}, null, 8, ["onUpdate:modelValue"]), [[
								vModelText,
								unref(form).max_storage_mb,
								void 0,
								{ number: true }
							]])])
						]),
						createVNode("div", null, [createVNode("label", { class: "block font-semibold text-slate-700 dark:text-slate-300 mb-1" }, "Deskripsi Paket"), withDirectives(createVNode("textarea", {
							"onUpdate:modelValue": ($event) => unref(form).description = $event,
							rows: "2",
							placeholder: "Deskripsi singkat keunggulan paket...",
							class: "w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white focus:ring-2 focus:ring-indigo-500"
						}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(form).description]])]),
						createVNode("div", { class: "flex items-center gap-6 pt-1" }, [createVNode("label", { class: "flex items-center gap-2 cursor-pointer" }, [withDirectives(createVNode("input", {
							"onUpdate:modelValue": ($event) => unref(form).is_active = $event,
							type: "checkbox",
							class: "rounded text-indigo-600 focus:ring-indigo-500"
						}, null, 8, ["onUpdate:modelValue"]), [[vModelCheckbox, unref(form).is_active]]), createVNode("span", { class: "text-slate-700 dark:text-slate-300 font-medium" }, "Aktif Dijual")]), createVNode("label", { class: "flex items-center gap-2 cursor-pointer" }, [withDirectives(createVNode("input", {
							"onUpdate:modelValue": ($event) => unref(form).is_popular = $event,
							type: "checkbox",
							class: "rounded text-indigo-600 focus:ring-indigo-500"
						}, null, 8, ["onUpdate:modelValue"]), [[vModelCheckbox, unref(form).is_popular]]), createVNode("span", { class: "text-slate-700 dark:text-slate-300 font-medium" }, "Tandai Populer")])]),
						createVNode("div", { class: "pt-3 flex justify-end gap-2 border-t border-slate-200 dark:border-slate-700" }, [createVNode("button", {
							type: "button",
							onClick: ($event) => showModal.value = false,
							class: "px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold"
						}, " Batal ", 8, ["onClick"]), createVNode("button", {
							type: "submit",
							disabled: unref(form).processing,
							class: "px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold disabled:opacity-50"
						}, toDisplayString(isEditing.value ? "Simpan Perubahan" : "Buat Paket Baru"), 9, ["disabled"])])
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
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Central/Plans/Index.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
