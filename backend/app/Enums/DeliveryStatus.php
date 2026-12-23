<?php

declare(strict_types=1);

namespace App\Enums;

enum DeliveryStatus: string
{
    case Pending = 'pending';
    /** Claimed by a running delivery. Left behind when that process dies, and then settled as uncertain. */
    case Sending = 'sending';
    /** The mail server took the message. This does not say that it reached the inbox. */
    case Accepted = 'accepted';
    /** The mail server refused the message, or it never got that far. Safe to try again. */
    case Failed = 'failed';
    /** The connection broke while the message was handed over, so it may have been sent. Never repeated. */
    case Uncertain = 'uncertain';
    /** The reader unsubscribed, or was removed, before their turn came. */
    case Skipped = 'skipped';
}
