<?php

declare(strict_types=1);

use App\Http\Controllers\Api\Admin\Email\PreviewController;
use App\Http\Controllers\Api\Admin\Email\RetryFailedController;
use App\Http\Controllers\Api\Admin\Email\SendController;
use App\Http\Controllers\Api\Admin\Email\SendTestController;
use App\Http\Controllers\Api\Admin\EmailController;
use App\Http\Controllers\Api\Admin\Media\UploadController as MediaUploadController;
use App\Http\Controllers\Api\Auth\AuthenticatedSessionController;
use App\Http\Controllers\Api\Auth\EnrollmentTokenController;
use App\Http\Controllers\Api\Auth\RegisteredPasskeyController;
use App\Http\Controllers\Api\Newsletter\SubscribeController;
use App\Http\Controllers\Api\Newsletter\UnsubscribeController;
use App\Http\Controllers\Api\Newsletter\VerifyController;
use App\Http\Controllers\Api\UserController;
use Illuminate\Support\Facades\Route;

Route::get('/health', fn () => response()->json(['status' => 'ok']));

Route::prefix('newsletter')->group(function (): void {
    Route::post('/subscribe', SubscribeController::class)->middleware('throttle:newsletter');
    // A POST from the button on the confirm page, so a mail scanner that opens the link confirms nothing.
    Route::post('/verify/{token}', VerifyController::class)->middleware('throttle:newsletter-link');
    // Limited per subscriber, not per IP address: mailbox providers send every reader's one-click POST from a few addresses.
    Route::post('/unsubscribe/{subscriber}/{signature}', UnsubscribeController::class)
        ->middleware('throttle:newsletter-unsubscribe')
        ->name('newsletter.unsubscribe');
});

Route::prefix('auth')->group(function (): void {
    Route::get('session', [AuthenticatedSessionController::class, 'create']);
    Route::post('session', [AuthenticatedSessionController::class, 'store'])->middleware('throttle:sign-in');
    Route::delete('session', [AuthenticatedSessionController::class, 'destroy'])->middleware('auth:sanctum');

    Route::post('enroll/{token}', EnrollmentTokenController::class)->middleware('throttle:sign-in');

    Route::middleware('auth:sanctum')->group(function (): void {
        Route::get('passkey', [RegisteredPasskeyController::class, 'create']);
        Route::post('passkey', [RegisteredPasskeyController::class, 'store']);
    });
});

Route::middleware('auth:sanctum')->get('user', [UserController::class, 'show']);

Route::middleware(['auth:sanctum', 'role:admin'])->prefix('admin')->group(function (): void {
    Route::post('emails/preview', PreviewController::class);
    Route::post('emails/{email}/send', SendController::class)->middleware('throttle:admin-send');
    Route::post('emails/{email}/retry-failed', RetryFailedController::class)->middleware('throttle:admin-send');
    Route::post('emails/{email}/send-test', SendTestController::class)->middleware('throttle:admin-test');
    Route::post('media', MediaUploadController::class)->middleware('throttle:admin-media');
    Route::apiResource('emails', EmailController::class);
});
