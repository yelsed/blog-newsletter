<?php

declare(strict_types=1);

namespace App\Actions\Newsletter;

use App\Enums\ConfirmationOutcome;
use App\Models\Subscriber;
use Carbon\CarbonImmutable;

class VerifySubscriberAction
{
    public function execute(string $token): ConfirmationOutcome
    {
        $subscriber = Subscriber::where('confirmation_token_hash', hash('sha256', $token))->first();

        if ($subscriber === null || $subscriber->confirmation_sent_at === null) {
            return ConfirmationOutcome::Unknown;
        }

        // The hash stays after confirming, so a second click is told the link was used, not that it is unknown.
        if ($subscriber->email_verified_at?->greaterThanOrEqualTo($subscriber->confirmation_sent_at)) {
            return ConfirmationOutcome::Used;
        }

        $lifetimeDays = (int) config('newsletter.confirmation.lifetime_days');
        if ($subscriber->confirmation_sent_at->addDays($lifetimeDays)->isPast()) {
            return ConfirmationOutcome::Expired;
        }

        $subscriber->update([
            'email_verified_at' => CarbonImmutable::now(),
            'unsubscribed_at' => null,
        ]);

        return ConfirmationOutcome::Confirmed;
    }
}
