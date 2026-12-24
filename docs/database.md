# Database

The tables a feature reads or writes, and what their columns mean. A migration changes this file in the same pull request.

## subscribers

One row per address that ever signed up for the newsletter. A row is never removed when someone unsubscribes, so a rejoin needs a new confirmation.

| Column | Meaning |
|---|---|
| `id` | The subscriber's ID. The unsubscribe link signs it ([decision](decisions/0007-an-unsubscribe-link-is-signed-not-stored.md)). |
| `email` | Unique, lower case, without spaces around it. |
| `name` | Optional. Set at the first signup only; a later signup does not change it. |
| `email_verified_at` | When the address was last confirmed. Empty while it waits for its first confirmation. |
| `confirmation_token_hash` | SHA-256 of the token in the newest confirmation link. The token itself is only in the mail. Kept after confirming, so a second click is told the link was used. |
| `confirmation_sent_at` | When the newest confirmation link was sent. The link works for `newsletter.confirmation.lifetime_days` (7) after this. |
| `subscribed_at` | When the row was made. |
| `unsubscribed_at` | When the address unsubscribed. Cleared when it confirms again. |

### States

| State | Columns | Gets newsletters | A signup sends |
|---|---|---|---|
| Waiting | `email_verified_at` empty | no | a new confirmation link, at most one per 10 minutes |
| Confirmed | `email_verified_at` set, `unsubscribed_at` empty | yes (`Subscriber::active()`) | nothing |
| Unsubscribed | `unsubscribed_at` set | no | a new confirmation link; confirming makes it confirmed again |

A confirmation link is used when `email_verified_at` is not earlier than `confirmation_sent_at`.

## emails

The newsletters an admin composes: `subject`, the `blocks` as JSON, `status` (`draft` or `sent`), `sent_at` and the `user_id` of the author. A sent email is never changed or deleted.

| Column | Meaning |
|---|---|
| `revision` | Goes up by one with every save. A send names it, so only the version that was previewed goes out ([decision](decisions/0010-a-send-names-the-revision-it-was-previewed-at.md)). |
| `delivery_finished_at` | When the last recipient was settled. Empty while mails are waiting, and emptied again when refused mails are retried. |

## email_deliveries

One row per reader of a sent email, written by `SendEmailAction` in the transaction that closes the draft, and settled by `newsletter:deliver` ([decision](decisions/0009-a-send-writes-down-its-recipients-first.md)). `email_id` and `subscriber_id` are unique together.

| Column | Meaning |
|---|---|
| `email_id` | The email. |
| `subscriber_id` | The reader. Emptied when the subscriber is removed, so the counts stay without personal data. |
| `status` | See below. |
| `attempted_at` | When the row was claimed. |
| `error` | What the mail server or the connection said. |

| Status | Meaning | Sent again |
|---|---|---|
| `pending` | Waiting for its turn. | yes, by itself |
| `sending` | Claimed by a running delivery. After 5 minutes it counts as interrupted and becomes `uncertain`. | no |
| `accepted` | The mail server took it. Not proof that it reached the inbox. | no |
| `failed` | The mail server refused it, or it never got that far. | only with the button in the admin |
| `uncertain` | The connection broke halfway. It may have arrived. | never |
| `skipped` | Unsubscribed or removed before their turn. | no |
