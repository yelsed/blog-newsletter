# An unsubscribe link is signed, not stored

Status: accepted by the owner on 2026-12-09, while picking up `TASK-2.7`.

The confirmation token was also the unsubscribe token, kept in plain text in `subscribers.verification_token`. Whoever could read the table could unsubscribe everyone, and the token never changed.

## The rule

- **Unsubscribe links** hold the subscriber's ID and an HMAC-SHA256 of `unsubscribe:<id>` made with the application key. Nothing is stored for them. The same link keeps working for every mail, and a changed ID or signature is refused. Rotating the application key makes every old unsubscribe link invalid, so a rotation has to be followed by a mail with new links; `docs/BY-HAND.md` says so.
- **Confirmation links** hold a random token of 64 characters. The table keeps only its SHA-256 hash and when it was sent. A link works once and for 7 days, and a new signup replaces it.

## Why not the alternatives

- **A second stored unsubscribe token**: another secret in the table, and one more column to fill for every row.
- **Laravel's signed routes**: they sign the whole URL of the API, while the link in the mail opens a page of the frontend first.

## Old links

The migration drops `verification_token` without carrying it over. When it was written, on 2026-12-09, nothing was deployed and no newsletter had been sent, so no mail with an old `?token=` link exists to keep working.
