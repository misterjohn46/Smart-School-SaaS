import { Fragment, computed, createBlock, createCommentVNode, createTextVNode, createVNode, openBlock, toDisplayString, unref, useSSRContext, withCtx } from "vue";
import { ssrInterpolate, ssrRenderAttr, ssrRenderClass, ssrRenderComponent, ssrRenderList, ssrRenderStyle } from "vue/server-renderer";
import { Head, Link } from "@inertiajs/vue3";
// resources/js/Pages/Public/SchoolLanding.vue
var _sfc_main = {
	__name: "SchoolLanding",
	__ssrInlineRender: true,
	props: {
		website: Object,
		departments: {
			type: Array,
			default: () => []
		},
		activePpdbBatches: {
			type: Array,
			default: () => []
		},
		announcements: {
			type: Array,
			default: () => []
		},
		canLogin: Boolean
	},
	setup(__props) {
		const props = __props;
		const missionItems = computed(() => {
			return (props.website?.mission || "").split("\n").map((line) => line.trim()).filter(Boolean);
		});
		const brandColor = computed(() => /^#[0-9a-f]{6}$/i.test(props.website.primary_color) ? props.website.primary_color : "#2563eb");
		const getTypeBadge = (type) => {
			switch (type) {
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
			_push(ssrRenderComponent(unref(Head), { title: __props.website.school_name }, null, _parent));
			_push(`<div class="min-h-screen bg-slate-50 text-slate-800 font-sans" style="${ssrRenderStyle({ "--school-accent": brandColor.value })}"><header class="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200"><div class="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">`);
			_push(ssrRenderComponent(unref(Link), {
				href: "/",
				class: "flex items-center gap-3 min-w-0"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						if (__props.website.logo_url) _push(`<img${ssrRenderAttr("src", __props.website.logo_url)}${ssrRenderAttr("alt", __props.website.school_name)} class="w-10 h-10 rounded-xl object-contain border border-slate-200 bg-white p-1 shrink-0"${_scopeId}>`);
						else _push(`<div class="w-10 h-10 rounded-xl flex items-center justify-center font-black text-white shrink-0" style="${ssrRenderStyle({ backgroundColor: __props.website.primary_color || "#0066ff" })}"${_scopeId}>${ssrInterpolate((__props.website.school_name || "S").charAt(0))}</div>`);
						_push(`<div class="min-w-0"${_scopeId}><span class="font-extrabold text-sm sm:text-base text-slate-900 block truncate"${_scopeId}>${ssrInterpolate(__props.website.school_name)}</span><span class="text-[11px] text-slate-500 block truncate"${_scopeId}>`);
						if (__props.website.npsn) _push(`<!--[-->NPSN ${ssrInterpolate(__props.website.npsn)} • <!--]-->`);
						else _push(`<!---->`);
						_push(`${ssrInterpolate(__props.website.accreditation)}</span></div>`);
					} else return [__props.website.logo_url ? (openBlock(), createBlock("img", {
						key: 0,
						src: __props.website.logo_url,
						alt: __props.website.school_name,
						class: "w-10 h-10 rounded-xl object-contain border border-slate-200 bg-white p-1 shrink-0"
					}, null, 8, ["src", "alt"])) : (openBlock(), createBlock("div", {
						key: 1,
						class: "w-10 h-10 rounded-xl flex items-center justify-center font-black text-white shrink-0",
						style: { backgroundColor: __props.website.primary_color || "#0066ff" }
					}, toDisplayString((__props.website.school_name || "S").charAt(0)), 5)), createVNode("div", { class: "min-w-0" }, [createVNode("span", { class: "font-extrabold text-sm sm:text-base text-slate-900 block truncate" }, toDisplayString(__props.website.school_name), 1), createVNode("span", { class: "text-[11px] text-slate-500 block truncate" }, [__props.website.npsn ? (openBlock(), createBlock(Fragment, { key: 0 }, [createTextVNode("NPSN " + toDisplayString(__props.website.npsn) + " • ", 1)], 64)) : createCommentVNode("", true), createTextVNode(toDisplayString(__props.website.accreditation), 1)])])];
				}),
				_: 1
			}, _parent));
			_push(`<nav aria-label="Navigasi sekolah" class="hidden lg:flex items-center gap-6 text-sm font-semibold text-slate-600"><a href="#profil" class="hover:text-slate-900 transition">Profil &amp; Visi Misi</a>`);
			if (__props.departments.length) _push(`<a href="#jurusan" class="hover:text-slate-900 transition">Program Keahlian</a>`);
			else _push(`<!---->`);
			_push(ssrRenderComponent(unref(Link), {
				href: "/berita",
				class: "hover:text-slate-900 transition"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`Berita &amp; Kegiatan`);
					else return [createTextVNode("Berita & Kegiatan")];
				}),
				_: 1
			}, _parent));
			_push(ssrRenderComponent(unref(Link), {
				href: "/ppdb",
				class: "hover:text-slate-900 transition"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`PPDB Online`);
					else return [createTextVNode("PPDB Online")];
				}),
				_: 1
			}, _parent));
			_push(`</nav><div class="flex items-center gap-2 shrink-0">`);
			if (__props.canLogin) _push(ssrRenderComponent(unref(Link), {
				href: "/login",
				class: "inline-flex min-h-11 items-center rounded-full bg-slate-900 px-4 text-xs font-bold text-white transition hover:bg-slate-700"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(` Login SIAKAD `);
					else return [createTextVNode(" Login SIAKAD ")];
				}),
				_: 1
			}, _parent));
			else _push(`<!---->`);
			_push(`</div></div><nav aria-label="Navigasi sekolah" class="flex gap-5 overflow-x-auto border-t border-slate-100 px-4 text-sm font-medium lg:hidden"><a href="#profil" class="shrink-0 py-3">Profil</a>`);
			if (__props.departments.length) _push(`<a href="#jurusan" class="shrink-0 py-3">Jurusan</a>`);
			else _push(`<!---->`);
			_push(ssrRenderComponent(unref(Link), {
				href: "/berita",
				class: "shrink-0 py-3"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`Berita`);
					else return [createTextVNode("Berita")];
				}),
				_: 1
			}, _parent));
			_push(ssrRenderComponent(unref(Link), {
				href: "/ppdb",
				class: "shrink-0 py-3"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`PPDB`);
					else return [createTextVNode("PPDB")];
				}),
				_: 1
			}, _parent));
			_push(`</nav></header><section class="border-b border-slate-200 bg-white"><div class="mx-auto grid max-w-7xl items-center gap-5 px-4 py-8 sm:px-6 sm:py-12 lg:grid-cols-2 lg:gap-14 lg:py-20"><div class="min-w-0"><div aria-hidden="true" class="mb-4 h-1 w-12 rounded-full bg-[var(--school-accent)]"></div><h1 class="break-words text-4xl font-black leading-[1.08] tracking-tight text-slate-950 sm:text-5xl xl:text-6xl">${ssrInterpolate(__props.website.school_name)}</h1>`);
			if (__props.website.hero_title && __props.website.hero_title !== __props.website.school_name) _push(`<p class="mt-4 text-lg font-semibold leading-snug text-slate-800">${ssrInterpolate(__props.website.hero_title)}</p>`);
			else _push(`<!---->`);
			_push(`<p class="mt-3 max-w-lg text-sm leading-relaxed text-slate-600 sm:text-base">${ssrInterpolate(__props.website.hero_subtitle)}</p><div class="mt-6 flex flex-wrap items-center gap-2">`);
			if (__props.activePpdbBatches.length) _push(ssrRenderComponent(unref(Link), {
				href: "/ppdb/daftar",
				class: "inline-flex min-h-11 items-center rounded-full bg-slate-900 px-5 text-sm font-bold text-white hover:bg-slate-700"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(` Daftar PPDB Online `);
					else return [createTextVNode(" Daftar PPDB Online ")];
				}),
				_: 1
			}, _parent));
			else _push(`<a href="#profil" class="inline-flex min-h-11 items-center rounded-full bg-slate-900 px-5 text-sm font-bold text-white hover:bg-slate-700"> Profil Sekolah </a>`);
			_push(ssrRenderComponent(unref(Link), {
				href: "/berita",
				class: "inline-flex min-h-11 items-center rounded-full border border-slate-300 px-5 text-sm font-bold text-slate-800 hover:bg-slate-50"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(` Berita Sekolah `);
					else return [createTextVNode(" Berita Sekolah ")];
				}),
				_: 1
			}, _parent));
			_push(`</div></div>`);
			if (__props.website.hero_image_url) _push(`<figure class="overflow-hidden rounded-[1.75rem] bg-slate-100 shadow-sm ring-1 ring-slate-200"><img${ssrRenderAttr("src", __props.website.hero_image_url)}${ssrRenderAttr("alt", __props.website.school_name)} fetchpriority="high" class="aspect-[16/10] w-full object-cover"></figure>`);
			else {
				_push(`<div class="relative flex min-h-36 items-center gap-4 overflow-hidden rounded-[1.75rem] border border-slate-200 bg-slate-50 p-5 sm:p-8 lg:aspect-[16/10] lg:flex-col lg:justify-center lg:text-center"><div aria-hidden="true" class="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full bg-[var(--school-accent)] opacity-10 blur-3xl"></div>`);
				if (__props.website.logo_url) _push(`<img${ssrRenderAttr("src", __props.website.logo_url)} alt="" class="relative size-16 shrink-0 rounded-2xl bg-white object-contain p-2 shadow-sm sm:size-20">`);
				else _push(`<span aria-hidden="true" class="relative grid size-16 shrink-0 place-items-center rounded-2xl bg-white text-3xl font-black text-slate-900 shadow-sm sm:size-20">${ssrInterpolate(__props.website.school_name.charAt(0).toUpperCase())}</span>`);
				_push(`<div class="relative min-w-0"><p class="break-words font-bold text-slate-900">${ssrInterpolate(__props.website.school_name)}</p>`);
				if (__props.website.npsn) _push(`<p class="mt-1 text-sm text-slate-600">NPSN ${ssrInterpolate(__props.website.npsn)}</p>`);
				else _push(`<!---->`);
				_push(`</div></div>`);
			}
			_push(`</div></section>`);
			if (__props.activePpdbBatches.length > 0) {
				_push(`<section class="mx-auto mt-5 max-w-7xl px-4 sm:px-6"><div class="bg-white border border-indigo-200 rounded-2xl p-5 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4"><div class="space-y-1"><span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200"> Penerimaan Peserta Didik Baru (PPDB) Dibuka </span><h2 class="text-base font-bold text-slate-900">${ssrInterpolate(__props.activePpdbBatches[0].name)} (${ssrInterpolate(__props.activePpdbBatches[0].start_date_formatted)} – ${ssrInterpolate(__props.activePpdbBatches[0].end_date_formatted)}) </h2><p class="text-xs text-slate-500">Kuota tersedia: ${ssrInterpolate(__props.activePpdbBatches[0].quota)} siswa. Daftar langsung secara online atau pantau status seleksi.</p></div><div class="flex items-center gap-2 shrink-0">`);
				_push(ssrRenderComponent(unref(Link), {
					href: "/ppdb/cek-status",
					class: "px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(` Cek Status `);
						else return [createTextVNode(" Cek Status ")];
					}),
					_: 1
				}, _parent));
				_push(ssrRenderComponent(unref(Link), {
					href: "/ppdb/daftar",
					class: "px-4 py-2.5 rounded-xl text-white text-xs font-bold shadow-sm",
					style: { backgroundColor: __props.website.primary_color || "#0066ff" }
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(` Formulir PPDB `);
						else return [createTextVNode(" Formulir PPDB ")];
					}),
					_: 1
				}, _parent));
				_push(`</div></div></section>`);
			} else _push(`<!---->`);
			_push(`<section id="profil" class="mx-auto grid max-w-7xl scroll-mt-32 grid-cols-1 gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:py-14"><div class="lg:col-span-7 bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-sm space-y-4"><span class="text-xs font-bold uppercase tracking-wider text-indigo-600">Sambutan ${ssrInterpolate(__props.website.principal_title)}</span><div class="flex items-center gap-4">`);
			if (__props.website.principal_photo_url) _push(`<img${ssrRenderAttr("src", __props.website.principal_photo_url)}${ssrRenderAttr("alt", __props.website.principal_name)} class="w-16 h-16 rounded-2xl object-cover border border-slate-200 shrink-0">`);
			else _push(`<div class="w-16 h-16 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center text-xl font-black text-slate-500 shrink-0">${ssrInterpolate((__props.website.principal_name || "K").charAt(0))}</div>`);
			_push(`<div><h2 class="text-lg font-extrabold text-slate-900">${ssrInterpolate(__props.website.principal_name)}</h2><p class="text-xs text-slate-500">${ssrInterpolate(__props.website.principal_title)} ${ssrInterpolate(__props.website.school_name)}</p></div></div><p class="text-sm text-slate-600 leading-relaxed whitespace-pre-line">${ssrInterpolate(__props.website.principal_greeting)}</p></div><div class="lg:col-span-5 bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-sm space-y-5"><div><span class="text-xs font-bold uppercase tracking-wider text-indigo-600">Visi Sekolah</span><p class="text-sm font-semibold text-slate-800 mt-1.5 leading-relaxed">${ssrInterpolate(__props.website.vision)}</p></div><div class="pt-4 border-t border-slate-100"><span class="text-xs font-bold uppercase tracking-wider text-indigo-600">Misi Sekolah</span><ul class="mt-2 space-y-2 text-xs text-slate-600"><!--[-->`);
			ssrRenderList(missionItems.value, (m, idx) => {
				_push(`<li class="flex items-start gap-2"><span class="w-5 h-5 rounded-full bg-indigo-50 text-indigo-700 font-bold flex items-center justify-center shrink-0 text-[10px]">${ssrInterpolate(idx + 1)}</span><span class="leading-relaxed">${ssrInterpolate(m)}</span></li>`);
			});
			_push(`<!--]--></ul></div></div></section>`);
			if (__props.departments.length > 0) {
				_push(`<section id="jurusan" class="scroll-mt-32 border-y border-slate-200 bg-white py-10 lg:py-14"><div class="max-w-7xl mx-auto px-4 sm:px-6 space-y-6"><div><span class="text-xs font-bold uppercase tracking-wider text-indigo-600">Program Pendidikan</span><h2 class="text-2xl font-black text-slate-900 mt-1">Program Keahlian &amp; Jurusan</h2></div><div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"><!--[-->`);
				ssrRenderList(__props.departments, (dept) => {
					_push(`<div class="p-5 rounded-2xl bg-slate-50 border border-slate-200 hover:border-indigo-300 transition space-y-2"><span class="inline-block px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">${ssrInterpolate(dept.code)}</span><h3 class="text-base font-bold text-slate-900">${ssrInterpolate(dept.name)}</h3><p class="text-xs text-slate-600 leading-relaxed">${ssrInterpolate(dept.description || "Program pembelajaran unggulan berbasis kompetensi industri dan Kurikulum Merdeka.")}</p></div>`);
				});
				_push(`<!--]--></div></div></section>`);
			} else _push(`<!---->`);
			_push(`<section id="berita" class="max-w-7xl mx-auto px-4 sm:px-6 py-14 space-y-6"><div class="flex flex-wrap items-end justify-between gap-4"><div><span class="text-xs font-bold uppercase tracking-wider text-indigo-600">Informasi Terkini</span><h2 class="text-2xl font-black text-slate-900 mt-1">Berita, Kegiatan &amp; Pengumuman Sekolah</h2></div>`);
			_push(ssrRenderComponent(unref(Link), {
				href: "/berita",
				class: "text-xs font-bold text-indigo-600 hover:underline"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(` Lihat Semua Berita → `);
					else return [createTextVNode(" Lihat Semua Berita → ")];
				}),
				_: 1
			}, _parent));
			_push(`</div>`);
			if (__props.announcements.length === 0) _push(`<div class="bg-white border border-dashed border-slate-300 rounded-2xl p-10 text-center text-xs text-slate-400"> Belum ada berita atau pengumuman publik yang diterbitkan. </div>`);
			else {
				_push(`<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"><!--[-->`);
				ssrRenderList(__props.announcements, (post) => {
					_push(ssrRenderComponent(unref(Link), {
						key: post.id,
						href: `/berita/${post.slug}`,
						class: "group bg-white border border-slate-200/80 rounded-2xl shadow-sm hover:shadow-md hover:border-indigo-300 transition overflow-hidden flex flex-col justify-between"
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) {
								_push(`<div${_scopeId}>`);
								if (post.cover_image_url) _push(`<div class="h-44 w-full bg-slate-100 overflow-hidden"${_scopeId}><img${ssrRenderAttr("src", post.cover_image_url)}${ssrRenderAttr("alt", post.title)} class="w-full h-full object-cover group-hover:scale-105 transition duration-300"${_scopeId}></div>`);
								else _push(`<!---->`);
								_push(`<div class="p-5 space-y-2.5"${_scopeId}><div class="flex items-center justify-between gap-2"${_scopeId}><span class="${ssrRenderClass(["px-2.5 py-0.5 rounded-md text-[10px] font-bold border", getTypeBadge(post.post_type).class])}"${_scopeId}>${ssrInterpolate(getTypeBadge(post.post_type).label)}</span><span class="text-[11px] text-slate-400"${_scopeId}>${ssrInterpolate(post.published_at_formatted)}</span></div><h3 class="text-base font-bold text-slate-900 group-hover:text-indigo-700 transition line-clamp-2"${_scopeId}>${ssrInterpolate(post.title)}</h3><p class="text-xs text-slate-600 line-clamp-3 leading-relaxed"${_scopeId}>${ssrInterpolate(post.excerpt)}</p></div></div><div class="px-5 py-3 bg-slate-50 border-t border-slate-100 text-xs font-bold text-indigo-600"${_scopeId}> Baca Selengkapnya → </div>`);
							} else return [createVNode("div", null, [post.cover_image_url ? (openBlock(), createBlock("div", {
								key: 0,
								class: "h-44 w-full bg-slate-100 overflow-hidden"
							}, [createVNode("img", {
								src: post.cover_image_url,
								alt: post.title,
								class: "w-full h-full object-cover group-hover:scale-105 transition duration-300"
							}, null, 8, ["src", "alt"])])) : createCommentVNode("", true), createVNode("div", { class: "p-5 space-y-2.5" }, [
								createVNode("div", { class: "flex items-center justify-between gap-2" }, [createVNode("span", { class: ["px-2.5 py-0.5 rounded-md text-[10px] font-bold border", getTypeBadge(post.post_type).class] }, toDisplayString(getTypeBadge(post.post_type).label), 3), createVNode("span", { class: "text-[11px] text-slate-400" }, toDisplayString(post.published_at_formatted), 1)]),
								createVNode("h3", { class: "text-base font-bold text-slate-900 group-hover:text-indigo-700 transition line-clamp-2" }, toDisplayString(post.title), 1),
								createVNode("p", { class: "text-xs text-slate-600 line-clamp-3 leading-relaxed" }, toDisplayString(post.excerpt), 1)
							])]), createVNode("div", { class: "px-5 py-3 bg-slate-50 border-t border-slate-100 text-xs font-bold text-indigo-600" }, " Baca Selengkapnya → ")];
						}),
						_: 2
					}, _parent));
				});
				_push(`<!--]--></div>`);
			}
			_push(`</section><footer class="bg-[#0d1f3c] text-slate-200 py-12"><div class="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-3 gap-8 text-xs"><div class="space-y-2"><h3 class="text-base font-extrabold text-white">${ssrInterpolate(__props.website.school_name)}</h3><p class="text-slate-300 leading-relaxed">${ssrInterpolate(__props.website.address)}</p>`);
			if (__props.website.npsn) _push(`<p class="text-slate-400">NPSN: ${ssrInterpolate(__props.website.npsn)} • ${ssrInterpolate(__props.website.accreditation)}</p>`);
			else _push(`<!---->`);
			_push(`</div><div class="space-y-2"><h4 class="text-sm font-bold text-white">Kontak Resmi</h4>`);
			if (__props.website.phone) _push(`<p>Telepon: ${ssrInterpolate(__props.website.phone)}</p>`);
			else _push(`<!---->`);
			if (__props.website.whatsapp) _push(`<p>WhatsApp Humas: ${ssrInterpolate(__props.website.whatsapp)}</p>`);
			else _push(`<!---->`);
			if (__props.website.email) _push(`<p>Email: ${ssrInterpolate(__props.website.email)}</p>`);
			else _push(`<!---->`);
			_push(`</div><div class="space-y-2"><h4 class="text-sm font-bold text-white">Tautan Layanan</h4><div class="flex flex-col gap-1.5">`);
			_push(ssrRenderComponent(unref(Link), {
				href: "/ppdb",
				class: "hover:text-white transition"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`Portal PPDB Online`);
					else return [createTextVNode("Portal PPDB Online")];
				}),
				_: 1
			}, _parent));
			_push(ssrRenderComponent(unref(Link), {
				href: "/berita",
				class: "hover:text-white transition"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`Arsip Berita &amp; Kegiatan`);
					else return [createTextVNode("Arsip Berita & Kegiatan")];
				}),
				_: 1
			}, _parent));
			if (__props.canLogin) _push(ssrRenderComponent(unref(Link), {
				href: "/login",
				class: "hover:text-white transition"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`Login Portal SIAKAD (Guru / Siswa / Orang Tua)`);
					else return [createTextVNode("Login Portal SIAKAD (Guru / Siswa / Orang Tua)")];
				}),
				_: 1
			}, _parent));
			else _push(`<!---->`);
			_push(`</div></div></div></footer></div><!--]-->`);
		};
	}
};
var _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Public/SchoolLanding.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
