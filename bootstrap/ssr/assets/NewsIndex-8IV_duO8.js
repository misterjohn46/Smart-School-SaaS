import { createBlock, createCommentVNode, createTextVNode, createVNode, openBlock, ref, toDisplayString, unref, useSSRContext, withCtx } from "vue";
import { ssrInterpolate, ssrRenderAttr, ssrRenderClass, ssrRenderComponent, ssrRenderList } from "vue/server-renderer";
import { Head, Link } from "@inertiajs/vue3";
// resources/js/Pages/Public/NewsIndex.vue
var _sfc_main = {
	__name: "NewsIndex",
	__ssrInlineRender: true,
	props: {
		website: Object,
		posts: Object,
		filters: Object,
		canLogin: Boolean
	},
	setup(__props) {
		const props = __props;
		const search = ref(props.filters?.search || "");
		const type = ref(props.filters?.type || "");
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
			_push(ssrRenderComponent(unref(Head), { title: `Berita & Pengumuman - ${__props.website.school_name}` }, null, _parent));
			_push(`<div class="min-h-screen bg-slate-50 text-slate-800 font-sans"><header class="bg-white border-b border-slate-200 sticky top-0 z-30"><div class="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">`);
			_push(ssrRenderComponent(unref(Link), {
				href: "/",
				class: "font-extrabold text-sm sm:text-base text-slate-900"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(` ← ${ssrInterpolate(__props.website.school_name)}`);
					else return [createTextVNode(" ← " + toDisplayString(__props.website.school_name), 1)];
				}),
				_: 1
			}, _parent));
			_push(`<div class="flex items-center gap-2">`);
			_push(ssrRenderComponent(unref(Link), {
				href: "/ppdb",
				class: "px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`PPDB`);
					else return [createTextVNode("PPDB")];
				}),
				_: 1
			}, _parent));
			if (__props.canLogin) _push(ssrRenderComponent(unref(Link), {
				href: "/login",
				class: "px-4 py-2 rounded-xl bg-[#0066ff] text-white text-xs font-bold"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`Login SIAKAD`);
					else return [createTextVNode("Login SIAKAD")];
				}),
				_: 1
			}, _parent));
			else _push(`<!---->`);
			_push(`</div></div></header><main class="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-6"><div><h1 class="text-2xl sm:text-3xl font-black text-slate-900">Berita, Kegiatan &amp; Pengumuman</h1><p class="text-xs sm:text-sm text-slate-500 mt-1">Informasi resmi dan dokumentasi aktivitas warga ${ssrInterpolate(__props.website.school_name)}</p></div><div class="bg-white border border-slate-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3"><div class="flex flex-wrap gap-1.5"><!--[-->`);
			ssrRenderList([
				{
					val: "",
					label: "Semua"
				},
				{
					val: "berita",
					label: "Berita"
				},
				{
					val: "kegiatan",
					label: "Kegiatan"
				},
				{
					val: "prestasi",
					label: "Prestasi"
				},
				{
					val: "pengumuman",
					label: "Pengumuman"
				}
			], (tab) => {
				_push(`<button class="${ssrRenderClass(["px-3.5 py-1.5 rounded-xl text-xs font-bold transition", type.value === tab.val ? "bg-[#0066ff] text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"])}">${ssrInterpolate(tab.label)}</button>`);
			});
			_push(`<!--]--></div><form class="flex gap-2 w-full sm:w-auto"><input${ssrRenderAttr("value", search.value)} type="text" placeholder="Cari artikel..." class="flex-1 sm:w-56 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs"><button type="submit" class="px-4 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold">Cari</button></form></div>`);
			if (!__props.posts.data || __props.posts.data.length === 0) _push(`<div class="bg-white border border-dashed border-slate-300 rounded-2xl p-12 text-center text-xs text-slate-400"> Belum ada publikasi yang sesuai filter. </div>`);
			else {
				_push(`<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"><!--[-->`);
				ssrRenderList(__props.posts.data, (post) => {
					_push(ssrRenderComponent(unref(Link), {
						key: post.id,
						href: `/berita/${post.slug}`,
						class: "bg-white border border-slate-200 rounded-2xl shadow-sm hover:shadow-md transition overflow-hidden flex flex-col justify-between"
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) {
								_push(`<div${_scopeId}>`);
								if (post.cover_image_url) _push(`<div class="h-44 bg-slate-100 overflow-hidden"${_scopeId}><img${ssrRenderAttr("src", post.cover_image_url)}${ssrRenderAttr("alt", post.title)} class="w-full h-full object-cover"${_scopeId}></div>`);
								else _push(`<!---->`);
								_push(`<div class="p-5 space-y-2"${_scopeId}><div class="flex items-center justify-between"${_scopeId}><span class="${ssrRenderClass(["px-2.5 py-0.5 rounded-md text-[10px] font-bold border", getTypeBadge(post.post_type).class])}"${_scopeId}>${ssrInterpolate(getTypeBadge(post.post_type).label)}</span><span class="text-[11px] text-slate-400"${_scopeId}>${ssrInterpolate(post.published_at_formatted)}</span></div><h2 class="text-base font-bold text-slate-900 line-clamp-2"${_scopeId}>${ssrInterpolate(post.title)}</h2><p class="text-xs text-slate-600 line-clamp-3"${_scopeId}>${ssrInterpolate(post.excerpt)}</p></div></div><div class="px-5 py-3 bg-slate-50 border-t border-slate-100 text-xs font-bold text-[#0066ff]"${_scopeId}> Baca Selengkapnya → </div>`);
							} else return [createVNode("div", null, [post.cover_image_url ? (openBlock(), createBlock("div", {
								key: 0,
								class: "h-44 bg-slate-100 overflow-hidden"
							}, [createVNode("img", {
								src: post.cover_image_url,
								alt: post.title,
								class: "w-full h-full object-cover"
							}, null, 8, ["src", "alt"])])) : createCommentVNode("", true), createVNode("div", { class: "p-5 space-y-2" }, [
								createVNode("div", { class: "flex items-center justify-between" }, [createVNode("span", { class: ["px-2.5 py-0.5 rounded-md text-[10px] font-bold border", getTypeBadge(post.post_type).class] }, toDisplayString(getTypeBadge(post.post_type).label), 3), createVNode("span", { class: "text-[11px] text-slate-400" }, toDisplayString(post.published_at_formatted), 1)]),
								createVNode("h2", { class: "text-base font-bold text-slate-900 line-clamp-2" }, toDisplayString(post.title), 1),
								createVNode("p", { class: "text-xs text-slate-600 line-clamp-3" }, toDisplayString(post.excerpt), 1)
							])]), createVNode("div", { class: "px-5 py-3 bg-slate-50 border-t border-slate-100 text-xs font-bold text-[#0066ff]" }, " Baca Selengkapnya → ")];
						}),
						_: 2
					}, _parent));
				});
				_push(`<!--]--></div>`);
			}
			if (__props.posts.links && __props.posts.links.length > 3) {
				_push(`<div class="flex justify-center gap-1 pt-4"><!--[-->`);
				ssrRenderList(__props.posts.links, (link, i) => {
					_push(ssrRenderComponent(unref(Link), {
						key: i,
						href: link.url || "#",
						class: [
							"px-3 py-1.5 rounded-lg text-xs font-semibold",
							link.active ? "bg-[#0066ff] text-white" : "bg-white border border-slate-200 text-slate-600",
							!link.url ? "opacity-40 pointer-events-none" : ""
						]
					}, null, _parent));
				});
				_push(`<!--]--></div>`);
			} else _push(`<!---->`);
			_push(`</main></div><!--]-->`);
		};
	}
};
var _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Public/NewsIndex.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
