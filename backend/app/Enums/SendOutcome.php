<?php

declare(strict_types=1);

namespace App\Enums;

enum SendOutcome
{
    case Queued;
    case AlreadySent;
    case StaleRevision;
    case NoRecipients;
}
