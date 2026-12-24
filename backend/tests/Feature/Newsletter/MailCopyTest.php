<?php

declare(strict_types=1);

use App\Models\Email;
use App\Models\Subscriber;
use App\Notifications\ComposedEmailNotification;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Notification;

function lastMailHtml(): string
{
    return (string) Mail::mailer()->getSymfonyTransport()->messages()->last()->getOriginalMessage()->getHtmlBody();
}

it('C1: says how often mail comes in the confirmation mail, in the language of the visitor', function (string $language, string $frequency, string $action): void {
    config(['app.frontend_url' => 'https://yelsed.test']);

    $this->withHeader('Accept-Language', $language)
        ->postJson('/api/newsletter/subscribe', ['email' => 'reader@example.test'])
        ->assertAccepted();

    expect(lastMailHtml())->toContain($frequency, $action, 'https://yelsed.test/brand/logo.png', 'https://yelsed.test/privacy')
        ->not->toContain('b-cdn.net', 'googleapis.com', '{{');
})->with([
    ['nl', 'Geen vast ritme, hooguit twee brieven per maand.', 'Bevestig mijn adres'],
    ['en', 'No fixed rhythm, two letters a month at most.', 'Confirm my address'],
]);

it('C2: puts the lines around a letter in Dutch, with the privacy page, whatever the language of the server', function (): void {
    app()->setLocale('en');
    $reader = Subscriber::factory()->verified()->create();

    Notification::route('mail', $reader->email)->notifyNow(new ComposedEmailNotification(Email::factory()->create(), $reader));

    expect(lastMailHtml())->toContain('Afmelden', 'omdat je je hebt aangemeld', '/privacy')->not->toContain('b-cdn.net', '{{');
});
