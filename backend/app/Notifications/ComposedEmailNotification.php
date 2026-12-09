<?php

declare(strict_types=1);

namespace App\Notifications;

use App\Models\Email;
use App\Models\Subscriber;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use Symfony\Component\Mime\Email as SymfonyEmail;

class ComposedEmailNotification extends Notification implements ShouldQueue
{
    use Queueable;

    // TODO: at >5k subscribers swap the Email constructor arg for an int id
    // and re-fetch in toMail() to avoid serialising the full blocks JSON per job.
    public function __construct(
        private readonly Email $email,
        private readonly ?Subscriber $subscriber = null,
        private readonly bool $isTest = false,
    ) {}

    /** @return array<int, string> */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $subscriber = $this->isTest ? null : $this->subscriber;

        $message = (new MailMessage)
            ->subject($this->email->subject)
            ->view('emails.composed-email', [
                'subject' => $this->email->subject,
                'blocks' => $this->email->blocks,
                'appName' => config('app.name'),
                'unsubscribeUrl' => $subscriber?->unsubscribePageUrl() ?? '#test-preview',
            ]);

        if ($subscriber !== null) {
            // RFC 8058: a mailbox provider shows its own unsubscribe button and posts to this address.
            $oneClickUrl = $subscriber->oneClickUnsubscribeUrl();
            $message->withSymfonyMessage(function (SymfonyEmail $symfonyMessage) use ($oneClickUrl): void {
                $symfonyMessage->getHeaders()
                    ->addTextHeader('List-Unsubscribe', "<{$oneClickUrl}>")
                    ->addTextHeader('List-Unsubscribe-Post', 'List-Unsubscribe=One-Click');
            });
        }

        return $message;
    }
}
