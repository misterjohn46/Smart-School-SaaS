<?php

declare(strict_types=1);

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\StudentProfile;
use App\Models\User;
use App\Services\IntegrationConfigService;
use App\Services\StarsenderService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cache;
use Inertia\Inertia;
use Inertia\Response;

class ParentOtpController extends Controller
{
    public const SESSION_USER_KEY = 'parent_otp_user_id';

    public const SESSION_PHONE_KEY = 'parent_otp_phone';

    public const MAX_ATTEMPTS = 5;

    /**
     * Kirim tantangan OTP WhatsApp untuk akun orang tua jika Starsender aktif dan nomor WA tersedia.
     * Mengembalikan true jika pengguna dialihkan ke halaman verifikasi OTP.
     */
    public static function initiateIfEligible(Request $request, User $user): bool
    {
        $tenantId = is_string($user->tenant_id) && $user->tenant_id !== '' ? $user->tenant_id : null;
        $waConfig = app(IntegrationConfigService::class)->starsender($tenantId);

        if (! $waConfig['enabled']) {
            return false;
        }

        $phone = self::resolveParentPhone($user);
        if ($phone === null) {
            return false;
        }

        $otp = (string) random_int(100000, 999999);
        self::storeChallenge($user->id, $otp);

        $message = "Kode OTP Login Portal Orang Tua: *{$otp}*\nBerlaku selama 5 menit. Jangan bagikan kode ini kepada siapa pun.";
        $sent = app(StarsenderService::class)->sendText($phone, $message, $tenantId);

        if (! $sent['success']) {
            Cache::forget(self::cacheKey($user->id));

            return false;
        }

        Auth::guard('web')->logout();
        $request->session()->put(self::SESSION_USER_KEY, $user->id);
        $request->session()->put(self::SESSION_PHONE_KEY, $phone);

        return true;
    }

    public function show(Request $request): Response|RedirectResponse
    {
        $userId = (int) $request->session()->get(self::SESSION_USER_KEY, 0);
        if ($userId <= 0) {
            return redirect()->route('login');
        }

        $phone = (string) $request->session()->get(self::SESSION_PHONE_KEY, '');

        return Inertia::render('Auth/ParentOtp', [
            'maskedPhone' => $this->maskPhone($phone),
            'status' => session('status'),
        ]);
    }

    public function verify(Request $request): RedirectResponse
    {
        $userId = (int) $request->session()->get(self::SESSION_USER_KEY, 0);
        if ($userId <= 0) {
            return redirect()->route('login');
        }

        $validated = $request->validate([
            'otp' => ['required', 'string', 'digits:6'],
        ]);

        $cacheKey = self::cacheKey($userId);
        $challenge = Cache::get($cacheKey);

        if (! is_array($challenge) || ! isset($challenge['hash'])) {
            return back()->withErrors(['otp' => 'Kode OTP sudah kedaluwarsa. Silakan kirim ulang kode.']);
        }

        $attempts = (int) ($challenge['attempts'] ?? 0) + 1;
        if ($attempts > self::MAX_ATTEMPTS) {
            Cache::forget($cacheKey);
            $request->session()->forget([self::SESSION_USER_KEY, self::SESSION_PHONE_KEY]);

            return redirect()->route('login')->withErrors(['email' => 'Terlalu banyak percobaan OTP gagal. Silakan login kembali.']);
        }

        $inputHash = hash('sha256', (string) $validated['otp']);
        if (! hash_equals((string) $challenge['hash'], $inputHash)) {
            $challenge['attempts'] = $attempts;
            Cache::put($cacheKey, $challenge, now()->addMinutes(5));

            return back()->withErrors(['otp' => 'Kode OTP tidak cocok. Silakan periksa pesan WhatsApp Anda.']);
        }

        Cache::forget($cacheKey);
        $request->session()->forget([self::SESSION_USER_KEY, self::SESSION_PHONE_KEY]);

        $user = User::find($userId);
        if (! $user) {
            return redirect()->route('login');
        }

        Auth::login($user);
        $request->session()->regenerate();

        return redirect()->intended(route('portal.parent', absolute: false));
    }

    public function resend(Request $request): RedirectResponse
    {
        $userId = (int) $request->session()->get(self::SESSION_USER_KEY, 0);
        $phone = (string) $request->session()->get(self::SESSION_PHONE_KEY, '');
        $user = $userId > 0 ? User::find($userId) : null;

        if (! $user || $phone === '') {
            return redirect()->route('login');
        }

        $tenantId = is_string($user->tenant_id) && $user->tenant_id !== '' ? $user->tenant_id : null;
        $otp = (string) random_int(100000, 999999);
        self::storeChallenge($user->id, $otp);

        $message = "Kode OTP Baru Login Portal Orang Tua: *{$otp}*\nBerlaku selama 5 menit.";
        app(StarsenderService::class)->sendText($phone, $message, $tenantId);

        return back()->with('status', 'Kode OTP baru telah dikirim ke WhatsApp Anda.');
    }

    private static function storeChallenge(int $userId, string $otp): void
    {
        Cache::put(self::cacheKey($userId), [
            'hash' => hash('sha256', $otp),
            'attempts' => 0,
        ], now()->addMinutes(5));
    }

    private static function cacheKey(int $userId): string
    {
        return "parent_otp:{$userId}";
    }

    private static function resolveParentPhone(User $user): ?string
    {
        $childPhone = StudentProfile::where('parent_user_id', $user->id)
            ->where(function ($q): void {
                $q->whereNotNull('parent_phone_wa')->where('parent_phone_wa', '!=', '')
                    ->orWhere(function ($sq): void {
                        $sq->whereNotNull('guardian_phone')->where('guardian_phone', '!=', '');
                    });
            })
            ->first(['parent_phone_wa', 'guardian_phone']);

        if ($childPhone) {
            $phone = trim((string) ($childPhone->parent_phone_wa ?: $childPhone->guardian_phone));
            if ($phone !== '') {
                return $phone;
            }
        }

        $ownPhone = trim((string) ($user->phone ?? ''));

        return $ownPhone !== '' ? $ownPhone : null;
    }

    private function maskPhone(string $phone): string
    {
        $len = strlen($phone);
        if ($len <= 6) {
            return $phone;
        }

        return substr($phone, 0, 4).str_repeat('*', max(2, $len - 7)).substr($phone, -3);
    }
}
