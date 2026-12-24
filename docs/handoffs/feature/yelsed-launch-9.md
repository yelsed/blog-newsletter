# Newsletter handoff: privacy page, business details and frequency

Task `TASK-2.10` (`YEL-785`), part of `TASK-2`. Branch `feature/yelsed-launch-9`, stacked on `feature/yelsed-launch-8`.

The page at `/privacy` says what the site keeps, in Dutch and English, and the backend now keeps to it: it forgets addresses by itself and on request. The signup and the confirmation mail say how often mail comes.

## Evidence

| ID | Test |
|---|---|
| V1, V2, V3 | `frontend/tests/e2e/privacy.spec.ts`, phone and desktop |
| C1, C2 | `backend/tests/Feature/Newsletter/MailCopyTest.php` |
| G1, G2 | `backend/tests/Feature/Newsletter/RetentionTest.php` |

## Things to know

- The confirmation mail was in English only. It now follows the language of the visitor. The letters themselves are written once; the lines around them are in Dutch (`newsletter.letter_language`).
- The mails showed the old purple logo from the Bunny account that no longer exists. They now show the approved logo from `frontend/public/brand/logo.png`, served by the site. The upload script for Bunny is gone.
- The mails loaded a font from Google, which tells Google who opens them. They now use the fonts of the reader's device.
- The page names Brevo as the mail provider and promises that opens and clicks are not tracked. `docs/BY-HAND.md` says what to switch off.
- There is no street address on the page, by the owner's choice. Dutch rules for online services usually ask for one.
