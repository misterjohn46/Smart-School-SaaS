import { createTextVNode, onMounted, onUnmounted, ref, unref, useSSRContext, watch, withCtx } from "vue";
import { ssrIncludeBooleanAttr, ssrInterpolate, ssrLooseContain, ssrLooseEqual, ssrRenderAttr, ssrRenderClass, ssrRenderComponent, ssrRenderList } from "vue/server-renderer";
import { Head, Link, useForm } from "@inertiajs/vue3";
// resources/js/Pages/Public/GuestbookKiosk.vue
var _sfc_main = {
	__name: "GuestbookKiosk",
	__ssrInlineRender: true,
	props: {
		schoolInfo: {
			type: Object,
			default: () => ({
				name: "Sekolah",
				npsn: "-",
				address: "-",
				phone: "-"
			})
		},
		staffHosts: {
			type: Array,
			default: () => []
		},
		currentlyInCount: {
			type: Number,
			default: 0
		},
		todayCount: {
			type: Number,
			default: 0
		},
		receipt: Object,
		checkoutMessage: String
	},
	setup(__props) {
		const props = __props;
		const kioskTab = ref("checkin");
		const nowClock = ref("");
		let clockTimer = null;
		const updateClock = () => {
			nowClock.value = (/* @__PURE__ */ new Date()).toLocaleString("id-ID", {
				weekday: "long",
				day: "numeric",
				month: "long",
				year: "numeric",
				hour: "2-digit",
				minute: "2-digit"
			});
		};
		const visitorTypeOptions = [
			{
				value: "wali_murid",
				label: "Wali Murid"
			},
			{
				value: "tamu_dinas",
				label: "Tamu Dinas"
			},
			{
				value: "mitra_industri",
				label: "Mitra / Industri"
			},
			{
				value: "calon_siswa",
				label: "Calon Siswa"
			},
			{
				value: "alumni",
				label: "Alumni"
			},
			{
				value: "tamu_umum",
				label: "Tamu Umum"
			}
		];
		const form = useForm({
			full_name: "",
			visitor_type: "wali_murid",
			institution: "",
			phone: "",
			vehicle_plate: "",
			host_user_id: "",
			host_name: "",
			purpose: "",
			photo_data: "",
			signature: ""
		});
		watch(() => form.host_user_id, (newId) => {
			if (!newId) return;
			const staff = props.staffHosts.find((s) => Number(s.id) === Number(newId));
			if (staff) form.host_name = staff.name;
		});
		ref(null);
		const cameraActive = ref(false);
		const cameraError = ref("");
		const capturedPreview = ref("");
		let mediaStream = null;
		const stopCamera = () => {
			if (mediaStream) {
				mediaStream.getTracks().forEach((track) => track.stop());
				mediaStream = null;
			}
			cameraActive.value = false;
		};
		const sigCanvasRef = ref(null);
		const initSigCanvas = () => {
			const canvas = sigCanvasRef.value;
			if (!canvas) return;
			const ctx = canvas.getContext("2d");
			ctx.fillStyle = "#ffffff";
			ctx.fillRect(0, 0, canvas.width, canvas.height);
			ctx.strokeStyle = "#0f172a";
			ctx.lineWidth = 2.5;
			ctx.lineCap = "round";
			ctx.lineJoin = "round";
			form.signature = "";
		};
		const checkoutForm = useForm({ visitor_code: "" });
		onMounted(() => {
			updateClock();
			clockTimer = setInterval(updateClock, 3e4);
			initSigCanvas();
		});
		onUnmounted(() => {
			stopCamera();
			if (clockTimer) clearInterval(clockTimer);
		});
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push(ssrRenderComponent(unref(Head), { title: `Buku Tamu Digital - ${__props.schoolInfo.name}` }, null, _parent));
			_push(`<div class="min-h-screen bg-slate-50 text-slate-800 flex flex-col"><header class="bg-white border-b border-slate-200 px-4 sm:px-8 py-4 shadow-sm"><div class="max-w-5xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3"><div><div class="text-[11px] font-bold uppercase tracking-widest text-indigo-600">Kios Buku Tamu Digital</div><h1 class="text-lg sm:text-xl font-extrabold text-slate-900">${ssrInterpolate(__props.schoolInfo.name)}</h1><p class="text-xs text-slate-500">${ssrInterpolate(__props.schoolInfo.address)}</p></div><div class="flex flex-wrap items-center gap-2 sm:text-right"><div class="px-3 py-1.5 rounded-xl bg-slate-100 text-xs font-medium text-slate-700">${ssrInterpolate(nowClock.value)}</div><div class="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-700">${ssrInterpolate(__props.todayCount)} Tamu Hari Ini (${ssrInterpolate(__props.currentlyInCount)} di area sekolah) </div></div></div></header><main class="flex-1 max-w-4xl w-full mx-auto px-4 py-6 sm:py-8 space-y-6">`);
			if (__props.receipt) _push(`<div class="rounded-2xl bg-emerald-50 border-2 border-emerald-300 p-5 shadow-sm"><div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3"><div><div class="text-xs font-bold uppercase tracking-wider text-emerald-700">Check-In Berhasil Dicatat</div><h2 class="text-lg font-extrabold text-slate-900 mt-0.5">Selamat Datang, ${ssrInterpolate(__props.receipt.full_name)}</h2><p class="text-xs text-slate-600 mt-1"> Bertemu: <strong>${ssrInterpolate(__props.receipt.host_name)}</strong> • Masuk: ${ssrInterpolate(__props.receipt.checked_in_at)}</p></div><div class="bg-white border border-emerald-200 rounded-xl px-4 py-2.5 text-center shrink-0"><div class="text-[10px] font-semibold text-slate-500 uppercase">Kode Kunjungan Anda</div><div class="text-lg font-mono font-black text-indigo-700">${ssrInterpolate(__props.receipt.visitor_code)}</div><div class="text-[10px] text-slate-500">Simpan kode untuk Check-Out saat pulang</div></div></div></div>`);
			else _push(`<!---->`);
			if (__props.checkoutMessage) _push(`<div class="rounded-2xl bg-sky-50 border border-sky-200 px-5 py-4 text-sm font-medium text-sky-900">${ssrInterpolate(__props.checkoutMessage)}</div>`);
			else _push(`<!---->`);
			_push(`<div class="grid grid-cols-2 gap-3"><button type="button" class="${ssrRenderClass(["py-3.5 px-4 rounded-2xl font-bold text-sm transition border", kioskTab.value === "checkin" ? "bg-indigo-600 text-white border-indigo-600 shadow-sm" : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"])}"> Isi Buku Tamu (Check-In) </button><button type="button" class="${ssrRenderClass(["py-3.5 px-4 rounded-2xl font-bold text-sm transition border", kioskTab.value === "checkout" ? "bg-slate-900 text-white border-slate-900 shadow-sm" : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"])}"> Selesai Berkunjung (Check-Out) </button></div>`);
			if (kioskTab.value === "checkin") {
				_push(`<div class="bg-white border border-slate-200 rounded-2xl shadow-sm p-5 sm:p-8"><form class="space-y-5"><div><label class="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Kategori Pengunjung</label><div class="grid grid-cols-2 sm:grid-cols-3 gap-2"><!--[-->`);
				ssrRenderList(visitorTypeOptions, (opt) => {
					_push(`<button type="button" class="${ssrRenderClass(["py-2.5 px-3 rounded-xl text-xs font-semibold border transition", unref(form).visitor_type === opt.value ? "bg-indigo-50 text-indigo-700 border-indigo-500" : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"])}">${ssrInterpolate(opt.label)}</button>`);
				});
				_push(`<!--]--></div></div><div class="grid grid-cols-1 sm:grid-cols-2 gap-4"><div><label class="block text-xs font-semibold text-slate-700 mb-1">Nama Lengkap *</label><input${ssrRenderAttr("value", unref(form).full_name)} type="text" required placeholder="Nama lengkap Anda" class="w-full rounded-xl border-slate-300 text-sm">`);
				if (unref(form).errors.full_name) _push(`<p class="text-xs text-rose-600 mt-1">${ssrInterpolate(unref(form).errors.full_name)}</p>`);
				else _push(`<!---->`);
				_push(`</div><div><label class="block text-xs font-semibold text-slate-700 mb-1">Asal Instansi / Orang Tua Siswa</label><input${ssrRenderAttr("value", unref(form).institution)} type="text" placeholder="Contoh: Wali dari Siti (XI IPA 2)" class="w-full rounded-xl border-slate-300 text-sm"></div><div><label class="block text-xs font-semibold text-slate-700 mb-1">No. HP / WhatsApp</label><input${ssrRenderAttr("value", unref(form).phone)} type="text" placeholder="0812..." class="w-full rounded-xl border-slate-300 text-sm"></div><div><label class="block text-xs font-semibold text-slate-700 mb-1">Plat Nomor Kendaraan (Opsional)</label><input${ssrRenderAttr("value", unref(form).vehicle_plate)} type="text" placeholder="Contoh: N 1234 AB" class="w-full rounded-xl border-slate-300 text-sm uppercase"></div><div><label class="block text-xs font-semibold text-slate-700 mb-1">Pilih Guru / Staf Tujuan (Opsional)</label><select class="w-full rounded-xl border-slate-300 text-sm"><option value=""${ssrIncludeBooleanAttr(Array.isArray(unref(form).host_user_id) ? ssrLooseContain(unref(form).host_user_id, "") : ssrLooseEqual(unref(form).host_user_id, "")) ? " selected" : ""}>-- Pilih Guru / Staf --</option><!--[-->`);
				ssrRenderList(__props.staffHosts, (st) => {
					_push(`<option${ssrRenderAttr("value", st.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(form).host_user_id) ? ssrLooseContain(unref(form).host_user_id, st.id) : ssrLooseEqual(unref(form).host_user_id, st.id)) ? " selected" : ""}>${ssrInterpolate(st.name)}</option>`);
				});
				_push(`<!--]--></select></div><div><label class="block text-xs font-semibold text-slate-700 mb-1">Pihak yang Ditemui *</label><input${ssrRenderAttr("value", unref(form).host_name)} type="text" required placeholder="Misal: Kepala Sekolah / Staf TU / Guru BK" class="w-full rounded-xl border-slate-300 text-sm">`);
				if (unref(form).errors.host_name) _push(`<p class="text-xs text-rose-600 mt-1">${ssrInterpolate(unref(form).errors.host_name)}</p>`);
				else _push(`<!---->`);
				_push(`</div><div class="sm:col-span-2"><label class="block text-xs font-semibold text-slate-700 mb-1">Keperluan Kunjungan *</label><textarea rows="2" required placeholder="Tuliskan keperluan kunjungan Anda..." class="w-full rounded-xl border-slate-300 text-sm">${ssrInterpolate(unref(form).purpose)}</textarea>`);
				if (unref(form).errors.purpose) _push(`<p class="text-xs text-rose-600 mt-1">${ssrInterpolate(unref(form).errors.purpose)}</p>`);
				else _push(`<!---->`);
				_push(`</div></div><div class="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1"><div class="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2"><div class="flex items-center justify-between"><span class="text-xs font-semibold text-slate-700">Foto Selfie Tamu (Opsional)</span><div class="flex gap-2">`);
				if (!cameraActive.value) _push(`<button type="button" class="px-3 py-1 rounded-lg bg-indigo-600 text-white text-xs font-semibold"> Aktifkan Kamera </button>`);
				else _push(`<button type="button" class="px-3 py-1 rounded-lg bg-emerald-600 text-white text-xs font-semibold"> Ambil Foto </button>`);
				_push(`</div></div>`);
				if (cameraError.value) _push(`<p class="text-xs text-rose-600">${ssrInterpolate(cameraError.value)}</p>`);
				else _push(`<!---->`);
				if (cameraActive.value) _push(`<video autoplay playsinline class="w-full h-36 rounded-lg bg-black object-cover"></video>`);
				else _push(`<!---->`);
				if (capturedPreview.value) _push(`<div class="flex items-center gap-3"><img${ssrRenderAttr("src", capturedPreview.value)} alt="Foto Tamu" class="w-24 h-24 rounded-lg object-cover border border-slate-300"><button type="button" class="text-xs font-semibold text-rose-600 hover:underline">Ulangi</button></div>`);
				else _push(`<!---->`);
				if (!cameraActive.value && !capturedPreview.value) _push(`<p class="text-[11px] text-slate-400"> Ketuk Aktifkan Kamera jika perangkat lobi memiliki webcam. </p>`);
				else _push(`<!---->`);
				_push(`</div><div><div class="flex items-center justify-between mb-1"><label class="text-xs font-semibold text-slate-700">Tanda Tangan Tamu</label><button type="button" class="text-xs font-semibold text-indigo-600 hover:underline"> Hapus Ulang </button></div><canvas width="480" height="144" class="w-full h-36 rounded-xl border border-slate-300 bg-white cursor-crosshair touch-none"></canvas></div></div><button type="submit"${ssrIncludeBooleanAttr(unref(form).processing) ? " disabled" : ""} class="w-full py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm transition shadow-sm disabled:opacity-50">${ssrInterpolate(unref(form).processing ? "Memproses Check-In..." : "Kirim & Dapatkan Kode Kunjungan")}</button></form></div>`);
			} else _push(`<!---->`);
			if (kioskTab.value === "checkout") {
				_push(`<div class="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 sm:p-8 max-w-xl mx-auto w-full"><h2 class="text-base font-bold text-slate-900">Konfirmasi Selesai Berkunjung (Check-Out)</h2><p class="text-xs text-slate-500 mt-1 mb-4"> Masukkan kode kunjungan yang Anda terima saat mengisi buku tamu (contoh: <code>TM-20261208-ABCD</code>). </p><form class="space-y-4"><div><label class="block text-xs font-semibold text-slate-700 mb-1">Kode Kunjungan *</label><input${ssrRenderAttr("value", unref(checkoutForm).visitor_code)} type="text" required placeholder="TM-YYYYMMDD-XXXX" class="w-full rounded-xl border-slate-300 text-sm font-mono uppercase">`);
				if (unref(checkoutForm).errors.visitor_code) _push(`<p class="text-xs text-rose-600 mt-1">${ssrInterpolate(unref(checkoutForm).errors.visitor_code)}</p>`);
				else _push(`<!---->`);
				_push(`</div><button type="submit"${ssrIncludeBooleanAttr(unref(checkoutForm).processing) ? " disabled" : ""} class="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm transition disabled:opacity-50">${ssrInterpolate(unref(checkoutForm).processing ? "Memproses..." : "Catat Jam Pulang (Check-Out)")}</button></form></div>`);
			} else _push(`<!---->`);
			_push(`</main><footer class="py-4 px-4 text-center text-xs text-slate-500 border-t border-slate-200 bg-white"> © ${ssrInterpolate((/* @__PURE__ */ new Date()).getFullYear())} ${ssrInterpolate(__props.schoolInfo.name)} • `);
			_push(ssrRenderComponent(unref(Link), {
				href: "/",
				class: "text-indigo-600 hover:underline font-medium"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`Kembali ke Website Sekolah`);
					else return [createTextVNode("Kembali ke Website Sekolah")];
				}),
				_: 1
			}, _parent));
			_push(`</footer></div><!--]-->`);
		};
	}
};
var _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Public/GuestbookKiosk.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
