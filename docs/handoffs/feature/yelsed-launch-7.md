# Newsletter handoff: safe signup, confirmation and unsubscribe

Task `TASK-2.7` (Paperclip `YEL-786`), part of `TASK-2`. Branch `feature/yelsed-launch-7` to `release/yelsed-launch`. Worktree `/home/yelsed/Projects/blog-newsletter-signup`.

## What this branch is for

Make the newsletter signup safe to run in public. Every valid address gets the same answer, a lost confirmation can be sent again, someone who left can rejoin by confirming, and every newsletter mail carries one-click unsubscribe. Confirmation and unsubscribe get separate links: confirmation tokens are stored as hashes and expire, and unsubscribe links are signed.

The checklist (S1 to S10), the riskiest part and what this branch does not do are in [the phase doc](../../phases/phase-3-yelsed-launch.md#newsletter-safe-signup-confirmation-and-unsubscribe-task-27-yel-786). The decisions are [0006](../../decisions/0006-a-signup-answers-the-same-for-every-address.md), [0007](../../decisions/0007-an-unsubscribe-link-is-signed-not-stored.md) and [0008](../../decisions/0008-one-click-unsubscribe-posts-to-the-api.md).

## Status

Picked up and built on 2026-12-09.

| ID | Evidence |
|---|---|
| S1 to S5 | `backend/tests/Feature/Newsletter/SubscribeTest.php` and `VerifyTest.php`. |
| S6, S7, S9 | `backend/tests/Feature/Newsletter/UnsubscribeTest.php`: the headers are read off the Symfony message the array mailer sent; a POST without cookies unsubscribes, a GET answers 405, a changed ID, signature or application key answers 404. Also checked with `curl` against a running API: 200, 405 and 404. |
| S8, S11 | `frontend/tests/e2e/newsletter.spec.ts`, every state at phone and desktop width. Screenshots in `docs/phases/phase-3-yelsed-launch/screenshots/newsletter-pages/`. |
| S10 | `frontend/tests/e2e/newsletter-api.spec.ts` through `playwright.api.config.ts`, against a running API: signup on the homepage, the link from the logged mail confirms, a second visit says used, and the unsubscribe button posts past the check against forgery. |

Planted defects: removing `List-Unsubscribe-Post`, raising the per-address limit, and counting the limit before the mail is sent each fail a test.

Things to know:

- The one-click address starts from `APP_URL`, not the current request, so a queued worker writes the same origin. `docs/BY-HAND.md` says to set it to the public HTTPS origin.
- The migration drops `verification_token` without moving it. Nothing is deployed and no newsletter has gone out, so no mail with an old `?token=` link exists.
- The signup runs as a queued job (`SubscribeAction::onQueue()`), so the answer takes the same time for every address and a failed send is retried. The job sends the confirmation mail itself, so the plain token never reaches the queue store. The slot of one mail per 10 minutes is taken atomically with `Cache::add`, so two jobs never both send, and is given back when the send fails. The answer names the 10 minutes between two confirmation mails, from `newsletter.confirmation.resend_after_minutes`.
- The one-click POST is limited per link, subscriber and signature together (`throttle:newsletter-unsubscribe`, 10 per minute), so wrong signatures never use up a reader's attempts, plus 600 per minute per IP address against an endless stream of made-up links, not per IP address: mailbox providers send many readers' POSTs from a few addresses. The confirm GET has `throttle:newsletter-link`, 60 per minute per IP address.
- The confirm page confirms as soon as it opens, as before. A link scanner that runs JavaScript can therefore confirm an address; a button, as on the unsubscribe page, would stop that. Open question for the owner.
- A signup never changes the name of a row that exists; only a new row takes the name.
- Whether Gmail shows its own unsubscribe button is proved on staging in `TASK-2.11`.
- Three contact tests (copying the address, dark mode) time out when the whole browser suite runs in parallel on this machine and pass on their own; they are not touched by this branch.

## Left open after five review rounds

The build allows five rounds of `/code-review`. These findings from the last rounds were weighed and not changed:

- **A repeat signup replaces the waiting link.** Someone who signs up an address that is still waiting, more than 10 minutes later, makes the earlier link unknown. The reader then has the newest mail. Sending the same link again would need the plain token stored, which ADR 0007 rules out.
- **A failed send also ends the earlier link**, because the new hash is saved before the mail goes out. The job is retried, and the reader can sign up again since the slot is given back.
- **`subscribed_at` keeps the first signup date** after a rejoin. Nothing reads it yet.
- **The link shows the subscriber's numeric ID.** The signature stops forgery; the ID shows roughly how long the list is.
- **The rollback of the migration** brings `verification_token` back empty.
- **Two signups of one new address at the same moment:** reported in every round, but Laravel's `firstOrCreate` falls back to `createOrFirst` when the insert hits the unique index, so no change is needed.
