import { createTextVNode, createVNode, ref, unref, useSSRContext, withCtx } from "vue";
import { ssrIncludeBooleanAttr, ssrInterpolate, ssrLooseContain, ssrLooseEqual, ssrRenderAttr, ssrRenderClass, ssrRenderComponent, ssrRenderList } from "vue/server-renderer";
import { Head, Link, useForm } from "@inertiajs/vue3";
// resources/js/Pages/Ppdb/Public/Register.vue
var _sfc_main = {
	__name: "Register",
	__ssrInlineRender: true,
	props: {
		batches: Array,
		departments: Array,
		defaultBatchId: [Number, String]
	},
	setup(__props) {
		const props = __props;
		const currentStep = ref(1);
		const form = useForm({
			ppdb_batch_id: props.defaultBatchId || (props.batches.length > 0 ? props.batches[0].id : ""),
			track: "reguler",
			full_name: "",
			gender: "L",
			nisn: "",
			nik: "",
			birth_place: "",
			birth_date: "",
			religion: "Islam",
			previous_school: "",
			phone_number: "",
			email: "",
			address: "",
			parent_name: "",
			parent_phone: "",
			parent_job: "",
			parent_income: "< Rp 3.000.000",
			department_id: "",
			second_department_id: "",
			distance_meters: "",
			average_report_score: "",
			achievements: "",
			doc_photo: null,
			doc_kk: null,
			doc_akta: null,
			doc_ijazah: null,
			agreement: false
		});
		const photoPreview = ref(null);
		const stepLabels = [
			{
				number: 1,
				title: "Jalur & Gelombang"
			},
			{
				number: 2,
				title: "Biodata Calon Siswa"
			},
			{
				number: 3,
				title: "Data Orang Tua"
			},
			{
				number: 4,
				title: "Peminatan & Nilai"
			},
			{
				number: 5,
				title: "Unggah Berkas & Kirim"
			}
		];
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push(ssrRenderComponent(unref(Head), { title: "Formulir Pendaftaran PPDB Online" }, null, _parent));
			_push(`<div class="min-h-screen bg-slate-50 text-slate-800 font-sans pb-20"><header class="bg-white border-b border-slate-200 sticky top-0 z-40"><div class="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">`);
			_push(ssrRenderComponent(unref(Link), {
				href: _ctx.route("ppdb.public.index"),
				class: "flex items-center gap-2 text-slate-600 hover:text-slate-900 text-xs font-bold transition-colors"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`<span${_scopeId}>←</span> Kembali ke Informasi PPDB `);
					else return [createVNode("span", null, "←"), createTextVNode(" Kembali ke Informasi PPDB ")];
				}),
				_: 1
			}, _parent));
			_push(`<span class="text-xs font-extrabold uppercase tracking-wider text-indigo-600">Pendaftaran Siswa Baru</span></div></header><main class="max-w-3xl mx-auto px-4 pt-8"><div class="bg-white p-4 sm:p-6 rounded-3xl border border-slate-200 shadow-xs mb-8"><div class="grid grid-cols-5 gap-2"><!--[-->`);
			ssrRenderList(stepLabels, (s) => {
				_push(`<div class="text-center"><div class="${ssrRenderClass(["w-8 h-8 mx-auto rounded-full flex items-center justify-center text-xs font-black transition-all mb-1.5", currentStep.value === s.number ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30 ring-4 ring-indigo-50" : currentStep.value > s.number ? "bg-emerald-500 text-white" : "bg-slate-100 text-slate-400"])}">${ssrInterpolate(currentStep.value > s.number ? "✓" : s.number)}</div><span class="${ssrRenderClass(["text-[10px] hidden sm:block font-bold truncate", currentStep.value === s.number ? "text-indigo-600" : "text-slate-400"])}">${ssrInterpolate(s.title)}</span></div>`);
			});
			_push(`<!--]--></div></div>`);
			if (Object.keys(unref(form).errors).length > 0) {
				_push(`<div class="mb-6 p-4 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-700 space-y-1"><p class="font-bold">Perhatian! Ada beberapa data yang perlu diperbaiki:</p><ul class="list-disc pl-5 space-y-0.5"><!--[-->`);
				ssrRenderList(unref(form).errors, (err, field) => {
					_push(`<li>${ssrInterpolate(err)}</li>`);
				});
				_push(`<!--]--></ul></div>`);
			} else _push(`<!---->`);
			_push(`<form>`);
			if (currentStep.value === 1) {
				_push(`<div class="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-6"><div><h2 class="text-xl font-black text-slate-900 tracking-tight">Langkah 1: Pilih Gelombang &amp; Jalur Pendaftaran</h2><p class="text-xs text-slate-500 mt-1">Pastikan gelombang yang dipilih sesuai dengan kriteria pendaftaran Anda.</p></div><div class="space-y-2"><label class="block text-xs font-bold text-slate-700">Gelombang Pendaftaran <span class="text-rose-500">*</span></label><div class="grid grid-cols-1 sm:grid-cols-2 gap-3"><!--[-->`);
				ssrRenderList(__props.batches, (b) => {
					_push(`<label class="${ssrRenderClass(["p-4 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between space-y-2", unref(form).ppdb_batch_id === b.id ? "bg-indigo-50/70 border-indigo-500 ring-2 ring-indigo-500/20" : "bg-slate-50/50 border-slate-200 hover:bg-white"])}"><div class="flex items-center justify-between"><span class="font-black text-slate-900 text-sm">${ssrInterpolate(b.name)}</span><input type="radio"${ssrIncludeBooleanAttr(ssrLooseEqual(unref(form).ppdb_batch_id, b.id)) ? " checked" : ""}${ssrRenderAttr("value", b.id)} class="accent-indigo-600"></div><div class="text-[11px] text-slate-500 space-y-0.5"><p>Tahun: <strong>${ssrInterpolate(b.academic_year?.name || "Baru")}</strong></p><p>Biaya: <strong>${ssrInterpolate(b.registration_fee > 0 ? `Rp ${b.registration_fee.toLocaleString("id-ID")}` : "Gratis")}</strong></p><p>Batas: <strong>${ssrInterpolate(b.end_date)}</strong></p></div></label>`);
				});
				_push(`<!--]--></div></div><div class="space-y-2 pt-4 border-t border-slate-100"><label class="block text-xs font-bold text-slate-700">Jalur Pendaftaran <span class="text-rose-500">*</span></label><div class="grid grid-cols-1 sm:grid-cols-2 gap-3"><!--[-->`);
				ssrRenderList([
					{
						id: "zonasi",
						name: "Jalur Zonasi",
						desc: "Berdasarkan radius jarak domisili ke sekolah"
					},
					{
						id: "prestasi",
						name: "Jalur Prestasi",
						desc: "Berdasarkan nilai rapor dan piagam kejuaraan"
					},
					{
						id: "afirmasi",
						name: "Jalur Afirmasi",
						desc: "Pemegang kartu bantuan KIP / PKH / Disabilitas"
					},
					{
						id: "reguler",
						name: "Jalur Reguler / Umum",
						desc: "Seleksi berkas administrasi dan tes umum"
					},
					{
						id: "pindahan",
						name: "Jalur Pindahan",
						desc: "Perpindahan tugas instansi dinas orang tua"
					}
				], (t) => {
					_push(`<label class="${ssrRenderClass(["p-4 rounded-2xl border cursor-pointer transition-all flex items-start justify-between gap-3", unref(form).track === t.id ? "bg-indigo-50/70 border-indigo-500 ring-2 ring-indigo-500/20" : "bg-slate-50/50 border-slate-200 hover:bg-white"])}"><div><span class="font-bold text-slate-900 text-xs block">${ssrInterpolate(t.name)}</span><span class="text-[11px] text-slate-400 leading-tight block mt-0.5">${ssrInterpolate(t.desc)}</span></div><input type="radio"${ssrIncludeBooleanAttr(ssrLooseEqual(unref(form).track, t.id)) ? " checked" : ""}${ssrRenderAttr("value", t.id)} class="accent-indigo-600 mt-0.5"></label>`);
				});
				_push(`<!--]--></div></div></div>`);
			} else _push(`<!---->`);
			if (currentStep.value === 2) _push(`<div class="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-5"><div><h2 class="text-xl font-black text-slate-900 tracking-tight">Langkah 2: Data Diri Calon Siswa</h2><p class="text-xs text-slate-500 mt-1">Isikan identitas lengkap calon peserta didik sesuai Kartu Keluarga (KK).</p></div><div class="space-y-4"><div><label class="block text-xs font-bold text-slate-700 mb-1">Nama Lengkap Siswa <span class="text-rose-500">*</span></label><input${ssrRenderAttr("value", unref(form).full_name)} type="text" placeholder="Contoh: Muhammad Rayhan" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"></div><div class="grid grid-cols-1 sm:grid-cols-2 gap-4"><div><label class="block text-xs font-bold text-slate-700 mb-1">Jenis Kelamin <span class="text-rose-500">*</span></label><select class="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"><option value="L"${ssrIncludeBooleanAttr(Array.isArray(unref(form).gender) ? ssrLooseContain(unref(form).gender, "L") : ssrLooseEqual(unref(form).gender, "L")) ? " selected" : ""}>Laki-laki (L)</option><option value="P"${ssrIncludeBooleanAttr(Array.isArray(unref(form).gender) ? ssrLooseContain(unref(form).gender, "P") : ssrLooseEqual(unref(form).gender, "P")) ? " selected" : ""}>Perempuan (P)</option></select></div><div><label class="block text-xs font-bold text-slate-700 mb-1">Agama</label><select class="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"><option value="Islam"${ssrIncludeBooleanAttr(Array.isArray(unref(form).religion) ? ssrLooseContain(unref(form).religion, "Islam") : ssrLooseEqual(unref(form).religion, "Islam")) ? " selected" : ""}>Islam</option><option value="Kristen Protestan"${ssrIncludeBooleanAttr(Array.isArray(unref(form).religion) ? ssrLooseContain(unref(form).religion, "Kristen Protestan") : ssrLooseEqual(unref(form).religion, "Kristen Protestan")) ? " selected" : ""}>Kristen Protestan</option><option value="Katolik"${ssrIncludeBooleanAttr(Array.isArray(unref(form).religion) ? ssrLooseContain(unref(form).religion, "Katolik") : ssrLooseEqual(unref(form).religion, "Katolik")) ? " selected" : ""}>Katolik</option><option value="Hindu"${ssrIncludeBooleanAttr(Array.isArray(unref(form).religion) ? ssrLooseContain(unref(form).religion, "Hindu") : ssrLooseEqual(unref(form).religion, "Hindu")) ? " selected" : ""}>Hindu</option><option value="Buddha"${ssrIncludeBooleanAttr(Array.isArray(unref(form).religion) ? ssrLooseContain(unref(form).religion, "Buddha") : ssrLooseEqual(unref(form).religion, "Buddha")) ? " selected" : ""}>Buddha</option><option value="Konghucu"${ssrIncludeBooleanAttr(Array.isArray(unref(form).religion) ? ssrLooseContain(unref(form).religion, "Konghucu") : ssrLooseEqual(unref(form).religion, "Konghucu")) ? " selected" : ""}>Konghucu</option></select></div></div><div class="grid grid-cols-1 sm:grid-cols-2 gap-4"><div><label class="block text-xs font-bold text-slate-700 mb-1">NISN (10 Digit)</label><input${ssrRenderAttr("value", unref(form).nisn)} type="text" maxlength="20" placeholder="Contoh: 0098765432" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"></div><div><label class="block text-xs font-bold text-slate-700 mb-1">NIK Siswa (16 Digit KK)</label><input${ssrRenderAttr("value", unref(form).nik)} type="text" maxlength="20" placeholder="Contoh: 3201234567890001" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"></div></div><div class="grid grid-cols-1 sm:grid-cols-2 gap-4"><div><label class="block text-xs font-bold text-slate-700 mb-1">Tempat Lahir <span class="text-rose-500">*</span></label><input${ssrRenderAttr("value", unref(form).birth_place)} type="text" placeholder="Kota/Kabupaten kelahiran" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"></div><div><label class="block text-xs font-bold text-slate-700 mb-1">Tanggal Lahir <span class="text-rose-500">*</span></label><input${ssrRenderAttr("value", unref(form).birth_date)} type="date" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"></div></div><div><label class="block text-xs font-bold text-slate-700 mb-1">Asal Sekolah Sebelumnya <span class="text-rose-500">*</span></label><input${ssrRenderAttr("value", unref(form).previous_school)} type="text" placeholder="Contoh: SMP Negeri 1 Jakarta / MTs Negeri" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"></div><div class="grid grid-cols-1 sm:grid-cols-2 gap-4"><div><label class="block text-xs font-bold text-slate-700 mb-1">No. WhatsApp / HP Siswa <span class="text-rose-500">*</span></label><input${ssrRenderAttr("value", unref(form).phone_number)} type="tel" placeholder="Contoh: 081234567890" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"></div><div><label class="block text-xs font-bold text-slate-700 mb-1">Alamat Email Aktif</label><input${ssrRenderAttr("value", unref(form).email)} type="email" placeholder="nama@email.com" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"></div></div><div><label class="block text-xs font-bold text-slate-700 mb-1">Alamat Tempat Tinggal Lengkap <span class="text-rose-500">*</span></label><textarea rows="3" placeholder="Jalan, RT/RW, Kelurahan, Kecamatan, Kota/Kabupaten" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden">${ssrInterpolate(unref(form).address)}</textarea></div></div></div>`);
			else _push(`<!---->`);
			if (currentStep.value === 3) _push(`<div class="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-5"><div><h2 class="text-xl font-black text-slate-900 tracking-tight">Langkah 3: Data Orang Tua / Wali Murid</h2><p class="text-xs text-slate-500 mt-1">Digunakan untuk konfirmasi pendaftaran dan kontak darurat sekolah.</p></div><div class="space-y-4"><div><label class="block text-xs font-bold text-slate-700 mb-1">Nama Ayah / Ibu / Wali <span class="text-rose-500">*</span></label><input${ssrRenderAttr("value", unref(form).parent_name)} type="text" placeholder="Nama lengkap orang tua" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"></div><div class="grid grid-cols-1 sm:grid-cols-2 gap-4"><div><label class="block text-xs font-bold text-slate-700 mb-1">No. WhatsApp Orang Tua <span class="text-rose-500">*</span></label><input${ssrRenderAttr("value", unref(form).parent_phone)} type="tel" placeholder="Contoh: 081298765432" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"></div><div><label class="block text-xs font-bold text-slate-700 mb-1">Pekerjaan Orang Tua</label><input${ssrRenderAttr("value", unref(form).parent_job)} type="text" placeholder="PNS / Wiraswasta / Karyawan / Buruh" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"></div></div><div><label class="block text-xs font-bold text-slate-700 mb-1">Rentang Penghasilan Bulanan</label><select class="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"><option value="&lt; Rp 1.500.000"${ssrIncludeBooleanAttr(Array.isArray(unref(form).parent_income) ? ssrLooseContain(unref(form).parent_income, "< Rp 1.500.000") : ssrLooseEqual(unref(form).parent_income, "< Rp 1.500.000")) ? " selected" : ""}>&lt; Rp 1.500.000</option><option value="Rp 1.500.000 - Rp 3.000.000"${ssrIncludeBooleanAttr(Array.isArray(unref(form).parent_income) ? ssrLooseContain(unref(form).parent_income, "Rp 1.500.000 - Rp 3.000.000") : ssrLooseEqual(unref(form).parent_income, "Rp 1.500.000 - Rp 3.000.000")) ? " selected" : ""}>Rp 1.500.000 - Rp 3.000.000</option><option value="Rp 3.000.000 - Rp 5.000.000"${ssrIncludeBooleanAttr(Array.isArray(unref(form).parent_income) ? ssrLooseContain(unref(form).parent_income, "Rp 3.000.000 - Rp 5.000.000") : ssrLooseEqual(unref(form).parent_income, "Rp 3.000.000 - Rp 5.000.000")) ? " selected" : ""}>Rp 3.000.000 - Rp 5.000.000</option><option value="Rp 5.000.000 - Rp 10.000.000"${ssrIncludeBooleanAttr(Array.isArray(unref(form).parent_income) ? ssrLooseContain(unref(form).parent_income, "Rp 5.000.000 - Rp 10.000.000") : ssrLooseEqual(unref(form).parent_income, "Rp 5.000.000 - Rp 10.000.000")) ? " selected" : ""}>Rp 5.000.000 - Rp 10.000.000</option><option value="&gt; Rp 10.000.000"${ssrIncludeBooleanAttr(Array.isArray(unref(form).parent_income) ? ssrLooseContain(unref(form).parent_income, "> Rp 10.000.000") : ssrLooseEqual(unref(form).parent_income, "> Rp 10.000.000")) ? " selected" : ""}>&gt; Rp 10.000.000</option></select></div></div></div>`);
			else _push(`<!---->`);
			if (currentStep.value === 4) {
				_push(`<div class="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-5"><div><h2 class="text-xl font-black text-slate-900 tracking-tight">Langkah 4: Peminatan Jurusan &amp; Prestasi</h2><p class="text-xs text-slate-500 mt-1">Pilih program keahlian yang diminati serta informasi pendukung seleksi.</p></div><div class="space-y-4">`);
				if (__props.departments.length > 0) {
					_push(`<div class="grid grid-cols-1 sm:grid-cols-2 gap-4"><div><label class="block text-xs font-bold text-slate-700 mb-1">Pilihan Jurusan 1 (Utama)</label><select class="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"><option value=""${ssrIncludeBooleanAttr(Array.isArray(unref(form).department_id) ? ssrLooseContain(unref(form).department_id, "") : ssrLooseEqual(unref(form).department_id, "")) ? " selected" : ""}>-- Pilih Jurusan Utama --</option><!--[-->`);
					ssrRenderList(__props.departments, (d) => {
						_push(`<option${ssrRenderAttr("value", d.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(form).department_id) ? ssrLooseContain(unref(form).department_id, d.id) : ssrLooseEqual(unref(form).department_id, d.id)) ? " selected" : ""}>${ssrInterpolate(d.name)}</option>`);
					});
					_push(`<!--]--></select></div><div><label class="block text-xs font-bold text-slate-700 mb-1">Pilihan Jurusan 2 (Cadangan)</label><select class="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"><option value=""${ssrIncludeBooleanAttr(Array.isArray(unref(form).second_department_id) ? ssrLooseContain(unref(form).second_department_id, "") : ssrLooseEqual(unref(form).second_department_id, "")) ? " selected" : ""}>-- Pilihan Kedua (Opsional) --</option><!--[-->`);
					ssrRenderList(__props.departments, (d) => {
						_push(`<option${ssrRenderAttr("value", d.id)}${ssrIncludeBooleanAttr(Array.isArray(unref(form).second_department_id) ? ssrLooseContain(unref(form).second_department_id, d.id) : ssrLooseEqual(unref(form).second_department_id, d.id)) ? " selected" : ""}>${ssrInterpolate(d.name)}</option>`);
					});
					_push(`<!--]--></select></div></div>`);
				} else _push(`<!---->`);
				if (unref(form).track === "zonasi") _push(`<div class="p-4 bg-blue-50/60 border border-blue-200 rounded-2xl space-y-2"><label class="block text-xs font-bold text-blue-900">Perkiraan Jarak Rumah ke Sekolah (Meter)</label><input${ssrRenderAttr("value", unref(form).distance_meters)} type="number" placeholder="Contoh: 1200 (dalam meter)" class="w-full px-4 py-2 bg-white border border-blue-300 rounded-xl text-xs focus:ring-2 focus:ring-blue-500 focus:outline-hidden"><p class="text-[11px] text-blue-700 leading-relaxed">Jarak akan diverifikasi panitia berdasarkan titik alamat Kartu Keluarga.</p></div>`);
				else _push(`<!---->`);
				if (unref(form).track === "prestasi") _push(`<div class="p-4 bg-amber-50/60 border border-amber-200 rounded-2xl space-y-3"><div><label class="block text-xs font-bold text-amber-900 mb-1">Nilai Rata-rata Rapor (Skala 0 - 100)</label><input${ssrRenderAttr("value", unref(form).average_report_score)} type="number" step="0.1" placeholder="Contoh: 88.5" class="w-full px-4 py-2 bg-white border border-amber-300 rounded-xl text-xs focus:ring-2 focus:ring-amber-500 focus:outline-hidden"></div><div><label class="block text-xs font-bold text-amber-900 mb-1">Uraian Prestasi / Piagam Kejuaraan</label><textarea rows="2" placeholder="Contoh: Juara 1 OSN Matematika Tingkat Kota 2025" class="w-full px-4 py-2 bg-white border border-amber-300 rounded-xl text-xs focus:ring-2 focus:ring-amber-500 focus:outline-hidden">${ssrInterpolate(unref(form).achievements)}</textarea></div></div>`);
				else _push(`<!---->`);
				_push(`</div></div>`);
			} else _push(`<!---->`);
			if (currentStep.value === 5) {
				_push(`<div class="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-6"><div><h2 class="text-xl font-black text-slate-900 tracking-tight">Langkah 5: Unggah Berkas Persyaratan</h2><p class="text-xs text-slate-500 mt-1">Unggah dokumen pendukung dalam format gambar (JPG/PNG) atau PDF maksimal 3 MB.</p></div><div class="grid grid-cols-1 sm:grid-cols-2 gap-4"><div class="p-4 border border-slate-200 rounded-2xl bg-slate-50 space-y-2"><label class="block text-xs font-bold text-slate-800">1. Pas Foto Siswa (3x4)</label><input type="file" accept="image/jpeg,image/png" class="block w-full text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-indigo-50 file:text-indigo-700">`);
				if (photoPreview.value) _push(`<div class="pt-2"><img${ssrRenderAttr("src", photoPreview.value)} alt="Preview Foto" class="w-20 h-24 object-cover rounded-xl border border-slate-300 shadow-xs"></div>`);
				else _push(`<!---->`);
				_push(`</div><div class="p-4 border border-slate-200 rounded-2xl bg-slate-50 space-y-2"><label class="block text-xs font-bold text-slate-800">2. Scan Kartu Keluarga (KK)</label><input type="file" accept=".pdf,image/jpeg,image/png" class="block w-full text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-indigo-50 file:text-indigo-700"></div><div class="p-4 border border-slate-200 rounded-2xl bg-slate-50 space-y-2"><label class="block text-xs font-bold text-slate-800">3. Scan Akta Kelahiran</label><input type="file" accept=".pdf,image/jpeg,image/png" class="block w-full text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-indigo-50 file:text-indigo-700"></div><div class="p-4 border border-slate-200 rounded-2xl bg-slate-50 space-y-2"><label class="block text-xs font-bold text-slate-800">4. Scan Ijazah / SKL Rapor</label><input type="file" accept=".pdf,image/jpeg,image/png" class="block w-full text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-indigo-50 file:text-indigo-700"></div></div><div class="pt-4 border-t border-slate-100"><label class="flex items-start gap-3 p-4 bg-indigo-50/60 border border-indigo-100 rounded-2xl cursor-pointer"><input type="checkbox"${ssrIncludeBooleanAttr(Array.isArray(unref(form).agreement) ? ssrLooseContain(unref(form).agreement, null) : unref(form).agreement) ? " checked" : ""} class="mt-0.5 accent-indigo-600 rounded"><span class="text-xs text-indigo-900 leading-relaxed"> Saya menyatakan dengan sesungguhnya bahwa seluruh data dan dokumen yang saya isikan adalah <strong>benar dan dapat dipertanggungjawabkan</strong> secara hukum. </span></label></div></div>`);
			} else _push(`<!---->`);
			_push(`<div class="flex items-center justify-between pt-6">`);
			if (currentStep.value > 1) _push(`<button type="button" class="px-5 py-2.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-bold transition-all"> ← Kembali </button>`);
			else _push(`<div></div>`);
			if (currentStep.value < 5) _push(`<button type="button" class="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black shadow-md shadow-indigo-600/20 transition-all flex items-center gap-1.5"> Lanjutkan → </button>`);
			else {
				_push(`<button type="submit"${ssrIncludeBooleanAttr(unref(form).processing || !unref(form).agreement) ? " disabled" : ""} class="px-8 py-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-2xl text-xs font-black shadow-lg shadow-emerald-600/30 transition-all flex items-center gap-2">`);
				if (unref(form).processing) _push(`<span>Mengirim Pendaftaran...</span>`);
				else _push(`<span>✓ Kirim Pendaftaran &amp; Dapatkan Bukti</span>`);
				_push(`</button>`);
			}
			_push(`</div></form></main></div><!--]-->`);
		};
	}
};
var _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Ppdb/Public/Register.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
