import { createTextVNode, createVNode, toDisplayString, unref, useSSRContext, withCtx } from "vue";
import { ssrInterpolate, ssrRenderAttr, ssrRenderClass, ssrRenderComponent, ssrRenderList } from "vue/server-renderer";
import { Head, Link } from "@inertiajs/vue3";
// resources/js/Pages/Public/NewsShow.vue
var _sfc_main = {
	__name: "NewsShow",
	__ssrInlineRender: true,
	props: {
		website: Object,
		post: Object,
		relatedPosts: {
			type: Array,
			default: () => []
		},
		canLogin: Boolean
	},
	setup(__props) {
		const getTypeBadge = (t) => {
			switch (t) {
				case "berita": return {
					label: "Berita",
					class: "bg-blue-50 text-blue-700 border-blue-200"
				};
				case "kegiatan": return {
					label: "Kegiatan",
					class: "bg-emerald-50 text-emerald-700 border-emerald-200"
				};
				case "prestasi": return {
					label: "Prestasi",
					class: "bg-amber-50 text-amber-700 border-amber-200"
				};
				default: return {
					label: "Pengumuman",
					class: "bg-indigo-50 text-indigo-700 border-indigo-200"
				};
			}
		};
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push(ssrRenderComponent(unref(Head), { title: `${__props.post.title} - ${__props.website.school_name}` }, null, _parent));
			_push(`<div class="min-h-screen bg-slate-50 text-slate-800 font-sans"><header class="bg-white border-b border-slate-200 sticky top-0 z-30"><div class="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">`);
			_push(ssrRenderComponent(unref(Link), {
				href: "/berita",
				class: "font-bold text-xs sm:text-sm text-slate-700 hover:text-slate-900"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(` ← Kembali ke Daftar Berita `);
					else return [createTextVNode(" ← Kembali ke Daftar Berita ")];
				}),
				_: 1
			}, _parent));
			_push(`<div class="flex items-center gap-2">`);
			_push(ssrRenderComponent(unref(Link), {
				href: "/",
				class: "px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`Beranda`);
					else return [createTextVNode("Beranda")];
				}),
				_: 1
			}, _parent));
			if (__props.canLogin) _push(ssrRenderComponent(unref(Link), {
				href: "/login",
				class: "px-4 py-1.5 rounded-xl bg-[#0066ff] text-white text-xs font-bold"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`Login`);
					else return [createTextVNode("Login")];
				}),
				_: 1
			}, _parent));
			else _push(`<!---->`);
			_push(`</div></div></header><main class="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8"><article class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">`);
			if (__props.post.cover_image_url) _push(`<div class="max-h-[420px] w-full bg-slate-100 overflow-hidden"><img${ssrRenderAttr("src", __props.post.cover_image_url)}${ssrRenderAttr("alt", __props.post.title)} class="w-full h-full object-cover"></div>`);
			else _push(`<!---->`);
			_push(`<div class="p-6 sm:p-8 space-y-4"><div class="flex flex-wrap items-center gap-2 text-xs"><span class="${ssrRenderClass(["px-2.5 py-0.5 rounded-md text-[11px] font-bold border", getTypeBadge(__props.post.post_type).class])}">${ssrInterpolate(getTypeBadge(__props.post.post_type).label)}</span><span class="text-slate-500">Dipublikasikan ${ssrInterpolate(__props.post.published_at_formatted)}</span><span class="text-slate-400">•</span><span class="text-slate-600 font-semibold">Oleh ${ssrInterpolate(__props.post.author_name)}</span>`);
			if (__props.post.event_date_formatted) _push(`<span class="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 font-semibold"> Tanggal Kegiatan: ${ssrInterpolate(__props.post.event_date_formatted)}</span>`);
			else _push(`<!---->`);
			_push(`</div><h1 class="text-2xl sm:text-3xl font-black text-slate-900 leading-tight">${ssrInterpolate(__props.post.title)}</h1><div class="pt-4 border-t border-slate-100 text-sm text-slate-700 leading-relaxed whitespace-pre-line">${ssrInterpolate(__props.post.content)}</div></div></article>`);
			if (__props.relatedPosts.length > 0) {
				_push(`<section class="space-y-4"><h2 class="text-base font-extrabold text-slate-900">Berita &amp; Informasi Lainnya</h2><div class="grid grid-cols-1 sm:grid-cols-3 gap-4"><!--[-->`);
				ssrRenderList(__props.relatedPosts, (item) => {
					_push(ssrRenderComponent(unref(Link), {
						key: item.id,
						href: `/berita/${item.slug}`,
						class: "bg-white border border-slate-200 rounded-2xl p-4 hover:border-indigo-300 transition space-y-1.5"
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) _push(`<div class="text-[10px] font-bold text-indigo-600 uppercase"${_scopeId}>${ssrInterpolate(getTypeBadge(item.post_type).label)}</div><h3 class="text-xs font-bold text-slate-900 line-clamp-2"${_scopeId}>${ssrInterpolate(item.title)}</h3><p class="text-[11px] text-slate-400"${_scopeId}>${ssrInterpolate(item.published_at_formatted)}</p>`);
							else return [
								createVNode("div", { class: "text-[10px] font-bold text-indigo-600 uppercase" }, toDisplayString(getTypeBadge(item.post_type).label), 1),
								createVNode("h3", { class: "text-xs font-bold text-slate-900 line-clamp-2" }, toDisplayString(item.title), 1),
								createVNode("p", { class: "text-[11px] text-slate-400" }, toDisplayString(item.published_at_formatted), 1)
							];
						}),
						_: 2
					}, _parent));
				});
				_push(`<!--]--></div></section>`);
			} else _push(`<!---->`);
			_push(`</main></div><!--]-->`);
		};
	}
};
var _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Public/NewsShow.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
