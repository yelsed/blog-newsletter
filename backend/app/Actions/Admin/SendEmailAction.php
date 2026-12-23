<?php

declare(strict_types=1);

namespace App\Actions\Admin;

use App\Enums\DeliveryStatus;
use App\Enums\EmailStatus;
use App\Enums\SendOutcome;
use App\Models\Email;
use App\Models\EmailDelivery;
use App\Models\Subscriber;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

/**
 * Closes the draft and writes down who gets it, in one transaction: either every recipient is recorded or the email is
 * still a draft. The mails themselves leave through `newsletter:deliver`.
 */
class SendEmailAction
{
    public function execute(Email $email, int $revision): SendOutcome
    {
        return DB::transaction(function () use ($email, $revision): SendOutcome {
            $current = Email::query()->lockForUpdate()->findOrFail($email->id);

            if ($current->status !== EmailStatus::Draft) {
                return SendOutcome::AlreadySent;
            }

            if ($current->revision !== $revision) {
                return SendOutcome::StaleRevision;
            }

            $now = CarbonImmutable::now();
            $recipients = 0;
            Subscriber::query()->active()->select('id')->chunkById(1000, function (Collection $subscribers) use ($current, $now, &$recipients): void {
                EmailDelivery::query()->insert($subscribers->map(fn (Subscriber $subscriber): array => [
                    'email_id' => $current->id,
                    'subscriber_id' => $subscriber->id,
                    'status' => DeliveryStatus::Pending->value,
                    'created_at' => $now,
                    'updated_at' => $now,
                ])->all());
                $recipients += $subscribers->count();
            });

            if ($recipients === 0) {
                return SendOutcome::NoRecipients;
            }

            $current->update(['status' => EmailStatus::Sent, 'sent_at' => $now]);

            return SendOutcome::Queued;
        });
    }
}
