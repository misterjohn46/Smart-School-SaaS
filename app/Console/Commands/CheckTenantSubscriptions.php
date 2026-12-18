<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Jobs\SendStarsenderWhatsappJob;
use App\Models\Subscription;
use App\Models\Tenant;
use App\Services\TenantSubscriptionService;
use Illuminate\Console\Command;
use Illuminate\Support\Carbon;

class CheckTenantSubscriptions extends Command
{
    protected $signature = 'saas:check-subscriptions';

    protected $description = 'Perbarui status langganan sekolah yang kedaluwarsa dan kirim pengingat WhatsApp H-7/H-3/H-1/H-0.';

    /** @var array<int> */
    private const REMINDER_DAYS = [7, 3, 1, 0];

    public function handle(TenantSubscriptionService $subscriptionService): int
    {
        $platformWaKey = trim((string) config('services.starsender.api_key', ''));
        $expiredUpdated = 0;
        $remindersQueued = 0;

        foreach (Tenant::query()->orderBy('id')->cursor() as $tenant) {
            $subscription = $subscriptionService->latestSubscription($tenant);
            $summary = $subscriptionService->summary($tenant);

            if (! $summary['enforced']) {
                continue;
            }

            if (! $summary['active'] && $subscription instanceof Subscription
                && in_array($subscription->status, ['trial', 'active'], true)) {
                $subscription->update(['status' => 'expired']);
                $expiredUpdated++;
                $summary = $subscriptionService->summary($tenant);
            }

            $daysRemaining = $summary['days_remaining'];
            if ($daysRemaining === null || ! $subscription instanceof Subscription) {
                continue;
            }

            $milestone = null;
            if ($daysRemaining <= 0 && ! $summary['active']) {
                $milestone = 0;
            } elseif (in_array($daysRemaining, self::REMINDER_DAYS, true)) {
                $milestone = $daysRemaining;
            }

            if ($milestone === null) {
                continue;
            }

            $alreadySentSameMilestone = $subscription->last_reminder_days === $milestone
                && $subscription->last_reminder_sent_at !== null
                && ($milestone === 0 || Carbon::parse($subscription->last_reminder_sent_at)->isToday());

            if ($alreadySentSameMilestone) {
                continue;
            }

            $phone = trim((string) ($tenant->admin_phone ?? ''));
            if ($platformWaKey !== '' && $phone !== '') {
                $message = $this->buildReminderMessage($tenant, $summary, $milestone);
                SendStarsenderWhatsappJob::dispatch($phone, $message, null);
                $remindersQueued++;

                $subscription->update([
                    'last_reminder_sent_at' => now(),
                    'last_reminder_days' => $milestone,
                ]);
            }
        }

        $this->info("Selesai: {$expiredUpdated} langganan ditandai expired, {$remindersQueued} pengingat WA diantrekan.");

        return self::SUCCESS;
    }

    /**
     * @param  array<string, mixed>  $summary
     */
    protected function buildReminderMessage(Tenant $tenant, array $summary, int $milestone): string
    {
        $schoolName = $tenant->school_name ?: 'Sekolah Mitra';
        $planName = $summary['plan_name'] ?: 'Trial Sekolah';
        $expiryDate = $summary['expires_at']?->translatedFormat('d F Y') ?? '-';

        if ($milestone <= 0) {
            return "*PENGINGAT MASA AKTIF LANGGANAN BERAKHIR*\n\n"
                ."Yth. Admin {$schoolName},\n"
                ."Masa aktif paket *{$planName}* telah berakhir pada *{$expiryDate}*.\n"
                ."Silakan masuk ke menu *Langganan & Kuota* (`/langganan`) untuk membuat tagihan perpanjangan agar portal guru dan siswa dapat diakses kembali.\n\n"
                .'_Smart School SaaS Platform_';
        }

        return "*PENGINGAT MASA AKTIF LANGGANAN (H-{$milestone})*\n\n"
            ."Yth. Admin {$schoolName},\n"
            ."Masa aktif paket *{$planName}* akan berakhir dalam *{$milestone} hari* (pada *{$expiryDate}*).\n"
            ."Mohon segera melakukan perpanjangan di menu *Langganan & Kuota* agar operasional sekolah tetap berjalan lancar.\n\n"
            .'_Smart School SaaS Platform_';
    }
}
