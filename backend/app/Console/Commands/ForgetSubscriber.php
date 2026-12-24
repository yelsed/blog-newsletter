<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Models\Subscriber;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Str;

#[Signature('newsletter:forget {email}')]
#[Description('Remove everything about one address, for a reader who asks for it.')]
class ForgetSubscriber extends Command
{
    public function handle(): int
    {
        $email = Str::lower(trim((string) $this->argument('email')));
        $removed = Subscriber::query()->where('email', $email)->delete();

        if ($removed === 0) {
            $this->error('This address is not on the list.');

            return self::FAILURE;
        }

        $this->info('Removed.');

        return self::SUCCESS;
    }
}
