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

    // The language of the lines around a letter, such as the unsubscribe link. The letter itself is written once, for everyone.
    'letter_language' => 'nl',

    // The privacy page names these terms: privacy.keeping in frontend/i18n/locales.
    'retention' => [
        'unconfirmed_days' => 30,
        'unsubscribed_days' => 365,
    ],

    'delivery' => [
        // Mails handed over per email per minute.
        'batch_size' => 50,
        // A mail that is still being sent after this long belonged to a process that died.
        'interrupted_after_minutes' => 5,
    ],
];
