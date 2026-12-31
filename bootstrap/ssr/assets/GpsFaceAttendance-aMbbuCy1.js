import { createBlock, createTextVNode, createVNode, onMounted, onUnmounted, openBlock, ref, unref, useSSRContext, withCtx } from "vue";
import { ssrIncludeBooleanAttr, ssrInterpolate, ssrRenderAttr, ssrRenderClass, ssrRenderComponent } from "vue/server-renderer";
import { Head, Link, useForm } from "@inertiajs/vue3";
import { t as _sfc_main$1 } from "./Sidebar-sUaArL0x.js";
// resources/js/Pages/Attendance/GpsFaceAttendance.vue
var _sfc_main = {
	__name: "GpsFaceAttendance",
	__ssrInlineRender: true,
	props: {
		geofence: Object,
		attendanceToday: Object,
		user: Object
	},
	setup(__props) {
		const props = __props;
		const videoRef = ref(null);
		ref(null);
		const streamActive = ref(false);
		const userCoords = ref({
			lat: null,
			lng: null,
			accuracy: null
		});
		const distanceMeters = ref(null);
		const isWithinRadius = ref(false);
		const locating = ref(true);
		const locationError = ref(null);
		const capturedImage = ref(null);
		const form = useForm({
			latitude: null,
			longitude: null,
			photo: null
		});
		const calculateDistance = (lat1, lon1, lat2, lon2) => {
			const R = 6371e3;
			const dLat = (lat2 - lat1) * Math.PI / 180;
			const dLon = (lon2 - lon1) * Math.PI / 180;
			const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
			return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
		};
		const getLocation = () => {
			locationError.value = null;
			if (!props.geofence?.is_configured) {
				locating.value = false;
				isWithinRadius.value = false;
				distanceMeters.value = null;
				form.latitude = "";
				form.longitude = "";
				locationError.value = "Titik koordinat geofence sekolah belum diatur oleh Admin. Hubungi operator sekolah.";
				return;
			}
			locating.value = true;
			if (!navigator.geolocation) {
				locationError.value = "Perangkat Anda tidak mendukung geolokasi GPS.";
				isWithinRadius.value = false;
				locating.value = false;
				return;
			}
			navigator.geolocation.getCurrentPosition((position) => {
				const lat = position.coords.latitude;
				const lng = position.coords.longitude;
				userCoords.value = {
					lat,
					lng,
					accuracy: Math.round(position.coords.accuracy)
				};
				form.latitude = lat;
				form.longitude = lng;
				const dist = calculateDistance(lat, lng, props.geofence.latitude, props.geofence.longitude);
				distanceMeters.value = Math.round(dist);
				isWithinRadius.value = dist <= props.geofence.radius_meters;
				locating.value = false;
			}, (error) => {
				locating.value = false;
				userCoords.value = null;
				form.latitude = "";
				form.longitude = "";
				distanceMeters.value = null;
				isWithinRadius.value = false;
				if (error?.code === 1) locationError.value = "Izin akses lokasi GPS ditolak. Aktifkan izin lokasi browser lalu tekan Segarkan GPS.";
				else if (error?.code === 2) locationError.value = "Sinyal lokasi GPS tidak tersedia. Pastikan GPS perangkat dalam keadaan aktif.";
				else locationError.value = "Gagal mendeteksi koordinat GPS tepat waktu. Silakan tekan Segarkan GPS.";
			}, {
				enableHighAccuracy: true,
				timeout: 1e4,
				maximumAge: 0
			});
		};
		const startCamera = async () => {
			try {
				const stream = await navigator.mediaDevices.getUserMedia({ video: {
					facingMode: "user",
					width: { ideal: 640 },
					height: { ideal: 480 }
				} });
				if (videoRef.value) {
					videoRef.value.srcObject = stream;
					streamActive.value = true;
				}
			} catch (err) {
				console.warn("Camera access error or no webcam available:", err);
			}
		};
		const stopCamera = () => {
			if (videoRef.value && videoRef.value.srcObject) videoRef.value.srcObject.getTracks().forEach((track) => track.stop());
		};
		onMounted(() => {
			getLocation();
			startCamera();
		});
		onUnmounted(() => {
			stopCamera();
		});
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push(ssrRenderComponent(unref(Head), { title: "Presensi Cerdas GPS & AI Wajah" }, null, _parent));
			_push(`<div class="min-h-screen bg-slate-50 font-sans text-slate-800 flex">`);
			if (!_ctx.$page.props.auth?.user?.isStudent) _push(ssrRenderComponent(_sfc_main$1, { sectionTitle: "Operasional Sekolah" }, null, _parent));
			else _push(`<!---->`);
			_push(`<div class="${ssrRenderClass([
				"flex-1 flex flex-col min-w-0",
				!_ctx.$page.props.auth?.user?.isStudent ? "lg:pl-64 pt-14 lg:pt-0" : "",
				_ctx.$page.props.auth?.user?.isTeacher ? "pb-20 lg:pb-0" : ""
			])}"><header class="${ssrRenderClass(["h-auto min-h-16 py-3 border-b border-slate-200 bg-white sticky z-20 lg:z-30 px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 shadow-sm", !_ctx.$page.props.auth?.user?.isStudent ? "top-14 lg:top-0" : "top-0"])}"><div class="flex items-center gap-3 min-w-0">`);
			if (_ctx.$page.props.auth?.user?.isStudent) _push(ssrRenderComponent(unref(Link), {
				href: _ctx.route("dashboard"),
				class: "p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition text-xs font-semibold flex items-center gap-1.5 shrink-0"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"${_scopeId}></path></svg> Dashboard `);
					else return [(openBlock(), createBlock("svg", {
						class: "w-4 h-4",
						fill: "none",
						stroke: "currentColor",
						viewBox: "0 0 24 24"
					}, [createVNode("path", {
						"stroke-linecap": "round",
						"stroke-linejoin": "round",
						"stroke-width": "2",
						d: "M10 19l-7-7m0 0l7-7m-7 7h18"
					})])), createTextVNode(" Dashboard ")];
				}),
				_: 1
			}, _parent));
			else _push(`<!---->`);
			_push(`<div class="p-2 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100 shrink-0"><svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg></div><div class="min-w-0"><h1 class="font-bold text-base sm:text-lg text-slate-900 leading-tight truncate"> Presensi Cerdas GPS &amp; AI Wajah </h1><p class="text-xs text-slate-500 hidden sm:block truncate"> Verifikasi kehadiran mandiri berbasis radius geofence sekolah dan swafoto kamera </p></div></div><div class="flex items-center gap-2 shrink-0"><button type="button" class="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-xs font-semibold transition inline-flex items-center gap-1.5"><svg class="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg><span>Segarkan GPS</span></button></div></header><main class="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto"><div class="max-w-md mx-auto space-y-4">`);
			if (__props.attendanceToday) _push(`<div class="rounded-2xl bg-emerald-50 p-4 border border-emerald-200 shadow-sm flex items-center justify-between"><div><span class="text-xs text-emerald-700 font-bold uppercase tracking-wider block">Sudah Presensi Hari Ini</span><span class="text-sm font-bold text-slate-900">Status: ${ssrInterpolate(__props.attendanceToday.status.toUpperCase())}</span><p class="text-xs text-emerald-800">Jam Masuk: ${ssrInterpolate(__props.attendanceToday.time_in)} WIB</p></div><div class="p-2 rounded-xl bg-emerald-100 text-emerald-700 border border-emerald-200"><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg></div></div>`);
			else _push(`<!---->`);
			_push(`<div class="bg-white border border-slate-200 rounded-2xl p-3 shadow-sm"><div class="relative overflow-hidden rounded-2xl bg-slate-900 border border-slate-200 aspect-[3/4] flex items-center justify-center"><video autoplay playsinline muted class="w-full h-full object-cover -scale-x-100"></video><canvas class="hidden"></canvas>`);
			if (capturedImage.value) _push(`<img${ssrRenderAttr("src", capturedImage.value)} class="absolute inset-0 w-full h-full object-cover -scale-x-100 z-10">`);
			else _push(`<!---->`);
			if (!capturedImage.value) _push(`<div class="absolute inset-0 pointer-events-none flex flex-col items-center justify-center p-6 z-20"><div class="w-48 h-64 rounded-[50%] border-2 border-dashed border-indigo-400/80 shadow-[0_0_20px_rgba(99,102,241,0.5)] flex items-center justify-center relative"><div class="w-3 h-3 rounded-full bg-amber-400 animate-ping"></div><div class="w-1.5 h-1.5 rounded-full bg-amber-400 absolute"></div></div><p class="text-xs font-semibold text-slate-800 mt-4 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-full border border-slate-200 shadow-sm"> Posisikan wajah Anda tepat di dalam siluet </p></div>`);
			else _push(`<!---->`);
			_push(`<div class="absolute top-3 left-3 right-3 z-20 flex items-center justify-between"><div class="${ssrRenderClass([[isWithinRadius.value ? "bg-emerald-50/95 border-emerald-200 text-emerald-700" : "bg-rose-50/95 border-rose-200 text-rose-700"], "px-3 py-1.5 rounded-full text-[10px] font-bold backdrop-blur-md flex items-center gap-1.5 border shadow-sm"])}"><span class="${ssrRenderClass([isWithinRadius.value ? "bg-emerald-500 animate-pulse" : "bg-rose-500", "w-2 h-2 rounded-full"])}"></span>`);
			if (locating.value) _push(`<span>Mencari Koordinat GPS...</span>`);
			else if (!__props.geofence?.is_configured) _push(`<span>Geofence Belum Diatur</span>`);
			else if (distanceMeters.value === null) _push(`<span>Lokasi GPS Belum Terdeteksi</span>`);
			else if (isWithinRadius.value) _push(`<span>Di Dalam Radius (${ssrInterpolate(distanceMeters.value)}m)</span>`);
			else _push(`<span>Di Luar Radius (${ssrInterpolate(distanceMeters.value)}m &gt; ${ssrInterpolate(__props.geofence.radius_meters)}m)</span>`);
			_push(`</div><button type="button" class="p-1.5 rounded-full bg-white/90 backdrop-blur-md text-slate-700 hover:bg-white hover:text-slate-900 border border-slate-200 shadow-sm" title="Perbarui GPS"><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg></button></div></div></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-2.5 text-xs"><div class="flex justify-between items-center"><span class="text-slate-500">Titik Pusat Sekolah:</span><span class="font-semibold text-slate-900">${ssrInterpolate(__props.geofence.name)}</span></div><div class="flex justify-between items-center"><span class="text-slate-500">Batas Jangkauan:</span><span class="font-mono text-amber-600 font-bold">${ssrInterpolate(__props.geofence.radius_meters)} Meter</span></div><div class="flex justify-between items-center"><span class="text-slate-500">Jarak Anda Saat Ini:</span><span class="${ssrRenderClass([isWithinRadius.value ? "text-emerald-600" : "text-rose-600", "font-mono font-bold"])}">${ssrInterpolate(distanceMeters.value !== null ? distanceMeters.value + " Meter" : "Mendeteksi...")}</span></div>`);
			if (locationError.value) _push(`<div class="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs">${ssrInterpolate(locationError.value)}</div>`);
			else _push(`<!---->`);
			if (unref(form).errors.location) _push(`<div class="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">${ssrInterpolate(unref(form).errors.location)}</div>`);
			else _push(`<!---->`);
			_push(`</div><div><button type="button"${ssrIncludeBooleanAttr(unref(form).processing || locating.value || !__props.geofence?.is_configured || !isWithinRadius.value || !unref(form).latitude || !unref(form).longitude) ? " disabled" : ""} class="${ssrRenderClass([[__props.geofence?.is_configured && isWithinRadius.value && unref(form).latitude && unref(form).longitude ? "bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer" : "bg-slate-200 text-slate-500 cursor-not-allowed border border-slate-300"], "w-full py-3 rounded-2xl font-bold text-sm shadow-sm transition flex items-center justify-center gap-2"])}"><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>`);
			if (unref(form).processing) _push(`<span>Memproses Presensi...</span>`);
			else if (!__props.geofence?.is_configured) _push(`<span>Geofence Belum Dikonfigurasi</span>`);
			else if (distanceMeters.value === null) _push(`<span>Aktifkan GPS untuk Presensi</span>`);
			else if (isWithinRadius.value) _push(`<span>Ambil Swafoto &amp; Hadir Sekarang</span>`);
			else _push(`<span>Di Luar Radius Area Sekolah</span>`);
			_push(`</button></div></div></main></div></div><!--]-->`);
		};
	}
};
var _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Attendance/GpsFaceAttendance.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
