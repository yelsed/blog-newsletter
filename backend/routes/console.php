<?php

declare(strict_types=1);

use App\Console\Commands\DeliverNewsletters;
use App\Models\Subscriber;
use Illuminate\Database\Console\PruneCommand;
use Illuminate\Support\Facades\Schedule;

// The lock is given up after ten minutes, so a killed run does not stop the delivery for good.
Schedule::command(DeliverNewsletters::class)->everyMinute()->withoutOverlapping(10);

Schedule::command(PruneCommand::class, ['--model' => [Subscriber::class]])->daily();
