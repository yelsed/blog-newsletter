<?php

declare(strict_types=1);

return [
    'subscribed' => 'Thank you. If this address is new or not confirmed yet, a mail with a confirmation link is on its way. A new link can be sent once every :minutes minutes.',
    'confirmation' => [
        'confirmed' => 'Your address is confirmed. The next letter comes to you.',
        'used' => 'This link was already used. Getting no letters? Sign up again on the homepage.',
        'expired' => 'This link is older than :days days. Sign up again on the homepage for a new one.',
        'unknown' => 'This link is not known. Sign up again on the homepage for a new one.',
    ],
    'unsubscribed' => 'You have been unsubscribed. We are sorry to see you go.',
    // The same promise stands on the site: form.promise in frontend/i18n/locales.
    'frequency' => 'No fixed rhythm, two letters a month at most.',
    'privacy' => 'Privacy',
    'verify' => [
        'subject' => 'Confirm your address for the Yelsed newsletter',
        'greeting' => 'Hi!',
        'intro' => 'Good to have you reading along. Confirm your address with the button below and the next letter comes to you.',
        'action' => 'Confirm my address',
        'ignore' => 'Did not sign up? Then there is nothing to do. Without a confirmation you get no letters.',
        'trouble' => 'Button not working? Open this address in your browser:',
    ],
    'letter' => [
        'reason' => 'You get this letter because you signed up on yelsed.nl.',
        'unsubscribe' => 'Unsubscribe',
    ],
];
