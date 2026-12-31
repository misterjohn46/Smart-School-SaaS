import { Fragment, createBlock, createCommentVNode, createTextVNode, createVNode, openBlock, ref, renderList, toDisplayString, unref, useSSRContext, vModelText, withCtx, withDirectives, withModifiers } from "vue";
import { ssrIncludeBooleanAttr, ssrInterpolate, ssrRenderAttr, ssrRenderClass, ssrRenderComponent, ssrRenderList } from "vue/server-renderer";
import { Head, router } from "@inertiajs/vue3";
import { t as _sfc_main$1 } from "./AuthenticatedLayout-BjtEgjPw.js";
// resources/js/Pages/Central/Maintenance/Index.vue
var _sfc_main = {
	__name: "Index",
	__ssrInlineRender: true,
	props: {
		backups: Array,
		installerChecks: Object,
		domains: Array,
		centralDomain: String,
		vpsIp: String,
		autoSslEnabled: Boolean,
		autoSslDriver: String,
		healthReport: {
			type: Object,
			default: () => ({
				healthy: true,
				checks: [],
				issues: []
			})
		},
		alertChannels: {
			type: Object,
			default: () => ({
				enabled: false,
				telegram_configured: false,
				whatsapp_configured: false
			})
		},
		flashStatus: String,
		flashError: String
	},
	setup(__props) {
		const menus = [
			{
				label: "Sekolah Mitra (Tenants)",
				route: "central.tenants.index",
				icon: "database"
			},
			{
				label: "Dashboard Yayasan",
				route: "central.foundations.index",
				icon: "chart"
			},
			{
				label: "Paket Langganan SaaS",
				route: "central.plans.index",
				icon: "rectangle-stack"
			},
			{
				label: "Tagihan SaaS (Invoices)",
				route: "central.invoices.index",
				icon: "credit-card"
			},
			{
				label: "Sistem & Maintenance",
				route: "central.maintenance.index",
				icon: "cog"
			},
			{
				label: "Dashboard Operasional",
				route: "dashboard",
				icon: "home"
			}
		];
		const activeTab = ref("backups");
		const backingUp = ref(false);
		const alertLoading = ref(false);
		const alertMessage = ref("");
		const alertOk = ref(false);
		const dnsInput = ref("");
		const dnsLoading = ref(false);
		const dnsResult = ref(null);
		const dnsError = ref("");
		const sslLoading = ref(false);
		const sslStatus = ref("");
		const sslError = ref("");
		const sslHint = ref("");
		const csrfToken = () => document.querySelector("meta[name=\"csrf-token\"]")?.getAttribute("content") || "";
		const runBackup = () => {
			backingUp.value = true;
			router.post(route("central.maintenance.backups.store"), {}, {
				preserveScroll: true,
				onFinish: () => {
					backingUp.value = false;
				}
			});
		};
		const deleteBackup = (filename) => {
			if (!confirm(`Hapus file backup "${filename}"?`)) return;
			router.delete(route("central.maintenance.backups.destroy", filename), { preserveScroll: true });
		};
		const runInstaller = (action) => {
			router.post(route("central.maintenance.installer.action"), { action }, { preserveScroll: true });
		};
		const verifyDomain = async (domainName = null) => {
			const target = (domainName || dnsInput.value || "").trim();
			if (!target) return;
			dnsInput.value = target;
			dnsLoading.value = true;
			dnsError.value = "";
			dnsResult.value = null;
			sslStatus.value = "";
			sslError.value = "";
			sslHint.value = "";
			try {
				const res = await fetch(route("central.maintenance.domains.verify"), {
					method: "POST",
					credentials: "same-origin",
					headers: {
						Accept: "application/json",
						"Content-Type": "application/json",
						"X-CSRF-TOKEN": csrfToken(),
						"X-Requested-With": "XMLHttpRequest"
					},
					body: JSON.stringify({ domain: target })
				});
				const data = await res.json().catch(() => ({}));
				if (!res.ok) {
					const firstErr = Object.values(data?.errors || {})?.[0]?.[0];
					throw new Error(firstErr || data?.message || "Gagal memeriksa DNS domain.");
				}
				dnsResult.value = data;
			} catch (err) {
				dnsError.value = err?.message || "Terjadi kesalahan saat verifikasi DNS.";
			} finally {
				dnsLoading.value = false;
			}
		};
		const provisionSsl = async (domainName) => {
			const target = (domainName || "").trim();
			if (!target) return;
			sslLoading.value = true;
			sslStatus.value = "";
			sslError.value = "";
			sslHint.value = "";
			try {
				const res = await fetch(route("central.maintenance.domains.provision-ssl"), {
					method: "POST",
					credentials: "same-origin",
					headers: {
						Accept: "application/json",
						"Content-Type": "application/json",
						"X-CSRF-TOKEN": csrfToken(),
						"X-Requested-With": "XMLHttpRequest"
					},
					body: JSON.stringify({ domain: target })
				});
				const data = await res.json().catch(() => ({}));
				if (!res.ok || !data?.provisioned) {
					sslError.value = data?.message || "Gagal menerbitkan sertifikat SSL otomatis.";
					sslHint.value = data?.sudoers_hint || "";
					return;
				}
				sslStatus.value = data.message || `SSL berhasil diterbitkan untuk ${target}.`;
				if (dnsResult.value && dnsResult.value.domain === target && data.ssl) dnsResult.value = {
					...dnsResult.value,
					ssl: data.ssl
				};
			} catch (err) {
				sslError.value = err?.message || "Terjadi kesalahan saat menerbitkan SSL.";
			} finally {
				sslLoading.value = false;
			}
		};
		const sendTestAlert = async () => {
			alertLoading.value = true;
			alertMessage.value = "";
			alertOk.value = false;
			try {
				const res = await fetch(route("central.maintenance.health.test-alert"), {
					method: "POST",
					credentials: "same-origin",
					headers: {
						Accept: "application/json",
						"Content-Type": "application/json",
						"X-CSRF-TOKEN": csrfToken(),
						"X-Requested-With": "XMLHttpRequest"
					}
				});
				const data = await res.json().catch(() => ({}));
				alertOk.value = Boolean(res.ok && data?.sent);
				alertMessage.value = data?.message || (alertOk.value ? "Pesan uji coba terkirim." : "Gagal mengirim pesan uji.");
			} catch (err) {
				alertMessage.value = err?.message || "Terjadi kesalahan saat mengirim pesan uji.";
			} finally {
				alertLoading.value = false;
			}
		};
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push(ssrRenderComponent(unref(Head), { title: "Sistem & Maintenance Platform SaaS" }, null, _parent));
			_push(ssrRenderComponent(_sfc_main$1, {
				"section-title": "Super Admin Platform",
				menus
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(`<div class="space-y-6"${_scopeId}><div class="flex flex-wrap items-center justify-between gap-4"${_scopeId}><div${_scopeId}><h1 class="text-xl font-bold text-slate-900"${_scopeId}>Sistem, Backup &amp; Verifikasi Domain</h1><p class="text-xs text-slate-500"${_scopeId}> Backup database otomatis (harian pukul 02:00), Web Installer readiness wizard, dan cek DNS CNAME / SSL custom domain. </p></div><button type="button"${ssrIncludeBooleanAttr(backingUp.value) ? " disabled" : ""} class="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-xs font-bold"${_scopeId}>${ssrInterpolate(backingUp.value ? "Membuat Backup..." : "+ Backup Database Sekarang")}</button></div>`);
						if (__props.flashStatus) _push(`<div class="rounded-2xl border border-emerald-200 bg-emerald-50 text-emerald-800 px-4 py-3 text-xs font-bold"${_scopeId}>${ssrInterpolate(__props.flashStatus)}</div>`);
						else _push(`<!---->`);
						if (__props.flashError) _push(`<div class="rounded-2xl border border-rose-200 bg-rose-50 text-rose-800 px-4 py-3 text-xs font-bold"${_scopeId}>${ssrInterpolate(__props.flashError)}</div>`);
						else _push(`<!---->`);
						_push(`<div class="inline-flex rounded-xl bg-slate-200/70 p-1 text-xs font-bold"${_scopeId}><button type="button" class="${ssrRenderClass(["px-4 py-1.5 rounded-lg transition", activeTab.value === "backups" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"])}"${_scopeId}> Backup Database (${ssrInterpolate(__props.backups.length)}) </button><button type="button" class="${ssrRenderClass(["px-4 py-1.5 rounded-lg transition", activeTab.value === "installer" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"])}"${_scopeId}> Web Installer Wizard (${ssrInterpolate(__props.installerChecks.passed)}/${ssrInterpolate(__props.installerChecks.total)}) </button><button type="button" class="${ssrRenderClass(["px-4 py-1.5 rounded-lg transition", activeTab.value === "dns" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"])}"${_scopeId}> Verifikasi DNS &amp; Auto-SSL </button><button type="button" class="${ssrRenderClass(["px-4 py-1.5 rounded-lg transition", activeTab.value === "monitoring" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"])}"${_scopeId}> Monitoring &amp; Alert (${ssrInterpolate(__props.healthReport.healthy ? "Sehat" : `${__props.healthReport.issues.length} Isu`)}) </button></div>`);
						if (activeTab.value === "backups") {
							_push(`<div class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden"${_scopeId}><div class="overflow-x-auto"${_scopeId}><table class="w-full text-left border-collapse"${_scopeId}><thead class="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200"${_scopeId}><tr${_scopeId}><th class="py-3 px-4"${_scopeId}>Nama Berkas</th><th class="py-3 px-4 text-center"${_scopeId}>Ukuran</th><th class="py-3 px-4 text-center"${_scopeId}>Dibuat</th><th class="py-3 px-4 text-right"${_scopeId}>Aksi</th></tr></thead><tbody class="divide-y divide-slate-100 text-xs"${_scopeId}><!--[-->`);
							ssrRenderList(__props.backups, (b) => {
								_push(`<tr class="hover:bg-slate-50/70"${_scopeId}><td class="py-3 px-4 font-mono font-bold text-slate-900"${_scopeId}>${ssrInterpolate(b.filename)}</td><td class="py-3 px-4 text-center text-slate-600"${_scopeId}>${ssrInterpolate(b.size_kb)} KB</td><td class="py-3 px-4 text-center text-slate-600"${_scopeId}>${ssrInterpolate(b.created_at)}</td><td class="py-3 px-4 text-right whitespace-nowrap space-x-2"${_scopeId}><a${ssrRenderAttr("href", _ctx.route("central.maintenance.backups.download", b.filename))} class="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold"${_scopeId}>Download</a><button type="button" class="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold"${_scopeId}>Hapus</button></td></tr>`);
							});
							_push(`<!--]-->`);
							if (!__props.backups.length) _push(`<tr${_scopeId}><td colspan="4" class="py-10 text-center text-slate-400"${_scopeId}>Belum ada file backup database tersimpan.</td></tr>`);
							else _push(`<!---->`);
							_push(`</tbody></table></div></div>`);
						} else if (activeTab.value === "installer") {
							_push(`<div class="space-y-4"${_scopeId}><div class="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-wrap items-center justify-between gap-3"${_scopeId}><div${_scopeId}><h2 class="text-sm font-bold text-slate-900"${_scopeId}>Status Kesiapan Server &amp; Setup Wizard</h2><p class="text-xs text-slate-500"${_scopeId}>${ssrInterpolate(__props.installerChecks.ready ? "Seluruh prasyarat server sudah siap produksi." : "Beberapa prasyarat memerlukan perhatian.")}</p></div><div class="flex flex-wrap gap-2 text-xs"${_scopeId}><button type="button" class="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold"${_scopeId}>Jalankan Migrasi</button><button type="button" class="px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold"${_scopeId}>Buat Storage Link</button><button type="button" class="px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold"${_scopeId}>Clear Cache</button></div></div><div class="grid grid-cols-1 md:grid-cols-2 gap-3"${_scopeId}><!--[-->`);
							ssrRenderList(__props.installerChecks.items, (item) => {
								_push(`<div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex items-center justify-between gap-3"${_scopeId}><div class="min-w-0"${_scopeId}><div class="text-xs font-bold text-slate-900"${_scopeId}>${ssrInterpolate(item.label)}</div><div class="text-[11px] text-slate-500 truncate"${_scopeId}>${ssrInterpolate(item.detail)}</div></div><span class="${ssrRenderClass(["px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border shrink-0", item.ok ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-rose-50 text-rose-700 border-rose-200"])}"${_scopeId}>${ssrInterpolate(item.ok ? "OK" : "Cek")}</span></div>`);
							});
							_push(`<!--]--></div></div>`);
						} else if (activeTab.value === "dns") {
							_push(`<div class="space-y-4"${_scopeId}><div class="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4"${_scopeId}><div class="flex flex-wrap items-start justify-between gap-3"${_scopeId}><div${_scopeId}><h2 class="text-sm font-bold text-slate-900"${_scopeId}>Alat Verifikasi DNS CNAME / A Record &amp; Auto-SSL</h2><p class="text-xs text-slate-500"${_scopeId}> Target CNAME: <code class="font-mono text-slate-800"${_scopeId}>${ssrInterpolate(__props.centralDomain)}</code> • Target A Record IP: <code class="font-mono text-slate-800"${_scopeId}>${ssrInterpolate(__props.vpsIp || "-")}</code></p></div><span class="${ssrRenderClass(["px-2.5 py-1 rounded-full text-[10px] font-bold uppercase border shrink-0", __props.autoSslEnabled ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-amber-50 text-amber-800 border-amber-200"])}"${_scopeId}> Auto-SSL (${ssrInterpolate(__props.autoSslDriver)}): ${ssrInterpolate(__props.autoSslEnabled ? "Aktif" : "Manual")}</span></div><form class="flex flex-wrap gap-2"${_scopeId}><input${ssrRenderAttr("value", dnsInput.value)} type="text" placeholder="portal.sekolahanda.sch.id" class="flex-1 min-w-[240px] rounded-xl border-slate-300 text-xs font-mono"${_scopeId}><button type="submit"${ssrIncludeBooleanAttr(dnsLoading.value) ? " disabled" : ""} class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold"${_scopeId}>${ssrInterpolate(dnsLoading.value ? "Memeriksa..." : "Verifikasi DNS & SSL")}</button></form>`);
							if (dnsError.value) _push(`<div class="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs font-bold text-rose-700"${_scopeId}>${ssrInterpolate(dnsError.value)}</div>`);
							else _push(`<!---->`);
							if (dnsResult.value) {
								_push(`<div class="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2 text-xs"${_scopeId}><div class="flex flex-wrap items-center gap-2"${_scopeId}><span class="font-mono font-bold text-slate-900"${_scopeId}>${ssrInterpolate(dnsResult.value.domain)}</span><span class="${ssrRenderClass(["px-2 py-0.5 rounded-full text-[10px] font-bold border", dnsResult.value.dns_ready ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-amber-50 text-amber-800 border-amber-200"])}"${_scopeId}> DNS: ${ssrInterpolate(dnsResult.value.dns_ready ? "TERARAH" : "BELUM COCOK")}</span><span class="${ssrRenderClass(["px-2 py-0.5 rounded-full text-[10px] font-bold border", dnsResult.value.ssl.valid ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-rose-50 text-rose-700 border-rose-200"])}"${_scopeId}> SSL: ${ssrInterpolate(dnsResult.value.ssl.valid ? `VALID (${dnsResult.value.ssl.days_remaining} hari)` : "BELUM AKTIF")}</span></div><div class="text-slate-600"${_scopeId}>A Record: ${ssrInterpolate(dnsResult.value.a_records.length ? dnsResult.value.a_records.join(", ") : "-")}</div><div class="text-slate-600"${_scopeId}>CNAME Record: ${ssrInterpolate(dnsResult.value.cname_records.length ? dnsResult.value.cname_records.join(", ") : "-")}</div>`);
								if (dnsResult.value.ssl.issuer) _push(`<div class="text-slate-600"${_scopeId}>Issuer SSL: ${ssrInterpolate(dnsResult.value.ssl.issuer)} (Expired: ${ssrInterpolate(dnsResult.value.ssl.expires_at)})</div>`);
								else _push(`<!---->`);
								if (!dnsResult.value.ssl.valid) {
									_push(`<div class="pt-2 space-y-2"${_scopeId}><div class="flex flex-wrap items-center gap-2"${_scopeId}>`);
									if (dnsResult.value.is_registered) _push(`<button type="button"${ssrIncludeBooleanAttr(sslLoading.value) ? " disabled" : ""} class="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-bold"${_scopeId}>${ssrInterpolate(sslLoading.value ? "Menerbitkan SSL..." : "Terbitkan SSL Otomatis")}</button>`);
									else _push(`<span class="text-[11px] font-semibold text-amber-700"${_scopeId}> Daftarkan domain ke sekolah mitra terlebih dahulu untuk mengaktifkan Auto-SSL. </span>`);
									_push(`</div>`);
									if (sslStatus.value) _push(`<div class="rounded-lg bg-emerald-50 border border-emerald-200 p-2.5 text-[11px] font-bold text-emerald-800"${_scopeId}>${ssrInterpolate(sslStatus.value)}</div>`);
									else _push(`<!---->`);
									if (sslError.value) {
										_push(`<div class="rounded-lg bg-rose-50 border border-rose-200 p-2.5 text-[11px] text-rose-800 space-y-1"${_scopeId}><div class="font-bold"${_scopeId}>${ssrInterpolate(sslError.value)}</div>`);
										if (sslHint.value) _push(`<div class="font-mono text-[10px] bg-white border border-rose-200 rounded px-2 py-1"${_scopeId}>${ssrInterpolate(sslHint.value)}</div>`);
										else _push(`<!---->`);
										_push(`</div>`);
									} else _push(`<!---->`);
									_push(`<div class="text-[11px] font-bold text-slate-700"${_scopeId}>Perintah CLI Certbot (opsi manual / CloudPanel Let&#39;s Encrypt):</div><code class="block bg-slate-900 text-emerald-400 rounded-lg px-3 py-2 text-[11px] break-all"${_scopeId}>${ssrInterpolate(dnsResult.value.certbot_command)}</code></div>`);
								} else _push(`<!---->`);
								_push(`</div>`);
							} else _push(`<!---->`);
							_push(`</div><div class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden"${_scopeId}><div class="px-4 py-3 bg-slate-50 border-b border-slate-200 text-xs font-bold uppercase text-slate-600"${_scopeId}>Domain Terdaftar Sekolah Mitra</div><div class="divide-y divide-slate-100 text-xs"${_scopeId}><!--[-->`);
							ssrRenderList(__props.domains, (d) => {
								_push(`<div class="px-4 py-3 flex items-center justify-between gap-2"${_scopeId}><div${_scopeId}><div class="font-mono font-bold text-slate-900"${_scopeId}>${ssrInterpolate(d.domain)}</div><div class="text-[11px] text-slate-500"${_scopeId}>${ssrInterpolate(d.tenant_name)}</div></div><button type="button" class="px-3 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold"${_scopeId}> Cek DNS/SSL </button></div>`);
							});
							_push(`<!--]-->`);
							if (!__props.domains.length) _push(`<div class="p-6 text-center text-slate-400"${_scopeId}>Belum ada domain terdaftar.</div>`);
							else _push(`<!---->`);
							_push(`</div></div></div>`);
						} else {
							_push(`<div class="space-y-4"${_scopeId}><div class="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-wrap items-center justify-between gap-4"${_scopeId}><div${_scopeId}><h2 class="text-sm font-bold text-slate-900"${_scopeId}>Monitoring Kesehatan Server &amp; Alert Otomatis</h2><p class="text-xs text-slate-500"${_scopeId}> Cek otomatis harian pukul 07:00 (DB, disk VPS, backup terbaru, failed jobs, &amp; masa berlaku SSL). Terakhir diperiksa: ${ssrInterpolate(__props.healthReport.checked_at)}. </p><div class="flex flex-wrap gap-2 mt-2 text-[10px] font-bold uppercase"${_scopeId}><span class="${ssrRenderClass(["px-2 py-0.5 rounded-full border", __props.alertChannels.enabled ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-amber-50 text-amber-800 border-amber-200"])}"${_scopeId}> Alert Otomatis: ${ssrInterpolate(__props.alertChannels.enabled ? "Aktif" : "Nonaktif")}</span><span class="${ssrRenderClass(["px-2 py-0.5 rounded-full border", __props.alertChannels.telegram_configured ? "bg-sky-50 text-sky-700 border-sky-200" : "bg-slate-100 text-slate-500 border-slate-200"])}"${_scopeId}> Telegram: ${ssrInterpolate(__props.alertChannels.telegram_configured ? "Siap" : "Belum Diisi")}</span><span class="${ssrRenderClass(["px-2 py-0.5 rounded-full border", __props.alertChannels.whatsapp_configured ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-slate-100 text-slate-500 border-slate-200"])}"${_scopeId}> WA Starsender: ${ssrInterpolate(__props.alertChannels.whatsapp_configured ? "Siap" : "Belum Diisi")}</span></div></div><button type="button"${ssrIncludeBooleanAttr(alertLoading.value) ? " disabled" : ""} class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-bold shrink-0"${_scopeId}>${ssrInterpolate(alertLoading.value ? "Mengirim..." : "Kirim Pesan Uji Alert")}</button></div>`);
							if (alertMessage.value) _push(`<div class="${ssrRenderClass(["rounded-xl border px-4 py-3 text-xs font-bold", alertOk.value ? "bg-emerald-50 border-emerald-200 text-emerald-800" : "bg-rose-50 border-rose-200 text-rose-800"])}"${_scopeId}>${ssrInterpolate(alertMessage.value)}</div>`);
							else _push(`<!---->`);
							_push(`<div class="grid grid-cols-1 md:grid-cols-2 gap-3"${_scopeId}><!--[-->`);
							ssrRenderList(__props.healthReport.checks, (c) => {
								_push(`<div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex items-center justify-between gap-3"${_scopeId}><div class="min-w-0"${_scopeId}><div class="text-xs font-bold text-slate-900"${_scopeId}>${ssrInterpolate(c.label)}</div><div class="text-[11px] text-slate-500"${_scopeId}>${ssrInterpolate(c.message)}</div></div><div class="text-right shrink-0"${_scopeId}><div class="text-sm font-bold text-slate-900"${_scopeId}>${ssrInterpolate(c.value)}</div><span class="${ssrRenderClass(["inline-block mt-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border", c.status === "ok" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-rose-50 text-rose-700 border-rose-200"])}"${_scopeId}>${ssrInterpolate(c.status)}</span></div></div>`);
							});
							_push(`<!--]--></div></div>`);
						}
						_push(`</div>`);
					} else return [createVNode("div", { class: "space-y-6" }, [
						createVNode("div", { class: "flex flex-wrap items-center justify-between gap-4" }, [createVNode("div", null, [createVNode("h1", { class: "text-xl font-bold text-slate-900" }, "Sistem, Backup & Verifikasi Domain"), createVNode("p", { class: "text-xs text-slate-500" }, " Backup database otomatis (harian pukul 02:00), Web Installer readiness wizard, dan cek DNS CNAME / SSL custom domain. ")]), createVNode("button", {
							type: "button",
							onClick: runBackup,
							disabled: backingUp.value,
							class: "px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-xs font-bold"
						}, toDisplayString(backingUp.value ? "Membuat Backup..." : "+ Backup Database Sekarang"), 9, ["disabled"])]),
						__props.flashStatus ? (openBlock(), createBlock("div", {
							key: 0,
							class: "rounded-2xl border border-emerald-200 bg-emerald-50 text-emerald-800 px-4 py-3 text-xs font-bold"
						}, toDisplayString(__props.flashStatus), 1)) : createCommentVNode("", true),
						__props.flashError ? (openBlock(), createBlock("div", {
							key: 1,
							class: "rounded-2xl border border-rose-200 bg-rose-50 text-rose-800 px-4 py-3 text-xs font-bold"
						}, toDisplayString(__props.flashError), 1)) : createCommentVNode("", true),
						createVNode("div", { class: "inline-flex rounded-xl bg-slate-200/70 p-1 text-xs font-bold" }, [
							createVNode("button", {
								type: "button",
								onClick: ($event) => activeTab.value = "backups",
								class: ["px-4 py-1.5 rounded-lg transition", activeTab.value === "backups" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"]
							}, " Backup Database (" + toDisplayString(__props.backups.length) + ") ", 11, ["onClick"]),
							createVNode("button", {
								type: "button",
								onClick: ($event) => activeTab.value = "installer",
								class: ["px-4 py-1.5 rounded-lg transition", activeTab.value === "installer" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"]
							}, " Web Installer Wizard (" + toDisplayString(__props.installerChecks.passed) + "/" + toDisplayString(__props.installerChecks.total) + ") ", 11, ["onClick"]),
							createVNode("button", {
								type: "button",
								onClick: ($event) => activeTab.value = "dns",
								class: ["px-4 py-1.5 rounded-lg transition", activeTab.value === "dns" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"]
							}, " Verifikasi DNS & Auto-SSL ", 10, ["onClick"]),
							createVNode("button", {
								type: "button",
								onClick: ($event) => activeTab.value = "monitoring",
								class: ["px-4 py-1.5 rounded-lg transition", activeTab.value === "monitoring" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"]
							}, " Monitoring & Alert (" + toDisplayString(__props.healthReport.healthy ? "Sehat" : `${__props.healthReport.issues.length} Isu`) + ") ", 11, ["onClick"])
						]),
						activeTab.value === "backups" ? (openBlock(), createBlock("div", {
							key: 2,
							class: "bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden"
						}, [createVNode("div", { class: "overflow-x-auto" }, [createVNode("table", { class: "w-full text-left border-collapse" }, [createVNode("thead", { class: "bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200" }, [createVNode("tr", null, [
							createVNode("th", { class: "py-3 px-4" }, "Nama Berkas"),
							createVNode("th", { class: "py-3 px-4 text-center" }, "Ukuran"),
							createVNode("th", { class: "py-3 px-4 text-center" }, "Dibuat"),
							createVNode("th", { class: "py-3 px-4 text-right" }, "Aksi")
						])]), createVNode("tbody", { class: "divide-y divide-slate-100 text-xs" }, [(openBlock(true), createBlock(Fragment, null, renderList(__props.backups, (b) => {
							return openBlock(), createBlock("tr", {
								key: b.filename,
								class: "hover:bg-slate-50/70"
							}, [
								createVNode("td", { class: "py-3 px-4 font-mono font-bold text-slate-900" }, toDisplayString(b.filename), 1),
								createVNode("td", { class: "py-3 px-4 text-center text-slate-600" }, toDisplayString(b.size_kb) + " KB", 1),
								createVNode("td", { class: "py-3 px-4 text-center text-slate-600" }, toDisplayString(b.created_at), 1),
								createVNode("td", { class: "py-3 px-4 text-right whitespace-nowrap space-x-2" }, [createVNode("a", {
									href: _ctx.route("central.maintenance.backups.download", b.filename),
									class: "px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold"
								}, "Download", 8, ["href"]), createVNode("button", {
									type: "button",
									onClick: ($event) => deleteBackup(b.filename),
									class: "px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold"
								}, "Hapus", 8, ["onClick"])])
							]);
						}), 128)), !__props.backups.length ? (openBlock(), createBlock("tr", { key: 0 }, [createVNode("td", {
							colspan: "4",
							class: "py-10 text-center text-slate-400"
						}, "Belum ada file backup database tersimpan.")])) : createCommentVNode("", true)])])])])) : activeTab.value === "installer" ? (openBlock(), createBlock("div", {
							key: 3,
							class: "space-y-4"
						}, [createVNode("div", { class: "bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-wrap items-center justify-between gap-3" }, [createVNode("div", null, [createVNode("h2", { class: "text-sm font-bold text-slate-900" }, "Status Kesiapan Server & Setup Wizard"), createVNode("p", { class: "text-xs text-slate-500" }, toDisplayString(__props.installerChecks.ready ? "Seluruh prasyarat server sudah siap produksi." : "Beberapa prasyarat memerlukan perhatian."), 1)]), createVNode("div", { class: "flex flex-wrap gap-2 text-xs" }, [
							createVNode("button", {
								type: "button",
								onClick: ($event) => runInstaller("migrate"),
								class: "px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold"
							}, "Jalankan Migrasi", 8, ["onClick"]),
							createVNode("button", {
								type: "button",
								onClick: ($event) => runInstaller("storage_link"),
								class: "px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold"
							}, "Buat Storage Link", 8, ["onClick"]),
							createVNode("button", {
								type: "button",
								onClick: ($event) => runInstaller("optimize_clear"),
								class: "px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold"
							}, "Clear Cache", 8, ["onClick"])
						])]), createVNode("div", { class: "grid grid-cols-1 md:grid-cols-2 gap-3" }, [(openBlock(true), createBlock(Fragment, null, renderList(__props.installerChecks.items, (item) => {
							return openBlock(), createBlock("div", {
								key: item.label,
								class: "bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex items-center justify-between gap-3"
							}, [createVNode("div", { class: "min-w-0" }, [createVNode("div", { class: "text-xs font-bold text-slate-900" }, toDisplayString(item.label), 1), createVNode("div", { class: "text-[11px] text-slate-500 truncate" }, toDisplayString(item.detail), 1)]), createVNode("span", { class: ["px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border shrink-0", item.ok ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-rose-50 text-rose-700 border-rose-200"] }, toDisplayString(item.ok ? "OK" : "Cek"), 3)]);
						}), 128))])])) : activeTab.value === "dns" ? (openBlock(), createBlock("div", {
							key: 4,
							class: "space-y-4"
						}, [createVNode("div", { class: "bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4" }, [
							createVNode("div", { class: "flex flex-wrap items-start justify-between gap-3" }, [createVNode("div", null, [createVNode("h2", { class: "text-sm font-bold text-slate-900" }, "Alat Verifikasi DNS CNAME / A Record & Auto-SSL"), createVNode("p", { class: "text-xs text-slate-500" }, [
								createTextVNode(" Target CNAME: "),
								createVNode("code", { class: "font-mono text-slate-800" }, toDisplayString(__props.centralDomain), 1),
								createTextVNode(" • Target A Record IP: "),
								createVNode("code", { class: "font-mono text-slate-800" }, toDisplayString(__props.vpsIp || "-"), 1)
							])]), createVNode("span", { class: ["px-2.5 py-1 rounded-full text-[10px] font-bold uppercase border shrink-0", __props.autoSslEnabled ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-amber-50 text-amber-800 border-amber-200"] }, " Auto-SSL (" + toDisplayString(__props.autoSslDriver) + "): " + toDisplayString(__props.autoSslEnabled ? "Aktif" : "Manual"), 3)]),
							createVNode("form", {
								onSubmit: withModifiers(($event) => verifyDomain(), ["prevent"]),
								class: "flex flex-wrap gap-2"
							}, [withDirectives(createVNode("input", {
								"onUpdate:modelValue": ($event) => dnsInput.value = $event,
								type: "text",
								placeholder: "portal.sekolahanda.sch.id",
								class: "flex-1 min-w-[240px] rounded-xl border-slate-300 text-xs font-mono"
							}, null, 8, ["onUpdate:modelValue"]), [[vModelText, dnsInput.value]]), createVNode("button", {
								type: "submit",
								disabled: dnsLoading.value,
								class: "px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold"
							}, toDisplayString(dnsLoading.value ? "Memeriksa..." : "Verifikasi DNS & SSL"), 9, ["disabled"])], 40, ["onSubmit"]),
							dnsError.value ? (openBlock(), createBlock("div", {
								key: 0,
								class: "rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs font-bold text-rose-700"
							}, toDisplayString(dnsError.value), 1)) : createCommentVNode("", true),
							dnsResult.value ? (openBlock(), createBlock("div", {
								key: 1,
								class: "rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2 text-xs"
							}, [
								createVNode("div", { class: "flex flex-wrap items-center gap-2" }, [
									createVNode("span", { class: "font-mono font-bold text-slate-900" }, toDisplayString(dnsResult.value.domain), 1),
									createVNode("span", { class: ["px-2 py-0.5 rounded-full text-[10px] font-bold border", dnsResult.value.dns_ready ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-amber-50 text-amber-800 border-amber-200"] }, " DNS: " + toDisplayString(dnsResult.value.dns_ready ? "TERARAH" : "BELUM COCOK"), 3),
									createVNode("span", { class: ["px-2 py-0.5 rounded-full text-[10px] font-bold border", dnsResult.value.ssl.valid ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-rose-50 text-rose-700 border-rose-200"] }, " SSL: " + toDisplayString(dnsResult.value.ssl.valid ? `VALID (${dnsResult.value.ssl.days_remaining} hari)` : "BELUM AKTIF"), 3)
								]),
								createVNode("div", { class: "text-slate-600" }, "A Record: " + toDisplayString(dnsResult.value.a_records.length ? dnsResult.value.a_records.join(", ") : "-"), 1),
								createVNode("div", { class: "text-slate-600" }, "CNAME Record: " + toDisplayString(dnsResult.value.cname_records.length ? dnsResult.value.cname_records.join(", ") : "-"), 1),
								dnsResult.value.ssl.issuer ? (openBlock(), createBlock("div", {
									key: 0,
									class: "text-slate-600"
								}, "Issuer SSL: " + toDisplayString(dnsResult.value.ssl.issuer) + " (Expired: " + toDisplayString(dnsResult.value.ssl.expires_at) + ")", 1)) : createCommentVNode("", true),
								!dnsResult.value.ssl.valid ? (openBlock(), createBlock("div", {
									key: 1,
									class: "pt-2 space-y-2"
								}, [
									createVNode("div", { class: "flex flex-wrap items-center gap-2" }, [dnsResult.value.is_registered ? (openBlock(), createBlock("button", {
										key: 0,
										type: "button",
										onClick: ($event) => provisionSsl(dnsResult.value.domain),
										disabled: sslLoading.value,
										class: "px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-bold"
									}, toDisplayString(sslLoading.value ? "Menerbitkan SSL..." : "Terbitkan SSL Otomatis"), 9, ["onClick", "disabled"])) : (openBlock(), createBlock("span", {
										key: 1,
										class: "text-[11px] font-semibold text-amber-700"
									}, " Daftarkan domain ke sekolah mitra terlebih dahulu untuk mengaktifkan Auto-SSL. "))]),
									sslStatus.value ? (openBlock(), createBlock("div", {
										key: 0,
										class: "rounded-lg bg-emerald-50 border border-emerald-200 p-2.5 text-[11px] font-bold text-emerald-800"
									}, toDisplayString(sslStatus.value), 1)) : createCommentVNode("", true),
									sslError.value ? (openBlock(), createBlock("div", {
										key: 1,
										class: "rounded-lg bg-rose-50 border border-rose-200 p-2.5 text-[11px] text-rose-800 space-y-1"
									}, [createVNode("div", { class: "font-bold" }, toDisplayString(sslError.value), 1), sslHint.value ? (openBlock(), createBlock("div", {
										key: 0,
										class: "font-mono text-[10px] bg-white border border-rose-200 rounded px-2 py-1"
									}, toDisplayString(sslHint.value), 1)) : createCommentVNode("", true)])) : createCommentVNode("", true),
									createVNode("div", { class: "text-[11px] font-bold text-slate-700" }, "Perintah CLI Certbot (opsi manual / CloudPanel Let's Encrypt):"),
									createVNode("code", { class: "block bg-slate-900 text-emerald-400 rounded-lg px-3 py-2 text-[11px] break-all" }, toDisplayString(dnsResult.value.certbot_command), 1)
								])) : createCommentVNode("", true)
							])) : createCommentVNode("", true)
						]), createVNode("div", { class: "bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden" }, [createVNode("div", { class: "px-4 py-3 bg-slate-50 border-b border-slate-200 text-xs font-bold uppercase text-slate-600" }, "Domain Terdaftar Sekolah Mitra"), createVNode("div", { class: "divide-y divide-slate-100 text-xs" }, [(openBlock(true), createBlock(Fragment, null, renderList(__props.domains, (d) => {
							return openBlock(), createBlock("div", {
								key: d.id,
								class: "px-4 py-3 flex items-center justify-between gap-2"
							}, [createVNode("div", null, [createVNode("div", { class: "font-mono font-bold text-slate-900" }, toDisplayString(d.domain), 1), createVNode("div", { class: "text-[11px] text-slate-500" }, toDisplayString(d.tenant_name), 1)]), createVNode("button", {
								type: "button",
								onClick: ($event) => verifyDomain(d.domain),
								class: "px-3 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold"
							}, " Cek DNS/SSL ", 8, ["onClick"])]);
						}), 128)), !__props.domains.length ? (openBlock(), createBlock("div", {
							key: 0,
							class: "p-6 text-center text-slate-400"
						}, "Belum ada domain terdaftar.")) : createCommentVNode("", true)])])])) : (openBlock(), createBlock("div", {
							key: 5,
							class: "space-y-4"
						}, [
							createVNode("div", { class: "bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-wrap items-center justify-between gap-4" }, [createVNode("div", null, [
								createVNode("h2", { class: "text-sm font-bold text-slate-900" }, "Monitoring Kesehatan Server & Alert Otomatis"),
								createVNode("p", { class: "text-xs text-slate-500" }, " Cek otomatis harian pukul 07:00 (DB, disk VPS, backup terbaru, failed jobs, & masa berlaku SSL). Terakhir diperiksa: " + toDisplayString(__props.healthReport.checked_at) + ". ", 1),
								createVNode("div", { class: "flex flex-wrap gap-2 mt-2 text-[10px] font-bold uppercase" }, [
									createVNode("span", { class: ["px-2 py-0.5 rounded-full border", __props.alertChannels.enabled ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-amber-50 text-amber-800 border-amber-200"] }, " Alert Otomatis: " + toDisplayString(__props.alertChannels.enabled ? "Aktif" : "Nonaktif"), 3),
									createVNode("span", { class: ["px-2 py-0.5 rounded-full border", __props.alertChannels.telegram_configured ? "bg-sky-50 text-sky-700 border-sky-200" : "bg-slate-100 text-slate-500 border-slate-200"] }, " Telegram: " + toDisplayString(__props.alertChannels.telegram_configured ? "Siap" : "Belum Diisi"), 3),
									createVNode("span", { class: ["px-2 py-0.5 rounded-full border", __props.alertChannels.whatsapp_configured ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-slate-100 text-slate-500 border-slate-200"] }, " WA Starsender: " + toDisplayString(__props.alertChannels.whatsapp_configured ? "Siap" : "Belum Diisi"), 3)
								])
							]), createVNode("button", {
								type: "button",
								onClick: sendTestAlert,
								disabled: alertLoading.value,
								class: "px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-bold shrink-0"
							}, toDisplayString(alertLoading.value ? "Mengirim..." : "Kirim Pesan Uji Alert"), 9, ["disabled"])]),
							alertMessage.value ? (openBlock(), createBlock("div", {
								key: 0,
								class: ["rounded-xl border px-4 py-3 text-xs font-bold", alertOk.value ? "bg-emerald-50 border-emerald-200 text-emerald-800" : "bg-rose-50 border-rose-200 text-rose-800"]
							}, toDisplayString(alertMessage.value), 3)) : createCommentVNode("", true),
							createVNode("div", { class: "grid grid-cols-1 md:grid-cols-2 gap-3" }, [(openBlock(true), createBlock(Fragment, null, renderList(__props.healthReport.checks, (c) => {
								return openBlock(), createBlock("div", {
									key: c.key,
									class: "bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex items-center justify-between gap-3"
								}, [createVNode("div", { class: "min-w-0" }, [createVNode("div", { class: "text-xs font-bold text-slate-900" }, toDisplayString(c.label), 1), createVNode("div", { class: "text-[11px] text-slate-500" }, toDisplayString(c.message), 1)]), createVNode("div", { class: "text-right shrink-0" }, [createVNode("div", { class: "text-sm font-bold text-slate-900" }, toDisplayString(c.value), 1), createVNode("span", { class: ["inline-block mt-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border", c.status === "ok" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-rose-50 text-rose-700 border-rose-200"] }, toDisplayString(c.status), 3)])]);
							}), 128))])
						]))
					])];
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
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Central/Maintenance/Index.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
export { _sfc_main as default };
