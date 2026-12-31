import { createTextVNode, unref, useSSRContext, withCtx } from "vue";
import { ssrIncludeBooleanAttr, ssrInterpolate, ssrRenderAttr, ssrRenderComponent } from "vue/server-renderer";
import { Head, Link, useForm } from "@inertiajs/vue3";
// resources/js/Pages/Auth/ParentOtp.vue
var _sfc_main = {
	__name: "ParentOtp",
	__ssrInlineRender: true,
	props: {
		maskedPhone: String,
		status: String
	},
	setup(__props) {
		const form = useForm({ otp: "" });
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push(ssrRenderComponent(unref(Head), { title: "Verifikasi OTP WhatsApp - Portal Orang Tua" }, null, _parent));
			_push(`<div class="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4 font-sans"><div class="max-w-sm w-full bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-5"><div class="text-center space-y-1.5"><div class="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto font-black text-lg"> WA </div><h1 class="text-lg font-black text-white">Verifikasi OTP WhatsApp</h1><p class="text-xs text-slate-400"> Kami telah mengirimkan 6 digit kode OTP ke nomor <strong class="text-white">${ssrInterpolate(__props.maskedPhone)}</strong>. </p></div>`);
			if (__props.status) _push(`<div class="rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-3 text-xs text-emerald-300 font-semibold text-center">${ssrInterpolate(__props.status)}</div>`);
			else _push(`<!---->`);
			_push(`<form class="space-y-4"><div><input${ssrRenderAttr("value", unref(form).otp)} type="text" inputmode="numeric" maxlength="6" required placeholder="000000" class="w-full text-center tracking-[0.5em] text-2xl font-mono font-black py-3 rounded-2xl bg-slate-950 border border-slate-700 text-emerald-400 focus:ring-2 focus:ring-emerald-500 focus:outline-none" autofocus>`);
			if (unref(form).errors.otp) _push(`<p class="text-rose-400 text-xs mt-1.5 text-center">${ssrInterpolate(unref(form).errors.otp)}</p>`);
			else _push(`<!---->`);
			_push(`</div><button type="submit"${ssrIncludeBooleanAttr(unref(form).processing) ? " disabled" : ""} class="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-sm font-bold transition">${ssrInterpolate(unref(form).processing ? "Memverifikasi..." : "Verifikasi & Masuk")}</button></form><div class="flex items-center justify-between text-xs pt-2 border-t border-slate-800"><button type="button" class="text-indigo-400 hover:underline font-semibold"> Kirim ulang OTP </button>`);
			_push(ssrRenderComponent(unref(Link), {
				href: _ctx.route("login"),
				class: "text-slate-400 hover:text-white"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(` Kembali ke Login `);
					else return [createTextVNode(" Kembali ke Login ")];
				}),
				_: 1
			}, _parent));
			_push(`</div></div></div><!--]-->`);
		};
	}
};
var _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Auth/ParentOtp.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
