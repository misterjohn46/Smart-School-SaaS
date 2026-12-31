import { ref, unref, useSSRContext } from "vue";
import { ssrIncludeBooleanAttr, ssrInterpolate, ssrLooseContain, ssrRenderAttr, ssrRenderClass, ssrRenderComponent } from "vue/server-renderer";
import { Head, useForm } from "@inertiajs/vue3";
import { t as _sfc_main$1 } from "./Sidebar-sUaArL0x.js";
// resources/js/Pages/Settings/Integrations.vue
var _sfc_main = {
	__name: "Integrations",
	__ssrInlineRender: true,
	props: {
		settings: Object,
		webhookUrl: String,
		flashStatus: String
	},
	setup(__props) {
		const props = __props;
		const copiedWebhook = ref(false);
		const form = useForm({
			starsender_enabled: Boolean(props.settings?.starsender_enabled),
			starsender_api_key: "",
			clear_starsender_api_key: false,
			starsender_send_attendance_alert: Boolean(props.settings?.starsender_send_attendance_alert ?? true),
			starsender_send_payment_receipt: Boolean(props.settings?.starsender_send_payment_receipt ?? true),
			midtrans_enabled: Boolean(props.settings?.midtrans_enabled),
			midtrans_is_production: Boolean(props.settings?.midtrans_is_production),
			midtrans_merchant_id: props.settings?.midtrans_merchant_id || "",
			midtrans_client_key: props.settings?.midtrans_client_key || "",
			midtrans_server_key: "",
			clear_midtrans_server_key: false
		});
		const testForm = useForm({
			phone: "",
			message: "Uji coba koneksi WhatsApp Starsender dari SIAKAD Sekolah.",
			api_key: ""
		});
		const sourceLabel = (source) => {
			if (source === "school") return "Kunci Khusus Sekolah";
			if (source === "platform") return "Fallback Platform (.env)";
			return "Belum Dikonfigurasi";
		};
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push(ssrRenderComponent(unref(Head), { title: "Integrasi WhatsApp & Payment Gateway" }, null, _parent));
			_push(`<div class="min-h-screen bg-slate-50 font-sans text-slate-800 flex">`);
			_push(ssrRenderComponent(_sfc_main$1, { sectionTitle: "Operasional Sekolah" }, null, _parent));
			_push(`<div class="flex-1 lg:pl-64 flex flex-col min-w-0"><header class="h-auto min-h-16 py-3 border-b border-slate-200 bg-white sticky top-0 z-30 px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 shadow-sm"><div class="flex items-center gap-3"><div class="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-sm"><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg></div><div><h1 class="text-lg font-bold text-slate-900 leading-tight">Integrasi WhatsApp &amp; Payment Gateway</h1><p class="text-xs text-slate-500">Konfigurasi Starsender WA Gateway dan Midtrans Snap per sekolah atau fallback platform</p></div></div><button type="button"${ssrIncludeBooleanAttr(unref(form).processing) ? " disabled" : ""} class="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold shadow-sm transition">${ssrInterpolate(unref(form).processing ? "Menyimpan..." : "Simpan Konfigurasi")}</button></header><main class="flex-1 p-4 sm:p-6 space-y-6 max-w-7xl w-full mx-auto">`);
			if (__props.flashStatus) _push(`<div class="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center justify-between gap-2"><span>${ssrInterpolate(__props.flashStatus)}</span></div>`);
			else _push(`<!---->`);
			_push(`<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><div class="text-[11px] font-bold uppercase tracking-wider text-slate-400">WhatsApp Starsender</div><div class="mt-2 flex items-center justify-between"><span class="${ssrRenderClass([__props.settings.starsender_enabled ? "text-emerald-600" : "text-slate-500", "text-lg font-extrabold"])}">${ssrInterpolate(__props.settings.starsender_enabled ? "Aktif" : "Nonaktif")}</span><span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600">${ssrInterpolate(sourceLabel(__props.settings.starsender_source))}</span></div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><div class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Midtrans Payment</div><div class="mt-2 flex items-center justify-between"><span class="${ssrRenderClass([__props.settings.midtrans_enabled ? "text-emerald-600" : "text-slate-500", "text-lg font-extrabold"])}">${ssrInterpolate(__props.settings.midtrans_enabled ? "Aktif" : "Nonaktif")}</span><span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600">${ssrInterpolate(sourceLabel(__props.settings.midtrans_source))}</span></div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><div class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Mode Midtrans</div><div class="mt-2 flex items-center justify-between"><span class="${ssrRenderClass([__props.settings.midtrans_is_production ? "text-blue-600" : "text-amber-600", "text-lg font-extrabold"])}">${ssrInterpolate(__props.settings.midtrans_is_production ? "Production" : "Sandbox")}</span><span class="text-[11px] text-slate-500">Snap API v1</span></div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><div class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Notifikasi Otomatis</div><div class="mt-2 text-xs text-slate-600 space-y-1"><div>Presensi RFID: <strong>${ssrInterpolate(__props.settings.starsender_send_attendance_alert ? "Ya" : "Tidak")}</strong></div><div>Bukti Lunas SPP: <strong>${ssrInterpolate(__props.settings.starsender_send_payment_receipt ? "Ya" : "Tidak")}</strong></div></div></div></div><div class="grid grid-cols-1 lg:grid-cols-2 gap-6"><div class="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4"><div class="flex items-start justify-between gap-4 border-b border-slate-100 pb-4"><div><h2 class="text-sm font-bold text-slate-900">Starsender WhatsApp Gateway</h2><p class="text-xs text-slate-500 mt-0.5">Kirim notifikasi presensi siswa dan konfirmasi lunas SPP ke WhatsApp orang tua.</p></div><label class="inline-flex items-center gap-2 cursor-pointer shrink-0"><input${ssrIncludeBooleanAttr(Array.isArray(unref(form).starsender_enabled) ? ssrLooseContain(unref(form).starsender_enabled, null) : unref(form).starsender_enabled) ? " checked" : ""} type="checkbox" class="rounded border-slate-300 text-blue-600 focus:ring-blue-500"><span class="text-xs font-bold text-slate-700">Aktif</span></label></div><div class="space-y-3"><div><label class="block text-xs font-semibold text-slate-700 mb-1"> Device API Key Starsender `);
			if (__props.settings.has_starsender_custom_key) _push(`<span class="text-emerald-600 font-normal"> (Tersimpan: ${ssrInterpolate(__props.settings.starsender_api_key_masked)}) </span>`);
			else if (__props.settings.has_platform_starsender) _push(`<span class="text-slate-400 font-normal"> (Kosongkan untuk pakai fallback .env platform) </span>`);
			else _push(`<!---->`);
			_push(`</label><input${ssrRenderAttr("value", unref(form).starsender_api_key)} type="password" autocomplete="off" placeholder="Masukkan API Key Device Starsender baru (kosongkan jika tidak mengubah)" class="w-full rounded-xl border-slate-200 text-xs focus:border-blue-500 focus:ring-blue-500">`);
			if (unref(form).errors.starsender_api_key) _push(`<p class="text-xs text-rose-600 mt-1">${ssrInterpolate(unref(form).errors.starsender_api_key)}</p>`);
			else _push(`<!---->`);
			_push(`</div>`);
			if (__props.settings.has_starsender_custom_key) _push(`<label class="flex items-center gap-2 text-xs text-rose-600"><input${ssrIncludeBooleanAttr(Array.isArray(unref(form).clear_starsender_api_key) ? ssrLooseContain(unref(form).clear_starsender_api_key, null) : unref(form).clear_starsender_api_key) ? " checked" : ""} type="checkbox" class="rounded border-slate-300 text-rose-600"> Hapus API Key khusus sekolah &amp; gunakan fallback .env platform </label>`);
			else _push(`<!---->`);
			_push(`<div class="pt-2 space-y-2 border-t border-slate-100"><label class="flex items-center gap-2 text-xs text-slate-700"><input${ssrIncludeBooleanAttr(Array.isArray(unref(form).starsender_send_attendance_alert) ? ssrLooseContain(unref(form).starsender_send_attendance_alert, null) : unref(form).starsender_send_attendance_alert) ? " checked" : ""} type="checkbox" class="rounded border-slate-300 text-blue-600"> Kirim pesan WhatsApp otomatis saat siswa tap kartu RFID masuk / pulang </label><label class="flex items-center gap-2 text-xs text-slate-700"><input${ssrIncludeBooleanAttr(Array.isArray(unref(form).starsender_send_payment_receipt) ? ssrLooseContain(unref(form).starsender_send_payment_receipt, null) : unref(form).starsender_send_payment_receipt) ? " checked" : ""} type="checkbox" class="rounded border-slate-300 text-blue-600"> Kirim pesan konfirmasi otomatis saat tagihan SPP terbayar via Midtrans </label></div></div><div class="pt-4 border-t border-slate-100 bg-slate-50 rounded-xl p-4 space-y-3"><div class="text-xs font-bold text-slate-800">Uji Coba Kirim WhatsApp</div><div class="grid grid-cols-1 sm:grid-cols-2 gap-2"><input${ssrRenderAttr("value", unref(testForm).phone)} type="text" placeholder="No WA tujuan (mis. 08123456789)" class="rounded-xl border-slate-200 text-xs bg-white focus:border-blue-500 focus:ring-blue-500"><input${ssrRenderAttr("value", unref(testForm).api_key)} type="password" autocomplete="off" placeholder="API Key uji coba (opsional)" class="rounded-xl border-slate-200 text-xs bg-white focus:border-blue-500 focus:ring-blue-500"></div><div class="flex flex-wrap items-center gap-2"><input${ssrRenderAttr("value", unref(testForm).message)} type="text" placeholder="Isi pesan uji coba" class="flex-1 min-w-0 rounded-xl border-slate-200 text-xs bg-white focus:border-blue-500 focus:ring-blue-500"><button type="button"${ssrIncludeBooleanAttr(unref(testForm).processing) ? " disabled" : ""} class="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold transition shrink-0">${ssrInterpolate(unref(testForm).processing ? "Mengirim..." : "Kirim Pesan Tes")}</button></div>`);
			if (unref(testForm).errors.phone || unref(testForm).errors.test_phone) _push(`<p class="text-xs text-rose-600">${ssrInterpolate(unref(testForm).errors.phone || unref(testForm).errors.test_phone)}</p>`);
			else _push(`<!---->`);
			_push(`</div></div><div class="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4"><div class="flex items-start justify-between gap-4 border-b border-slate-100 pb-4"><div><h2 class="text-sm font-bold text-slate-900">Midtrans Snap Payment Gateway</h2><p class="text-xs text-slate-500 mt-0.5">Terima pembayaran SPP online (QRIS, Virtual Account, E-Wallet) langsung dari Portal Siswa &amp; Orang Tua.</p></div><label class="inline-flex items-center gap-2 cursor-pointer shrink-0"><input${ssrIncludeBooleanAttr(Array.isArray(unref(form).midtrans_enabled) ? ssrLooseContain(unref(form).midtrans_enabled, null) : unref(form).midtrans_enabled) ? " checked" : ""} type="checkbox" class="rounded border-slate-300 text-blue-600 focus:ring-blue-500"><span class="text-xs font-bold text-slate-700">Aktif</span></label></div><div class="space-y-3"><label class="flex items-center gap-2 text-xs font-semibold text-slate-700"><input${ssrIncludeBooleanAttr(Array.isArray(unref(form).midtrans_is_production) ? ssrLooseContain(unref(form).midtrans_is_production, null) : unref(form).midtrans_is_production) ? " checked" : ""} type="checkbox" class="rounded border-slate-300 text-blue-600"> Mode Production (hapus centang untuk mode Sandbox / uji coba) </label><div><label class="block text-xs font-semibold text-slate-700 mb-1">Merchant ID (Opsional)</label><input${ssrRenderAttr("value", unref(form).midtrans_merchant_id)} type="text" placeholder="G123456789" class="w-full rounded-xl border-slate-200 text-xs focus:border-blue-500 focus:ring-blue-500"></div><div><label class="block text-xs font-semibold text-slate-700 mb-1"> Client Key `);
			if (__props.settings.has_platform_midtrans && !unref(form).midtrans_client_key) _push(`<span class="text-slate-400 font-normal"> (Kosongkan untuk fallback .env platform) </span>`);
			else _push(`<!---->`);
			_push(`</label><input${ssrRenderAttr("value", unref(form).midtrans_client_key)} type="text" placeholder="SB-Mid-client-..." class="w-full rounded-xl border-slate-200 text-xs focus:border-blue-500 focus:ring-blue-500"></div><div><label class="block text-xs font-semibold text-slate-700 mb-1"> Server Key `);
			if (__props.settings.has_midtrans_custom_key) _push(`<span class="text-emerald-600 font-normal"> (Tersimpan: ${ssrInterpolate(__props.settings.midtrans_server_key_masked)}) </span>`);
			else _push(`<!---->`);
			_push(`</label><input${ssrRenderAttr("value", unref(form).midtrans_server_key)} type="password" autocomplete="off" placeholder="Masukkan Server Key Midtrans baru (kosongkan jika tidak mengubah)" class="w-full rounded-xl border-slate-200 text-xs focus:border-blue-500 focus:ring-blue-500"></div>`);
			if (__props.settings.has_midtrans_custom_key) _push(`<label class="flex items-center gap-2 text-xs text-rose-600"><input${ssrIncludeBooleanAttr(Array.isArray(unref(form).clear_midtrans_server_key) ? ssrLooseContain(unref(form).clear_midtrans_server_key, null) : unref(form).clear_midtrans_server_key) ? " checked" : ""} type="checkbox" class="rounded border-slate-300 text-rose-600"> Hapus kunci Midtrans khusus sekolah &amp; gunakan fallback .env platform </label>`);
			else _push(`<!---->`);
			_push(`</div><div class="pt-4 border-t border-slate-100 bg-slate-50 rounded-xl p-4 space-y-2"><div class="text-xs font-bold text-slate-800">Payment Notification URL (Webhook Midtrans)</div><p class="text-[11px] text-slate-500"> Salin URL di bawah ke dashboard Midtrans → Settings → Configuration → Payment Notification URL. </p><div class="flex items-center gap-2"><input${ssrRenderAttr("value", __props.webhookUrl)} type="text" readonly class="flex-1 min-w-0 rounded-xl border-slate-200 bg-white text-xs font-mono text-slate-700"><button type="button" class="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold transition shrink-0">${ssrInterpolate(copiedWebhook.value ? "Tersalin" : "Salin URL")}</button></div></div></div></div></main></div></div><!--]-->`);
		};
	}
};
var _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Settings/Integrations.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
