<?php

declare(strict_types=1);

namespace App\Actions\Admin;

use App\Enums\DeliveryStatus;
use App\Models\Email;
use Illuminate\Support\Facades\DB;

/** Only refused mails go out again. An uncertain one may have arrived, so it is left alone. */
class RetryFailedDeliveriesAction
{
    public function execute(Email $email): void
    {
        DB::transaction(function () use ($email): void {
            // The same lock as the end of a delivery, so that cannot call the email finished in between.
            $current = Email::query()->lockForUpdate()->findOrFail($email->id);

            $waiting = $current->deliveries()
                ->where('status', DeliveryStatus::Failed)
                ->update(['status' => DeliveryStatus::Pending]);

            if ($waiting > 0) {
                $current->update(['delivery_finished_at' => null]);
            }
        });
    }
}
