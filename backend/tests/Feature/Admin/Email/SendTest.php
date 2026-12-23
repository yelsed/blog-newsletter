<?php

declare(strict_types=1);

use App\Actions\Admin\SendEmailAction;
use App\Enums\EmailStatus;
use App\Enums\SendOutcome;
use App\Models\Email;
use App\Models\EmailDelivery;
use App\Models\Subscriber;

beforeEach(function (): void {
    $this->admin = adminUser();
});

it('D1: records one pending delivery per active subscriber and marks the email sent', function (): void {
    $active = Subscriber::factory()->verified()->count(3)->create();
    Subscriber::factory()->count(2)->create();
    Subscriber::factory()->unsubscribed()->create();
    $email = Email::factory()->create();

    $this->actingAs($this->admin)
        ->postJson("/api/admin/emails/{$email->id}/send", ['revision' => 1])
        ->assertAccepted();

    expect(EmailDelivery::pluck('subscriber_id')->all())->toEqualCanonicalizing($active->modelKeys())
        ->and($email->fresh()->status)->toBe(EmailStatus::Sent)
        ->and($email->fresh()->sent_at)->not->toBeNull();

    $this->getJson("/api/admin/emails/{$email->id}")
        ->assertOk()
        ->assertJsonPath('deliveries.pending', 3)
        ->assertJsonPath('deliveries.accepted', 0);
});

it('refuses to send an already-sent email', function (): void {
    Subscriber::factory()->verified()->create();
    $email = Email::factory()->sent()->create();

    $this->actingAs($this->admin)
        ->postJson("/api/admin/emails/{$email->id}/send", ['revision' => 1])
        ->assertStatus(409);

    expect(EmailDelivery::count())->toBe(0);
});

it('D2: records the recipients once when the send runs twice', function (): void {
    Subscriber::factory()->verified()->count(3)->create();
    $email = Email::factory()->create();

    expect(app(SendEmailAction::class)->execute($email, 1))->toBe(SendOutcome::Queued)
        ->and(app(SendEmailAction::class)->execute($email, 1))->toBe(SendOutcome::AlreadySent)
        ->and(EmailDelivery::count())->toBe(3);
});

it('R1: refuses a revision that is not the saved one, for a send and for a test', function (): void {
    Subscriber::factory()->verified()->create();
    $email = Email::factory()->create();

    $this->actingAs($this->admin)
        ->putJson("/api/admin/emails/{$email->id}", ['subject' => 'Changed', 'blocks' => [['type' => 'text', 'body' => 'new', 'align' => 'left']]])
        ->assertOk()
        ->assertJsonPath('revision', 2);

    $this->postJson("/api/admin/emails/{$email->id}/send", ['revision' => 1])->assertStatus(409);
    $this->postJson("/api/admin/emails/{$email->id}/send-test", ['revision' => 1])->assertStatus(409);
    $this->postJson("/api/admin/emails/{$email->id}/send")->assertJsonValidationErrors('revision');
    expect($email->fresh()->status)->toBe(EmailStatus::Draft)
        ->and(EmailDelivery::count())->toBe(0);

    $this->postJson("/api/admin/emails/{$email->id}/send", ['revision' => 2])->assertAccepted();
});

it('keeps the draft when nobody has confirmed yet', function (): void {
    Subscriber::factory()->create();
    $email = Email::factory()->create();

    $this->actingAs($this->admin)
        ->postJson("/api/admin/emails/{$email->id}/send", ['revision' => 1])
        ->assertUnprocessable();

    expect($email->fresh()->status)->toBe(EmailStatus::Draft);
});

it('keeps a sent email, because it holds who got it', function (): void {
    $email = Email::factory()->sent()->create();

    $this->actingAs($this->admin)->deleteJson("/api/admin/emails/{$email->id}")->assertStatus(409);

    expect($email->fresh())->not->toBeNull();
});
