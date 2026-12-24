<?php

declare(strict_types=1);

use App\Actions\Admin\RetryFailedDeliveriesAction;
use App\Actions\Admin\SendEmailAction;
use App\Enums\DeliveryStatus;
use App\Models\Email;
use App\Models\EmailDelivery;
use App\Models\Subscriber;
use App\Notifications\DeliveryProblemNotification;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Notification;
use Symfony\Component\Mailer\Exception\TransportException;
use Symfony\Component\Mailer\Exception\UnexpectedResponseException;
use Tests\Support\ScriptedTransport;

beforeEach(function (): void {
    $this->transport = new ScriptedTransport;
    Mail::extend('scripted', fn (): ScriptedTransport => $this->transport);
    config(['mail.default' => 'scripted', 'mail.mailers.scripted' => ['transport' => 'scripted'], 'newsletter.admin.email' => 'admin@example.test']);

    Subscriber::factory()->verified()->count(3)->sequence(
        ['email' => 'one@example.test'], ['email' => 'two@example.test'], ['email' => 'three@example.test'],
    )->create();
    $this->email = Email::factory()->create();
    app(SendEmailAction::class)->execute($this->email, 1);
});

function deliveryStatusOf(string $address): DeliveryStatus
{
    return EmailDelivery::whereRelation('subscriber', 'email', $address)->firstOrFail()->status;
}

it('D3: mails every recipient once, over several batches', function (): void {
    config(['newsletter.delivery.batch_size' => 2]);

    $this->artisan('newsletter:deliver')->assertSuccessful();
    expect($this->transport->mailed)->toHaveCount(2)
        ->and($this->email->fresh()->delivery_finished_at)->toBeNull();

    $this->artisan('newsletter:deliver');
    $this->artisan('newsletter:deliver');

    expect($this->transport->mailed)->toBe(['one@example.test', 'two@example.test', 'three@example.test'])
        ->and($this->email->deliveryCounts()['accepted'])->toBe(3)
        ->and($this->email->fresh()->delivery_finished_at)->not->toBeNull();
});

it('D4: goes on after a run that died halfway, and settles the interrupted mail as uncertain', function (): void {
    // What a killed process leaves: the first row settled, the second claimed, the third untouched.
    EmailDelivery::query()->orderBy('id')->firstOrFail()->update(['status' => DeliveryStatus::Accepted]);
    EmailDelivery::query()->orderBy('id')->skip(1)->firstOrFail()->update(['status' => DeliveryStatus::Sending, 'attempted_at' => now()]);

    $this->artisan('newsletter:deliver');
    expect($this->transport->mailed)->toBe(['three@example.test'])
        ->and(deliveryStatusOf('two@example.test'))->toBe(DeliveryStatus::Sending)
        ->and($this->email->fresh()->delivery_finished_at)->toBeNull();

    $this->travel(6)->minutes();
    $this->artisan('newsletter:deliver');

    expect(deliveryStatusOf('two@example.test'))->toBe(DeliveryStatus::Uncertain)
        ->and($this->transport->mailed)->not->toContain('one@example.test', 'two@example.test');
});

it('D5: a second run that starts during the first mails nobody twice', function (): void {
    $started = false;
    $this->transport->before = function () use (&$started): void {
        if (! $started) {
            $started = true;
            $this->artisan('newsletter:deliver');
        }
    };

    $this->artisan('newsletter:deliver');

    expect($this->transport->mailed)->toHaveCount(3)
        ->and(array_unique($this->transport->mailed))->toHaveCount(3);
});

it('D6: skips someone who unsubscribes while the email goes out', function (): void {
    $this->transport->before = function (string $address): void {
        if ($address === 'one@example.test') {
            Subscriber::firstWhere('email', 'three@example.test')?->update(['unsubscribed_at' => now()]);
        }
    };

    $this->artisan('newsletter:deliver');

    expect($this->transport->mailed)->toBe(['one@example.test', 'two@example.test'])
        ->and(deliveryStatusOf('three@example.test'))->toBe(DeliveryStatus::Skipped);
});

it('D7: tells refused from uncertain, tells the admin, and retries only the refused mail', function (): void {
    $this->transport->before = function (string $address): void {
        match ($address) {
            'one@example.test' => throw new UnexpectedResponseException('Expected response code "250" but got code "550".', 550),
            'two@example.test' => throw new TransportException('Connection timed out.'),
            default => null,
        };
    };

    $this->artisan('newsletter:deliver');

    expect(deliveryStatusOf('one@example.test'))->toBe(DeliveryStatus::Failed)
        ->and(deliveryStatusOf('two@example.test'))->toBe(DeliveryStatus::Uncertain)
        ->and($this->transport->mailed)->toBe(['three@example.test', 'admin@example.test']);

    $this->transport->before = null;
    $this->transport->mailed = [];
    $this->actingAs(adminUser())
        ->postJson("/api/admin/emails/{$this->email->id}/retry-failed")
        ->assertSuccessful()
        ->assertJsonPath('deliveries.pending', 1)
        ->assertJsonPath('deliveries.uncertain', 1);
    $this->artisan('newsletter:deliver');

    expect($this->transport->mailed)->not->toContain('two@example.test')
        ->and($this->transport->mailed)->toContain('one@example.test');
});

it('says nothing to the admin when every mail was accepted', function (): void {
    Notification::fake();

    $this->artisan('newsletter:deliver');

    Notification::assertNotSentTo(Notification::route('mail', 'admin@example.test'), DeliveryProblemNotification::class);
});

it('D8: keeps every mail pending while the mail server cannot be reached', function (): void {
    config(['mail.default' => 'smtp', 'mail.mailers.smtp.host' => '127.0.0.1', 'mail.mailers.smtp.port' => 1]);

    $this->artisan('newsletter:deliver')->assertFailed();

    expect($this->email->deliveryCounts()['pending'])->toBe(3);
});

it('runs the delivery every minute', function (): void {
    $this->artisan('schedule:list')->expectsOutputToContain('newsletter:deliver')->assertSuccessful();
});

it('goes on with a retried mail when the retry worked from an email read before the delivery finished', function (): void {
    EmailDelivery::query()->update(['status' => DeliveryStatus::Failed]);
    $readEarlier = $this->email->fresh();
    $this->artisan('newsletter:deliver');
    expect($this->email->fresh()->delivery_finished_at)->not->toBeNull();
    $this->transport->mailed = [];

    app(RetryFailedDeliveriesAction::class)->execute($readEarlier);
    $this->artisan('newsletter:deliver');

    expect($this->transport->mailed)->toHaveCount(3)
        ->and($this->email->deliveryCounts()['pending'])->toBe(0);
});
