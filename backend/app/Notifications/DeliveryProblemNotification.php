<?php

declare(strict_types=1);

namespace App\Notifications;

use App\Enums\DeliveryStatus;
use App\Models\Email;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/** Tells the admin that an email went out with refused or uncertain mails. */
class DeliveryProblemNotification extends Notification
{
    /** @param array<string, int> $counts */
    public function __construct(
        private readonly Email $email,
        private readonly array $counts,
    ) {}

    /** @return array<int, string> */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->error()
            ->subject(__('admin.delivery_problem.subject', ['subject' => $this->email->subject]))
            ->line(__('admin.delivery_problem.accepted', ['count' => $this->counts[DeliveryStatus::Accepted->value]]))
            ->line(__('admin.delivery_problem.failed', ['count' => $this->counts[DeliveryStatus::Failed->value]]))
            ->line(__('admin.delivery_problem.uncertain', ['count' => $this->counts[DeliveryStatus::Uncertain->value]]))
            ->action(__('admin.delivery_problem.open'), config('app.frontend_url').'/admin/emails/'.$this->email->id);
    }
}
