# AGENTS.md — Standar Pengembangan Sistem Informasi Sekolah SaaS

Dokumen ini adalah panduan wajib bagi setiap agen AI (ChatGPT/Codex, Antigravity, Copilot, Cursor) yang bekerja di repository ini agar kode, tampilan UI, keamanan multi-tenant, dan pengujian selalu konsisten.

---

## 1. Tech Stack & Arsitektur Aktual
- **Backend:** Laravel 13.x, PHP 8.3+
- **Frontend:** Inertia 2 + Vue 3 (`<script setup>`) + Tailwind CSS 3 + Vite (Client & SSR build)
- **Multi-Tenancy:** `stancl/tenancy` v3 dengan arsitektur **single-database** (`tenant_id` + trait `App\Models\Concerns\BelongsToSchool` dan `TenantScope`). **Bukan** multi-database terpisah.
- **PDF Engine:** `barryvdh/laravel-dompdf` (`Barryvdh\DomPDF\Facade\Pdf`) dengan template Blade di `resources/views/pdf/*.blade.php`.
- **Role & Permission:** `spatie/laravel-permission` dengan enum `App\Enums\RoleName`.

---

## 2. Aturan UI & Layout Halaman Operasional (Wajib Konsisten)
Semua halaman admin/staf/guru baru **harus** memakai tema terang standar agar seragam dengan seluruh aplikasi:

1. **Struktur Shell Standar:**
   ```vue
   <div class="min-h-screen bg-slate-50 font-sans text-slate-800 flex">
       <Sidebar sectionTitle="Operasional Sekolah" />
       <div class="flex-1 lg:pl-64 flex flex-col min-w-0">
           <header class="h-auto min-h-16 py-3 border-b border-slate-200 bg-white sticky top-0 z-30 px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 shadow-sm">
               <!-- Ikon modul + Judul h1 + Subjudul di kiri; Filter / CTA di kanan -->
           </header>
           <main class="flex-1 p-4 sm:p-6 space-y-6 max-w-7xl w-full mx-auto">
               <!-- Alert Flash, 4-5 KPI Cards, Tab Navigasi, Filter Bar, Tabel Data -->
           </main>
       </div>
   </div>
   ```
2. **Komponen Visual Wajib:**
   - **KPI Cards:** `bg-white border border-slate-200 rounded-2xl p-4 shadow-sm`.
   - **Tabel Data:** `bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden` dengan `<thead class="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">`.
   - **Dilarang** membuat halaman polos tanpa `<header>` sticky, dilarang memakai tema gelap (`bg-slate-950`) untuk halaman admin/operasional (tema gelap hanya dipakai di Portal Siswa/Orang Tua dan Landing Page SaaS), dan dilarang memakai elemen `<details><summary>` polos sebagai pengganti tabel data.
3. **File Referensi UI Resmi:**
   - `resources/js/Pages/FrontOffice/Guestbook/Index.vue`
   - `resources/js/Pages/Counseling/Violations/Index.vue`
   - `resources/js/Pages/Finance/TeachingPayroll.vue`

---

## 3. Menu Sidebar Terpusat (Single Source of Truth)
Seluruh menu navigasi sekolah dipusatkan di **satu file**: `resources/js/config/menus.js` (`adminMenus` dan `teacherMenus`), yang otomatis dipakai oleh `Sidebar.vue` dan `AuthenticatedLayout.vue`.
- Setiap menambahkan modul/halaman baru, cukup daftarkan tautannya di `resources/js/config/menus.js`.
- **Dilarang keras** menduplikasi array `const adminMenus = [...]` di dalam file halaman (`resources/js/Pages/**`) lalu mengoper `:menus="adminMenus"` karena akan membuat urutan menu berubah-ubah atau hilang antar halaman. Cukup gunakan `<Sidebar sectionTitle="..." />` atau `<AuthenticatedLayout section-title="...">` tanpa prop `:menus` (kecuali panel Super Admin `/central/*`).

---

## 4. Aturan Multi-Tenancy, Keamanan & PDF
1. **Isolasi Tenant:**
   - Model milik sekolah wajib menggunakan trait `BelongsToSchool` dan kolom `tenant_id`.
   - Jangan gunakan aturan validasi `'exists:table,id'` mentah untuk ID relasi antar data sensitif; validasi melalui query Eloquent yang ter-scope oleh `TenantScope` (`Model::where('id', $id)->first()`) atau gunakan `App\Rules\TenantUnique`.
2. **Otorisasi Rute (`routes/web.php`):**
   - Seluruh rute internal/admin wajib berada di dalam grup middleware `['auth', $role...]` (contoh: `$roleAcademicAdmin`, `$roleAcademicStaff`, `$roleTeaching`, `$roleFinance`, `$roleCounseling`, `$roleFrontOffice`).
   - Pastikan rute statis (misalnya `/export-pdf`) ditulis sebelum rute dinamis (`/{id}`).
3. **Upload & Berkas Privat:**
   - Berkas sensitif (foto tamu, bukti bayar, dokumen rapat) harus disimpan dan disajikan lewat route controller yang terautentikasi serta ter-scope ke tenant, bukan mengandalkan akses mentah `/storage/...`.
4. **Kop Surat & PDF:**
   - Ambil identitas sekolah (nama sekolah, NPSN, alamat, telepon, email, nama kepala sekolah) dari `SchoolWebsite::first()` dengan fallback ke `Tenant` aktif (`name`, `npsn`). **Dilarang keras** menulis nama sekolah statis (hardcoded placeholder).
5. **Flash & Inertia Props:**
   - Gunakan `HandleInertiaRequests` atau kirim prop eksplisit (`flashStatus`, `receipt`, dll.) jika UI membutuhkan feedback setelah redirect; jangan bergantung pada `$page.props.flash` tanpa memastikan prop-nya dibagikan oleh controller atau middleware.

---

## 5. Checklist Wajib Sebelum Commit & Push
CI di `.github/workflows/ci.yml` memblokir deploy ke VPS jika salah satu pemeriksaan di bawah gagal. Selalu jalankan sebelum menyelesaikan task:

1. **Format Kode (Laravel Pint):**
   - Linux/macOS: `./vendor/bin/pint --test` (atau `./vendor/bin/pint` untuk memperbaiki)
   - Windows: `.\vendor\bin\pint.bat --test`
2. **Analisis Statis (PHPStan Level 5):**
   - `vendor/bin/phpstan analyse --no-progress --memory-limit=2G` (wajib `0 errors`, **jangan** menambah `@phpstan-ignore` atau mengubah `phpstan-baseline.neon`)
3. **Build Frontend (Vite Client + SSR):**
   - `npm run build`
4. **Pengujian Otomatis (PHPUnit):**
   - Tambahkan Feature Test di `tests/Feature/` untuk setiap fitur/endpoint baru (termasuk pengujian otorisasi role `403 Forbidden` bagi peran yang tidak berhak).
   - Jalankan `php artisan test --compact` (atau suite terkait + `tests/Feature/RouteAuthorizationTest.php`).
