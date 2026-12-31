<?php

declare(strict_types=1);

use App\Http\Controllers\SchoolWebsiteController;
use Illuminate\Support\Facades\Route;
use Stancl\Tenancy\Middleware\PreventAccessFromCentralDomains;

/*
|--------------------------------------------------------------------------
| Tenant Routes
|--------------------------------------------------------------------------
|
| Memuat halaman akar (Landing Page Publik) domain/custom domain sekolah.
| Seluruh rute aplikasi lain berada di routes/web.php dan sudah tenant-aware
| karena grup middleware `web` memasang InitializeTenancyUnlessCentralDomain.
|
| Rute `/` di routes/web.php dibatasi Route::domain(central_domains), sehingga
| akar domain sekolah ditangani di sini.
|
*/

Route::middleware(['web', PreventAccessFromCentralDomains::class])->group(function () {
    Route::get('/', [SchoolWebsiteController::class, 'landing'])->name('tenant.home');
});
