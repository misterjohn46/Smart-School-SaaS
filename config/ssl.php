<?php

declare(strict_types=1);

return [
    /*
    |--------------------------------------------------------------------------
    | Auto-SSL Custom Domain Configuration
    |--------------------------------------------------------------------------
    |
    | Aktifkan AUTO_SSL_ENABLED=true di server VPS produksi setelah sudoers
    | untuk certbot atau Caddy On-Demand TLS selesai dikonfigurasi.
    |
    */
    'enabled' => (bool) env('AUTO_SSL_ENABLED', false),

    // Driver yang didukung: 'certbot' | 'caddy'
    'driver' => (string) env('AUTO_SSL_DRIVER', 'certbot'),

    'certbot_bin' => (string) env('AUTO_SSL_CERTBOT_BIN', '/usr/bin/certbot'),

    'use_sudo' => (bool) env('AUTO_SSL_USE_SUDO', true),

    // Mode Certbot: 'nginx' | 'apache' | 'webroot'
    'web_server' => (string) env('AUTO_SSL_WEB_SERVER', 'nginx'),

    'webroot' => (string) env('AUTO_SSL_WEBROOT', public_path()),

    'email' => (string) env('AUTO_SSL_EMAIL', env('MAIL_FROM_ADDRESS', '')),
];
