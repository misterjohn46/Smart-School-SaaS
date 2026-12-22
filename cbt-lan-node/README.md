# Node CBT Semi-Offline LAN Standalone (Gaya ANBK)

Server lokal ringan **nol dependensi eksternal** (cukup PHP 8.2+ dengan ekstensi `pdo_sqlite` dan `curl`) untuk pelaksanaan ujian **100% offline melalui jaringan LAN / WiFi lab sekolah**.

## Cara Menjalankan di PC Server Lab
- **Windows:** klik ganda `start-lan.bat`
- **Linux / macOS:** `chmod +x start-lan.sh && ./start-lan.sh`

Server aktif di port `8080`:
- **Halaman Peserta Ujian:** `http://<IP_PC_LAB>:8080/`
- **Panel Proktor Lab:** `http://<IP_PC_LAB>:8080/proctor`

## Alur Kerja (Gaya ANBK)
1. **Sebelum Ujian (Online):** Di aplikasi utama (`/academic/cbt/diagnostics`), klik **Download Paket LAN** untuk mendapatkan file `Paket_ANBK_LAN_*.json`.
2. **Import ke PC Lab:** Buka `http://localhost:8080/proctor`, unggah file `Paket_ANBK_LAN_*.json`.
3. **Pelaksanaan Ujian (100% Offline):** Siswa mengakses `http://<IP_PC_LAB>:8080/`, memasukkan **NISN** & **Token Ujian**. Jawaban tersimpan otomatis ke SQLite lokal (`data/cbt_lan.sqlite`) dan `localStorage` browser.
4. **Setelah Ujian (Upload Nilai):**
   - **Offline/Manual:** Klik **Export Hasil JSON** di `/proctor`, lalu unggah lewat tombol **Upload Hasil LAN** di `/academic/cbt/diagnostics`.
   - **Otomatis (Saat Internet Aktif):** Isi URL Cloud, `X-Cbt-Node-Token`, dan ID Ujian di panel `/proctor` lalu klik **Kirim Hasil ke Cloud** (memanggil `POST /api/v1/cbt/sync/pull-results`).
