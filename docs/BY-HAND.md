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

The admin composer shows a thumbnail of a saved image block by putting the block's path after `NUXT_PUBLIC_MEDIA_BASE_URL`. `compose.production.yaml` sets it to `/storage/media` on the public address. Without it the frontend falls back to `http://localhost/storage/media`, which only works on a development machine.

## The address in the unsubscribe header

Every newsletter carries a `List-Unsubscribe` header whose address starts with `APP_URL`. `compose.production.yaml` sets `APP_URL` to `SITE_URL`, so that has to be the public HTTPS address; Gmail and Yahoo ignore a header with an `http` address. The link is signed with `APP_KEY`, so a new key refuses every unsubscribe link already sent: after a key rotation, the next newsletter carries working links again, and a reader who uses an old link in between is told the link is not known.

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

## Going live

Do it once on a staging address such as `staging.yelsed.nl`, with mail only to your own addresses, and then again for `yelsed.nl`. Staging and production are two separate resources in Coolify, each with its own keys and database.

### 1. Brevo

1. Add the domain `brief.yelsed.nl` under Senders, domains, and put the DNS records it shows at the DNS host. Add records only; leave the MX, SPF and DMARC records of `yelsed.nl` alone, because Proton uses them.
2. **Wait until Brevo says the domain is authenticated.** `yelsed.nl` has a DMARC policy of `reject`, which also covers its subdomains: without a valid DKIM signature every mail is refused.
3. Make an SMTP key, and switch off the tracking of opens and clicks for transactional mail.

### 2. Coolify

1. New resource, from the GitHub repository, build pack Docker Compose, file `/compose.production.yaml`. Branch `release/yelsed-launch` for staging, `master` for production.
2. Domain on the service `frontend` only: `https://yelsed.nl:3000,https://www.yelsed.nl:3000`. The port says where the container listens; visitors do not see it. Give no other service a domain.
3. Settings:

| Setting | Value |
|---|---|
| `APP_KEY` | `echo "base64:$(openssl rand -base64 32)"`. Keep a copy in the password manager: another key breaks every unsubscribe link. |
| `DB_PASSWORD` | `openssl rand -hex 24` |
| `SITE_URL` | `https://yelsed.nl` |
| `SITE_HOST`, `SITE_HOSTNAME` | `yelsed.nl` |
| `ADMIN_EMAIL` | your address; also gets the mail when a delivery had problems |
| `MAIL_HOST`, `MAIL_PORT` | `smtp-relay.brevo.com`, `587` |
| `MAIL_USERNAME`, `MAIL_PASSWORD` | the SMTP login and key from Brevo |
| `MAIL_FROM_ADDRESS` | `desley@brief.yelsed.nl` |
| `MAIL_REPLY_TO_ADDRESS` | `desley@yelsed.nl` |

4. Point an A record for the address at the server, then deploy.

### 3. Check, with your own addresses

1. In the terminal of the `api` container: `php artisan admin:enroll-passkey <ADMIN_EMAIL>`. Open the link and make the passkey.
2. Sign up with a Gmail address and confirm it. Write a letter with a picture, send the test, then send it.
3. In Gmail, "Show original" says PASS for SPF, DKIM and DMARC. Gmail can take a while to show its own unsubscribe button; the link under the letter works at once.
4. Unsubscribe, and measure the performance score as described above.

## Backup, restore and going back

Two things hold data: the database and the uploaded pictures. Run these on the server; `docker ps` shows the names of the containers. Keep the copies on another machine.

```bash
docker exec <postgres> pg_dump -U newsletter -Fc newsletter > newsletter.dump
docker exec <api> tar -C /app/storage/app/public -cf - . > media.tar
```

Restore, with the `api`, `worker` and `scheduler` stopped so that nothing is mailed halfway:

```bash
docker exec -i <postgres> pg_restore -U newsletter -d newsletter --clean --if-exists < newsletter.dump
docker exec -i <api> tar -C /app/storage/app/public -xf - < media.tar   # after starting the api again
```

**After restoring an older copy, look before you start the scheduler.** Letters that went out after the copy was made stand as waiting in it, and would go out a second time. This settles them:

```bash
docker exec <postgres> psql -U newsletter -c "update email_deliveries set status = 'uncertain' where status in ('pending', 'sending')"
```

Someone who unsubscribed after the copy is back on the list as well; compare with the unsubscribes in Brevo or your mail before the next letter.

**Going back to an earlier version:** deploy the earlier commit in Coolify. The migrations only add to the database, so the earlier version runs on it. Stop the scheduler first when a letter is on its way.

Tried on 2026-12-24 with the rehearsal: a dump and the pictures were restored into an empty database and an empty volume, and the readers, letters, deliveries, passkey and picture were all there.
