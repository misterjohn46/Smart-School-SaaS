<script setup>
import { ref, watch, nextTick, onMounted, onUnmounted } from 'vue';
import { Head, Link, useForm } from '@inertiajs/vue3';

const props = defineProps({
    schoolInfo: {
        type: Object,
        default: () => ({
            name: 'Sekolah',
            npsn: '-',
            address: '-',
            phone: '-',
        }),
    },
    staffHosts: {
        type: Array,
        default: () => [],
    },
    currentlyInCount: {
        type: Number,
        default: 0,
    },
    todayCount: {
        type: Number,
        default: 0,
    },
    receipt: Object,
    checkoutMessage: String,
});

const kioskTab = ref('checkin'); // 'checkin' | 'checkout'

// Jam real-time untuk layar lobi
const nowClock = ref('');
let clockTimer = null;

const updateClock = () => {
    nowClock.value = new Date().toLocaleString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
};

const visitorTypeOptions = [
    { value: 'wali_murid', label: 'Wali Murid' },
    { value: 'tamu_dinas', label: 'Tamu Dinas' },
    { value: 'mitra_industri', label: 'Mitra / Industri' },
    { value: 'calon_siswa', label: 'Calon Siswa' },
    { value: 'alumni', label: 'Alumni' },
    { value: 'tamu_umum', label: 'Tamu Umum' },
];

const form = useForm({
    full_name: '',
    visitor_type: 'wali_murid',
    institution: '',
    phone: '',
    vehicle_plate: '',
    host_user_id: '',
    host_name: '',
    purpose: '',
    photo_data: '',
    signature: '',
});

watch(
    () => form.host_user_id,
    (newId) => {
        if (!newId) return;
        const staff = props.staffHosts.find((s) => Number(s.id) === Number(newId));
        if (staff) {
            form.host_name = staff.name;
        }
    }
);

// Webcam Lobi
const videoRef = ref(null);
const cameraActive = ref(false);
const cameraError = ref('');
const capturedPreview = ref('');
let mediaStream = null;

const stopCamera = () => {
    if (mediaStream) {
        mediaStream.getTracks().forEach((track) => track.stop());
        mediaStream = null;
    }
    cameraActive.value = false;
};

const startCamera = async () => {
    cameraError.value = '';
    if (!navigator.mediaDevices?.getUserMedia) {
        cameraError.value = 'Kamera tidak tersedia pada perangkat ini.';
        return;
    }
    try {
        mediaStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
        cameraActive.value = true;
        await nextTick();
        if (videoRef.value) {
            videoRef.value.srcObject = mediaStream;
        }
    } catch {
        cameraError.value = 'Izin kamera tidak diberikan.';
    }
};

const takeSnapshot = () => {
    const video = videoRef.value;
    if (!video) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    form.photo_data = dataUrl;
    capturedPreview.value = dataUrl;
    stopCamera();
};

const clearPhoto = () => {
    form.photo_data = '';
    capturedPreview.value = '';
};

// Signature Pad Lobi
const sigCanvasRef = ref(null);
let isDrawing = false;
let hasSigned = false;

const initSigCanvas = () => {
    const canvas = sigCanvasRef.value;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    hasSigned = false;
    form.signature = '';
};

const getPointerPos = (e) => {
    const canvas = sigCanvasRef.value;
    const rect = canvas.getBoundingClientRect();
    return {
        x: ((e.clientX - rect.left) * canvas.width) / rect.width,
        y: ((e.clientY - rect.top) * canvas.height) / rect.height,
    };
};

const startSign = (e) => {
    const canvas = sigCanvasRef.value;
    if (!canvas) return;
    isDrawing = true;
    hasSigned = true;
    const ctx = canvas.getContext('2d');
    const pos = getPointerPos(e);
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
};

const moveSign = (e) => {
    if (!isDrawing) return;
    const canvas = sigCanvasRef.value;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const pos = getPointerPos(e);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
};

const endSign = () => {
    if (!isDrawing) return;
    isDrawing = false;
    const canvas = sigCanvasRef.value;
    if (canvas && hasSigned) {
        form.signature = canvas.toDataURL('image/png');
    }
};

const submitCheckIn = () => {
    form.post(route('guestbook.kiosk.store'), {
        preserveScroll: true,
        onSuccess: () => {
            form.reset();
            capturedPreview.value = '';
            stopCamera();
            initSigCanvas();
        },
    });
};

// Check-out mandiri
const checkoutForm = useForm({
    visitor_code: '',
});

const submitCheckOut = () => {
    checkoutForm.post(route('guestbook.kiosk.checkout'), {
        preserveScroll: true,
        onSuccess: () => {
            checkoutForm.reset();
        },
    });
};

onMounted(() => {
    updateClock();
    clockTimer = setInterval(updateClock, 30000);
    initSigCanvas();
});

onUnmounted(() => {
    stopCamera();
    if (clockTimer) clearInterval(clockTimer);
});
</script>

<template>
    <Head :title="`Buku Tamu Digital - ${schoolInfo.name}`" />

    <div class="min-h-screen bg-slate-50 text-slate-800 flex flex-col">
        <!-- Header Kios Sekolah -->
        <header class="bg-white border-b border-slate-200 px-4 sm:px-8 py-4 shadow-sm">
            <div class="max-w-5xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                    <div class="text-[11px] font-bold uppercase tracking-widest text-indigo-600">Kios Buku Tamu Digital</div>
                    <h1 class="text-lg sm:text-xl font-extrabold text-slate-900">{{ schoolInfo.name }}</h1>
                    <p class="text-xs text-slate-500">{{ schoolInfo.address }}</p>
                </div>

                <div class="flex flex-wrap items-center gap-2 sm:text-right">
                    <div class="px-3 py-1.5 rounded-xl bg-slate-100 text-xs font-medium text-slate-700">
                        {{ nowClock }}
                    </div>
                    <div class="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-700">
                        {{ todayCount }} Tamu Hari Ini ({{ currentlyInCount }} di area sekolah)
                    </div>
                </div>
            </div>
        </header>

        <main class="flex-1 max-w-4xl w-full mx-auto px-4 py-6 sm:py-8 space-y-6">
            <!-- Kartu Tanda Terima Check-In -->
            <div v-if="receipt" class="rounded-2xl bg-emerald-50 border-2 border-emerald-300 p-5 shadow-sm">
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                        <div class="text-xs font-bold uppercase tracking-wider text-emerald-700">Check-In Berhasil Dicatat</div>
                        <h2 class="text-lg font-extrabold text-slate-900 mt-0.5">Selamat Datang, {{ receipt.full_name }}</h2>
                        <p class="text-xs text-slate-600 mt-1">
                            Bertemu: <strong>{{ receipt.host_name }}</strong> &bull; Masuk: {{ receipt.checked_in_at }}
                        </p>
                    </div>
                    <div class="bg-white border border-emerald-200 rounded-xl px-4 py-2.5 text-center shrink-0">
                        <div class="text-[10px] font-semibold text-slate-500 uppercase">Kode Kunjungan Anda</div>
                        <div class="text-lg font-mono font-black text-indigo-700">{{ receipt.visitor_code }}</div>
                        <div class="text-[10px] text-slate-500">Simpan kode untuk Check-Out saat pulang</div>
                    </div>
                </div>
            </div>

            <div v-if="checkoutMessage" class="rounded-2xl bg-sky-50 border border-sky-200 px-5 py-4 text-sm font-medium text-sky-900">
                {{ checkoutMessage }}
            </div>

            <!-- Tabs Check-In / Check-Out -->
            <div class="grid grid-cols-2 gap-3">
                <button
                    type="button"
                    @click="kioskTab = 'checkin'"
                    :class="[
                        'py-3.5 px-4 rounded-2xl font-bold text-sm transition border',
                        kioskTab === 'checkin'
                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    ]"
                >
                    Isi Buku Tamu (Check-In)
                </button>
                <button
                    type="button"
                    @click="kioskTab = 'checkout'"
                    :class="[
                        'py-3.5 px-4 rounded-2xl font-bold text-sm transition border',
                        kioskTab === 'checkout'
                            ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    ]"
                >
                    Selesai Berkunjung (Check-Out)
                </button>
            </div>

            <!-- PANEL CHECK-IN -->
            <div v-if="kioskTab === 'checkin'" class="bg-white border border-slate-200 rounded-2xl shadow-sm p-5 sm:p-8">
                <form @submit.prevent="submitCheckIn" class="space-y-5">
                    <div>
                        <label class="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Kategori Pengunjung</label>
                        <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
                            <button
                                v-for="opt in visitorTypeOptions"
                                :key="opt.value"
                                type="button"
                                @click="form.visitor_type = opt.value"
                                :class="[
                                    'py-2.5 px-3 rounded-xl text-xs font-semibold border transition',
                                    form.visitor_type === opt.value
                                        ? 'bg-indigo-50 text-indigo-700 border-indigo-500'
                                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                                ]"
                            >
                                {{ opt.label }}
                            </button>
                        </div>
                    </div>

                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label class="block text-xs font-semibold text-slate-700 mb-1">Nama Lengkap *</label>
                            <input v-model="form.full_name" type="text" required placeholder="Nama lengkap Anda" class="w-full rounded-xl border-slate-300 text-sm" />
                            <p v-if="form.errors.full_name" class="text-xs text-rose-600 mt-1">{{ form.errors.full_name }}</p>
                        </div>

                        <div>
                            <label class="block text-xs font-semibold text-slate-700 mb-1">Asal Instansi / Orang Tua Siswa</label>
                            <input v-model="form.institution" type="text" placeholder="Contoh: Wali dari Siti (XI IPA 2)" class="w-full rounded-xl border-slate-300 text-sm" />
                        </div>

                        <div>
                            <label class="block text-xs font-semibold text-slate-700 mb-1">No. HP / WhatsApp</label>
                            <input v-model="form.phone" type="text" placeholder="0812..." class="w-full rounded-xl border-slate-300 text-sm" />
                        </div>

                        <div>
                            <label class="block text-xs font-semibold text-slate-700 mb-1">Plat Nomor Kendaraan (Opsional)</label>
                            <input v-model="form.vehicle_plate" type="text" placeholder="Contoh: N 1234 AB" class="w-full rounded-xl border-slate-300 text-sm uppercase" />
                        </div>

                        <div>
                            <label class="block text-xs font-semibold text-slate-700 mb-1">Pilih Guru / Staf Tujuan (Opsional)</label>
                            <select v-model="form.host_user_id" class="w-full rounded-xl border-slate-300 text-sm">
                                <option value="">-- Pilih Guru / Staf --</option>
                                <option v-for="st in staffHosts" :key="st.id" :value="st.id">{{ st.name }}</option>
                            </select>
                        </div>

                        <div>
                            <label class="block text-xs font-semibold text-slate-700 mb-1">Pihak yang Ditemui *</label>
                            <input v-model="form.host_name" type="text" required placeholder="Misal: Kepala Sekolah / Staf TU / Guru BK" class="w-full rounded-xl border-slate-300 text-sm" />
                            <p v-if="form.errors.host_name" class="text-xs text-rose-600 mt-1">{{ form.errors.host_name }}</p>
                        </div>

                        <div class="sm:col-span-2">
                            <label class="block text-xs font-semibold text-slate-700 mb-1">Keperluan Kunjungan *</label>
                            <textarea v-model="form.purpose" rows="2" required placeholder="Tuliskan keperluan kunjungan Anda..." class="w-full rounded-xl border-slate-300 text-sm"></textarea>
                            <p v-if="form.errors.purpose" class="text-xs text-rose-600 mt-1">{{ form.errors.purpose }}</p>
                        </div>
                    </div>

                    <!-- Foto Kamera & Tanda Tangan -->
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                        <div class="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2">
                            <div class="flex items-center justify-between">
                                <span class="text-xs font-semibold text-slate-700">Foto Selfie Tamu (Opsional)</span>
                                <div class="flex gap-2">
                                    <button
                                        v-if="!cameraActive"
                                        type="button"
                                        @click="startCamera"
                                        class="px-3 py-1 rounded-lg bg-indigo-600 text-white text-xs font-semibold"
                                    >
                                        Aktifkan Kamera
                                    </button>
                                    <button
                                        v-else
                                        type="button"
                                        @click="takeSnapshot"
                                        class="px-3 py-1 rounded-lg bg-emerald-600 text-white text-xs font-semibold"
                                    >
                                        Ambil Foto
                                    </button>
                                </div>
                            </div>
                            <p v-if="cameraError" class="text-xs text-rose-600">{{ cameraError }}</p>
                            <video v-if="cameraActive" ref="videoRef" autoplay playsinline class="w-full h-36 rounded-lg bg-black object-cover"></video>
                            <div v-if="capturedPreview" class="flex items-center gap-3">
                                <img :src="capturedPreview" alt="Foto Tamu" class="w-24 h-24 rounded-lg object-cover border border-slate-300" />
                                <button type="button" @click="clearPhoto" class="text-xs font-semibold text-rose-600 hover:underline">Ulangi</button>
                            </div>
                            <p v-if="!cameraActive && !capturedPreview" class="text-[11px] text-slate-400">
                                Ketuk Aktifkan Kamera jika perangkat lobi memiliki webcam.
                            </p>
                        </div>

                        <div>
                            <div class="flex items-center justify-between mb-1">
                                <label class="text-xs font-semibold text-slate-700">Tanda Tangan Tamu</label>
                                <button type="button" @click="initSigCanvas" class="text-xs font-semibold text-indigo-600 hover:underline">
                                    Hapus Ulang
                                </button>
                            </div>
                            <canvas
                                ref="sigCanvasRef"
                                width="480"
                                height="144"
                                class="w-full h-36 rounded-xl border border-slate-300 bg-white cursor-crosshair touch-none"
                                @pointerdown="startSign"
                                @pointermove="moveSign"
                                @pointerup="endSign"
                                @pointerleave="endSign"
                            ></canvas>
                        </div>
                    </div>

                    <button
                        type="submit"
                        :disabled="form.processing"
                        class="w-full py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm transition shadow-sm disabled:opacity-50"
                    >
                        {{ form.processing ? 'Memproses Check-In...' : 'Kirim & Dapatkan Kode Kunjungan' }}
                    </button>
                </form>
            </div>

            <!-- PANEL CHECK-OUT -->
            <div v-if="kioskTab === 'checkout'" class="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 sm:p-8 max-w-xl mx-auto w-full">
                <h2 class="text-base font-bold text-slate-900">Konfirmasi Selesai Berkunjung (Check-Out)</h2>
                <p class="text-xs text-slate-500 mt-1 mb-4">
                    Masukkan kode kunjungan yang Anda terima saat mengisi buku tamu (contoh: <code>TM-20261208-ABCD</code>).
                </p>

                <form @submit.prevent="submitCheckOut" class="space-y-4">
                    <div>
                        <label class="block text-xs font-semibold text-slate-700 mb-1">Kode Kunjungan *</label>
                        <input
                            v-model="checkoutForm.visitor_code"
                            type="text"
                            required
                            placeholder="TM-YYYYMMDD-XXXX"
                            class="w-full rounded-xl border-slate-300 text-sm font-mono uppercase"
                        />
                        <p v-if="checkoutForm.errors.visitor_code" class="text-xs text-rose-600 mt-1">
                            {{ checkoutForm.errors.visitor_code }}
                        </p>
                    </div>

                    <button
                        type="submit"
                        :disabled="checkoutForm.processing"
                        class="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm transition disabled:opacity-50"
                    >
                        {{ checkoutForm.processing ? 'Memproses...' : 'Catat Jam Pulang (Check-Out)' }}
                    </button>
                </form>
            </div>
        </main>

        <footer class="py-4 px-4 text-center text-xs text-slate-500 border-t border-slate-200 bg-white">
            &copy; {{ new Date().getFullYear() }} {{ schoolInfo.name }} &bull;
            <Link href="/" class="text-indigo-600 hover:underline font-medium">Kembali ke Website Sekolah</Link>
        </footer>
    </div>
</template>
