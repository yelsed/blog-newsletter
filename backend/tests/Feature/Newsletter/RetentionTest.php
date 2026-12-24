<?php

declare(strict_types=1);

use App\Actions\Admin\SendEmailAction;
use App\Models\Email;
use App\Models\EmailDelivery;
use App\Models\Subscriber;
use Illuminate\Support\Facades\DB;

it('G1: forgets who never confirmed after 30 days and who left after a year, and keeps everyone else', function (): void {
    Subscriber::factory()->create(['email' => 'never@example.test', 'created_at' => now()->subDays(31)]);
    Subscriber::factory()->create(['email' => 'waiting@example.test', 'created_at' => now()->subDays(29)]);
    Subscriber::factory()->create(['email' => 'left@example.test', 'email_verified_at' => now()->subDays(500), 'unsubscribed_at' => now()->subDays(366), 'created_at' => now()->subDays(500)]);
    Subscriber::factory()->create(['email' => 'just-left@example.test', 'email_verified_at' => now()->subDays(500), 'unsubscribed_at' => now()->subDays(300), 'created_at' => now()->subDays(500)]);
    Subscriber::factory()->create(['email' => 'reader@example.test', 'email_verified_at' => now()->subDays(500), 'created_at' => now()->subDays(500)]);
    Subscriber::factory()->create(['email' => 'back@example.test', 'created_at' => now()->subDays(60)])
        ->forceFill(['confirmation_sent_at' => now()->subDay()])->save();

    $this->artisan('model:prune', ['--model' => [Subscriber::class]])->assertSuccessful();

    expect(Subscriber::pluck('email')->all())->toEqualCanonicalizing([
        'waiting@example.test', 'just-left@example.test', 'reader@example.test', 'back@example.test',
    ]);
});

it('G2: removes a reader on request and keeps the count of the letters without them', function (): void {
    Subscriber::factory()->verified()->create(['email' => 'reader@example.test']);
    app(SendEmailAction::class)->execute(Email::factory()->create(), 1);
    EmailDelivery::query()->update(['error' => '550 <reader@example.test> user unknown']);
    DB::table('failed_jobs')->insert(['uuid' => 'one', 'connection' => 'redis', 'queue' => 'default', 'payload' => '{"email":"reader@example.test"}', 'exception' => 'x']);

    $this->artisan('newsletter:forget', ['email' => 'Reader@example.test'])->assertSuccessful();
    $this->artisan('newsletter:forget', ['email' => 'reader@example.test'])->assertFailed();

    expect(Subscriber::count())->toBe(0)
        ->and(EmailDelivery::sole()->subscriber_id)->toBeNull()
        ->and(EmailDelivery::sole()->error)->toBeNull()
        ->and(DB::table('failed_jobs')->count())->toBe(0);
});

it('forgets every day', function (): void {
    $this->artisan('schedule:list')->expectsOutputToContain('model:prune')->assertSuccessful();
});
