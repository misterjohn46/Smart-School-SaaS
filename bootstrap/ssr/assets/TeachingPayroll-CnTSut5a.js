import { computed, ref, unref, useSSRContext, watch } from "vue";
import { ssrIncludeBooleanAttr, ssrInterpolate, ssrLooseContain, ssrLooseEqual, ssrRenderAttr, ssrRenderClass, ssrRenderComponent, ssrRenderList } from "vue/server-renderer";
import { Head, useForm, usePage } from "@inertiajs/vue3";
import { t as _sfc_main$1 } from "./Sidebar-sUaArL0x.js";
// resources/js/Pages/Finance/TeachingPayroll.vue
var _sfc_main = {
	__name: "TeachingPayroll",
	__ssrInlineRender: true,
	props: {
		month: String,
		monthLabel: String,
		teachers: {
			type: Array,
			default: () => []
		},
		settings: {
			type: Object,
			default: () => ({
				payroll_mode: "combined",
				count_late_as_present: true
			})
		},
		review: {
			type: Object,
			default: () => ({
				mode: "combined",
				rows: [],
				attendance_rows: [],
				teaching_total: 0,
				attendance_total: 0,
				issues: [],
				total: 0
			})
		},
		fingerprint: String,
		locked: Boolean,
		paidAt: String,
		paidAtFormatted: String,
		schoolInfo: {
			type: Object,
			default: () => ({ name: "Sekolah" })
		},
		flashStatus: String
	},
	setup(__props) {
		const props = __props;
		const page = usePage();
		const activeTab = ref("recap");
		const month = ref(props.month);
		const teacherId = ref("");
		ref(null);
		const expandedTeacherIds = ref([]);
		const rateForm = useForm({
			teaching_rate_per_jp: 0,
			attendance_rate_per_day: 0
		});
		const settingsForm = useForm({
			payroll_mode: props.settings?.payroll_mode || "combined",
			count_late_as_present: props.settings?.count_late_as_present ?? true
		});
		const periodForm = useForm({
			month: props.month,
			fingerprint: props.fingerprint
		});
		const rupiah = new Intl.NumberFormat("id-ID", {
			style: "currency",
			currency: "IDR",
			maximumFractionDigits: 0
		});
		const modeOptions = [
			{
				value: "combined",
				label: "Kombinasi (Datang + Mengajar JP)",
				desc: "Guru menerima honor harian setiap datang DAN honor tambahan per JP mengajar."
			},
			{
				value: "attendance_only",
				label: "Per Datang Saja (Kehadiran Harian)",
				desc: "Honor dihitung dari jumlah hari guru hadir di sekolah (presensi harian)."
			},
			{
				value: "teaching_only",
				label: "Per Jam Mengajar Saja (JP)",
				desc: "Honor hanya dihitung dari JP jurnal mengajar yang sudah diverifikasi."
			}
		];
		const activeModeLabel = computed(() => {
			const mode = props.review?.mode || props.settings?.payroll_mode || "combined";
			return modeOptions.find((m) => m.value === mode)?.label || "Kombinasi (Datang + Mengajar JP)";
		});
		const totals = computed(() => {
			const map = /* @__PURE__ */ new Map();
			for (const row of props.review?.rows || []) {
				const current = map.get(row.teacher_id) ?? {
					teacher_id: row.teacher_id,
					name: row.teacher,
					teaching_rate: Number(row.rate) || 0,
					jp: 0,
					teaching_amount: 0,
					attendance_rate: 0,
					attendance_days: 0,
					attendance_amount: 0,
					total_amount: 0,
					rows: [],
					attendance_rows: []
				};
				current.jp += Number(row.jp) || 0;
				current.teaching_amount += Number(row.amount) || 0;
				current.total_amount += Number(row.amount) || 0;
				current.rows.push(row);
				map.set(row.teacher_id, current);
			}
			for (const att of props.review?.attendance_rows || []) {
				const current = map.get(att.teacher_id) ?? {
					teacher_id: att.teacher_id,
					name: att.teacher,
					teaching_rate: 0,
					jp: 0,
					teaching_amount: 0,
					attendance_rate: Number(att.rate) || 0,
					attendance_days: 0,
					attendance_amount: 0,
					total_amount: 0,
					rows: [],
					attendance_rows: []
				};
				current.attendance_rate = Number(att.rate) || current.attendance_rate;
				current.attendance_days += 1;
				current.attendance_amount += Number(att.amount) || 0;
				current.total_amount += Number(att.amount) || 0;
				current.attendance_rows.push(att);
				map.set(att.teacher_id, current);
			}
			return [...map.values()].sort((a, b) => a.name.localeCompare(b.name));
		});
		const totalJp = computed(() => totals.value.reduce((acc, item) => acc + item.jp, 0));
		const totalAttendanceDays = computed(() => totals.value.reduce((acc, item) => acc + item.attendance_days, 0));
		const activeRatedTeachersCount = computed(() => (props.teachers || []).filter((t) => Number(t.teaching_rate_per_jp) > 0 || Number(t.attendance_rate_per_day) > 0).length);
		const periodStatusInfo = computed(() => {
			if (props.paidAt) return {
				label: "Sudah Dibayar",
				sub: props.paidAtFormatted || props.paidAt,
				badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
				textClass: "text-emerald-600"
			};
			if (props.locked) return {
				label: "Dikunci",
				sub: "Menunggu pencairan / tandai dibayar",
				badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200",
				textClass: "text-indigo-600"
			};
			return {
				label: "Draf",
				sub: "Tarif & skema masih dapat diubah",
				badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
				textClass: "text-amber-600"
			};
		});
		watch(() => props.month, (value) => {
			month.value = value;
		});
		watch(() => props.settings, (val) => {
			if (!val) return;
			settingsForm.payroll_mode = val.payroll_mode || "combined";
			settingsForm.count_late_as_present = !!val.count_late_as_present;
		});
		watch(teacherId, (id) => {
			rateForm.clearErrors();
			const found = props.teachers.find((teacher) => Number(teacher.id) === Number(id));
			rateForm.teaching_rate_per_jp = found?.teaching_rate_per_jp ?? 0;
			rateForm.attendance_rate_per_day = found?.attendance_rate_per_day ?? 0;
		});
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push(ssrRenderComponent(unref(Head), { title: "Honor Guru (Per Datang & Per JP)" }, null, _parent));
			_push(`<div class="min-h-screen bg-slate-50 font-sans text-slate-800 flex">`);
			_push(ssrRenderComponent(_sfc_main$1, { sectionTitle: "Operasional Sekolah" }, null, _parent));
			_push(`<div class="flex-1 lg:pl-64 flex flex-col min-w-0"><header class="h-auto min-h-16 py-3 border-b border-slate-200 bg-white sticky top-0 z-30 px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 shadow-sm"><div class="flex items-center gap-3 min-w-0"><div class="p-2 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 shrink-0"><svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"></path></svg></div><div class="min-w-0"><h1 class="font-bold text-base sm:text-lg text-slate-900 leading-tight truncate"> Honor Guru (Per Datang &amp; Per JP) </h1><p class="text-xs text-slate-500 truncate">${ssrInterpolate(__props.schoolInfo?.name)} • Skema Aktif: <strong>${ssrInterpolate(activeModeLabel.value)}</strong></p></div></div><div class="flex flex-wrap items-center gap-2 shrink-0"><form class="flex items-center gap-2"><input${ssrRenderAttr("value", month.value)} type="month" required aria-label="Periode Bulan" class="rounded-xl border-slate-300 text-xs sm:text-sm py-1.5 focus:border-indigo-500 focus:ring-indigo-500"><button type="submit" class="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold transition"> Tampilkan </button></form><a${ssrRenderAttr("href", _ctx.route("finance.teaching-payroll.pdf", { month: props.month }))} target="_blank" rel="noopener" class="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-xs sm:text-sm font-semibold transition inline-flex items-center gap-1.5"><span>Unduh PDF</span></a></div></header><main class="flex-1 p-4 sm:p-6 space-y-6 max-w-7xl w-full mx-auto">`);
			if (__props.flashStatus) _push(`<div role="status" class="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800">${ssrInterpolate(__props.flashStatus)}</div>`);
			else _push(`<!---->`);
			if (unref(page).props.errors?.month) _push(`<div role="alert" class="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-800">${ssrInterpolate(unref(page).props.errors.month)}</div>`);
			else _push(`<!---->`);
			if (unref(periodForm).errors.period) _push(`<div role="alert" class="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-800">${ssrInterpolate(unref(periodForm).errors.period)}</div>`);
			else _push(`<!---->`);
			_push(`<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><div class="text-xs font-medium text-slate-500">Total Honor (${ssrInterpolate(__props.monthLabel || props.month)})</div><div class="mt-2 flex items-baseline justify-between gap-2"><span class="text-xl sm:text-2xl font-bold text-slate-900 truncate">${ssrInterpolate(unref(rupiah).format(__props.review?.total || 0))}</span><span class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 shrink-0">Total</span></div><p class="text-[11px] text-slate-400 mt-1 truncate"> Datang: ${ssrInterpolate(unref(rupiah).format(__props.review?.attendance_total || 0))} • JP: ${ssrInterpolate(unref(rupiah).format(__props.review?.teaching_total ?? __props.review?.total ?? 0))}</p></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><div class="text-xs font-medium text-slate-500">Rekap Kehadiran &amp; JP</div><div class="mt-2 flex items-baseline justify-between"><span class="text-xl sm:text-2xl font-bold text-indigo-600">${ssrInterpolate(totalAttendanceDays.value)} Hari • ${ssrInterpolate(totalJp.value)} JP</span></div><p class="text-[11px] text-slate-400 mt-1">${ssrInterpolate(totals.value.length)} guru masuk daftar honor</p></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><div class="text-xs font-medium text-slate-500">Guru Bertarif Aktif</div><div class="mt-2 flex items-baseline justify-between"><span class="text-2xl font-bold text-slate-900">${ssrInterpolate(activeRatedTeachersCount.value)} <span class="text-sm font-normal text-slate-400">/ ${ssrInterpolate(__props.teachers.length)}</span></span><span class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-sky-50 text-sky-700">Terdaftar</span></div><p class="text-[11px] text-slate-400 mt-1">Memiliki tarif hadir atau tarif per JP</p></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><div class="text-xs font-medium text-slate-500">Status Periode</div><div class="mt-2 flex items-center justify-between gap-2"><span class="${ssrRenderClass([periodStatusInfo.value.textClass, "text-lg font-bold"])}">${ssrInterpolate(periodStatusInfo.value.label)}</span><span class="${ssrRenderClass([periodStatusInfo.value.badgeClass, "text-[11px] font-semibold px-2.5 py-0.5 rounded-full border"])}">${ssrInterpolate(props.month)}</span></div><p class="text-[11px] text-slate-400 mt-1 truncate">${ssrInterpolate(periodStatusInfo.value.sub)}</p></div></div><div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3"><div class="flex flex-wrap gap-2"><button type="button" class="${ssrRenderClass(["px-4 py-2 rounded-xl text-sm font-semibold transition border", activeTab.value === "recap" ? "bg-indigo-600 text-white border-indigo-600 shadow-sm" : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"])}"> Rekap Honor (${ssrInterpolate(__props.monthLabel || props.month)}) </button><button type="button" class="${ssrRenderClass(["px-4 py-2 rounded-xl text-sm font-semibold transition border inline-flex items-center gap-2", activeTab.value === "rates" ? "bg-indigo-600 text-white border-indigo-600 shadow-sm" : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"])}"><span>Skema &amp; Tarif Guru</span><span class="${ssrRenderClass([activeTab.value === "rates" ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600", "px-1.5 py-0.5 text-[11px] rounded-full font-bold"])}">${ssrInterpolate(__props.teachers.length)}</span></button></div><div class="flex items-center gap-2">`);
			if (!__props.locked) _push(`<button type="button"${ssrIncludeBooleanAttr(unref(periodForm).processing || !__props.review?.total || !!__props.review?.issues?.length) ? " disabled" : ""} class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold transition shadow-sm disabled:opacity-50"> Kunci Rekap Periode </button>`);
			else if (!__props.paidAt) _push(`<button type="button"${ssrIncludeBooleanAttr(unref(periodForm).processing) ? " disabled" : ""} class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold transition shadow-sm disabled:opacity-50"> Tandai Sudah Dibayar </button>`);
			else _push(`<!---->`);
			_push(`</div></div>`);
			if (activeTab.value === "recap") {
				_push(`<section class="space-y-4">`);
				if (__props.review?.issues?.length) {
					_push(`<div class="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-900"><div class="font-bold"> Periksa Jurnal Sebelum Mengunci Periode (${ssrInterpolate(__props.review.issues.length)} Catatan) </div><ul class="mt-2 list-disc space-y-1 pl-5 text-xs sm:text-sm text-amber-800"><!--[-->`);
					ssrRenderList(__props.review.issues, (issue, index) => {
						_push(`<li>${ssrInterpolate(issue)}</li>`);
					});
					_push(`<!--]--></ul></div>`);
				} else _push(`<!---->`);
				_push(`<div class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden"><div class="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2"><div><h2 class="text-sm font-bold text-slate-900">Rekapitulasi Honorarium per Guru</h2><p class="text-xs text-slate-500">Menampilkan komponen honor kehadiran (per datang) dan honor jam mengajar (per JP).</p></div><span class="${ssrRenderClass([periodStatusInfo.value.badgeClass, "inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border"])}">${ssrInterpolate(periodStatusInfo.value.label)}</span></div><div class="overflow-x-auto"><table class="min-w-full divide-y divide-slate-200 text-sm"><thead class="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500"><tr><th class="px-4 py-3 text-center w-12">No</th><th class="px-4 py-3 text-left">Nama Guru</th><th class="px-4 py-3 text-center">Kehadiran (Datang)</th><th class="px-4 py-3 text-right">Honor Datang</th><th class="px-4 py-3 text-center">Mengajar (JP)</th><th class="px-4 py-3 text-right">Honor JP</th><th class="px-4 py-3 text-right">Total Terima</th><th class="px-4 py-3 text-right">Detail</th></tr></thead><tbody class="divide-y divide-slate-100 bg-white"><!--[-->`);
				ssrRenderList(totals.value, (teacher, idx) => {
					_push(`<!--[--><tr class="hover:bg-slate-50/80 transition"><td class="px-4 py-3.5 text-center font-semibold text-slate-500">${ssrInterpolate(idx + 1)}</td><td class="px-4 py-3.5 font-semibold text-slate-900">${ssrInterpolate(teacher.name)}</td><td class="px-4 py-3.5 text-center"><span class="inline-flex items-center px-2.5 py-0.5 rounded-lg bg-sky-50 text-sky-700 border border-sky-200 text-xs font-bold">${ssrInterpolate(teacher.attendance_days)} Hari </span>`);
					if (teacher.attendance_rate > 0) _push(`<div class="text-[11px] text-slate-400 mt-0.5"> @ ${ssrInterpolate(unref(rupiah).format(teacher.attendance_rate))}</div>`);
					else _push(`<!---->`);
					_push(`</td><td class="px-4 py-3.5 text-right text-slate-700 font-medium">${ssrInterpolate(unref(rupiah).format(teacher.attendance_amount))}</td><td class="px-4 py-3.5 text-center"><span class="inline-flex items-center px-2.5 py-0.5 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-bold">${ssrInterpolate(teacher.jp)} JP </span>`);
					if (teacher.teaching_rate > 0) _push(`<div class="text-[11px] text-slate-400 mt-0.5"> @ ${ssrInterpolate(unref(rupiah).format(teacher.teaching_rate))}</div>`);
					else _push(`<!---->`);
					_push(`</td><td class="px-4 py-3.5 text-right text-slate-700 font-medium">${ssrInterpolate(unref(rupiah).format(teacher.teaching_amount))}</td><td class="px-4 py-3.5 text-right font-bold text-slate-900">${ssrInterpolate(unref(rupiah).format(teacher.total_amount))}</td><td class="px-4 py-3.5 text-right"><button type="button" class="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition">${ssrInterpolate(expandedTeacherIds.value.includes(teacher.teacher_id) ? "Tutup" : "Rincian")}</button></td></tr>`);
					if (expandedTeacherIds.value.includes(teacher.teacher_id)) {
						_push(`<tr class="bg-slate-50/70"><td colspan="8" class="px-6 py-4 space-y-3">`);
						if (teacher.attendance_rows.length) {
							_push(`<div class="rounded-xl border border-sky-200 bg-white overflow-hidden"><div class="px-3 py-2 bg-sky-50 border-b border-sky-100 text-xs font-bold text-sky-900"> Rincian Kehadiran Harian (Per Datang) </div><table class="min-w-full divide-y divide-slate-100 text-xs"><thead class="bg-slate-50 text-slate-500"><tr><th class="px-3 py-2 text-left">Tanggal</th><th class="px-3 py-2 text-center">Status</th><th class="px-3 py-2 text-center">Jam Masuk</th><th class="px-3 py-2 text-center">Metode Presensi</th><th class="px-3 py-2 text-right">Nominal</th></tr></thead><tbody class="divide-y divide-slate-100"><!--[-->`);
							ssrRenderList(teacher.attendance_rows, (att) => {
								_push(`<tr><td class="px-3 py-2 font-mono text-slate-700">${ssrInterpolate(att.date)}</td><td class="px-3 py-2 text-center uppercase font-semibold">${ssrInterpolate(att.status)}</td><td class="px-3 py-2 text-center">${ssrInterpolate(att.time_in)} WIB</td><td class="px-3 py-2 text-center text-slate-500">${ssrInterpolate(att.method)}</td><td class="px-3 py-2 text-right font-semibold text-slate-900">${ssrInterpolate(unref(rupiah).format(att.amount))}</td></tr>`);
							});
							_push(`<!--]--></tbody></table></div>`);
						} else _push(`<!---->`);
						if (teacher.rows.length) {
							_push(`<div class="rounded-xl border border-indigo-200 bg-white overflow-hidden"><div class="px-3 py-2 bg-indigo-50 border-b border-indigo-100 text-xs font-bold text-indigo-900"> Rincian Jurnal Mengajar Terverifikasi (Per JP) </div><table class="min-w-full divide-y divide-slate-100 text-xs"><thead class="bg-slate-50 text-slate-500"><tr><th class="px-3 py-2 text-left">Tanggal</th><th class="px-3 py-2 text-left">Kelas &amp; Mata Pelajaran</th><th class="px-3 py-2 text-left">Topik Pembahasan</th><th class="px-3 py-2 text-center">JP</th><th class="px-3 py-2 text-right">Nominal</th></tr></thead><tbody class="divide-y divide-slate-100"><!--[-->`);
							ssrRenderList(teacher.rows, (row) => {
								_push(`<tr><td class="px-3 py-2 font-mono text-slate-600 whitespace-nowrap">${ssrInterpolate(row.date)}</td><td class="px-3 py-2 text-slate-700"><strong>${ssrInterpolate(row.classroom || "-")}</strong> • ${ssrInterpolate(row.subject || "-")}</td><td class="px-3 py-2 text-slate-600">${ssrInterpolate(row.topic)}</td><td class="px-3 py-2 text-center font-semibold">${ssrInterpolate(row.jp)} JP</td><td class="px-3 py-2 text-right font-semibold text-slate-900">${ssrInterpolate(unref(rupiah).format(row.amount))}</td></tr>`);
							});
							_push(`<!--]--></tbody></table></div>`);
						} else _push(`<!---->`);
						_push(`</td></tr>`);
					} else _push(`<!---->`);
					_push(`<!--]-->`);
				});
				_push(`<!--]-->`);
				if (!totals.value.length) _push(`<tr><td colspan="8" class="px-4 py-12 text-center text-slate-500"> Belum ada presensi hadir atau JP jurnal terverifikasi pada periode ini untuk guru dengan tarif aktif. </td></tr>`);
				else _push(`<!---->`);
				_push(`</tbody></table></div></div></section>`);
			} else _push(`<!---->`);
			if (activeTab.value === "rates") {
				_push(`<section class="space-y-4"><div class="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm"><h2 class="text-sm font-bold text-slate-900">Skema Penggajian Sekolah</h2><p class="text-xs text-slate-500 mt-0.5"> Pilih kebijakan perhitungan honor yang berlaku untuk sekolah Anda pada periode yang masih berstatus Draf. </p><form class="mt-4 space-y-4"><div class="grid grid-cols-1 md:grid-cols-3 gap-3"><!--[-->`);
				ssrRenderList(modeOptions, (opt) => {
					_push(`<label class="${ssrRenderClass(["p-3.5 rounded-xl border cursor-pointer transition", unref(settingsForm).payroll_mode === opt.value ? "bg-indigo-50 border-indigo-500 ring-1 ring-indigo-500" : "bg-white border-slate-200 hover:bg-slate-50"])}"><div class="flex items-center gap-2"><input${ssrIncludeBooleanAttr(ssrLooseEqual(unref(settingsForm).payroll_mode, opt.value)) ? " checked" : ""} type="radio"${ssrRenderAttr("value", opt.value)} class="text-indigo-600 focus:ring-indigo-500"><span class="text-xs font-bold text-slate-900">${ssrInterpolate(opt.label)}</span></div><p class="text-[11px] text-slate-600 mt-1.5 leading-relaxed">${ssrInterpolate(opt.desc)}</p></label>`);
				});
				_push(`<!--]--></div><div class="flex flex-wrap items-center justify-between gap-3 pt-1"><label class="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer"><input${ssrIncludeBooleanAttr(Array.isArray(unref(settingsForm).count_late_as_present) ? ssrLooseContain(unref(settingsForm).count_late_as_present, null) : unref(settingsForm).count_late_as_present) ? " checked" : ""} type="checkbox" class="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"><span>Tetap hitung kehadiran guru berstatus <strong>Terlambat</strong> untuk komponen honor Per Datang</span></label><button type="submit"${ssrIncludeBooleanAttr(unref(settingsForm).processing) ? " disabled" : ""} class="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold transition disabled:opacity-50">${ssrInterpolate(unref(settingsForm).processing ? "Menyimpan..." : "Simpan Skema Sekolah")}</button></div></form></div><div class="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm"><h2 class="text-sm font-bold text-slate-900">Atur Tarif Honor Guru (Per Datang &amp; Per JP)</h2><p class="text-xs text-slate-500 mt-0.5"> Tarif berlaku untuk rekap periode Draf. Isi <strong>0</strong> jika komponen tersebut tidak diberikan untuk guru bersangkutan. </p><form class="mt-4 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"><div class="sm:col-span-2"><label class="block text-xs font-semibold text-slate-700 mb-1">Pilih Guru</label><select required class="w-full rounded-xl border-slate-300 text-sm focus:border-indigo-500 focus:ring-indigo-500"><option value="" disabled${ssrIncludeBooleanAttr(Array.isArray(teacherId.value) ? ssrLooseContain(teacherId.value, "") : ssrLooseEqual(teacherId.value, "")) ? " selected" : ""}>-- Pilih Guru --</option><!--[-->`);
				ssrRenderList(__props.teachers, (teacher) => {
					_push(`<option${ssrRenderAttr("value", teacher.id)}${ssrIncludeBooleanAttr(Array.isArray(teacherId.value) ? ssrLooseContain(teacherId.value, teacher.id) : ssrLooseEqual(teacherId.value, teacher.id)) ? " selected" : ""}>${ssrInterpolate(teacher.full_name)}</option>`);
				});
				_push(`<!--]--></select></div><div><label class="block text-xs font-semibold text-slate-700 mb-1">Tarif Per Datang (Rp/Hari)</label><input${ssrRenderAttr("value", unref(rateForm).attendance_rate_per_day)} type="number" min="0" max="100000000" required class="w-full rounded-xl border-slate-300 text-sm focus:border-indigo-500 focus:ring-indigo-500"></div><div><label class="block text-xs font-semibold text-slate-700 mb-1">Tarif Mengajar (Rp/JP)</label><input${ssrRenderAttr("value", unref(rateForm).teaching_rate_per_jp)} type="number" min="0" max="100000000" required class="w-full rounded-xl border-slate-300 text-sm focus:border-indigo-500 focus:ring-indigo-500"></div><div class="sm:col-span-4 flex justify-end"><button type="submit"${ssrIncludeBooleanAttr(unref(rateForm).processing || !teacherId.value) ? " disabled" : ""} class="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition disabled:opacity-50">${ssrInterpolate(unref(rateForm).processing ? "Menyimpan..." : "Simpan Tarif Guru")}</button></div></form>`);
				if (unref(rateForm).errors.rate || unref(rateForm).errors.teaching_rate_per_jp || unref(rateForm).errors.attendance_rate_per_day) _push(`<p role="alert" class="mt-2 text-xs text-rose-600">${ssrInterpolate(unref(rateForm).errors.rate || unref(rateForm).errors.teaching_rate_per_jp || unref(rateForm).errors.attendance_rate_per_day)}</p>`);
				else if (unref(rateForm).recentlySuccessful) _push(`<p role="status" class="mt-2 text-xs font-semibold text-emerald-600">Tarif berhasil disimpan.</p>`);
				else _push(`<!---->`);
				_push(`</div><div class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden"><div class="px-5 py-4 border-b border-slate-200"><h3 class="text-sm font-bold text-slate-900">Daftar Tarif Guru Saat Ini</h3></div><div class="overflow-x-auto"><table class="min-w-full divide-y divide-slate-200 text-sm"><thead class="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500"><tr><th class="px-4 py-3 text-center w-12">No</th><th class="px-4 py-3 text-left">Nama Guru</th><th class="px-4 py-3 text-right">Tarif Per Datang</th><th class="px-4 py-3 text-right">Tarif Per JP</th><th class="px-4 py-3 text-center">Status</th><th class="px-4 py-3 text-right">Aksi</th></tr></thead><tbody class="divide-y divide-slate-100 bg-white"><!--[-->`);
				ssrRenderList(__props.teachers, (teacher, idx) => {
					_push(`<tr class="hover:bg-slate-50/80 transition"><td class="px-4 py-3 text-center font-semibold text-slate-500">${ssrInterpolate(idx + 1)}</td><td class="px-4 py-3 font-semibold text-slate-900">${ssrInterpolate(teacher.full_name)}</td><td class="px-4 py-3 text-right font-mono font-semibold text-sky-700">${ssrInterpolate(unref(rupiah).format(teacher.attendance_rate_per_day || 0))}</td><td class="px-4 py-3 text-right font-mono font-semibold text-indigo-700">${ssrInterpolate(unref(rupiah).format(teacher.teaching_rate_per_jp || 0))}</td><td class="px-4 py-3 text-center"><span class="${ssrRenderClass([(teacher.teaching_rate_per_jp || 0) > 0 || (teacher.attendance_rate_per_day || 0) > 0 ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-slate-100 text-slate-500 border-slate-200", "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border"])}">${ssrInterpolate((teacher.teaching_rate_per_jp || 0) > 0 || (teacher.attendance_rate_per_day || 0) > 0 ? "Aktif" : "Nonaktif (Rp 0)")}</span></td><td class="px-4 py-3 text-right"><button type="button" class="px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 transition"> Ubah Tarif </button></td></tr>`);
				});
				_push(`<!--]-->`);
				if (!__props.teachers.length) _push(`<tr><td colspan="6" class="px-4 py-10 text-center text-slate-500"> Belum ada data profil guru terdaftar. </td></tr>`);
				else _push(`<!---->`);
				_push(`</tbody></table></div></div></section>`);
			} else _push(`<!---->`);
			_push(`</main></div></div><!--]-->`);
		};
	}
};
var _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Finance/TeachingPayroll.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
