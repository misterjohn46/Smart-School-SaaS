<?php

declare(strict_types=1);

namespace App\Jobs;

use App\Services\StarsenderService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

class SendStarsenderWhatsappJob implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;

    public int $backoff = 10;

    public int $timeout = 15;

    public function __construct(
        public string $phone,
        public string $message,
        public ?string $tenantId = null
    ) {}

    public function handle(StarsenderService $starsender): void
    {
        $starsender->sendText($this->phone, $this->message, $this->tenantId);
    }
}
