<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\Admin\Email;

use App\Actions\Admin\RenderEmailHtmlAction;
use App\Data\Admin\Blocks\BlockDataFactory;
use App\Data\Admin\EmailData;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\Email\PreviewEmailRequest;
use Illuminate\Http\JsonResponse;

class PreviewController extends Controller
{
    public function __invoke(PreviewEmailRequest $request, RenderEmailHtmlAction $render): JsonResponse
    {
        /** @var array{subject?: string|null, blocks?: array<int, array<string, mixed>>} $validated */
        $validated = $request->validated();

        $data = new EmailData(
            subject: (string) ($validated['subject'] ?? ''),
            blocks: array_values(array_map(
                static fn (array $payload) => BlockDataFactory::fromArray(self::completeForPreview($payload)),
                $validated['blocks'] ?? [],
            )),
        );

        return response()->json([
            'html' => $render->execute($data),
        ]);
    }

    /**
     * A block in the composer is often half filled in. Empty fields get a blank value so the
     * block still renders, and a link that is not a web or mail address is left out.
     *
     * @param  array<string, mixed>  $payload
     * @return array<string, mixed>
     */
    private static function completeForPreview(array $payload): array
    {
        $blanks = match ($payload['type'] ?? null) {
            'text' => ['body' => ''],
            'link', 'button' => ['label' => '', 'href' => ''],
            'list' => ['items' => []],
            'image', 'gif' => ['path' => '', 'alt' => ''],
            default => [],
        };

        $payload = array_merge($blanks, array_filter($payload, static fn (mixed $value): bool => $value !== null));

        if (isset($payload['items']) && is_array($payload['items'])) {
            $payload['items'] = array_map(static fn (mixed $item): string => (string) $item, $payload['items']);
        }

        if (isset($payload['href']) && ! preg_match('#^(https?://|mailto:)#i', (string) $payload['href'])) {
            $payload['href'] = $payload['type'] === 'image' ? null : '';
        }

        return $payload;
    }
}
