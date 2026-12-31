<script setup>
import { Head, Link, useForm } from '@inertiajs/vue3';
import { ref, onMounted, onUnmounted } from 'vue';
import Sidebar from '@/Components/Sidebar.vue';

const props = defineProps({
    geofence: Object,
    attendanceToday: Object,
    user: Object,
});

const videoRef = ref(null);
const canvasRef = ref(null);
const streamActive = ref(false);
const userCoords = ref({ lat: null, lng: null, accuracy: null });
const distanceMeters = ref(null);
const isWithinRadius = ref(false);
const locating = ref(true);
const locationError = ref(null);
const capturedImage = ref(null);

const form = useForm({
    latitude: null,
    longitude: null,
    photo: null,
});

// Hitung jarak Haversine di client untuk feedback instan
const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371000;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
};

const getLocation = () => {
    locationError.value = null;

    if (!props.geofence?.is_configured) {
        locating.value = false;
        isWithinRadius.value = false;
        distanceMeters.value = null;
        form.latitude = '';
        form.longitude = '';
        locationError.value = 'Titik koordinat geofence sekolah belum diatur oleh Admin. Hubungi operator sekolah.';
        return;
    }

    locating.value = true;

    if (!navigator.geolocation) {
        locationError.value = 'Perangkat Anda tidak mendukung geolokasi GPS.';
        isWithinRadius.value = false;
        locating.value = false;
        return;
    }

    navigator.geolocation.getCurrentPosition(
        (position) => {
            const lat = position.coords.latitude;
            const lng = position.coords.longitude;
            userCoords.value = {
                lat,
                lng,
                accuracy: Math.round(position.coords.accuracy),
            };

            form.latitude = lat;
            form.longitude = lng;

            const dist = calculateDistance(lat, lng, props.geofence.latitude, props.geofence.longitude);
            distanceMeters.value = Math.round(dist);
            isWithinRadius.value = dist <= props.geofence.radius_meters;
            locating.value = false;
        },
        (error) => {
            locating.value = false;
            userCoords.value = null;
            form.latitude = '';
            form.longitude = '';
            distanceMeters.value = null;
            isWithinRadius.value = false;

            if (error?.code === 1) {
                locationError.value = 'Izin akses lokasi GPS ditolak. Aktifkan izin lokasi browser lalu tekan Segarkan GPS.';
            } else if (error?.code === 2) {
                locationError.value = 'Sinyal lokasi GPS tidak tersedia. Pastikan GPS perangkat dalam keadaan aktif.';
            } else {
                locationError.value = 'Gagal mendeteksi koordinat GPS tepat waktu. Silakan tekan Segarkan GPS.';
            }
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
};

const startCamera = async () => {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
        });
        if (videoRef.value) {
            videoRef.value.srcObject = stream;
            streamActive.value = true;
        }
    } catch (err) {
        console.warn('Camera access error or no webcam available:', err);
    }
};

const stopCamera = () => {
    if (videoRef.value && videoRef.value.srcObject) {
        const tracks = videoRef.value.srcObject.getTracks();
        tracks.forEach(track => track.stop());
    }
};

const capturePhoto = () => {
    if (!videoRef.value || !canvasRef.value) return;

    const canvas = canvasRef.value;
    const video = videoRef.value;
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;

    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    capturedImage.value = canvas.toDataURL('image/jpeg', 0.85);
    form.photo = capturedImage.value;
};

const submitAttendance = () => {
    if (streamActive.value && !capturedImage.value) {
        capturePhoto();
    }
    form.post(route('attendance.gps.store'));
};

onMounted(() => {
    getLocation();
    startCamera();
});

onUnmounted(() => {
    stopCamera();
});
</script>

<template>
    <Head title="Presensi Cerdas GPS & AI Wajah" />

    <div class="min-h-screen bg-slate-50 font-sans text-slate-800 flex">
        <Sidebar v-if="!$page.props.auth?.user?.isStudent" sectionTitle="Operasional Sekolah" />

        <div :class="['flex-1 flex flex-col min-w-0', !$page.props.auth?.user?.isStudent ? 'lg:pl-64 pt-14 lg:pt-0' : '', $page.props.auth?.user?.isTeacher ? 'pb-20 lg:pb-0' : '']">
            <!-- Top Header Bar -->
            <header :class="['h-auto min-h-16 py-3 border-b border-slate-200 bg-white sticky z-20 lg:z-30 px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 shadow-sm', !$page.props.auth?.user?.isStudent ? 'top-14 lg:top-0' : 'top-0']">
                <div class="flex items-center gap-3 min-w-0">
                    <Link
                        v-if="$page.props.auth?.user?.isStudent"
                        :href="route('dashboard')"
                        class="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition text-xs font-semibold flex items-center gap-1.5 shrink-0"
                    >
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                        Dashboard
                    </Link>
                    <div class="p-2 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100 shrink-0">
                        <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                    </div>
                    <div class="min-w-0">
                        <h1 class="font-bold text-base sm:text-lg text-slate-900 leading-tight truncate">
                            Presensi Cerdas GPS &amp; AI Wajah
                        </h1>
                        <p class="text-xs text-slate-500 hidden sm:block truncate">
                            Verifikasi kehadiran mandiri berbasis radius geofence sekolah dan swafoto kamera
                        </p>
                    </div>
                </div>

                <div class="flex items-center gap-2 shrink-0">
                    <button
                        type="button"
                        @click="getLocation"
                        class="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-xs font-semibold transition inline-flex items-center gap-1.5"
                    >
                        <svg class="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                        <span>Segarkan GPS</span>
                    </button>
                </div>
            </header>

            <main class="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
                <div class="max-w-md mx-auto space-y-4">
                    <!-- Status Presensi Hari Ini (Jika Sudah Absen) -->
                    <div
                        v-if="attendanceToday"
                        class="rounded-2xl bg-emerald-50 p-4 border border-emerald-200 shadow-sm flex items-center justify-between"
                    >
                        <div>
                            <span class="text-xs text-emerald-700 font-bold uppercase tracking-wider block">Sudah Presensi Hari Ini</span>
                            <span class="text-sm font-bold text-slate-900">Status: {{ attendanceToday.status.toUpperCase() }}</span>
                            <p class="text-xs text-emerald-800">Jam Masuk: {{ attendanceToday.time_in }} WIB</p>
                        </div>
                        <div class="p-2 rounded-xl bg-emerald-100 text-emerald-700 border border-emerald-200">
                            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                            </svg>
                        </div>
                    </div>

                    <!-- Kamera & Siluet Wajah Ergonomis (Viewport tetap gelap bg-slate-900) -->
                    <div class="bg-white border border-slate-200 rounded-2xl p-3 shadow-sm">
                        <div class="relative overflow-hidden rounded-2xl bg-slate-900 border border-slate-200 aspect-[3/4] flex items-center justify-center">
                            <!-- Video Stream -->
                            <video
                                ref="videoRef"
                                autoplay
                                playsinline
                                muted
                                class="w-full h-full object-cover -scale-x-100"
                            ></video>

                            <!-- Hidden Canvas for Capture -->
                            <canvas ref="canvasRef" class="hidden"></canvas>

                            <!-- Captured Image Preview (Jika sudah ambil foto) -->
                            <img
                                v-if="capturedImage"
                                :src="capturedImage"
                                class="absolute inset-0 w-full h-full object-cover -scale-x-100 z-10"
                            />

                            <!-- Siluet Wajah Ergonomis (Face Outline Overlay) -->
                            <div v-if="!capturedImage" class="absolute inset-0 pointer-events-none flex flex-col items-center justify-center p-6 z-20">
                                <div class="w-48 h-64 rounded-[50%] border-2 border-dashed border-indigo-400/80 shadow-[0_0_20px_rgba(99,102,241,0.5)] flex items-center justify-center relative">
                                    <!-- Crosshair Titik Tengah -->
                                    <div class="w-3 h-3 rounded-full bg-amber-400 animate-ping"></div>
                                    <div class="w-1.5 h-1.5 rounded-full bg-amber-400 absolute"></div>
                                </div>
                                <p class="text-xs font-semibold text-slate-800 mt-4 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-full border border-slate-200 shadow-sm">
                                    Posisikan wajah Anda tepat di dalam siluet
                                </p>
                            </div>

                            <!-- GPS Location Pill Overlay -->
                            <div class="absolute top-3 left-3 right-3 z-20 flex items-center justify-between">
                                <div
                                    class="px-3 py-1.5 rounded-full text-[10px] font-bold backdrop-blur-md flex items-center gap-1.5 border shadow-sm"
                                    :class="[
                                        isWithinRadius
                                            ? 'bg-emerald-50/95 border-emerald-200 text-emerald-700'
                                            : 'bg-rose-50/95 border-rose-200 text-rose-700'
                                    ]"
                                >
                                    <span class="w-2 h-2 rounded-full" :class="isWithinRadius ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'"></span>
                                    <span v-if="locating">Mencari Koordinat GPS...</span>
                                    <span v-else-if="!geofence?.is_configured">Geofence Belum Diatur</span>
                                    <span v-else-if="distanceMeters === null">Lokasi GPS Belum Terdeteksi</span>
                                    <span v-else-if="isWithinRadius">Di Dalam Radius ({{ distanceMeters }}m)</span>
                                    <span v-else>Di Luar Radius ({{ distanceMeters }}m &gt; {{ geofence.radius_meters }}m)</span>
                                </div>

                                <button
                                    type="button"
                                    @click="getLocation"
                                    class="p-1.5 rounded-full bg-white/90 backdrop-blur-md text-slate-700 hover:bg-white hover:text-slate-900 border border-slate-200 shadow-sm"
                                    title="Perbarui GPS"
                                >
                                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                    </svg>
                                </button>
                            </div>
                        </div>
                    </div>

                    <!-- Geofence Info Card -->
                    <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-2.5 text-xs">
                        <div class="flex justify-between items-center">
                            <span class="text-slate-500">Titik Pusat Sekolah:</span>
                            <span class="font-semibold text-slate-900">{{ geofence.name }}</span>
                        </div>
                        <div class="flex justify-between items-center">
                            <span class="text-slate-500">Batas Jangkauan:</span>
                            <span class="font-mono text-amber-600 font-bold">{{ geofence.radius_meters }} Meter</span>
                        </div>
                        <div class="flex justify-between items-center">
                            <span class="text-slate-500">Jarak Anda Saat Ini:</span>
                            <span class="font-mono font-bold" :class="isWithinRadius ? 'text-emerald-600' : 'text-rose-600'">
                                {{ distanceMeters !== null ? distanceMeters + ' Meter' : 'Mendeteksi...' }}
                            </span>
                        </div>

                        <div v-if="locationError" class="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs">
                            {{ locationError }}
                        </div>

                        <div v-if="form.errors.location" class="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                            {{ form.errors.location }}
                        </div>
                    </div>

                    <!-- Action Button -->
                    <div>
                        <button
                            type="button"
                            @click="submitAttendance"
                            :disabled="form.processing || locating || !geofence?.is_configured || !isWithinRadius || !form.latitude || !form.longitude"
                            class="w-full py-3 rounded-2xl font-bold text-sm shadow-sm transition flex items-center justify-center gap-2"
                            :class="[
                                geofence?.is_configured && isWithinRadius && form.latitude && form.longitude
                                    ? 'bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer'
                                    : 'bg-slate-200 text-slate-500 cursor-not-allowed border border-slate-300'
                            ]"
                        >
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            <span v-if="form.processing">Memproses Presensi...</span>
                            <span v-else-if="!geofence?.is_configured">Geofence Belum Dikonfigurasi</span>
                            <span v-else-if="distanceMeters === null">Aktifkan GPS untuk Presensi</span>
                            <span v-else-if="isWithinRadius">Ambil Swafoto &amp; Hadir Sekarang</span>
                            <span v-else>Di Luar Radius Area Sekolah</span>
                        </button>
                    </div>
                </div>
            </main>
        </div>
    </div>
</template>
