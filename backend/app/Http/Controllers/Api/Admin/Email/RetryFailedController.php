<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\Admin\Email;

use App\Actions\Admin\RetryFailedDeliveriesAction;
use App\Data\Admin\EmailData;
use App\Http\Controllers\Controller;
use App\Models\Email;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class RetryFailedController extends Controller
{
    public function __invoke(Request $request, Email $email, RetryFailedDeliveriesAction $action): EmailData
    {
        Gate::authorize('emails.send');

        $action->execute($email);

        return EmailData::fromModel($email, withDeliveries: true);
    }
}
