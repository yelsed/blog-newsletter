<?php

declare(strict_types=1);

namespace App\Actions\Newsletter;

use App\Data\Newsletter\SubscribeData;
use App\Models\Subscriber;
use App\Notifications\VerifySubscriptionNotification;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Notification;
use Spatie\QueueableAction\QueueableAction;
use Throwable;

/**
 * Runs on the queue, so the signup answers the same, in the same time, for every address. The mail is sent from
 * inside the job, so the plain confirmation token is never written to the queue store.
 */
class SubscribeAction
{
    use QueueableAction;

    public function execute(SubscribeData $data, string $language): void
    {
        $subscriber = Subscriber::firstOrCreate(['email' => $data->email], ['name' => $data->name]);

        if ($subscriber->isActive()) {
            return;
        }

        // Taking the slot is atomic, so two jobs for one address never both send. A failed send gives it back.
        $slotKey = 'newsletter-confirmation:'.hash('sha256', $subscriber->email);
        if (! Cache::add($slotKey, true, (int) config('newsletter.confirmation.resend_after_minutes') * 60)) {
            return;
        }

        $previousLink = $subscriber->only(['confirmation_token_hash', 'confirmation_sent_at']);
        try {
            $token = $subscriber->issueConfirmationToken();
            Notification::route('mail', $subscriber->email)
                ->notifyNow((new VerifySubscriptionNotification($subscriber, $token))->locale($language));
        } catch (Throwable $exception) {
            // The link already in the reader's inbox keeps working when the new one never left.
            $subscriber->forceFill($previousLink)->save();
            Cache::forget($slotKey);
            throw $exception;
        }
    }
}
