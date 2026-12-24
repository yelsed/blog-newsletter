<?php

declare(strict_types=1);

use App\Actions\Newsletter\SubscribeAction;
use App\Data\Newsletter\SubscribeData;
use App\Models\Subscriber;
use App\Notifications\VerifySubscriptionNotification;
use Illuminate\Notifications\ChannelManager;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Queue;
use Illuminate\Testing\TestResponse;
use Spatie\QueueableAction\ActionJob;

const SIGNUP_ANSWER = 'Thank you. If this address is new or not confirmed yet, a mail with a confirmation link is on its way. A new link can be sent once every 10 minutes.';

function signUp(string $email, ?string $name = null): TestResponse
{
    return test()->postJson('/api/newsletter/subscribe', array_filter(['email' => $email, 'name' => $name]));
}

beforeEach(function (): void {
    Notification::fake();
});

it('answers the same for a new, waiting, confirmed and unsubscribed address', function (): void {
    Subscriber::factory()->create(['email' => 'waiting@example.com']);
    Subscriber::factory()->verified()->create(['email' => 'confirmed@example.com']);
    Subscriber::factory()->unsubscribed()->create(['email' => 'gone@example.com']);

    foreach (['new@example.com', 'waiting@example.com', 'confirmed@example.com', 'gone@example.com', '  Confirmed@Example.COM '] as $email) {
        signUp($email)->assertAccepted()->assertExactJson(['resend_after_minutes' => 10, 'message' => SIGNUP_ANSWER]);
    }

    expect(Subscriber::count())->toBe(4);
});

it('saves a new address in lower case with a confirmation mail', function (): void {
    signUp('  Reader@Example.COM  ', 'Reader');

    $subscriber = Subscriber::sole();

    expect($subscriber->email)->toBe('reader@example.com')
        ->and($subscriber->name)->toBe('Reader')
        ->and($subscriber->email_verified_at)->toBeNull()
        ->and($subscriber->confirmation_sent_at)->not->toBeNull();

    Notification::assertSentOnDemandTimes(VerifySubscriptionNotification::class, 1);
});

it('sends a waiting address a new link, and the old link stops working', function (): void {
    signUp('reader@example.com');
    $firstHash = Subscriber::sole()->confirmation_token_hash;

    $this->travel(11)->minutes();
    signUp('reader@example.com');

    expect(Subscriber::sole()->confirmation_token_hash)->not->toBe($firstHash);
    Notification::assertSentOnDemandTimes(VerifySubscriptionNotification::class, 2);
});

it('sends a confirmed address nothing', function (): void {
    Subscriber::factory()->verified()->create(['email' => 'reader@example.com']);

    signUp('reader@example.com');

    Notification::assertNothingSent();
});

it('sends at most one confirmation mail per address per 10 minutes', function (): void {
    signUp('reader@example.com');
    $this->travel(9)->minutes();
    signUp('reader@example.com');

    Notification::assertSentOnDemandTimes(VerifySubscriptionNotification::class, 1);

    $this->travel(2)->minutes();
    signUp('reader@example.com');

    Notification::assertSentOnDemandTimes(VerifySubscriptionNotification::class, 2);
});

it('keeps an unsubscribed address unsubscribed until it confirms', function (): void {
    Subscriber::factory()->unsubscribed()->create(['email' => 'reader@example.com']);

    signUp('reader@example.com');

    expect(Subscriber::active()->count())->toBe(0);
    Notification::assertSentOnDemandTimes(VerifySubscriptionNotification::class, 1);
});

it('does not let a signup change the name of an address on the list', function (): void {
    Subscriber::factory()->create(['email' => 'reader@example.com', 'name' => 'Reader']);

    signUp('reader@example.com', 'Somebody else');

    expect(Subscriber::sole()->name)->toBe('Reader');
});

it('puts the link to the confirm page with the token in the mail', function (): void {
    signUp('reader@example.com');

    Notification::assertSentOnDemand(VerifySubscriptionNotification::class, function (VerifySubscriptionNotification $notification): bool {
        $view = $notification->toMail(new stdClass)->viewData;
        $token = str($view['verificationUrl'])->after('token=')->toString();

        return str_starts_with($view['verificationUrl'], config('app.frontend_url').'/newsletter/verify?token=')
            && Subscriber::sole()->confirmation_token_hash === hash('sha256', $token);
    });
});

it('rejects an invalid email format', function (): void {
    signUp('not-an-email')->assertUnprocessable()->assertJsonValidationErrors('email');
});

it('rejects a missing email', function (): void {
    $this->postJson('/api/newsletter/subscribe', [])->assertUnprocessable()->assertJsonValidationErrors('email');
});

it('answers before the work is done, from a job on the queue', function (): void {
    Queue::fake();

    signUp('reader@example.com')->assertAccepted();

    expect(Subscriber::count())->toBe(0);
    Queue::assertPushed(ActionJob::class);
});

it('keeps the earlier link working when a new one could not be sent', function (): void {
    $subscriber = Subscriber::factory()->create(['email' => 'reader@example.com']);
    $token = $subscriber->issueConfirmationToken();
    Notification::swap(new ChannelManager(app()));
    config(['mail.default' => 'not-configured']);

    expect(fn () => app(SubscribeAction::class)->execute(new SubscribeData('reader@example.com'), 'nl'))
        ->toThrow(InvalidArgumentException::class);

    expect($subscriber->fresh()->confirmation_token_hash)->toBe(hash('sha256', $token));
});

it('leaves the address free to try again when the mail could not be sent', function (): void {
    Notification::swap(new ChannelManager(app()));
    config(['mail.default' => 'not-configured']);

    expect(fn () => app(SubscribeAction::class)->execute(new SubscribeData('reader@example.com'), 'nl'))
        ->toThrow(InvalidArgumentException::class);

    Notification::fake();
    signUp('reader@example.com');

    Notification::assertSentOnDemandTimes(VerifySubscriptionNotification::class, 1);
});
