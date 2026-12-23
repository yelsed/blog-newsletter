<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Actions\Admin\DeliverEmailAction;
use App\Models\Email;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Symfony\Component\Mailer\Exception\TransportExceptionInterface;

#[Signature('newsletter:deliver')]
#[Description('Hand the next batch of every sent email to the mail server. Runs every minute.')]
class DeliverNewsletters extends Command
{
    public function handle(DeliverEmailAction $deliver): int
    {
        $unfinished = Email::query()->sent()->whereNull('delivery_finished_at')->orderBy('sent_at')->get();

        foreach ($unfinished as $email) {
            try {
                $deliver->execute($email);
            } catch (TransportExceptionInterface $exception) {
                report($exception);
                $this->error('The mail server cannot be reached; the waiting mails stay pending.');

                return self::FAILURE;
            }
        }

        return self::SUCCESS;
    }
}
