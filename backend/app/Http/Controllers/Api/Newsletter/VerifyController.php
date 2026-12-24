<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\Newsletter;

use App\Actions\Newsletter\VerifySubscriberAction;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;

class VerifyController extends Controller
{
    /** Every outcome is an answer for the page, never subscriber data. */
    public function __invoke(string $token, VerifySubscriberAction $action): JsonResponse
    {
        $outcome = $action->execute($token);
        $lifetimeDays = (int) config('newsletter.confirmation.lifetime_days');

        return response()->json([
            'outcome' => $outcome->value,
            'lifetime_days' => $lifetimeDays,
            'message' => __('newsletter.confirmation.'.$outcome->value, ['days' => $lifetimeDays]),
        ]);
    }
}
