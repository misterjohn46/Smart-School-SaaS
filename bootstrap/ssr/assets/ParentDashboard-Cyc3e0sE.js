import { computed, createBlock, createTextVNode, createVNode, mergeProps, openBlock, ref, unref, useSSRContext, withCtx } from "vue";
import { ssrIncludeBooleanAttr, ssrInterpolate, ssrRenderAttr, ssrRenderAttrs, ssrRenderClass, ssrRenderComponent, ssrRenderList } from "vue/server-renderer";
import { Head, Link } from "@inertiajs/vue3";
import { t as _sfc_main$1 } from "./TransferProofModal-U9sonGvr.js";
import { t as useMidtransSnap } from "./useMidtransSnap-D0RL5qSq.js";
// resources/js/Pages/Portal/ParentDashboard.vue
var _sfc_main = {
	__name: "ParentDashboard",
	__ssrInlineRender: true,
	props: {
		parent: Object,
		children: {
			type: Array,
			default: () => []
		},
		academicYear: {
			type: String,
			default: "Tahun Ajaran Aktif"
		},
		meetingInvitations: {
			type: Array,
			default: () => []
		},
		midtrans: {
			type: Object,
			default: () => ({
				enabled: false,
				client_key: "",
				snap_js_url: ""
			})
		},
		flashStatus: String
	},
	setup(__props) {
		const props = __props;
		const showBillDetails = ref(false);
		const showProofModal = ref(false);
		const selectedBillId = ref(null);
		const { isPayingOnline, paymentFeedback, payBillOnline } = useMidtransSnap();
		computed(() => (activeChild.value?.bill_items || []).find((bill) => bill.status !== "paid" && Number(bill.remaining ?? bill.amount ?? 0) > 0) || null);
		const hasUnpaidBills = computed(() => (activeChild.value?.bill_items || []).some((bill) => bill.status !== "paid" && Number(bill.remaining ?? bill.amount ?? 0) > 0));
		const proofStatusLabel = (status) => {
			if (status === "verified") return "Terverifikasi";
			if (status === "rejected") return "Ditolak";
			return "Menunggu Verifikasi";
		};
		const formatRupiah = (amount) => Number(amount ?? 0).toLocaleString("id-ID");
		const selectedChildIndex = ref(0);
		const activeChild = computed(() => {
			return props.children && props.children.length > 0 ? props.children[selectedChildIndex.value] : null;
		});
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${ssrRenderAttrs(mergeProps({ class: "min-h-screen bg-slate-950 text-slate-100 pb-20" }, _attrs))}>`);
			_push(ssrRenderComponent(unref(Head), { title: "Portal Orang Tua / Wali Murid - Monitoring Terpadu" }, null, _parent));
			_push(`<header class="sticky top-0 z-30 backdrop-blur-md bg-slate-900/90 border-b border-slate-800 px-4 py-3"><div class="max-w-lg mx-auto flex items-center justify-between"><div class="flex items-center gap-3"><div class="w-10 h-10 rounded-full bg-gradient-to-tr from-rose-500 to-amber-500 flex items-center justify-center font-bold text-white shadow-lg">${ssrInterpolate(__props.parent?.name?.charAt(0)?.toUpperCase() || "W")}</div><div><h1 class="text-sm font-bold text-white leading-tight">${ssrInterpolate(__props.parent?.name || "Wali Murid")}</h1><p class="text-xs text-rose-400 font-medium">Portal Wali Murid Terpadu</p></div></div>`);
			_push(ssrRenderComponent(unref(Link), {
				href: _ctx.route("logout"),
				method: "post",
				as: "button",
				class: "p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition text-xs flex items-center gap-1.5"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"${_scopeId}></path></svg> Keluar `);
					else return [(openBlock(), createBlock("svg", {
						class: "w-4 h-4",
						fill: "none",
						stroke: "currentColor",
						viewBox: "0 0 24 24"
					}, [createVNode("path", {
						"stroke-linecap": "round",
						"stroke-linejoin": "round",
						"stroke-width": "2",
						d: "M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
					})])), createTextVNode(" Keluar ")];
				}),
				_: 1
			}, _parent));
			_push(`</div></header><main class="max-w-lg mx-auto px-4 py-4 space-y-4">`);
			if (__props.flashStatus) _push(`<div class="p-3 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-xs font-medium text-emerald-200">${ssrInterpolate(__props.flashStatus)}</div>`);
			else _push(`<!---->`);
			if (__props.children.length > 1) {
				_push(`<div class="flex gap-2 overflow-x-auto pb-1"><!--[-->`);
				ssrRenderList(__props.children, (child, idx) => {
					_push(`<button type="button" class="${ssrRenderClass(["flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all border", selectedChildIndex.value === idx ? "bg-rose-600 border-rose-500 text-white shadow-lg shadow-rose-900/30" : "bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800"])}"><span class="${ssrRenderClass([selectedChildIndex.value === idx ? "bg-white" : "bg-rose-400", "w-2 h-2 rounded-full"])}"></span> ${ssrInterpolate(child.name)} (${ssrInterpolate(child.classroom)}) </button>`);
				});
				_push(`<!--]--></div>`);
			} else _push(`<!---->`);
			if (activeChild.value) {
				_push(`<!--[--><div class="rounded-2xl bg-gradient-to-r from-emerald-950/80 via-slate-900 to-slate-900 p-4 border border-emerald-500/40 relative overflow-hidden"><div class="flex items-start gap-3"><div class="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-400 shrink-0"><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path></svg></div><div class="flex-1"><div class="flex items-center gap-2"><span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"> LIVE PRESENSI IOT </span><span class="text-[11px] text-slate-400 font-mono">${ssrInterpolate(activeChild.value.attendance_today?.time || "-")}</span></div><h3 class="text-sm font-bold text-white mt-1">${ssrInterpolate(activeChild.value.name)} — ${ssrInterpolate(activeChild.value.attendance_today?.status || "Belum Presensi")}</h3><p class="text-xs text-slate-300 mt-0.5">${ssrInterpolate(activeChild.value.attendance_today?.gate || "Gerbang Utama Siswa")} (UID: ${ssrInterpolate(activeChild.value.rfid_uid || "-")}). </p></div></div></div><div class="rounded-2xl bg-slate-900/80 backdrop-blur-md p-4 border border-slate-800"><div class="flex justify-between items-start"><div><span class="text-[11px] font-bold uppercase tracking-wider text-rose-400">Data Siswa</span><h2 class="text-base font-bold text-white mt-0.5">${ssrInterpolate(activeChild.value.name)}</h2><p class="text-xs text-slate-400">NISN: ${ssrInterpolate(activeChild.value.nisn)} • Kelas ${ssrInterpolate(activeChild.value.classroom)}</p></div><div class="text-right"><span class="text-xs text-slate-400 block">Wali Kelas:</span><span class="text-xs font-semibold text-slate-200">${ssrInterpolate(activeChild.value.homeroom_teacher)}</span></div></div><div class="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2 flex-wrap">`);
				if (activeChild.value.homeroom_whatsapp) _push(`<a${ssrRenderAttr("href", "https://wa.me/" + activeChild.value.homeroom_whatsapp + "?text=" + encodeURIComponent("Halo Bpk/Ibu Wali Kelas dari " + activeChild.value.name))} target="_blank" rel="noopener" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 text-xs font-semibold transition border border-emerald-500/30"><svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981z"></path></svg> Hubungi Wali Kelas </a>`);
				else _push(`<span class="text-xs text-slate-400">Nomor WA wali kelas belum tersedia</span>`);
				_push(`<span class="text-xs text-slate-400">${ssrInterpolate(__props.academicYear)}</span></div></div><div class="rounded-2xl bg-slate-900/80 backdrop-blur-md p-4 border border-slate-800"><div class="flex items-center justify-between mb-3"><h3 class="text-sm font-bold text-white flex items-center gap-2"><svg class="w-4 h-4 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"></path></svg> SPP &amp; Keuangan Siswa </h3><span class="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">${ssrInterpolate(activeChild.value.bills?.spp_status || "Terdata")}</span></div><div class="grid grid-cols-2 gap-3 pt-2"><div class="p-3 rounded-xl bg-slate-950/60 border border-slate-800"><span class="text-[10px] text-slate-400 block uppercase">Total Tunggakan SPP</span><span class="text-base font-bold text-white">Rp ${ssrInterpolate(formatRupiah(activeChild.value.bills?.total_arrears ?? activeChild.value.bills?.spp_amount))}</span></div><div class="p-3 rounded-xl bg-slate-950/60 border border-slate-800"><span class="text-[10px] text-slate-400 block uppercase">Saldo Tabungan Siswa</span><span class="text-base font-bold text-amber-400">Rp ${ssrInterpolate(formatRupiah(activeChild.value.bills?.savings_balance))}</span></div></div><div class="mt-3 flex flex-wrap items-center justify-end gap-2">`);
				if (hasUnpaidBills.value && __props.midtrans?.enabled) _push(`<button type="button"${ssrIncludeBooleanAttr(unref(isPayingOnline)) ? " disabled" : ""} class="px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white text-xs font-semibold transition shadow-md">${ssrInterpolate(unref(isPayingOnline) ? "Memproses..." : "Bayar Online (VA / QRIS)")}</button>`);
				else _push(`<!---->`);
				if (hasUnpaidBills.value) _push(`<button type="button" class="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition shadow-md"> Upload Bukti Transfer </button>`);
				else _push(`<!---->`);
				_push(`<button type="button" class="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition shadow-md">${ssrInterpolate(showBillDetails.value ? "Tutup Rincian Tagihan" : "Rincian Pembayaran & Invoice")}</button></div>`);
				if (unref(paymentFeedback).text) _push(`<div class="${ssrRenderClass([{
					"bg-emerald-500/15 border-emerald-500/40 text-emerald-200": unref(paymentFeedback).type === "success",
					"bg-rose-500/15 border-rose-500/40 text-rose-200": unref(paymentFeedback).type === "error",
					"bg-sky-500/15 border-sky-500/40 text-sky-200": unref(paymentFeedback).type === "info"
				}, "mt-3 p-3 rounded-xl border text-xs font-medium"])}">${ssrInterpolate(unref(paymentFeedback).text)}</div>`);
				else _push(`<!---->`);
				if (showBillDetails.value) {
					_push(`<div class="mt-3 pt-3 border-t border-slate-800 space-y-2">`);
					if (activeChild.value.bill_items?.length) {
						_push(`<div class="space-y-2"><!--[-->`);
						ssrRenderList(activeChild.value.bill_items, (bill) => {
							_push(`<div class="p-3 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between gap-2 text-xs"><div class="min-w-0"><div class="font-semibold text-white truncate">${ssrInterpolate(bill.title)}</div><div class="text-[11px] text-slate-400">${ssrInterpolate(bill.due_date ? `Jatuh tempo: ${bill.due_date}` : "Tagihan sekolah")}</div></div><div class="text-right shrink-0 space-y-1"><div class="font-bold text-slate-100">Rp ${ssrInterpolate(formatRupiah(bill.remaining || bill.amount))}</div><div class="flex items-center justify-end gap-1.5"><span class="${ssrRenderClass([bill.status === "paid" ? "text-emerald-400" : "text-amber-400", "text-[10px] font-bold uppercase"])}">${ssrInterpolate(bill.status === "paid" ? "Lunas" : "Belum Lunas")}</span>`);
							if (bill.status !== "paid" && Number(bill.remaining ?? bill.amount ?? 0) > 0 && __props.midtrans?.enabled) _push(`<button type="button"${ssrIncludeBooleanAttr(unref(isPayingOnline)) ? " disabled" : ""} class="px-2 py-0.5 rounded bg-sky-600/90 hover:bg-sky-500 disabled:opacity-50 text-[10px] font-semibold text-white"> Online </button>`);
							else _push(`<!---->`);
							if (bill.status !== "paid" && Number(bill.remaining ?? bill.amount ?? 0) > 0) _push(`<button type="button" class="px-2 py-0.5 rounded bg-indigo-600/80 hover:bg-indigo-500 text-[10px] font-semibold text-white">${ssrInterpolate(__props.midtrans?.enabled ? "Bukti" : "Bayar")}</button>`);
							else _push(`<!---->`);
							_push(`</div></div></div>`);
						});
						_push(`<!--]--></div>`);
					} else _push(`<div class="p-3 rounded-xl bg-slate-950/40 border border-slate-800 text-xs text-slate-400"> Belum ada catatan tagihan atau invoice untuk siswa ini. </div>`);
					_push(`</div>`);
				} else _push(`<!---->`);
				if (activeChild.value.recent_proofs?.length) {
					_push(`<div class="mt-3 pt-3 border-t border-slate-800 space-y-2"><div class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Riwayat Bukti Transfer</div><!--[-->`);
					ssrRenderList(activeChild.value.recent_proofs, (proof) => {
						_push(`<div class="p-2.5 rounded-xl bg-slate-950/50 border border-slate-800 flex items-center justify-between gap-2 text-xs"><div class="min-w-0"><div class="font-semibold text-slate-200 truncate"> Rp ${ssrInterpolate(formatRupiah(proof.amount))} • ${ssrInterpolate(proof.reference_number || proof.payment_number)}</div><div class="text-[10px] text-slate-400">${ssrInterpolate(proof.date)}</div></div><div class="flex items-center gap-2 shrink-0"><span class="${ssrRenderClass([{
							"bg-emerald-500/20 text-emerald-300": proof.status === "verified",
							"bg-rose-500/20 text-rose-300": proof.status === "rejected",
							"bg-amber-500/20 text-amber-300": proof.status === "pending"
						}, "px-2 py-0.5 rounded text-[10px] font-bold"])}">${ssrInterpolate(proofStatusLabel(proof.status))}</span>`);
						if (proof.proof_url) _push(`<a${ssrRenderAttr("href", proof.proof_url)} target="_blank" rel="noopener" class="text-[11px] font-semibold text-indigo-400 hover:text-indigo-300"> Bukti </a>`);
						else _push(`<!---->`);
						_push(`</div></div>`);
					});
					_push(`<!--]--></div>`);
				} else _push(`<!---->`);
				_push(`</div><div class="rounded-2xl bg-slate-900/80 backdrop-blur-md p-4 border border-slate-800"><h3 class="text-sm font-bold text-white flex items-center gap-2 mb-3"><svg class="w-4 h-4 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg> Laporan Karakter &amp; Konseling Siswa (BK) </h3>`);
				if (activeChild.value.bk_notes?.length) {
					_push(`<div class="space-y-2"><!--[-->`);
					ssrRenderList(activeChild.value.bk_notes, (note, nIdx) => {
						_push(`<div class="${ssrRenderClass([note.type === "prestasi" ? "border-emerald-500/30" : "border-rose-500/30", "p-3 rounded-xl bg-slate-950/60 border"])}"><div class="flex items-center justify-between gap-2"><span class="${ssrRenderClass([note.type === "prestasi" ? "text-emerald-400" : "text-rose-400", "text-xs font-bold"])}">${ssrInterpolate(note.category)}</span><span class="text-[10px] font-mono text-slate-400 shrink-0">${ssrInterpolate(note.date)}</span></div><p class="text-xs text-slate-200 mt-1">${ssrInterpolate(note.note)}</p>`);
						if (note.sanction) _push(`<p class="text-[11px] text-amber-300 mt-1"> Tindak lanjut: ${ssrInterpolate(note.sanction)}</p>`);
						else _push(`<!---->`);
						_push(`<div class="${ssrRenderClass([note.type === "prestasi" ? "text-emerald-300" : "text-rose-300", "mt-2 text-[11px] font-bold"])}">${ssrInterpolate(note.points)}</div></div>`);
					});
					_push(`<!--]--></div>`);
				} else _push(`<div class="p-3 rounded-xl bg-slate-950/40 border border-slate-800 text-xs text-slate-400"> Belum ada catatan pelanggaran atau prestasi pada tahun ajaran berjalan. </div>`);
				_push(`</div><!--]-->`);
			} else _push(`<div class="rounded-2xl bg-slate-900/80 border border-slate-800 p-5 text-center space-y-2"><p class="text-sm font-bold text-white">Belum Ada Data Putra/Putri Terhubung</p><p class="text-xs text-slate-400"> Akun wali murid Anda belum dihubungkan dengan profil siswa. Silakan hubungi Tata Usaha / Admin sekolah untuk menautkan akun ke data siswa. </p></div>`);
			_push(`<div class="rounded-2xl bg-slate-900/80 backdrop-blur-md p-4 border border-slate-800"><div class="flex items-center justify-between mb-3"><h3 class="text-sm font-bold text-white flex items-center gap-2"><svg class="w-4 h-4 text-sky-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg> Undangan Rapat Wali Murid &amp; Sekolah </h3><span class="text-[11px] text-slate-400">${ssrInterpolate(__props.meetingInvitations.length)} Agenda</span></div>`);
			if (__props.flashStatus) _push(`<div class="mb-3 p-2.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-xs text-emerald-300">${ssrInterpolate(__props.flashStatus)}</div>`);
			else _push(`<!---->`);
			if (__props.meetingInvitations.length) {
				_push(`<div class="space-y-3"><!--[-->`);
				ssrRenderList(__props.meetingInvitations, (inv) => {
					_push(`<div class="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2"><div class="flex items-start justify-between gap-2"><div><span class="text-[10px] font-bold uppercase tracking-wider text-sky-400">${ssrInterpolate(inv.type_label)}</span><h4 class="text-xs font-bold text-white mt-0.5">${ssrInterpolate(inv.title)}</h4></div>`);
					if (inv.rsvp_status) _push(`<span class="${ssrRenderClass([inv.rsvp_status === "hadir" ? "bg-emerald-500/20 text-emerald-300" : "bg-amber-500/20 text-amber-300", "text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0"])}">${ssrInterpolate(inv.rsvp_status === "hadir" ? "Konfirmasi Hadir" : "Konfirmasi Izin")}</span>`);
					else _push(`<!---->`);
					_push(`</div><div class="text-[11px] text-slate-400 space-y-0.5"><div>${ssrInterpolate(inv.meeting_date_formatted)} • ${ssrInterpolate(inv.start_time)} WIB</div><div>Tempat: ${ssrInterpolate(inv.location)}</div>`);
					if (inv.agenda) _push(`<div class="text-slate-300 pt-1">${ssrInterpolate(inv.agenda)}</div>`);
					else _push(`<!---->`);
					_push(`</div><div class="pt-2 flex flex-wrap items-center gap-2"><a${ssrRenderAttr("href", _ctx.route("portal.meetings.invitation-pdf", inv.id))} target="_blank" rel="noopener" class="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-semibold transition"> Unduh Surat Undangan PDF </a><button type="button" class="px-2.5 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 text-[11px] font-semibold transition"> Konfirmasi Hadir </button><button type="button" class="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 text-[11px] font-semibold transition"> Izin </button></div></div>`);
				});
				_push(`<!--]--></div>`);
			} else _push(`<div class="p-3 rounded-xl bg-slate-950/40 border border-slate-800 text-xs text-slate-400"> Belum ada agenda rapat wali murid atau komite yang dijadwalkan. </div>`);
			_push(`</div></main>`);
			_push(ssrRenderComponent(_sfc_main$1, {
				show: showProofModal.value,
				"student-profile-id": activeChild.value?.id || null,
				bills: activeChild.value?.bill_items || [],
				"preselected-bill-id": selectedBillId.value,
				onClose: ($event) => showProofModal.value = false
			}, null, _parent));
			_push(`</div>`);
		};
	}
};
var _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Portal/ParentDashboard.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
