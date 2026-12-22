# ROADMAP IMPLEMENTASI SAAS SISTEM INFORMASI SEKOLAH TERPADU

> **Versi Framework:** Laravel 13.x (PHP 8.3+)  
> **Arsitektur Utama:** Single-Database Multi-Tenancy (`stancl/tenancy` v3 + `tenant_id` & `BelongsToSchool` / `TenantScope`)  
> **Mesin CBT:** Terintegrasi di server utama + API Sinkronisasi Node Terpisah / Semi-Offline LAN (gaya ANBK)  
> **Frontend Nyata:** Inertia 2 + Vue 3 (`<script setup>`) + Tailwind CSS 3 + Vite (Client & SSR)  
> **Status:** **Seluruh Fase 1–7 fitur inti sudah selesai & ter-deploy.** Sisa pengembangan bersifat opsional/skala lanjut (Exambro APK kiosk mode & aplikasi node CBT LAN standalone).
>
> Legenda: `[x]` selesai · `[~]` sebagian / API siap · `[ ]` belum

> **Catatan Arsitektur:** Dokumen rancangan awal sempat menyebut TALL stack (Livewire/Alpine) dan multi-database terpisah. Implementasi produksi memakai **Inertia 2 + Vue 3** serta **single-database (`tenant_id`)** agar backup, migrasi, dan biaya VPS lebih efisien. Panduan pengembangan ada di `AGENTS.md`.

---

## Matriks Role Pengguna
- [x] **1. Super Admin Platform:** Billing langganan, manajemen tenant & domain, paket/kuota, invoice, backup DB, Web Installer Wizard, verifikasi DNS/SSL (`/central/*`).
- [x] **2. Admin Sekolah / Tata Usaha (TU):** Master data induk, Buku Induk, konfigurasi, pengguna, PPDB, website sekolah, integrasi WA & payment.
- [x] **3. Guru Pengajar:** Jadwal mengajar, presensi kelas, jurnal mengajar + CP/TP/ATP, LMS materi & tugas, buku nilai, e-Raport, CBT.
- [x] **4. Guru BK:** Pelanggaran, poin kedisiplinan, SP-1/2/3 PDF, sesi konseling (individu/kelompok/karir), asesmen minat bakat (RIASEC) PDF.
- [x] **5. Bendahara Sekolah:** POS SPP, tagihan massal, verifikasi transfer manual, honor guru (`teaching-payroll`), **Buku Kas, Arus Kas & Neraca Keuangan**.
- [x] **6. Operator Sekolah:** Administrasi akademik, import CSV/XLSX, naik kelas/kelulusan massal, diagnostik & node CBT.
- [x] **7. Staf Sekolah:** Presensi harian GPS + face matching, buku tamu digital, perpustakaan digital & sirkulasi RFID.
- [x] **8. Siswa:** Portal mobile-first, KTS digital, LMS, CBT ujian online + TTD hybrid, e-kantin, dompet digital, katalog & pembaca e-book PDF.
- [x] **9. Orang Tua:** Portal monitoring (NISN + Tgl Lahir), e-Raport, tagihan, **OTP WhatsApp 2FA (Starsender)** bila gateway aktif.
- [x] **10. Calon Siswa (PPDB):** Pendaftaran online multi-step, cetak bukti daftar, cek status seleksi.
- [x] **11. Vendor & Kasir Kantin:** POS kasir stand, sakelar buka/tutup real-time, kasir tap RFID, scan QR kupon pesanan, omzet & penarikan saldo (*withdrawal*).

---

## Rencana Kerja Bertahap (Milestones)

### [Fase 1] Pondasi SaaS, Multi-Tenancy & Platform Onboarding
- [x] Laravel 13, Tailwind CSS 3, Inertia 2 + Vue 3 (Client & SSR build)
- [x] `stancl/tenancy` v3 single-database (`tenant_id` + `BelongsToSchool` + `TenantScope`)
- [x] Central platform tables (`tenants`, `domains`, `plans`, `subscriptions`, `invoices`, `cbt_nodes`)
- [x] Landing Page SaaS, registrasi sekolah mandiri, billing `/langganan` (Midtrans + bukti transfer manual)
- [x] Pengingat kedaluwarsa otomatis (`saas:check-subscriptions` harian 08:00) & penegakan kuota siswa/guru/storage
- [~] Manajemen Custom Domain Sekolah (input domain, **verifikasi DNS CNAME/A Record & cek SSL** di `/central/maintenance`; auto-provision SSL menggunakan Let's Encrypt CloudPanel / perintah Certbot)

### [Fase 2] RBAC 11 Role & Master Data Akademik
- [x] `spatie/laravel-permission` dengan 11 role (`App\Enums\RoleName`)
- [x] Multi-method auth + email verification + brute-force lockout
- [x] Otorisasi peran per modul (`routes/web.php`) & `HasObfuscatedId`
- [x] Master data: tahun ajaran, jurusan, tingkat, rombel, mapel, guru/PTK, siswa, **Buku Induk Siswa**
- [x] Import massal CSV/XLSX & promosi/kelulusan massal

### [Fase 3] KTS Digital & Presensi Cerdas Terintegrasi
- [x] KTS Digital CR-80 + QR vektor + cetak massal PDF A4
- [x] Presensi IoT RFID Standalone (`/api/v1/attendance/tap-rfid` dengan token SHA-256 & anti-double-tap)
- [x] Notifikasi WhatsApp RFID async via queue (`SendStarsenderWhatsappJob` / Starsender)
- [x] Presensi Guru & Staf GPS geofencing + swafoto / face recognition client-side
- [x] Pengajuan izin / sakit (E-Leave) & **Rekap Presensi Bulanan 1–31 berwarna (PDF/CSV)**

### [Fase 4] Keuangan Sekolah, Tabungan (E-Wallet) & E-Kantin Digital
- [x] Pos biaya, tagihan massal, POS kasir SPP, kuitansi, verifikasi bukti transfer privat (`secure` disk)
- [x] Payment Gateway Midtrans per-tenant + webhook SHA-512
- [x] Honor Guru / Teaching Payroll fleksibel (per JP / per datang / gabungan) + PDF
- [x] **Buku Kas, Arus Kas Terintegrasi (SPP + Honor + Non-SPP) & Neraca Keuangan Ringkas (CSV/PDF)**
- [x] Tabungan siswa & dompet digital (PIN 6-digit + `lockForUpdate()` + limit belanja harian)
- [x] **E-Kantin Vendor Mandiri:** sakelar buka/tutup real-time, kasir POS, tap RFID pembeli, scan QR kupon pesanan, omzet & penarikan saldo (*withdrawal*)

### [Fase 5] Pembelajaran LMS, Ekstrakurikuler & e-Raport Kurikulum Merdeka
- [x] Bank CP, TP & ATP Kurikulum Merdeka terintegrasi jurnal mengajar
- [x] LMS materi & tugas siswa
- [x] Buku nilai, leger CSV, catatan wali kelas, dan e-Raport PDF
- [x] **Deskripsi otomatis Capaian Pembelajaran (Kurikulum Merdeka) per Fase A–F di e-Raport**
- [x] **Modul Ekstrakurikuler** (anggota & predikat otomatis masuk ke e-Raport PDF)

### [Fase 6] CBT Ujian Online, Live Monitor & Semi-Offline LAN
- [x] Bank soal, butir soal multi-tipe, import/export `.docx`, `.csv`, dan **Excel `.xlsx`**
- [x] Arena ujian siswa anti-cheat (timer, auto-save, deteksi pindah tab/fullscreen, koreksi esai, sinkron ke buku nilai)
- [x] **Live Monitor Pengawas CBT** (polling 12 dtk, progres %, force submit, reset pelanggaran)
- [x] **Daftar Hadir & BAP CBT PDF** dengan tanda tangan **Hybrid** (kanvas WebP opsional + zig-zag basah)
- [x] **Dashboard Diagnostik Server CBT** (RAM, latensi DB, disk, OPcache, kalkulator kapasitas, cache toolkit)
- [x] **Node CBT & Semi-Offline LAN API** (`heartbeat`, `deploy-exam`, `pull-results`, export/import paket JSON gaya ANBK)
- [x] Aplikasi Node CBT LAN standalone (`cbt-lan-node/`: server lokal PHP + SQLite nol dependensi, panel proktor `/proctor`, auto-save, export/sync hasil ke Cloud)
- [x] Aplikasi Android Exambrowser (`ExamLockActivity.kt`: kiosk lockdown `startLockTask()`, `FLAG_SECURE`, immersive fullscreen, blokir Back/copy-paste/split-screen/PiP)

### [Fase 7] Layanan Pendukung & Sistem Maintenance
- [x] **Bimbingan Konseling (BK):** pelanggaran, poin, SP-1/2/3 PDF, **sesi konseling (individu/kelompok/karir) & asesmen minat bakat RIASEC PDF**
- [x] Portal Orang Tua + **OTP WhatsApp 2FA (Starsender)**
- [x] SPMB / PPDB online multi-step + bukti daftar + konversi akun siswa otomatis
- [x] **Perpustakaan Digital:** katalog buku fisik, sirkulasi pinjam/kembali RFID, denda otomatis, pembaca e-book PDF built-in (`/library` & `/portal/library`)
- [x] Website profil sekolah, berita & pengumuman (multi-tenant & custom domain ready)
- [x] Buku tamu digital & mode kiosk lobi + foto/TTD WebP
- [x] Manajemen rapat, undangan WA, daftar hadir TTD kanvas, notulen & BAP PDF
- [x] **Sistem & Maintenance (`/central/maintenance`):** backup database otomatis harian (`db:backup` 02:00) + UI download/hapus, **Web Installer Readiness Wizard**, & alat verifikasi DNS CNAME/SSL
