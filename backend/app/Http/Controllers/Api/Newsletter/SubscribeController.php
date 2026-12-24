<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\Newsletter;

use App\Actions\Newsletter\SubscribeAction;
use App\Data\Newsletter\SubscribeData;
use App\Http\Controllers\Controller;
use App\Http\Requests\Newsletter\SubscribeRequest;
use Illuminate\Http\JsonResponse;

class SubscribeController extends Controller
{
    public function __invoke(SubscribeRequest $request, SubscribeAction $action): JsonResponse
    {
        $action->onQueue()->execute(SubscribeData::from($request->validated()), app()->getLocale());

        $resendAfterMinutes = (int) config('newsletter.confirmation.resend_after_minutes');

        return response()->json([
            'resend_after_minutes' => $resendAfterMinutes,
            'message' => __('newsletter.subscribed', ['minutes' => $resendAfterMinutes]),
        ], 202);
    }
}
