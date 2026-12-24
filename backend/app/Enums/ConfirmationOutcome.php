<?php

declare(strict_types=1);

namespace App\Enums;

enum ConfirmationOutcome: string
{
    case Confirmed = 'confirmed';
    case Used = 'used';
    case Expired = 'expired';
    case Unknown = 'unknown';
}
