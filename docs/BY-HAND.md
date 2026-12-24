# By hand

What a person does, because a script on a development machine cannot do it or cannot be trusted with it.

## The performance score

The homepage has to score at least 90 for performance in Lighthouse on the mobile preset. `check.sh` does not hold that number: the score follows the processor and the graphics chip of the machine that measures. On the development machine, which draws the field without a graphics chip, the same build scores about 70, with the still field as well as the live one. `check.sh` holds what comes out the same everywhere: accessibility 100, the bytes and requests the page sends, and no layout shift (`frontend/scripts/lighthouse-budget.mjs`).

The score itself is measured where the machine is always the same:

1. Deploy the build to an address the internet can reach (staging).
2. Open [PageSpeed Insights](https://pagespeed.web.dev/), give it that address, and read the mobile result. It runs Lighthouse on Google's machines.
3. Performance at least 90 and accessibility 100: note the date and the scores in the phase checklist.
4. Under 90: the report names what took the time. Bring that back as a task before launch.

On your own phone, `?veld=meten` shows the time a frame takes, and `?veld=stil` the page with the still field. Those two decide whether small screens get the live field.

## The address of uploaded media

The admin composer shows a thumbnail of a saved image block by putting the block's path after `NUXT_PUBLIC_MEDIA_BASE_URL`. Set it on every deployed frontend to the address the backend serves media from: the CDN address when `MEDIA_DRIVER` is `bunny`, or the backend's `/storage/media` otherwise. Without it the frontend falls back to `http://localhost/storage/media`, which only works on a development machine.

## The address in the unsubscribe header

Every newsletter carries a `List-Unsubscribe` header whose address starts with `APP_URL`. Set `APP_URL` on every deployed backend to its public HTTPS origin, such as `https://api.yelsed.nl`; Gmail and Yahoo ignore a header with an `http` address. The link is signed with `APP_KEY`, so a new key refuses every unsubscribe link already sent: after a key rotation, the next newsletter carries working links again, and a reader who uses an old link in between is told the link is not known.

## A lost passkey

Only someone with a shell on the server can do this; there is no way in through the site.

- **A new device, the old one still in your hands:** `php artisan admin:enroll-passkey <your admin address>`. It prints a link that works once, for 10 minutes. Open it on the new device. The earlier passkeys keep working.
- **A lost or stolen device:** the same command with `--revoke`. It first removes every passkey and ends every session, so the lost device is out at once. Then open the link on the device you have.

## The scheduler

Newsletters leave through `php artisan newsletter:deliver`, which the scheduler runs every minute. Without a running scheduler (`php artisan schedule:work`) a sent email stays at "Waiting" in the admin and nobody gets it. Running the command by hand is safe: nobody is mailed twice.

## Changing how often mail comes

The promise stands in two places, each in Dutch and English: `form.promise` in `frontend/i18n/locales/*.json` and `frequency` in `backend/lang/*/newsletter.php`. Change all four together. Readers who signed up earlier did so under the old promise, so tell them in the next letter.

## A reader who wants to be forgotten

`php artisan newsletter:forget <address>` removes everything about that address at once. Addresses that never confirmed go by themselves after 30 days, and addresses that unsubscribed after a year. The privacy page names those terms; they are set in `newsletter.retention` in `backend/config/newsletter.php`.

## What the privacy page promises about the mail provider

The page says that nobody tracks whether a letter is opened or a link is clicked. Brevo does that unless it is told not to: switch off the tracking of opens and clicks for transactional mail in the Brevo account before the first letter. If the provider changes, change `privacy.sharing.mail` in both languages.
