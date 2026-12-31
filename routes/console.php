<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Schedule::command('saas:check-subscriptions')
    ->dailyAt('08:00')
    ->withoutOverlapping();

Schedule::command('db:backup --keep=14')
    ->dailyAt('02:00')
    ->withoutOverlapping();

Schedule::command('monitor:health --notify --check-ssl')
    ->dailyAt('07:00')
    ->withoutOverlapping();
