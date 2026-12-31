import { computed, createTextVNode, unref, useSSRContext, withCtx } from "vue";
import { ssrInterpolate, ssrRenderComponent } from "vue/server-renderer";
import { Head, Link, usePage } from "@inertiajs/vue3";
// resources/js/Pages/Subscription/Expired.vue
var _sfc_main = {
	__name: "Expired",
	__ssrInlineRender: true,
	props: {
		school: Object,
		subscription: Object
	},
	setup(__props) {
		const page = usePage();
		const canManageBilling = computed(() => {
			return (page.props.auth?.user?.roles || []).some((role) => [
				"admin",
				"kepala_sekolah",
				"operator"
			].includes(role));
		});
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push(ssrRenderComponent(unref(Head), { title: "Masa Aktif Langganan Berakhir" }, null, _parent));
			_push(`<div class="min-h-screen bg-slate-50 text-slate-800 flex items-center justify-center p-4"><div class="max-w-lg w-full bg-white border border-slate-200 rounded-3xl shadow-sm p-6 sm:p-8 space-y-6"><div class="flex items-start gap-4"><div class="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center shrink-0"><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg></div><div><span class="inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-rose-100 text-rose-700">${ssrInterpolate(__props.subscription.plan_name)} • ${ssrInterpolate(__props.subscription.state)}</span><h1 class="text-xl font-bold text-slate-900 mt-1.5">Akses Portal Sekolah Ditangguhkan</h1><p class="text-xs text-slate-500 mt-1">${ssrInterpolate(__props.school.name)} (NPSN: ${ssrInterpolate(__props.school.npsn)})</p></div></div><div class="p-4 rounded-2xl bg-rose-50/70 border border-rose-200 text-xs text-rose-900 leading-relaxed">${ssrInterpolate(__props.subscription.reason || "Masa aktif paket langganan sekolah telah berakhir.")} `);
			if (__props.subscription.expires_at) _push(`<div class="mt-1 font-semibold"> Berakhir pada: ${ssrInterpolate(__props.subscription.expires_at)}</div>`);
			else _push(`<!---->`);
			_push(`</div><div class="grid grid-cols-2 gap-3 text-xs"><div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200"><div class="text-slate-400 font-semibold uppercase text-[10px]">Siswa Terdaftar</div><div class="text-base font-bold text-slate-900 mt-1">${ssrInterpolate(__props.subscription.active_students)} `);
			if (__props.subscription.max_students) _push(`<span class="text-xs font-normal text-slate-500">/ ${ssrInterpolate(__props.subscription.max_students)}</span>`);
			else _push(`<!---->`);
			_push(`</div></div><div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200"><div class="text-slate-400 font-semibold uppercase text-[10px]">Guru &amp; PTK</div><div class="text-base font-bold text-slate-900 mt-1">${ssrInterpolate(__props.subscription.active_teachers)} `);
			if (__props.subscription.max_teachers) _push(`<span class="text-xs font-normal text-slate-500">/ ${ssrInterpolate(__props.subscription.max_teachers)}</span>`);
			else _push(`<!---->`);
			_push(`</div></div></div><p class="text-xs text-slate-600 leading-relaxed"> Silakan hubungi Administrator Platform SaaS untuk memperpanjang masa aktif atau mengaktifkan paket berlangganan agar seluruh guru, siswa, dan orang tua dapat kembali mengakses portal. </p><div class="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3"><span class="text-[11px] text-slate-400">Data sekolah tetap aman tersimpan.</span><div class="flex items-center gap-2">`);
			if (canManageBilling.value) _push(ssrRenderComponent(unref(Link), {
				href: _ctx.route("subscription.index"),
				class: "px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(` Perpanjang Paket `);
					else return [createTextVNode(" Perpanjang Paket ")];
				}),
				_: 1
			}, _parent));
			else _push(`<!---->`);
			_push(ssrRenderComponent(unref(Link), {
				href: _ctx.route("logout"),
				method: "post",
				as: "button",
				class: "px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(` Keluar dari Akun `);
					else return [createTextVNode(" Keluar dari Akun ")];
				}),
				_: 1
			}, _parent));
			_push(`</div></div></div></div><!--]-->`);
		};
	}
};
var _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Subscription/Expired.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
