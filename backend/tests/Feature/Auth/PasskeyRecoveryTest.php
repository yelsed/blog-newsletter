<?php

declare(strict_types=1);

use App\Models\User;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Str;

function giveCredential(User $user): void
{
    $user->makeWebAuthnCredential([
        'id' => Str::random(22),
        'user_id' => Str::uuid()->toString(),
        'counter' => 0,
        'rp_id' => 'localhost',
        'origin' => 'http://localhost',
        'aaguid' => Str::uuid()->toString(),
        'attestation_format' => 'none',
        'public_key' => 'key',
    ])->save();
}

it('P1: gives a one-time link and with --revoke removes the lost passkey and ends every session', function (): void {
    $admin = adminUser();
    giveCredential($admin);
    Cache::put('passkey:enroll:lost-device', $admin->id, now()->addMinutes(10));

    // Every request below carries only the session cookie of the lost device.
    $signedIn = $this->withHeader('Origin', 'http://localhost')->postJson('/api/auth/enroll/lost-device')->assertOk();
    $sessionName = (string) config('session.cookie');
    $this->withCredentials()->withCookie($sessionName, (string) $signedIn->getCookie($sessionName)?->getValue());
    $this->app['auth']->forgetGuards();
    $this->getJson('/api/admin/emails')->assertOk();

    expect(Artisan::call('admin:enroll-passkey', ['email' => $admin->email, '--revoke' => true]))->toBe(0);
    preg_match('/token=(\w+)/', Artisan::output(), $found);

    expect($admin->webAuthnCredentials()->count())->toBe(0);
    $this->app['auth']->forgetGuards();
    $this->getJson('/api/admin/emails')->assertUnauthorized();

    $this->postJson("/api/auth/enroll/{$found[1]}")->assertOk();
    $this->postJson("/api/auth/enroll/{$found[1]}")->assertNotFound();
});

it('keeps the passkeys without --revoke', function (): void {
    $admin = adminUser();
    giveCredential($admin);

    $this->artisan('admin:enroll-passkey', ['email' => $admin->email])->assertSuccessful();

    expect($admin->webAuthnCredentials()->count())->toBe(1);
});

it('P2: gives no link for someone who is not an admin', function (): void {
    $user = User::factory()->create();

    $this->artisan('admin:enroll-passkey', ['email' => $user->email])->assertFailed();
    $this->artisan('admin:enroll-passkey', ['email' => 'nobody@example.test'])->assertFailed();
});

it('limits guessing at enrollment links', function (): void {
    foreach (range(1, 10) as $attempt) {
        $this->postJson("/api/auth/enroll/guess{$attempt}")->assertNotFound();
    }

    $this->postJson('/api/auth/enroll/guess11')->assertTooManyRequests();
});
