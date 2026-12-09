# Slice 5 handoff: contact, the newsletter and the footer

Task `TASK-2.5`, part of `TASK-2`. Branch `feature/yelsed-launch-5`, stacked on `feature/yelsed-launch-4`. Worktree `/home/yelsed/Projects/blog-newsletter-yelsed-launch`.

## What was built

- **Contact.** `HomeContact` has the swallow with its letter (`lib/drawings/swallow.ts`, painted by the block painter, which now also knows a blend between two tones), the line that says there is room for work, the question, the pill that opens a mail with its subject, and the address. `CopyAddressButton` copies the address and says "Gekopieerd"; where the browser does not let the page copy, it says so and the address stays a link.
- **`Reyuest`.** `lib/request/transport.ts` holds the only `fetch` of the public site; `lib/request/route.ts` describes an endpoint as data and `lib/request/endpoints/newsletter.ts` is the first; `composables/reyuest.ts` is the request object a part uses: the verbs, `busy`, `failure`, `said`, `{ saying }` and `{ then }`. A test reads every source file and fails on a `fetch` outside the transport or a use of the transport outside `Reyuest`.
- **The signup form** is rebuilt on the signup field of the component library and on `Reyuest`. It shows every state: empty, wrong address, busy, accepted, refused and no connection. A refusal comes in the words of the server, which is asked in the language of the page.
- **The footer.** `AppFooter` closes every page with the meadow (`FooterMeadow`), the logo, the links of the menu and the colophon. The plants of the meadow come up when it comes into the window, and a press on the meadow adds a flower of the visitor's own.
- **The menu** has its link to Contact.
- **Gone:** `StickerCard`, `TopicSticker`, `TiltCard`, the page `/test`, the ten pictures of the old sticker page, and their styles and filter. `NewsletterForm` and `AppFooter` are off the list of components written before the tokens.
- **Parts from the component library**, copied as they are: copy button, status line and signup field. `check.sh` compares all twelve copies.

## How it was tested

- Vitest: 229 tests. New in `tests/unit/request.test.ts`: the transport against a stand-in `fetch` (the body, the language, the cookie against forgery, a refusal with its fields, a server that is down, no answer at all), no stray `fetch`, the sentences of every state in both languages, the meadow.
- Type check clean, and the site builds.
- **The browser tests ran on 2026-12-02, at the tip of the stack (`feature/yelsed-launch-6`), and are green**; see "The browser run" in the [handoff of slice 6](yelsed-launch-6.md). Screenshots are in [slices-3-to-6](../../phases/phase-3-yelsed-launch/screenshots/slices-3-to-6/). What follows was written before that run. ~~Not run: the browser tests.~~ `tests/e2e/contact.spec.ts` is written (contact, the copy button with and without a clipboard, every state of the form, an English refusal, the keyboard, dark, the footer, the meadow, `/test` gone, five widths) and the three older signup tests moved there. The owner runs the browser at the end; nothing of this slice has been seen in a browser yet, so there are no screenshots.
- **Not done: a signup against the real API on the worktree.** The plan asks for it; it needs the backend running and a browser.
- No code review round was run on this slice yet.

## Decisions made while building

- **The form asks for the address only**, as in the design. The form before it also asked for a name, which the API still accepts and does not need.
- **`Reyuest` has what the form needs and no more.** `load`, `quiet` and `form` from the owner's description of it come when a screen needs them; the admin screens still use `useApi`, and move in their own task.
- **The copy button says when copying is refused.** The design left the button unchanged in that case.
- **The footer links are the links of the menu**, so the two cannot differ.
- **A plant of the meadow grows in 800 ms** (mock-up: 1500 ms), under the ceiling for scenery.

## Left out

- The row of flowers that thanked a signup in the mock-up: it was part of the prototype's stand-in answer.
- The swallow flying in and the call growing in: slice 6, with the other arrivals.

## Open

- A flower a visitor planted in the field does not move into the meadow; the meadow takes the flowers pressed into it.
- The meadow stands on every page, also outside the field, where its plants cast no shadow.
