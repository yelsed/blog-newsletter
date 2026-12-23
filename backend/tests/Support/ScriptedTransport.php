<?php

declare(strict_types=1);

namespace Tests\Support;

use Closure;
use Symfony\Component\Mailer\SentMessage;
use Symfony\Component\Mailer\Transport\AbstractTransport;

/** A mail server for tests: keeps who was mailed, and lets a test break the handover per address. */
class ScriptedTransport extends AbstractTransport
{
    /** @var list<string> */
    public array $mailed = [];

    /** @var (Closure(string): void)|null runs before a message counts as mailed */
    public ?Closure $before = null;

    protected function doSend(SentMessage $message): void
    {
        $address = $message->getEnvelope()->getRecipients()[0]->getAddress();
        if ($this->before !== null) {
            ($this->before)($address);
        }
        $this->mailed[] = $address;
    }

    public function __toString(): string
    {
        return 'scripted://';
    }
}
