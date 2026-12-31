import { createTextVNode, createVNode, ref, unref, useSSRContext, withCtx } from "vue";
import { ssrIncludeBooleanAttr, ssrInterpolate, ssrRenderAttr, ssrRenderClass, ssrRenderComponent } from "vue/server-renderer";
import { Head, Link } from "@inertiajs/vue3";
// resources/js/Pages/Ppdb/Public/CheckStatus.vue
var _sfc_main = {
	__name: "CheckStatus",
	__ssrInlineRender: true,
	props: {
		filters: Object,
		searched: Boolean,
		result: Object
	},
	setup(__props) {
		const props = __props;
		const regNumber = ref(props.filters?.registration_number || "");
		const birthDate = ref(props.filters?.birth_date || "");
		const isSearching = ref(false);
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push(ssrRenderComponent(unref(Head), { title: "Cek Status Pendaftaran PPDB Online" }, null, _parent));
			_push(`<div class="min-h-screen bg-slate-50 text-slate-800 font-sans pb-20"><header class="bg-white border-b border-slate-200 sticky top-0 z-40"><div class="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">`);
			_push(ssrRenderComponent(unref(Link), {
				href: _ctx.route("ppdb.public.index"),
				class: "flex items-center gap-2 text-slate-600 hover:text-slate-900 text-xs font-bold transition-colors"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`<span${_scopeId}>←</span> Beranda PPDB `);
					else return [createVNode("span", null, "←"), createTextVNode(" Beranda PPDB ")];
				}),
				_: 1
			}, _parent));
			_push(`<span class="text-xs font-extrabold uppercase tracking-wider text-indigo-600">Portal Hasil Seleksi</span></div></header><main class="max-w-2xl mx-auto px-4 pt-10"><div class="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-5"><div class="text-center max-w-md mx-auto"><span class="text-4xl block mb-2">🔍</span><h1 class="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Cek Status Seleksi PPDB</h1><p class="text-xs text-slate-500 mt-1">Masukkan Nomor Pendaftaran dan Tanggal Lahir calon siswa untuk melihat hasil verifikasi berkas dan pengumuman.</p></div><form class="space-y-4 pt-2"><div><label class="block text-xs font-bold text-slate-700 mb-1">Nomor Pendaftaran Resmi</label><input${ssrRenderAttr("value", regNumber.value)} type="text" placeholder="Contoh: PPDB-2026-0001" required class="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-2xl text-xs font-mono font-bold tracking-wider focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"></div><div><label class="block text-xs font-bold text-slate-700 mb-1">Tanggal Lahir Calon Siswa</label><input${ssrRenderAttr("value", birthDate.value)} type="date" required class="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-2xl text-xs font-bold focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"></div><button type="submit"${ssrIncludeBooleanAttr(isSearching.value) ? " disabled" : ""} class="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-2xl text-xs font-black shadow-md shadow-indigo-600/20 transition-all flex items-center justify-center gap-2"><span>${ssrInterpolate(isSearching.value ? "Mencari Data..." : "Cari Status Pendaftaran")}</span></button></form></div>`);
			if (__props.searched) {
				_push(`<div class="mt-8 animate-in fade-in zoom-in-95 duration-200">`);
				if (!__props.result) _push(`<div class="bg-rose-50 border border-rose-200 p-6 rounded-3xl text-center space-y-2"><span class="text-3xl block">❌</span><h3 class="font-black text-rose-800 text-sm">Data Pendaftaran Tidak Ditemukan</h3><p class="text-xs text-rose-600 max-w-sm mx-auto"> Kombinasi Nomor Pendaftaran dan Tanggal Lahir tidak cocok. Mohon periksa kembali data Anda sesuai Kartu Tanda Bukti Pendaftaran. </p></div>`);
				else {
					_push(`<div class="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden space-y-6 p-6 sm:p-8"><div class="${ssrRenderClass(["p-5 rounded-2xl border flex flex-col sm:flex-row items-center justify-between gap-4", __props.result.status === "accepted" ? "bg-emerald-50 border-emerald-200 text-emerald-900" : __props.result.status === "enrolled" ? "bg-purple-50 border-purple-200 text-purple-900" : __props.result.status === "rejected" ? "bg-rose-50 border-rose-200 text-rose-900" : __props.result.status === "verified" ? "bg-blue-50 border-blue-200 text-blue-900" : __props.result.status === "not_accepted" ? "bg-slate-100 border-slate-200 text-slate-700" : "bg-amber-50 border-amber-200 text-amber-900"])}"><div class="text-center sm:text-left"><span class="text-[10px] font-bold uppercase tracking-wider block opacity-75">STATUS KELULUSAN SELEKSI</span><span class="text-base sm:text-lg font-black tracking-tight block mt-0.5">${ssrInterpolate(__props.result.status_label)}</span>`);
					if (__props.result.enrolled_classroom) _push(`<span class="text-xs font-bold block mt-1"> Rombel / Kelas Baru: ${ssrInterpolate(__props.result.enrolled_classroom)}</span>`);
					else _push(`<!---->`);
					_push(`</div><div class="shrink-0">`);
					if (__props.result.status === "accepted" || __props.result.status === "enrolled") _push(`<span class="text-3xl"> 🎉 </span>`);
					else if (__props.result.status === "rejected") _push(`<span class="text-3xl">⚠️</span>`);
					else _push(`<span class="text-3xl">⏳</span>`);
					_push(`</div></div>`);
					if (__props.result.status === "rejected" && __props.result.rejection_reason) _push(`<div class="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-800 space-y-1"><span class="font-bold block">Catatan Penolakan / Perbaikan Berkas:</span><p>${ssrInterpolate(__props.result.rejection_reason)}</p></div>`);
					else _push(`<!---->`);
					_push(`<div class="space-y-3 text-xs"><h4 class="font-extrabold text-slate-900 uppercase tracking-wider text-[11px] border-b border-slate-100 pb-1"> Rincian Pendaftar </h4><div class="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2"><div class="flex justify-between border-b border-slate-50 pb-1"><span class="text-slate-400">Nomor Registrasi:</span><span class="font-mono font-bold text-slate-900">${ssrInterpolate(__props.result.registration_number)}</span></div><div class="flex justify-between border-b border-slate-50 pb-1"><span class="text-slate-400">Nama Lengkap:</span><span class="font-bold text-slate-900">${ssrInterpolate(__props.result.full_name)}</span></div><div class="flex justify-between border-b border-slate-50 pb-1"><span class="text-slate-400">Asal Sekolah:</span><span class="font-semibold text-slate-800">${ssrInterpolate(__props.result.previous_school)}</span></div><div class="flex justify-between border-b border-slate-50 pb-1"><span class="text-slate-400">Pilihan Jurusan:</span><span class="font-semibold text-slate-800">${ssrInterpolate(__props.result.department)}</span></div><div class="flex justify-between border-b border-slate-50 pb-1"><span class="text-slate-400">Jalur:</span><span class="font-bold uppercase text-indigo-600">${ssrInterpolate(__props.result.track)}</span></div><div class="flex justify-between border-b border-slate-50 pb-1"><span class="text-slate-400">Gelombang:</span><span class="font-semibold text-slate-800">${ssrInterpolate(__props.result.batch_name)}</span></div></div></div><div class="pt-4 border-t border-slate-100 flex items-center justify-between">`);
					_push(ssrRenderComponent(unref(Link), {
						href: _ctx.route("ppdb.public.proof", __props.result.registration_number),
						class: "px-5 py-2.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5"
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) _push(`<span${_scopeId}>🖨️</span> Cetak Ulang Tanda Bukti `);
							else return [createVNode("span", null, "🖨️"), createTextVNode(" Cetak Ulang Tanda Bukti ")];
						}),
						_: 1
					}, _parent));
					_push(`<a href="https://wa.me/?text=Halo%20panitia%20PPDB" target="_blank" class="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5"><span>💬</span> Hubungi Panitia </a></div></div>`);
				}
				_push(`</div>`);
			} else _push(`<!---->`);
			_push(`</main></div><!--]-->`);
		};
	}
};
var _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Ppdb/Public/CheckStatus.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
