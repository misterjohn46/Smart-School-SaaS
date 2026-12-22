<?php

use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\CbtNodeSyncController;
use App\Http\Controllers\Api\V1\IotAttendanceController;
use App\Http\Controllers\Api\V1\MidtransWebhookController;
use App\Http\Controllers\Api\V1\MobileController;
use App\Http\Controllers\SubscriptionController;
use App\Http\Resources\UserResource;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "api" middleware group.
|
*/

// Public routes (tidak perlu login)
Route::prefix('v1')->group(function () {
    Route::get('/mobile/school', [MobileController::class, 'school'])->middleware('throttle:30,1');
    Route::post('/mobile/login', [MobileController::class, 'login'])->middleware('throttle:api-login');
    Route::middleware(['auth:sanctum', 'verified'])->group(function () {
        Route::get('/mobile/home', [MobileController::class, 'home']);
        Route::post('/mobile/attendance', [MobileController::class, 'checkIn'])->middleware('throttle:10,1');
        Route::post('/mobile/journals', [MobileController::class, 'journal'])->middleware('throttle:20,1');
        Route::post('/mobile/cbt', [MobileController::class, 'cbtTicket'])->middleware('throttle:10,1');
        Route::post('/mobile/portal-ticket', [MobileController::class, 'portalTicket'])->middleware('throttle:20,1');
    });
    Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:api-register');
    Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:api-login');

    // Endpoint IoT Mikrokontroler RFID (ESP32 via WiFi)
    Route::middleware('throttle:iot-device')->group(function () {
        Route::post('/attendance/tap-rfid', [IotAttendanceController::class, 'tapRfid']);
        Route::get('/attendance/ping', [IotAttendanceController::class, 'ping']);
    });

    // Endpoint Sinkronisasi Node CBT Terpisah & Mode Semi-Offline LAN (gaya ANBK)
    Route::prefix('cbt/sync')->middleware('throttle:60,1')->group(function () {
        Route::post('/heartbeat', [CbtNodeSyncController::class, 'heartbeat'])->name('api.cbt.sync.heartbeat');
        Route::post('/deploy-exam', [CbtNodeSyncController::class, 'deployExam'])->name('api.cbt.sync.deploy-exam');
        Route::post('/pull-results', [CbtNodeSyncController::class, 'pullResults'])->name('api.cbt.sync.pull-results');
    });

    // Webhook notifikasi pembayaran Midtrans (verifikasi signature SHA-512 per tenant)
    Route::post('/webhooks/midtrans', MidtransWebhookController::class)
        ->middleware('throttle:midtrans-webhook')
        ->name('api.webhooks.midtrans');

    // Webhook notifikasi pembayaran tagihan langganan SaaS sekolah (Midtrans platform)
    Route::post('/webhooks/saas-midtrans', [SubscriptionController::class, 'midtransWebhook'])
        ->middleware('throttle:midtrans-webhook')
        ->name('api.webhooks.saas-midtrans');

    // Protected routes (perlu login + email terverifikasi).
    // Tautan verifikasi dikirim lewat email saat registrasi dan dibuka di browser;
    // token yang sudah diterbitkan tetap berlaku setelah verifikasi selesai.
    Route::middleware(['auth:sanctum', 'verified'])->group(function () {
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::get('/user', function (Request $request) {
            return response()->json([
                'success' => true,
                'data' => UserResource::make($request->user()->load('roles'))->resolve(),
                'message' => 'User retrieved successfully',
            ]);
        });
    });
});
