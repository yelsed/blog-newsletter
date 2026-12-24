# Newsletter handoff: safe signup, confirmation and unsubscribe

Task `TASK-2.7` (Paperclip `YEL-786`), part of `TASK-2`. Branch `feature/yelsed-launch-7` to `release/yelsed-launch`. Worktree `/home/yelsed/Projects/blog-newsletter-signup`.

## What this branch is for

Make the newsletter signup safe to run in public. Every valid address gets the same answer, a lost confirmation can be sent again, someone who left can rejoin by confirming, and every newsletter mail carries one-click unsubscribe. Confirmation and unsubscribe get separate links: confirmation tokens are stored as hashes and expire, and unsubscribe links are signed.

The checklist (S1 to S10), the riskiest part and what this branch does not do are in [the phase doc](../../phases/phase-3-yelsed-launch.md#newsletter-safe-signup-confirmation-and-unsubscribe-task-27-yel-786). The decisions are [0006](../../decisions/0006-a-signup-answers-the-same-for-every-address.md), [0007](../../decisions/0007-an-unsubscribe-link-is-signed-not-stored.md) and [0008](../../decisions/0008-one-click-unsubscribe-posts-to-the-api.md).

## Status

Picked up and built on 2026-12-09.

| ID | Criterion | Evidence |
|---|---|---|
| S1 | Same 202 answer for every address | `SubscribeTest` "answers the same for a new, waiting, confirmed and unsubscribed address" (also mixed case and spaces): passed. `SubscribeTest` "answers before the work is done, from a job on the queue": passed. |
| S2 | New mail with new link for a waiting address, none for a confirmed one | `SubscribeTest` "sends a waiting address a new link, and the old link stops working", "sends a confirmed address nothing", "puts the link to the confirm page with the token in the mail": passed. |
| S3 | At most one mail per address per 10 minutes | `SubscribeTest` "sends at most one confirmation mail per address per 10 minutes" and "leaves the address free to try again when the mail could not be sent": passed. Planted defects (limit raised, limit counted before the send) each failed a test. |
| S4 | Rejoin only by confirming | `SubscribeTest` "keeps an unsubscribed address unsubscribed until it confirms", `VerifyTest` "makes an unsubscribed address active again only when it confirms": passed. |
| S5 | Hashed token, once, 7 days, own sentence per outcome | `VerifyTest` "confirms a waiting subscriber once", "keeps only a hash of the confirmation token", "refuses a link older than 7 days", "answers an unknown link without subscriber data": passed. |
| S6 | List-Unsubscribe with HTTPS address and List-Unsubscribe-Post | `UnsubscribeTest` "puts one-click unsubscribe headers on a newsletter mail" reads both headers off the Symfony message the array mailer sent: passed. Planted defect (header removed) failed it. |
| S7 | POST without session unsubscribes, twice; GET changes nothing | `UnsubscribeTest` "unsubscribes on a one-click POST without a session…", "answers a second unsubscribe the same…", "changes nothing on a GET…", "takes many one-click POSTs from one mailbox provider address", "lets a reader unsubscribe while someone posts wrong signatures for them": passed. `curl` against a running API without cookies: POST 200, GET 405, wrong signature 404. |
| S8 | Unsubscribe page has one button, never unsubscribes on load; the confirm page asks the same way | `newsletter.spec.ts` "the unsubscribe page sends nothing on load, and one press unsubscribes with a POST" and "a confirmation link sends nothing on load, and the button confirms with a POST": passed at phone and desktop width. `VerifyTest` "confirms nothing when the link is only opened": passed. |
| S9 | Signed, not stored link; changed ID or signature refused | `UnsubscribeTest` "refuses a changed signature or a changed subscriber", "signs with the application key, so a new key refuses old links": passed. |
| S10 | Homepage form against the real API | `newsletter-api.spec.ts` via `playwright.api.config.ts` against `php artisan serve`: signup accepted and one link mailed, link confirms then says used, unsubscribe button posts past the forgery check: 3 passed. |
| S11 | Pages in the field, every state, phone and desktop | `newsletter.spec.ts`, 9 tests (10 states) at both widths: passed. 20 screenshots in `docs/phases/phase-3-yelsed-launch/screenshots/newsletter-pages/`. |
| ADR 0006 | A signup answers the same for every address | `packs propose newsletter.signup-answer`: waits for the owner (no judge configured). |
| ADR 0007 | An unsubscribe link is signed, not stored | `packs propose newsletter.link-tokens`: waits for the owner. |
| ADR 0008 | One-click unsubscribe posts to the API | `packs propose newsletter.one-click-unsubscribe`: waits for the owner. |

Gates on commit 2d941e3: Pint clean, LaraStan level 8 clean, Pest 87 passed, `composer audit` no advisories, Vitest 244 passed, `nuxt typecheck` clean, `nuxt build` done, Playwright full suite 283 passed with two workers (11 skips that were there before). Five rounds of `/code-review` at medium.

Planted defects: removing `List-Unsubscribe-Post`, raising the per-address limit, and counting the limit before the mail is sent each fail a test.

Things to know:

- The one-click address starts from `APP_URL`, not the current request, so a queued worker writes the same origin. `docs/BY-HAND.md` says to set it to the public HTTPS origin.
- The migration drops `verification_token` without moving it. Nothing is deployed and no newsletter has gone out, so no mail with an old `?token=` link exists.
- The signup runs as a queued job (`SubscribeAction::onQueue()`), so the answer takes the same time for every address and a failed send is retried. The job sends the confirmation mail itself, so the plain token never reaches the queue store. The slot of one mail per 10 minutes is taken atomically with `Cache::add`, so two jobs never both send, and is given back when the send fails. The answer names the 10 minutes between two confirmation mails, from `newsletter.confirmation.resend_after_minutes`.
- The one-click POST is limited per link, subscriber and signature together (`throttle:newsletter-unsubscribe`, 10 per minute), so wrong signatures never use up a reader's attempts, plus 600 per minute per IP address against an endless stream of made-up links, not per IP address: mailbox providers send many readers' POSTs from a few addresses. The confirm GET has `throttle:newsletter-link`, 60 per minute per IP address.
- The confirm page asks first: confirming is a `POST` sent by a button, so a mail scanner that opens the link confirms nothing (owner's choice on 2026-12-09). A `GET` on the confirm address answers 405.
- The flowers in the field say how it went (owner's direction on 2026-12-09): while a page waits they write the y of the logo, afterwards a figure from `lib/field/figures.ts` in a status bloom. Confirmed and used: green check. Unsubscribed, unknown link, no connection: red X. Expired, incomplete or not-ours link: orange X. A part sets it with `useFieldFigure()`; `FieldPlants` regrows the letter when it changes. The green and red blooms are only for figures: plants that come up by themselves pick from the first five (`gardenBlooms`).
- A signup never changes the name of a row that exists; only a new row takes the name.
- Whether Gmail shows its own unsubscribe button is proved on staging in `TASK-2.11`.
- No page uses the header's own ground (`on-plain-ground` in `AppHeader`) anymore: the newsletter pages were the only ones without the field. Its test now checks that those pages stand under the header like the homepage.

## Left open after five review rounds

The build allows five rounds of `/code-review`. These findings from the last rounds were weighed and not changed:

- **A repeat signup replaces the waiting link.** Someone who signs up an address that is still waiting, more than 10 minutes later, makes the earlier link unknown. The reader then has the newest mail. Sending the same link again would need the plain token stored, which ADR 0007 rules out.
- **`subscribed_at` keeps the first signup date** after a rejoin. Nothing reads it yet.
- **The link shows the subscriber's numeric ID.** The signature stops forgery; the ID shows roughly how long the list is.
- **The rollback of the migration** brings `verification_token` back empty.
- **A refused unsubscribe link keeps its button**; pressing again only repeats the sentence.
- **The per-IP cap of 600 unsubscribes a minute** could, after a very large send, refuse some of one provider's one-click POSTs.
- **A rejoin link confirmed after a later unsubscribe** makes the address active again; the last action is not compared.
- **Two signups of one new address at the same moment:** reported in every round, but Laravel's `firstOrCreate` falls back to `createOrFirst` when the insert hits the unique index, so no change is needed.
