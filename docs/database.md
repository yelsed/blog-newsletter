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

The newsletters an admin composes: `subject`, the `blocks` as JSON, `status` (`draft` or `sent`), `sent_at` and the `user_id` of the author.
