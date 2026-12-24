<?php

declare(strict_types=1);

namespace App\Models;

use Carbon\CarbonImmutable;
use Database\Factories\SubscriberFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Prunable;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * @use HasFactory<SubscriberFactory>
 *
 * @property int $id
 * @property string $email
 * @property string|null $name
 * @property CarbonImmutable|null $email_verified_at
 * @property string|null $confirmation_token_hash
 * @property CarbonImmutable|null $confirmation_sent_at
 * @property CarbonImmutable|null $subscribed_at
 * @property CarbonImmutable|null $unsubscribed_at
 * @property CarbonImmutable $created_at
 * @property CarbonImmutable $updated_at
 */
#[Fillable(['email', 'name', 'email_verified_at', 'unsubscribed_at'])]
#[Hidden(['confirmation_token_hash'])]
class Subscriber extends Model
{
    /** @use HasFactory<SubscriberFactory> */
    use HasFactory, Prunable;

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'immutable_datetime',
            'confirmation_sent_at' => 'immutable_datetime',
            'subscribed_at' => 'immutable_datetime',
            'unsubscribed_at' => 'immutable_datetime',
        ];
    }

    protected static function booted(): void
    {
        static::creating(function (Subscriber $subscriber): void {
            $subscriber->subscribed_at = CarbonImmutable::now();
        });

        static::deleting(function (Subscriber $subscriber): void {
            // A mail server often repeats the address in its refusal, and a failed signup keeps it in its job.
            EmailDelivery::query()->where('subscriber_id', $subscriber->id)->update(['error' => null]);
            DB::table('failed_jobs')->whereLike('payload', '%'.$subscriber->email.'%')->delete();
        });
    }

    /** @param Builder<self> $query */
    public function scopeVerified(Builder $query): void
    {
        $query->whereNotNull('email_verified_at');
    }

    /** @param Builder<self> $query */
    public function scopeActive(Builder $query): void
    {
        $query->whereNotNull('email_verified_at')
            ->whereNull('unsubscribed_at');
    }

    /**
     * Whom the privacy page promises to forget: addresses that never confirmed, and those that left long ago.
     *
     * @return Builder<self>
     */
    public function prunable(): Builder
    {
        $now = CarbonImmutable::now();
        $unconfirmedBefore = $now->subDays((int) config('newsletter.retention.unconfirmed_days'));
        $unsubscribedBefore = $now->subDays((int) config('newsletter.retention.unsubscribed_days'));

        return self::query()
            // A new confirmation link means that somebody is coming back, so its term counts again.
            ->where(fn (Builder $query) => $query->whereNull('confirmation_sent_at')->orWhere('confirmation_sent_at', '<', $unconfirmedBefore))
            ->where(fn (Builder $query) => $query
                ->where(fn (Builder $waiting) => $waiting->whereNull('email_verified_at')->where('created_at', '<', $unconfirmedBefore))
                ->orWhere('unsubscribed_at', '<', $unsubscribedBefore));
    }

    public function isActive(): bool
    {
        return $this->email_verified_at !== null && $this->unsubscribed_at === null;
    }

    /**
     * Replaces any earlier confirmation link. Only the hash is kept, so the plain token exists only in the mail.
     */
    public function issueConfirmationToken(): string
    {
        $token = Str::random(64);

        $this->confirmation_token_hash = hash('sha256', $token);
        $this->confirmation_sent_at = CarbonImmutable::now();
        $this->save();

        return $token;
    }

    public function confirmationPageUrl(string $token): string
    {
        return config('app.frontend_url').'/newsletter/verify?token='.$token;
    }

    /**
     * Nothing is stored for an unsubscribe link: it is checked by signing the ID again. A new application key
     * therefore refuses every link sent before it.
     */
    public function unsubscribeSignature(): string
    {
        return self::signatureFor((string) $this->id);
    }

    public static function signatureFor(string $id): string
    {
        return hash_hmac('sha256', 'unsubscribe:'.$id, (string) config('app.key'));
    }

    /** The page a reader opens from the footer of a mail, which asks before it unsubscribes. */
    public function unsubscribePageUrl(): string
    {
        return config('app.frontend_url').'/newsletter/unsubscribe?'.http_build_query([
            'subscriber' => $this->id,
            'signature' => $this->unsubscribeSignature(),
        ]);
    }

    /**
     * The address in the List-Unsubscribe header, which a mailbox provider posts to directly. It starts from
     * APP_URL rather than the current request, so a queued worker writes the same public HTTPS origin.
     */
    public function oneClickUnsubscribeUrl(): string
    {
        return rtrim((string) config('app.url'), '/').route('newsletter.unsubscribe', [
            'subscriber' => $this->id,
            'signature' => $this->unsubscribeSignature(),
        ], absolute: false);
    }
}
