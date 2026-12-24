# Release handoff: Coolify

Task `TASK-2.11` (`YEL-788`), part of `TASK-2`. Branch `feature/yelsed-launch-10`, stacked on `feature/yelsed-launch-9`.

Everything the release needs is in the repository: two images, `compose.production.yaml`, and the steps for Brevo, DNS and Coolify in [BY-HAND](../../BY-HAND.md#going-live). Nothing is deployed.

## Evidence, on 2026-12-24

| ID | How |
|---|---|
| L1 | `frontend/tests/rehearsal/release.spec.ts`, against `compose.production.yaml` with a mail catcher: passed |
| L2 | By hand: dump, all volumes removed, restore. Same counts before and after, and the picture answers. |
| L3 | By hand: mail catcher stopped, letter stays `pending`; started again, the scheduler delivers it within a minute. |

## Found by the rehearsal

- **No passkey could be enrolled in production.** Redis hands the user's ID back as text and the check asked for a number. Development used the database cache, so it never showed. Fixed, with a test.
- Laravel answered with a redirect instead of JSON when a caller did not ask for JSON. The API now always answers with JSON.

## Left for the owner

L4 and L5: they need the Brevo account, the DNS records and the go-ahead for Coolify.
