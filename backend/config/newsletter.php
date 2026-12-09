<?php

declare(strict_types=1);

return [
    'admin' => [
        'email' => env('ADMIN_EMAIL', 'admin@example.com'),
        'name' => env('ADMIN_NAME', 'Admin'),
    ],

    'confirmation' => [
        // How long a confirmation link works after it was sent.
        'lifetime_days' => 7,
        // The shortest time between two confirmation mails to one address.
        'resend_after_minutes' => 10,
    ],
];
