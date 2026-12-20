# Aplikasi Android Sekolah

Buka direktori `android` sebagai proyek di Android Studio. Gunakan Gradle 8.9,
JDK 17 atau JBR yang kompatibel, dan Android SDK Platform 35. Dengan instalasi
Gradle 8.9 lokal, jalankan `gradle :app:assembleDebug` dari direktori ini.
Hasil build berada di `app/build/outputs/apk/debug/app-debug.apk`.

Direktori sekolah diambil dari domain pusat SaaS. Untuk menguji lingkungan lain,
jalankan build dengan `-PschoolDirectory=https://host-pusat.example`. Domain pusat
dan domain tenant harus memiliki HTTPS dan terdaftar di Laravel. Rilis backend
yang memuat rute `/api/v1/mobile/*` diperlukan sebelum login Android bisa digunakan.

Akun siswa dan guru memakai kredensial yang sama dengan portal web. Orang tua
memakai NISN dan tanggal lahir anak yang terhubung. Pilihan sekolah tersimpan di
perangkat. Sesi Android disimpan selama proses aplikasi hidup.

Guru dapat melakukan presensi GPS dan mengisi jurnal berdasarkan jadwal hari ini.
Siswa dapat membuka CBT melalui sesi web berumur pendek yang diberikan Laravel.
Orang tua dapat memilih anak terhubung dan membaca presensi serta tagihan.
