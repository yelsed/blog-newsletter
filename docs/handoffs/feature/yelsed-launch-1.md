# Slice 1 handoff: the field, the header and the opening

Task `TASK-2`. Branch `feature/yelsed-launch-1`, from `feature/yelsed-launch` (`82db952`), in [pull request #2](https://github.com/yelsed/blog-newsletter/pull/2) to `release/yelsed-launch`, open and waiting for the owner's review. Worktree `../blog-newsletter-yelsed-launch`. First of the six slices in the [phase document](../../phases/phase-3-yelsed-launch.md#homepage-build-planned-2026-11-30).

## What a visitor gets

The homepage opens on the approved field (option D, "Eén zon"): the ground and the sky in ordered dither, the tree line, and a sun that can be dragged or moved with the arrow keys. The header has the logo that opens its winking eye, the newsletter pill and the two painted flags that switch between Dutch and English. Below the opening the signup form of the branch still stands, under the heading of the design. Dutch is the default; a browser set to English gets English, and the choice made with the flags is remembered.

Screenshots: [`docs/phases/phase-3-yelsed-launch/screenshots/slice-1/`](../../phases/phase-3-yelsed-launch/screenshots/slice-1/).

## Where things are

| Folder in `frontend/` | What lives there |
|---|---|
| `components/` | `HomeField` (owns the engine, the sun handle, the frame meter and the fade of the content in its slot), `HomeOpening`, `AppHeader`, `BrandLogo`, `LanguageToggle`, `PillLink`. |
| `lib/field/` | `engine.ts` (the draw loop and what it writes on the page), `renderer.ts` (WebGL), `shaders.ts` (the approved shaders, unchanged), `still.ts` (the still field), `scene.ts` (horizon, sun and shadow direction from the scroll position), `palette.ts` (the light by time of day, read from the tokens). |
| `lib/dither/` | The Bayer threshold, the grid pitch and the flag painter. |
| `config/` | `field.ts`, `motion.ts`, `flags.ts`: the numbers, no logic. |
| `assets/css/yelsed/` | The tokens, the theme and two parts, copied from the component library. `check.sh` refuses a copy that differs from `~/Projects/penpot`. |
| `tests/unit/`, `tests/e2e/` | Vitest for the pieces and the rules, Playwright for the paths a visitor walks, on a phone and a desktop size. |

## Gates

`./check.sh` now also runs, for the frontend: the token comparison, `npm run typecheck`, `npm test` (Vitest, 61 tests) and `npm run test:browser` (builds the site, then 78 Playwright paths on a phone and a desktop size). There is no CI in this repository, so the gate on this machine is the only one.

On this machine the backend part of `./check.sh` cannot run on the host: its PHP has no `iconv`, so Composer refuses to install. The four backend gates were run in the Sail image instead (`docker run ... laravelsail/php84-composer`): Pint, LaraStan, Pest (65 passed) and Composer audit all pass. The backend is untouched by this slice. Making `./check.sh` run from a clean checkout is the first item of the launch checklist and stays open.

Rules that are enforced by a test: no square bracket in a class, no raw color, size, angle or duration in a component, only tokens that exist, the same keys in both languages, no scenery longer than 800 ms, nothing loaded from another origin. Components written before the tokens are listed by name in `tests/unit/rules.test.ts`; each slice that rebuilds one takes it off the list.

## Decided while building

- [Fonts are served from our own origin](../../decisions/0004-fonts-are-served-from-our-own-origin.md).
- [The field is drawn live, with a still fallback](../../decisions/0005-the-field-is-drawn-live-with-a-still-fallback.md).
- The menu is not in this slice: every link in it points at a section that does not exist yet. It comes with slice 3, the first section it links to. Until then the newsletter pill is hidden on a narrow window, because the brand, the flags and the pill do not fit side by side at 390 px without the menu's fold.
- "Bekijk mijn werk" is left out of the opening until slice 3 for the same reason, like the two links the owner asked to hide.
- The hint says only "Sleep de zon langs de lucht." The sentence about planting returns with slice 2.
- The old wall of stickers around the signup card is gone from the homepage. `StickerCard` and `/test` stay until slice 5.
- Ten tokens were added to the library first (`--leading-opening`, `--measure-hint`, `--logo-size-narrow`, `--masthead-height`, `--sun-handle-size`, `--mark-pad-inline`, `--mark-pad-bottom`, `--text-opening-narrow`, `--window-height`, `--scroll-clearance`), and the pill link and the language toggle there now stand still under reduced motion: the design used these values and no token covered them. The drawn y in the library's `brand/yelsed-logo.svg` had lost its stroke and showed as a thin filled shape; it has its stroke back there and here. The Krona One notice the brand README asked for is in `frontend/public/fonts/font-licenses.txt`; the library's own copy of the licenses does not have it yet.
- The library is not committed (`~/Projects/penpot`, branch `master`, the Yelsed folder and theme are untracked). That is the owner's to commit.

## Found and fixed in the browser walk

- The accent was the lime green of the older tokens, not the orange of the theme: both were set on the same element and the older ones came later. The older tokens are now imported first. Regression test: "the accent is the orange of the theme".
- Arrow key presses that came faster than the field was drawn were lost, because each step counted from the last drawn position. Steps now count from where the sun was last put. Regression test: "every press of an arrow key counts".

## The review

Five rounds of `/code-review` at medium, the most the flow allows. Round 1 gave ten findings and a naming note, round 2 nine, round 3 eight, round 4 seven, round 5 ten. **The review did not come back empty.** Eight of the ten from round 5 are fixed, with tests where a browser can show it, but those last fixes have not been reviewed again: the signup form uses the server's words only for a refusal (a 4xx), the color of the browser bar moves in forty steps, the logo says where it leads away from the homepage and only winks under a real pointer, the verify and unsubscribe pages are set in ink, the small sums of the field live in one module, and the new styles are written narrow first.

### Left open after round 5

- **A Dutch visitor reads a refusal in English.** "The email has already been taken." on a Dutch page. See "The server still answers in English" below: Dutch on the server belongs to the reader item of the launch checklist.
- **A drawing context that is dropped and never given back leaves the field empty.** The field is rebuilt when the browser returns the context. When it never does, both canvases stay empty on the flat field color until a reload; the page still reads. Closing it means swapping the canvas elements out from under Vue. Worth checking on the owner's phone: put the browser away for a while, come back, and see whether the field is still there.

### Judged in earlier rounds

- **The sun and the newsletter pill meet on a wide window.** The sun rests at 80% of the width, behind the right-hand side of the header. Round 1 said the pill takes presses meant for the top of the sun; after the sun was laid over the header, round 2 said the sun takes presses meant for the pill. Both are true, and one of the two has to win. The header wins, as in the approved mock-up, where the menu lay over the same spot: a link that can be seen and does nothing is worse than a sun that is partly behind a pill. The sun stays within reach by its free part and by the arrow keys. Tests: "the whole newsletter pill answers a press" and "the sun can be dragged off its middle". Slice 3 puts the menu there; whether the sun should rest somewhere else is the owner's to say.
- **Percentages are not refused as raw sizes.** The rule test now also refuses `svh`, `lvh`, `dvh` and `svw` (and `100svh` became the token `--window-height`). A percentage is a proportion of something else (`width: 100%`, a round corner of `50%`, a share in `color-mix`), and a token for each would name nothing. The library's own check does not refuse them either.

- **Dragging the sun sideways on the still field paints the ground again.** Round 3 found the still field painted the whole window on every scroll frame while the sky folds. That is fixed: the ground is painted once for the folded sky and kept. A sideways move of the sun still paints it again, because the light on the ground follows the sun. On a large window without WebGL that can take tens of milliseconds a frame while dragging. It is the fallback of a fallback, and a still ground whose light ignores the sun would be wrong, so it stays.

- **A drawing context that dies between the check and the first frame.** The shaders are tried on a canvas that is thrown away, and each real canvas falls back to a still picture when it is refused a context. One case is left: the browser hands a real canvas a context that is already dead. That canvas then stays empty on the flat field color, and the page still reads. Closing it means swapping the canvas element out from under Vue, which is more machinery than the case is worth.
- **The server still answers in English.** The site now defaults to Dutch and sends `Accept-Language: nl`, but `backend/config/localization.php` lists only `en` and `backend/lang/` has only English, so a refusal and the confirmation mail arrive in English. Dutch on the server belongs to the reader item of the launch checklist (confirm, resend, opt out), not to the homepage. The signup form does now show the server's own words; before this slice it always showed the general sentence.

## Not done, and why

- **Frame time and Lighthouse on the owner's phone.** This is the proof the slice is for, and only the owner's phone can give it. Open the homepage on the phone with `?veld=meten` for the time a frame takes, and once with `?veld=stil` to see the fallback. In the test browser here, which draws with software and not a graphics chip, a frame took about 89 ms on a phone-sized window; that number says nothing about a real phone.
- **henk.** `henk doctor --repair` stops on this machine: `state.json` is missing and it asks for `henk init`. The walk was done against the built site on the machine itself. Running `henk init` changes the machine's routing, so it is left to the owner.
- **The video.** The repository has no `video/` folder; the plan puts the Remotion clip in slice 6.
- **Legacy pages on the field.** `/newsletter/verify` and `/newsletter/unsubscribe` now stand on the field color in their old gray text, which reads poorly. They belong to the reader item of the launch checklist, not to the homepage build.
- The status colors of the theme are still unseen on a screen; nothing in this slice uses them.
- The notices of the signup form no longer change with a dark device: the card is always light in this theme, and the dark notice colors were unreadable on it. The form is rebuilt in slice 5.
