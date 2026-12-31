import { Fragment, computed, createBlock, createCommentVNode, createTextVNode, createVNode, openBlock, ref, renderList, toDisplayString, unref, useSSRContext, vModelCheckbox, vModelSelect, vModelText, vShow, withCtx, withDirectives, withModifiers } from "vue";
import { ssrIncludeBooleanAttr, ssrInterpolate, ssrLooseContain, ssrLooseEqual, ssrRenderAttr, ssrRenderClass, ssrRenderComponent, ssrRenderList, ssrRenderStyle } from "vue/server-renderer";
import { Head, router, useForm } from "@inertiajs/vue3";
import { t as _sfc_main$1 } from "./AuthenticatedLayout-BjtEgjPw.js";
// resources/js/Pages/Academic/Website/Index.vue
var _sfc_main = {
	__name: "Index",
	__ssrInlineRender: true,
	props: {
		website: Object,
		domains: {
			type: Array,
			default: () => []
		},
		vpsIp: {
			type: String,
			default: "38.47.176.199"
		},
		posts: {
			type: Array,
			default: () => []
		},
		stats: Object
	},
	setup(__props) {
		const props = __props;
		const activeTab = ref("posts");
		const postSearch = ref("");
		const postTypeFilter = ref("");
		const visibilityFilter = ref("");
		const showPostModal = ref(false);
		const isEditingPost = ref(false);
		const editingPostId = ref(null);
		const profileForm = useForm({
			school_name: props.website?.school_name || "",
			npsn: props.website?.npsn || "",
			accreditation: props.website?.accreditation || "Terakreditasi A",
			tagline: props.website?.tagline || "",
			hero_title: props.website?.hero_title || "",
			hero_subtitle: props.website?.hero_subtitle || "",
			principal_name: props.website?.principal_name || "",
			principal_title: props.website?.principal_title || "Kepala Sekolah",
			principal_greeting: props.website?.principal_greeting || "",
			vision: props.website?.vision || "",
			mission: props.website?.mission || "",
			address: props.website?.address || "",
			phone: props.website?.phone || "",
			whatsapp: props.website?.whatsapp || "",
			email: props.website?.email || "",
			instagram_url: props.website?.instagram_url || "",
			youtube_url: props.website?.youtube_url || "",
			maps_embed_url: props.website?.maps_embed_url || "",
			primary_color: props.website?.primary_color || "#0066ff",
			is_published: props.website?.is_published ?? true,
			logo: null,
			hero_image: null,
			principal_photo: null
		});
		const postForm = useForm({
			title: "",
			post_type: "berita",
			category: "kegiatan",
			visibility: "public",
			target_audience: "semua",
			excerpt: "",
			content: "",
			event_date: "",
			is_pinned: false,
			is_published: true,
			cover_image: null
		});
		const filteredPosts = computed(() => {
			return (props.posts || []).filter((p) => {
				if (postTypeFilter.value && p.post_type !== postTypeFilter.value) return false;
				if (visibilityFilter.value && p.visibility !== visibilityFilter.value) return false;
				if (postSearch.value) {
					const q = postSearch.value.toLowerCase();
					if (!p.title.toLowerCase().includes(q) && !(p.excerpt || "").toLowerCase().includes(q)) return false;
				}
				return true;
			});
		});
		const submitProfile = () => {
			profileForm.post(route("academic.website.profile.update"), {
				preserveScroll: true,
				forceFormData: true,
				onSuccess: () => {
					profileForm.logo = null;
					profileForm.hero_image = null;
					profileForm.principal_photo = null;
				}
			});
		};
		const openCreatePost = (defaultType = "berita") => {
			isEditingPost.value = false;
			editingPostId.value = null;
			postForm.reset();
			postForm.clearErrors();
			postForm.post_type = defaultType;
			postForm.category = defaultType === "pengumuman" ? "akademik" : "kegiatan";
			postForm.visibility = "public";
			postForm.target_audience = "semua";
			postForm.is_published = true;
			showPostModal.value = true;
		};
		const openEditPost = (post) => {
			isEditingPost.value = true;
			editingPostId.value = post.id;
			postForm.clearErrors();
			postForm.title = post.title;
			postForm.post_type = post.post_type || "pengumuman";
			postForm.category = post.category || "akademik";
			postForm.visibility = post.visibility || "internal";
			postForm.target_audience = post.target_audience || "semua";
			postForm.excerpt = post.excerpt || "";
			postForm.content = post.content || "";
			postForm.event_date = post.event_date || "";
			postForm.is_pinned = !!post.is_pinned;
			postForm.is_published = !!post.is_published;
			postForm.cover_image = null;
			showPostModal.value = true;
		};
		const submitPost = () => {
			const targetRoute = isEditingPost.value ? route("academic.website.posts.update", editingPostId.value) : route("academic.website.posts.store");
			postForm.post(targetRoute, {
				preserveScroll: true,
				forceFormData: true,
				onSuccess: () => {
					showPostModal.value = false;
				}
			});
		};
		const deletePost = (post) => {
			if (confirm(`Yakin ingin menghapus publikasi "${post.title}"?`)) router.delete(route("academic.website.posts.destroy", post.id), { preserveScroll: true });
		};
		const getPostTypeBadge = (type) => {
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
			_push(ssrRenderComponent(unref(Head), { title: "Website Sekolah, Berita & Pengumuman" }, null, _parent));
			_push(ssrRenderComponent(_sfc_main$1, { sectionTitle: "Operasional Sekolah" }, {
				header: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`<div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"${_scopeId}><div${_scopeId}><h1 class="text-lg sm:text-xl font-bold text-slate-900"${_scopeId}>Website Profil, Berita &amp; Pengumuman Sekolah</h1><p class="text-xs text-slate-500 mt-0.5"${_scopeId}> Kelola tampilan Landing Page publik sekolah, profil Kepala Sekolah, berita kegiatan, serta pengumuman warga sekolah </p></div><div class="flex items-center gap-2"${_scopeId}><a href="/" target="_blank" class="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition shadow-sm"${_scopeId}> Lihat Website Publik ↗ </a><button class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm transition"${_scopeId}> + Tulis Berita / Kegiatan </button></div></div>`);
					else return [createVNode("div", { class: "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4" }, [createVNode("div", null, [createVNode("h1", { class: "text-lg sm:text-xl font-bold text-slate-900" }, "Website Profil, Berita & Pengumuman Sekolah"), createVNode("p", { class: "text-xs text-slate-500 mt-0.5" }, " Kelola tampilan Landing Page publik sekolah, profil Kepala Sekolah, berita kegiatan, serta pengumuman warga sekolah ")]), createVNode("div", { class: "flex items-center gap-2" }, [createVNode("a", {
						href: "/",
						target: "_blank",
						class: "px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition shadow-sm"
					}, " Lihat Website Publik ↗ "), createVNode("button", {
						onClick: ($event) => openCreatePost("berita"),
						class: "px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm transition"
					}, " + Tulis Berita / Kegiatan ", 8, ["onClick"])])])];
				}),
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(`<div class="p-6 max-w-7xl mx-auto space-y-6"${_scopeId}>`);
						if (_ctx.$page.props.flash?.status) _push(`<div class="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium shadow-sm"${_scopeId}>${ssrInterpolate(_ctx.$page.props.flash.status)}</div>`);
						else _push(`<!---->`);
						_push(`<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"${_scopeId}><div class="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm"${_scopeId}><span class="text-[11px] font-bold uppercase tracking-wider text-slate-500"${_scopeId}>Total Publikasi</span><div class="text-2xl font-black text-slate-900 mt-1"${_scopeId}>${ssrInterpolate(__props.stats?.total_posts || 0)}</div><p class="text-[11px] text-slate-400"${_scopeId}>Berita, kegiatan &amp; pengumuman</p></div><div class="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm"${_scopeId}><span class="text-[11px] font-bold uppercase tracking-wider text-emerald-600"${_scopeId}>Tampil di Website Publik</span><div class="text-2xl font-black text-emerald-600 mt-1"${_scopeId}>${ssrInterpolate(__props.stats?.public_posts || 0)}</div><p class="text-[11px] text-slate-400"${_scopeId}>Terlihat di Landing Page</p></div><div class="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm"${_scopeId}><span class="text-[11px] font-bold uppercase tracking-wider text-indigo-600"${_scopeId}>Khusus Internal Portal</span><div class="text-2xl font-black text-indigo-600 mt-1"${_scopeId}>${ssrInterpolate(__props.stats?.internal_posts || 0)}</div><p class="text-[11px] text-slate-400"${_scopeId}>Siswa, guru &amp; orang tua</p></div><div class="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm"${_scopeId}><span class="text-[11px] font-bold uppercase tracking-wider text-blue-600"${_scopeId}>Domain Terhubung</span><div class="text-sm font-bold text-slate-900 mt-2 truncate font-mono"${_scopeId}>${ssrInterpolate(__props.domains[0] || "-")}</div><p class="text-[11px] text-slate-400 mt-0.5"${_scopeId}>${ssrInterpolate(__props.domains.length)} domain aktif</p></div></div><div class="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3"${_scopeId}><button class="${ssrRenderClass(["px-4 py-2 rounded-xl text-xs font-bold transition shadow-sm", activeTab.value === "posts" ? "bg-indigo-600 text-white" : "bg-white text-slate-600 hover:text-slate-900 border border-slate-200"])}"${_scopeId}> Berita, Kegiatan &amp; Pengumuman (${ssrInterpolate(__props.posts.length)}) </button><button class="${ssrRenderClass(["px-4 py-2 rounded-xl text-xs font-bold transition shadow-sm", activeTab.value === "profile" ? "bg-indigo-600 text-white" : "bg-white text-slate-600 hover:text-slate-900 border border-slate-200"])}"${_scopeId}> Profil Website, Sambutan &amp; Info Domain </button></div><div class="space-y-4" style="${ssrRenderStyle(activeTab.value === "posts" ? null : { display: "none" })}"${_scopeId}><div class="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm flex flex-wrap items-center gap-3"${_scopeId}><input${ssrRenderAttr("value", postSearch.value)} type="text" placeholder="Cari judul berita, agenda kegiatan, atau pengumuman..." class="flex-1 min-w-[200px] bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white"${_scopeId}><select class="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-700"${_scopeId}><option value=""${ssrIncludeBooleanAttr(Array.isArray(postTypeFilter.value) ? ssrLooseContain(postTypeFilter.value, "") : ssrLooseEqual(postTypeFilter.value, "")) ? " selected" : ""}${_scopeId}>Semua Jenis</option><option value="berita"${ssrIncludeBooleanAttr(Array.isArray(postTypeFilter.value) ? ssrLooseContain(postTypeFilter.value, "berita") : ssrLooseEqual(postTypeFilter.value, "berita")) ? " selected" : ""}${_scopeId}>Berita</option><option value="kegiatan"${ssrIncludeBooleanAttr(Array.isArray(postTypeFilter.value) ? ssrLooseContain(postTypeFilter.value, "kegiatan") : ssrLooseEqual(postTypeFilter.value, "kegiatan")) ? " selected" : ""}${_scopeId}>Kegiatan</option><option value="prestasi"${ssrIncludeBooleanAttr(Array.isArray(postTypeFilter.value) ? ssrLooseContain(postTypeFilter.value, "prestasi") : ssrLooseEqual(postTypeFilter.value, "prestasi")) ? " selected" : ""}${_scopeId}>Prestasi</option><option value="pengumuman"${ssrIncludeBooleanAttr(Array.isArray(postTypeFilter.value) ? ssrLooseContain(postTypeFilter.value, "pengumuman") : ssrLooseEqual(postTypeFilter.value, "pengumuman")) ? " selected" : ""}${_scopeId}>Pengumuman</option></select><select class="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-700"${_scopeId}><option value=""${ssrIncludeBooleanAttr(Array.isArray(visibilityFilter.value) ? ssrLooseContain(visibilityFilter.value, "") : ssrLooseEqual(visibilityFilter.value, "")) ? " selected" : ""}${_scopeId}>Semua Visibilitas</option><option value="public"${ssrIncludeBooleanAttr(Array.isArray(visibilityFilter.value) ? ssrLooseContain(visibilityFilter.value, "public") : ssrLooseEqual(visibilityFilter.value, "public")) ? " selected" : ""}${_scopeId}>Publik (Website + Portal)</option><option value="internal"${ssrIncludeBooleanAttr(Array.isArray(visibilityFilter.value) ? ssrLooseContain(visibilityFilter.value, "internal") : ssrLooseEqual(visibilityFilter.value, "internal")) ? " selected" : ""}${_scopeId}>Internal (Portal Login)</option></select></div>`);
						if (filteredPosts.value.length === 0) _push(`<div class="bg-white border border-dashed border-slate-300 rounded-2xl p-12 text-center text-slate-400 text-xs"${_scopeId}> Belum ada berita, kegiatan, atau pengumuman. Klik <strong${_scopeId}>&quot;+ Tulis Berita / Kegiatan&quot;</strong> untuk mempublikasikan konten pertama. </div>`);
						else {
							_push(`<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"${_scopeId}><!--[-->`);
							ssrRenderList(filteredPosts.value, (post) => {
								_push(`<div class="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden flex flex-col justify-between"${_scopeId}><div${_scopeId}>`);
								if (post.cover_image_url) _push(`<div class="h-40 w-full bg-slate-100 overflow-hidden"${_scopeId}><img${ssrRenderAttr("src", post.cover_image_url)}${ssrRenderAttr("alt", post.title)} class="w-full h-full object-cover"${_scopeId}></div>`);
								else _push(`<!---->`);
								_push(`<div class="p-4 space-y-2"${_scopeId}><div class="flex items-center justify-between gap-1.5 flex-wrap"${_scopeId}><span class="${ssrRenderClass(["px-2 py-0.5 rounded-md text-[10px] font-bold border", getPostTypeBadge(post.post_type).class])}"${_scopeId}>${ssrInterpolate(getPostTypeBadge(post.post_type).label)}</span><span class="${ssrRenderClass(["px-2 py-0.5 rounded-md text-[10px] font-bold border", post.visibility === "public" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-slate-100 text-slate-600 border-slate-200"])}"${_scopeId}>${ssrInterpolate(post.visibility === "public" ? "Publik (Website)" : "Internal Portal")}</span></div><h3 class="text-sm font-bold text-slate-900 leading-snug line-clamp-2"${_scopeId}>${ssrInterpolate(post.title)}</h3><p class="text-xs text-slate-500 line-clamp-3"${_scopeId}>${ssrInterpolate(post.excerpt)}</p><div class="text-[11px] text-slate-400 flex items-center justify-between pt-1"${_scopeId}><span${_scopeId}>${ssrInterpolate(post.published_at_formatted)}</span>`);
								if (!post.is_published) _push(`<span class="text-rose-600 font-bold"${_scopeId}>Draft</span>`);
								else _push(`<!---->`);
								_push(`</div></div></div><div class="px-4 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs"${_scopeId}>`);
								if (post.visibility === "public" && post.is_published && post.slug) _push(`<a${ssrRenderAttr("href", `/berita/${post.slug}`)} target="_blank" class="text-indigo-600 font-semibold hover:underline"${_scopeId}> Lihat Publik ↗ </a>`);
								else _push(`<span class="text-slate-400 text-[11px]"${_scopeId}>Portal Siswa/Guru</span>`);
								_push(`<div class="flex items-center gap-3"${_scopeId}><button class="font-bold text-amber-600 hover:text-amber-700"${_scopeId}>Edit</button><button class="font-bold text-rose-600 hover:text-rose-700"${_scopeId}>Hapus</button></div></div></div>`);
							});
							_push(`<!--]--></div>`);
						}
						_push(`</div><div class="grid grid-cols-1 lg:grid-cols-3 gap-6" style="${ssrRenderStyle(activeTab.value === "profile" ? null : { display: "none" })}"${_scopeId}><form class="lg:col-span-2 bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-5 text-xs"${_scopeId}><h3 class="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3"${_scopeId}>Identitas &amp; Konten Landing Page Sekolah</h3><div class="grid grid-cols-1 sm:grid-cols-3 gap-3"${_scopeId}><div class="sm:col-span-2"${_scopeId}><label class="block font-semibold text-slate-700 mb-1"${_scopeId}>Nama Sekolah *</label><input${ssrRenderAttr("value", unref(profileForm).school_name)} required type="text" class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"${_scopeId}></div><div${_scopeId}><label class="block font-semibold text-slate-700 mb-1"${_scopeId}>Akreditasi</label><input${ssrRenderAttr("value", unref(profileForm).accreditation)} type="text" placeholder="Terakreditasi A" class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"${_scopeId}></div></div><div class="grid grid-cols-1 sm:grid-cols-2 gap-3"${_scopeId}><div${_scopeId}><label class="block font-semibold text-slate-700 mb-1"${_scopeId}>NPSN</label><input${ssrRenderAttr("value", unref(profileForm).npsn)} type="text" class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"${_scopeId}></div><div${_scopeId}><label class="block font-semibold text-slate-700 mb-1"${_scopeId}>Tagline / Motto Sekolah</label><input${ssrRenderAttr("value", unref(profileForm).tagline)} type="text" class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"${_scopeId}></div></div><div${_scopeId}><label class="block font-semibold text-slate-700 mb-1"${_scopeId}>Judul Utama Banner (Hero Title)</label><input${ssrRenderAttr("value", unref(profileForm).hero_title)} type="text" class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"${_scopeId}></div><div${_scopeId}><label class="block font-semibold text-slate-700 mb-1"${_scopeId}>Deskripsi Banner (Hero Subtitle)</label><textarea rows="2" class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"${_scopeId}>${ssrInterpolate(unref(profileForm).hero_subtitle)}</textarea></div><div class="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200"${_scopeId}><div${_scopeId}><label class="block font-semibold text-slate-700 mb-1"${_scopeId}>Logo Sekolah</label><input type="file" accept="image/*" class="w-full text-[11px]"${_scopeId}>`);
						if (__props.website.logo_url) _push(`<img${ssrRenderAttr("src", __props.website.logo_url)} class="h-10 mt-2 rounded object-contain"${_scopeId}>`);
						else _push(`<!---->`);
						_push(`</div><div${_scopeId}><label class="block font-semibold text-slate-700 mb-1"${_scopeId}>Foto Banner Utama</label><input type="file" accept="image/*" class="w-full text-[11px]"${_scopeId}>`);
						if (__props.website.hero_image_url) _push(`<img${ssrRenderAttr("src", __props.website.hero_image_url)} class="h-10 mt-2 rounded object-cover"${_scopeId}>`);
						else _push(`<!---->`);
						_push(`</div><div${_scopeId}><label class="block font-semibold text-slate-700 mb-1"${_scopeId}>Foto Kepala Sekolah</label><input type="file" accept="image/*" class="w-full text-[11px]"${_scopeId}>`);
						if (__props.website.principal_photo_url) _push(`<img${ssrRenderAttr("src", __props.website.principal_photo_url)} class="h-10 mt-2 rounded object-cover"${_scopeId}>`);
						else _push(`<!---->`);
						_push(`</div></div><div class="grid grid-cols-1 sm:grid-cols-2 gap-3"${_scopeId}><div${_scopeId}><label class="block font-semibold text-slate-700 mb-1"${_scopeId}>Nama Kepala Sekolah</label><input${ssrRenderAttr("value", unref(profileForm).principal_name)} type="text" class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"${_scopeId}></div><div${_scopeId}><label class="block font-semibold text-slate-700 mb-1"${_scopeId}>Jabatan</label><input${ssrRenderAttr("value", unref(profileForm).principal_title)} type="text" class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"${_scopeId}></div></div><div${_scopeId}><label class="block font-semibold text-slate-700 mb-1"${_scopeId}>Sambutan Kepala Sekolah</label><textarea rows="3" class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"${_scopeId}>${ssrInterpolate(unref(profileForm).principal_greeting)}</textarea></div><div class="grid grid-cols-1 sm:grid-cols-2 gap-3"${_scopeId}><div${_scopeId}><label class="block font-semibold text-slate-700 mb-1"${_scopeId}>Visi Sekolah</label><textarea rows="3" class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"${_scopeId}>${ssrInterpolate(unref(profileForm).vision)}</textarea></div><div${_scopeId}><label class="block font-semibold text-slate-700 mb-1"${_scopeId}>Misi Sekolah (1 baris per poin)</label><textarea rows="3" class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"${_scopeId}>${ssrInterpolate(unref(profileForm).mission)}</textarea></div></div><div${_scopeId}><label class="block font-semibold text-slate-700 mb-1"${_scopeId}>Alamat Lengkap Sekolah</label><textarea rows="2" class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"${_scopeId}>${ssrInterpolate(unref(profileForm).address)}</textarea></div><div class="grid grid-cols-1 sm:grid-cols-3 gap-3"${_scopeId}><div${_scopeId}><label class="block font-semibold text-slate-700 mb-1"${_scopeId}>Telepon</label><input${ssrRenderAttr("value", unref(profileForm).phone)} type="text" class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"${_scopeId}></div><div${_scopeId}><label class="block font-semibold text-slate-700 mb-1"${_scopeId}>WhatsApp Humas</label><input${ssrRenderAttr("value", unref(profileForm).whatsapp)} type="text" class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"${_scopeId}></div><div${_scopeId}><label class="block font-semibold text-slate-700 mb-1"${_scopeId}>Email Resmi</label><input${ssrRenderAttr("value", unref(profileForm).email)} type="email" class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"${_scopeId}></div></div><div class="grid grid-cols-1 sm:grid-cols-3 gap-3"${_scopeId}><div${_scopeId}><label class="block font-semibold text-slate-700 mb-1"${_scopeId}>Link Instagram</label><input${ssrRenderAttr("value", unref(profileForm).instagram_url)} type="text" placeholder="https://instagram.com/..." class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"${_scopeId}></div><div${_scopeId}><label class="block font-semibold text-slate-700 mb-1"${_scopeId}>Link YouTube</label><input${ssrRenderAttr("value", unref(profileForm).youtube_url)} type="text" placeholder="https://youtube.com/..." class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"${_scopeId}></div><div${_scopeId}><label class="block font-semibold text-slate-700 mb-1"${_scopeId}>Warna Aksen Utama</label><input${ssrRenderAttr("value", unref(profileForm).primary_color)} type="color" class="w-full h-9 bg-white border border-slate-300 rounded-xl p-1"${_scopeId}></div></div><div class="flex justify-end pt-3 border-t border-slate-100"${_scopeId}><button type="submit"${ssrIncludeBooleanAttr(unref(profileForm).processing) ? " disabled" : ""} class="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-sm"${_scopeId}>${ssrInterpolate(unref(profileForm).processing ? "Menyimpan..." : "Simpan Profil Website")}</button></div></form><div class="space-y-4 text-xs"${_scopeId}><div class="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-3"${_scopeId}><h4 class="text-sm font-bold text-slate-900"${_scopeId}>Domain Aktif Sekolah</h4><div class="space-y-2"${_scopeId}><!--[-->`);
						ssrRenderList(__props.domains, (dom) => {
							_push(`<div class="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-mono font-bold text-indigo-700"${_scopeId}>${ssrInterpolate(dom)}</div>`);
						});
						_push(`<!--]--></div><div class="p-3.5 rounded-xl bg-indigo-50 border border-indigo-200 text-slate-700 space-y-1.5"${_scopeId}><p class="font-bold text-indigo-800"${_scopeId}>Ingin Pakai Domain Sendiri (.sch.id)?</p><p${_scopeId}>1. Arahkan <strong${_scopeId}>A Record</strong> domain/subdomain sekolah ke IP Server: <code class="bg-white px-1.5 py-0.5 rounded font-bold"${_scopeId}>${ssrInterpolate(__props.vpsIp)}</code></p><p${_scopeId}>2. Hubungi Pengelola Platform (Super Admin) untuk menautkan domain tersebut di panel Central Tenants serta mengaktifkan SSL HTTPS.</p></div></div></div></div></div>`);
						if (showPostModal.value) {
							_push(`<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm overflow-y-auto"${_scopeId}><div class="w-full max-w-2xl rounded-2xl bg-white border border-slate-200 shadow-2xl p-6 text-slate-800 my-8 max-h-[92vh] overflow-y-auto"${_scopeId}><div class="flex items-center justify-between pb-3 border-b border-slate-100"${_scopeId}><h3 class="text-base font-bold text-slate-900"${_scopeId}>${ssrInterpolate(isEditingPost.value ? "Edit Berita / Pengumuman" : "Tulis Berita, Kegiatan, atau Pengumuman")}</h3><button class="text-slate-400 hover:text-slate-700 text-lg font-bold"${_scopeId}>×</button></div><form class="space-y-3.5 mt-4 text-xs"${_scopeId}><div${_scopeId}><label class="block font-semibold text-slate-700 mb-1"${_scopeId}>Judul *</label><input${ssrRenderAttr("value", unref(postForm).title)} required type="text" placeholder="Contoh: SMK Informatika Raih Juara 1 LKS Tingkat Provinsi" class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"${_scopeId}>`);
							if (unref(postForm).errors.title) _push(`<div class="text-rose-600 mt-0.5"${_scopeId}>${ssrInterpolate(unref(postForm).errors.title)}</div>`);
							else _push(`<!---->`);
							_push(`</div><div class="grid grid-cols-2 sm:grid-cols-4 gap-3"${_scopeId}><div${_scopeId}><label class="block font-semibold text-slate-700 mb-1"${_scopeId}>Jenis Publikasi *</label><select required class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"${_scopeId}><option value="berita"${ssrIncludeBooleanAttr(Array.isArray(unref(postForm).post_type) ? ssrLooseContain(unref(postForm).post_type, "berita") : ssrLooseEqual(unref(postForm).post_type, "berita")) ? " selected" : ""}${_scopeId}>Berita Sekolah</option><option value="kegiatan"${ssrIncludeBooleanAttr(Array.isArray(unref(postForm).post_type) ? ssrLooseContain(unref(postForm).post_type, "kegiatan") : ssrLooseEqual(unref(postForm).post_type, "kegiatan")) ? " selected" : ""}${_scopeId}>Agenda / Kegiatan</option><option value="prestasi"${ssrIncludeBooleanAttr(Array.isArray(unref(postForm).post_type) ? ssrLooseContain(unref(postForm).post_type, "prestasi") : ssrLooseEqual(unref(postForm).post_type, "prestasi")) ? " selected" : ""}${_scopeId}>Prestasi Siswa/Guru</option><option value="pengumuman"${ssrIncludeBooleanAttr(Array.isArray(unref(postForm).post_type) ? ssrLooseContain(unref(postForm).post_type, "pengumuman") : ssrLooseEqual(unref(postForm).post_type, "pengumuman")) ? " selected" : ""}${_scopeId}>Pengumuman Resmi</option></select></div><div${_scopeId}><label class="block font-semibold text-slate-700 mb-1"${_scopeId}>Visibilitas *</label><select required class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"${_scopeId}><option value="public"${ssrIncludeBooleanAttr(Array.isArray(unref(postForm).visibility) ? ssrLooseContain(unref(postForm).visibility, "public") : ssrLooseEqual(unref(postForm).visibility, "public")) ? " selected" : ""}${_scopeId}>Publik (Website + Portal)</option><option value="internal"${ssrIncludeBooleanAttr(Array.isArray(unref(postForm).visibility) ? ssrLooseContain(unref(postForm).visibility, "internal") : ssrLooseEqual(unref(postForm).visibility, "internal")) ? " selected" : ""}${_scopeId}>Internal (Portal Login)</option></select></div><div${_scopeId}><label class="block font-semibold text-slate-700 mb-1"${_scopeId}>Kategori *</label><select required class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"${_scopeId}><option value="kegiatan"${ssrIncludeBooleanAttr(Array.isArray(unref(postForm).category) ? ssrLooseContain(unref(postForm).category, "kegiatan") : ssrLooseEqual(unref(postForm).category, "kegiatan")) ? " selected" : ""}${_scopeId}>Kegiatan</option><option value="akademik"${ssrIncludeBooleanAttr(Array.isArray(unref(postForm).category) ? ssrLooseContain(unref(postForm).category, "akademik") : ssrLooseEqual(unref(postForm).category, "akademik")) ? " selected" : ""}${_scopeId}>Akademik</option><option value="penting"${ssrIncludeBooleanAttr(Array.isArray(unref(postForm).category) ? ssrLooseContain(unref(postForm).category, "penting") : ssrLooseEqual(unref(postForm).category, "penting")) ? " selected" : ""}${_scopeId}>Penting</option><option value="keuangan"${ssrIncludeBooleanAttr(Array.isArray(unref(postForm).category) ? ssrLooseContain(unref(postForm).category, "keuangan") : ssrLooseEqual(unref(postForm).category, "keuangan")) ? " selected" : ""}${_scopeId}>Keuangan</option></select></div><div${_scopeId}><label class="block font-semibold text-slate-700 mb-1"${_scopeId}>Tanggal Acara (Opsional)</label><input${ssrRenderAttr("value", unref(postForm).event_date)} type="date" class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"${_scopeId}></div></div><div class="grid grid-cols-1 sm:grid-cols-2 gap-3"${_scopeId}><div${_scopeId}><label class="block font-semibold text-slate-700 mb-1"${_scopeId}>Foto Sampul / Dokumentasi</label><input type="file" accept="image/*" class="w-full text-[11px] bg-slate-50 border border-slate-200 rounded-xl p-1.5"${_scopeId}></div><div${_scopeId}><label class="block font-semibold text-slate-700 mb-1"${_scopeId}>Target Pembaca Portal</label><select required class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"${_scopeId}><option value="semua"${ssrIncludeBooleanAttr(Array.isArray(unref(postForm).target_audience) ? ssrLooseContain(unref(postForm).target_audience, "semua") : ssrLooseEqual(unref(postForm).target_audience, "semua")) ? " selected" : ""}${_scopeId}>Semua Warga Sekolah</option><option value="siswa"${ssrIncludeBooleanAttr(Array.isArray(unref(postForm).target_audience) ? ssrLooseContain(unref(postForm).target_audience, "siswa") : ssrLooseEqual(unref(postForm).target_audience, "siswa")) ? " selected" : ""}${_scopeId}>Khusus Siswa</option><option value="guru"${ssrIncludeBooleanAttr(Array.isArray(unref(postForm).target_audience) ? ssrLooseContain(unref(postForm).target_audience, "guru") : ssrLooseEqual(unref(postForm).target_audience, "guru")) ? " selected" : ""}${_scopeId}>Khusus Guru &amp; Staff</option><option value="orang_tua"${ssrIncludeBooleanAttr(Array.isArray(unref(postForm).target_audience) ? ssrLooseContain(unref(postForm).target_audience, "orang_tua") : ssrLooseEqual(unref(postForm).target_audience, "orang_tua")) ? " selected" : ""}${_scopeId}>Khusus Orang Tua / Wali</option></select></div></div><div${_scopeId}><label class="block font-semibold text-slate-700 mb-1"${_scopeId}>Ringkasan Singkat (Opsional)</label><input${ssrRenderAttr("value", unref(postForm).excerpt)} type="text" placeholder="Otomatis diambil dari isi jika dikosongkan..." class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"${_scopeId}></div><div${_scopeId}><label class="block font-semibold text-slate-700 mb-1"${_scopeId}>Isi Lengkap Berita / Pengumuman *</label><textarea required rows="6" placeholder="Tulis berita, kronologi kegiatan, atau informasi lengkap di sini..." class="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"${_scopeId}>${ssrInterpolate(unref(postForm).content)}</textarea></div><div class="flex items-center gap-6 pt-1"${_scopeId}><label class="inline-flex items-center gap-2 font-semibold text-slate-700 cursor-pointer"${_scopeId}><input type="checkbox"${ssrIncludeBooleanAttr(Array.isArray(unref(postForm).is_published) ? ssrLooseContain(unref(postForm).is_published, null) : unref(postForm).is_published) ? " checked" : ""} class="rounded border-slate-300 text-indigo-600"${_scopeId}><span${_scopeId}>Terbitkan Sekarang</span></label><label class="inline-flex items-center gap-2 font-semibold text-slate-700 cursor-pointer"${_scopeId}><input type="checkbox"${ssrIncludeBooleanAttr(Array.isArray(unref(postForm).is_pinned) ? ssrLooseContain(unref(postForm).is_pinned, null) : unref(postForm).is_pinned) ? " checked" : ""} class="rounded border-slate-300 text-indigo-600"${_scopeId}><span${_scopeId}>Sematkan di Atas (Pinned)</span></label></div><div class="flex justify-end gap-2 pt-3 border-t border-slate-100"${_scopeId}><button type="button" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold"${_scopeId}>Batal</button><button type="submit"${ssrIncludeBooleanAttr(unref(postForm).processing) ? " disabled" : ""} class="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold"${_scopeId}>${ssrInterpolate(unref(postForm).processing ? "Menyimpan..." : "Publikasikan")}</button></div></form></div></div>`);
						} else _push(`<!---->`);
					} else return [createVNode("div", { class: "p-6 max-w-7xl mx-auto space-y-6" }, [
						_ctx.$page.props.flash?.status ? (openBlock(), createBlock("div", {
							key: 0,
							class: "p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium shadow-sm"
						}, toDisplayString(_ctx.$page.props.flash.status), 1)) : createCommentVNode("", true),
						createVNode("div", { class: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" }, [
							createVNode("div", { class: "bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm" }, [
								createVNode("span", { class: "text-[11px] font-bold uppercase tracking-wider text-slate-500" }, "Total Publikasi"),
								createVNode("div", { class: "text-2xl font-black text-slate-900 mt-1" }, toDisplayString(__props.stats?.total_posts || 0), 1),
								createVNode("p", { class: "text-[11px] text-slate-400" }, "Berita, kegiatan & pengumuman")
							]),
							createVNode("div", { class: "bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm" }, [
								createVNode("span", { class: "text-[11px] font-bold uppercase tracking-wider text-emerald-600" }, "Tampil di Website Publik"),
								createVNode("div", { class: "text-2xl font-black text-emerald-600 mt-1" }, toDisplayString(__props.stats?.public_posts || 0), 1),
								createVNode("p", { class: "text-[11px] text-slate-400" }, "Terlihat di Landing Page")
							]),
							createVNode("div", { class: "bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm" }, [
								createVNode("span", { class: "text-[11px] font-bold uppercase tracking-wider text-indigo-600" }, "Khusus Internal Portal"),
								createVNode("div", { class: "text-2xl font-black text-indigo-600 mt-1" }, toDisplayString(__props.stats?.internal_posts || 0), 1),
								createVNode("p", { class: "text-[11px] text-slate-400" }, "Siswa, guru & orang tua")
							]),
							createVNode("div", { class: "bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm" }, [
								createVNode("span", { class: "text-[11px] font-bold uppercase tracking-wider text-blue-600" }, "Domain Terhubung"),
								createVNode("div", { class: "text-sm font-bold text-slate-900 mt-2 truncate font-mono" }, toDisplayString(__props.domains[0] || "-"), 1),
								createVNode("p", { class: "text-[11px] text-slate-400 mt-0.5" }, toDisplayString(__props.domains.length) + " domain aktif", 1)
							])
						]),
						createVNode("div", { class: "flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3" }, [createVNode("button", {
							onClick: ($event) => activeTab.value = "posts",
							class: ["px-4 py-2 rounded-xl text-xs font-bold transition shadow-sm", activeTab.value === "posts" ? "bg-indigo-600 text-white" : "bg-white text-slate-600 hover:text-slate-900 border border-slate-200"]
						}, " Berita, Kegiatan & Pengumuman (" + toDisplayString(__props.posts.length) + ") ", 11, ["onClick"]), createVNode("button", {
							onClick: ($event) => activeTab.value = "profile",
							class: ["px-4 py-2 rounded-xl text-xs font-bold transition shadow-sm", activeTab.value === "profile" ? "bg-indigo-600 text-white" : "bg-white text-slate-600 hover:text-slate-900 border border-slate-200"]
						}, " Profil Website, Sambutan & Info Domain ", 10, ["onClick"])]),
						withDirectives(createVNode("div", { class: "space-y-4" }, [createVNode("div", { class: "bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm flex flex-wrap items-center gap-3" }, [
							withDirectives(createVNode("input", {
								"onUpdate:modelValue": ($event) => postSearch.value = $event,
								type: "text",
								placeholder: "Cari judul berita, agenda kegiatan, atau pengumuman...",
								class: "flex-1 min-w-[200px] bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white"
							}, null, 8, ["onUpdate:modelValue"]), [[vModelText, postSearch.value]]),
							withDirectives(createVNode("select", {
								"onUpdate:modelValue": ($event) => postTypeFilter.value = $event,
								class: "bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-700"
							}, [
								createVNode("option", { value: "" }, "Semua Jenis"),
								createVNode("option", { value: "berita" }, "Berita"),
								createVNode("option", { value: "kegiatan" }, "Kegiatan"),
								createVNode("option", { value: "prestasi" }, "Prestasi"),
								createVNode("option", { value: "pengumuman" }, "Pengumuman")
							], 8, ["onUpdate:modelValue"]), [[vModelSelect, postTypeFilter.value]]),
							withDirectives(createVNode("select", {
								"onUpdate:modelValue": ($event) => visibilityFilter.value = $event,
								class: "bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-700"
							}, [
								createVNode("option", { value: "" }, "Semua Visibilitas"),
								createVNode("option", { value: "public" }, "Publik (Website + Portal)"),
								createVNode("option", { value: "internal" }, "Internal (Portal Login)")
							], 8, ["onUpdate:modelValue"]), [[vModelSelect, visibilityFilter.value]])
						]), filteredPosts.value.length === 0 ? (openBlock(), createBlock("div", {
							key: 0,
							class: "bg-white border border-dashed border-slate-300 rounded-2xl p-12 text-center text-slate-400 text-xs"
						}, [
							createTextVNode(" Belum ada berita, kegiatan, atau pengumuman. Klik "),
							createVNode("strong", null, "\"+ Tulis Berita / Kegiatan\""),
							createTextVNode(" untuk mempublikasikan konten pertama. ")
						])) : (openBlock(), createBlock("div", {
							key: 1,
							class: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
						}, [(openBlock(true), createBlock(Fragment, null, renderList(filteredPosts.value, (post) => {
							return openBlock(), createBlock("div", {
								key: post.id,
								class: "bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden flex flex-col justify-between"
							}, [createVNode("div", null, [post.cover_image_url ? (openBlock(), createBlock("div", {
								key: 0,
								class: "h-40 w-full bg-slate-100 overflow-hidden"
							}, [createVNode("img", {
								src: post.cover_image_url,
								alt: post.title,
								class: "w-full h-full object-cover"
							}, null, 8, ["src", "alt"])])) : createCommentVNode("", true), createVNode("div", { class: "p-4 space-y-2" }, [
								createVNode("div", { class: "flex items-center justify-between gap-1.5 flex-wrap" }, [createVNode("span", { class: ["px-2 py-0.5 rounded-md text-[10px] font-bold border", getPostTypeBadge(post.post_type).class] }, toDisplayString(getPostTypeBadge(post.post_type).label), 3), createVNode("span", { class: ["px-2 py-0.5 rounded-md text-[10px] font-bold border", post.visibility === "public" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-slate-100 text-slate-600 border-slate-200"] }, toDisplayString(post.visibility === "public" ? "Publik (Website)" : "Internal Portal"), 3)]),
								createVNode("h3", { class: "text-sm font-bold text-slate-900 leading-snug line-clamp-2" }, toDisplayString(post.title), 1),
								createVNode("p", { class: "text-xs text-slate-500 line-clamp-3" }, toDisplayString(post.excerpt), 1),
								createVNode("div", { class: "text-[11px] text-slate-400 flex items-center justify-between pt-1" }, [createVNode("span", null, toDisplayString(post.published_at_formatted), 1), !post.is_published ? (openBlock(), createBlock("span", {
									key: 0,
									class: "text-rose-600 font-bold"
								}, "Draft")) : createCommentVNode("", true)])
							])]), createVNode("div", { class: "px-4 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs" }, [post.visibility === "public" && post.is_published && post.slug ? (openBlock(), createBlock("a", {
								key: 0,
								href: `/berita/${post.slug}`,
								target: "_blank",
								class: "text-indigo-600 font-semibold hover:underline"
							}, " Lihat Publik ↗ ", 8, ["href"])) : (openBlock(), createBlock("span", {
								key: 1,
								class: "text-slate-400 text-[11px]"
							}, "Portal Siswa/Guru")), createVNode("div", { class: "flex items-center gap-3" }, [createVNode("button", {
								onClick: ($event) => openEditPost(post),
								class: "font-bold text-amber-600 hover:text-amber-700"
							}, "Edit", 8, ["onClick"]), createVNode("button", {
								onClick: ($event) => deletePost(post),
								class: "font-bold text-rose-600 hover:text-rose-700"
							}, "Hapus", 8, ["onClick"])])])]);
						}), 128))]))], 512), [[vShow, activeTab.value === "posts"]]),
						withDirectives(createVNode("div", { class: "grid grid-cols-1 lg:grid-cols-3 gap-6" }, [createVNode("form", {
							onSubmit: withModifiers(submitProfile, ["prevent"]),
							class: "lg:col-span-2 bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-5 text-xs"
						}, [
							createVNode("h3", { class: "text-sm font-bold text-slate-900 border-b border-slate-100 pb-3" }, "Identitas & Konten Landing Page Sekolah"),
							createVNode("div", { class: "grid grid-cols-1 sm:grid-cols-3 gap-3" }, [createVNode("div", { class: "sm:col-span-2" }, [createVNode("label", { class: "block font-semibold text-slate-700 mb-1" }, "Nama Sekolah *"), withDirectives(createVNode("input", {
								"onUpdate:modelValue": ($event) => unref(profileForm).school_name = $event,
								required: "",
								type: "text",
								class: "w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"
							}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(profileForm).school_name]])]), createVNode("div", null, [createVNode("label", { class: "block font-semibold text-slate-700 mb-1" }, "Akreditasi"), withDirectives(createVNode("input", {
								"onUpdate:modelValue": ($event) => unref(profileForm).accreditation = $event,
								type: "text",
								placeholder: "Terakreditasi A",
								class: "w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"
							}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(profileForm).accreditation]])])]),
							createVNode("div", { class: "grid grid-cols-1 sm:grid-cols-2 gap-3" }, [createVNode("div", null, [createVNode("label", { class: "block font-semibold text-slate-700 mb-1" }, "NPSN"), withDirectives(createVNode("input", {
								"onUpdate:modelValue": ($event) => unref(profileForm).npsn = $event,
								type: "text",
								class: "w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"
							}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(profileForm).npsn]])]), createVNode("div", null, [createVNode("label", { class: "block font-semibold text-slate-700 mb-1" }, "Tagline / Motto Sekolah"), withDirectives(createVNode("input", {
								"onUpdate:modelValue": ($event) => unref(profileForm).tagline = $event,
								type: "text",
								class: "w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"
							}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(profileForm).tagline]])])]),
							createVNode("div", null, [createVNode("label", { class: "block font-semibold text-slate-700 mb-1" }, "Judul Utama Banner (Hero Title)"), withDirectives(createVNode("input", {
								"onUpdate:modelValue": ($event) => unref(profileForm).hero_title = $event,
								type: "text",
								class: "w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"
							}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(profileForm).hero_title]])]),
							createVNode("div", null, [createVNode("label", { class: "block font-semibold text-slate-700 mb-1" }, "Deskripsi Banner (Hero Subtitle)"), withDirectives(createVNode("textarea", {
								"onUpdate:modelValue": ($event) => unref(profileForm).hero_subtitle = $event,
								rows: "2",
								class: "w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"
							}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(profileForm).hero_subtitle]])]),
							createVNode("div", { class: "grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200" }, [
								createVNode("div", null, [
									createVNode("label", { class: "block font-semibold text-slate-700 mb-1" }, "Logo Sekolah"),
									createVNode("input", {
										type: "file",
										accept: "image/*",
										onInput: ($event) => unref(profileForm).logo = $event.target.files[0],
										class: "w-full text-[11px]"
									}, null, 40, ["onInput"]),
									__props.website.logo_url ? (openBlock(), createBlock("img", {
										key: 0,
										src: __props.website.logo_url,
										class: "h-10 mt-2 rounded object-contain"
									}, null, 8, ["src"])) : createCommentVNode("", true)
								]),
								createVNode("div", null, [
									createVNode("label", { class: "block font-semibold text-slate-700 mb-1" }, "Foto Banner Utama"),
									createVNode("input", {
										type: "file",
										accept: "image/*",
										onInput: ($event) => unref(profileForm).hero_image = $event.target.files[0],
										class: "w-full text-[11px]"
									}, null, 40, ["onInput"]),
									__props.website.hero_image_url ? (openBlock(), createBlock("img", {
										key: 0,
										src: __props.website.hero_image_url,
										class: "h-10 mt-2 rounded object-cover"
									}, null, 8, ["src"])) : createCommentVNode("", true)
								]),
								createVNode("div", null, [
									createVNode("label", { class: "block font-semibold text-slate-700 mb-1" }, "Foto Kepala Sekolah"),
									createVNode("input", {
										type: "file",
										accept: "image/*",
										onInput: ($event) => unref(profileForm).principal_photo = $event.target.files[0],
										class: "w-full text-[11px]"
									}, null, 40, ["onInput"]),
									__props.website.principal_photo_url ? (openBlock(), createBlock("img", {
										key: 0,
										src: __props.website.principal_photo_url,
										class: "h-10 mt-2 rounded object-cover"
									}, null, 8, ["src"])) : createCommentVNode("", true)
								])
							]),
							createVNode("div", { class: "grid grid-cols-1 sm:grid-cols-2 gap-3" }, [createVNode("div", null, [createVNode("label", { class: "block font-semibold text-slate-700 mb-1" }, "Nama Kepala Sekolah"), withDirectives(createVNode("input", {
								"onUpdate:modelValue": ($event) => unref(profileForm).principal_name = $event,
								type: "text",
								class: "w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"
							}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(profileForm).principal_name]])]), createVNode("div", null, [createVNode("label", { class: "block font-semibold text-slate-700 mb-1" }, "Jabatan"), withDirectives(createVNode("input", {
								"onUpdate:modelValue": ($event) => unref(profileForm).principal_title = $event,
								type: "text",
								class: "w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"
							}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(profileForm).principal_title]])])]),
							createVNode("div", null, [createVNode("label", { class: "block font-semibold text-slate-700 mb-1" }, "Sambutan Kepala Sekolah"), withDirectives(createVNode("textarea", {
								"onUpdate:modelValue": ($event) => unref(profileForm).principal_greeting = $event,
								rows: "3",
								class: "w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"
							}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(profileForm).principal_greeting]])]),
							createVNode("div", { class: "grid grid-cols-1 sm:grid-cols-2 gap-3" }, [createVNode("div", null, [createVNode("label", { class: "block font-semibold text-slate-700 mb-1" }, "Visi Sekolah"), withDirectives(createVNode("textarea", {
								"onUpdate:modelValue": ($event) => unref(profileForm).vision = $event,
								rows: "3",
								class: "w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"
							}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(profileForm).vision]])]), createVNode("div", null, [createVNode("label", { class: "block font-semibold text-slate-700 mb-1" }, "Misi Sekolah (1 baris per poin)"), withDirectives(createVNode("textarea", {
								"onUpdate:modelValue": ($event) => unref(profileForm).mission = $event,
								rows: "3",
								class: "w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"
							}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(profileForm).mission]])])]),
							createVNode("div", null, [createVNode("label", { class: "block font-semibold text-slate-700 mb-1" }, "Alamat Lengkap Sekolah"), withDirectives(createVNode("textarea", {
								"onUpdate:modelValue": ($event) => unref(profileForm).address = $event,
								rows: "2",
								class: "w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"
							}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(profileForm).address]])]),
							createVNode("div", { class: "grid grid-cols-1 sm:grid-cols-3 gap-3" }, [
								createVNode("div", null, [createVNode("label", { class: "block font-semibold text-slate-700 mb-1" }, "Telepon"), withDirectives(createVNode("input", {
									"onUpdate:modelValue": ($event) => unref(profileForm).phone = $event,
									type: "text",
									class: "w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"
								}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(profileForm).phone]])]),
								createVNode("div", null, [createVNode("label", { class: "block font-semibold text-slate-700 mb-1" }, "WhatsApp Humas"), withDirectives(createVNode("input", {
									"onUpdate:modelValue": ($event) => unref(profileForm).whatsapp = $event,
									type: "text",
									class: "w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"
								}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(profileForm).whatsapp]])]),
								createVNode("div", null, [createVNode("label", { class: "block font-semibold text-slate-700 mb-1" }, "Email Resmi"), withDirectives(createVNode("input", {
									"onUpdate:modelValue": ($event) => unref(profileForm).email = $event,
									type: "email",
									class: "w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"
								}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(profileForm).email]])])
							]),
							createVNode("div", { class: "grid grid-cols-1 sm:grid-cols-3 gap-3" }, [
								createVNode("div", null, [createVNode("label", { class: "block font-semibold text-slate-700 mb-1" }, "Link Instagram"), withDirectives(createVNode("input", {
									"onUpdate:modelValue": ($event) => unref(profileForm).instagram_url = $event,
									type: "text",
									placeholder: "https://instagram.com/...",
									class: "w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"
								}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(profileForm).instagram_url]])]),
								createVNode("div", null, [createVNode("label", { class: "block font-semibold text-slate-700 mb-1" }, "Link YouTube"), withDirectives(createVNode("input", {
									"onUpdate:modelValue": ($event) => unref(profileForm).youtube_url = $event,
									type: "text",
									placeholder: "https://youtube.com/...",
									class: "w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"
								}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(profileForm).youtube_url]])]),
								createVNode("div", null, [createVNode("label", { class: "block font-semibold text-slate-700 mb-1" }, "Warna Aksen Utama"), withDirectives(createVNode("input", {
									"onUpdate:modelValue": ($event) => unref(profileForm).primary_color = $event,
									type: "color",
									class: "w-full h-9 bg-white border border-slate-300 rounded-xl p-1"
								}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(profileForm).primary_color]])])
							]),
							createVNode("div", { class: "flex justify-end pt-3 border-t border-slate-100" }, [createVNode("button", {
								type: "submit",
								disabled: unref(profileForm).processing,
								class: "px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-sm"
							}, toDisplayString(unref(profileForm).processing ? "Menyimpan..." : "Simpan Profil Website"), 9, ["disabled"])])
						], 32), createVNode("div", { class: "space-y-4 text-xs" }, [createVNode("div", { class: "bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-3" }, [
							createVNode("h4", { class: "text-sm font-bold text-slate-900" }, "Domain Aktif Sekolah"),
							createVNode("div", { class: "space-y-2" }, [(openBlock(true), createBlock(Fragment, null, renderList(__props.domains, (dom) => {
								return openBlock(), createBlock("div", {
									key: dom,
									class: "px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-mono font-bold text-indigo-700"
								}, toDisplayString(dom), 1);
							}), 128))]),
							createVNode("div", { class: "p-3.5 rounded-xl bg-indigo-50 border border-indigo-200 text-slate-700 space-y-1.5" }, [
								createVNode("p", { class: "font-bold text-indigo-800" }, "Ingin Pakai Domain Sendiri (.sch.id)?"),
								createVNode("p", null, [
									createTextVNode("1. Arahkan "),
									createVNode("strong", null, "A Record"),
									createTextVNode(" domain/subdomain sekolah ke IP Server: "),
									createVNode("code", { class: "bg-white px-1.5 py-0.5 rounded font-bold" }, toDisplayString(__props.vpsIp), 1)
								]),
								createVNode("p", null, "2. Hubungi Pengelola Platform (Super Admin) untuk menautkan domain tersebut di panel Central Tenants serta mengaktifkan SSL HTTPS.")
							])
						])])], 512), [[vShow, activeTab.value === "profile"]])
					]), showPostModal.value ? (openBlock(), createBlock("div", {
						key: 0,
						class: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm overflow-y-auto"
					}, [createVNode("div", { class: "w-full max-w-2xl rounded-2xl bg-white border border-slate-200 shadow-2xl p-6 text-slate-800 my-8 max-h-[92vh] overflow-y-auto" }, [createVNode("div", { class: "flex items-center justify-between pb-3 border-b border-slate-100" }, [createVNode("h3", { class: "text-base font-bold text-slate-900" }, toDisplayString(isEditingPost.value ? "Edit Berita / Pengumuman" : "Tulis Berita, Kegiatan, atau Pengumuman"), 1), createVNode("button", {
						onClick: ($event) => showPostModal.value = false,
						class: "text-slate-400 hover:text-slate-700 text-lg font-bold"
					}, "×", 8, ["onClick"])]), createVNode("form", {
						onSubmit: withModifiers(submitPost, ["prevent"]),
						class: "space-y-3.5 mt-4 text-xs"
					}, [
						createVNode("div", null, [
							createVNode("label", { class: "block font-semibold text-slate-700 mb-1" }, "Judul *"),
							withDirectives(createVNode("input", {
								"onUpdate:modelValue": ($event) => unref(postForm).title = $event,
								required: "",
								type: "text",
								placeholder: "Contoh: SMK Informatika Raih Juara 1 LKS Tingkat Provinsi",
								class: "w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"
							}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(postForm).title]]),
							unref(postForm).errors.title ? (openBlock(), createBlock("div", {
								key: 0,
								class: "text-rose-600 mt-0.5"
							}, toDisplayString(unref(postForm).errors.title), 1)) : createCommentVNode("", true)
						]),
						createVNode("div", { class: "grid grid-cols-2 sm:grid-cols-4 gap-3" }, [
							createVNode("div", null, [createVNode("label", { class: "block font-semibold text-slate-700 mb-1" }, "Jenis Publikasi *"), withDirectives(createVNode("select", {
								"onUpdate:modelValue": ($event) => unref(postForm).post_type = $event,
								required: "",
								class: "w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"
							}, [
								createVNode("option", { value: "berita" }, "Berita Sekolah"),
								createVNode("option", { value: "kegiatan" }, "Agenda / Kegiatan"),
								createVNode("option", { value: "prestasi" }, "Prestasi Siswa/Guru"),
								createVNode("option", { value: "pengumuman" }, "Pengumuman Resmi")
							], 8, ["onUpdate:modelValue"]), [[vModelSelect, unref(postForm).post_type]])]),
							createVNode("div", null, [createVNode("label", { class: "block font-semibold text-slate-700 mb-1" }, "Visibilitas *"), withDirectives(createVNode("select", {
								"onUpdate:modelValue": ($event) => unref(postForm).visibility = $event,
								required: "",
								class: "w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"
							}, [createVNode("option", { value: "public" }, "Publik (Website + Portal)"), createVNode("option", { value: "internal" }, "Internal (Portal Login)")], 8, ["onUpdate:modelValue"]), [[vModelSelect, unref(postForm).visibility]])]),
							createVNode("div", null, [createVNode("label", { class: "block font-semibold text-slate-700 mb-1" }, "Kategori *"), withDirectives(createVNode("select", {
								"onUpdate:modelValue": ($event) => unref(postForm).category = $event,
								required: "",
								class: "w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"
							}, [
								createVNode("option", { value: "kegiatan" }, "Kegiatan"),
								createVNode("option", { value: "akademik" }, "Akademik"),
								createVNode("option", { value: "penting" }, "Penting"),
								createVNode("option", { value: "keuangan" }, "Keuangan")
							], 8, ["onUpdate:modelValue"]), [[vModelSelect, unref(postForm).category]])]),
							createVNode("div", null, [createVNode("label", { class: "block font-semibold text-slate-700 mb-1" }, "Tanggal Acara (Opsional)"), withDirectives(createVNode("input", {
								"onUpdate:modelValue": ($event) => unref(postForm).event_date = $event,
								type: "date",
								class: "w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"
							}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(postForm).event_date]])])
						]),
						createVNode("div", { class: "grid grid-cols-1 sm:grid-cols-2 gap-3" }, [createVNode("div", null, [createVNode("label", { class: "block font-semibold text-slate-700 mb-1" }, "Foto Sampul / Dokumentasi"), createVNode("input", {
							type: "file",
							accept: "image/*",
							onInput: ($event) => unref(postForm).cover_image = $event.target.files[0],
							class: "w-full text-[11px] bg-slate-50 border border-slate-200 rounded-xl p-1.5"
						}, null, 40, ["onInput"])]), createVNode("div", null, [createVNode("label", { class: "block font-semibold text-slate-700 mb-1" }, "Target Pembaca Portal"), withDirectives(createVNode("select", {
							"onUpdate:modelValue": ($event) => unref(postForm).target_audience = $event,
							required: "",
							class: "w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"
						}, [
							createVNode("option", { value: "semua" }, "Semua Warga Sekolah"),
							createVNode("option", { value: "siswa" }, "Khusus Siswa"),
							createVNode("option", { value: "guru" }, "Khusus Guru & Staff"),
							createVNode("option", { value: "orang_tua" }, "Khusus Orang Tua / Wali")
						], 8, ["onUpdate:modelValue"]), [[vModelSelect, unref(postForm).target_audience]])])]),
						createVNode("div", null, [createVNode("label", { class: "block font-semibold text-slate-700 mb-1" }, "Ringkasan Singkat (Opsional)"), withDirectives(createVNode("input", {
							"onUpdate:modelValue": ($event) => unref(postForm).excerpt = $event,
							type: "text",
							placeholder: "Otomatis diambil dari isi jika dikosongkan...",
							class: "w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"
						}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(postForm).excerpt]])]),
						createVNode("div", null, [createVNode("label", { class: "block font-semibold text-slate-700 mb-1" }, "Isi Lengkap Berita / Pengumuman *"), withDirectives(createVNode("textarea", {
							"onUpdate:modelValue": ($event) => unref(postForm).content = $event,
							required: "",
							rows: "6",
							placeholder: "Tulis berita, kronologi kegiatan, atau informasi lengkap di sini...",
							class: "w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-900"
						}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(postForm).content]])]),
						createVNode("div", { class: "flex items-center gap-6 pt-1" }, [createVNode("label", { class: "inline-flex items-center gap-2 font-semibold text-slate-700 cursor-pointer" }, [withDirectives(createVNode("input", {
							type: "checkbox",
							"onUpdate:modelValue": ($event) => unref(postForm).is_published = $event,
							class: "rounded border-slate-300 text-indigo-600"
						}, null, 8, ["onUpdate:modelValue"]), [[vModelCheckbox, unref(postForm).is_published]]), createVNode("span", null, "Terbitkan Sekarang")]), createVNode("label", { class: "inline-flex items-center gap-2 font-semibold text-slate-700 cursor-pointer" }, [withDirectives(createVNode("input", {
							type: "checkbox",
							"onUpdate:modelValue": ($event) => unref(postForm).is_pinned = $event,
							class: "rounded border-slate-300 text-indigo-600"
						}, null, 8, ["onUpdate:modelValue"]), [[vModelCheckbox, unref(postForm).is_pinned]]), createVNode("span", null, "Sematkan di Atas (Pinned)")])]),
						createVNode("div", { class: "flex justify-end gap-2 pt-3 border-t border-slate-100" }, [createVNode("button", {
							type: "button",
							onClick: ($event) => showPostModal.value = false,
							class: "px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold"
						}, "Batal", 8, ["onClick"]), createVNode("button", {
							type: "submit",
							disabled: unref(postForm).processing,
							class: "px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold"
						}, toDisplayString(unref(postForm).processing ? "Menyimpan..." : "Publikasikan"), 9, ["disabled"])])
					], 32)])])) : createCommentVNode("", true)];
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
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Academic/Website/Index.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
