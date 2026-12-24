<?php

declare(strict_types=1);

return [
    'email' => [
        'already_sent' => 'This email has already been sent.',
        'send_queued' => 'Send queued. Subscribers will receive the email shortly.',
        'send_test_queued' => 'Test send queued.',
        'stale_revision' => 'This email was changed after you opened it. Reload it, check the preview and send again.',
        'no_recipients' => 'Nobody has confirmed a subscription yet, so there is no one to send this to.',
    ],
    'delivery_problem' => [
        'subject' => 'Not every reader got ":subject"',
        'accepted' => 'Accepted by the mail server: :count.',
        'failed' => 'Refused: :count. You can send these again from the admin.',
        'uncertain' => 'Uncertain: :count. The connection broke halfway, so these may have arrived. They are not sent again.',
        'open' => 'Open the email',
    ],
];
