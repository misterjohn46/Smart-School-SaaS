import { createTextVNode, ref, unref, useSSRContext, withCtx } from "vue";
import { ssrInterpolate, ssrRenderAttr, ssrRenderClass, ssrRenderComponent, ssrRenderList } from "vue/server-renderer";
import { Head, Link } from "@inertiajs/vue3";
// resources/js/Pages/Library/Catalog.vue
var _sfc_main = {
	__name: "Catalog",
	__ssrInlineRender: true,
	props: {
		books: Array,
		search: String
	},
	setup(__props) {
		const q = ref(__props.search || "");
		const readerBook = ref(null);
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push(ssrRenderComponent(unref(Head), { title: "Perpustakaan Digital Siswa" }, null, _parent));
			_push(`<div class="min-h-screen bg-slate-950 text-slate-100 font-sans"><header class="sticky top-0 z-20 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 px-4 py-3 flex items-center justify-between gap-3"><div class="flex items-center gap-3">`);
			_push(ssrRenderComponent(unref(Link), {
				href: _ctx.route("portal.student"),
				class: "px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`←`);
					else return [createTextVNode("←")];
				}),
				_: 1
			}, _parent));
			_push(`<div><h1 class="text-sm font-black text-white">Perpustakaan Digital</h1><p class="text-[11px] text-slate-400">Katalog buku fisik &amp; baca e-book PDF langsung</p></div></div></header><main class="max-w-4xl mx-auto p-4 sm:p-6 space-y-5"><form class="flex gap-2"><input${ssrRenderAttr("value", q.value)} type="text" placeholder="Cari judul buku, penulis, atau kategori..." class="flex-1 rounded-xl bg-slate-900 border-slate-700 text-xs text-white"><button type="submit" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white">Cari</button></form><div class="grid grid-cols-1 sm:grid-cols-2 gap-4"><!--[-->`);
			ssrRenderList(__props.books, (b) => {
				_push(`<div class="rounded-2xl bg-slate-900 border border-slate-800 p-4 flex flex-col justify-between gap-3"><div><span class="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 text-[10px] font-bold uppercase">${ssrInterpolate(b.category)}</span><h3 class="text-sm font-bold text-white mt-2">${ssrInterpolate(b.title)}</h3><p class="text-xs text-slate-400">${ssrInterpolate(b.author || "Penulis tidak tercantum")}</p><p class="text-[11px] text-slate-500 mt-1">Kode: ${ssrInterpolate(b.code)} • Rak: ${ssrInterpolate(b.shelf_location || "-")}</p></div><div class="flex items-center justify-between pt-2 border-t border-slate-800"><span class="${ssrRenderClass(["text-[11px] font-bold", b.available_copies > 0 ? "text-emerald-400" : "text-rose-400"])}">${ssrInterpolate(b.available_copies > 0 ? `Tersedia (${b.available_copies})` : "Sedang Dipinjam")}</span>`);
				if (b.has_ebook) _push(`<button type="button" class="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold"> Baca E-Book </button>`);
				else _push(`<!---->`);
				_push(`</div></div>`);
			});
			_push(`<!--]--></div>`);
			if (!__props.books.length) _push(`<div class="text-center py-12 text-xs text-slate-500">Belum ada buku tersedia di katalog.</div>`);
			else _push(`<!---->`);
			_push(`</main>`);
			if (readerBook.value) _push(`<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80"><div class="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-4xl h-[86vh] flex flex-col overflow-hidden"><div class="px-4 py-3 border-b border-slate-800 flex items-center justify-between"><h3 class="text-sm font-bold text-white truncate">${ssrInterpolate(readerBook.value.title)}</h3><button type="button" class="px-3 py-1.5 rounded-lg bg-slate-800 text-xs font-bold text-white">Tutup</button></div><iframe${ssrRenderAttr("src", readerBook.value.ebook_url)} class="flex-1 w-full bg-white" title="E-Book PDF"></iframe></div></div>`);
			else _push(`<!---->`);
			_push(`</div><!--]-->`);
		};
	}
};
var _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Library/Catalog.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
