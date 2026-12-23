<?php

declare(strict_types=1);

namespace App\Actions\Admin;

use App\Data\Admin\EmailData;
use App\Enums\EmailStatus;
use App\Models\Email;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpKernel\Exception\ConflictHttpException;

class SaveEmailAction
{
    public function execute(User $author, EmailData $data, ?Email $email = null): Email
    {
        $attributes = [
            'user_id' => $author->id,
            'subject' => $data->subject,
            'blocks' => array_map(
                static fn ($block): array => $block->toArray(),
                $data->blocks,
            ),
        ];

        if ($email === null) {
            return Email::create([...$attributes, 'status' => $data->status]);
        }

        return DB::transaction(function () use ($email, $attributes): Email {
            $current = Email::query()->lockForUpdate()->findOrFail($email->id);

            // The request checked this before the lock; a send can have come in between.
            if ($current->status !== EmailStatus::Draft) {
                throw new ConflictHttpException(__('admin.email.already_sent'));
            }

            $current->update([...$attributes, 'revision' => $current->revision + 1]);

            return $current;
        });
    }
}
