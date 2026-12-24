<?php

declare(strict_types=1);

namespace App\Actions\Admin;

use App\Enums\DeliveryStatus;
use App\Models\Email;
use App\Models\EmailDelivery;
use App\Models\Subscriber;
use App\Notifications\ComposedEmailNotification;
use App\Notifications\DeliveryProblemNotification;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;
use Symfony\Component\Mailer\Exception\TransportExceptionInterface;
use Symfony\Component\Mailer\Exception\UnexpectedResponseException;
use Symfony\Component\Mailer\Transport\Smtp\SmtpTransport;
use Throwable;

/**
 * Hands one batch of a sent email to the mail server. Every row is claimed before its mail leaves, so running this
 * twice, or again after a crash, never mails a reader a second time.
 */
class DeliverEmailAction
{
    /** @throws TransportExceptionInterface when the mail server cannot be reached; the rows then stay pending */
    public function execute(Email $email): void
    {
        $this->settleInterrupted($email);

        $pending = $email->deliveries()
            ->where('status', DeliveryStatus::Pending)
            ->orderBy('id')
            ->limit((int) config('newsletter.delivery.batch_size'))
            ->get();

        foreach ($pending as $delivery) {
            $this->connect();
            $this->deliver($email, $delivery);
        }

        $this->finish($email);
    }

    /** A process that died between claiming a row and settling it may or may not have sent the mail. */
    private function settleInterrupted(Email $email): void
    {
        $email->deliveries()
            ->where('status', DeliveryStatus::Sending)
            ->where('attempted_at', '<', CarbonImmutable::now()->subMinutes((int) config('newsletter.delivery.interrupted_after_minutes')))
            ->update(['status' => DeliveryStatus::Uncertain, 'error' => 'The delivery stopped halfway.']);
    }

    /** Connecting before a row is claimed keeps an unreachable mail server from using up any recipient. */
    private function connect(): void
    {
        $transport = Mail::mailer()->getSymfonyTransport();

        if ($transport instanceof SmtpTransport) {
            $transport->start();
        }
    }

    private function deliver(Email $email, EmailDelivery $delivery): void
    {
        $claimed = EmailDelivery::query()
            ->whereKey($delivery->id)
            ->where('status', DeliveryStatus::Pending)
            ->update(['status' => DeliveryStatus::Sending, 'attempted_at' => CarbonImmutable::now(), 'error' => null]);

        if ($claimed === 0) {
            return;
        }

        // Read again for every mail, so someone who unsubscribes while the email goes out does not get it.
        $subscriber = Subscriber::query()->active()->find($delivery->subscriber_id);
        if ($subscriber === null) {
            $delivery->update(['status' => DeliveryStatus::Skipped]);

            return;
        }

        [$status, $error] = $this->send($email, $subscriber);
        $delivery->update(['status' => $status, 'error' => $error === null ? null : Str::limit($error, 480)]);
    }

    /** @return array{DeliveryStatus, string|null} */
    private function send(Email $email, Subscriber $subscriber): array
    {
        try {
            Notification::route('mail', $subscriber->email)->notifyNow(new ComposedEmailNotification($email, $subscriber));

            return [DeliveryStatus::Accepted, null];
        } catch (TransportExceptionInterface $exception) {
            $refused = $exception instanceof UnexpectedResponseException && $exception->getCode() >= 400;

            return [$refused ? DeliveryStatus::Failed : DeliveryStatus::Uncertain, $exception->getMessage()];
        } catch (Throwable $exception) {
            report($exception);

            return [DeliveryStatus::Failed, $exception->getMessage()];
        }
    }

    private function finish(Email $email): void
    {
        $counts = DB::transaction(function () use ($email): ?array {
            // Counted under the lock that a retry takes too, so a retried mail is never left behind as finished.
            $current = Email::query()->lockForUpdate()->findOrFail($email->id);
            $counts = $current->deliveryCounts();
            $underWay = $counts[DeliveryStatus::Pending->value] + $counts[DeliveryStatus::Sending->value];

            if ($underWay > 0 || $current->delivery_finished_at !== null) {
                return null;
            }

            $current->update(['delivery_finished_at' => CarbonImmutable::now()]);

            return $counts;
        });

        if ($counts === null || $counts[DeliveryStatus::Failed->value] + $counts[DeliveryStatus::Uncertain->value] === 0) {
            return;
        }

        Log::error('Newsletter delivery finished with problems.', ['email_id' => $email->id, 'counts' => $counts]);

        try {
            Notification::route('mail', (string) config('newsletter.admin.email'))
                ->notifyNow(new DeliveryProblemNotification($email, $counts));
        } catch (Throwable $exception) {
            report($exception);
        }
    }
}
