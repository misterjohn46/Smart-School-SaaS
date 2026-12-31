import { computed, createTextVNode, ref, unref, useSSRContext, withCtx } from "vue";
import { ssrIncludeBooleanAttr, ssrInterpolate, ssrLooseContain, ssrLooseEqual, ssrRenderAttr, ssrRenderClass, ssrRenderComponent, ssrRenderList, ssrRenderStyle } from "vue/server-renderer";
import { Head, Link, useForm } from "@inertiajs/vue3";
import { t as _sfc_main$1 } from "./Sidebar-sUaArL0x.js";
// resources/js/Pages/Academic/Cbt/Diagnostics.vue
var _sfc_main = {
	__name: "Diagnostics",
	__ssrInlineRender: true,
	props: {
		diagnostics: Object,
		load: Object,
		nodes: Array,
		exams: Array,
		newNodeToken: String,
		flashStatus: String
	},
	setup(__props) {
		const showNodeModal = ref(false);
		const importExam = ref(null);
		const copiedToken = ref(false);
		const calcRamGb = ref(4);
		const calcKbPerUser = ref(12);
		const estimatedConcurrentUsers = computed(() => {
			const usableMb = Math.max(256, Number(calcRamGb.value || 1) * 1024 - 1024);
			const mbPerUser = Math.max(2, Number(calcKbPerUser.value || 12));
			return Math.max(20, Math.floor(usableMb / mbPerUser));
		});
		const nodeForm = useForm({
			name: "",
			mode: "semi_offline_lan",
			api_domain: "",
			ip_address: "",
			max_concurrent_students: 250,
			notes: ""
		});
		const lanImportForm = useForm({ file: null });
		const statusBadge = (status) => {
			switch (status) {
				case "active": return "bg-emerald-50 text-emerald-700 border-emerald-200";
				case "idle": return "bg-sky-50 text-sky-700 border-sky-200";
				case "maintenance": return "bg-amber-50 text-amber-800 border-amber-200";
				default: return "bg-slate-100 text-slate-600 border-slate-200";
			}
		};
		const formatGb = (mb) => {
			if (mb === null || mb === void 0) return "-";
			return `${(mb / 1024).toFixed(1)} GB`;
		};
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push(ssrRenderComponent(unref(Head), { title: "Diagnostik Server CBT & Node Semi-Offline LAN" }, null, _parent));
			_push(`<div class="min-h-screen bg-slate-50 font-sans text-slate-800 flex">`);
			_push(ssrRenderComponent(_sfc_main$1, { sectionTitle: "Operasional Sekolah" }, null, _parent));
			_push(`<div class="flex-1 lg:pl-64 flex flex-col min-w-0 pt-14 lg:pt-0"><header class="h-auto min-h-16 py-3 border-b border-slate-200 bg-white sticky top-14 lg:top-0 z-20 px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 shadow-sm"><div class="flex items-center gap-3 min-w-0">`);
			_push(ssrRenderComponent(unref(Link), {
				href: _ctx.route("academic.cbt.index"),
				class: "w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center shrink-0",
				title: "Kembali ke CBT"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(` ← `);
					else return [createTextVNode(" ← ")];
				}),
				_: 1
			}, _parent));
			_push(`<div class="min-w-0"><h1 class="text-base sm:text-lg font-bold text-slate-900 truncate"> Diagnostik Server CBT &amp; Node Terpisah </h1><p class="text-xs text-slate-500 truncate"> Telemetri server, kalkulator kapasitas peserta, Node Cloud, dan paket Semi-Offline LAN gaya ANBK </p></div></div><div class="flex flex-wrap items-center gap-2"><a${ssrRenderAttr("href", _ctx.route("academic.cbt.template-xlsx"))} class="px-3 py-2 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold"> Template Soal .XLSX </a><button type="button" class="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold"> + Tambah Node CBT </button></div></header><main class="flex-1 p-4 sm:p-6 space-y-6 max-w-7xl w-full mx-auto">`);
			if (__props.flashStatus) _push(`<div class="rounded-2xl border border-emerald-200 bg-emerald-50 text-emerald-800 px-4 py-3 text-xs font-bold">${ssrInterpolate(__props.flashStatus)}</div>`);
			else _push(`<!---->`);
			if (__props.newNodeToken) _push(`<div class="rounded-2xl border border-amber-300 bg-amber-50 p-4 space-y-2"><div class="text-xs font-bold text-amber-900">Token API Node CBT (Salin Sekarang — Hanya Tampil Sekali)</div><div class="flex flex-wrap items-center gap-2"><code class="px-3 py-1.5 rounded-lg bg-white border border-amber-200 text-xs font-mono text-slate-900 break-all">${ssrInterpolate(__props.newNodeToken)}</code><button type="button" class="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold">${ssrInterpolate(copiedToken.value ? "Tersalin!" : "Salin Token")}</button></div><p class="text-[11px] text-amber-800"> Kirim header <code>X-Cbt-Node-Token</code> ke endpoint <code>/api/v1/cbt/sync/heartbeat</code>, <code>deploy-exam</code>, atau <code>pull-results</code>. </p></div>`);
			else _push(`<!---->`);
			_push(`<div class="grid grid-cols-2 lg:grid-cols-5 gap-4"><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">PHP &amp; Laravel</span><div class="text-xl font-black text-slate-900 mt-1">PHP ${ssrInterpolate(__props.diagnostics.php_version)}</div><span class="text-[11px] text-slate-500">Laravel ${ssrInterpolate(__props.diagnostics.laravel_version)}</span></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><span class="text-[11px] font-bold uppercase tracking-wider text-indigo-600">Memori PHP</span><div class="text-xl font-black text-slate-900 mt-1">${ssrInterpolate(__props.diagnostics.memory_usage_mb)} MB</div><span class="text-[11px] text-slate-500">Peak ${ssrInterpolate(__props.diagnostics.memory_peak_mb)} MB / Limit ${ssrInterpolate(__props.diagnostics.memory_limit_raw)}</span></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><span class="text-[11px] font-bold uppercase tracking-wider text-emerald-600">Latensi DB</span><div class="text-xl font-black text-emerald-700 mt-1">${ssrInterpolate(__props.diagnostics.db_latency_ms)} ms</div><span class="text-[11px] text-slate-500">Driver: ${ssrInterpolate(__props.diagnostics.db_driver)}</span></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><span class="text-[11px] font-bold uppercase tracking-wider text-sky-600">Disk Tersedia</span><div class="text-xl font-black text-slate-900 mt-1">${ssrInterpolate(formatGb(__props.diagnostics.disk_free_mb))}</div><span class="text-[11px] text-slate-500">Total ${ssrInterpolate(formatGb(__props.diagnostics.disk_total_mb))}</span></div><div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm col-span-2 lg:col-span-1"><span class="text-[11px] font-bold uppercase tracking-wider text-amber-600">Beban CBT Live</span><div class="text-xl font-black text-slate-900 mt-1">${ssrInterpolate(__props.load.active_students)} Aktif</div><span class="text-[11px] text-slate-500">${ssrInterpolate(__props.load.ongoing_exams)} ujian • ${ssrInterpolate(__props.load.submissions_today)} submit hari ini</span></div></div><div class="grid grid-cols-1 lg:grid-cols-2 gap-6"><div class="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3"><div class="flex items-center justify-between"><h2 class="text-sm font-bold text-slate-900">Kalkulator Kapasitas Peserta Bersamaan</h2><span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">Estimasi Aman</span></div><div class="grid grid-cols-2 gap-3 text-xs"><div><label class="block font-semibold text-slate-600 mb-1">RAM VPS / Server Lab (GB)</label><input${ssrRenderAttr("value", calcRamGb.value)} type="number" min="1" max="256" class="w-full rounded-xl border-slate-200 text-xs"></div><div><label class="block font-semibold text-slate-600 mb-1">Asumsi MB / Siswa Aktif</label><input${ssrRenderAttr("value", calcKbPerUser.value)} type="number" min="2" max="128" class="w-full rounded-xl border-slate-200 text-xs"></div></div><div class="rounded-xl bg-slate-50 border border-slate-200 p-3 flex items-center justify-between"><span class="text-xs font-semibold text-slate-600">Rekomendasi Maks. Peserta Serentak</span><span class="text-xl font-black text-indigo-700">~${ssrInterpolate(estimatedConcurrentUsers.value)} Siswa</span></div></div><div class="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3"><h2 class="text-sm font-bold text-slate-900">Toolkit Cache &amp; Runtime</h2><div class="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px]"><div class="rounded-xl bg-slate-50 border border-slate-200 p-2.5"><span class="text-slate-400 font-semibold block">Cache Driver</span><span class="font-bold text-slate-900 uppercase">${ssrInterpolate(__props.diagnostics.cache_driver)}</span></div><div class="rounded-xl bg-slate-50 border border-slate-200 p-2.5"><span class="text-slate-400 font-semibold block">Queue Driver</span><span class="font-bold text-slate-900 uppercase">${ssrInterpolate(__props.diagnostics.queue_driver)}</span></div><div class="rounded-xl bg-slate-50 border border-slate-200 p-2.5"><span class="text-slate-400 font-semibold block">OPcache</span><span class="${ssrRenderClass(["font-bold", __props.diagnostics.opcache_enabled ? "text-emerald-700" : "text-amber-700"])}">${ssrInterpolate(__props.diagnostics.opcache_enabled ? "AKTIF" : "NONAKTIF")}</span></div></div><div class="flex flex-wrap gap-2 pt-1"><button type="button" class="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold">Clear App Cache</button><button type="button" class="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold">Clear View</button><button type="button" class="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold">Clear Route</button><button type="button" class="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold">Clear Config</button></div></div></div><div class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden"><div class="px-5 py-3.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between"><h2 class="text-xs font-bold uppercase tracking-wider text-slate-600">Daftar Node CBT (Cloud &amp; Semi-Offline LAN)</h2><span class="text-xs font-semibold text-slate-500">${ssrInterpolate(__props.nodes.length)} node</span></div><div class="overflow-x-auto"><table class="w-full text-left border-collapse"><thead class="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200"><tr><th class="py-3 px-4">Nama Node &amp; Mode</th><th class="py-3 px-4">Domain / IP LAN</th><th class="py-3 px-4 text-center">Status</th><th class="py-3 px-4">Kapasitas Aktif</th><th class="py-3 px-4">CPU / RAM</th><th class="py-3 px-4 text-right">Aksi</th></tr></thead><tbody class="divide-y divide-slate-100 text-xs"><!--[-->`);
			ssrRenderList(__props.nodes, (node) => {
				_push(`<tr class="hover:bg-slate-50/70"><td class="py-3 px-4"><div class="font-bold text-slate-900">${ssrInterpolate(node.name)}</div><span class="inline-flex mt-0.5 px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-50 text-indigo-700">${ssrInterpolate(node.mode === "semi_offline_lan" ? "Semi-Offline LAN (ANBK)" : "Cloud VPS Node")}</span></td><td class="py-3 px-4 font-mono text-[11px] text-slate-700"><div>${ssrInterpolate(node.api_domain)}</div>`);
				if (node.ip_address) _push(`<div class="text-slate-400">IP: ${ssrInterpolate(node.ip_address)}</div>`);
				else _push(`<!---->`);
				_push(`</td><td class="py-3 px-4 text-center"><span class="${ssrRenderClass(["inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border", statusBadge(node.status)])}">${ssrInterpolate(node.status)}</span><div class="text-[10px] text-slate-400 mt-0.5">${ssrInterpolate(node.last_heartbeat_at || "Belum ping")}</div></td><td class="py-3 px-4"><div class="font-bold text-slate-800">${ssrInterpolate(node.current_active_students)} / ${ssrInterpolate(node.max_concurrent_students)}</div><div class="w-32 h-1.5 rounded-full bg-slate-100 mt-1 overflow-hidden"><div class="h-full bg-indigo-600 rounded-full" style="${ssrRenderStyle({ width: `${Math.min(100, Math.round(node.current_active_students / Math.max(1, node.max_concurrent_students) * 100))}%` })}"></div></div></td><td class="py-3 px-4 text-[11px] text-slate-600"> CPU: ${ssrInterpolate(node.cpu_usage ?? "-")}% • RAM: ${ssrInterpolate(node.memory_usage ?? "-")}% </td><td class="py-3 px-4 text-right whitespace-nowrap">`);
				if (node.can_manage) _push(`<div class="inline-flex gap-1.5"><button type="button" class="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-bold">Rotate Token</button><button type="button" class="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold">Hapus</button></div>`);
				else _push(`<span class="text-[11px] text-slate-400">Global Platform</span>`);
				_push(`</td></tr>`);
			});
			_push(`<!--]-->`);
			if (!__props.nodes.length) _push(`<tr><td colspan="6" class="py-8 text-center text-slate-400"> Belum ada Node CBT terpisah terdaftar. Klik <strong>+ Tambah Node CBT</strong> untuk mendaftarkan server lab LAN atau VPS Cloud. </td></tr>`);
			else _push(`<!---->`);
			_push(`</tbody></table></div></div><div class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden"><div class="px-5 py-3.5 border-b border-slate-200 bg-slate-50"><h2 class="text-xs font-bold uppercase tracking-wider text-slate-600">Paket Ujian Semi-Offline LAN (Export Soal &amp; Import Hasil JSON)</h2></div><div class="overflow-x-auto"><table class="w-full text-left border-collapse"><thead class="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200"><tr><th class="py-3 px-4">Ujian &amp; Token</th><th class="py-3 px-4">Mapel &amp; Kelas</th><th class="py-3 px-4 text-center">Jumlah Soal</th><th class="py-3 px-4 text-right">Aksi LAN (ANBK)</th></tr></thead><tbody class="divide-y divide-slate-100 text-xs"><!--[-->`);
			ssrRenderList(__props.exams, (exam) => {
				_push(`<tr class="hover:bg-slate-50/70"><td class="py-3 px-4"><div class="font-bold text-slate-900">${ssrInterpolate(exam.title)}</div><span class="font-mono text-[11px] text-slate-500">Token: ${ssrInterpolate(exam.token)}</span></td><td class="py-3 px-4 text-slate-600">${ssrInterpolate(exam.subject)} • ${ssrInterpolate(exam.classroom)}</td><td class="py-3 px-4 text-center font-bold">${ssrInterpolate(exam.total_questions)}</td><td class="py-3 px-4 text-right whitespace-nowrap"><div class="inline-flex gap-1.5"><a${ssrRenderAttr("href", _ctx.route("academic.cbt.exams.export-lan-package", exam.hashid))} class="px-2.5 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 font-bold"> Download Paket LAN </a><button type="button" class="px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 font-bold"> Upload Hasil LAN </button></div></td></tr>`);
			});
			_push(`<!--]-->`);
			if (!__props.exams.length) _push(`<tr><td colspan="4" class="py-8 text-center text-slate-400">Belum ada sesi ujian aktif untuk diekspor ke server LAN.</td></tr>`);
			else _push(`<!---->`);
			_push(`</tbody></table></div></div></main></div>`);
			if (showNodeModal.value) _push(`<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"><div class="bg-white border border-slate-200 rounded-2xl shadow-xl max-w-md w-full p-5 space-y-4"><div class="flex items-center justify-between border-b border-slate-100 pb-3"><h3 class="text-sm font-bold text-slate-900">Daftarkan Node CBT Baru</h3><button type="button" class="text-slate-400 hover:text-slate-600 text-lg leading-none">×</button></div><form class="space-y-3 text-xs"><div><label class="block font-semibold text-slate-700 mb-1">Nama Node</label><input${ssrRenderAttr("value", unref(nodeForm).name)} type="text" required placeholder="Misal: Server Lab Komputer 1" class="w-full rounded-xl border-slate-200 text-xs"></div><div><label class="block font-semibold text-slate-700 mb-1">Mode Operasi</label><select class="w-full rounded-xl border-slate-200 text-xs"><option value="semi_offline_lan"${ssrIncludeBooleanAttr(Array.isArray(unref(nodeForm).mode) ? ssrLooseContain(unref(nodeForm).mode, "semi_offline_lan") : ssrLooseEqual(unref(nodeForm).mode, "semi_offline_lan")) ? " selected" : ""}>Semi-Offline LAN (Gaya ANBK)</option><option value="cloud"${ssrIncludeBooleanAttr(Array.isArray(unref(nodeForm).mode) ? ssrLooseContain(unref(nodeForm).mode, "cloud") : ssrLooseEqual(unref(nodeForm).mode, "cloud")) ? " selected" : ""}>Full Online Cloud VPS</option></select></div><div><label class="block font-semibold text-slate-700 mb-1">URL / Domain API Node</label><input${ssrRenderAttr("value", unref(nodeForm).api_domain)} type="text" required placeholder="http://192.168.10.2 atau https://cbt1.domain.id" class="w-full rounded-xl border-slate-200 text-xs"></div><div class="grid grid-cols-2 gap-3"><div><label class="block font-semibold text-slate-700 mb-1">IP Address (Opsional)</label><input${ssrRenderAttr("value", unref(nodeForm).ip_address)} type="text" placeholder="192.168.10.2" class="w-full rounded-xl border-slate-200 text-xs"></div><div><label class="block font-semibold text-slate-700 mb-1">Maks. Peserta</label><input${ssrRenderAttr("value", unref(nodeForm).max_concurrent_students)} type="number" min="10" max="50000" required class="w-full rounded-xl border-slate-200 text-xs"></div></div><div><label class="block font-semibold text-slate-700 mb-1">Catatan</label><textarea rows="2" class="w-full rounded-xl border-slate-200 text-xs" placeholder="Lokasi server, spesifikasi RAM/CPU...">${ssrInterpolate(unref(nodeForm).notes)}</textarea></div><div class="flex justify-end gap-2 pt-2"><button type="button" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold">Batal</button><button type="submit"${ssrIncludeBooleanAttr(unref(nodeForm).processing) ? " disabled" : ""} class="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold">Simpan Node</button></div></form></div></div>`);
			else _push(`<!---->`);
			if (importExam.value) {
				_push(`<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"><div class="bg-white border border-slate-200 rounded-2xl shadow-xl max-w-md w-full p-5 space-y-4"><div class="flex items-center justify-between border-b border-slate-100 pb-3"><h3 class="text-sm font-bold text-slate-900">Import Hasil Ujian LAN</h3><button type="button" class="text-slate-400 hover:text-slate-600 text-lg leading-none">×</button></div><p class="text-xs text-slate-600"> Unggah file JSON hasil ujian dari server lab lokal untuk sesi <strong>${ssrInterpolate(importExam.value.title)}</strong>. Format wajib berisi array <code>results</code>. </p><form class="space-y-3 text-xs"><input type="file" accept=".json,.txt" required class="w-full text-xs text-slate-600">`);
				if (unref(lanImportForm).errors.file) _push(`<div class="text-rose-600 text-[11px] font-semibold">${ssrInterpolate(unref(lanImportForm).errors.file)}</div>`);
				else _push(`<!---->`);
				_push(`<div class="flex justify-end gap-2 pt-2"><button type="button" class="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold">Batal</button><button type="submit"${ssrIncludeBooleanAttr(unref(lanImportForm).processing) ? " disabled" : ""} class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold">Sinkronkan Hasil</button></div></form></div></div>`);
			} else _push(`<!---->`);
			_push(`</div><!--]-->`);
		};
	}
};
var _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Academic/Cbt/Diagnostics.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
