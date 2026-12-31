import { Fragment, createBlock, createCommentVNode, createTextVNode, createVNode, openBlock, ref, renderList, toDisplayString, unref, useSSRContext, vModelSelect, vModelText, withCtx, withDirectives, withKeys, withModifiers } from "vue";
import { ssrIncludeBooleanAttr, ssrInterpolate, ssrLooseContain, ssrLooseEqual, ssrRenderAttr, ssrRenderClass, ssrRenderComponent, ssrRenderList } from "vue/server-renderer";
import { Head, router, useForm, usePage } from "@inertiajs/vue3";
import { t as _sfc_main$1 } from "./AuthenticatedLayout-BjtEgjPw.js";
// resources/js/Pages/Central/Invoices/Index.vue
var _sfc_main = {
	__name: "Index",
	__ssrInlineRender: true,
	props: {
		invoices: Object,
		tenants: {
			type: Array,
			default: () => []
		},
		plans: {
			type: Array,
			default: () => []
		},
		filters: Object,
		stats: Object
	},
	setup(__props) {
		const props = __props;
		const page = usePage();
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
		const search = ref(props.filters?.search || "");
		const status = ref(props.filters?.status || "");
		const showCreateModal = ref(false);
		const showRejectModal = ref(false);
		const selectedInvoice = ref(null);
		const createForm = useForm({
			tenant_id: "",
			plan_id: "",
			billing_cycle: "monthly",
			amount: "",
			due_date: "",
			notes: ""
		});
		const rejectForm = useForm({ notes: "" });
		const formatCurrency = (val) => new Intl.NumberFormat("id-ID", {
			style: "currency",
			currency: "IDR",
			minimumFractionDigits: 0
		}).format(Number(val || 0));
		const applyFilters = () => {
			router.get(route("central.invoices.index"), {
				search: search.value || void 0,
				status: status.value || void 0
			}, {
				preserveState: true,
				replace: true
			});
		};
		const submitCreate = () => {
			createForm.post(route("central.invoices.store"), { onSuccess: () => {
				showCreateModal.value = false;
				createForm.reset();
			} });
		};
		const approveInvoice = (inv) => {
			if (!confirm(`Verifikasi lunas & aktifkan paket untuk ${inv.school_name} (${inv.invoice_number})?`)) return;
			router.post(route("central.invoices.mark-paid", inv.id), {}, { preserveScroll: true });
		};
		const openRejectModal = (inv) => {
			selectedInvoice.value = inv;
			rejectForm.reset();
			rejectForm.clearErrors();
			showRejectModal.value = true;
		};
		const submitReject = () => {
			if (!selectedInvoice.value) return;
			rejectForm.post(route("central.invoices.reject", selectedInvoice.value.id), {
				preserveScroll: true,
				onSuccess: () => {
					showRejectModal.value = false;
				}
			});
		};
		const statusBadge = (inv) => {
			if (inv.status === "paid") return {
				text: "LUNAS",
				cls: "bg-emerald-100 text-emerald-700"
			};
			if (inv.payment_reference === "MENUNGGU_VERIFIKASI") return {
				text: "BUTUH VERIFIKASI",
				cls: "bg-amber-100 text-amber-800"
			};
			if (inv.payment_reference === "DITOLAK") return {
				text: "DITOLAK",
				cls: "bg-rose-100 text-rose-700"
			};
			if (inv.status === "expired" || inv.status === "failed") return {
				text: inv.status.toUpperCase(),
				cls: "bg-rose-100 text-rose-700"
			};
			return {
				text: "BELUM BAYAR",
				cls: "bg-slate-100 text-slate-700"
			};
		};
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push(ssrRenderComponent(unref(Head), { title: "Tagihan & Pembayaran SaaS - Central" }, null, _parent));
			_push(ssrRenderComponent(_sfc_main$1, {
				menus,
				"section-title": "SaaS Platform Central"
			}, {
				header: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`<div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"${_scopeId}><div${_scopeId}><h1 class="text-xl font-black text-slate-800 dark:text-white tracking-wide"${_scopeId}> Tagihan &amp; Verifikasi Langganan SaaS </h1><p class="text-xs text-slate-500 dark:text-slate-400 mt-1"${_scopeId}> Terbitkan invoice manual, verifikasi bukti transfer sekolah, dan aktifkan masa berlaku otomatis. </p></div><button type="button" class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-lg shadow-indigo-600/20"${_scopeId}> + Terbitkan Invoice Sekolah </button></div>`);
					else return [createVNode("div", { class: "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4" }, [createVNode("div", null, [createVNode("h1", { class: "text-xl font-black text-slate-800 dark:text-white tracking-wide" }, " Tagihan & Verifikasi Langganan SaaS "), createVNode("p", { class: "text-xs text-slate-500 dark:text-slate-400 mt-1" }, " Terbitkan invoice manual, verifikasi bukti transfer sekolah, dan aktifkan masa berlaku otomatis. ")]), createVNode("button", {
						type: "button",
						onClick: ($event) => showCreateModal.value = true,
						class: "inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-lg shadow-indigo-600/20"
					}, " + Terbitkan Invoice Sekolah ", 8, ["onClick"])])];
				}),
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(`<div class="p-6 space-y-6"${_scopeId}>`);
						if (unref(page).props.flash?.success) _push(`<div class="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-xs font-bold text-emerald-800"${_scopeId}>${ssrInterpolate(unref(page).props.flash.success)}</div>`);
						else _push(`<!---->`);
						_push(`<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"${_scopeId}><div class="bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-200 dark:border-slate-700/60 shadow-sm"${_scopeId}><span class="text-xs font-semibold text-slate-500 uppercase"${_scopeId}>Total Pendapatan Lunas</span><div class="text-2xl font-black text-emerald-600 mt-1"${_scopeId}>${ssrInterpolate(formatCurrency(__props.stats.total_paid_revenue))}</div></div><div class="bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-200 dark:border-slate-700/60 shadow-sm"${_scopeId}><span class="text-xs font-semibold text-slate-500 uppercase"${_scopeId}>Pendapatan Bulan Ini</span><div class="text-2xl font-black text-indigo-600 mt-1"${_scopeId}>${ssrInterpolate(formatCurrency(__props.stats.paid_this_month))}</div></div><div class="bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-200 dark:border-slate-700/60 shadow-sm"${_scopeId}><span class="text-xs font-semibold text-slate-500 uppercase"${_scopeId}>Butuh Verifikasi Transfer</span><div class="text-2xl font-black text-amber-600 mt-1"${_scopeId}>${ssrInterpolate(__props.stats.pending_verification_count)}</div></div><div class="bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-200 dark:border-slate-700/60 shadow-sm"${_scopeId}><span class="text-xs font-semibold text-slate-500 uppercase"${_scopeId}>Total Belum Dibayar</span><div class="text-2xl font-black text-slate-800 dark:text-white mt-1"${_scopeId}>${ssrInterpolate(__props.stats.unpaid_count)}</div></div></div><div class="bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-200 dark:border-slate-700/60 flex flex-wrap items-center gap-3"${_scopeId}><input${ssrRenderAttr("value", search.value)} type="text" placeholder="Cari no. invoice, nama sekolah, atau NPSN..." class="flex-1 min-w-[220px] px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"${_scopeId}><select class="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"${_scopeId}><option value=""${ssrIncludeBooleanAttr(Array.isArray(status.value) ? ssrLooseContain(status.value, "") : ssrLooseEqual(status.value, "")) ? " selected" : ""}${_scopeId}>Semua Status</option><option value="waiting_verification"${ssrIncludeBooleanAttr(Array.isArray(status.value) ? ssrLooseContain(status.value, "waiting_verification") : ssrLooseEqual(status.value, "waiting_verification")) ? " selected" : ""}${_scopeId}>Butuh Verifikasi Manual</option><option value="unpaid"${ssrIncludeBooleanAttr(Array.isArray(status.value) ? ssrLooseContain(status.value, "unpaid") : ssrLooseEqual(status.value, "unpaid")) ? " selected" : ""}${_scopeId}>Belum Dibayar</option><option value="paid"${ssrIncludeBooleanAttr(Array.isArray(status.value) ? ssrLooseContain(status.value, "paid") : ssrLooseEqual(status.value, "paid")) ? " selected" : ""}${_scopeId}>Lunas</option><option value="expired"${ssrIncludeBooleanAttr(Array.isArray(status.value) ? ssrLooseContain(status.value, "expired") : ssrLooseEqual(status.value, "expired")) ? " selected" : ""}${_scopeId}>Kedaluwarsa</option></select><button type="button" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold"${_scopeId}> Filter </button></div><div class="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700/60 shadow-sm overflow-hidden"${_scopeId}><div class="overflow-x-auto"${_scopeId}><table class="w-full text-left border-collapse"${_scopeId}><thead class="bg-slate-50 dark:bg-slate-900/50 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200 dark:border-slate-700"${_scopeId}><tr${_scopeId}><th class="py-3 px-4"${_scopeId}>Invoice</th><th class="py-3 px-4"${_scopeId}>Sekolah Mitra</th><th class="py-3 px-4"${_scopeId}>Paket &amp; Siklus</th><th class="py-3 px-4"${_scopeId}>Nominal</th><th class="py-3 px-4"${_scopeId}>Status</th><th class="py-3 px-4"${_scopeId}>Catatan</th><th class="py-3 px-4 text-right"${_scopeId}>Aksi</th></tr></thead><tbody class="divide-y divide-slate-100 dark:divide-slate-700/50 text-xs"${_scopeId}><!--[-->`);
						ssrRenderList(__props.invoices.data, (inv) => {
							_push(`<tr class="hover:bg-slate-50/60 dark:hover:bg-slate-700/30"${_scopeId}><td class="py-3.5 px-4 font-mono font-bold text-slate-900 dark:text-white"${_scopeId}>${ssrInterpolate(inv.invoice_number)} <div class="text-[11px] font-sans font-normal text-slate-400"${_scopeId}>${ssrInterpolate(inv.created_at)}</div></td><td class="py-3.5 px-4"${_scopeId}><div class="font-bold text-slate-800 dark:text-slate-100"${_scopeId}>${ssrInterpolate(inv.school_name)}</div><div class="text-[11px] text-indigo-600 font-mono"${_scopeId}>NPSN: ${ssrInterpolate(inv.npsn)}</div></td><td class="py-3.5 px-4"${_scopeId}><div class="font-semibold"${_scopeId}>${ssrInterpolate(inv.plan_name)}</div><div class="text-[11px] text-slate-500"${_scopeId}>${ssrInterpolate(inv.billing_cycle === "yearly" ? "Tahunan" : "Bulanan")}</div></td><td class="py-3.5 px-4 font-bold"${_scopeId}>${ssrInterpolate(formatCurrency(inv.amount))}</td><td class="py-3.5 px-4"${_scopeId}><span class="${ssrRenderClass(["inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold", statusBadge(inv).cls])}"${_scopeId}>${ssrInterpolate(statusBadge(inv).text)}</span>`);
							if (inv.paid_at) _push(`<div class="text-[10px] text-slate-400 mt-1"${_scopeId}>${ssrInterpolate(inv.paid_at)}</div>`);
							else _push(`<!---->`);
							_push(`</td><td class="py-3.5 px-4 text-slate-600 dark:text-slate-300 max-w-xs"${_scopeId}>${ssrInterpolate(inv.notes || "-")}</td><td class="py-3.5 px-4 text-right"${_scopeId}><div class="inline-flex flex-wrap items-center justify-end gap-1.5"${_scopeId}>`);
							if (inv.has_proof) _push(`<a${ssrRenderAttr("href", _ctx.route("central.invoices.proof", inv.id))} target="_blank" class="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold"${_scopeId}> Bukti </a>`);
							else _push(`<!---->`);
							if (inv.status !== "paid") {
								_push(`<!--[--><button type="button" class="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold"${_scopeId}> Setujui &amp; Aktifkan </button>`);
								if (inv.has_proof) _push(`<button type="button" class="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold"${_scopeId}> Tolak </button>`);
								else _push(`<!---->`);
								_push(`<!--]-->`);
							} else _push(`<!---->`);
							_push(`</div></td></tr>`);
						});
						_push(`<!--]-->`);
						if (!__props.invoices.data || __props.invoices.data.length === 0) _push(`<tr${_scopeId}><td colspan="7" class="py-8 text-center text-slate-400"${_scopeId}>Belum ada data invoice SaaS.</td></tr>`);
						else _push(`<!---->`);
						_push(`</tbody></table></div></div></div>`);
						if (showCreateModal.value) {
							_push(`<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"${_scopeId}><div class="bg-white dark:bg-slate-800 rounded-2xl max-w-md w-full p-6 border border-slate-200 dark:border-slate-700 space-y-4"${_scopeId}><div class="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-3"${_scopeId}><h3 class="text-sm font-bold text-slate-900 dark:text-white"${_scopeId}>Terbitkan Invoice Langganan</h3><button type="button" class="text-slate-400 hover:text-slate-600 font-bold"${_scopeId}>✕</button></div><form class="space-y-3 text-xs"${_scopeId}><div${_scopeId}><label class="block font-semibold mb-1"${_scopeId}>Sekolah</label><select required class="w-full rounded-xl border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"${_scopeId}><option value=""${ssrIncludeBooleanAttr(Array.isArray(unref(createForm).tenant_id) ? ssrLooseContain(unref(createForm).tenant_id, "") : ssrLooseEqual(unref(createForm).tenant_id, "")) ? " selected" : ""}${_scopeId}>-- Pilih Sekolah --</option><!--[-->`);
							ssrRenderList(__props.tenants, (t) => {
								_push(`<option${ssrRenderAttr("value", t.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(createForm).tenant_id) ? ssrLooseContain(unref(createForm).tenant_id, t.id) : ssrLooseEqual(unref(createForm).tenant_id, t.id)) ? " selected" : ""}${_scopeId}>${ssrInterpolate(t.school_name)} (${ssrInterpolate(t.npsn)})</option>`);
							});
							_push(`<!--]--></select></div><div class="grid grid-cols-2 gap-3"${_scopeId}><div${_scopeId}><label class="block font-semibold mb-1"${_scopeId}>Paket</label><select required class="w-full rounded-xl border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"${_scopeId}><option value=""${ssrIncludeBooleanAttr(Array.isArray(unref(createForm).plan_id) ? ssrLooseContain(unref(createForm).plan_id, "") : ssrLooseEqual(unref(createForm).plan_id, "")) ? " selected" : ""}${_scopeId}>-- Pilih Paket --</option><!--[-->`);
							ssrRenderList(__props.plans, (p) => {
								_push(`<option${ssrRenderAttr("value", p.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(createForm).plan_id) ? ssrLooseContain(unref(createForm).plan_id, p.id) : ssrLooseEqual(unref(createForm).plan_id, p.id)) ? " selected" : ""}${_scopeId}>${ssrInterpolate(p.name)}</option>`);
							});
							_push(`<!--]--></select></div><div${_scopeId}><label class="block font-semibold mb-1"${_scopeId}>Siklus</label><select class="w-full rounded-xl border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"${_scopeId}><option value="monthly"${ssrIncludeBooleanAttr(Array.isArray(unref(createForm).billing_cycle) ? ssrLooseContain(unref(createForm).billing_cycle, "monthly") : ssrLooseEqual(unref(createForm).billing_cycle, "monthly")) ? " selected" : ""}${_scopeId}>Bulanan</option><option value="yearly"${ssrIncludeBooleanAttr(Array.isArray(unref(createForm).billing_cycle) ? ssrLooseContain(unref(createForm).billing_cycle, "yearly") : ssrLooseEqual(unref(createForm).billing_cycle, "yearly")) ? " selected" : ""}${_scopeId}>Tahunan</option></select></div></div><div class="grid grid-cols-2 gap-3"${_scopeId}><div${_scopeId}><label class="block font-semibold mb-1"${_scopeId}>Nominal Kustom (Opsional)</label><input${ssrRenderAttr("value", unref(createForm).amount)} type="number" min="0" placeholder="Otomatis dari paket" class="w-full rounded-xl border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"${_scopeId}></div><div${_scopeId}><label class="block font-semibold mb-1"${_scopeId}>Jatuh Tempo</label><input${ssrRenderAttr("value", unref(createForm).due_date)} type="date" class="w-full rounded-xl border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"${_scopeId}></div></div><div${_scopeId}><label class="block font-semibold mb-1"${_scopeId}>Catatan</label><textarea rows="2" class="w-full rounded-xl border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"${_scopeId}>${ssrInterpolate(unref(createForm).notes)}</textarea></div><div class="pt-2 flex justify-end gap-2"${_scopeId}><button type="button" class="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-semibold"${_scopeId}>Batal</button><button type="submit"${ssrIncludeBooleanAttr(unref(createForm).processing) ? " disabled" : ""} class="px-4 py-2 rounded-xl bg-indigo-600 text-white font-bold"${_scopeId}>Terbitkan Invoice</button></div></form></div></div>`);
						} else _push(`<!---->`);
						if (showRejectModal.value) _push(`<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"${_scopeId}><div class="bg-white dark:bg-slate-800 rounded-2xl max-w-md w-full p-6 border border-slate-200 dark:border-slate-700 space-y-4"${_scopeId}><h3 class="text-sm font-bold text-slate-900 dark:text-white"${_scopeId}>Tolak Bukti Transfer (${ssrInterpolate(selectedInvoice.value?.invoice_number)})</h3><form class="space-y-3 text-xs"${_scopeId}><div${_scopeId}><label class="block font-semibold mb-1"${_scopeId}>Alasan Penolakan</label><textarea required rows="3" placeholder="Misal: Nominal transfer tidak sesuai atau gambar buram" class="w-full rounded-xl border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"${_scopeId}>${ssrInterpolate(unref(rejectForm).notes)}</textarea></div><div class="pt-2 flex justify-end gap-2"${_scopeId}><button type="button" class="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-semibold"${_scopeId}>Batal</button><button type="submit"${ssrIncludeBooleanAttr(unref(rejectForm).processing) ? " disabled" : ""} class="px-4 py-2 rounded-xl bg-rose-600 text-white font-bold"${_scopeId}>Tolak Bukti</button></div></form></div></div>`);
						else _push(`<!---->`);
					} else return [
						createVNode("div", { class: "p-6 space-y-6" }, [
							unref(page).props.flash?.success ? (openBlock(), createBlock("div", {
								key: 0,
								class: "rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-xs font-bold text-emerald-800"
							}, toDisplayString(unref(page).props.flash.success), 1)) : createCommentVNode("", true),
							createVNode("div", { class: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" }, [
								createVNode("div", { class: "bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-200 dark:border-slate-700/60 shadow-sm" }, [createVNode("span", { class: "text-xs font-semibold text-slate-500 uppercase" }, "Total Pendapatan Lunas"), createVNode("div", { class: "text-2xl font-black text-emerald-600 mt-1" }, toDisplayString(formatCurrency(__props.stats.total_paid_revenue)), 1)]),
								createVNode("div", { class: "bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-200 dark:border-slate-700/60 shadow-sm" }, [createVNode("span", { class: "text-xs font-semibold text-slate-500 uppercase" }, "Pendapatan Bulan Ini"), createVNode("div", { class: "text-2xl font-black text-indigo-600 mt-1" }, toDisplayString(formatCurrency(__props.stats.paid_this_month)), 1)]),
								createVNode("div", { class: "bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-200 dark:border-slate-700/60 shadow-sm" }, [createVNode("span", { class: "text-xs font-semibold text-slate-500 uppercase" }, "Butuh Verifikasi Transfer"), createVNode("div", { class: "text-2xl font-black text-amber-600 mt-1" }, toDisplayString(__props.stats.pending_verification_count), 1)]),
								createVNode("div", { class: "bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-200 dark:border-slate-700/60 shadow-sm" }, [createVNode("span", { class: "text-xs font-semibold text-slate-500 uppercase" }, "Total Belum Dibayar"), createVNode("div", { class: "text-2xl font-black text-slate-800 dark:text-white mt-1" }, toDisplayString(__props.stats.unpaid_count), 1)])
							]),
							createVNode("div", { class: "bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-200 dark:border-slate-700/60 flex flex-wrap items-center gap-3" }, [
								withDirectives(createVNode("input", {
									"onUpdate:modelValue": ($event) => search.value = $event,
									onKeyup: withKeys(applyFilters, ["enter"]),
									type: "text",
									placeholder: "Cari no. invoice, nama sekolah, atau NPSN...",
									class: "flex-1 min-w-[220px] px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
								}, null, 40, ["onUpdate:modelValue"]), [[vModelText, search.value]]),
								withDirectives(createVNode("select", {
									"onUpdate:modelValue": ($event) => status.value = $event,
									onChange: applyFilters,
									class: "px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
								}, [
									createVNode("option", { value: "" }, "Semua Status"),
									createVNode("option", { value: "waiting_verification" }, "Butuh Verifikasi Manual"),
									createVNode("option", { value: "unpaid" }, "Belum Dibayar"),
									createVNode("option", { value: "paid" }, "Lunas"),
									createVNode("option", { value: "expired" }, "Kedaluwarsa")
								], 40, ["onUpdate:modelValue"]), [[vModelSelect, status.value]]),
								createVNode("button", {
									type: "button",
									onClick: applyFilters,
									class: "px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold"
								}, " Filter ")
							]),
							createVNode("div", { class: "bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700/60 shadow-sm overflow-hidden" }, [createVNode("div", { class: "overflow-x-auto" }, [createVNode("table", { class: "w-full text-left border-collapse" }, [createVNode("thead", { class: "bg-slate-50 dark:bg-slate-900/50 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200 dark:border-slate-700" }, [createVNode("tr", null, [
								createVNode("th", { class: "py-3 px-4" }, "Invoice"),
								createVNode("th", { class: "py-3 px-4" }, "Sekolah Mitra"),
								createVNode("th", { class: "py-3 px-4" }, "Paket & Siklus"),
								createVNode("th", { class: "py-3 px-4" }, "Nominal"),
								createVNode("th", { class: "py-3 px-4" }, "Status"),
								createVNode("th", { class: "py-3 px-4" }, "Catatan"),
								createVNode("th", { class: "py-3 px-4 text-right" }, "Aksi")
							])]), createVNode("tbody", { class: "divide-y divide-slate-100 dark:divide-slate-700/50 text-xs" }, [(openBlock(true), createBlock(Fragment, null, renderList(__props.invoices.data, (inv) => {
								return openBlock(), createBlock("tr", {
									key: inv.id,
									class: "hover:bg-slate-50/60 dark:hover:bg-slate-700/30"
								}, [
									createVNode("td", { class: "py-3.5 px-4 font-mono font-bold text-slate-900 dark:text-white" }, [createTextVNode(toDisplayString(inv.invoice_number) + " ", 1), createVNode("div", { class: "text-[11px] font-sans font-normal text-slate-400" }, toDisplayString(inv.created_at), 1)]),
									createVNode("td", { class: "py-3.5 px-4" }, [createVNode("div", { class: "font-bold text-slate-800 dark:text-slate-100" }, toDisplayString(inv.school_name), 1), createVNode("div", { class: "text-[11px] text-indigo-600 font-mono" }, "NPSN: " + toDisplayString(inv.npsn), 1)]),
									createVNode("td", { class: "py-3.5 px-4" }, [createVNode("div", { class: "font-semibold" }, toDisplayString(inv.plan_name), 1), createVNode("div", { class: "text-[11px] text-slate-500" }, toDisplayString(inv.billing_cycle === "yearly" ? "Tahunan" : "Bulanan"), 1)]),
									createVNode("td", { class: "py-3.5 px-4 font-bold" }, toDisplayString(formatCurrency(inv.amount)), 1),
									createVNode("td", { class: "py-3.5 px-4" }, [createVNode("span", { class: ["inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold", statusBadge(inv).cls] }, toDisplayString(statusBadge(inv).text), 3), inv.paid_at ? (openBlock(), createBlock("div", {
										key: 0,
										class: "text-[10px] text-slate-400 mt-1"
									}, toDisplayString(inv.paid_at), 1)) : createCommentVNode("", true)]),
									createVNode("td", { class: "py-3.5 px-4 text-slate-600 dark:text-slate-300 max-w-xs" }, toDisplayString(inv.notes || "-"), 1),
									createVNode("td", { class: "py-3.5 px-4 text-right" }, [createVNode("div", { class: "inline-flex flex-wrap items-center justify-end gap-1.5" }, [inv.has_proof ? (openBlock(), createBlock("a", {
										key: 0,
										href: _ctx.route("central.invoices.proof", inv.id),
										target: "_blank",
										class: "px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold"
									}, " Bukti ", 8, ["href"])) : createCommentVNode("", true), inv.status !== "paid" ? (openBlock(), createBlock(Fragment, { key: 1 }, [createVNode("button", {
										type: "button",
										onClick: ($event) => approveInvoice(inv),
										class: "px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
									}, " Setujui & Aktifkan ", 8, ["onClick"]), inv.has_proof ? (openBlock(), createBlock("button", {
										key: 0,
										type: "button",
										onClick: ($event) => openRejectModal(inv),
										class: "px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold"
									}, " Tolak ", 8, ["onClick"])) : createCommentVNode("", true)], 64)) : createCommentVNode("", true)])])
								]);
							}), 128)), !__props.invoices.data || __props.invoices.data.length === 0 ? (openBlock(), createBlock("tr", { key: 0 }, [createVNode("td", {
								colspan: "7",
								class: "py-8 text-center text-slate-400"
							}, "Belum ada data invoice SaaS.")])) : createCommentVNode("", true)])])])])
						]),
						showCreateModal.value ? (openBlock(), createBlock("div", {
							key: 0,
							class: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
						}, [createVNode("div", { class: "bg-white dark:bg-slate-800 rounded-2xl max-w-md w-full p-6 border border-slate-200 dark:border-slate-700 space-y-4" }, [createVNode("div", { class: "flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-3" }, [createVNode("h3", { class: "text-sm font-bold text-slate-900 dark:text-white" }, "Terbitkan Invoice Langganan"), createVNode("button", {
							type: "button",
							onClick: ($event) => showCreateModal.value = false,
							class: "text-slate-400 hover:text-slate-600 font-bold"
						}, "✕", 8, ["onClick"])]), createVNode("form", {
							onSubmit: withModifiers(submitCreate, ["prevent"]),
							class: "space-y-3 text-xs"
						}, [
							createVNode("div", null, [createVNode("label", { class: "block font-semibold mb-1" }, "Sekolah"), withDirectives(createVNode("select", {
								"onUpdate:modelValue": ($event) => unref(createForm).tenant_id = $event,
								required: "",
								class: "w-full rounded-xl border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
							}, [createVNode("option", { value: "" }, "-- Pilih Sekolah --"), (openBlock(true), createBlock(Fragment, null, renderList(__props.tenants, (t) => {
								return openBlock(), createBlock("option", {
									key: t.id,
									value: t.id
								}, toDisplayString(t.school_name) + " (" + toDisplayString(t.npsn) + ")", 9, ["value"]);
							}), 128))], 8, ["onUpdate:modelValue"]), [[vModelSelect, unref(createForm).tenant_id]])]),
							createVNode("div", { class: "grid grid-cols-2 gap-3" }, [createVNode("div", null, [createVNode("label", { class: "block font-semibold mb-1" }, "Paket"), withDirectives(createVNode("select", {
								"onUpdate:modelValue": ($event) => unref(createForm).plan_id = $event,
								required: "",
								class: "w-full rounded-xl border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
							}, [createVNode("option", { value: "" }, "-- Pilih Paket --"), (openBlock(true), createBlock(Fragment, null, renderList(__props.plans, (p) => {
								return openBlock(), createBlock("option", {
									key: p.id,
									value: p.id
								}, toDisplayString(p.name), 9, ["value"]);
							}), 128))], 8, ["onUpdate:modelValue"]), [[vModelSelect, unref(createForm).plan_id]])]), createVNode("div", null, [createVNode("label", { class: "block font-semibold mb-1" }, "Siklus"), withDirectives(createVNode("select", {
								"onUpdate:modelValue": ($event) => unref(createForm).billing_cycle = $event,
								class: "w-full rounded-xl border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
							}, [createVNode("option", { value: "monthly" }, "Bulanan"), createVNode("option", { value: "yearly" }, "Tahunan")], 8, ["onUpdate:modelValue"]), [[vModelSelect, unref(createForm).billing_cycle]])])]),
							createVNode("div", { class: "grid grid-cols-2 gap-3" }, [createVNode("div", null, [createVNode("label", { class: "block font-semibold mb-1" }, "Nominal Kustom (Opsional)"), withDirectives(createVNode("input", {
								"onUpdate:modelValue": ($event) => unref(createForm).amount = $event,
								type: "number",
								min: "0",
								placeholder: "Otomatis dari paket",
								class: "w-full rounded-xl border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
							}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(createForm).amount]])]), createVNode("div", null, [createVNode("label", { class: "block font-semibold mb-1" }, "Jatuh Tempo"), withDirectives(createVNode("input", {
								"onUpdate:modelValue": ($event) => unref(createForm).due_date = $event,
								type: "date",
								class: "w-full rounded-xl border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
							}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(createForm).due_date]])])]),
							createVNode("div", null, [createVNode("label", { class: "block font-semibold mb-1" }, "Catatan"), withDirectives(createVNode("textarea", {
								"onUpdate:modelValue": ($event) => unref(createForm).notes = $event,
								rows: "2",
								class: "w-full rounded-xl border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
							}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(createForm).notes]])]),
							createVNode("div", { class: "pt-2 flex justify-end gap-2" }, [createVNode("button", {
								type: "button",
								onClick: ($event) => showCreateModal.value = false,
								class: "px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-semibold"
							}, "Batal", 8, ["onClick"]), createVNode("button", {
								type: "submit",
								disabled: unref(createForm).processing,
								class: "px-4 py-2 rounded-xl bg-indigo-600 text-white font-bold"
							}, "Terbitkan Invoice", 8, ["disabled"])])
						], 32)])])) : createCommentVNode("", true),
						showRejectModal.value ? (openBlock(), createBlock("div", {
							key: 1,
							class: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
						}, [createVNode("div", { class: "bg-white dark:bg-slate-800 rounded-2xl max-w-md w-full p-6 border border-slate-200 dark:border-slate-700 space-y-4" }, [createVNode("h3", { class: "text-sm font-bold text-slate-900 dark:text-white" }, "Tolak Bukti Transfer (" + toDisplayString(selectedInvoice.value?.invoice_number) + ")", 1), createVNode("form", {
							onSubmit: withModifiers(submitReject, ["prevent"]),
							class: "space-y-3 text-xs"
						}, [createVNode("div", null, [createVNode("label", { class: "block font-semibold mb-1" }, "Alasan Penolakan"), withDirectives(createVNode("textarea", {
							"onUpdate:modelValue": ($event) => unref(rejectForm).notes = $event,
							required: "",
							rows: "3",
							placeholder: "Misal: Nominal transfer tidak sesuai atau gambar buram",
							class: "w-full rounded-xl border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
						}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(rejectForm).notes]])]), createVNode("div", { class: "pt-2 flex justify-end gap-2" }, [createVNode("button", {
							type: "button",
							onClick: ($event) => showRejectModal.value = false,
							class: "px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-semibold"
						}, "Batal", 8, ["onClick"]), createVNode("button", {
							type: "submit",
							disabled: unref(rejectForm).processing,
							class: "px-4 py-2 rounded-xl bg-rose-600 text-white font-bold"
						}, "Tolak Bukti", 8, ["disabled"])])], 32)])])) : createCommentVNode("", true)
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
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Central/Invoices/Index.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
