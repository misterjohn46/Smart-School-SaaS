<?php

use App\Http\Controllers\AcademicReportController;
use App\Http\Controllers\AcademicYearController;
use App\Http\Controllers\Api\V1\MobileController;
use App\Http\Controllers\AttendanceController;
use App\Http\Controllers\AttendanceRecapController;
use App\Http\Controllers\AttendanceSettingController;
use App\Http\Controllers\Auth\ParentOtpController;
use App\Http\Controllers\BukuIndukController;
use App\Http\Controllers\CanteenController;
use App\Http\Controllers\CashbookController;
use App\Http\Controllers\CbtController;
use App\Http\Controllers\CbtDiagnosticsController;
use App\Http\Controllers\Central\FoundationDashboardController;
use App\Http\Controllers\Central\InvoiceManagementController;
use App\Http\Controllers\Central\MaintenanceController;
use App\Http\Controllers\Central\PlanManagementController;
use App\Http\Controllers\Central\SchoolRegistrationController;
use App\Http\Controllers\Central\TenantManagementController;
use App\Http\Controllers\ClassroomAttendanceController;
use App\Http\Controllers\ClassroomController;
use App\Http\Controllers\CorrespondenceController;
use App\Http\Controllers\CounselingSessionController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\DepartmentController;
use App\Http\Controllers\DutyScheduleController;
use App\Http\Controllers\ExamProctorController;
use App\Http\Controllers\ExtracurricularController;
use App\Http\Controllers\FacilityController;
use App\Http\Controllers\FinanceController;
use App\Http\Controllers\GradeController;
use App\Http\Controllers\GuestbookController;
use App\Http\Controllers\KtsController;
use App\Http\Controllers\LearningController;
use App\Http\Controllers\LibraryController;
use App\Http\Controllers\MeetingController;
use App\Http\Controllers\ParentBookController;
use App\Http\Controllers\PortalController;
use App\Http\Controllers\PpdbController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\ScheduleController;
use App\Http\Controllers\SchoolIntegrationController;
use App\Http\Controllers\SchoolWebsiteController;
use App\Http\Controllers\StudentController;
use App\Http\Controllers\StudentViolationController;
use App\Http\Controllers\SubjectController;
use App\Http\Controllers\SubscriptionController;
use App\Http\Controllers\TeacherController;
use App\Http\Controllers\TeachingJournalController;
use App\Http\Controllers\TeachingPayrollController;
use App\Http\Controllers\WalletController;
use App\Models\Plan;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

/*
|--------------------------------------------------------------------------
| Matriks Peran per Modul
|--------------------------------------------------------------------------
|
| Setiap grup rute di bawah dijaga middleware `role:` (spatie/laravel-permission).
| Tanpa ini, setiap pengguna terautentikasi - termasuk siswa dan orang tua -
| dapat memanggil seluruh aksi administratif lewat HTTP request langsung.
|
*/
$roleAcademicAdmin = 'role:admin|kepala_sekolah|operator';
$roleAcademicStaff = 'role:admin|kepala_sekolah|operator|guru';
$roleTeaching = 'role:admin|kepala_sekolah|guru';
$roleFinance = 'role:admin|kepala_sekolah|bendahara';
$roleCashier = 'role:admin|bendahara';
$roleCounseling = 'role:admin|kepala_sekolah|guru_bk';
$roleCounselingInput = 'role:admin|kepala_sekolah|guru_bk|guru';
$roleFrontOffice = 'role:admin|kepala_sekolah|operator|staff|guru_bk';
$roleCanteenVendor = 'role:admin|kepala_sekolah|kantin|vendor_kantin|kasir_kantin';

$centralDomains = (array) config('tenancy.central_domains', ['localhost', '127.0.0.1']);

foreach ($centralDomains as $index => $domain) {
    Route::domain($domain)->group(function () use ($index) {
        $landingRoute = Route::get('/', function () {
            return Inertia::render('LandingPage', [
                'canLogin' => Route::has('login'),
                'canRegister' => Route::has('register'),
                'plans' => Plan::where('is_active', true)->get(),
                'laravelVersion' => Application::VERSION,
                'phpVersion' => PHP_VERSION,
            ]);
        });

        $registerRoute = Route::post('/register-school', [SchoolRegistrationController::class, 'store'])
            ->middleware('throttle:6,1');

        if ($index === 0) {
            $landingRoute->name('landing');
            $registerRoute->name('school.register');
        }
    });
}

/*
| Berita & Media Publik per Sekolah (Landing Page "/" sekolah ditangani di routes/tenant.php)
*/
Route::get('/berita', [SchoolWebsiteController::class, 'newsIndex'])->name('school.news.index');
Route::get('/berita/{slug}', [SchoolWebsiteController::class, 'newsShow'])->name('school.news.show');
Route::get('/school-media/{path}', [SchoolWebsiteController::class, 'media'])
    ->where('path', '[a-zA-Z0-9\/_.-]+')
    ->name('school.media');

/*
| PPDB Penerimaan Peserta Didik Baru (Portal Publik Calon Siswa & Wali Murid)
*/
Route::get('/ppdb', [PpdbController::class, 'publicIndex'])->name('ppdb.public.index');
Route::get('/ppdb/daftar', [PpdbController::class, 'publicRegister'])->name('ppdb.public.register');
Route::post('/ppdb/daftar', [PpdbController::class, 'publicStore'])->name('ppdb.public.store');
Route::get('/ppdb/bukti/{registrationNumber}', [PpdbController::class, 'publicProof'])->name('ppdb.public.proof');
Route::get('/ppdb/cek-status', [PpdbController::class, 'publicCheck'])->name('ppdb.public.check');

/*
| Buku Tamu Digital Kios Lobi (Self Check-In & Check-Out Tamu Sekolah)
*/
Route::get('/buku-tamu', [GuestbookController::class, 'kiosk'])->name('guestbook.kiosk');
Route::post('/buku-tamu', [GuestbookController::class, 'kioskStore'])
    ->middleware('throttle:20,1')
    ->name('guestbook.kiosk.store');
Route::post('/buku-tamu/checkout', [GuestbookController::class, 'kioskCheckout'])
    ->middleware('throttle:20,1')
    ->name('guestbook.kiosk.checkout');

Route::get('/mobile/cbt/{ticket}', [MobileController::class, 'openCbt'])
    ->where('ticket', '[A-Za-z0-9]{64}')->middleware('throttle:20,1')->name('mobile.cbt.open');
Route::get('/mobile/portal/{ticket}', [MobileController::class, 'openPortal'])
    ->where('ticket', '[A-Za-z0-9]{64}')->middleware('throttle:30,1')->name('mobile.portal.open');

Route::get('/dashboard', [DashboardController::class, 'index'])
    ->middleware(['auth', 'verified'])
    ->name('dashboard');

/*
| Portal & layanan mandiri (self-service).
| Controller sudah membatasi data ke pengguna yang login, jadi tidak perlu gate peran.
*/
Route::middleware(['auth'])->group(function () {
    Route::get('/langganan-berakhir', [SubscriptionController::class, 'expired'])->name('subscription.expired');
    Route::get('/portal/siswa', [PortalController::class, 'student'])->name('portal.student');
    Route::get('/portal/siswa/foto', [PortalController::class, 'studentPhoto'])
        ->middleware('role:siswa')->name('portal.student.photo');
    Route::get('/portal/orangtua', [PortalController::class, 'parent'])->name('portal.parent');
    Route::get('/portal/orangtua/meetings/{id}/invitation-pdf', [MeetingController::class, 'parentInvitationPdf'])
        ->middleware('role:orang_tua|admin|kepala_sekolah')
        ->name('portal.meetings.invitation-pdf');
    Route::post('/portal/orangtua/meetings/{id}/rsvp', [MeetingController::class, 'parentRsvp'])
        ->middleware('role:orang_tua|admin|kepala_sekolah')
        ->name('portal.meetings.rsvp');
    Route::get('/portal/orangtua/buku-penghubung', [ParentBookController::class, 'parentIndex'])
        ->middleware('role:orang_tua|admin|kepala_sekolah')
        ->name('portal.parent-book.index');
    Route::post('/portal/orangtua/buku-penghubung/{id}/reply', [ParentBookController::class, 'parentReply'])
        ->middleware('role:orang_tua|admin|kepala_sekolah')
        ->name('portal.parent-book.reply');
    Route::post('/portal/orangtua/buku-penghubung/{id}/read', [ParentBookController::class, 'parentMarkRead'])
        ->middleware('role:orang_tua|admin|kepala_sekolah')
        ->name('portal.parent-book.read');

    // E-Learning (Materi & Tugas Harian) & Papan Pengumuman Sekolah
    Route::get('/academic/learning', [LearningController::class, 'index'])->name('academic.learning.index');
    Route::post('/academic/learning/materials/{id}/submit', [LearningController::class, 'submitAssignment'])->name('academic.learning.materials.submit');

    // Presensi mandiri GPS Geofencing & AI Face (mencatat untuk diri sendiri)
    Route::get('/attendance/gps-face', [AttendanceController::class, 'gpsFace'])->name('attendance.gps.index');
    Route::post('/attendance/gps-face', [AttendanceController::class, 'storeGps'])->name('attendance.gps.store');

    // Pengajuan Izin / Sakit (E-Leave) milik sendiri
    Route::get('/attendance/leave', [AttendanceController::class, 'leaveIndex'])->name('attendance.leave.index');
    Route::post('/attendance/leave', [AttendanceController::class, 'storeLeave'])->name('attendance.leave.store');

    // Rekening tabungan sendiri & PIN sendiri
    Route::get('/wallet', [WalletController::class, 'index'])->name('wallet.index');
    Route::post('/wallet/change-pin', [WalletController::class, 'changePin'])
        ->middleware('throttle:wallet-pin')
        ->name('wallet.change-pin');

    // E-Kantin sisi siswa (jelajah menu & pesan dengan saldo sendiri)
    Route::get('/canteen', [CanteenController::class, 'index'])->name('canteen.index');
    Route::post('/canteen/order', [CanteenController::class, 'storeOrder'])
        ->middleware('throttle:wallet-pin')
        ->name('canteen.order.store');

    // Preview KTS milik sendiri
    Route::get('/kts/preview/{hashId?}', [KtsController::class, 'preview'])->name('kts.preview');

    // CBT Ujian Mandiri Siswa (Portal & Arena Ujian)
    Route::get('/portal/cbt', [CbtController::class, 'studentIndex'])->name('portal.cbt.index');
    Route::post('/portal/cbt/{id}/start', [CbtController::class, 'startExam'])->name('portal.cbt.start');
    Route::get('/portal/cbt/{id}/arena', [CbtController::class, 'examArena'])->name('portal.cbt.arena');
    Route::post('/portal/cbt/{id}/autosave', [CbtController::class, 'autosaveAnswer'])->name('portal.cbt.autosave');
    Route::post('/portal/cbt/{id}/heartbeat', [CbtController::class, 'heartbeat'])->name('portal.cbt.heartbeat');
    Route::post('/portal/cbt/{id}/violation', [CbtController::class, 'recordViolation'])->name('portal.cbt.violation');
    Route::post('/portal/cbt/{id}/finish', [CbtController::class, 'finishExam'])->name('portal.cbt.finish');
    Route::get('/portal/cbt/{id}/result', [CbtController::class, 'examResult'])->name('portal.cbt.result');

    // Perpustakaan Digital (Katalog & Pembaca E-Book PDF untuk semua user login termasuk siswa)
    Route::get('/portal/library', [LibraryController::class, 'studentCatalog'])->name('portal.library.index');
    Route::get('/library/ebooks/{hashId}', [LibraryController::class, 'ebook'])->name('library.ebook');

    // Unggah bukti transfer bank. Siswa/orang tua hanya untuk tagihan sendiri
    // (diverifikasi di controller); petugas keuangan boleh atas nama siswa lain.
    // Pembayaran yang dihasilkan berstatus `pending` sampai kasir memverifikasi.
    Route::post('/finance/upload-proof', [FinanceController::class, 'uploadProof'])
        ->middleware('throttle:12,1')
        ->name('finance.upload-proof');

    // Pembayaran online otomatis Midtrans Snap dari portal siswa/orang tua
    Route::post('/finance/midtrans/checkout', [FinanceController::class, 'midtransCheckout'])
        ->middleware('throttle:12,1')
        ->name('finance.midtrans.checkout');

    // Berkas bukti transfer disimpan di disk privat dan hanya disajikan lewat
    // rute ini setelah pemeriksaan peran / kepemilikan.
    Route::get('/finance/proof/{hashId}', [FinanceController::class, 'proofDocument'])
        ->name('finance.proof');
});

/*
| Master data akademik - Admin TU, Kepala Sekolah, Operator.
*/
Route::middleware(['auth', $roleAcademicAdmin])->group(function () {
    // Diagnostik Server CBT, Node Terpisah & Mode Semi-Offline LAN (gaya ANBK)
    Route::get('/academic/cbt/diagnostics', [CbtDiagnosticsController::class, 'index'])->name('academic.cbt.diagnostics.index');
    Route::post('/academic/cbt/diagnostics/nodes', [CbtDiagnosticsController::class, 'storeNode'])->name('academic.cbt.diagnostics.nodes.store');
    Route::post('/academic/cbt/diagnostics/nodes/{id}/rotate-token', [CbtDiagnosticsController::class, 'rotateNodeToken'])->name('academic.cbt.diagnostics.nodes.rotate');
    Route::delete('/academic/cbt/diagnostics/nodes/{id}', [CbtDiagnosticsController::class, 'destroyNode'])->name('academic.cbt.diagnostics.nodes.destroy');
    Route::post('/academic/cbt/diagnostics/cache-toolkit', [CbtDiagnosticsController::class, 'runCacheToolkit'])->name('academic.cbt.diagnostics.cache');
    // Langganan & Tagihan Sekolah (Self-Service Perpanjangan / Upgrade Paket)
    Route::get('/langganan', [SubscriptionController::class, 'index'])->name('subscription.index');
    Route::post('/langganan/invoices', [SubscriptionController::class, 'createInvoice'])->name('subscription.invoices.store');
    Route::post('/langganan/invoices/{id}/upload-proof', [SubscriptionController::class, 'uploadProof'])->name('subscription.invoices.upload-proof');
    Route::get('/langganan/invoices/{id}/proof', [SubscriptionController::class, 'proof'])->name('subscription.invoices.proof');
    Route::post('/langganan/invoices/{id}/midtrans', [SubscriptionController::class, 'midtransCheckout'])
        ->middleware('throttle:12,1')
        ->name('subscription.invoices.midtrans');

    // Master Data Siswa & Rombel
    Route::get('/academic/students', [StudentController::class, 'index'])->name('academic.students.index');
    Route::get('/academic/students/template', [StudentController::class, 'downloadTemplate'])->name('academic.students.template');
    Route::post('/academic/students/import', [StudentController::class, 'import'])->name('academic.students.import');
    Route::post('/academic/students/batch-promote', [StudentController::class, 'batchPromote'])->name('academic.students.batch-promote');
    Route::post('/academic/students', [StudentController::class, 'store'])->name('academic.students.store');
    Route::put('/academic/students/{id}', [StudentController::class, 'update'])->name('academic.students.update');
    Route::delete('/academic/students/{id}', [StudentController::class, 'destroy'])->name('academic.students.destroy');
    Route::post('/academic/students/{id}/reset-password', [StudentController::class, 'resetPassword'])->name('academic.students.reset-password');

    // Buku Induk Siswa Digital (Arsip Biodata, Nilai Lintas Semester, Mutasi, & PDF Resmi)
    Route::get('/academic/buku-induk', [BukuIndukController::class, 'index'])->name('academic.buku-induk.index');
    Route::get('/academic/buku-induk/export', [BukuIndukController::class, 'exportCsv'])->name('academic.buku-induk.export');
    Route::get('/academic/buku-induk/{hashId}', [BukuIndukController::class, 'show'])->name('academic.buku-induk.show');
    Route::post('/academic/buku-induk/{hashId}', [BukuIndukController::class, 'update'])->name('academic.buku-induk.update');
    Route::get('/academic/buku-induk/{hashId}/photo', [BukuIndukController::class, 'photo'])->name('academic.buku-induk.photo');
    Route::get('/academic/buku-induk/{hashId}/pdf', [BukuIndukController::class, 'printPdf'])->name('academic.buku-induk.pdf');
    Route::post('/academic/buku-induk/{hashId}/mutations', [BukuIndukController::class, 'storeMutation'])->name('academic.buku-induk.mutations.store');

    // Master Data Tahun Ajaran & Semester
    Route::get('/academic/academic-years', [AcademicYearController::class, 'index'])->name('academic.academic-years.index');
    Route::post('/academic/academic-years', [AcademicYearController::class, 'store'])->name('academic.academic-years.store');
    Route::put('/academic/academic-years/{id}', [AcademicYearController::class, 'update'])->name('academic.academic-years.update');
    Route::delete('/academic/academic-years/{id}', [AcademicYearController::class, 'destroy'])->name('academic.academic-years.destroy');
    Route::post('/academic/academic-years/{id}/activate', [AcademicYearController::class, 'activate'])->name('academic.academic-years.activate');

    // Master Data Program Keahlian / Jurusan
    Route::get('/academic/departments', [DepartmentController::class, 'index'])->name('academic.departments.index');
    Route::post('/academic/departments', [DepartmentController::class, 'store'])->name('academic.departments.store');
    Route::put('/academic/departments/{id}', [DepartmentController::class, 'update'])->name('academic.departments.update');
    Route::delete('/academic/departments/{id}', [DepartmentController::class, 'destroy'])->name('academic.departments.destroy');
    Route::post('/academic/departments/{id}/toggle-status', [DepartmentController::class, 'toggleStatus'])->name('academic.departments.toggle-status');

    // Master Data Guru & Tenaga Kependidikan (PTK)
    Route::get('/academic/teachers', [TeacherController::class, 'index'])->name('academic.teachers.index');
    Route::get('/academic/teachers/template', [TeacherController::class, 'downloadTemplate'])->name('academic.teachers.template');
    Route::post('/academic/teachers/import', [TeacherController::class, 'import'])->name('academic.teachers.import');
    Route::post('/academic/teachers', [TeacherController::class, 'store'])->name('academic.teachers.store');
    Route::put('/academic/teachers/{id}', [TeacherController::class, 'update'])->name('academic.teachers.update');
    Route::delete('/academic/teachers/{id}', [TeacherController::class, 'destroy'])->name('academic.teachers.destroy');
    Route::post('/academic/teachers/{id}/reset-password', [TeacherController::class, 'resetPassword'])->name('academic.teachers.reset-password');

    // Master Data Rombongan Belajar (Kelas)
    Route::get('/academic/classrooms', [ClassroomController::class, 'index'])->name('academic.classrooms.index');
    Route::post('/academic/classrooms', [ClassroomController::class, 'store'])->name('academic.classrooms.store');
    Route::put('/academic/classrooms/{id}', [ClassroomController::class, 'update'])->name('academic.classrooms.update');
    Route::delete('/academic/classrooms/{id}', [ClassroomController::class, 'destroy'])->name('academic.classrooms.destroy');
    Route::post('/academic/grade-levels', [ClassroomController::class, 'storeGradeLevel'])->name('academic.grade-levels.store');
    Route::post('/academic/grade-levels/preset', [ClassroomController::class, 'applyGradeLevelPreset'])->name('academic.grade-levels.preset');
    Route::delete('/academic/grade-levels/{id}', [ClassroomController::class, 'destroyGradeLevel'])->name('academic.grade-levels.destroy');

    // Master Data Mata Pelajaran (Mapel)
    Route::get('/academic/subjects', [SubjectController::class, 'index'])->name('academic.subjects.index');
    Route::post('/academic/subjects', [SubjectController::class, 'store'])->name('academic.subjects.store');
    Route::put('/academic/subjects/{id}', [SubjectController::class, 'update'])->name('academic.subjects.update');
    Route::delete('/academic/subjects/{id}', [SubjectController::class, 'destroy'])->name('academic.subjects.destroy');
    Route::post('/academic/subjects/{id}/toggle', [SubjectController::class, 'toggleStatus'])->name('academic.subjects.toggle');

    // Manajemen Website Profil Sekolah & Publikasi Berita/Kegiatan/Pengumuman
    Route::get('/academic/website', [SchoolWebsiteController::class, 'adminIndex'])->name('academic.website.index');
    Route::post('/academic/website/profile', [SchoolWebsiteController::class, 'updateProfile'])->name('academic.website.profile.update');
    Route::post('/academic/website/posts', [SchoolWebsiteController::class, 'storePost'])->name('academic.website.posts.store');
    Route::post('/academic/website/posts/{id}', [SchoolWebsiteController::class, 'updatePost'])->name('academic.website.posts.update');
    Route::delete('/academic/website/posts/{id}', [SchoolWebsiteController::class, 'destroyPost'])->name('academic.website.posts.destroy');
    Route::post('/academic/website/gallery', [SchoolWebsiteController::class, 'storeGalleryItem'])->name('academic.website.gallery.store');
    Route::delete('/academic/website/gallery/{id}', [SchoolWebsiteController::class, 'destroyGalleryItem'])->name('academic.website.gallery.destroy');

    // Pengaturan Integrasi WhatsApp (Starsender) & Payment Gateway (Midtrans)
    Route::get('/settings/integrations', [SchoolIntegrationController::class, 'index'])->name('settings.integrations.index');
    Route::put('/settings/integrations', [SchoolIntegrationController::class, 'update'])->name('settings.integrations.update');
    Route::post('/settings/integrations/test-starsender', [SchoolIntegrationController::class, 'testStarsender'])
        ->middleware('throttle:10,1')
        ->name('settings.integrations.test-starsender');

    // Modul Pengaturan Jadwal Pelajaran (Admin, Kepala Sekolah, Operator)
    Route::get('/academic/schedules/template', [ScheduleController::class, 'downloadTemplate'])->name('academic.schedules.template');
    Route::post('/academic/schedules/import', [ScheduleController::class, 'import'])->name('academic.schedules.import');
    Route::post('/academic/schedules', [ScheduleController::class, 'store'])->name('academic.schedules.store');
    Route::delete('/academic/schedules/{id}', [ScheduleController::class, 'destroy'])->name('academic.schedules.destroy');

    // Modul KTS Digital ISO CR-80 & Batch Print
    Route::get('/kts/batch-print', [KtsController::class, 'batchPrint'])->name('kts.batch');
    Route::get('/kts/batch-print/pdf', [KtsController::class, 'batchPrintPdf'])->name('kts.batch.pdf');

    // Pengaturan Geofence GPS & Jam Kerja Presensi
    Route::get('/attendance/settings', [AttendanceSettingController::class, 'index'])->name('attendance.settings.index');
    Route::post('/attendance/geofences', [AttendanceSettingController::class, 'store'])->name('attendance.geofences.store');
    Route::put('/attendance/geofences/{id}', [AttendanceSettingController::class, 'update'])->name('attendance.geofences.update');
    Route::post('/attendance/geofences/{id}/toggle', [AttendanceSettingController::class, 'toggleStatus'])->name('attendance.geofences.toggle');
    Route::delete('/attendance/geofences/{id}', [AttendanceSettingController::class, 'destroy'])->name('attendance.geofences.destroy');
    Route::post('/attendance/settings/working-hours', [AttendanceSettingController::class, 'updateWorkingHours'])->name('attendance.settings.hours');
    Route::post('/attendance/recap/teacher', [AttendanceRecapController::class, 'storeTeacherAttendance'])->name('attendance.recap.teacher.store');
});

/*
| Kegiatan belajar mengajar - Guru beserta Admin TU, Kepala Sekolah, Operator.
*/
Route::middleware(['auth', $roleAcademicStaff])->group(function () {
    // Jadwal Pelajaran & Mengajar (Bisa Diakses Guru & Staf Akademik)
    Route::get('/academic/schedules', [ScheduleController::class, 'index'])->name('academic.schedules');

    // Verifikasi & Persetujuan Izin / Sakit (E-Leave Approval)
    Route::post('/attendance/leave/{id}/review', [AttendanceController::class, 'reviewLeave'])->name('attendance.leave.review');

    // Manajemen E-Learning (Materi & Tugas Harian) & Pengumuman Sekolah
    Route::post('/academic/learning/materials', [LearningController::class, 'storeMaterial'])->name('academic.learning.materials.store');
    Route::put('/academic/learning/materials/{id}', [LearningController::class, 'updateMaterial'])->name('academic.learning.materials.update');
    Route::delete('/academic/learning/materials/{id}', [LearningController::class, 'destroyMaterial'])->name('academic.learning.materials.destroy');
    Route::post('/academic/learning/submissions/{id}/grade', [LearningController::class, 'gradeSubmission'])->name('academic.learning.submissions.grade');
    Route::post('/academic/learning/announcements', [LearningController::class, 'storeAnnouncement'])->name('academic.learning.announcements.store');
    Route::put('/academic/learning/announcements/{id}', [LearningController::class, 'updateAnnouncement'])->name('academic.learning.announcements.update');
    Route::delete('/academic/learning/announcements/{id}', [LearningController::class, 'destroyAnnouncement'])->name('academic.learning.announcements.destroy');

    // Buku Nilai Guru & Penilaian Siswa (Gradebook)
    Route::get('/academic/grades', [GradeController::class, 'index'])->name('academic.grades.index');
    Route::post('/academic/grades/batch', [GradeController::class, 'batchStoreOrUpdate'])->name('academic.grades.batch');

    // Leger Nilai & Buku Rapor Siswa
    Route::get('/academic/reports', [AcademicReportController::class, 'index'])->name('academic.reports.index');
    Route::get('/academic/reports/export', [AcademicReportController::class, 'export'])->name('academic.reports.export');
    Route::post('/academic/reports/remarks', [AcademicReportController::class, 'storeRemark'])->name('academic.reports.remarks.store');

    // Modul Ekstrakurikuler & Integrasi e-Raport
    Route::get('/academic/extracurriculars', [ExtracurricularController::class, 'index'])->name('academic.extracurriculars.index');
    Route::post('/academic/extracurriculars', [ExtracurricularController::class, 'store'])->name('academic.extracurriculars.store');
    Route::put('/academic/extracurriculars/{id}', [ExtracurricularController::class, 'update'])->name('academic.extracurriculars.update');
    Route::delete('/academic/extracurriculars/{id}', [ExtracurricularController::class, 'destroy'])->name('academic.extracurriculars.destroy');
    Route::post('/academic/extracurriculars/members', [ExtracurricularController::class, 'storeMember'])->name('academic.extracurriculars.members.store');
    Route::delete('/academic/extracurriculars/members/{id}', [ExtracurricularController::class, 'destroyMember'])->name('academic.extracurriculars.members.destroy');
    Route::get('/academic/reports/{hashId}/pdf', [AcademicReportController::class, 'printReportCard'])->name('academic.reports.pdf');

    // Presensi Kelas & Absensi Siswa per Jam Pelajaran
    Route::get('/attendance/classroom', [ClassroomAttendanceController::class, 'index'])->name('attendance.classroom.index');
    Route::get('/attendance/classroom/export', [ClassroomAttendanceController::class, 'export'])->name('attendance.classroom.export');
    Route::post('/attendance/classroom', [ClassroomAttendanceController::class, 'store'])->name('attendance.classroom.store');

    // Rekap & Cetak Matriks Presensi Bulanan (Tanggal 1-31) Siswa & Guru
    Route::get('/attendance/recap', [AttendanceRecapController::class, 'index'])->name('attendance.recap.index');
    Route::get('/attendance/recap/export-csv', [AttendanceRecapController::class, 'exportCsv'])->name('attendance.recap.export-csv');
    Route::get('/attendance/recap/export-pdf', [AttendanceRecapController::class, 'exportPdf'])->name('attendance.recap.export-pdf');

    // CBT Ujian Online & Bank Soal
    Route::get('/academic/cbt', [CbtController::class, 'index'])->name('academic.cbt.index');
    Route::post('/academic/cbt/banks', [CbtController::class, 'storeBank'])->name('academic.cbt.banks.store');
    Route::put('/academic/cbt/banks/{id}', [CbtController::class, 'updateBank'])->name('academic.cbt.banks.update');
    Route::delete('/academic/cbt/banks/{id}', [CbtController::class, 'destroyBank'])->name('academic.cbt.banks.destroy');
    Route::post('/academic/cbt/banks/{bankId}/questions', [CbtController::class, 'storeQuestion'])->name('academic.cbt.questions.store');
    Route::put('/academic/cbt/questions/{id}', [CbtController::class, 'updateQuestion'])->name('academic.cbt.questions.update');
    Route::delete('/academic/cbt/questions/{id}', [CbtController::class, 'destroyQuestion'])->name('academic.cbt.questions.destroy');
    Route::post('/academic/cbt/exams', [CbtController::class, 'storeExam'])->name('academic.cbt.exams.store');
    Route::put('/academic/cbt/exams/{id}', [CbtController::class, 'updateExam'])->name('academic.cbt.exams.update');
    Route::delete('/academic/cbt/exams/{id}', [CbtController::class, 'destroyExam'])->name('academic.cbt.exams.destroy');
    Route::post('/academic/cbt/exams/{id}/regenerate-token', [CbtController::class, 'regenerateToken'])->name('academic.cbt.exams.regenerate-token');
    Route::post('/academic/cbt/exams/{id}/push-grades', [CbtController::class, 'pushGradesToGradebook'])->name('academic.cbt.exams.push-grades');
    Route::post('/academic/cbt/exams/{id}/submit-simulation', [CbtController::class, 'submitSimulation'])->name('academic.cbt.exams.submit-simulation');
    Route::get('/academic/cbt/exams/{id}/monitor', [CbtController::class, 'monitorExam'])->name('academic.cbt.exams.monitor');
    Route::get('/academic/cbt/exams/{id}/monitor/data', [CbtController::class, 'monitorExamData'])->name('academic.cbt.exams.monitor.data');
    Route::post('/academic/cbt/exams/{id}/bap', [CbtController::class, 'saveExamBap'])->name('academic.cbt.exams.bap.save');
    Route::get('/academic/cbt/exams/{id}/attendance-pdf', [CbtController::class, 'exportAttendancePdf'])->name('academic.cbt.exams.attendance-pdf');
    Route::get('/academic/cbt/exams/{id}/bap-pdf', [CbtController::class, 'exportBapPdf'])->name('academic.cbt.exams.bap-pdf');
    Route::post('/academic/cbt/submissions/{id}/force-submit', [CbtController::class, 'forceSubmitSubmission'])->name('academic.cbt.submissions.force-submit');
    Route::post('/academic/cbt/submissions/{id}/reset-violations', [CbtController::class, 'resetSubmissionViolations'])->name('academic.cbt.submissions.reset-violations');
    Route::get('/academic/cbt/submissions/{id}', [CbtController::class, 'showSubmission'])->name('academic.cbt.submissions.show');
    Route::post('/academic/cbt/submissions/{id}/grade-essay', [CbtController::class, 'gradeEssay'])->name('academic.cbt.submissions.grade-essay');
    Route::get('/academic/cbt/template-docx', [CbtController::class, 'downloadDocxTemplate'])->name('academic.cbt.template-docx');
    Route::get('/academic/cbt/template-xlsx', [CbtController::class, 'downloadXlsxTemplate'])->name('academic.cbt.template-xlsx');
    Route::get('/academic/cbt/banks/{id}/export-template', [CbtController::class, 'exportBankTemplate'])->name('academic.cbt.banks.export-template');
    Route::get('/academic/cbt/banks/{id}/export-xlsx', [CbtController::class, 'exportBankXlsx'])->name('academic.cbt.banks.export-xlsx');
    Route::post('/academic/cbt/banks/{id}/import-questions', [CbtController::class, 'importQuestions'])->name('academic.cbt.banks.import-questions');
    Route::get('/academic/cbt/exams/{id}/export-lan-package', [CbtController::class, 'exportLanPackage'])->name('academic.cbt.exams.export-lan-package');
    Route::post('/academic/cbt/exams/{id}/import-lan-results', [CbtController::class, 'importLanResults'])->name('academic.cbt.exams.import-lan-results');

    // PPDB Penerimaan Peserta Didik Baru (Manajemen & Konversi Siswa Resmi)
    Route::get('/academic/ppdb', [PpdbController::class, 'adminIndex'])->name('academic.ppdb.index');
    Route::post('/academic/ppdb/batches', [PpdbController::class, 'storeBatch'])->name('academic.ppdb.batches.store');
    Route::put('/academic/ppdb/batches/{id}', [PpdbController::class, 'updateBatch'])->name('academic.ppdb.batches.update');
    Route::delete('/academic/ppdb/batches/{id}', [PpdbController::class, 'destroyBatch'])->name('academic.ppdb.batches.destroy');
    Route::post('/academic/ppdb/registrations/{id}/verify', [PpdbController::class, 'verifyRegistration'])->name('academic.ppdb.registrations.verify');
    Route::post('/academic/ppdb/registrations/{id}/selection', [PpdbController::class, 'decideSelection'])->name('academic.ppdb.registrations.selection');
    Route::post('/academic/ppdb/registrations/{id}/enroll', [PpdbController::class, 'enrollStudent'])->name('academic.ppdb.registrations.enroll');
    Route::post('/academic/ppdb/registrations/batch-enroll', [PpdbController::class, 'batchEnrollStudents'])->name('academic.ppdb.registrations.batch-enroll');
    Route::get('/academic/ppdb/registrations/{id}/documents/{key}', [PpdbController::class, 'downloadDocument'])
        ->whereIn('key', ['photo', 'kk', 'akta', 'ijazah'])
        ->name('academic.ppdb.registrations.document');
    Route::get('/academic/ppdb/export', [PpdbController::class, 'exportRegistrations'])->name('academic.ppdb.export');

    // Manajemen Rapat, Notulen & BAP Digital
    Route::get('/academic/meetings', [MeetingController::class, 'index'])->name('academic.meetings.index');
    Route::post('/academic/meetings', [MeetingController::class, 'store'])->name('academic.meetings.store');
    Route::get('/academic/meetings/{id}', [MeetingController::class, 'show'])->name('academic.meetings.show');
    Route::put('/academic/meetings/{id}', [MeetingController::class, 'update'])->name('academic.meetings.update');
    Route::put('/academic/meetings/{id}/notes', [MeetingController::class, 'updateNotes'])->name('academic.meetings.notes');
    Route::post('/academic/meetings/{id}/sign', [MeetingController::class, 'signAttendance'])->name('academic.meetings.sign');
    Route::post('/academic/meetings/{id}/sign-participant', [MeetingController::class, 'signGuestParticipant'])->name('academic.meetings.sign-participant');
    Route::post('/academic/meetings/{id}/participants', [MeetingController::class, 'addParticipant'])->name('academic.meetings.participants.store');
    Route::post('/academic/meetings/{id}/photos', [MeetingController::class, 'uploadPhoto'])->name('academic.meetings.photos.store');
    Route::post('/academic/meetings/{id}/attachments', [MeetingController::class, 'uploadAttachment'])->name('academic.meetings.attachments.store');
    Route::get('/academic/meetings/{id}/media/{type}/{index}', [MeetingController::class, 'media'])
        ->whereIn('type', ['photo', 'attachment'])
        ->whereNumber('index')
        ->name('academic.meetings.media');
    Route::get('/academic/meetings/{id}/invitation-pdf', [MeetingController::class, 'generateInvitationPdf'])->name('academic.meetings.invitation-pdf');
    Route::get('/academic/meetings/{id}/bap-pdf', [MeetingController::class, 'generateBapPdf'])->name('academic.meetings.bap-pdf');
    Route::get('/academic/meetings/{id}/wa-text', [MeetingController::class, 'whatsappShareText'])->name('academic.meetings.wa-text');
    Route::delete('/academic/meetings/{id}', [MeetingController::class, 'destroy'])->name('academic.meetings.destroy');
});

/*
| Buku Tamu Digital & Front Office Resepsionis Sekolah.
*/
Route::middleware(['auth', $roleFrontOffice])->group(function () {
    Route::get('/front-office/guestbook', [GuestbookController::class, 'index'])->name('front-office.guestbook.index');
    Route::post('/front-office/guestbook', [GuestbookController::class, 'store'])->name('front-office.guestbook.store');
    Route::get('/front-office/guestbook/export-pdf', [GuestbookController::class, 'exportPdf'])->name('front-office.guestbook.export-pdf');
    Route::post('/front-office/guestbook/{id}/checkout', [GuestbookController::class, 'checkout'])->name('front-office.guestbook.checkout');
    Route::get('/front-office/guestbook/{id}/photo', [GuestbookController::class, 'photo'])->name('front-office.guestbook.photo');
    Route::delete('/front-office/guestbook/{id}', [GuestbookController::class, 'destroy'])->name('front-office.guestbook.destroy');

    // Persuratan Digital & Disposisi
    Route::get('/front-office/correspondence', [CorrespondenceController::class, 'index'])->name('front-office.correspondence.index');
    Route::post('/front-office/correspondence', [CorrespondenceController::class, 'store'])->name('front-office.correspondence.store');
    Route::get('/front-office/correspondence/export-pdf', [CorrespondenceController::class, 'exportAgendaPdf'])->name('front-office.correspondence.export-pdf');
    Route::post('/front-office/correspondence/{id}/dispose', [CorrespondenceController::class, 'dispose'])->name('front-office.correspondence.dispose');
    Route::post('/front-office/correspondence/{id}/approve', [CorrespondenceController::class, 'approve'])->name('front-office.correspondence.approve');
    Route::get('/front-office/correspondence/{id}/pdf', [CorrespondenceController::class, 'exportSinglePdf'])->name('front-office.correspondence.pdf');
    Route::get('/front-office/correspondence/{id}/attachment', [CorrespondenceController::class, 'attachment'])->name('front-office.correspondence.attachment');
    Route::delete('/front-office/correspondence/{id}', [CorrespondenceController::class, 'destroy'])->name('front-office.correspondence.destroy');

    // Sarpras / Inventaris & Peminjaman Ruang
    Route::get('/front-office/facilities', [FacilityController::class, 'index'])->name('front-office.facilities.index');
    Route::get('/front-office/facilities/export-pdf', [FacilityController::class, 'exportPdf'])->name('front-office.facilities.export-pdf');
    Route::post('/front-office/facilities/assets', [FacilityController::class, 'storeAsset'])->name('front-office.facilities.assets.store');
    Route::put('/front-office/facilities/assets/{id}', [FacilityController::class, 'updateAsset'])->name('front-office.facilities.assets.update');
    Route::delete('/front-office/facilities/assets/{id}', [FacilityController::class, 'destroyAsset'])->name('front-office.facilities.assets.destroy');
    Route::post('/front-office/facilities/loans', [FacilityController::class, 'storeLoan'])->name('front-office.facilities.loans.store');
    Route::post('/front-office/facilities/loans/{id}/approve', [FacilityController::class, 'approveLoan'])->name('front-office.facilities.loans.approve');
    Route::post('/front-office/facilities/loans/{id}/reject', [FacilityController::class, 'rejectLoan'])->name('front-office.facilities.loans.reject');
    Route::post('/front-office/facilities/loans/{id}/return', [FacilityController::class, 'returnLoan'])->name('front-office.facilities.loans.return');
});

/*
| Jadwal Piket & Guru Pengganti Otomatis
*/
Route::middleware(['auth', $roleAcademicStaff])->group(function () {
    Route::get('/academic/duty', [DutyScheduleController::class, 'index'])->name('academic.duty.index');
    Route::get('/academic/duty/export-pdf', [DutyScheduleController::class, 'exportPdf'])->name('academic.duty.export-pdf');
    Route::post('/academic/duty/substitutes/{id}/status', [DutyScheduleController::class, 'updateSubstituteStatus'])->name('academic.duty.substitutes.status');

    // Jadwal Pengawas Ujian Khusus
    Route::get('/academic/cbt/proctors', [ExamProctorController::class, 'index'])->name('academic.cbt.proctors.index');
    Route::get('/academic/cbt/proctors/export-pdf', [ExamProctorController::class, 'exportPdf'])->name('academic.cbt.proctors.export-pdf');
    Route::post('/academic/cbt/proctors/{id}/attendance', [ExamProctorController::class, 'toggleAttendance'])->name('academic.cbt.proctors.attendance');
});

Route::middleware(['auth', $roleAcademicAdmin])->group(function () {
    Route::post('/academic/duty', [DutyScheduleController::class, 'storeDuty'])->name('academic.duty.store');
    Route::delete('/academic/duty/{id}', [DutyScheduleController::class, 'destroyDuty'])->name('academic.duty.destroy');
    Route::post('/academic/duty/substitutes', [DutyScheduleController::class, 'storeSubstitute'])->name('academic.duty.substitutes.store');
    Route::delete('/academic/duty/substitutes/{id}', [DutyScheduleController::class, 'destroySubstitute'])->name('academic.duty.substitutes.destroy');

    // Kelola Jadwal Pengawas Ujian Khusus
    Route::post('/academic/cbt/proctors', [ExamProctorController::class, 'store'])->name('academic.cbt.proctors.store');
    Route::post('/academic/cbt/proctors/{id}/replace', [ExamProctorController::class, 'replaceProctor'])->name('academic.cbt.proctors.replace');
    Route::post('/academic/cbt/proctors/{id}/status', [ExamProctorController::class, 'updateStatus'])->name('academic.cbt.proctors.status');
    Route::delete('/academic/cbt/proctors/{id}', [ExamProctorController::class, 'destroy'])->name('academic.cbt.proctors.destroy');
});

Route::middleware(['auth', $roleFrontOffice])->group(function () {
    // placeholder closed below
});

// Verifikasi publik keaslian surat via kode / QR
Route::get('/verifikasi-surat/{token}', [CorrespondenceController::class, 'verifyPublic'])->name('correspondence.verify');

/*
| Jurnal mengajar - Guru mengisi, Admin / Kepala Sekolah memverifikasi.
*/
Route::middleware(['auth', $roleTeaching])->group(function () {
    Route::get('/academic/journals', [TeachingJournalController::class, 'index'])->name('academic.journals.index');
    Route::post('/academic/journals', [TeachingJournalController::class, 'store'])->name('academic.journals.store');
    Route::put('/academic/journals/{id}', [TeachingJournalController::class, 'update'])->name('academic.journals.update');
    Route::delete('/academic/journals/{id}', [TeachingJournalController::class, 'destroy'])->name('academic.journals.destroy');

    // Bank CP, TP & ATP Kurikulum Merdeka (Terintegrasi dengan Jurnal Mengajar)
    Route::post('/academic/curriculum-outcomes', [TeachingJournalController::class, 'storeOutcome'])->name('academic.curriculum-outcomes.store');
    Route::put('/academic/curriculum-outcomes/{id}', [TeachingJournalController::class, 'updateOutcome'])->name('academic.curriculum-outcomes.update');
    Route::delete('/academic/curriculum-outcomes/{id}', [TeachingJournalController::class, 'destroyOutcome'])->name('academic.curriculum-outcomes.destroy');

    Route::post('/academic/learning-objectives', [TeachingJournalController::class, 'storeObjective'])->name('academic.learning-objectives.store');
    Route::put('/academic/learning-objectives/{id}', [TeachingJournalController::class, 'updateObjective'])->name('academic.learning-objectives.update');
    Route::delete('/academic/learning-objectives/{id}', [TeachingJournalController::class, 'destroyObjective'])->name('academic.learning-objectives.destroy');
    Route::post('/academic/learning-objectives/reorder', [TeachingJournalController::class, 'reorderObjectives'])->name('academic.learning-objectives.reorder');
});

Route::middleware(['auth', $roleCounseling])->group(function () {
    Route::post('/academic/journals/{id}/verify', [TeachingJournalController::class, 'verify'])->name('academic.journals.verify');
});

/*
| Bimbingan Konseling & Kedisiplinan Siswa.
*/
Route::middleware(['auth', $roleCounselingInput])->group(function () {
    Route::get('/counseling/violations', [StudentViolationController::class, 'index'])->name('counseling.violations.index');
    Route::post('/counseling/violations', [StudentViolationController::class, 'store'])->name('counseling.violations.store');

    // Buku Penghubung Wali Kelas <-> Orang Tua
    Route::get('/parent-book', [ParentBookController::class, 'index'])->name('parent-book.index');
    Route::post('/parent-book', [ParentBookController::class, 'store'])->name('parent-book.store');
    Route::post('/parent-book/{id}/reply', [ParentBookController::class, 'reply'])->name('parent-book.reply');
    Route::post('/parent-book/{id}/read', [ParentBookController::class, 'markRead'])->name('parent-book.read');
    Route::delete('/parent-book/{id}', [ParentBookController::class, 'destroy'])->name('parent-book.destroy');
});

Route::middleware(['auth', $roleCounseling])->group(function () {
    Route::put('/counseling/violations/{id}', [StudentViolationController::class, 'update'])->name('counseling.violations.update');
    Route::delete('/counseling/violations/{id}', [StudentViolationController::class, 'destroy'])->name('counseling.violations.destroy');
    Route::post('/counseling/violations/{id}/resolve', [StudentViolationController::class, 'resolve'])->name('counseling.violations.resolve');
    Route::post('/counseling/violations/{id}/notify-parent', [StudentViolationController::class, 'notifyParent'])->name('counseling.violations.notify-parent');
    Route::get('/counseling/violations/{studentId}/letter-pdf', [StudentViolationController::class, 'printParentSummonsPdf'])->name('counseling.violations.letter-pdf');
    Route::post('/counseling/categories', [StudentViolationController::class, 'storeCategory'])->name('counseling.categories.store');
    Route::put('/counseling/categories/{id}', [StudentViolationController::class, 'updateCategory'])->name('counseling.categories.update');
    Route::delete('/counseling/categories/{id}', [StudentViolationController::class, 'destroyCategory'])->name('counseling.categories.destroy');

    // Sesi Konseling (Individu / Kelompok / Karir) & Asesmen Minat Bakat
    Route::get('/counseling/sessions', [CounselingSessionController::class, 'index'])->name('counseling.sessions.index');
    Route::post('/counseling/sessions', [CounselingSessionController::class, 'storeSession'])->name('counseling.sessions.store');
    Route::put('/counseling/sessions/{id}', [CounselingSessionController::class, 'updateSession'])->name('counseling.sessions.update');
    Route::delete('/counseling/sessions/{id}', [CounselingSessionController::class, 'destroySession'])->name('counseling.sessions.destroy');
    Route::get('/counseling/sessions/{id}/pdf', [CounselingSessionController::class, 'exportSessionPdf'])->name('counseling.sessions.pdf');
    Route::post('/counseling/assessments', [CounselingSessionController::class, 'storeAssessment'])->name('counseling.assessments.store');
    Route::put('/counseling/assessments/{id}', [CounselingSessionController::class, 'updateAssessment'])->name('counseling.assessments.update');
    Route::delete('/counseling/assessments/{id}', [CounselingSessionController::class, 'destroyAssessment'])->name('counseling.assessments.destroy');
    Route::get('/counseling/assessments/{id}/pdf', [CounselingSessionController::class, 'exportAssessmentPdf'])->name('counseling.assessments.pdf');
});

/*
| Keuangan sekolah - Bendahara, Admin TU, Kepala Sekolah.
*/
Route::middleware(['auth', $roleFinance])->group(function () {
    Route::get('/finance/teaching-payroll', [TeachingPayrollController::class, 'index'])->name('finance.teaching-payroll.index');
    Route::get('/finance/teaching-payroll/pdf', [TeachingPayrollController::class, 'exportPdf'])->name('finance.teaching-payroll.pdf');
    Route::put('/finance/teaching-payroll/settings', [TeachingPayrollController::class, 'updateSettings'])->name('finance.teaching-payroll.settings');
    Route::put('/finance/teaching-payroll/rates/{id}', [TeachingPayrollController::class, 'rate'])->name('finance.teaching-payroll.rate');
    Route::post('/finance/teaching-payroll/lock', [TeachingPayrollController::class, 'lock'])->name('finance.teaching-payroll.lock');
    Route::post('/finance/teaching-payroll/paid', [TeachingPayrollController::class, 'paid'])->name('finance.teaching-payroll.paid');
    // POS Kasir SPP
    Route::get('/finance/pos-kasir', [FinanceController::class, 'posKasir'])->name('finance.pos');
    Route::get('/finance/search-students', [FinanceController::class, 'searchStudents'])->name('finance.search-students');
    Route::post('/finance/pay', [FinanceController::class, 'storePayment'])->name('finance.pay');
    Route::get('/finance/receipt/{hashId}', [FinanceController::class, 'receipt'])->name('finance.receipt');

    // Manajemen Tagihan Siswa, Batch Billing SPP & Verifikasi Bukti Transfer Bank
    Route::get('/finance/bills', [FinanceController::class, 'billsIndex'])->name('finance.bills.index');
    Route::post('/finance/bills/batch', [FinanceController::class, 'generateBatchBills'])->name('finance.bills.batch');
    Route::delete('/finance/bills/{id}', [FinanceController::class, 'destroyBill'])->name('finance.bills.destroy');
    Route::post('/finance/payments/{id}/verify', [FinanceController::class, 'verifyPayment'])->name('finance.payments.verify');

    // Master Pos Tarif & Kategori Biaya
    Route::get('/finance/fee-categories', [FinanceController::class, 'feeCategoriesIndex'])->name('finance.fee-categories.index');
    Route::post('/finance/fee-categories', [FinanceController::class, 'storeFeeCategory'])->name('finance.fee-categories.store');
    Route::put('/finance/fee-categories/{id}', [FinanceController::class, 'updateFeeCategory'])->name('finance.fee-categories.update');
    Route::delete('/finance/fee-categories/{id}', [FinanceController::class, 'destroyFeeCategory'])->name('finance.fee-categories.destroy');

    // Buku Kas, Arus Kas & Neraca Keuangan (Static routes sebelum dynamic {id})
    Route::get('/finance/cashbook', [CashbookController::class, 'index'])->name('finance.cashbook.index');
    Route::get('/finance/cashbook/export-pdf', [CashbookController::class, 'exportPdf'])->name('finance.cashbook.export-pdf');
    Route::get('/finance/cashbook/export-csv', [CashbookController::class, 'exportCsv'])->name('finance.cashbook.export-csv');
    Route::post('/finance/cashbook/categories', [CashbookController::class, 'storeCategory'])->name('finance.cashbook.categories.store');
    Route::delete('/finance/cashbook/categories/{id}', [CashbookController::class, 'destroyCategory'])->name('finance.cashbook.categories.destroy');
    Route::get('/finance/cashbook/proof/{hashId}', [CashbookController::class, 'proof'])->name('finance.cashbook.proof');
    Route::post('/finance/cashbook', [CashbookController::class, 'store'])->name('finance.cashbook.store');
    Route::put('/finance/cashbook/{id}', [CashbookController::class, 'update'])->name('finance.cashbook.update');
    Route::delete('/finance/cashbook/{id}', [CashbookController::class, 'destroy'])->name('finance.cashbook.destroy');
});

/*
| Mutasi saldo tabungan siswa hanya boleh dilakukan loket kasir.
*/
Route::middleware(['auth', $roleCashier])->group(function () {
    Route::post('/wallet/topup', [WalletController::class, 'topup'])->name('wallet.topup');
    Route::post('/wallet/withdraw', [WalletController::class, 'withdraw'])
        ->middleware('throttle:wallet-pin')
        ->name('wallet.withdraw');
});

/*
| E-Kantin sisi vendor / kasir stand / admin.
*/
Route::middleware(['auth', $roleCanteenVendor])->group(function () {
    Route::get('/canteen/stand/{standId}/pos', [CanteenController::class, 'standPos'])->name('canteen.stand.pos');
    Route::post('/canteen/stand/{standId}/toggle-status', [CanteenController::class, 'toggleStandStatus'])->name('canteen.stand.toggle-status');
    Route::post('/canteen/stand/{standId}/verify-qr', [CanteenController::class, 'verifyOrderQr'])->name('canteen.stand.verify-qr');
    Route::post('/canteen/stand/{standId}/withdrawals', [CanteenController::class, 'requestWithdrawal'])->name('canteen.stand.withdrawals.store');
    Route::post('/canteen/withdrawals/{id}/process', [CanteenController::class, 'processWithdrawal'])->name('canteen.withdrawals.process');
    Route::post('/canteen/rfid/lookup', [CanteenController::class, 'lookupRfidBuyer'])->name('canteen.rfid.lookup');
    Route::post('/canteen/orders/{orderId}/status', [CanteenController::class, 'updateStatus'])->name('canteen.order.status');

    // Manajemen Stand & Menu E-Kantin di SPA
    Route::post('/canteen/stands', [CanteenController::class, 'storeStand'])->name('canteen.stands.store');
    Route::put('/canteen/stands/{id}', [CanteenController::class, 'updateStand'])->name('canteen.stands.update');
    Route::delete('/canteen/stands/{id}', [CanteenController::class, 'destroyStand'])->name('canteen.stands.destroy');
    Route::post('/canteen/menus', [CanteenController::class, 'storeMenu'])->name('canteen.menus.store');
    Route::put('/canteen/menus/{id}', [CanteenController::class, 'updateMenu'])->name('canteen.menus.update');
    Route::delete('/canteen/menus/{id}', [CanteenController::class, 'destroyMenu'])->name('canteen.menus.destroy');
});

/*
|--------------------------------------------------------------------------
| Perpustakaan Digital (Katalog Buku Fisik, Sirkulasi RFID & E-Book PDF)
|--------------------------------------------------------------------------
*/
Route::middleware(['auth', $roleFrontOffice])->group(function () {
    Route::get('/library', [LibraryController::class, 'index'])->name('library.index');
    Route::get('/library/export-csv', [LibraryController::class, 'exportCsv'])->name('library.export-csv');
    Route::post('/library/rfid/lookup', [LibraryController::class, 'lookupRfid'])->name('library.rfid.lookup');
    Route::post('/library/loans/borrow', [LibraryController::class, 'borrowBook'])->name('library.loans.borrow');
    Route::post('/library/loans/{id}/return', [LibraryController::class, 'returnBook'])->name('library.loans.return');
    Route::post('/library/books', [LibraryController::class, 'storeBook'])->name('library.books.store');
    Route::put('/library/books/{id}', [LibraryController::class, 'updateBook'])->name('library.books.update');
    Route::delete('/library/books/{id}', [LibraryController::class, 'destroyBook'])->name('library.books.destroy');
});

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

Route::middleware(['auth', 'role:super_admin'])->prefix('central')->name('central.')->group(function () {
    Route::get('/tenants', [TenantManagementController::class, 'index'])->name('tenants.index');
    Route::post('/tenants', [TenantManagementController::class, 'store'])->name('tenants.store');
    Route::put('/tenants/{id}', [TenantManagementController::class, 'update'])->name('tenants.update');
    Route::delete('/tenants/{id}', [TenantManagementController::class, 'destroy'])->name('tenants.destroy');
    Route::post('/tenants/{id}/sync-admin', [TenantManagementController::class, 'syncAdmin'])->name('tenants.sync-admin');
    Route::post('/tenants/{id}/domains', [TenantManagementController::class, 'storeDomain'])->name('tenants.domains.store');
    Route::delete('/tenants/{id}/domains/{domainId}', [TenantManagementController::class, 'destroyDomain'])->name('tenants.domains.destroy');

    Route::get('/plans', [PlanManagementController::class, 'index'])->name('plans.index');
    Route::post('/plans', [PlanManagementController::class, 'store'])->name('plans.store');
    Route::put('/plans/{id}', [PlanManagementController::class, 'update'])->name('plans.update');
    Route::delete('/plans/{id}', [PlanManagementController::class, 'destroy'])->name('plans.destroy');

    Route::get('/invoices', [InvoiceManagementController::class, 'index'])->name('invoices.index');
    Route::post('/invoices', [InvoiceManagementController::class, 'store'])->name('invoices.store');
    Route::post('/invoices/{id}/mark-paid', [InvoiceManagementController::class, 'markPaid'])->name('invoices.mark-paid');
    Route::post('/invoices/{id}/reject', [InvoiceManagementController::class, 'reject'])->name('invoices.reject');
    Route::get('/invoices/{id}/proof', [InvoiceManagementController::class, 'proof'])->name('invoices.proof');

    // Sistem & Maintenance (Backup Database, Web Installer Wizard, Verifikasi DNS & Auto-SSL)
    Route::get('/maintenance', [MaintenanceController::class, 'index'])->name('maintenance.index');
    Route::post('/maintenance/backups', [MaintenanceController::class, 'createBackup'])->name('maintenance.backups.store');
    Route::get('/maintenance/backups/{filename}', [MaintenanceController::class, 'downloadBackup'])->name('maintenance.backups.download');
    Route::delete('/maintenance/backups/{filename}', [MaintenanceController::class, 'deleteBackup'])->name('maintenance.backups.destroy');
    Route::post('/maintenance/installer', [MaintenanceController::class, 'runInstallerAction'])->name('maintenance.installer.action');
    Route::post('/maintenance/domains/verify', [MaintenanceController::class, 'verifyDomain'])->name('maintenance.domains.verify');
    Route::post('/maintenance/domains/provision-ssl', [MaintenanceController::class, 'provisionSsl'])->name('maintenance.domains.provision-ssl');
    Route::post('/maintenance/health/test-alert', [MaintenanceController::class, 'testHealthAlert'])->name('maintenance.health.test-alert');

    // Dashboard Yayasan (Multi-Sekolah)
    Route::get('/foundations', [FoundationDashboardController::class, 'index'])->name('foundations.index');
    Route::post('/foundations', [FoundationDashboardController::class, 'store'])->name('foundations.store');
    Route::put('/foundations/{id}/tenants', [FoundationDashboardController::class, 'syncTenants'])->name('foundations.tenants.sync');
    Route::get('/foundations/{id}/export-pdf', [FoundationDashboardController::class, 'exportPdf'])->name('foundations.export-pdf');
    Route::delete('/foundations/{id}', [FoundationDashboardController::class, 'destroy'])->name('foundations.destroy');
});

require __DIR__.'/auth.php';

// Verifikasi OTP WhatsApp sebagai faktor kedua login orang tua (Starsender)
Route::middleware('guest')->group(function () {
    Route::get('/auth/parent-otp', [ParentOtpController::class, 'show'])->name('parent-otp.show');
    Route::post('/auth/parent-otp/verify', [ParentOtpController::class, 'verify'])->middleware('throttle:10,1')->name('parent-otp.verify');
    Route::post('/auth/parent-otp/resend', [ParentOtpController::class, 'resend'])->middleware('throttle:3,1')->name('parent-otp.resend');
});
