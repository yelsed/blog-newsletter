<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\Newsletter;

use App\Actions\Newsletter\UnsubscribeAction;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;

class UnsubscribeController extends Controller
{
    /** Takes the one-click POST of a mailbox provider as well as the button on the unsubscribe page. */
    public function __invoke(string $subscriber, string $signature, UnsubscribeAction $action): JsonResponse
    {
        abort_unless($action->execute($subscriber, $signature), 404);

        return response()->json([
            'message' => __('newsletter.unsubscribed'),
        ]);
    }
}
