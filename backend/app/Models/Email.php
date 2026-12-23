<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\DeliveryStatus;
use App\Enums\EmailStatus;
use Carbon\CarbonImmutable;
use Database\Factories\EmailFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property int $id
 * @property int|null $user_id
 * @property string $subject
 * @property array<int, array<string, mixed>> $blocks
 * @property EmailStatus $status
 * @property CarbonImmutable|null $sent_at
 * @property int $revision
 * @property CarbonImmutable|null $delivery_finished_at
 * @property CarbonImmutable $created_at
 * @property CarbonImmutable $updated_at
 * @property-read User|null $author
 */
#[Fillable(['user_id', 'subject', 'blocks', 'status', 'sent_at', 'revision', 'delivery_finished_at'])]
class Email extends Model
{
    /** @use HasFactory<EmailFactory> */
    use HasFactory;

    /** @var array<string, mixed> */
    protected $attributes = ['revision' => 1];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'blocks' => 'array',
            'status' => EmailStatus::class,
            'sent_at' => 'immutable_datetime',
            'revision' => 'integer',
            'delivery_finished_at' => 'immutable_datetime',
            'created_at' => 'immutable_datetime',
            'updated_at' => 'immutable_datetime',
        ];
    }

    /** @return BelongsTo<User, $this> */
    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    /** @return HasMany<EmailDelivery, $this> */
    public function deliveries(): HasMany
    {
        return $this->hasMany(EmailDelivery::class);
    }

    /** @return array<string, int> every status, also the ones that do not occur */
    public function deliveryCounts(): array
    {
        $found = $this->deliveries()->toBase()->pluck('status')->countBy();

        $counts = [];
        foreach (DeliveryStatus::cases() as $status) {
            $counts[$status->value] = (int) ($found[$status->value] ?? 0);
        }

        return $counts;
    }

    /** @param Builder<self> $query */
    public function scopeDrafts(Builder $query): void
    {
        $query->where('status', EmailStatus::Draft);
    }

    /** @param Builder<self> $query */
    public function scopeSent(Builder $query): void
    {
        $query->where('status', EmailStatus::Sent);
    }
}
