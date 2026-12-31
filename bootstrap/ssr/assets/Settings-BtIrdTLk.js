import { Fragment, createBlock, createCommentVNode, createTextVNode, createVNode, openBlock, ref, renderList, toDisplayString, unref, useSSRContext, vModelText, withCtx, withDirectives, withModifiers } from "vue";
import { ssrIncludeBooleanAttr, ssrInterpolate, ssrRenderAttr, ssrRenderClass, ssrRenderComponent, ssrRenderList, ssrRenderStyle } from "vue/server-renderer";
import { t as _sfc_main$1 } from "./AuthenticatedLayout-BjtEgjPw.js";
import { Head, router, useForm } from "@inertiajs/vue3";
// resources/js/Pages/Attendance/Settings.vue
var _sfc_main = {
	__name: "Settings",
	__ssrInlineRender: true,
	props: {
		geofences: Array,
		activeGeofence: Object,
		stats: Object
	},
	setup(__props) {
		const props = __props;
		const activeTab = ref("locations");
		const isModalOpen = ref(false);
		const isEditing = ref(false);
		const editingGeofence = ref(null);
		const gpsLoading = ref(false);
		const gpsStatusMessage = ref("");
		const locationForm = useForm({
			name: "",
			address: "",
			latitude: -6.2088,
			longitude: 106.8456,
			radius_meters: 100,
			is_active: true
		});
		const hoursForm = useForm({
			check_in_start: props.activeGeofence?.check_in_start || "06:00",
			check_in_end: props.activeGeofence?.check_in_end || "07:15",
			late_tolerance_minutes: props.activeGeofence?.late_tolerance_minutes ?? 15,
			check_out_start: props.activeGeofence?.check_out_start || "15:00",
			check_out_end: props.activeGeofence?.check_out_end || "18:00",
			work_days: props.activeGeofence?.work_days || [
				"Senin",
				"Selasa",
				"Rabu",
				"Kamis",
				"Jumat"
			]
		});
		const dayOptions = [
			"Senin",
			"Selasa",
			"Rabu",
			"Kamis",
			"Jumat",
			"Sabtu",
			"Minggu"
		];
		const toggleWorkDay = (day) => {
			const idx = hoursForm.work_days.indexOf(day);
			if (idx > -1) {
				if (hoursForm.work_days.length > 1) hoursForm.work_days.splice(idx, 1);
			} else hoursForm.work_days.push(day);
		};
		const openCreateModal = () => {
			isEditing.value = false;
			editingGeofence.value = null;
			gpsStatusMessage.value = "";
			locationForm.reset();
			locationForm.name = "";
			locationForm.address = "";
			locationForm.latitude = props.activeGeofence ? props.activeGeofence.latitude : -6.2088;
			locationForm.longitude = props.activeGeofence ? props.activeGeofence.longitude : 106.8456;
			locationForm.radius_meters = 100;
			locationForm.is_active = false;
			isModalOpen.value = true;
		};
		const openEditModal = (gf) => {
			isEditing.value = true;
			editingGeofence.value = gf;
			gpsStatusMessage.value = "";
			locationForm.name = gf.name;
			locationForm.address = gf.address || "";
			locationForm.latitude = gf.latitude;
			locationForm.longitude = gf.longitude;
			locationForm.radius_meters = gf.radius_meters;
			locationForm.is_active = gf.is_active;
			isModalOpen.value = true;
		};
		const closeModal = () => {
			isModalOpen.value = false;
			locationForm.reset();
		};
		const getCurrentBrowserLocation = () => {
			if (!navigator.geolocation) {
				gpsStatusMessage.value = "Browser Anda tidak mendukung Geolocation API.";
				return;
			}
			gpsLoading.value = true;
			gpsStatusMessage.value = "Mendeteksi titik koordinat perangkat Anda...";
			navigator.geolocation.getCurrentPosition((position) => {
				gpsLoading.value = false;
				const lat = Number(position.coords.latitude.toFixed(7));
				const lng = Number(position.coords.longitude.toFixed(7));
				const accuracy = Math.round(position.coords.accuracy);
				locationForm.latitude = lat;
				locationForm.longitude = lng;
				gpsStatusMessage.value = `✓ Koordinat GPS berhasil disinkronkan (Akurasi: ±${accuracy} meter).`;
			}, (error) => {
				gpsLoading.value = false;
				let msg = "Gagal mendeteksi lokasi: ";
				if (error.code === error.PERMISSION_DENIED) msg += "Izin akses lokasi ditolak oleh pengguna.";
				else if (error.code === error.POSITION_UNAVAILABLE) msg += "Informasi lokasi tidak tersedia.";
				else msg += "Waktu permintaan lokasi habis.";
				gpsStatusMessage.value = msg;
			}, {
				enableHighAccuracy: true,
				timeout: 1e4,
				maximumAge: 0
			});
		};
		const submitLocation = () => {
			if (isEditing.value && editingGeofence.value) {
				const id = editingGeofence.value.hashid || editingGeofence.value.id;
				locationForm.put(route("attendance.geofences.update", id), { onSuccess: () => closeModal() });
			} else locationForm.post(route("attendance.geofences.store"), { onSuccess: () => closeModal() });
		};
		const toggleStatus = (gf) => {
			const id = gf.hashid || gf.id;
			router.post(route("attendance.geofences.toggle", id));
		};
		const deleteLocation = (gf) => {
			if (confirm(`Yakin ingin menghapus lokasi '${gf.name}'?`)) {
				const id = gf.hashid || gf.id;
				router.delete(route("attendance.geofences.destroy", id));
			}
		};
		const submitHours = () => {
			hoursForm.post(route("attendance.settings.hours"), { preserveScroll: true });
		};
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push(ssrRenderComponent(unref(Head), { title: "Pengaturan Geofence GPS & Jam Kerja Presensi" }, null, _parent));
			_push(ssrRenderComponent(_sfc_main$1, null, {
				header: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`<div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4"${_scopeId}><div${_scopeId}><h2 class="text-xl font-bold text-slate-800 flex items-center gap-2"${_scopeId}><span class="p-2 bg-indigo-50 text-indigo-600 rounded-lg"${_scopeId}>📍</span> Pengaturan Radius Geofence &amp; Jam Presensi </h2><p class="text-xs text-slate-500 mt-1"${_scopeId}> Konfigurasikan titik koordinat GPS radius sekolah, toleransi keterlambatan, dan jam shift absensi harian. </p></div><div class="flex items-center gap-2"${_scopeId}><button class="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-700 transition-colors shadow-sm flex items-center gap-2"${_scopeId}><span${_scopeId}>+</span> Tambah Titik Lokasi </button></div></div>`);
					else return [createVNode("div", { class: "flex flex-col md:flex-row md:items-center md:justify-between gap-4" }, [createVNode("div", null, [createVNode("h2", { class: "text-xl font-bold text-slate-800 flex items-center gap-2" }, [createVNode("span", { class: "p-2 bg-indigo-50 text-indigo-600 rounded-lg" }, "📍"), createTextVNode(" Pengaturan Radius Geofence & Jam Presensi ")]), createVNode("p", { class: "text-xs text-slate-500 mt-1" }, " Konfigurasikan titik koordinat GPS radius sekolah, toleransi keterlambatan, dan jam shift absensi harian. ")]), createVNode("div", { class: "flex items-center gap-2" }, [createVNode("button", {
						onClick: openCreateModal,
						class: "px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-700 transition-colors shadow-sm flex items-center gap-2"
					}, [createVNode("span", null, "+"), createTextVNode(" Tambah Titik Lokasi ")])])])];
				}),
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(`<div class="space-y-6"${_scopeId}>`);
						if (_ctx.$page.props.flash?.success) _push(`<div class="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-sm flex items-center gap-2"${_scopeId}><span${_scopeId}>✓</span> ${ssrInterpolate(_ctx.$page.props.flash.success)}</div>`);
						else _push(`<!---->`);
						if (_ctx.$page.props.errors?.error) _push(`<div class="p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-sm flex items-center gap-2"${_scopeId}><span${_scopeId}>⚠️</span> ${ssrInterpolate(_ctx.$page.props.errors.error)}</div>`);
						else _push(`<!---->`);
						_push(`<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"${_scopeId}><div class="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center gap-4"${_scopeId}><div class="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-xl font-bold"${_scopeId}> 📍 </div><div${_scopeId}><div class="text-2xl font-black text-slate-800"${_scopeId}>${ssrInterpolate(__props.stats.total_locations)}</div><div class="text-xs font-medium text-slate-500"${_scopeId}>Titik Geofence Terdaftar</div></div></div><div class="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center gap-4"${_scopeId}><div class="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-xl font-bold"${_scopeId}> 🟢 </div><div${_scopeId}><div class="text-sm font-bold text-slate-800 truncate max-w-[150px]"${_scopeId}>${ssrInterpolate(__props.stats.active_location_name)}</div><div class="text-xs font-medium text-emerald-600"${_scopeId}>Geofence Utama Aktif</div></div></div><div class="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center gap-4"${_scopeId}><div class="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center text-xl font-bold"${_scopeId}> 📱 </div><div${_scopeId}><div class="text-2xl font-black text-purple-700"${_scopeId}>${ssrInterpolate(__props.stats.today_gps_count)}</div><div class="text-xs font-medium text-slate-500"${_scopeId}>Presensi GPS Hari Ini</div></div></div><div class="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center gap-4"${_scopeId}><div class="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center text-xl font-bold"${_scopeId}> ⏰ </div><div${_scopeId}><div class="text-sm font-bold text-slate-800"${_scopeId}>${ssrInterpolate(__props.activeGeofence?.check_in_end ? __props.activeGeofence.check_in_end.slice(0, 5) : "07:15")} WIB</div><div class="text-xs font-medium text-amber-600"${_scopeId}>Batas Masuk Tepat Waktu</div></div></div></div><div class="flex border-b border-slate-200"${_scopeId}><button class="${ssrRenderClass(["px-5 py-3 text-sm font-bold flex items-center gap-2 border-b-2 transition-all", activeTab.value === "locations" ? "border-indigo-600 text-indigo-600 bg-indigo-50/40 rounded-t-xl" : "border-transparent text-slate-500 hover:text-slate-800"])}"${_scopeId}><span${_scopeId}>🧭</span> Lokasi &amp; Radius Geofence (${ssrInterpolate(__props.geofences.length)}) </button><button class="${ssrRenderClass(["px-5 py-3 text-sm font-bold flex items-center gap-2 border-b-2 transition-all", activeTab.value === "hours" ? "border-indigo-600 text-indigo-600 bg-indigo-50/40 rounded-t-xl" : "border-transparent text-slate-500 hover:text-slate-800"])}"${_scopeId}><span${_scopeId}>⏱️</span> Jam Kerja &amp; Toleransi Keterlambatan </button></div>`);
						if (activeTab.value === "locations") {
							_push(`<div class="space-y-6"${_scopeId}>`);
							if (__props.activeGeofence) _push(`<div class="bg-gradient-to-r from-slate-900 to-indigo-950 p-6 rounded-3xl text-white shadow-lg"${_scopeId}><div class="flex flex-col lg:flex-row items-center justify-between gap-6"${_scopeId}><div class="space-y-3 flex-1"${_scopeId}><div class="flex items-center gap-2"${_scopeId}><span class="px-2.5 py-1 bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-bold rounded-full"${_scopeId}> ● LOKASI AKTIF </span><span class="text-xs text-slate-400"${_scopeId}>ID: #${ssrInterpolate(__props.activeGeofence.id)}</span></div><h3 class="text-2xl font-black text-white tracking-tight"${_scopeId}>${ssrInterpolate(__props.activeGeofence.name)}</h3><p class="text-xs text-slate-300"${_scopeId}>${ssrInterpolate(__props.activeGeofence.address || "Alamat belum dilengkapi")}</p><div class="flex flex-wrap gap-4 pt-2 text-xs"${_scopeId}><div class="bg-white/10 px-3 py-1.5 rounded-lg border border-white/10"${_scopeId}><span class="text-slate-400 block"${_scopeId}>Latitude</span><span class="font-mono font-bold text-white"${_scopeId}>${ssrInterpolate(__props.activeGeofence.latitude)}</span></div><div class="bg-white/10 px-3 py-1.5 rounded-lg border border-white/10"${_scopeId}><span class="text-slate-400 block"${_scopeId}>Longitude</span><span class="font-mono font-bold text-white"${_scopeId}>${ssrInterpolate(__props.activeGeofence.longitude)}</span></div><div class="bg-indigo-500/30 px-3 py-1.5 rounded-lg border border-indigo-400/30"${_scopeId}><span class="text-indigo-200 block"${_scopeId}>Radius Kehadiran</span><span class="font-bold text-white text-sm"${_scopeId}>${ssrInterpolate(__props.activeGeofence.radius_meters)} Meter</span></div></div></div><div class="relative w-44 h-44 shrink-0 flex items-center justify-center"${_scopeId}><div class="absolute inset-0 rounded-full border border-dashed border-indigo-400/30 animate-spin" style="${ssrRenderStyle({ "animation-duration": "20s" })}"${_scopeId}></div><div class="absolute w-32 h-32 rounded-full border border-indigo-500/40 bg-indigo-600/10"${_scopeId}></div><div class="absolute w-20 h-20 rounded-full border border-emerald-500/50 bg-emerald-500/20"${_scopeId}></div><div class="w-8 h-8 rounded-full bg-emerald-500 shadow-lg shadow-emerald-500/50 flex items-center justify-center text-white text-xs font-black z-10"${_scopeId}> 🏫 </div><div class="absolute -bottom-2 bg-slate-900/90 px-2.5 py-0.5 rounded-full text-[10px] text-indigo-300 font-bold border border-indigo-500/30"${_scopeId}> Radius: ${ssrInterpolate(__props.activeGeofence.radius_meters)}m </div></div></div></div>`);
							else _push(`<!---->`);
							_push(`<div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden"${_scopeId}><div class="px-6 py-4 border-b border-slate-100 flex items-center justify-between"${_scopeId}><h4 class="font-bold text-slate-800 text-sm"${_scopeId}>Daftar Titik Geofence Sekolah</h4><span class="text-xs text-slate-500"${_scopeId}>${ssrInterpolate(__props.geofences.length)} lokasi terdaftar</span></div><div class="overflow-x-auto"${_scopeId}><table class="w-full text-left text-xs text-slate-600"${_scopeId}><thead class="bg-slate-50 text-slate-700 font-bold uppercase text-[10px] tracking-wider border-b border-slate-100"${_scopeId}><tr${_scopeId}><th class="px-6 py-3"${_scopeId}>Nama Lokasi &amp; Alamat</th><th class="px-6 py-3"${_scopeId}>Koordinat GPS</th><th class="px-6 py-3"${_scopeId}>Radius Sekolah</th><th class="px-6 py-3 text-center"${_scopeId}>Status Keaktifan</th><th class="px-6 py-3 text-right"${_scopeId}>Aksi</th></tr></thead><tbody class="divide-y divide-slate-100"${_scopeId}><!--[-->`);
							ssrRenderList(__props.geofences, (gf) => {
								_push(`<tr class="hover:bg-slate-50/70 transition-colors"${_scopeId}><td class="px-6 py-4"${_scopeId}><div class="font-bold text-slate-800 text-sm flex items-center gap-2"${_scopeId}><span${_scopeId}>🏫</span> ${ssrInterpolate(gf.name)}</div><div class="text-[11px] text-slate-400 mt-0.5"${_scopeId}>${ssrInterpolate(gf.address || "-")}</div></td><td class="px-6 py-4 font-mono text-slate-600"${_scopeId}><div${_scopeId}>Lat: ${ssrInterpolate(gf.latitude)}</div><div${_scopeId}>Lng: ${ssrInterpolate(gf.longitude)}</div></td><td class="px-6 py-4"${_scopeId}><span class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100"${_scopeId}> 🎯 ${ssrInterpolate(gf.radius_meters)} meter </span></td><td class="px-6 py-4 text-center"${_scopeId}><button class="${ssrRenderClass(["px-3 py-1 rounded-full text-xs font-bold transition-all shadow-xs", gf.is_active ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200" : "bg-slate-100 text-slate-500 hover:bg-slate-200"])}"${_scopeId}>${ssrInterpolate(gf.is_active ? "● Aktif (Utama)" : "○ Nonaktif")}</button></td><td class="px-6 py-4 text-right space-x-2"${_scopeId}><button class="px-2.5 py-1 text-xs font-semibold text-slate-600 bg-slate-100 rounded-md hover:bg-slate-200 transition-colors"${_scopeId}> Edit </button>`);
								if (!gf.is_active) _push(`<button class="px-2.5 py-1 text-xs font-semibold text-rose-600 bg-rose-50 rounded-md hover:bg-rose-100 transition-colors"${_scopeId}> Hapus </button>`);
								else _push(`<!---->`);
								_push(`</td></tr>`);
							});
							_push(`<!--]--></tbody></table></div></div></div>`);
						} else _push(`<!---->`);
						if (activeTab.value === "hours") {
							_push(`<div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6"${_scopeId}><div class="border-b border-slate-100 pb-4"${_scopeId}><h3 class="text-base font-bold text-slate-800"${_scopeId}>Konfigurasi Jam Operasional &amp; Batas Presensi</h3><p class="text-xs text-slate-500 mt-1"${_scopeId}> Sistem secara otomatis mengklasifikasikan presensi sebagai &#39;Hadir Tepat Waktu&#39; atau &#39;Terlambat&#39; berdasarkan batasan ini. </p></div><form class="space-y-6"${_scopeId}><div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"${_scopeId}><div class="space-y-2"${_scopeId}><label class="block text-xs font-bold text-slate-700 uppercase tracking-wider"${_scopeId}> Jam Buka Presensi Masuk </label><input${ssrRenderAttr("value", unref(hoursForm).check_in_start)} type="time" step="1" class="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-hidden" required${_scopeId}><p class="text-[11px] text-slate-400"${_scopeId}>Jam paling awal siswa/guru dapat merekam presensi masuk.</p></div><div class="space-y-2"${_scopeId}><label class="block text-xs font-bold text-amber-700 uppercase tracking-wider"${_scopeId}> Batas Tepat Waktu (Batas Hadir) </label><input${ssrRenderAttr("value", unref(hoursForm).check_in_end)} type="time" step="1" class="w-full px-3 py-2 border border-amber-300 bg-amber-50/30 rounded-xl text-sm focus:ring-2 focus:ring-amber-500 focus:outline-hidden font-bold text-amber-900" required${_scopeId}><p class="text-[11px] text-slate-400"${_scopeId}>Presensi setelah jam ini akan otomatis berstatus <strong${_scopeId}>Terlambat</strong>.</p></div><div class="space-y-2"${_scopeId}><label class="block text-xs font-bold text-slate-700 uppercase tracking-wider"${_scopeId}> Toleransi Keterlambatan (Menit) </label><div class="flex items-center gap-2"${_scopeId}><input${ssrRenderAttr("value", unref(hoursForm).late_tolerance_minutes)} type="number" min="0" max="120" class="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-hidden" required${_scopeId}><span class="text-xs text-slate-500 font-bold shrink-0"${_scopeId}>Menit</span></div><p class="text-[11px] text-slate-400"${_scopeId}>Masa dispensasi keterlambatan sebelum tercatat sebagai pelanggaran.</p></div><div class="space-y-2"${_scopeId}><label class="block text-xs font-bold text-slate-700 uppercase tracking-wider"${_scopeId}> Jam Buka Presensi Pulang </label><input${ssrRenderAttr("value", unref(hoursForm).check_out_start)} type="time" step="1" class="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-hidden" required${_scopeId}><p class="text-[11px] text-slate-400"${_scopeId}>Jam tap pulang tidak diterima sebelum waktu ini.</p></div><div class="space-y-2"${_scopeId}><label class="block text-xs font-bold text-slate-700 uppercase tracking-wider"${_scopeId}> Jam Tutup Presensi Pulang </label><input${ssrRenderAttr("value", unref(hoursForm).check_out_end)} type="time" step="1" class="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-hidden" required${_scopeId}><p class="text-[11px] text-slate-400"${_scopeId}>Batas akhir tap pulang sore hari.</p></div></div><div class="space-y-3 pt-4 border-t border-slate-100"${_scopeId}><label class="block text-xs font-bold text-slate-700 uppercase tracking-wider"${_scopeId}> Hari Kerja Operasional Presensi </label><div class="flex flex-wrap gap-2"${_scopeId}><!--[-->`);
							ssrRenderList(dayOptions, (day) => {
								_push(`<button type="button" class="${ssrRenderClass(["px-4 py-2 rounded-xl text-xs font-bold border transition-all", unref(hoursForm).work_days.includes(day) ? "bg-indigo-600 text-white border-indigo-600 shadow-xs" : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"])}"${_scopeId}>${ssrInterpolate(day)}</button>`);
							});
							_push(`<!--]--></div></div><div class="flex justify-end pt-4"${_scopeId}><button type="submit"${ssrIncludeBooleanAttr(unref(hoursForm).processing) ? " disabled" : ""} class="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold shadow-sm transition-all disabled:opacity-50"${_scopeId}>${ssrInterpolate(unref(hoursForm).processing ? "Menyimpan..." : "Simpan Pengaturan Jam Kerja")}</button></div></form></div>`);
						} else _push(`<!---->`);
						_push(`</div>`);
						if (isModalOpen.value) {
							_push(`<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"${_scopeId}><div class="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-150"${_scopeId}><div class="flex items-center justify-between border-b border-slate-100 pb-3"${_scopeId}><h3 class="font-bold text-slate-800 text-base flex items-center gap-2"${_scopeId}><span${_scopeId}>📍</span> ${ssrInterpolate(isEditing.value ? "Edit Lokasi Geofence" : "Tambah Lokasi Geofence Baru")}</h3><button class="text-slate-400 hover:text-slate-600 text-lg"${_scopeId}>✕</button></div><form class="space-y-4"${_scopeId}><div${_scopeId}><label class="block text-xs font-bold text-slate-700 mb-1"${_scopeId}>Nama Lokasi / Kampus</label><input${ssrRenderAttr("value", unref(locationForm).name)} type="text" class="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-hidden" placeholder="Contoh: Kampus Utama SMK Informatika" required${_scopeId}></div><div${_scopeId}><label class="block text-xs font-bold text-slate-700 mb-1"${_scopeId}>Alamat Lengkap</label><textarea rows="2" class="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-hidden" placeholder="Contoh: Jl. Pendidikan No. 45, Jakarta Selatan"${_scopeId}>${ssrInterpolate(unref(locationForm).address)}</textarea></div><div class="p-3 bg-slate-50 border border-slate-200 rounded-2xl space-y-2"${_scopeId}><div class="flex items-center justify-between"${_scopeId}><span class="text-xs font-bold text-slate-700"${_scopeId}>Penyelarasan Titik Koordinat</span><button type="button"${ssrIncludeBooleanAttr(gpsLoading.value) ? " disabled" : ""} class="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-xs flex items-center gap-1.5 transition-colors disabled:opacity-50"${_scopeId}><span${_scopeId}>📡</span> ${ssrInterpolate(gpsLoading.value ? "Mencari Satelit..." : "Ambil Koordinat Saya Saat Ini")}</button></div>`);
							if (gpsStatusMessage.value) _push(`<p class="${ssrRenderClass([gpsStatusMessage.value.startsWith("✓") ? "text-emerald-700" : "text-rose-600", "text-[11px] font-medium"])}"${_scopeId}>${ssrInterpolate(gpsStatusMessage.value)}</p>`);
							else _push(`<!---->`);
							_push(`</div><div class="grid grid-cols-2 gap-4"${_scopeId}><div${_scopeId}><label class="block text-xs font-bold text-slate-700 mb-1"${_scopeId}>Latitude</label><input${ssrRenderAttr("value", unref(locationForm).latitude)} type="number" step="any" class="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm font-mono focus:ring-2 focus:ring-indigo-500 focus:outline-hidden" required${_scopeId}></div><div${_scopeId}><label class="block text-xs font-bold text-slate-700 mb-1"${_scopeId}>Longitude</label><input${ssrRenderAttr("value", unref(locationForm).longitude)} type="number" step="any" class="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm font-mono focus:ring-2 focus:ring-indigo-500 focus:outline-hidden" required${_scopeId}></div></div><div${_scopeId}><div class="flex items-center justify-between mb-1"${_scopeId}><label class="text-xs font-bold text-slate-700"${_scopeId}>Radius Jangkauan Presensi</label><span class="text-xs font-extrabold text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-100"${_scopeId}>${ssrInterpolate(unref(locationForm).radius_meters)} Meter </span></div><input${ssrRenderAttr("value", unref(locationForm).radius_meters)} type="range" min="25" max="1000" step="25" class="w-full accent-indigo-600 cursor-pointer"${_scopeId}><div class="flex justify-between text-[10px] text-slate-400 mt-1"${_scopeId}><span${_scopeId}>25 m (Gedung Tunggal)</span><span${_scopeId}>100 m (Standar)</span><span${_scopeId}>500 m (Kampus Luas)</span><span${_scopeId}>1000 m</span></div></div><div class="flex items-center justify-end gap-3 pt-3 border-t border-slate-100"${_scopeId}><button type="button" class="px-4 py-2 border border-slate-300 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-50 transition-colors"${_scopeId}> Batal </button><button type="submit"${ssrIncludeBooleanAttr(unref(locationForm).processing) ? " disabled" : ""} class="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-sm transition-colors disabled:opacity-50"${_scopeId}>${ssrInterpolate(unref(locationForm).processing ? "Menyimpan..." : isEditing.value ? "Simpan Perubahan" : "Tambah Lokasi")}</button></div></form></div></div>`);
						} else _push(`<!---->`);
					} else return [createVNode("div", { class: "space-y-6" }, [
						_ctx.$page.props.flash?.success ? (openBlock(), createBlock("div", {
							key: 0,
							class: "p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-sm flex items-center gap-2"
						}, [createVNode("span", null, "✓"), createTextVNode(" " + toDisplayString(_ctx.$page.props.flash.success), 1)])) : createCommentVNode("", true),
						_ctx.$page.props.errors?.error ? (openBlock(), createBlock("div", {
							key: 1,
							class: "p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-sm flex items-center gap-2"
						}, [createVNode("span", null, "⚠️"), createTextVNode(" " + toDisplayString(_ctx.$page.props.errors.error), 1)])) : createCommentVNode("", true),
						createVNode("div", { class: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" }, [
							createVNode("div", { class: "bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center gap-4" }, [createVNode("div", { class: "w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-xl font-bold" }, " 📍 "), createVNode("div", null, [createVNode("div", { class: "text-2xl font-black text-slate-800" }, toDisplayString(__props.stats.total_locations), 1), createVNode("div", { class: "text-xs font-medium text-slate-500" }, "Titik Geofence Terdaftar")])]),
							createVNode("div", { class: "bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center gap-4" }, [createVNode("div", { class: "w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-xl font-bold" }, " 🟢 "), createVNode("div", null, [createVNode("div", { class: "text-sm font-bold text-slate-800 truncate max-w-[150px]" }, toDisplayString(__props.stats.active_location_name), 1), createVNode("div", { class: "text-xs font-medium text-emerald-600" }, "Geofence Utama Aktif")])]),
							createVNode("div", { class: "bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center gap-4" }, [createVNode("div", { class: "w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center text-xl font-bold" }, " 📱 "), createVNode("div", null, [createVNode("div", { class: "text-2xl font-black text-purple-700" }, toDisplayString(__props.stats.today_gps_count), 1), createVNode("div", { class: "text-xs font-medium text-slate-500" }, "Presensi GPS Hari Ini")])]),
							createVNode("div", { class: "bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center gap-4" }, [createVNode("div", { class: "w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center text-xl font-bold" }, " ⏰ "), createVNode("div", null, [createVNode("div", { class: "text-sm font-bold text-slate-800" }, toDisplayString(__props.activeGeofence?.check_in_end ? __props.activeGeofence.check_in_end.slice(0, 5) : "07:15") + " WIB", 1), createVNode("div", { class: "text-xs font-medium text-amber-600" }, "Batas Masuk Tepat Waktu")])])
						]),
						createVNode("div", { class: "flex border-b border-slate-200" }, [createVNode("button", {
							onClick: ($event) => activeTab.value = "locations",
							class: ["px-5 py-3 text-sm font-bold flex items-center gap-2 border-b-2 transition-all", activeTab.value === "locations" ? "border-indigo-600 text-indigo-600 bg-indigo-50/40 rounded-t-xl" : "border-transparent text-slate-500 hover:text-slate-800"]
						}, [createVNode("span", null, "🧭"), createTextVNode(" Lokasi & Radius Geofence (" + toDisplayString(__props.geofences.length) + ") ", 1)], 10, ["onClick"]), createVNode("button", {
							onClick: ($event) => activeTab.value = "hours",
							class: ["px-5 py-3 text-sm font-bold flex items-center gap-2 border-b-2 transition-all", activeTab.value === "hours" ? "border-indigo-600 text-indigo-600 bg-indigo-50/40 rounded-t-xl" : "border-transparent text-slate-500 hover:text-slate-800"]
						}, [createVNode("span", null, "⏱️"), createTextVNode(" Jam Kerja & Toleransi Keterlambatan ")], 10, ["onClick"])]),
						activeTab.value === "locations" ? (openBlock(), createBlock("div", {
							key: 2,
							class: "space-y-6"
						}, [__props.activeGeofence ? (openBlock(), createBlock("div", {
							key: 0,
							class: "bg-gradient-to-r from-slate-900 to-indigo-950 p-6 rounded-3xl text-white shadow-lg"
						}, [createVNode("div", { class: "flex flex-col lg:flex-row items-center justify-between gap-6" }, [createVNode("div", { class: "space-y-3 flex-1" }, [
							createVNode("div", { class: "flex items-center gap-2" }, [createVNode("span", { class: "px-2.5 py-1 bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-bold rounded-full" }, " ● LOKASI AKTIF "), createVNode("span", { class: "text-xs text-slate-400" }, "ID: #" + toDisplayString(__props.activeGeofence.id), 1)]),
							createVNode("h3", { class: "text-2xl font-black text-white tracking-tight" }, toDisplayString(__props.activeGeofence.name), 1),
							createVNode("p", { class: "text-xs text-slate-300" }, toDisplayString(__props.activeGeofence.address || "Alamat belum dilengkapi"), 1),
							createVNode("div", { class: "flex flex-wrap gap-4 pt-2 text-xs" }, [
								createVNode("div", { class: "bg-white/10 px-3 py-1.5 rounded-lg border border-white/10" }, [createVNode("span", { class: "text-slate-400 block" }, "Latitude"), createVNode("span", { class: "font-mono font-bold text-white" }, toDisplayString(__props.activeGeofence.latitude), 1)]),
								createVNode("div", { class: "bg-white/10 px-3 py-1.5 rounded-lg border border-white/10" }, [createVNode("span", { class: "text-slate-400 block" }, "Longitude"), createVNode("span", { class: "font-mono font-bold text-white" }, toDisplayString(__props.activeGeofence.longitude), 1)]),
								createVNode("div", { class: "bg-indigo-500/30 px-3 py-1.5 rounded-lg border border-indigo-400/30" }, [createVNode("span", { class: "text-indigo-200 block" }, "Radius Kehadiran"), createVNode("span", { class: "font-bold text-white text-sm" }, toDisplayString(__props.activeGeofence.radius_meters) + " Meter", 1)])
							])
						]), createVNode("div", { class: "relative w-44 h-44 shrink-0 flex items-center justify-center" }, [
							createVNode("div", {
								class: "absolute inset-0 rounded-full border border-dashed border-indigo-400/30 animate-spin",
								style: { "animation-duration": "20s" }
							}),
							createVNode("div", { class: "absolute w-32 h-32 rounded-full border border-indigo-500/40 bg-indigo-600/10" }),
							createVNode("div", { class: "absolute w-20 h-20 rounded-full border border-emerald-500/50 bg-emerald-500/20" }),
							createVNode("div", { class: "w-8 h-8 rounded-full bg-emerald-500 shadow-lg shadow-emerald-500/50 flex items-center justify-center text-white text-xs font-black z-10" }, " 🏫 "),
							createVNode("div", { class: "absolute -bottom-2 bg-slate-900/90 px-2.5 py-0.5 rounded-full text-[10px] text-indigo-300 font-bold border border-indigo-500/30" }, " Radius: " + toDisplayString(__props.activeGeofence.radius_meters) + "m ", 1)
						])])])) : createCommentVNode("", true), createVNode("div", { class: "bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden" }, [createVNode("div", { class: "px-6 py-4 border-b border-slate-100 flex items-center justify-between" }, [createVNode("h4", { class: "font-bold text-slate-800 text-sm" }, "Daftar Titik Geofence Sekolah"), createVNode("span", { class: "text-xs text-slate-500" }, toDisplayString(__props.geofences.length) + " lokasi terdaftar", 1)]), createVNode("div", { class: "overflow-x-auto" }, [createVNode("table", { class: "w-full text-left text-xs text-slate-600" }, [createVNode("thead", { class: "bg-slate-50 text-slate-700 font-bold uppercase text-[10px] tracking-wider border-b border-slate-100" }, [createVNode("tr", null, [
							createVNode("th", { class: "px-6 py-3" }, "Nama Lokasi & Alamat"),
							createVNode("th", { class: "px-6 py-3" }, "Koordinat GPS"),
							createVNode("th", { class: "px-6 py-3" }, "Radius Sekolah"),
							createVNode("th", { class: "px-6 py-3 text-center" }, "Status Keaktifan"),
							createVNode("th", { class: "px-6 py-3 text-right" }, "Aksi")
						])]), createVNode("tbody", { class: "divide-y divide-slate-100" }, [(openBlock(true), createBlock(Fragment, null, renderList(__props.geofences, (gf) => {
							return openBlock(), createBlock("tr", {
								key: gf.id,
								class: "hover:bg-slate-50/70 transition-colors"
							}, [
								createVNode("td", { class: "px-6 py-4" }, [createVNode("div", { class: "font-bold text-slate-800 text-sm flex items-center gap-2" }, [createVNode("span", null, "🏫"), createTextVNode(" " + toDisplayString(gf.name), 1)]), createVNode("div", { class: "text-[11px] text-slate-400 mt-0.5" }, toDisplayString(gf.address || "-"), 1)]),
								createVNode("td", { class: "px-6 py-4 font-mono text-slate-600" }, [createVNode("div", null, "Lat: " + toDisplayString(gf.latitude), 1), createVNode("div", null, "Lng: " + toDisplayString(gf.longitude), 1)]),
								createVNode("td", { class: "px-6 py-4" }, [createVNode("span", { class: "inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100" }, " 🎯 " + toDisplayString(gf.radius_meters) + " meter ", 1)]),
								createVNode("td", { class: "px-6 py-4 text-center" }, [createVNode("button", {
									onClick: ($event) => toggleStatus(gf),
									class: ["px-3 py-1 rounded-full text-xs font-bold transition-all shadow-xs", gf.is_active ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200" : "bg-slate-100 text-slate-500 hover:bg-slate-200"]
								}, toDisplayString(gf.is_active ? "● Aktif (Utama)" : "○ Nonaktif"), 11, ["onClick"])]),
								createVNode("td", { class: "px-6 py-4 text-right space-x-2" }, [createVNode("button", {
									onClick: ($event) => openEditModal(gf),
									class: "px-2.5 py-1 text-xs font-semibold text-slate-600 bg-slate-100 rounded-md hover:bg-slate-200 transition-colors"
								}, " Edit ", 8, ["onClick"]), !gf.is_active ? (openBlock(), createBlock("button", {
									key: 0,
									onClick: ($event) => deleteLocation(gf),
									class: "px-2.5 py-1 text-xs font-semibold text-rose-600 bg-rose-50 rounded-md hover:bg-rose-100 transition-colors"
								}, " Hapus ", 8, ["onClick"])) : createCommentVNode("", true)])
							]);
						}), 128))])])])])])) : createCommentVNode("", true),
						activeTab.value === "hours" ? (openBlock(), createBlock("div", {
							key: 3,
							class: "bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6"
						}, [createVNode("div", { class: "border-b border-slate-100 pb-4" }, [createVNode("h3", { class: "text-base font-bold text-slate-800" }, "Konfigurasi Jam Operasional & Batas Presensi"), createVNode("p", { class: "text-xs text-slate-500 mt-1" }, " Sistem secara otomatis mengklasifikasikan presensi sebagai 'Hadir Tepat Waktu' atau 'Terlambat' berdasarkan batasan ini. ")]), createVNode("form", {
							onSubmit: withModifiers(submitHours, ["prevent"]),
							class: "space-y-6"
						}, [
							createVNode("div", { class: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" }, [
								createVNode("div", { class: "space-y-2" }, [
									createVNode("label", { class: "block text-xs font-bold text-slate-700 uppercase tracking-wider" }, " Jam Buka Presensi Masuk "),
									withDirectives(createVNode("input", {
										"onUpdate:modelValue": ($event) => unref(hoursForm).check_in_start = $event,
										type: "time",
										step: "1",
										class: "w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-hidden",
										required: ""
									}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(hoursForm).check_in_start]]),
									createVNode("p", { class: "text-[11px] text-slate-400" }, "Jam paling awal siswa/guru dapat merekam presensi masuk.")
								]),
								createVNode("div", { class: "space-y-2" }, [
									createVNode("label", { class: "block text-xs font-bold text-amber-700 uppercase tracking-wider" }, " Batas Tepat Waktu (Batas Hadir) "),
									withDirectives(createVNode("input", {
										"onUpdate:modelValue": ($event) => unref(hoursForm).check_in_end = $event,
										type: "time",
										step: "1",
										class: "w-full px-3 py-2 border border-amber-300 bg-amber-50/30 rounded-xl text-sm focus:ring-2 focus:ring-amber-500 focus:outline-hidden font-bold text-amber-900",
										required: ""
									}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(hoursForm).check_in_end]]),
									createVNode("p", { class: "text-[11px] text-slate-400" }, [
										createTextVNode("Presensi setelah jam ini akan otomatis berstatus "),
										createVNode("strong", null, "Terlambat"),
										createTextVNode(".")
									])
								]),
								createVNode("div", { class: "space-y-2" }, [
									createVNode("label", { class: "block text-xs font-bold text-slate-700 uppercase tracking-wider" }, " Toleransi Keterlambatan (Menit) "),
									createVNode("div", { class: "flex items-center gap-2" }, [withDirectives(createVNode("input", {
										"onUpdate:modelValue": ($event) => unref(hoursForm).late_tolerance_minutes = $event,
										type: "number",
										min: "0",
										max: "120",
										class: "w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-hidden",
										required: ""
									}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(hoursForm).late_tolerance_minutes]]), createVNode("span", { class: "text-xs text-slate-500 font-bold shrink-0" }, "Menit")]),
									createVNode("p", { class: "text-[11px] text-slate-400" }, "Masa dispensasi keterlambatan sebelum tercatat sebagai pelanggaran.")
								]),
								createVNode("div", { class: "space-y-2" }, [
									createVNode("label", { class: "block text-xs font-bold text-slate-700 uppercase tracking-wider" }, " Jam Buka Presensi Pulang "),
									withDirectives(createVNode("input", {
										"onUpdate:modelValue": ($event) => unref(hoursForm).check_out_start = $event,
										type: "time",
										step: "1",
										class: "w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-hidden",
										required: ""
									}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(hoursForm).check_out_start]]),
									createVNode("p", { class: "text-[11px] text-slate-400" }, "Jam tap pulang tidak diterima sebelum waktu ini.")
								]),
								createVNode("div", { class: "space-y-2" }, [
									createVNode("label", { class: "block text-xs font-bold text-slate-700 uppercase tracking-wider" }, " Jam Tutup Presensi Pulang "),
									withDirectives(createVNode("input", {
										"onUpdate:modelValue": ($event) => unref(hoursForm).check_out_end = $event,
										type: "time",
										step: "1",
										class: "w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-hidden",
										required: ""
									}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(hoursForm).check_out_end]]),
									createVNode("p", { class: "text-[11px] text-slate-400" }, "Batas akhir tap pulang sore hari.")
								])
							]),
							createVNode("div", { class: "space-y-3 pt-4 border-t border-slate-100" }, [createVNode("label", { class: "block text-xs font-bold text-slate-700 uppercase tracking-wider" }, " Hari Kerja Operasional Presensi "), createVNode("div", { class: "flex flex-wrap gap-2" }, [(openBlock(), createBlock(Fragment, null, renderList(dayOptions, (day) => {
								return createVNode("button", {
									key: day,
									type: "button",
									onClick: ($event) => toggleWorkDay(day),
									class: ["px-4 py-2 rounded-xl text-xs font-bold border transition-all", unref(hoursForm).work_days.includes(day) ? "bg-indigo-600 text-white border-indigo-600 shadow-xs" : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"]
								}, toDisplayString(day), 11, ["onClick"]);
							}), 64))])]),
							createVNode("div", { class: "flex justify-end pt-4" }, [createVNode("button", {
								type: "submit",
								disabled: unref(hoursForm).processing,
								class: "px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold shadow-sm transition-all disabled:opacity-50"
							}, toDisplayString(unref(hoursForm).processing ? "Menyimpan..." : "Simpan Pengaturan Jam Kerja"), 9, ["disabled"])])
						], 32)])) : createCommentVNode("", true)
					]), isModalOpen.value ? (openBlock(), createBlock("div", {
						key: 0,
						class: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
					}, [createVNode("div", { class: "bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-150" }, [createVNode("div", { class: "flex items-center justify-between border-b border-slate-100 pb-3" }, [createVNode("h3", { class: "font-bold text-slate-800 text-base flex items-center gap-2" }, [createVNode("span", null, "📍"), createTextVNode(" " + toDisplayString(isEditing.value ? "Edit Lokasi Geofence" : "Tambah Lokasi Geofence Baru"), 1)]), createVNode("button", {
						onClick: closeModal,
						class: "text-slate-400 hover:text-slate-600 text-lg"
					}, "✕")]), createVNode("form", {
						onSubmit: withModifiers(submitLocation, ["prevent"]),
						class: "space-y-4"
					}, [
						createVNode("div", null, [createVNode("label", { class: "block text-xs font-bold text-slate-700 mb-1" }, "Nama Lokasi / Kampus"), withDirectives(createVNode("input", {
							"onUpdate:modelValue": ($event) => unref(locationForm).name = $event,
							type: "text",
							class: "w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-hidden",
							placeholder: "Contoh: Kampus Utama SMK Informatika",
							required: ""
						}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(locationForm).name]])]),
						createVNode("div", null, [createVNode("label", { class: "block text-xs font-bold text-slate-700 mb-1" }, "Alamat Lengkap"), withDirectives(createVNode("textarea", {
							"onUpdate:modelValue": ($event) => unref(locationForm).address = $event,
							rows: "2",
							class: "w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-hidden",
							placeholder: "Contoh: Jl. Pendidikan No. 45, Jakarta Selatan"
						}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(locationForm).address]])]),
						createVNode("div", { class: "p-3 bg-slate-50 border border-slate-200 rounded-2xl space-y-2" }, [createVNode("div", { class: "flex items-center justify-between" }, [createVNode("span", { class: "text-xs font-bold text-slate-700" }, "Penyelarasan Titik Koordinat"), createVNode("button", {
							type: "button",
							onClick: getCurrentBrowserLocation,
							disabled: gpsLoading.value,
							class: "px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-xs flex items-center gap-1.5 transition-colors disabled:opacity-50"
						}, [createVNode("span", null, "📡"), createTextVNode(" " + toDisplayString(gpsLoading.value ? "Mencari Satelit..." : "Ambil Koordinat Saya Saat Ini"), 1)], 8, ["disabled"])]), gpsStatusMessage.value ? (openBlock(), createBlock("p", {
							key: 0,
							class: ["text-[11px] font-medium", gpsStatusMessage.value.startsWith("✓") ? "text-emerald-700" : "text-rose-600"]
						}, toDisplayString(gpsStatusMessage.value), 3)) : createCommentVNode("", true)]),
						createVNode("div", { class: "grid grid-cols-2 gap-4" }, [createVNode("div", null, [createVNode("label", { class: "block text-xs font-bold text-slate-700 mb-1" }, "Latitude"), withDirectives(createVNode("input", {
							"onUpdate:modelValue": ($event) => unref(locationForm).latitude = $event,
							type: "number",
							step: "any",
							class: "w-full px-3 py-2 border border-slate-300 rounded-xl text-sm font-mono focus:ring-2 focus:ring-indigo-500 focus:outline-hidden",
							required: ""
						}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(locationForm).latitude]])]), createVNode("div", null, [createVNode("label", { class: "block text-xs font-bold text-slate-700 mb-1" }, "Longitude"), withDirectives(createVNode("input", {
							"onUpdate:modelValue": ($event) => unref(locationForm).longitude = $event,
							type: "number",
							step: "any",
							class: "w-full px-3 py-2 border border-slate-300 rounded-xl text-sm font-mono focus:ring-2 focus:ring-indigo-500 focus:outline-hidden",
							required: ""
						}, null, 8, ["onUpdate:modelValue"]), [[vModelText, unref(locationForm).longitude]])])]),
						createVNode("div", null, [
							createVNode("div", { class: "flex items-center justify-between mb-1" }, [createVNode("label", { class: "text-xs font-bold text-slate-700" }, "Radius Jangkauan Presensi"), createVNode("span", { class: "text-xs font-extrabold text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-100" }, toDisplayString(unref(locationForm).radius_meters) + " Meter ", 1)]),
							withDirectives(createVNode("input", {
								"onUpdate:modelValue": ($event) => unref(locationForm).radius_meters = $event,
								type: "range",
								min: "25",
								max: "1000",
								step: "25",
								class: "w-full accent-indigo-600 cursor-pointer"
							}, null, 8, ["onUpdate:modelValue"]), [[
								vModelText,
								unref(locationForm).radius_meters,
								void 0,
								{ number: true }
							]]),
							createVNode("div", { class: "flex justify-between text-[10px] text-slate-400 mt-1" }, [
								createVNode("span", null, "25 m (Gedung Tunggal)"),
								createVNode("span", null, "100 m (Standar)"),
								createVNode("span", null, "500 m (Kampus Luas)"),
								createVNode("span", null, "1000 m")
							])
						]),
						createVNode("div", { class: "flex items-center justify-end gap-3 pt-3 border-t border-slate-100" }, [createVNode("button", {
							type: "button",
							onClick: closeModal,
							class: "px-4 py-2 border border-slate-300 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-50 transition-colors"
						}, " Batal "), createVNode("button", {
							type: "submit",
							disabled: unref(locationForm).processing,
							class: "px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-sm transition-colors disabled:opacity-50"
						}, toDisplayString(unref(locationForm).processing ? "Menyimpan..." : isEditing.value ? "Simpan Perubahan" : "Tambah Lokasi"), 9, ["disabled"])])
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
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Attendance/Settings.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
