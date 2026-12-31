import { computed, createBlock, createTextVNode, createVNode, openBlock, ref, toDisplayString, unref, useSSRContext, withCtx } from "vue";
import { ssrInterpolate, ssrRenderAttr, ssrRenderClass, ssrRenderComponent, ssrRenderList, ssrRenderStyle } from "vue/server-renderer";
import { Link, usePage } from "@inertiajs/vue3";
// resources/js/config/menus.js
var teacherMenus = [
	{
		label: "Dashboard Guru",
		route: "dashboard",
		icon: "home",
		mobileLabel: "Beranda"
	},
	{
		label: "Jadwal Mengajar",
		route: "academic.schedules",
		icon: "calendar",
		mobileLabel: "Jadwal"
	},
	{
		label: "Presensi Kelas",
		route: "attendance.classroom.index",
		icon: "clipboard",
		mobileLabel: "Presensi"
	},
	{
		label: "Rekap & Cetak Absen",
		route: "attendance.recap.index",
		icon: "clipboard-check"
	},
	{
		label: "Jurnal Mengajar",
		route: "academic.journals.index",
		icon: "document",
		mobileLabel: "Jurnal"
	},
	{
		label: "Materi & LMS",
		route: "academic.learning.index",
		icon: "book-open"
	},
	{
		label: "Penilaian Siswa",
		route: "academic.grades.index",
		icon: "chart"
	},
	{
		label: "Ekstrakurikuler",
		route: "academic.extracurriculars.index",
		icon: "users"
	},
	{
		label: "CBT Ujian Online",
		route: "academic.cbt.index",
		icon: "desktop"
	},
	{
		label: "Tata Tertib Siswa",
		route: "counseling.violations.index",
		icon: "clipboard-check"
	},
	{
		label: "Buku Penghubung",
		route: "parent-book.index",
		icon: "document"
	}
];
var adminMenus = [
	{
		isHeader: true,
		label: "Operasional Sekolah"
	},
	{
		label: "Command Center",
		route: "dashboard",
		icon: "home"
	},
	{
		label: "Jurnal Mengajar",
		route: "academic.journals.index",
		icon: "document"
	},
	{
		label: "Materi & Tugas (LMS)",
		route: "academic.learning.index",
		icon: "book-open"
	},
	{
		label: "CBT Ujian Online",
		route: "academic.cbt.index",
		icon: "desktop"
	},
	{
		label: "Jadwal Pengawas Ujian",
		route: "academic.cbt.proctors.index",
		icon: "clipboard-check"
	},
	{
		label: "Diagnostik & Node CBT",
		route: "academic.cbt.diagnostics.index",
		icon: "cog"
	},
	{
		label: "Buku Nilai Siswa",
		route: "academic.grades.index",
		icon: "chart"
	},
	{
		label: "Buku Rapor & Leger",
		route: "academic.reports.index",
		icon: "document"
	},
	{
		label: "Ekstrakurikuler",
		route: "academic.extracurriculars.index",
		icon: "users"
	},
	{
		label: "Tagihan & SPP Massal",
		route: "finance.bills.index",
		icon: "credit-card"
	},
	{
		label: "POS Kasir SPP",
		route: "finance.pos",
		icon: "credit-card"
	},
	{
		label: "Honor Guru",
		route: "finance.teaching-payroll.index",
		icon: "wallet"
	},
	{
		label: "Buku Kas & Neraca",
		route: "finance.cashbook.index",
		icon: "chart"
	},
	{
		label: "Jadwal Pelajaran",
		route: "academic.schedules",
		icon: "calendar"
	},
	{
		label: "Jadwal Piket & Pengganti",
		route: "academic.duty.index",
		icon: "clipboard"
	},
	{
		label: "Presensi Kelas",
		route: "attendance.classroom.index",
		icon: "clipboard"
	},
	{
		label: "Rekap & Cetak Absen",
		route: "attendance.recap.index",
		icon: "clipboard-check"
	},
	{
		label: "Tata Tertib & BK",
		route: "counseling.violations.index",
		icon: "clipboard-check"
	},
	{
		label: "Sesi Konseling & Bakat",
		route: "counseling.sessions.index",
		icon: "users"
	},
	{
		label: "Buku Penghubung",
		route: "parent-book.index",
		icon: "document"
	},
	{
		label: "Cetak Massal KTS",
		route: "kts.batch",
		icon: "id-card"
	},
	{
		label: "Radius GPS & Shift",
		route: "attendance.settings.index",
		icon: "location"
	},
	{
		label: "Presensi GPS & AI",
		route: "attendance.gps.index",
		icon: "location"
	},
	{
		label: "Verifikasi E-Leave",
		route: "attendance.leave.index",
		icon: "clipboard-check"
	},
	{
		label: "Dompet Digital Siswa",
		route: "wallet.index",
		icon: "wallet"
	},
	{
		label: "E-Kantin & Stand",
		route: "canteen.index",
		icon: "shopping-bag"
	},
	{
		label: "PPDB Murid Baru",
		route: "academic.ppdb.index",
		icon: "users"
	},
	{
		label: "Website & Berita Sekolah",
		route: "academic.website.index",
		icon: "globe"
	},
	{
		label: "Integrasi WA & Payment",
		route: "settings.integrations.index",
		icon: "cog"
	},
	{
		label: "Langganan & Kuota",
		route: "subscription.index",
		icon: "credit-card"
	},
	{
		label: "Rapat & BAP Digital",
		route: "academic.meetings.index",
		icon: "document"
	},
	{
		label: "Perpustakaan Digital",
		route: "library.index",
		icon: "book-open"
	},
	{
		label: "Buku Tamu Digital",
		route: "front-office.guestbook.index",
		icon: "id-card"
	},
	{
		label: "Persuratan Digital",
		route: "front-office.correspondence.index",
		icon: "document"
	},
	{
		label: "Sarpras & Inventaris",
		route: "front-office.facilities.index",
		icon: "rectangle-stack"
	},
	{
		isHeader: true,
		label: "Master Data Akademik"
	},
	{
		label: "Tahun Ajaran & Semester",
		route: "academic.academic-years.index",
		icon: "calendar"
	},
	{
		label: "Program Keahlian (Jurusan)",
		route: "academic.departments.index",
		icon: "academic-cap"
	},
	{
		label: "Data Siswa & Rombel",
		route: "academic.students.index",
		icon: "users"
	},
	{
		label: "Buku Induk Siswa",
		route: "academic.buku-induk.index",
		icon: "book-open"
	},
	{
		label: "Data Guru & PTK",
		route: "academic.teachers.index",
		icon: "academic-cap"
	},
	{
		label: "Rombel (Kelas)",
		route: "academic.classrooms.index",
		icon: "rectangle-stack"
	},
	{
		label: "Mata Pelajaran",
		route: "academic.subjects.index",
		icon: "book-open"
	}
];
// resources/js/Components/TeacherMobileBottomNav.vue
var _sfc_main$1 = {
	__name: "TeacherMobileBottomNav",
	__ssrInlineRender: true,
	setup(__props) {
		const showSheet = ref(false);
		const mobileMenus = teacherMenus.filter((menu) => menu.mobileLabel);
		const extraMenus = teacherMenus.filter((menu) => !menu.mobileLabel);
		const mobileIcons = {
			home: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6",
			calendar: "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z",
			clipboard: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4",
			document: "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z",
			menu: "M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"
		};
		const moduleEmoji = {
			"academic.learning.index": "📚",
			"academic.grades.index": "📊",
			"academic.reports.index": "📑",
			"academic.cbt.index": "🖥️",
			"attendance.leave.index": "📝",
			"counseling.violations.index": "⚖️",
			"academic.meetings.index": "📋"
		};
		const isActive = (menuRoute) => {
			if (!menuRoute || typeof route !== "function") return false;
			try {
				return Boolean(route().current(menuRoute) || route().current(`${menuRoute}.*`));
			} catch {
				return false;
			}
		};
		const isMenuHighlighted = computed(() => showSheet.value || extraMenus.some((menu) => isActive(menu.route)));
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			if (showSheet.value) _push(`<div class="print:hidden no-print fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-[2px] lg:hidden"></div>`);
			else _push(`<!---->`);
			if (showSheet.value) {
				_push(`<div class="print:hidden no-print fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-50 mx-auto max-w-md px-3 lg:hidden"><div class="rounded-3xl border border-slate-700/70 bg-slate-900 p-4 text-slate-100 shadow-2xl"><div class="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-700"></div><div class="mb-3 flex items-center justify-between px-1"><div><p class="text-xs font-bold uppercase tracking-wider text-indigo-400">Menu Portal Guru</p><p class="text-[11px] text-slate-400">Pilih modul akademik &amp; operasional</p></div><button type="button" class="rounded-xl bg-slate-800 px-2.5 py-1 text-xs font-semibold text-slate-300 hover:bg-slate-700"> Tutup </button></div><div class="grid grid-cols-2 gap-2"><!--[-->`);
				ssrRenderList(unref(extraMenus), (menu) => {
					_push(ssrRenderComponent(unref(Link), {
						key: menu.route,
						href: _ctx.route(menu.route),
						class: ["flex items-center gap-2.5 rounded-2xl border p-3 text-xs font-semibold transition", isActive(menu.route) ? "border-indigo-500/50 bg-indigo-600/20 text-indigo-300" : "border-slate-700/60 bg-slate-800/70 text-slate-200 hover:border-indigo-500/40 hover:bg-indigo-600/15"],
						onClick: ($event) => showSheet.value = false
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) _push(`<span class="text-base leading-none"${_scopeId}>${ssrInterpolate(moduleEmoji[menu.route] || "📌")}</span><span class="truncate"${_scopeId}>${ssrInterpolate(menu.label)}</span>`);
							else return [createVNode("span", { class: "text-base leading-none" }, toDisplayString(moduleEmoji[menu.route] || "📌"), 1), createVNode("span", { class: "truncate" }, toDisplayString(menu.label), 1)];
						}),
						_: 2
					}, _parent));
				});
				_push(`<!--]--></div><div class="mt-3 flex items-center gap-2 border-t border-slate-800 pt-3">`);
				_push(ssrRenderComponent(unref(Link), {
					href: _ctx.route("profile.edit"),
					class: "flex-1 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2.5 text-center text-xs font-semibold text-slate-200 hover:bg-slate-700",
					onClick: ($event) => showSheet.value = false
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(` Pengaturan Profil `);
						else return [createTextVNode(" Pengaturan Profil ")];
					}),
					_: 1
				}, _parent));
				_push(ssrRenderComponent(unref(Link), {
					href: _ctx.route("logout"),
					method: "post",
					as: "button",
					class: "rounded-xl border border-rose-500/30 bg-rose-500/15 px-4 py-2.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/25",
					onClick: ($event) => showSheet.value = false
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(` Keluar `);
						else return [createTextVNode(" Keluar ")];
					}),
					_: 1
				}, _parent));
				_push(`</div></div></div>`);
			} else _push(`<!---->`);
			_push(`<nav aria-label="Navigasi cepat guru" class="print:hidden no-print fixed bottom-0 left-0 right-0 z-40 border-t border-slate-800 bg-slate-900/95 px-2 py-1.5 pb-[calc(0.375rem+env(safe-area-inset-bottom))] backdrop-blur-lg lg:hidden"><div class="mx-auto grid max-w-md grid-cols-5 items-center"><!--[-->`);
			ssrRenderList(unref(mobileMenus), (menu) => {
				_push(ssrRenderComponent(unref(Link), {
					key: menu.route,
					href: _ctx.route(menu.route),
					"aria-current": isActive(menu.route) ? "page" : void 0,
					class: ["flex flex-col items-center justify-center rounded-xl py-1 transition", isActive(menu.route) ? "text-indigo-400" : "text-slate-400 hover:text-slate-200"]
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(`<svg aria-hidden="true" class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"${_scopeId}><path${ssrRenderAttr("d", mobileIcons[menu.icon] || mobileIcons.home)}${_scopeId}></path></svg><span class="mt-1 text-[10px] font-medium"${_scopeId}>${ssrInterpolate(menu.mobileLabel)}</span>`);
						else return [(openBlock(), createBlock("svg", {
							"aria-hidden": "true",
							class: "h-5 w-5",
							viewBox: "0 0 24 24",
							fill: "none",
							stroke: "currentColor",
							"stroke-width": "2",
							"stroke-linecap": "round",
							"stroke-linejoin": "round"
						}, [createVNode("path", { d: mobileIcons[menu.icon] || mobileIcons.home }, null, 8, ["d"])])), createVNode("span", { class: "mt-1 text-[10px] font-medium" }, toDisplayString(menu.mobileLabel), 1)];
					}),
					_: 2
				}, _parent));
			});
			_push(`<!--]--><button type="button"${ssrRenderAttr("aria-expanded", showSheet.value)} class="${ssrRenderClass([isMenuHighlighted.value ? "text-indigo-400" : "text-slate-400 hover:text-slate-200", "flex flex-col items-center justify-center rounded-xl py-1 transition"])}"><svg aria-hidden="true" class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path${ssrRenderAttr("d", mobileIcons.menu)}></path></svg><span class="mt-1 text-[10px] font-medium">Menu</span></button></div></nav><!--]-->`);
		};
	}
};
var _sfc_setup$1 = _sfc_main$1.setup;
_sfc_main$1.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Components/TeacherMobileBottomNav.vue");
	return _sfc_setup$1 ? _sfc_setup$1(props, ctx) : void 0;
};
// resources/js/Components/Sidebar.vue
var _sfc_main = {
	__name: "Sidebar",
	__ssrInlineRender: true,
	props: {
		menus: {
			type: Array,
			default: null
		},
		sectionTitle: {
			type: String,
			default: ""
		}
	},
	setup(__props) {
		const props = __props;
		const mobileOpen = ref(false);
		const closeMobile = () => {
			mobileOpen.value = false;
		};
		const page = usePage();
		const isTeacher = computed(() => {
			const user = page.props.auth?.user;
			if (!user) return false;
			const roles = user.roles || [];
			if (roles.some((r) => [
				"admin",
				"super_admin",
				"operator",
				"kepala_sekolah",
				"bendahara",
				"staff"
			].includes(r))) return false;
			return !!(user.isTeacher || roles.includes("guru") || page.props.isTeacher);
		});
		const effectiveMenus = computed(() => {
			if (isTeacher.value) return teacherMenus;
			if (props.menus && props.menus.length > 0) return props.menus;
			return adminMenus;
		});
		const effectiveSectionTitle = computed(() => {
			if (isTeacher.value) return "Navigasi Guru";
			return props.sectionTitle || "Operasional Sekolah";
		});
		const hasEmbeddedHeaders = computed(() => Boolean(effectiveMenus.value[0]?.isHeader));
		const visibleMenus = computed(() => effectiveMenus.value);
		const isActive = (menu) => {
			if (menu.route && typeof route === "function") try {
				if (route().current(menu.route)) return true;
				if (route().current(`${menu.route}.*`)) return true;
			} catch (e) {}
			if (menu.url && page.url && page.url.startsWith(menu.url)) return true;
			return false;
		};
		const activeMenuLabel = computed(() => {
			return visibleMenus.value.find((menu) => !menu.isHeader && isActive(menu))?.label || "Portal Guru";
		});
		const iconPaths = {
			home: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6",
			calendar: "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z",
			clipboard: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4",
			book: "M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253",
			chart: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z",
			desktop: "M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z",
			document: "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z",
			user: "M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z",
			cog: "M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z",
			logout: "M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1",
			"credit-card": "M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z",
			"id-card": "M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2",
			location: "M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z M15 11a3 3 0 11-6 0 3 3 0 016 0z",
			"clipboard-check": "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4",
			wallet: "M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z",
			"shopping-bag": "M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z",
			database: "M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4",
			users: "M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z",
			"academic-cap": "M12 14l9-5-9-5-9 5 9 5z M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z",
			"rectangle-stack": "M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10",
			"book-open": "M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253",
			globe: "M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"
		};
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[--><div class="fixed inset-0 z-40 bg-gray-900/50 transition-opacity lg:hidden" style="${ssrRenderStyle(mobileOpen.value && !isTeacher.value ? null : { display: "none" })}"></div><aside class="${ssrRenderClass([
				"fixed inset-y-0 left-0 z-50 w-64 flex-col",
				"bg-[#0d1f3c] text-[#dbe6f6]",
				"border-r border-[#162c52]",
				"transform transition-transform duration-300 ease-in-out",
				isTeacher.value ? "hidden lg:flex" : "flex",
				!isTeacher.value && (mobileOpen.value ? "translate-x-0" : "-translate-x-full"),
				"lg:translate-x-0"
			])}"><div class="flex h-16 shrink-0 items-center gap-3 border-b border-[#162c52] px-5 bg-[#0a1933]">`);
			_push(ssrRenderComponent(unref(Link), {
				href: _ctx.route("dashboard"),
				class: "flex items-center gap-3",
				onClick: closeMobile
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`<div class="w-9 h-9 rounded-xl bg-[#0066ff] flex items-center justify-center font-black text-white shadow-sm"${_scopeId}> S </div><div${_scopeId}><span class="text-sm font-bold text-white tracking-wide block leading-tight"${_scopeId}>SIAKAD &amp; LMS</span><span class="text-[10px] text-[#8ba3c7] font-semibold tracking-wider uppercase block"${_scopeId}>SMK INFORMATIKA</span></div>`);
					else return [createVNode("div", { class: "w-9 h-9 rounded-xl bg-[#0066ff] flex items-center justify-center font-black text-white shadow-sm" }, " S "), createVNode("div", null, [createVNode("span", { class: "text-sm font-bold text-white tracking-wide block leading-tight" }, "SIAKAD & LMS"), createVNode("span", { class: "text-[10px] text-[#8ba3c7] font-semibold tracking-wider uppercase block" }, "SMK INFORMATIKA")])];
				}),
				_: 1
			}, _parent));
			_push(`</div><nav class="flex flex-1 flex-col overflow-y-auto px-3 py-4 space-y-1">`);
			if (!hasEmbeddedHeaders.value) _push(`<div class="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-[#7d93b5]">${ssrInterpolate(effectiveSectionTitle.value)}</div>`);
			else _push(`<!---->`);
			_push(`<ul class="space-y-1"><!--[-->`);
			ssrRenderList(visibleMenus.value, (menu, idx) => {
				_push(`<li>`);
				if (menu.isHeader) _push(`<div class="pt-3 pb-1 px-3 text-[10px] font-bold uppercase tracking-wider text-[#7d93b5] border-t border-[#162c52] mt-2 first:mt-0 first:border-0 first:pt-0">${ssrInterpolate(menu.label)}</div>`);
				else if (menu.url) {
					_push(`<a${ssrRenderAttr("href", menu.url)}${ssrRenderAttr("target", menu.external ? "_blank" : void 0)} class="${ssrRenderClass(["group flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-medium transition-colors duration-150", isActive(menu) ? "bg-[#0066ff] text-white font-semibold" : "text-[#dbe6f6] hover:bg-[#13294d] hover:text-white"])}"><svg class="${ssrRenderClass([isActive(menu) ? "text-white" : "text-[#c8d7ec] group-hover:text-white", "h-4 w-4 shrink-0 transition-colors"])}" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"${ssrRenderAttr("d", iconPaths[menu.icon] || iconPaths.home)}></path></svg><span class="flex-1 truncate">${ssrInterpolate(menu.label)}</span>`);
					if (menu.badge) _push(`<span class="px-1.5 py-0.5 text-[9px] rounded-md bg-amber-400/20 text-amber-300 border border-amber-400/30 font-bold">${ssrInterpolate(menu.badge)}</span>`);
					else _push(`<!---->`);
					_push(`</a>`);
				} else _push(ssrRenderComponent(unref(Link), {
					href: _ctx.route(menu.route),
					onClick: closeMobile,
					class: ["group flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-medium transition-colors duration-150", isActive(menu) ? "bg-[#0066ff] text-white font-semibold" : "text-[#dbe6f6] hover:bg-[#13294d] hover:text-white"]
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(`<svg class="${ssrRenderClass([isActive(menu) ? "text-white" : "text-[#c8d7ec] group-hover:text-white", "h-4 w-4 shrink-0 transition-colors"])}" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"${ssrRenderAttr("d", iconPaths[menu.icon] || iconPaths.home)}${_scopeId}></path></svg><span class="flex-1 truncate"${_scopeId}>${ssrInterpolate(menu.label)}</span>`);
						else return [(openBlock(), createBlock("svg", {
							class: ["h-4 w-4 shrink-0 transition-colors", isActive(menu) ? "text-white" : "text-[#c8d7ec] group-hover:text-white"],
							xmlns: "http://www.w3.org/2000/svg",
							fill: "none",
							viewBox: "0 0 24 24",
							stroke: "currentColor"
						}, [createVNode("path", {
							"stroke-linecap": "round",
							"stroke-linejoin": "round",
							"stroke-width": "2",
							d: iconPaths[menu.icon] || iconPaths.home
						}, null, 8, ["d"])], 2)), createVNode("span", { class: "flex-1 truncate" }, toDisplayString(menu.label), 1)];
					}),
					_: 2
				}, _parent));
				_push(`</li>`);
			});
			_push(`<!--]--></ul><div class="mt-auto pt-4 border-t border-[#162c52]"><div class="mb-3 rounded-xl bg-[#122647] p-3 border border-[#1c355e]"><div class="flex items-center gap-2.5"><div class="w-8 h-8 rounded-full bg-[#0066ff] flex items-center justify-center text-xs font-bold text-white shrink-0">${ssrInterpolate(_ctx.$page.props.auth.user.name.charAt(0))}</div><div class="overflow-hidden flex-1"><p class="truncate text-xs font-bold text-white">${ssrInterpolate(_ctx.$page.props.auth.user.name)}</p><p class="truncate text-[10px] text-[#8ba3c7]">${ssrInterpolate(_ctx.$page.props.auth.user.email)}</p></div></div></div><ul class="space-y-1"><li>`);
			_push(ssrRenderComponent(unref(Link), {
				href: _ctx.route("profile.edit"),
				onClick: closeMobile,
				class: "group flex items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium text-[#dbe6f6] transition hover:bg-[#13294d] hover:text-white"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`<svg class="h-4 w-4 shrink-0 text-[#c8d7ec] group-hover:text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"${ssrRenderAttr("d", iconPaths.cog)}${_scopeId}></path></svg> Pengaturan Profil `);
					else return [(openBlock(), createBlock("svg", {
						class: "h-4 w-4 shrink-0 text-[#c8d7ec] group-hover:text-white",
						fill: "none",
						viewBox: "0 0 24 24",
						stroke: "currentColor"
					}, [createVNode("path", {
						"stroke-linecap": "round",
						"stroke-linejoin": "round",
						"stroke-width": "2",
						d: iconPaths.cog
					}, null, 8, ["d"])])), createTextVNode(" Pengaturan Profil ")];
				}),
				_: 1
			}, _parent));
			_push(`</li><li>`);
			_push(ssrRenderComponent(unref(Link), {
				href: _ctx.route("logout"),
				method: "post",
				as: "button",
				onClick: closeMobile,
				class: "group flex w-full items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium text-rose-400 transition hover:bg-rose-500/10 hover:text-rose-300"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`<svg class="h-4 w-4 shrink-0 text-rose-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"${ssrRenderAttr("d", iconPaths.logout)}${_scopeId}></path></svg> Keluar dari Akun `);
					else return [(openBlock(), createBlock("svg", {
						class: "h-4 w-4 shrink-0 text-rose-400",
						fill: "none",
						viewBox: "0 0 24 24",
						stroke: "currentColor"
					}, [createVNode("path", {
						"stroke-linecap": "round",
						"stroke-linejoin": "round",
						"stroke-width": "2",
						d: iconPaths.logout
					}, null, 8, ["d"])])), createTextVNode(" Keluar dari Akun ")];
				}),
				_: 1
			}, _parent));
			_push(`</li></ul></div></nav></aside><header class="${ssrRenderClass(["print:hidden no-print fixed top-0 left-0 right-0 z-30 flex h-14 items-center justify-between border-b px-4 lg:hidden shadow-sm", isTeacher.value ? "border-slate-800/80 bg-slate-900/95 text-white backdrop-blur-md" : "border-[#162c52] bg-[#0d1f3c] text-white"])}">`);
			if (isTeacher.value) _push(ssrRenderComponent(unref(Link), {
				href: _ctx.route("dashboard"),
				"aria-label": "Kembali ke Beranda Guru",
				class: "inline-flex items-center justify-center rounded-xl bg-slate-800/80 p-2 text-slate-200 transition hover:bg-slate-700 hover:text-white"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`<svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"${_scopeId}></path></svg>`);
					else return [(openBlock(), createBlock("svg", {
						class: "h-5 w-5",
						fill: "none",
						viewBox: "0 0 24 24",
						stroke: "currentColor"
					}, [createVNode("path", {
						"stroke-linecap": "round",
						"stroke-linejoin": "round",
						"stroke-width": "2",
						d: "M15 19l-7-7 7-7"
					})]))];
				}),
				_: 1
			}, _parent));
			else {
				_push(`<button type="button" aria-label="Buka menu navigasi" class="inline-flex items-center justify-center rounded-lg p-2 text-[#c8d7ec] transition hover:bg-[#13294d] hover:text-white">`);
				if (!mobileOpen.value) _push(`<svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path></svg>`);
				else _push(`<svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>`);
				_push(`</button>`);
			}
			if (isTeacher.value) _push(`<div class="min-w-0 flex-1 px-3"><p class="truncate text-sm font-bold leading-tight text-white">${ssrInterpolate(activeMenuLabel.value)}</p><p class="truncate text-[10px] text-slate-400">Portal Guru • SIAKAD</p></div>`);
			else _push(`<span class="truncate px-2 text-sm font-bold text-white"> SIAKAD &amp; LMS Terpadu </span>`);
			if (isTeacher.value && _ctx.$page.props.auth?.user) _push(ssrRenderComponent(unref(Link), {
				href: _ctx.route("profile.edit"),
				"aria-label": "Pengaturan profil",
				class: "flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr from-amber-500 to-indigo-600 text-xs font-bold text-white shadow"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`${ssrInterpolate(_ctx.$page.props.auth.user.name.slice(0, 1).toUpperCase())}`);
					else return [createTextVNode(toDisplayString(_ctx.$page.props.auth.user.name.slice(0, 1).toUpperCase()), 1)];
				}),
				_: 1
			}, _parent));
			else _push(`<div class="w-8"></div>`);
			_push(`</header>`);
			if (isTeacher.value) _push(ssrRenderComponent(_sfc_main$1, null, null, _parent));
			else _push(`<!---->`);
			_push(`<!--]-->`);
		};
	}
};
var _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Components/Sidebar.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { teacherMenus as i, _sfc_main$1 as n, adminMenus as r, _sfc_main as t };
