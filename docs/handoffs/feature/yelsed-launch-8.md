# Newsletter handoff: durable delivery, exact revision and passkey recovery

Tasks `TASK-2.8` (`YEL-789`) and `TASK-2.9` (`YEL-787`), part of `TASK-2`. Branch `feature/yelsed-launch-8` to `release/yelsed-launch`.

A send now writes down every recipient before the first mail leaves, and `newsletter:deliver` works through that list. The admin can only send the version that was previewed, and can get back in after losing a passkey. Decisions: [0009](../../decisions/0009-a-send-writes-down-its-recipients-first.md) and [0010](../../decisions/0010-a-send-names-the-revision-it-was-previewed-at.md).

## Evidence

| ID | Test |
|---|---|
| D1, D2, R1 | `backend/tests/Feature/Admin/Email/SendTest.php` |
| D3 to D8 | `backend/tests/Feature/Admin/Email/DeliveryTest.php`, against a scripted mail server; D8 against a closed port |
| D9, R2, R3, A2 | `frontend/tests/e2e/admin.spec.ts`, phone and desktop |
| P1, P2 | `backend/tests/Feature/Auth/PasskeyRecoveryTest.php` |
| A1 | `backend/tests/Feature/Admin/AdminAccessTest.php` |

Every ID is in the name of its test.

## Things to know

- The admin pages are now drawn in the browser only (`routeRules` in `nuxt.config.ts`). The server never had the session, so reloading an email always landed on the list.
- A send to nobody is refused and keeps the draft.
- Signing in and enrolling are limited to 10 attempts per minute per IP address.
- SMTP has a timeout of 15 seconds instead of none, so a silent mail server cannot hold a delivery forever.
