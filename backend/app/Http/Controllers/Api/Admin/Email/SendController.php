<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\Admin\Email;

use App\Actions\Admin\SendEmailAction;
use App\Enums\SendOutcome;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\Email\SendEmailRequest;
use App\Models\Email;
use Illuminate\Http\JsonResponse;

class SendController extends Controller
{
    public function __invoke(SendEmailRequest $request, Email $email, SendEmailAction $action): JsonResponse
    {
        [$message, $status] = match ($action->execute($email, $request->integer('revision'))) {
            SendOutcome::Queued => [__('admin.email.send_queued'), 202],
            SendOutcome::AlreadySent => [__('admin.email.already_sent'), 409],
            SendOutcome::StaleRevision => [__('admin.email.stale_revision'), 409],
            SendOutcome::NoRecipients => [__('admin.email.no_recipients'), 422],
        };

        return response()->json(['message' => $message], $status);
    }
}
