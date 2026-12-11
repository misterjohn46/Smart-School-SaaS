<script setup>
import { Head, Link, useForm, usePage } from '@inertiajs/vue3';
import { computed, ref } from 'vue';
import Sidebar from '@/Components/Sidebar.vue';

const props = defineProps({
    student: Object,
    academicHistory: {
        type: Array,
        default: () => [],
    },
    mutations: {
        type: Array,
        default: () => [],
    },
    bkSummary: {
        type: Object,
        default: () => ({ achievements: 0, violations: 0, total_violation_points: 0, recent_notes: [] }),
    },
    academicYears: {
        type: Array,
        default: () => [],
    },
    classrooms: {
        type: Array,
        default: () => [],
    },
});

const page = usePage();
const flashStatus = computed(() => page.props.flash?.status || '');
const activeTab = ref('biodata');

const form = useForm({
    nis: props.student.nis || '',
    nisn: props.student.nisn || '',
    nik: props.student.nik || '',
    full_name: props.student.full_name || '',
    gender: props.student.gender || 'L',
    birth_place: props.student.birth_place || '',
    birth_date: props.student.birth_date || '',
    religion: props.student.religion || '',
    citizenship: props.student.citizenship || 'Indonesia',
    child_order: props.student.child_order ?? '',
    siblings_count: props.student.siblings_count ?? '',
    blood_type: props.student.blood_type || '',
    height_cm: props.student.height_cm ?? '',
    weight_kg: props.student.weight_kg ?? '',
    address: props.student.address || '',
    previous_school: props.student.previous_school || '',
    previous_diploma_number: props.student.previous_diploma_number || '',
    admission_date: props.student.admission_date || '',
    admission_classroom: props.student.admission_classroom || '',
    father_name: props.student.father_name || '',
    father_nik: props.student.father_nik || '',
    father_education: props.student.father_education || '',
    father_occupation: props.student.father_occupation || '',
    father_income: props.student.father_income || '',
    mother_name: props.student.mother_name || '',
    mother_nik: props.student.mother_nik || '',
    mother_education: props.student.mother_education || '',
    mother_occupation: props.student.mother_occupation || '',
    mother_income: props.student.mother_income || '',
    guardian_name: props.student.guardian_name || '',
    guardian_relation: props.student.guardian_relation || '',
    guardian_occupation: props.student.guardian_occupation || '',
    guardian_phone: props.student.guardian_phone || '',
    graduation_diploma_number: props.student.graduation_diploma_number || '',
    graduation_skhu_number: props.student.graduation_skhu_number || '',
    leaving_date: props.student.leaving_date || '',
    leaving_reason: props.student.leaving_reason || '',
    leaving_destination: props.student.leaving_destination || '',
    photo: null,
});

const mutationForm = useForm({
    academic_year_id: props.academicYears.find((y) => y.is_active)?.id || '',
    mutation_type: 'naik_kelas',
    effective_date: new Date().toISOString().slice(0, 10),
    from_classroom: props.student.classroom_name !== 'Belum Masuk Kelas' ? props.student.classroom_name : '',
    to_classroom: '',
    destination_school: '',
    certificate_number: '',
    reason: '',
});

const submitBiodata = () => {
    form.post(route('academic.buku-induk.update', props.student.hash_id), {
        forceFormData: true,
        preserveScroll: true,
        onSuccess: () => {
            form.photo = null;
        },
    });
};

const submitMutation = () => {
    mutationForm.post(route('academic.buku-induk.mutations.store', props.student.hash_id), {
        preserveScroll: true,
        onSuccess: () => {
            mutationForm.reset('to_classroom', 'destination_school', 'certificate_number', 'reason');
        },
    });
};

const handlePhotoChange = (e) => {
    form.photo = e.target?.files?.[0] || null;
};
</script>

<template>
    <Head :title="`Buku Induk - ${student.full_name}`" />

    <div class="min-h-screen bg-slate-50 font-sans text-slate-800 flex">
        <Sidebar sectionTitle="Master Data Akademik" />

        <div class="flex-1 lg:pl-64 flex flex-col min-w-0">
            <header class="h-auto min-h-16 py-3 border-b border-slate-200 bg-white sticky top-0 z-30 px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 shadow-sm">
                <div class="flex items-center gap-3">
                    <Link
                        :href="route('academic.buku-induk.index')"
                        class="p-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 transition"
                        title="Kembali ke Daftar Buku Induk"
                    >
                        ←
                    </Link>
                    <div>
                        <h1 class="text-lg font-bold text-slate-900 leading-tight">{{ student.full_name }}</h1>
                        <p class="text-xs text-slate-500">
                            NIS: {{ student.nis || '-' }} &bull; NISN: {{ student.nisn }} &bull; {{ student.classroom_name }}
                        </p>
                    </div>
                </div>

                <div class="flex flex-wrap items-center gap-2">
                    <a
                        :href="route('academic.buku-induk.pdf', student.hash_id)"
                        target="_blank"
                        class="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold border border-slate-200 transition"
                    >
                        Cetak PDF Buku Induk
                    </a>
                    <button
                        v-if="activeTab === 'biodata'"
                        type="button"
                        @click="submitBiodata"
                        :disabled="form.processing"
                        class="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold shadow-sm transition"
                    >
                        {{ form.processing ? 'Menyimpan...' : 'Simpan Perubahan Induk' }}
                    </button>
                </div>
            </header>

            <main class="flex-1 p-4 sm:p-6 space-y-6 max-w-7xl w-full mx-auto">
                <div v-if="flashStatus" class="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
                    {{ flashStatus }}
                </div>

                <!-- Ringkasan Profil Induk -->
                <div class="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div class="flex items-center gap-4">
                        <img
                            v-if="student.photo_url"
                            :src="student.photo_url"
                            :alt="student.full_name"
                            class="w-16 h-20 rounded-xl object-cover border border-slate-200"
                        />
                        <div v-else class="w-16 h-20 rounded-xl bg-blue-50 text-blue-700 border border-blue-200 flex items-center justify-center font-bold text-xl">
                            {{ student.full_name.charAt(0) }}
                        </div>
                        <div class="space-y-1 text-xs">
                            <div class="text-base font-extrabold text-slate-900">{{ student.full_name }}</div>
                            <div class="text-slate-500">Email Login: <span class="font-mono text-slate-700">{{ student.email || '-' }}</span></div>
                            <div class="flex flex-wrap gap-2">
                                <span class="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-bold border border-blue-200">
                                    Status: {{ student.academic_status.toUpperCase() }}
                                </span>
                                <span class="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold border border-emerald-200">
                                    Kelengkapan Data: {{ student.completeness }}%
                                </span>
                            </div>
                        </div>
                    </div>

                    <div class="flex flex-wrap gap-2">
                        <button
                            v-for="tab in [
                                { key: 'biodata', label: 'Biodata & Orang Tua' },
                                { key: 'grades', label: `Nilai Lintas Semester (${academicHistory.length})` },
                                { key: 'mutations', label: `Mutasi & Kelulusan (${mutations.length})` },
                                { key: 'bk', label: 'Catatan BK & Prestasi' },
                            ]"
                            :key="tab.key"
                            type="button"
                            @click="activeTab = tab.key"
                            class="px-3.5 py-2 rounded-xl text-xs font-bold border transition"
                            :class="activeTab === tab.key ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'"
                        >
                            {{ tab.label }}
                        </button>
                    </div>
                </div>

                <!-- Tab 1: Biodata & Orang Tua -->
                <form v-if="activeTab === 'biodata'" @submit.prevent="submitBiodata" class="space-y-6">
                    <div class="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
                        <h2 class="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">A. Identitas Pribadi Peserta Didik</h2>
                        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                            <div>
                                <label class="block font-semibold text-slate-700 mb-1">Nomor Induk Sekolah (NIS)</label>
                                <input v-model="form.nis" type="text" class="w-full rounded-xl border-slate-200 text-xs" placeholder="Mis. 2026001" />
                                <p v-if="form.errors.nis" class="text-rose-600 mt-1">{{ form.errors.nis }}</p>
                            </div>
                            <div>
                                <label class="block font-semibold text-slate-700 mb-1">NISN</label>
                                <input v-model="form.nisn" type="text" required class="w-full rounded-xl border-slate-200 text-xs" />
                                <p v-if="form.errors.nisn" class="text-rose-600 mt-1">{{ form.errors.nisn }}</p>
                            </div>
                            <div>
                                <label class="block font-semibold text-slate-700 mb-1">NIK</label>
                                <input v-model="form.nik" type="text" class="w-full rounded-xl border-slate-200 text-xs" />
                            </div>
                            <div>
                                <label class="block font-semibold text-slate-700 mb-1">Nama Lengkap</label>
                                <input v-model="form.full_name" type="text" required class="w-full rounded-xl border-slate-200 text-xs" />
                            </div>
                            <div>
                                <label class="block font-semibold text-slate-700 mb-1">Jenis Kelamin</label>
                                <select v-model="form.gender" class="w-full rounded-xl border-slate-200 text-xs">
                                    <option value="L">Laki-laki</option>
                                    <option value="P">Perempuan</option>
                                </select>
                            </div>
                            <div>
                                <label class="block font-semibold text-slate-700 mb-1">Agama</label>
                                <input v-model="form.religion" type="text" placeholder="Islam / Kristen / ..." class="w-full rounded-xl border-slate-200 text-xs" />
                            </div>
                            <div>
                                <label class="block font-semibold text-slate-700 mb-1">Tempat Lahir</label>
                                <input v-model="form.birth_place" type="text" class="w-full rounded-xl border-slate-200 text-xs" />
                            </div>
                            <div>
                                <label class="block font-semibold text-slate-700 mb-1">Tanggal Lahir</label>
                                <input v-model="form.birth_date" type="date" class="w-full rounded-xl border-slate-200 text-xs" />
                            </div>
                            <div>
                                <label class="block font-semibold text-slate-700 mb-1">Kewarganegaraan</label>
                                <input v-model="form.citizenship" type="text" class="w-full rounded-xl border-slate-200 text-xs" />
                            </div>
                            <div>
                                <label class="block font-semibold text-slate-700 mb-1">Anak Ke / Jumlah Saudara</label>
                                <div class="grid grid-cols-2 gap-2">
                                    <input v-model="form.child_order" type="number" min="1" placeholder="Anak ke-" class="w-full rounded-xl border-slate-200 text-xs" />
                                    <input v-model="form.siblings_count" type="number" min="0" placeholder="Jml saudara" class="w-full rounded-xl border-slate-200 text-xs" />
                                </div>
                            </div>
                            <div>
                                <label class="block font-semibold text-slate-700 mb-1">Gol. Darah / TB (cm) / BB (kg)</label>
                                <div class="grid grid-cols-3 gap-2">
                                    <select v-model="form.blood_type" class="w-full rounded-xl border-slate-200 text-xs">
                                        <option value="">Gol</option>
                                        <option value="A">A</option>
                                        <option value="B">B</option>
                                        <option value="AB">AB</option>
                                        <option value="O">O</option>
                                    </select>
                                    <input v-model="form.height_cm" type="number" placeholder="TB" class="w-full rounded-xl border-slate-200 text-xs" />
                                    <input v-model="form.weight_kg" type="number" placeholder="BB" class="w-full rounded-xl border-slate-200 text-xs" />
                                </div>
                            </div>
                            <div>
                                <label class="block font-semibold text-slate-700 mb-1">Unggah Pas Foto Resmi (3x4)</label>
                                <input type="file" accept="image/*" @change="handlePhotoChange" class="w-full rounded-xl border border-slate-200 p-1.5 text-xs" />
                                <p v-if="form.errors.photo" class="text-rose-600 mt-1">{{ form.errors.photo }}</p>
                            </div>
                            <div class="sm:col-span-2 lg:col-span-3">
                                <label class="block font-semibold text-slate-700 mb-1">Alamat Lengkap Tempat Tinggal</label>
                                <input v-model="form.address" type="text" class="w-full rounded-xl border-slate-200 text-xs" />
                            </div>
                        </div>
                    </div>

                    <div class="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
                        <h2 class="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">B. Pendidikan Sebelumnya &amp; Penerimaan di Sekolah Ini</h2>
                        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                            <div>
                                <label class="block font-semibold text-slate-700 mb-1">Asal Sekolah Sebelumnya</label>
                                <input v-model="form.previous_school" type="text" class="w-full rounded-xl border-slate-200 text-xs" />
                            </div>
                            <div>
                                <label class="block font-semibold text-slate-700 mb-1">No. Ijazah Sebelumnya</label>
                                <input v-model="form.previous_diploma_number" type="text" class="w-full rounded-xl border-slate-200 text-xs" />
                            </div>
                            <div>
                                <label class="block font-semibold text-slate-700 mb-1">Tanggal Diterima</label>
                                <input v-model="form.admission_date" type="date" class="w-full rounded-xl border-slate-200 text-xs" />
                            </div>
                            <div>
                                <label class="block font-semibold text-slate-700 mb-1">Diterima di Kelas</label>
                                <input v-model="form.admission_classroom" type="text" placeholder="Mis. X - RPL 1" class="w-full rounded-xl border-slate-200 text-xs" />
                            </div>
                        </div>
                    </div>

                    <div class="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
                        <h2 class="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">C. Data Orang Tua &amp; Wali</h2>
                        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
                            <div class="space-y-3">
                                <div class="font-bold text-slate-700">Data Ayah Kandung</div>
                                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <input v-model="form.father_name" type="text" placeholder="Nama Lengkap Ayah" class="rounded-xl border-slate-200 text-xs" />
                                    <input v-model="form.father_nik" type="text" placeholder="NIK Ayah" class="rounded-xl border-slate-200 text-xs" />
                                    <input v-model="form.father_education" type="text" placeholder="Pendidikan Terakhir" class="rounded-xl border-slate-200 text-xs" />
                                    <input v-model="form.father_occupation" type="text" placeholder="Pekerjaan Ayah" class="rounded-xl border-slate-200 text-xs" />
                                    <input v-model="form.father_income" type="text" placeholder="Penghasilan / Bulan" class="sm:col-span-2 rounded-xl border-slate-200 text-xs" />
                                </div>
                            </div>
                            <div class="space-y-3">
                                <div class="font-bold text-slate-700">Data Ibu Kandung</div>
                                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <input v-model="form.mother_name" type="text" placeholder="Nama Lengkap Ibu" class="rounded-xl border-slate-200 text-xs" />
                                    <input v-model="form.mother_nik" type="text" placeholder="NIK Ibu" class="rounded-xl border-slate-200 text-xs" />
                                    <input v-model="form.mother_education" type="text" placeholder="Pendidikan Terakhir" class="rounded-xl border-slate-200 text-xs" />
                                    <input v-model="form.mother_occupation" type="text" placeholder="Pekerjaan Ibu" class="rounded-xl border-slate-200 text-xs" />
                                    <input v-model="form.mother_income" type="text" placeholder="Penghasilan / Bulan" class="sm:col-span-2 rounded-xl border-slate-200 text-xs" />
                                </div>
                            </div>
                        </div>

                        <div class="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                            <input v-model="form.guardian_name" type="text" placeholder="Nama Wali (bila ada)" class="rounded-xl border-slate-200 text-xs" />
                            <input v-model="form.guardian_relation" type="text" placeholder="Hubungan Keluarga" class="rounded-xl border-slate-200 text-xs" />
                            <input v-model="form.guardian_occupation" type="text" placeholder="Pekerjaan Wali" class="rounded-xl border-slate-200 text-xs" />
                            <input v-model="form.guardian_phone" type="text" placeholder="No. Telp/WA Wali" class="rounded-xl border-slate-200 text-xs" />
                        </div>
                    </div>

                    <div class="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
                        <h2 class="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">D. Data Kelulusan / Meninggalkan Sekolah</h2>
                        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
                            <input v-model="form.graduation_diploma_number" type="text" placeholder="Nomor Seri Ijazah" class="rounded-xl border-slate-200 text-xs" />
                            <input v-model="form.graduation_skhu_number" type="text" placeholder="Nomor SKHU / SKL" class="rounded-xl border-slate-200 text-xs" />
                            <input v-model="form.leaving_date" type="date" class="rounded-xl border-slate-200 text-xs" />
                            <input v-model="form.leaving_reason" type="text" placeholder="Alasan (Lulus / Pindah)" class="rounded-xl border-slate-200 text-xs" />
                            <input v-model="form.leaving_destination" type="text" placeholder="Melanjutkan / Tujuan" class="rounded-xl border-slate-200 text-xs" />
                        </div>
                    </div>
                </form>

                <!-- Tab 2: Nilai Lintas Semester -->
                <div v-if="activeTab === 'grades'" class="space-y-4">
                    <div
                        v-for="term in academicHistory"
                        :key="term.academic_year_id"
                        class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden"
                    >
                        <div class="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                            <div>
                                <span class="font-bold text-slate-900 text-sm">{{ term.year_name }} &mdash; Semester {{ term.semester }}</span>
                                <span class="ml-2 text-slate-500">({{ term.classroom_name }})</span>
                            </div>
                            <div class="flex flex-wrap items-center gap-3 font-semibold">
                                <span>Rata-rata: <strong class="text-blue-600">{{ term.average_score }}</strong></span>
                                <span class="text-slate-500">S/I/A: {{ term.attendance_sick }}/{{ term.attendance_permission }}/{{ term.attendance_unexcused }}</span>
                                <span class="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 uppercase text-[10px]">
                                    {{ term.promotion_status.replaceAll('_', ' ') }}
                                </span>
                            </div>
                        </div>
                        <div class="overflow-x-auto">
                            <table class="w-full text-left text-xs">
                                <thead class="bg-slate-50 text-[11px] font-semibold uppercase text-slate-500 border-b border-slate-200">
                                    <tr>
                                        <th class="py-2.5 px-4">Kode</th>
                                        <th class="py-2.5 px-4">Mata Pelajaran</th>
                                        <th class="py-2.5 px-4 text-center">KKM</th>
                                        <th class="py-2.5 px-4 text-center">Nilai Akhir</th>
                                        <th class="py-2.5 px-4 text-center">Predikat</th>
                                        <th class="py-2.5 px-4 text-center">Ketuntasan</th>
                                    </tr>
                                </thead>
                                <tbody class="divide-y divide-slate-100">
                                    <tr v-for="(sub, idx) in term.subjects" :key="idx">
                                        <td class="py-2.5 px-4 font-mono text-slate-500">{{ sub.code }}</td>
                                        <td class="py-2.5 px-4 font-semibold text-slate-900">{{ sub.name }}</td>
                                        <td class="py-2.5 px-4 text-center">{{ sub.kkm }}</td>
                                        <td class="py-2.5 px-4 text-center font-bold">{{ sub.overall_score }}</td>
                                        <td class="py-2.5 px-4 text-center">{{ sub.letter_grade }}</td>
                                        <td class="py-2.5 px-4 text-center">
                                            <span :class="sub.is_passed ? 'text-emerald-600 font-bold' : 'text-rose-600 font-bold'">
                                                {{ sub.is_passed ? 'Tuntas' : 'Remedial' }}
                                            </span>
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div v-if="!academicHistory.length" class="bg-white border border-slate-200 rounded-2xl p-8 text-center text-xs text-slate-400">
                        Belum ada riwayat nilai rapor lintas semester untuk siswa ini.
                    </div>
                </div>

                <!-- Tab 3: Mutasi & Kelulusan -->
                <div v-if="activeTab === 'mutations'" class="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div class="lg:col-span-2 bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                        <div class="px-5 py-3.5 border-b border-slate-200 bg-slate-50 font-bold text-sm text-slate-900">
                            Riwayat Mutasi Akademik Siswa
                        </div>
                        <div class="overflow-x-auto">
                            <table class="w-full text-left text-xs">
                                <thead class="bg-slate-50 text-[11px] font-semibold uppercase text-slate-500 border-b border-slate-200">
                                    <tr>
                                        <th class="py-2.5 px-4">Tanggal</th>
                                        <th class="py-2.5 px-4">Jenis Mutasi</th>
                                        <th class="py-2.5 px-4">Dari &rarr; Ke</th>
                                        <th class="py-2.5 px-4">Keterangan / No. SK</th>
                                    </tr>
                                </thead>
                                <tbody class="divide-y divide-slate-100">
                                    <tr v-for="m in mutations" :key="m.id">
                                        <td class="py-3 px-4 font-mono text-slate-600 whitespace-nowrap">{{ m.effective_date }}</td>
                                        <td class="py-3 px-4 font-bold text-slate-900">{{ m.type_label }}</td>
                                        <td class="py-3 px-4 text-slate-700">{{ m.from_classroom || '-' }} &rarr; {{ m.to_classroom || m.destination_school || '-' }}</td>
                                        <td class="py-3 px-4 text-slate-600">
                                            {{ m.reason || '-' }}
                                            <div v-if="m.certificate_number" class="text-[11px] font-mono text-slate-500">No. SK/Ijazah: {{ m.certificate_number }}</div>
                                        </td>
                                    </tr>
                                    <tr v-if="!mutations.length">
                                        <td colspan="4" class="py-8 text-center text-slate-400">Belum ada catatan mutasi tercatat.</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <form @submit.prevent="submitMutation" class="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3 text-xs h-fit">
                        <h3 class="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">Catat Mutasi Baru</h3>
                        <div>
                            <label class="block font-semibold text-slate-700 mb-1">Jenis Mutasi</label>
                            <select v-model="mutationForm.mutation_type" class="w-full rounded-xl border-slate-200 text-xs">
                                <option value="masuk">Siswa Baru / Pindahan Masuk</option>
                                <option value="naik_kelas">Naik Kelas / Pindah Rombel</option>
                                <option value="tinggal_kelas">Tinggal Kelas</option>
                                <option value="pindah_keluar">Pindah Sekolah (Mutasi Keluar)</option>
                                <option value="lulus">Lulus / Tamat Belajar</option>
                                <option value="keluar">Mengundurkan Diri / Keluar</option>
                            </select>
                        </div>
                        <div>
                            <label class="block font-semibold text-slate-700 mb-1">Tanggal Efektif</label>
                            <input v-model="mutationForm.effective_date" type="date" required class="w-full rounded-xl border-slate-200 text-xs" />
                        </div>
                        <div>
                            <label class="block font-semibold text-slate-700 mb-1">Dari Kelas / Asal</label>
                            <input v-model="mutationForm.from_classroom" type="text" class="w-full rounded-xl border-slate-200 text-xs" />
                        </div>
                        <div>
                            <label class="block font-semibold text-slate-700 mb-1">Ke Kelas / Tujuan</label>
                            <input v-model="mutationForm.to_classroom" type="text" placeholder="Mis. XI - RPL 1" class="w-full rounded-xl border-slate-200 text-xs" />
                        </div>
                        <div>
                            <label class="block font-semibold text-slate-700 mb-1">Sekolah Tujuan / Lanjutan</label>
                            <input v-model="mutationForm.destination_school" type="text" class="w-full rounded-xl border-slate-200 text-xs" />
                        </div>
                        <div>
                            <label class="block font-semibold text-slate-700 mb-1">No. Surat Pindah / Ijazah</label>
                            <input v-model="mutationForm.certificate_number" type="text" class="w-full rounded-xl border-slate-200 text-xs" />
                        </div>
                        <div>
                            <label class="block font-semibold text-slate-700 mb-1">Keterangan</label>
                            <textarea v-model="mutationForm.reason" rows="2" class="w-full rounded-xl border-slate-200 text-xs"></textarea>
                        </div>
                        <button
                            type="submit"
                            :disabled="mutationForm.processing"
                            class="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold transition"
                        >
                            {{ mutationForm.processing ? 'Menyimpan...' : 'Simpan Catatan Mutasi' }}
                        </button>
                    </form>
                </div>

                <!-- Tab 4: BK & Prestasi -->
                <div v-if="activeTab === 'bk'" class="space-y-4">
                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                            <div class="text-[11px] font-bold uppercase text-emerald-600">Catatan Prestasi</div>
                            <div class="text-2xl font-extrabold text-emerald-600 mt-1">{{ bkSummary.achievements }}</div>
                        </div>
                        <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                            <div class="text-[11px] font-bold uppercase text-rose-600">Catatan Pelanggaran</div>
                            <div class="text-2xl font-extrabold text-rose-600 mt-1">{{ bkSummary.violations }}</div>
                        </div>
                        <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                            <div class="text-[11px] font-bold uppercase text-amber-600">Total Poin Pelanggaran</div>
                            <div class="text-2xl font-extrabold text-amber-600 mt-1">{{ bkSummary.total_violation_points }}</div>
                        </div>
                    </div>

                    <div class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                        <table class="w-full text-left text-xs">
                            <thead class="bg-slate-50 text-[11px] font-semibold uppercase text-slate-500 border-b border-slate-200">
                                <tr>
                                    <th class="py-3 px-4">Tanggal</th>
                                    <th class="py-3 px-4">Kategori</th>
                                    <th class="py-3 px-4">Keterangan</th>
                                    <th class="py-3 px-4 text-center">Poin</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-slate-100">
                                <tr v-for="(n, idx) in bkSummary.recent_notes" :key="idx">
                                    <td class="py-3 px-4 font-mono text-slate-600">{{ n.date }}</td>
                                    <td class="py-3 px-4 font-bold" :class="n.type === 'prestasi' ? 'text-emerald-700' : 'text-rose-700'">{{ n.category }}</td>
                                    <td class="py-3 px-4 text-slate-700">{{ n.notes || '-' }}</td>
                                    <td class="py-3 px-4 text-center font-bold">{{ n.points }}</td>
                                </tr>
                                <tr v-if="!bkSummary.recent_notes?.length">
                                    <td colspan="4" class="py-8 text-center text-slate-400">Belum ada catatan prestasi atau pelanggaran.</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>
        </div>
    </div>
</template>
