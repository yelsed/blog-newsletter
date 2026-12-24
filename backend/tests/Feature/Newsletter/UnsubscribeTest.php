<?php

declare(strict_types=1);

use App\Models\Email;
use App\Models\Subscriber;
use App\Notifications\ComposedEmailNotification;
use Illuminate\Mail\Transport\ArrayTransport;
use Illuminate\Support\Facades\Notification;
use Symfony\Component\Mime\Email as SymfonyEmail;

/** @return array<int, SymfonyEmail> */
function sentMessages(): array
{
    /** @var ArrayTransport $transport */
    $transport = app('mailer')->getSymfonyTransport();

    return $transport->messages()
        ->map(fn ($sent) => $sent->getOriginalMessage())
        ->filter(fn ($message) => $message instanceof SymfonyEmail)
        ->values()
        ->all();
}

it('puts one-click unsubscribe headers on a newsletter mail', function (): void {
    config(['app.url' => 'https://api.example.test']);
    $subscriber = Subscriber::factory()->verified()->create();

    Notification::route('mail', $subscriber->email)
        ->notify(new ComposedEmailNotification(Email::factory()->create(), $subscriber));

    $headers = sentMessages()[0]->getHeaders();
    $address = $subscriber->oneClickUnsubscribeUrl();

    expect($address)->toBe("https://api.example.test/api/newsletter/unsubscribe/{$subscriber->id}/{$subscriber->unsubscribeSignature()}")
        ->and($headers->get('List-Unsubscribe')?->getBodyAsString())->toBe("<{$address}>")
        ->and($headers->get('List-Unsubscribe-Post')?->getBodyAsString())->toBe('List-Unsubscribe=One-Click');
});

it('leaves the headers off a test mail', function (): void {
    Notification::route('mail', 'admin@example.com')
        ->notify(new ComposedEmailNotification(Email::factory()->create(), isTest: true));

    expect(sentMessages()[0]->getHeaders()->has('List-Unsubscribe'))->toBeFalse();
});

it('links the footer of a newsletter mail to the unsubscribe page', function (): void {
    $subscriber = Subscriber::factory()->verified()->create();

    Notification::route('mail', $subscriber->email)
        ->notify(new ComposedEmailNotification(Email::factory()->create(), $subscriber));

    expect(sentMessages()[0]->getHtmlBody())->toContain(e($subscriber->unsubscribePageUrl()));
});

it('unsubscribes on a one-click POST without a session or a token against forgery', function (): void {
    $subscriber = Subscriber::factory()->verified()->create();

    $this->call('POST', $subscriber->oneClickUnsubscribeUrl(), ['List-Unsubscribe' => 'One-Click'])
        ->assertOk();

    expect($subscriber->fresh()->unsubscribed_at)->not->toBeNull();
});

it('answers a second unsubscribe the same and keeps the first moment', function (): void {
    $subscriber = Subscriber::factory()->unsubscribed()->create(['unsubscribed_at' => now()->subDay()]);
    $first = $subscriber->unsubscribed_at;

    $this->postJson($subscriber->oneClickUnsubscribeUrl())->assertOk();

    expect($subscriber->fresh()->unsubscribed_at?->equalTo($first))->toBeTrue();
});

it('changes nothing on a GET of the unsubscribe address', function (): void {
    $subscriber = Subscriber::factory()->verified()->create();

    $this->getJson($subscriber->oneClickUnsubscribeUrl())->assertMethodNotAllowed();

    expect($subscriber->fresh()->unsubscribed_at)->toBeNull();
});

it('refuses a changed signature or a changed subscriber', function (): void {
    $subscriber = Subscriber::factory()->verified()->create();
    $other = Subscriber::factory()->verified()->create();
    $signature = $subscriber->unsubscribeSignature();

    $this->postJson("/api/newsletter/unsubscribe/{$subscriber->id}/".str_repeat('0', 64))->assertNotFound();
    $this->postJson("/api/newsletter/unsubscribe/{$other->id}/{$signature}")->assertNotFound();
    $this->postJson("/api/newsletter/unsubscribe/999999/{$signature}")->assertNotFound();

    expect($subscriber->fresh()->unsubscribed_at)->toBeNull()
        ->and($other->fresh()->unsubscribed_at)->toBeNull();
});

it('signs with the application key, so a new key refuses old links', function (): void {
    $subscriber = Subscriber::factory()->verified()->create();
    $address = $subscriber->oneClickUnsubscribeUrl();

    config(['app.key' => 'base64:'.base64_encode(random_bytes(32))]);

    $this->postJson($address)->assertNotFound();
});

it('takes many one-click POSTs from one mailbox provider address', function (): void {
    $subscribers = Subscriber::factory()->verified()->count(80)->create();

    foreach ($subscribers as $subscriber) {
        $this->postJson($subscriber->oneClickUnsubscribeUrl())->assertOk();
    }

    expect(Subscriber::active()->count())->toBe(0);
});

it('lets a reader unsubscribe while someone posts wrong signatures for them', function (): void {
    $subscriber = Subscriber::factory()->verified()->create();

    foreach (range(1, 20) as $attempt) {
        $this->postJson("/api/newsletter/unsubscribe/{$subscriber->id}/wrong");
    }

    $this->postJson($subscriber->oneClickUnsubscribeUrl())->assertOk();
});

it('stops one IP address that keeps posting made-up links', function (): void {
    foreach (range(1, 600) as $attempt) {
        $this->postJson("/api/newsletter/unsubscribe/{$attempt}/made-up");
    }

    $this->postJson('/api/newsletter/unsubscribe/601/made-up')->assertTooManyRequests();
});
