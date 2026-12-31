import { Fragment, computed, createBlock, createCommentVNode, createTextVNode, createVNode, mergeProps, openBlock, ref, toDisplayString, unref, useSSRContext, withCtx, withModifiers } from "vue";
import { ssrGetDynamicModelProps, ssrInterpolate, ssrLooseContain, ssrRenderAttrs, ssrRenderClass, ssrRenderComponent } from "vue/server-renderer";
import { t as _sfc_main$2 } from "./GuestLayout-4A59ZYlL.js";
import { n as _sfc_main$3, r as _sfc_main$5, t as _sfc_main$4 } from "./TextInput--tJi-jCC.js";
import { t as PrimaryButton_default } from "./PrimaryButton-BXNIbr-Y.js";
import { Head, Link, useForm } from "@inertiajs/vue3";
// resources/js/Components/Checkbox.vue
var _sfc_main$1 = {
	__name: "Checkbox",
	__ssrInlineRender: true,
	props: {
		checked: {
			type: [Array, Boolean],
			required: true
		},
		value: { default: null }
	},
	emits: ["update:checked"],
	setup(__props, { emit: __emit }) {
		const emit = __emit;
		const props = __props;
		const proxyChecked = computed({
			get() {
				return props.checked;
			},
			set(val) {
				emit("update:checked", val);
			}
		});
		return (_ctx, _push, _parent, _attrs) => {
			let _temp0;
			_push(`<input${ssrRenderAttrs((_temp0 = mergeProps({
				type: "checkbox",
				value: __props.value,
				checked: Array.isArray(proxyChecked.value) ? ssrLooseContain(proxyChecked.value, __props.value) : proxyChecked.value,
				class: "rounded border-gray-300 text-indigo-600 shadow-sm focus:ring-indigo-500 dark:border-gray-700 dark:bg-gray-900 dark:focus:ring-indigo-600 dark:focus:ring-offset-gray-800"
			}, _attrs), mergeProps(_temp0, ssrGetDynamicModelProps(_temp0, proxyChecked.value))))}>`);
		};
	}
};
var _sfc_setup$1 = _sfc_main$1.setup;
_sfc_main$1.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Components/Checkbox.vue");
	return _sfc_setup$1 ? _sfc_setup$1(props, ctx) : void 0;
};
// resources/js/Pages/Auth/Login.vue
var _sfc_main = {
	__name: "Login",
	__ssrInlineRender: true,
	props: {
		canResetPassword: { type: Boolean },
		status: { type: String }
	},
	setup(__props) {
		const activeTab = ref("staff");
		const form = useForm({
			login_type: "staff",
			identifier: "",
			email: "",
			password: "",
			birth_date: "",
			remember: false
		});
		const switchTab = (tab) => {
			activeTab.value = tab;
			form.login_type = tab;
			form.clearErrors();
		};
		const fillDemo = (type) => {
			form.clearErrors();
			if (type === "superadmin") {
				switchTab("staff");
				form.identifier = "superadmin@platform.id";
				form.password = "password";
			} else if (type === "admin") {
				switchTab("staff");
				form.identifier = "admin@sekolah.id";
				form.password = "password";
			} else if (type === "guru") {
				switchTab("staff");
				form.identifier = "guru@sekolah.id";
				form.password = "password";
			} else if (type === "siswa") {
				switchTab("student");
				form.identifier = "0051234567";
				form.password = "password";
			} else if (type === "ortu") {
				switchTab("parent");
				form.identifier = "0051234567";
				form.birth_date = "2008-05-15";
			}
		};
		const submit = () => {
			form.post(route("login"), { onFinish: () => {
				if (activeTab.value !== "parent") form.reset("password");
			} });
		};
		return (_ctx, _push, _parent, _attrs) => {
			_push(ssrRenderComponent(_sfc_main$2, _attrs, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(ssrRenderComponent(unref(Head), { title: "Masuk Sistem Informasi Sekolah" }, null, _parent, _scopeId));
						_push(`<div class="mb-6 text-center"${_scopeId}><h2 class="text-2xl font-bold tracking-tight text-gray-900 dark:text-white"${_scopeId}> SIAKAD &amp; LMS Terpadu </h2><p class="mt-1 text-sm text-gray-500 dark:text-gray-400"${_scopeId}> Pilih peran Anda untuk masuk ke sistem sekolah </p></div><div class="mb-6 flex rounded-xl bg-gray-100 p-1 dark:bg-gray-800"${_scopeId}><button type="button" class="${ssrRenderClass(["flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-lg transition-all", activeTab.value === "staff" ? "bg-white text-indigo-600 shadow-sm dark:bg-gray-700 dark:text-indigo-400" : "text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"])}"${_scopeId}><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"${_scopeId}></path></svg> Guru &amp; Staf </button><button type="button" class="${ssrRenderClass(["flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-lg transition-all", activeTab.value === "student" ? "bg-white text-indigo-600 shadow-sm dark:bg-gray-700 dark:text-indigo-400" : "text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"])}"${_scopeId}><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 14l9-5-9-5-9 5 9 5z"${_scopeId}></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z"${_scopeId}></path></svg> Siswa (NISN) </button><button type="button" class="${ssrRenderClass(["flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-lg transition-all", activeTab.value === "parent" ? "bg-white text-indigo-600 shadow-sm dark:bg-gray-700 dark:text-indigo-400" : "text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"])}"${_scopeId}><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"${_scopeId}></path></svg> Orang Tua </button></div>`);
						if (__props.status) _push(`<div class="mb-4 rounded-lg bg-green-50 p-3 text-sm font-medium text-green-700 border border-green-200 dark:bg-green-950 dark:border-green-800 dark:text-green-300"${_scopeId}>${ssrInterpolate(__props.status)}</div>`);
						else _push(`<!---->`);
						_push(`<form class="space-y-4"${_scopeId}>`);
						if (activeTab.value === "staff") {
							_push(`<!--[--><div${_scopeId}>`);
							_push(ssrRenderComponent(_sfc_main$3, {
								for: "staff_identifier",
								value: "Email atau Username"
							}, null, _parent, _scopeId));
							_push(ssrRenderComponent(_sfc_main$4, {
								id: "staff_identifier",
								type: "text",
								class: "mt-1 block w-full",
								modelValue: unref(form).identifier,
								"onUpdate:modelValue": ($event) => unref(form).identifier = $event,
								placeholder: "admin@sekolah.id atau guru@sekolah.id",
								required: "",
								autofocus: ""
							}, null, _parent, _scopeId));
							_push(ssrRenderComponent(_sfc_main$5, {
								class: "mt-2",
								message: unref(form).errors.identifier
							}, null, _parent, _scopeId));
							_push(`</div><div${_scopeId}>`);
							_push(ssrRenderComponent(_sfc_main$3, {
								for: "staff_password",
								value: "Kata Sandi (Password)"
							}, null, _parent, _scopeId));
							_push(ssrRenderComponent(_sfc_main$4, {
								id: "staff_password",
								type: "password",
								class: "mt-1 block w-full",
								modelValue: unref(form).password,
								"onUpdate:modelValue": ($event) => unref(form).password = $event,
								placeholder: "••••••••",
								required: "",
								autocomplete: "current-password"
							}, null, _parent, _scopeId));
							_push(ssrRenderComponent(_sfc_main$5, {
								class: "mt-2",
								message: unref(form).errors.password
							}, null, _parent, _scopeId));
							_push(`</div><!--]-->`);
						} else if (activeTab.value === "student") {
							_push(`<!--[--><div${_scopeId}>`);
							_push(ssrRenderComponent(_sfc_main$3, {
								for: "student_nisn",
								value: "NISN atau Username Siswa"
							}, null, _parent, _scopeId));
							_push(ssrRenderComponent(_sfc_main$4, {
								id: "student_nisn",
								type: "text",
								class: "mt-1 block w-full",
								modelValue: unref(form).identifier,
								"onUpdate:modelValue": ($event) => unref(form).identifier = $event,
								placeholder: "Contoh: 0051234567",
								required: "",
								autofocus: ""
							}, null, _parent, _scopeId));
							_push(`<p class="mt-1 text-xs text-gray-500 dark:text-gray-400"${_scopeId}> Masukkan 10 digit NISN yang tertera di Kartu Pelajar </p>`);
							_push(ssrRenderComponent(_sfc_main$5, {
								class: "mt-2",
								message: unref(form).errors.identifier
							}, null, _parent, _scopeId));
							_push(`</div><div${_scopeId}>`);
							_push(ssrRenderComponent(_sfc_main$3, {
								for: "student_password",
								value: "Kata Sandi Akun Siswa"
							}, null, _parent, _scopeId));
							_push(ssrRenderComponent(_sfc_main$4, {
								id: "student_password",
								type: "password",
								class: "mt-1 block w-full",
								modelValue: unref(form).password,
								"onUpdate:modelValue": ($event) => unref(form).password = $event,
								placeholder: "••••••••",
								required: ""
							}, null, _parent, _scopeId));
							_push(ssrRenderComponent(_sfc_main$5, {
								class: "mt-2",
								message: unref(form).errors.password
							}, null, _parent, _scopeId));
							_push(`</div><!--]-->`);
						} else if (activeTab.value === "parent") {
							_push(`<!--[--><div${_scopeId}>`);
							_push(ssrRenderComponent(_sfc_main$3, {
								for: "parent_student_nisn",
								value: "NISN Putra / Putri Anda"
							}, null, _parent, _scopeId));
							_push(ssrRenderComponent(_sfc_main$4, {
								id: "parent_student_nisn",
								type: "text",
								class: "mt-1 block w-full",
								modelValue: unref(form).identifier,
								"onUpdate:modelValue": ($event) => unref(form).identifier = $event,
								placeholder: "Contoh: 0051234567",
								required: "",
								autofocus: ""
							}, null, _parent, _scopeId));
							_push(`<p class="mt-1 text-xs text-gray-500 dark:text-gray-400"${_scopeId}> Gunakan NISN siswa untuk memverifikasi akun wali murid </p>`);
							_push(ssrRenderComponent(_sfc_main$5, {
								class: "mt-2",
								message: unref(form).errors.identifier
							}, null, _parent, _scopeId));
							_push(`</div><div${_scopeId}>`);
							_push(ssrRenderComponent(_sfc_main$3, {
								for: "parent_birth_date",
								value: "Tanggal Lahir Siswa"
							}, null, _parent, _scopeId));
							_push(ssrRenderComponent(_sfc_main$4, {
								id: "parent_birth_date",
								type: "date",
								class: "mt-1 block w-full",
								modelValue: unref(form).birth_date,
								"onUpdate:modelValue": ($event) => unref(form).birth_date = $event,
								required: ""
							}, null, _parent, _scopeId));
							_push(`<p class="mt-1 text-xs text-gray-500 dark:text-gray-400"${_scopeId}> Digunakan sebagai verifikasi identitas aman orang tua </p>`);
							_push(ssrRenderComponent(_sfc_main$5, {
								class: "mt-2",
								message: unref(form).errors.birth_date
							}, null, _parent, _scopeId));
							_push(`</div><!--]-->`);
						} else _push(`<!---->`);
						_push(`<div class="flex items-center justify-between pt-1"${_scopeId}><label class="flex items-center cursor-pointer"${_scopeId}>`);
						_push(ssrRenderComponent(_sfc_main$1, {
							name: "remember",
							checked: unref(form).remember,
							"onUpdate:checked": ($event) => unref(form).remember = $event
						}, null, _parent, _scopeId));
						_push(`<span class="ms-2 text-xs text-gray-600 dark:text-gray-400"${_scopeId}>Ingat Saya</span></label>`);
						if (__props.canResetPassword && activeTab.value === "staff") _push(ssrRenderComponent(unref(Link), {
							href: _ctx.route("password.request"),
							class: "text-xs text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
						}, {
							default: withCtx((_, _push, _parent, _scopeId) => {
								if (_push) _push(` Lupa password? `);
								else return [createTextVNode(" Lupa password? ")];
							}),
							_: 1
						}, _parent, _scopeId));
						else _push(`<!---->`);
						_push(`</div><div${_scopeId}>`);
						_push(ssrRenderComponent(PrimaryButton_default, {
							class: ["w-full justify-center py-2.5 text-sm font-semibold tracking-wide shadow-md", { "opacity-50 cursor-not-allowed": unref(form).processing }],
							disabled: unref(form).processing
						}, {
							default: withCtx((_, _push, _parent, _scopeId) => {
								if (_push) {
									if (unref(form).processing) _push(`<span${_scopeId}>Memverifikasi...</span>`);
									else _push(`<span${_scopeId}>Masuk ke Portal Sekolah</span>`);
								} else return [unref(form).processing ? (openBlock(), createBlock("span", { key: 0 }, "Memverifikasi...")) : (openBlock(), createBlock("span", { key: 1 }, "Masuk ke Portal Sekolah"))];
							}),
							_: 1
						}, _parent, _scopeId));
						_push(`</div></form><div class="mt-8 pt-6 border-t border-gray-200 dark:border-gray-800"${_scopeId}><p class="text-xs font-medium text-gray-500 uppercase tracking-wider text-center mb-3"${_scopeId}> Akun Demo Cepat (1-Klik Isi) </p><div class="flex flex-wrap gap-2 justify-center"${_scopeId}><button type="button" class="inline-flex items-center px-2.5 py-1 rounded text-xs font-medium bg-purple-100 text-purple-800 hover:bg-purple-200 dark:bg-purple-900/40 dark:text-purple-300 transition"${_scopeId}> 👑 Super Admin </button><button type="button" class="inline-flex items-center px-2.5 py-1 rounded text-xs font-medium bg-blue-100 text-blue-800 hover:bg-blue-200 dark:bg-blue-900/40 dark:text-blue-300 transition"${_scopeId}> 🏢 Admin TU </button><button type="button" class="inline-flex items-center px-2.5 py-1 rounded text-xs font-medium bg-emerald-100 text-emerald-800 hover:bg-emerald-200 dark:bg-emerald-900/40 dark:text-emerald-300 transition"${_scopeId}> 👨‍🏫 Guru </button><button type="button" class="inline-flex items-center px-2.5 py-1 rounded text-xs font-medium bg-amber-100 text-amber-800 hover:bg-amber-200 dark:bg-amber-900/40 dark:text-amber-300 transition"${_scopeId}> 🎒 Siswa </button><button type="button" class="inline-flex items-center px-2.5 py-1 rounded text-xs font-medium bg-rose-100 text-rose-800 hover:bg-rose-200 dark:bg-rose-900/40 dark:text-rose-300 transition"${_scopeId}> 👨‍👩‍👧 Orang Tua </button></div></div>`);
					} else return [
						createVNode(unref(Head), { title: "Masuk Sistem Informasi Sekolah" }),
						createVNode("div", { class: "mb-6 text-center" }, [createVNode("h2", { class: "text-2xl font-bold tracking-tight text-gray-900 dark:text-white" }, " SIAKAD & LMS Terpadu "), createVNode("p", { class: "mt-1 text-sm text-gray-500 dark:text-gray-400" }, " Pilih peran Anda untuk masuk ke sistem sekolah ")]),
						createVNode("div", { class: "mb-6 flex rounded-xl bg-gray-100 p-1 dark:bg-gray-800" }, [
							createVNode("button", {
								type: "button",
								onClick: ($event) => switchTab("staff"),
								class: ["flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-lg transition-all", activeTab.value === "staff" ? "bg-white text-indigo-600 shadow-sm dark:bg-gray-700 dark:text-indigo-400" : "text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"]
							}, [(openBlock(), createBlock("svg", {
								class: "w-4 h-4",
								fill: "none",
								stroke: "currentColor",
								viewBox: "0 0 24 24"
							}, [createVNode("path", {
								"stroke-linecap": "round",
								"stroke-linejoin": "round",
								"stroke-width": "2",
								d: "M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
							})])), createTextVNode(" Guru & Staf ")], 10, ["onClick"]),
							createVNode("button", {
								type: "button",
								onClick: ($event) => switchTab("student"),
								class: ["flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-lg transition-all", activeTab.value === "student" ? "bg-white text-indigo-600 shadow-sm dark:bg-gray-700 dark:text-indigo-400" : "text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"]
							}, [(openBlock(), createBlock("svg", {
								class: "w-4 h-4",
								fill: "none",
								stroke: "currentColor",
								viewBox: "0 0 24 24"
							}, [createVNode("path", {
								"stroke-linecap": "round",
								"stroke-linejoin": "round",
								"stroke-width": "2",
								d: "M12 14l9-5-9-5-9 5 9 5z"
							}), createVNode("path", {
								"stroke-linecap": "round",
								"stroke-linejoin": "round",
								"stroke-width": "2",
								d: "M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z"
							})])), createTextVNode(" Siswa (NISN) ")], 10, ["onClick"]),
							createVNode("button", {
								type: "button",
								onClick: ($event) => switchTab("parent"),
								class: ["flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-lg transition-all", activeTab.value === "parent" ? "bg-white text-indigo-600 shadow-sm dark:bg-gray-700 dark:text-indigo-400" : "text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"]
							}, [(openBlock(), createBlock("svg", {
								class: "w-4 h-4",
								fill: "none",
								stroke: "currentColor",
								viewBox: "0 0 24 24"
							}, [createVNode("path", {
								"stroke-linecap": "round",
								"stroke-linejoin": "round",
								"stroke-width": "2",
								d: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
							})])), createTextVNode(" Orang Tua ")], 10, ["onClick"])
						]),
						__props.status ? (openBlock(), createBlock("div", {
							key: 0,
							class: "mb-4 rounded-lg bg-green-50 p-3 text-sm font-medium text-green-700 border border-green-200 dark:bg-green-950 dark:border-green-800 dark:text-green-300"
						}, toDisplayString(__props.status), 1)) : createCommentVNode("", true),
						createVNode("form", {
							onSubmit: withModifiers(submit, ["prevent"]),
							class: "space-y-4"
						}, [
							activeTab.value === "staff" ? (openBlock(), createBlock(Fragment, { key: 0 }, [createVNode("div", null, [
								createVNode(_sfc_main$3, {
									for: "staff_identifier",
									value: "Email atau Username"
								}),
								createVNode(_sfc_main$4, {
									id: "staff_identifier",
									type: "text",
									class: "mt-1 block w-full",
									modelValue: unref(form).identifier,
									"onUpdate:modelValue": ($event) => unref(form).identifier = $event,
									placeholder: "admin@sekolah.id atau guru@sekolah.id",
									required: "",
									autofocus: ""
								}, null, 8, ["modelValue", "onUpdate:modelValue"]),
								createVNode(_sfc_main$5, {
									class: "mt-2",
									message: unref(form).errors.identifier
								}, null, 8, ["message"])
							]), createVNode("div", null, [
								createVNode(_sfc_main$3, {
									for: "staff_password",
									value: "Kata Sandi (Password)"
								}),
								createVNode(_sfc_main$4, {
									id: "staff_password",
									type: "password",
									class: "mt-1 block w-full",
									modelValue: unref(form).password,
									"onUpdate:modelValue": ($event) => unref(form).password = $event,
									placeholder: "••••••••",
									required: "",
									autocomplete: "current-password"
								}, null, 8, ["modelValue", "onUpdate:modelValue"]),
								createVNode(_sfc_main$5, {
									class: "mt-2",
									message: unref(form).errors.password
								}, null, 8, ["message"])
							])], 64)) : activeTab.value === "student" ? (openBlock(), createBlock(Fragment, { key: 1 }, [createVNode("div", null, [
								createVNode(_sfc_main$3, {
									for: "student_nisn",
									value: "NISN atau Username Siswa"
								}),
								createVNode(_sfc_main$4, {
									id: "student_nisn",
									type: "text",
									class: "mt-1 block w-full",
									modelValue: unref(form).identifier,
									"onUpdate:modelValue": ($event) => unref(form).identifier = $event,
									placeholder: "Contoh: 0051234567",
									required: "",
									autofocus: ""
								}, null, 8, ["modelValue", "onUpdate:modelValue"]),
								createVNode("p", { class: "mt-1 text-xs text-gray-500 dark:text-gray-400" }, " Masukkan 10 digit NISN yang tertera di Kartu Pelajar "),
								createVNode(_sfc_main$5, {
									class: "mt-2",
									message: unref(form).errors.identifier
								}, null, 8, ["message"])
							]), createVNode("div", null, [
								createVNode(_sfc_main$3, {
									for: "student_password",
									value: "Kata Sandi Akun Siswa"
								}),
								createVNode(_sfc_main$4, {
									id: "student_password",
									type: "password",
									class: "mt-1 block w-full",
									modelValue: unref(form).password,
									"onUpdate:modelValue": ($event) => unref(form).password = $event,
									placeholder: "••••••••",
									required: ""
								}, null, 8, ["modelValue", "onUpdate:modelValue"]),
								createVNode(_sfc_main$5, {
									class: "mt-2",
									message: unref(form).errors.password
								}, null, 8, ["message"])
							])], 64)) : activeTab.value === "parent" ? (openBlock(), createBlock(Fragment, { key: 2 }, [createVNode("div", null, [
								createVNode(_sfc_main$3, {
									for: "parent_student_nisn",
									value: "NISN Putra / Putri Anda"
								}),
								createVNode(_sfc_main$4, {
									id: "parent_student_nisn",
									type: "text",
									class: "mt-1 block w-full",
									modelValue: unref(form).identifier,
									"onUpdate:modelValue": ($event) => unref(form).identifier = $event,
									placeholder: "Contoh: 0051234567",
									required: "",
									autofocus: ""
								}, null, 8, ["modelValue", "onUpdate:modelValue"]),
								createVNode("p", { class: "mt-1 text-xs text-gray-500 dark:text-gray-400" }, " Gunakan NISN siswa untuk memverifikasi akun wali murid "),
								createVNode(_sfc_main$5, {
									class: "mt-2",
									message: unref(form).errors.identifier
								}, null, 8, ["message"])
							]), createVNode("div", null, [
								createVNode(_sfc_main$3, {
									for: "parent_birth_date",
									value: "Tanggal Lahir Siswa"
								}),
								createVNode(_sfc_main$4, {
									id: "parent_birth_date",
									type: "date",
									class: "mt-1 block w-full",
									modelValue: unref(form).birth_date,
									"onUpdate:modelValue": ($event) => unref(form).birth_date = $event,
									required: ""
								}, null, 8, ["modelValue", "onUpdate:modelValue"]),
								createVNode("p", { class: "mt-1 text-xs text-gray-500 dark:text-gray-400" }, " Digunakan sebagai verifikasi identitas aman orang tua "),
								createVNode(_sfc_main$5, {
									class: "mt-2",
									message: unref(form).errors.birth_date
								}, null, 8, ["message"])
							])], 64)) : createCommentVNode("", true),
							createVNode("div", { class: "flex items-center justify-between pt-1" }, [createVNode("label", { class: "flex items-center cursor-pointer" }, [createVNode(_sfc_main$1, {
								name: "remember",
								checked: unref(form).remember,
								"onUpdate:checked": ($event) => unref(form).remember = $event
							}, null, 8, ["checked", "onUpdate:checked"]), createVNode("span", { class: "ms-2 text-xs text-gray-600 dark:text-gray-400" }, "Ingat Saya")]), __props.canResetPassword && activeTab.value === "staff" ? (openBlock(), createBlock(unref(Link), {
								key: 0,
								href: _ctx.route("password.request"),
								class: "text-xs text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
							}, {
								default: withCtx(() => [createTextVNode(" Lupa password? ")]),
								_: 1
							}, 8, ["href"])) : createCommentVNode("", true)]),
							createVNode("div", null, [createVNode(PrimaryButton_default, {
								class: ["w-full justify-center py-2.5 text-sm font-semibold tracking-wide shadow-md", { "opacity-50 cursor-not-allowed": unref(form).processing }],
								disabled: unref(form).processing
							}, {
								default: withCtx(() => [unref(form).processing ? (openBlock(), createBlock("span", { key: 0 }, "Memverifikasi...")) : (openBlock(), createBlock("span", { key: 1 }, "Masuk ke Portal Sekolah"))]),
								_: 1
							}, 8, ["class", "disabled"])])
						], 32),
						createVNode("div", { class: "mt-8 pt-6 border-t border-gray-200 dark:border-gray-800" }, [createVNode("p", { class: "text-xs font-medium text-gray-500 uppercase tracking-wider text-center mb-3" }, " Akun Demo Cepat (1-Klik Isi) "), createVNode("div", { class: "flex flex-wrap gap-2 justify-center" }, [
							createVNode("button", {
								type: "button",
								onClick: ($event) => fillDemo("superadmin"),
								class: "inline-flex items-center px-2.5 py-1 rounded text-xs font-medium bg-purple-100 text-purple-800 hover:bg-purple-200 dark:bg-purple-900/40 dark:text-purple-300 transition"
							}, " 👑 Super Admin ", 8, ["onClick"]),
							createVNode("button", {
								type: "button",
								onClick: ($event) => fillDemo("admin"),
								class: "inline-flex items-center px-2.5 py-1 rounded text-xs font-medium bg-blue-100 text-blue-800 hover:bg-blue-200 dark:bg-blue-900/40 dark:text-blue-300 transition"
							}, " 🏢 Admin TU ", 8, ["onClick"]),
							createVNode("button", {
								type: "button",
								onClick: ($event) => fillDemo("guru"),
								class: "inline-flex items-center px-2.5 py-1 rounded text-xs font-medium bg-emerald-100 text-emerald-800 hover:bg-emerald-200 dark:bg-emerald-900/40 dark:text-emerald-300 transition"
							}, " 👨‍🏫 Guru ", 8, ["onClick"]),
							createVNode("button", {
								type: "button",
								onClick: ($event) => fillDemo("siswa"),
								class: "inline-flex items-center px-2.5 py-1 rounded text-xs font-medium bg-amber-100 text-amber-800 hover:bg-amber-200 dark:bg-amber-900/40 dark:text-amber-300 transition"
							}, " 🎒 Siswa ", 8, ["onClick"]),
							createVNode("button", {
								type: "button",
								onClick: ($event) => fillDemo("ortu"),
								class: "inline-flex items-center px-2.5 py-1 rounded text-xs font-medium bg-rose-100 text-rose-800 hover:bg-rose-200 dark:bg-rose-900/40 dark:text-rose-300 transition"
							}, " 👨‍👩‍👧 Orang Tua ", 8, ["onClick"])
						])])
					];
				}),
				_: 1
			}, _parent));
		};
	}
};
var _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Auth/Login.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
