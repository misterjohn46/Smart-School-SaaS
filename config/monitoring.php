<?php

declare(strict_types=1);

return [
    /*
    |--------------------------------------------------------------------------
    | Monitoring & Alert Kesehatan Server (Super Admin)
    |--------------------------------------------------------------------------
    */
    'enabled' => (bool) env('SERVER_ALERT_ENABLED', false),

    'thresholds' => [
        'disk_min_free_gb' => (float) env('SERVER_ALERT_DISK_MIN_FREE_GB', 5.0),
        'backup_max_age_hours' => (int) env('SERVER_ALERT_BACKUP_MAX_AGE_HOURS', 26),
        'failed_jobs_max' => (int) env('SERVER_ALERT_FAILED_JOBS_MAX', 5),
        'ssl_warn_days' => (int) env('SERVER_ALERT_SSL_WARN_DAYS', 14),
    ],

    'whatsapp' => [
        'to' => (string) env('SERVER_ALERT_WHATSAPP_TO', ''),
        'api_key' => (string) env('SERVER_ALERT_WHATSAPP_API_KEY', ''),
    ],

    'telegram' => [
        'bot_token' => (string) env('SERVER_ALERT_TELEGRAM_BOT_TOKEN', ''),
        'chat_id' => (string) env('SERVER_ALERT_TELEGRAM_CHAT_ID', ''),
    ],
];
