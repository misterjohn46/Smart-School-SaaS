import { computed, mergeProps, useSSRContext } from "vue";
import { ssrRenderAttrs, ssrRenderClass, ssrRenderComponent, ssrRenderSlot } from "vue/server-renderer";
import { i as teacherMenus, r as adminMenus, t as _sfc_main$1 } from "./Sidebar-sUaArL0x.js";
import { usePage } from "@inertiajs/vue3";
// resources/js/Layouts/AuthenticatedLayout.vue
var _sfc_main = {
	__name: "AuthenticatedLayout",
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
		const resolvedMenus = computed(() => {
			if (isTeacher.value) return teacherMenus;
			if (props.menus && props.menus.length > 0) return props.menus;
			return adminMenus;
		});
		const resolvedSectionTitle = computed(() => {
			if (props.sectionTitle) return props.sectionTitle;
			return isTeacher.value ? "Navigasi Guru" : "Operasional Sekolah";
		});
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${ssrRenderAttrs(mergeProps({ class: "flex min-h-screen bg-slate-50 text-slate-800" }, _attrs))}>`);
			_push(ssrRenderComponent(_sfc_main$1, {
				menus: resolvedMenus.value,
				"section-title": resolvedSectionTitle.value
			}, null, _parent));
			_push(`<div class="flex min-w-0 flex-1 flex-col lg:pl-64">`);
			if (_ctx.$slots.header) {
				_push(`<header class="border-b border-slate-200 bg-white shadow-sm print:hidden"><div class="px-4 py-4 sm:px-6 lg:px-8 lg:py-6">`);
				ssrRenderSlot(_ctx.$slots, "header", {}, null, _push, _parent);
				_push(`</div></header>`);
			} else _push(`<!---->`);
			_push(`<main class="${ssrRenderClass(["min-w-0 flex-1 pt-14 lg:pt-0 print:pt-0 print:pb-0", isTeacher.value ? "pb-24 lg:pb-0" : ""])}">`);
			ssrRenderSlot(_ctx.$slots, "default", {}, null, _push, _parent);
			_push(`</main></div></div>`);
		};
	}
};
var _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Layouts/AuthenticatedLayout.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as t };
