<?php

declare(strict_types=1);

namespace App\Actions\Newsletter;

use App\Models\Subscriber;
use Carbon\CarbonImmutable;

class UnsubscribeAction
{
    /** Answers false for a link that is not signed by us. A second unsubscribe keeps the first moment. */
    public function execute(string $subscriberId, string $signature): bool
    {
        if (! hash_equals(Subscriber::signatureFor($subscriberId), $signature)) {
            return false;
        }

        $subscriber = Subscriber::find($subscriberId);
        if ($subscriber === null) {
            return false;
        }

        $subscriber->unsubscribed_at ??= CarbonImmutable::now();
        $subscriber->save();

        return true;
    }
}
