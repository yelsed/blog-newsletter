<?php

declare(strict_types=1);

namespace App\Actions\Admin;

use App\Data\Admin\EmailData;

class RenderEmailHtmlAction
{
    public function execute(EmailData $data, ?string $unsubscribeUrl = null): string
    {
        $blocks = array_map(
            static fn ($block): array => $block->toArray(),
            $data->blocks,
        );

        return (string) view('emails.composed-email', [
            'subject' => $data->subject,
            'blocks' => $blocks,
            'unsubscribeUrl' => $unsubscribeUrl ?? '#preview',
            ...self::surroundingLines(),
        ])->render();
    }

    /** @return array<string, string> the lines around a letter, always in the language of the letter */
    public static function surroundingLines(): array
    {
        $language = (string) config('newsletter.letter_language');

        return [
            'reason' => (string) __('newsletter.letter.reason', [], $language),
            'unsubscribeLabel' => (string) __('newsletter.letter.unsubscribe', [], $language),
            'privacyLabel' => (string) __('newsletter.privacy', [], $language),
        ];
    }
}
