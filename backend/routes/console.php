<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Artisan::command('tickets:expire-holds', function () {
    app(\App\Console\Commands\ExpireSeatHolds::class)->handle(app(\App\Services\SeatHoldService::class));
})->purpose('Release expired pending ticket seat holds');
