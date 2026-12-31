import { unref, useSSRContext } from "vue";
import { ssrInterpolate, ssrRenderClass, ssrRenderComponent } from "vue/server-renderer";
import { Head } from "@inertiajs/vue3";
// resources/js/Pages/Public/VerifyLetter.vue
var _sfc_main = {
	__name: "VerifyLetter",
	__ssrInlineRender: true,
	props: {
		valid: Boolean,
		token: String,
		letter: Object,
		school: Object
	},
	setup(__props) {
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push(ssrRenderComponent(unref(Head), { title: "Verifikasi Keaslian Surat" }, null, _parent));
			_push(`<div class="min-h-screen bg-slate-50 flex items-center justify-center p-4 font-sans text-slate-800"><div class="w-full max-w-lg bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden"><div class="${ssrRenderClass(["px-6 py-5 border-b", __props.valid ? "bg-emerald-50 border-emerald-200" : "bg-rose-50 border-rose-200"])}"><div class="${ssrRenderClass([__props.valid ? "text-emerald-700" : "text-rose-700", "text-[11px] font-bold uppercase tracking-wider"])}">${ssrInterpolate(__props.valid ? "Dokumen Resmi Terverifikasi" : "Dokumen Tidak Ditemukan")}</div><h1 class="text-lg font-bold text-slate-900 mt-1">${ssrInterpolate(__props.valid ? __props.school.name : "Verifikasi Gagal")}</h1>`);
			if (__props.valid) _push(`<p class="text-xs text-slate-600 mt-0.5">NPSN: ${ssrInterpolate(__props.school.npsn)} • ${ssrInterpolate(__props.school.address)}</p>`);
			else _push(`<!---->`);
			_push(`</div><div class="p-6 space-y-4 text-xs"><div class="flex items-center justify-between rounded-xl bg-slate-50 border border-slate-200 px-4 py-3"><span class="text-slate-500 font-semibold">Kode Verifikasi</span><span class="font-mono font-bold text-slate-900">${ssrInterpolate(__props.token)}</span></div>`);
			if (__props.valid && __props.letter) _push(`<div class="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden"><div class="px-4 py-2.5 flex justify-between gap-4"><span class="text-slate-500">Nomor Surat</span><span class="font-mono font-bold text-slate-900 text-right">${ssrInterpolate(__props.letter.reference_number)}</span></div><div class="px-4 py-2.5 flex justify-between gap-4"><span class="text-slate-500">Perihal</span><span class="font-bold text-slate-900 text-right">${ssrInterpolate(__props.letter.subject)}</span></div><div class="px-4 py-2.5 flex justify-between gap-4"><span class="text-slate-500">${ssrInterpolate(__props.letter.direction === "inbound" ? "Pengirim" : "Tujuan")}</span><span class="font-semibold text-slate-800 text-right">${ssrInterpolate(__props.letter.counterparty_name)}</span></div><div class="px-4 py-2.5 flex justify-between gap-4"><span class="text-slate-500">Tanggal Surat</span><span class="font-semibold text-slate-800">${ssrInterpolate(__props.letter.letter_date)}</span></div><div class="px-4 py-2.5 flex justify-between gap-4"><span class="text-slate-500">Penandatangan</span><span class="font-semibold text-slate-800 text-right">${ssrInterpolate(__props.letter.signer_name || "-")} (${ssrInterpolate(__props.letter.signer_title || "Kepala Sekolah")})</span></div><div class="px-4 py-2.5 flex justify-between gap-4"><span class="text-slate-500">Status</span><span class="font-bold uppercase text-emerald-700">${ssrInterpolate(__props.letter.status.replace("_", " "))}</span></div></div>`);
			else _push(`<p class="text-slate-600 leading-relaxed"> Kode verifikasi di atas tidak cocok dengan arsip resmi mana pun. Pastikan tautan atau kode QR berasal dari dokumen asli yang diterbitkan sekolah. </p>`);
			_push(`</div></div></div><!--]-->`);
		};
	}
};
var _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Public/VerifyLetter.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
