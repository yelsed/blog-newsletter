<?php

declare(strict_types=1);

namespace App\Notifications;

use App\Models\Subscriber;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/** Sent at once from the queued signup, never queued itself: it holds the plain confirmation token. */
class VerifySubscriptionNotification extends Notification
{
    use Queueable;

    public function __construct(
        private readonly Subscriber $subscriber,
        private readonly string $token,
    ) {}

    /** @return array<int, string> */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject(__('newsletter.verify.subject'))
            ->view('emails.verify-subscription', [
                'verificationUrl' => $this->subscriber->confirmationPageUrl($this->token),
                'greeting' => __('newsletter.verify.greeting'),
                'intro' => __('newsletter.verify.intro'),
                'frequency' => __('newsletter.frequency'),
                'action' => __('newsletter.verify.action'),
                'ignore' => __('newsletter.verify.ignore'),
                'trouble' => __('newsletter.verify.trouble'),
                'privacyLabel' => __('newsletter.privacy'),
            ]);
    }
}
