# One-click unsubscribe posts to the API

Status: accepted by the owner on 2026-12-09, while picking up `TASK-2.7`.

Gmail and Yahoo require bulk senders to offer one-click unsubscribe as described in RFC 8058: a `List-Unsubscribe` header with an HTTPS address, a `List-Unsubscribe-Post: List-Unsubscribe=One-Click` header, and an address that unsubscribes on a `POST` without anything else. The old unsubscribe was a `GET`, which link scanners in mail filters follow on their own.

## The rule

- Every newsletter mail carries both headers. The address is `POST /api/newsletter/unsubscribe/{subscriber}/{signature}` on the public origin. It needs no session and no CSRF token, and answers `200` also when the subscriber already left, so a retry by the mailbox provider is harmless.
- The link in the body of the mail opens `/newsletter/unsubscribe` in the frontend. That page shows one button that sends the same `POST`. It never unsubscribes when it loads.
- A `GET` on the API address changes nothing.
- No `mailto:` address is given: it would need a mailbox that is read by a program.
