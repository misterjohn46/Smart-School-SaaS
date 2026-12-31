import { Fragment, computed, createBlock, createCommentVNode, createTextVNode, createVNode, openBlock, ref, renderList, toDisplayString, unref, useSSRContext, vModelCheckbox, vModelText, withCtx, withDirectives, withModifiers } from "vue";
import { ssrIncludeBooleanAttr, ssrInterpolate, ssrLooseContain, ssrRenderAttr, ssrRenderClass, ssrRenderComponent, ssrRenderList } from "vue/server-renderer";
import { Head, router, useForm } from "@inertiajs/vue3";
import { t as _sfc_main$1 } from "./AuthenticatedLayout-BjtEgjPw.js";
// resources/js/Pages/Central/Foundations/Index.vue
var _sfc_main = {
	__name: "Index",
	__ssrInlineRender: true,
	props: {
		foundations: {
			type: Array,
			default: () => []
		},
		selectedFoundationId: Number,
		summary: Object,
		unitReports: {
			type: Array,
			default: () => []
		},
		allTenants: {
			type: Array,
			default: () => []
		},
		flashStatus: String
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
				label: "Dashboard Yayasan",
				route: "central.foundations.index",
				icon: "chart"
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
		const selectedFoundation = computed(() => props.foundations.find((f) => f.id === props.selectedFoundationId) || null);
		const selectFoundation = (id) => {
			router.get(route("central.foundations.index"), { foundation_id: id }, { preserveScroll: true });
		};
		const formatRupiah = (n) => new Intl.NumberFormat("id-ID", {
			style: "currency",
			currency: "IDR",
			maximumFractionDigits: 0
		}).format(Number(n || 0));
		const showCreateModal = ref(false);
		const createForm = useForm({
			name: "",
			code: "",
			head_name: "",
			phone: "",
			email: "",
			address: "",
			tenant_ids: []
		});
		const submitCreate = () => {
			createForm.post(route("central.foundations.store"), {
				preserveScroll: true,
				onSuccess: () => {
					showCreateModal.value = false;
					createForm.reset();
				}
			});
		};
		const showSyncModal = ref(false);
		const syncForm = useForm({ tenant_ids: [] });
		const openSyncModal = () => {
			if (!selectedFoundation.value) return;
			syncForm.tenant_ids = [...selectedFoundation.value.tenant_ids || []];
			showSyncModal.value = true;
		};
		const submitSync = () => {
			if (!selectedFoundation.value) return;
			syncForm.put(route("central.foundations.tenants.sync", selectedFoundation.value.id), {
				preserveScroll: true,
				onSuccess: () => {
					showSyncModal.value = false;
				}
			});
		};
		const deleteFoundation = (f) => {
			if (!confirm(`Hapus grup yayasan "${f.name}"? Data sekolah tidak akan ikut terhapus.`)) return;
			router.delete(route("central.foundations.destroy", f.id));
		};
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push(ssrRenderComponent(unref(Head), { title: "Dashboard Yayasan (Multi-Sekolah)" }, null, _parent));
			_push(ssrRenderComponent(_sfc_main$1, {
				"section-title": "Super Admin Platform",
				menus
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(`<div class="space-y-6"${_scopeId}><div class="flex flex-wrap items-center justify-between gap-4"${_scopeId}><div${_scopeId}><h1 class="text-xl font-bold text-slate-900"${_scopeId}>Dashboard Yayasan (Multi-Sekolah)</h1><p class="text-xs text-slate-500"${_scopeId}>Agregat jumlah siswa, guru, keuangan SPP, tunggakan, dan aset dari beberapa unit sekolah sekaligus.</p></div><div class="flex flex-wrap gap-2"${_scopeId}>`);
						if (selectedFoundation.value) _push(`<a${ssrRenderAttr("href", _ctx.route("central.foundations.export-pdf", selectedFoundation.value.id))} target="_blank" class="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold"${_scopeId}> Export Laporan PDF </a>`);
						else _push(`<!---->`);
						if (selectedFoundation.value) _push(`<button type="button" class="px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold"${_scopeId}> Atur Unit Sekolah </button>`);
						else _push(`<!---->`);
						_push(`<button type="button" class="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold"${_scopeId}> + Tambah Yayasan </button></div></div>`);
						if (__props.flashStatus) _push(`<div class="rounded-2xl border border-emerald-200 bg-emerald-50 text-emerald-800 px-4 py-3 text-xs font-bold"${_scopeId}>${ssrInterpolate(__props.flashStatus)}</div>`);
						else _push(`<!---->`);
						if (__props.foundations.length) {
							_push(`<div class="flex flex-wrap items-center gap-2"${_scopeId}><!--[-->`);
							ssrRenderList(__props.foundations, (f) => {
								_push(`<button type="button" class="${ssrRenderClass(["px-4 py-2 rounded-xl text-xs font-bold border transition", f.id === __props.selectedFoundationId ? "bg-indigo-600 text-white border-indigo-600 shadow-sm" : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"])}"${_scopeId}>${ssrInterpolate(f.name)} (${ssrInterpolate(f.tenants_count)} unit) </button>`);
							});
							_push(`<!--]--></div>`);
						} else _push(`<!---->`);
						if (selectedFoundation.value) {
							_push(`<!--[--><div class="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4"${_scopeId}><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"${_scopeId}><div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500"${_scopeId}>Unit Sekolah</div><div class="text-2xl font-bold text-slate-900 mt-1"${_scopeId}>${ssrInterpolate(__props.summary.schools)}</div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"${_scopeId}><div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500"${_scopeId}>Total Siswa Aktif</div><div class="text-2xl font-bold text-indigo-600 mt-1"${_scopeId}>${ssrInterpolate(__props.summary.students)}</div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"${_scopeId}><div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500"${_scopeId}>Total Guru</div><div class="text-2xl font-bold text-sky-600 mt-1"${_scopeId}>${ssrInterpolate(__props.summary.teachers)}</div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"${_scopeId}><div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500"${_scopeId}>SPP Terkumpul</div><div class="text-base font-bold text-emerald-700 mt-2 truncate"${_scopeId}>${ssrInterpolate(formatRupiah(__props.summary.collected))}</div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"${_scopeId}><div class="text-[11px] font-semibold uppercase tracking-wide text-slate-500"${_scopeId}>Sisa Tunggakan</div><div class="text-base font-bold text-rose-600 mt-2 truncate"${_scopeId}>${ssrInterpolate(formatRupiah(__props.summary.outstanding))}</div></div></div><div class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden"${_scopeId}><div class="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2"${_scopeId}><div class="text-xs font-bold uppercase text-slate-600"${_scopeId}>Perbandingan Unit — ${ssrInterpolate(selectedFoundation.value.name)}</div><button type="button" class="text-[11px] font-bold text-rose-600 hover:underline"${_scopeId}>Hapus Grup</button></div><div class="overflow-x-auto"${_scopeId}><table class="w-full text-left border-collapse"${_scopeId}><thead class="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200"${_scopeId}><tr${_scopeId}><th class="py-3 px-4"${_scopeId}>Unit Sekolah</th><th class="py-3 px-4 text-center"${_scopeId}>Siswa</th><th class="py-3 px-4 text-center"${_scopeId}>Guru</th><th class="py-3 px-4 text-right"${_scopeId}>Terbayar</th><th class="py-3 px-4 text-right"${_scopeId}>Tunggakan</th><th class="py-3 px-4 text-center"${_scopeId}>Rasio Bayar</th><th class="py-3 px-4 text-right"${_scopeId}>Nilai Aset</th><th class="py-3 px-4 text-center"${_scopeId}>Arsip Surat</th></tr></thead><tbody class="divide-y divide-slate-100 text-xs"${_scopeId}><!--[-->`);
							ssrRenderList(__props.unitReports, (u) => {
								_push(`<tr class="hover:bg-slate-50/70"${_scopeId}><td class="py-3 px-4 font-bold text-slate-900"${_scopeId}>${ssrInterpolate(u.name)}</td><td class="py-3 px-4 text-center"${_scopeId}>${ssrInterpolate(u.students)}</td><td class="py-3 px-4 text-center"${_scopeId}>${ssrInterpolate(u.teachers)}</td><td class="py-3 px-4 text-right font-mono text-emerald-700"${_scopeId}>${ssrInterpolate(formatRupiah(u.collected))}</td><td class="py-3 px-4 text-right font-mono text-rose-600"${_scopeId}>${ssrInterpolate(formatRupiah(u.outstanding))}</td><td class="py-3 px-4 text-center"${_scopeId}><span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200"${_scopeId}>${ssrInterpolate(u.collection_rate)}%</span></td><td class="py-3 px-4 text-right font-mono"${_scopeId}>${ssrInterpolate(formatRupiah(u.asset_value))}</td><td class="py-3 px-4 text-center"${_scopeId}>${ssrInterpolate(u.letters)}</td></tr>`);
							});
							_push(`<!--]-->`);
							if (!__props.unitReports.length) _push(`<tr${_scopeId}><td colspan="8" class="py-10 text-center text-slate-400"${_scopeId}>Belum ada unit sekolah ditautkan. Klik <strong${_scopeId}>Atur Unit Sekolah</strong> untuk mulai menggabungkan data.</td></tr>`);
							else _push(`<!---->`);
							_push(`</tbody></table></div></div><!--]-->`);
						} else _push(`<div class="bg-white border border-slate-200 rounded-2xl p-12 text-center text-xs text-slate-400"${_scopeId}> Belum ada grup yayasan. Klik <strong${_scopeId}>+ Tambah Yayasan</strong> untuk mulai memantau beberapa sekolah dalam satu dashboard. </div>`);
						_push(`</div>`);
						if (showCreateModal.value) {
							_push(`<div class="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"${_scopeId}><div class="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 space-y-4"${_scopeId}><div class="flex items-center justify-between border-b border-slate-100 pb-3"${_scopeId}><h2 class="text-base font-bold text-slate-900"${_scopeId}>Tambah Grup Yayasan</h2><button type="button" class="text-slate-400 hover:text-slate-700 font-bold"${_scopeId}>×</button></div><form class="space-y-3 text-xs"${_scopeId}><div${_scopeId}><label class="font-bold text-slate-700 block mb-1"${_scopeId}>Nama Yayasan</label><input${ssrRenderAttr("value", unref(createForm).name)} type="text" required placeholder="Contoh: Yayasan Pendidikan Nusantara" class="w-full rounded-xl border-slate-300 text-xs"${_scopeId}></div><div class="grid grid-cols-2 gap-3"${_scopeId}><div${_scopeId}><label class="font-bold text-slate-700 block mb-1"${_scopeId}>Kode (opsional)</label><input${ssrRenderAttr("value", unref(createForm).code)} type="text" placeholder="YPN-01" class="w-full rounded-xl border-slate-300 text-xs font-mono"${_scopeId}></div><div${_scopeId}><label class="font-bold text-slate-700 block mb-1"${_scopeId}>Ketua Yayasan</label><input${ssrRenderAttr("value", unref(createForm).head_name)} type="text" class="w-full rounded-xl border-slate-300 text-xs"${_scopeId}></div></div><div${_scopeId}><label class="font-bold text-slate-700 block mb-1"${_scopeId}>Pilih Unit Sekolah</label><div class="max-h-40 overflow-y-auto border border-slate-200 rounded-xl p-2 space-y-1"${_scopeId}><!--[-->`);
							ssrRenderList(__props.allTenants, (t) => {
								_push(`<label class="flex items-center gap-2 px-2 py-1 hover:bg-slate-50 rounded-lg cursor-pointer"${_scopeId}><input${ssrIncludeBooleanAttr(Array.isArray(unref(createForm).tenant_ids) ? ssrLooseContain(unref(createForm).tenant_ids, t.id) : unref(createForm).tenant_ids) ? " checked" : ""}${ssrRenderAttr("value", t.id)} type="checkbox" class="rounded border-slate-300 text-indigo-600"${_scopeId}><span${_scopeId}>${ssrInterpolate(t.name)}</span></label>`);
							});
							_push(`<!--]--></div></div><div class="flex justify-end gap-2 pt-2"${_scopeId}><button type="button" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-bold"${_scopeId}>Batal</button><button type="submit"${ssrIncludeBooleanAttr(unref(createForm).processing) ? " disabled" : ""} class="px-4 py-2 rounded-xl bg-slate-900 text-white font-bold"${_scopeId}>Simpan</button></div></form></div></div>`);
						} else _push(`<!---->`);
						if (showSyncModal.value) {
							_push(`<div class="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"${_scopeId}><div class="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md p-6 space-y-4"${_scopeId}><div class="flex items-center justify-between border-b border-slate-100 pb-3"${_scopeId}><h2 class="text-sm font-bold text-slate-900"${_scopeId}>Atur Unit Sekolah</h2><button type="button" class="text-slate-400 hover:text-slate-700 font-bold"${_scopeId}>×</button></div><form class="space-y-3 text-xs"${_scopeId}><div class="max-h-64 overflow-y-auto border border-slate-200 rounded-xl p-2 space-y-1"${_scopeId}><!--[-->`);
							ssrRenderList(__props.allTenants, (t) => {
								_push(`<label class="flex items-center gap-2 px-2 py-1.5 hover:bg-slate-50 rounded-lg cursor-pointer"${_scopeId}><input${ssrIncludeBooleanAttr(Array.isArray(unref(syncForm).tenant_ids) ? ssrLooseContain(unref(syncForm).tenant_ids, t.id) : unref(syncForm).tenant_ids) ? " checked" : ""}${ssrRenderAttr("value", t.id)} type="checkbox" class="rounded border-slate-300 text-indigo-600"${_scopeId}><span${_scopeId}>${ssrInterpolate(t.name)}</span></label>`);
							});
							_push(`<!--]--></div><div class="flex justify-end gap-2 pt-2"${_scopeId}><button type="button" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-bold"${_scopeId}>Batal</button><button type="submit"${ssrIncludeBooleanAttr(unref(syncForm).processing) ? " disabled" : ""} class="px-4 py-2 rounded-xl bg-sky-600 text-white font-bold"${_scopeId}>Simpan Perubahan</button></div></form></div></div>`);
						} else _push(`<!---->`);
					} else return [
						createVNode("div", { class: "space-y-6" }, [
							createVNode("div", { class: "flex flex-wrap items-center justify-between gap-4" }, [createVNode("div", null, [createVNode("h1", { class: "text-xl font-bold text-slate-900" }, "Dashboard Yayasan (Multi-Sekolah)"), createVNode("p", { class: "text-xs text-slate-500" }, "Agregat jumlah siswa, guru, keuangan SPP, tunggakan, dan aset dari beberapa unit sekolah sekaligus.")]), createVNode("div", { class: "flex flex-wrap gap-2" }, [
								selectedFoundation.value ? (openBlock(), createBlock("a", {
									key: 0,
									href: _ctx.route("central.foundations.export-pdf", selectedFoundation.value.id),
									target: "_blank",
									class: "px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold"
								}, " Export Laporan PDF ", 8, ["href"])) : createCommentVNode("", true),
								selectedFoundation.value ? (openBlock(), createBlock("button", {
									key: 1,
									type: "button",
									onClick: openSyncModal,
									class: "px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold"
								}, " Atur Unit Sekolah ")) : createCommentVNode("", true),
								createVNode("button", {
									type: "button",
									onClick: ($event) => showCreateModal.value = true,
									class: "px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold"
								}, " + Tambah Yayasan ", 8, ["onClick"])
							])]),
							__props.flashStatus ? (openBlock(), createBlock("div", {
								key: 0,
								class: "rounded-2xl border border-emerald-200 bg-emerald-50 text-emerald-800 px-4 py-3 text-xs font-bold"
							}, toDisplayString(__props.flashStatus), 1)) : createCommentVNode("", true),
							__props.foundations.length ? (openBlock(), createBlock("div", {
								key: 1,
								class: "flex flex-wrap items-center gap-2"
							}, [(openBlock(true), createBlock(Fragment, null, renderList(__props.foundations, (f) => {
								return openBlock(), createBlock("button", {
									key: f.id,
									type: "button",
									onClick: ($event) => selectFoundation(f.id),
									class: ["px-4 py-2 rounded-xl text-xs font-bold border transition", f.id === __props.selectedFoundationId ? "bg-indigo-600 text-white border-indigo-600 shadow-sm" : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"]
								}, toDisplayString(f.name) + " (" + toDisplayString(f.tenants_count) + " unit) ", 11, ["onClick"]);
							}), 128))])) : createCommentVNode("", true),
							selectedFoundation.value ? (openBlock(), createBlock(Fragment, { key: 2 }, [createVNode("div", { class: "grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4" }, [
								createVNode("div", { class: "bg-white border border-slate-200 rounded-2xl p-4 shadow-sm" }, [createVNode("div", { class: "text-[11px] font-semibold uppercase tracking-wide text-slate-500" }, "Unit Sekolah"), createVNode("div", { class: "text-2xl font-bold text-slate-900 mt-1" }, toDisplayString(__props.summary.schools), 1)]),
								createVNode("div", { class: "bg-white border border-slate-200 rounded-2xl p-4 shadow-sm" }, [createVNode("div", { class: "text-[11px] font-semibold uppercase tracking-wide text-slate-500" }, "Total Siswa Aktif"), createVNode("div", { class: "text-2xl font-bold text-indigo-600 mt-1" }, toDisplayString(__props.summary.students), 1)]),
								createVNode("div", { class: "bg-white border border-slate-200 rounded-2xl p-4 shadow-sm" }, [createVNode("div", { class: "text-[11px] font-semibold uppercase tracking-wide text-slate-500" }, "Total Guru"), createVNode("div", { class: "text-2xl font-bold text-sky-600 mt-1" }, toDisplayString(__props.summary.teachers), 1)]),
								createVNode("div", { class: "bg-white border border-slate-200 rounded-2xl p-4 shadow-sm" }, [createVNode("div", { class: "text-[11px] font-semibold uppercase tracking-wide text-slate-500" }, "SPP Terkumpul"), createVNode("div", { class: "text-base font-bold text-emerald-700 mt-2 truncate" }, toDisplayString(formatRupiah(__props.summary.collected)), 1)]),
								createVNode("div", { class: "bg-white border border-slate-200 rounded-2xl p-4 shadow-sm" }, [createVNode("div", { class: "text-[11px] font-semibold uppercase tracking-wide text-slate-500" }, "Sisa Tunggakan"), createVNode("div", { class: "text-base font-bold text-rose-600 mt-2 truncate" }, toDisplayString(formatRupiah(__props.summary.outstanding)), 1)])
							]), createVNode("div", { class: "bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden" }, [createVNode("div", { class: "px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2" }, [createVNode("div", { class: "text-xs font-bold uppercase text-slate-600" }, "Perbandingan Unit — " + toDisplayString(selectedFoundation.value.name), 1), createVNode("button", {
								type: "button",
								onClick: ($event) => deleteFoundation(selectedFoundation.value),
								class: "text-[11px] font-bold text-rose-600 hover:underline"
							}, "Hapus Grup", 8, ["onClick"])]), createVNode("div", { class: "overflow-x-auto" }, [createVNode("table", { class: "w-full text-left border-collapse" }, [createVNode("thead", { class: "bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200" }, [createVNode("tr", null, [
								createVNode("th", { class: "py-3 px-4" }, "Unit Sekolah"),
								createVNode("th", { class: "py-3 px-4 text-center" }, "Siswa"),
								createVNode("th", { class: "py-3 px-4 text-center" }, "Guru"),
								createVNode("th", { class: "py-3 px-4 text-right" }, "Terbayar"),
								createVNode("th", { class: "py-3 px-4 text-right" }, "Tunggakan"),
								createVNode("th", { class: "py-3 px-4 text-center" }, "Rasio Bayar"),
								createVNode("th", { class: "py-3 px-4 text-right" }, "Nilai Aset"),
								createVNode("th", { class: "py-3 px-4 text-center" }, "Arsip Surat")
							])]), createVNode("tbody", { class: "divide-y divide-slate-100 text-xs" }, [(openBlock(true), createBlock(Fragment, null, renderList(__props.unitReports, (u) => {
								return openBlock(), createBlock("tr", {
									key: u.tenant_id,
									class: "hover:bg-slate-50/70"
								}, [
									createVNode("td", { class: "py-3 px-4 font-bold text-slate-900" }, toDisplayString(u.name), 1),
									createVNode("td", { class: "py-3 px-4 text-center" }, toDisplayString(u.students), 1),
									createVNode("td", { class: "py-3 px-4 text-center" }, toDisplayString(u.teachers), 1),
									createVNode("td", { class: "py-3 px-4 text-right font-mono text-emerald-700" }, toDisplayString(formatRupiah(u.collected)), 1),
									createVNode("td", { class: "py-3 px-4 text-right font-mono text-rose-600" }, toDisplayString(formatRupiah(u.outstanding)), 1),
									createVNode("td", { class: "py-3 px-4 text-center" }, [createVNode("span", { class: "px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200" }, toDisplayString(u.collection_rate) + "%", 1)]),
									createVNode("td", { class: "py-3 px-4 text-right font-mono" }, toDisplayString(formatRupiah(u.asset_value)), 1),
									createVNode("td", { class: "py-3 px-4 text-center" }, toDisplayString(u.letters), 1)
								]);
							}), 128)), !__props.unitReports.length ? (openBlock(), createBlock("tr", { key: 0 }, [createVNode("td", {
								colspan: "8",
								class: "py-10 text-center text-slate-400"
							}, [
								createTextVNode("Belum ada unit sekolah ditautkan. Klik "),
								createVNode("strong", null, "Atur Unit Sekolah"),
								createTextVNode(" untuk mulai menggabungkan data.")
							])])) : createCommentVNode("", true)])])])])], 64)) : (openBlock(), createBlock("div", {
								key: 3,
								class: "bg-white border border-slate-200 rounded-2xl p-12 text-center text-xs text-slate-400"
							}, [
								createTextVNode(" Belum ada grup yayasan. Klik "),
								createVNode("strong", null, "+ Tambah Yayasan"),
								createTextVNode(" untuk mulai memantau beberapa sekolah dalam satu dashboard. ")
							]))
						]),
						showCreateModal.value ? (openBlock(), createBlock("div", {
							key: 0,
							class: "fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
						}, [createVNode("div", { class: "bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 space-y-4" }, [createVNode("div", { class: "flex items-center justify-between border-b border-slate-100 pb-3" }, [createVNode("h2", { class: "text-base font-bold text-slate-900" }, "Tambah Grup Yayasan"), createVNode("button", {
							type: "button",
							onClick: ($event) => showCreateModal.value = false,
							class: "text-slate-400 hover:text-slate-700 font-bold"
						}, "×", 8, ["onClick"])]), createVNode("form", {
							onSubmit: withModifiers(submitCreate, ["prevent"]),
							class: "space-y-3 text-xs"
						}, [
							createVNode("div", null, [createVNode("label", { class: "font-bold text-slate-700 block mb-1" }, "Nama Yayasan"), withDirectives(createVNode("input", {
								"onUpdate:modelValue": ($event) => unref(createForm).name = $event,
								type: "text",
								required: "",
								placeholder: "Contoh: Yayasan Pendidikan Nusantara",
								class: "w-full rounded-xl border-slate-300 text-xs"
							}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(createForm).name]])]),
							createVNode("div", { class: "grid grid-cols-2 gap-3" }, [createVNode("div", null, [createVNode("label", { class: "font-bold text-slate-700 block mb-1" }, "Kode (opsional)"), withDirectives(createVNode("input", {
								"onUpdate:modelValue": ($event) => unref(createForm).code = $event,
								type: "text",
								placeholder: "YPN-01",
								class: "w-full rounded-xl border-slate-300 text-xs font-mono"
							}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(createForm).code]])]), createVNode("div", null, [createVNode("label", { class: "font-bold text-slate-700 block mb-1" }, "Ketua Yayasan"), withDirectives(createVNode("input", {
								"onUpdate:modelValue": ($event) => unref(createForm).head_name = $event,
								type: "text",
								class: "w-full rounded-xl border-slate-300 text-xs"
							}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(createForm).head_name]])])]),
							createVNode("div", null, [createVNode("label", { class: "font-bold text-slate-700 block mb-1" }, "Pilih Unit Sekolah"), createVNode("div", { class: "max-h-40 overflow-y-auto border border-slate-200 rounded-xl p-2 space-y-1" }, [(openBlock(true), createBlock(Fragment, null, renderList(__props.allTenants, (t) => {
								return openBlock(), createBlock("label", {
									key: t.id,
									class: "flex items-center gap-2 px-2 py-1 hover:bg-slate-50 rounded-lg cursor-pointer"
								}, [withDirectives(createVNode("input", {
									"onUpdate:modelValue": ($event) => unref(createForm).tenant_ids = $event,
									value: t.id,
									type: "checkbox",
									class: "rounded border-slate-300 text-indigo-600"
								}, null, 8, ["onUpdate:modelValue", "value"]), [[vModelCheckbox, unref(createForm).tenant_ids]]), createVNode("span", null, toDisplayString(t.name), 1)]);
							}), 128))])]),
							createVNode("div", { class: "flex justify-end gap-2 pt-2" }, [createVNode("button", {
								type: "button",
								onClick: ($event) => showCreateModal.value = false,
								class: "px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-bold"
							}, "Batal", 8, ["onClick"]), createVNode("button", {
								type: "submit",
								disabled: unref(createForm).processing,
								class: "px-4 py-2 rounded-xl bg-slate-900 text-white font-bold"
							}, "Simpan", 8, ["disabled"])])
						], 32)])])) : createCommentVNode("", true),
						showSyncModal.value ? (openBlock(), createBlock("div", {
							key: 1,
							class: "fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
						}, [createVNode("div", { class: "bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md p-6 space-y-4" }, [createVNode("div", { class: "flex items-center justify-between border-b border-slate-100 pb-3" }, [createVNode("h2", { class: "text-sm font-bold text-slate-900" }, "Atur Unit Sekolah"), createVNode("button", {
							type: "button",
							onClick: ($event) => showSyncModal.value = false,
							class: "text-slate-400 hover:text-slate-700 font-bold"
						}, "×", 8, ["onClick"])]), createVNode("form", {
							onSubmit: withModifiers(submitSync, ["prevent"]),
							class: "space-y-3 text-xs"
						}, [createVNode("div", { class: "max-h-64 overflow-y-auto border border-slate-200 rounded-xl p-2 space-y-1" }, [(openBlock(true), createBlock(Fragment, null, renderList(__props.allTenants, (t) => {
							return openBlock(), createBlock("label", {
								key: t.id,
								class: "flex items-center gap-2 px-2 py-1.5 hover:bg-slate-50 rounded-lg cursor-pointer"
							}, [withDirectives(createVNode("input", {
								"onUpdate:modelValue": ($event) => unref(syncForm).tenant_ids = $event,
								value: t.id,
								type: "checkbox",
								class: "rounded border-slate-300 text-indigo-600"
							}, null, 8, ["onUpdate:modelValue", "value"]), [[vModelCheckbox, unref(syncForm).tenant_ids]]), createVNode("span", null, toDisplayString(t.name), 1)]);
						}), 128))]), createVNode("div", { class: "flex justify-end gap-2 pt-2" }, [createVNode("button", {
							type: "button",
							onClick: ($event) => showSyncModal.value = false,
							class: "px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-bold"
						}, "Batal", 8, ["onClick"]), createVNode("button", {
							type: "submit",
							disabled: unref(syncForm).processing,
							class: "px-4 py-2 rounded-xl bg-sky-600 text-white font-bold"
						}, "Simpan Perubahan", 8, ["disabled"])])], 32)])])) : createCommentVNode("", true)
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
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Central/Foundations/Index.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
