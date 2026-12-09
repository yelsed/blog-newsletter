<?php

declare(strict_types=1);

use App\Models\Subscriber;

it('confirms a waiting subscriber once', function (): void {
    $subscriber = Subscriber::factory()->create();
    $token = $subscriber->issueConfirmationToken();

    $this->postJson("/api/newsletter/verify/{$token}")
        ->assertOk()
        ->assertExactJson(['outcome' => 'confirmed', 'lifetime_days' => 7, 'message' => 'Your address is confirmed. The next letter comes to you.']);

    expect($subscriber->fresh()->email_verified_at)->not->toBeNull();

    $this->postJson("/api/newsletter/verify/{$token}")
        ->assertOk()
        ->assertJsonPath('outcome', 'used');
});

it('keeps only a hash of the confirmation token', function (): void {
    $subscriber = Subscriber::factory()->create();
    $token = $subscriber->issueConfirmationToken();

    expect($subscriber->fresh()->confirmation_token_hash)->toBe(hash('sha256', $token))
        ->and($subscriber->toArray())->not->toHaveKey('confirmation_token_hash');
});

it('refuses a link older than 7 days', function (): void {
    $subscriber = Subscriber::factory()->create();
    $token = $subscriber->issueConfirmationToken();

    $this->travel(7)->days();
    $this->travel(1)->minutes();

    $this->postJson("/api/newsletter/verify/{$token}")
        ->assertOk()
        ->assertJsonPath('outcome', 'expired');

    expect($subscriber->fresh()->email_verified_at)->toBeNull();
});

it('answers an unknown link without subscriber data', function (): void {
    $this->postJson('/api/newsletter/verify/'.str_repeat('a', 64))
        ->assertOk()
        ->assertExactJson(['outcome' => 'unknown', 'lifetime_days' => 7, 'message' => 'This link is not known. Sign up again on the homepage for a new one.']);
});

it('makes an unsubscribed address active again only when it confirms', function (): void {
    $subscriber = Subscriber::factory()->unsubscribed()->create(['email_verified_at' => now()->subMonth()]);
    $this->travel(1)->minutes();
    $token = $subscriber->issueConfirmationToken();

    expect(Subscriber::active()->count())->toBe(0);

    $this->postJson("/api/newsletter/verify/{$token}")->assertJsonPath('outcome', 'confirmed');

    expect($subscriber->fresh()->unsubscribed_at)->toBeNull()
        ->and(Subscriber::active()->count())->toBe(1);
});

it('limits how often one address opens links', function (): void {
    foreach (range(1, 60) as $attempt) {
        $this->postJson('/api/newsletter/verify/unknown-token')->assertOk();
    }

    $this->postJson('/api/newsletter/verify/unknown-token')->assertTooManyRequests();
});

it('confirms nothing when the link is only opened', function (): void {
    $subscriber = Subscriber::factory()->create();
    $token = $subscriber->issueConfirmationToken();

    $this->getJson("/api/newsletter/verify/{$token}")->assertMethodNotAllowed();

    expect($subscriber->fresh()->email_verified_at)->toBeNull();
});
