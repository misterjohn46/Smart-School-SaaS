import { createTextVNode, ref, unref, useSSRContext, withCtx } from "vue";
import { ssrIncludeBooleanAttr, ssrInterpolate, ssrRenderAttr, ssrRenderClass, ssrRenderComponent, ssrRenderList } from "vue/server-renderer";
import { Head, Link, useForm } from "@inertiajs/vue3";
// resources/js/Pages/Portal/ParentBook.vue
var _sfc_main = {
	__name: "ParentBook",
	__ssrInlineRender: true,
	props: {
		threads: {
			type: Array,
			default: () => []
		},
		children: {
			type: Array,
			default: () => []
		},
		flashStatus: String
	},
	setup(__props) {
		const categoryLabels = {
			akademik: "Akademik",
			perilaku: "Perilaku",
			kehadiran: "Kehadiran",
			umum: "Umum"
		};
		const activeReplyId = ref(null);
		const replyForm = useForm({ message: "" });
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push(ssrRenderComponent(unref(Head), { title: "Buku Penghubung - Portal Orang Tua" }, null, _parent));
			_push(`<div class="min-h-screen bg-slate-950 text-slate-100 font-sans pb-10"><header class="sticky top-0 z-20 bg-slate-900/90 backdrop-blur border-b border-slate-800 px-4 py-3 flex items-center justify-between gap-3"><div><h1 class="text-base font-bold text-white">Buku Penghubung</h1><p class="text-[11px] text-slate-400">Catatan resmi Wali Kelas &amp; Guru BK</p></div>`);
			_push(ssrRenderComponent(unref(Link), {
				href: _ctx.route("portal.parent"),
				class: "px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(` Kembali `);
					else return [createTextVNode(" Kembali ")];
				}),
				_: 1
			}, _parent));
			_push(`</header><main class="max-w-3xl mx-auto p-4 space-y-4">`);
			if (__props.flashStatus) _push(`<div class="rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 px-4 py-3 text-xs font-semibold">${ssrInterpolate(__props.flashStatus)}</div>`);
			else _push(`<!---->`);
			_push(`<!--[-->`);
			ssrRenderList(__props.threads, (t) => {
				_push(`<div class="rounded-2xl bg-slate-900 border border-slate-800 p-4 space-y-3"><div class="flex items-start justify-between gap-2"><div><div class="flex items-center gap-2"><span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">${ssrInterpolate(categoryLabels[t.category] || t.category)}</span>`);
				if (!t.is_read_by_parent) _push(`<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">Baru</span>`);
				else _push(`<!---->`);
				_push(`</div><h2 class="text-sm font-bold text-white mt-1">${ssrInterpolate(t.subject)}</h2><div class="text-[11px] text-slate-400">${ssrInterpolate(t.student?.user?.name || "-")} (${ssrInterpolate(t.student?.classroom?.name || "-")}) • ${ssrInterpolate(t.teacher?.name || "Guru")}</div></div><button type="button" class="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shrink-0"> Balas (${ssrInterpolate(t.replies?.length || 0)}) </button></div><p class="text-xs text-slate-200 whitespace-pre-line bg-slate-950/60 border border-slate-800 rounded-xl p-3">${ssrInterpolate(t.message)}</p>`);
				if (t.replies?.length) {
					_push(`<div class="pl-3 border-l-2 border-slate-700 space-y-2"><!--[-->`);
					ssrRenderList(t.replies, (r) => {
						_push(`<div class="${ssrRenderClass([r.sender_role === "parent" ? "bg-teal-950/60 border border-teal-800/60" : "bg-slate-800/70 border border-slate-700", "rounded-xl p-3 text-xs"])}"><div class="${ssrRenderClass([r.sender_role === "parent" ? "text-teal-300" : "text-indigo-300", "font-bold text-[11px] mb-1"])}">${ssrInterpolate(r.sender_role === "parent" ? "Anda (Orang Tua)" : r.sender?.name || "Guru")}</div><div class="text-slate-200 whitespace-pre-line">${ssrInterpolate(r.message)}</div></div>`);
					});
					_push(`<!--]--></div>`);
				} else _push(`<!---->`);
				if (activeReplyId.value === t.id) _push(`<form class="flex gap-2 pt-1"><input${ssrRenderAttr("value", unref(replyForm).message)} type="text" required placeholder="Tulis balasan ke wali kelas..." class="flex-1 rounded-xl bg-slate-950 border-slate-700 text-slate-100 text-xs"><button type="submit"${ssrIncludeBooleanAttr(unref(replyForm).processing) ? " disabled" : ""} class="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold"> Kirim </button></form>`);
				else _push(`<!---->`);
				_push(`</div>`);
			});
			_push(`<!--]-->`);
			if (!__props.threads.length) _push(`<div class="rounded-2xl bg-slate-900 border border-slate-800 p-10 text-center text-xs text-slate-400"> Belum ada catatan Buku Penghubung dari wali kelas atau guru BK. </div>`);
			else _push(`<!---->`);
			_push(`</main></div><!--]-->`);
		};
	}
};
var _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Portal/ParentBook.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
