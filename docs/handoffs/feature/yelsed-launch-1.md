# Slice 1 handoff: the field, the header and the opening

Task `TASK-2`. Branch `feature/yelsed-launch-1`, from `feature/yelsed-launch` (`82db952`), for a pull request to `release/yelsed-launch`. Worktree `../blog-newsletter-yelsed-launch`. First of the six slices in the [phase document](../../phases/phase-3-yelsed-launch.md#homepage-build-planned-2026-11-30).

## What a visitor gets

The homepage opens on the approved field (option D, "Eén zon"): the ground and the sky in ordered dither, the tree line, and a sun that can be dragged or moved with the arrow keys. The header has the logo that opens its winking eye, the newsletter pill and the two painted flags that switch between Dutch and English. Below the opening the signup form of the branch still stands, under the heading of the design. Dutch is the default; a browser set to English gets English, and the choice made with the flags is remembered.

Screenshots: [`docs/phases/phase-3-yelsed-launch/screenshots/slice-1/`](../../phases/phase-3-yelsed-launch/screenshots/slice-1/).

## Where things are

| Folder in `frontend/` | What lives there |
|---|---|
| `components/` | `HomeField` (owns the engine, the sun handle and the frame meter), `HomeOpening`, `AppHeader`, `BrandLogo`, `LanguageToggle`, `PillLink`. |
| `lib/field/` | `engine.ts` (the draw loop and what it writes on the page), `renderer.ts` (WebGL), `shaders.ts` (the approved shaders, unchanged), `still.ts` (the still field), `scene.ts` (horizon, sun and shadow direction from the scroll position), `palette.ts` (the light by time of day, read from the tokens). |
| `lib/dither/` | The Bayer threshold, the grid pitch and the flag painter. |
| `config/` | `field.ts`, `motion.ts`, `flags.ts`: the numbers, no logic. |
| `assets/css/yelsed/` | The tokens, the theme and two parts, copied from the component library. `check.sh` refuses a copy that differs from `~/Projects/penpot`. |
| `tests/unit/`, `tests/e2e/` | Vitest for the pieces and the rules, Playwright for the paths a visitor walks, on a phone and a desktop size. |

## Gates

`./check.sh` now also runs, for the frontend: the token comparison, `npm run typecheck`, `npm test` (Vitest, 54 tests) and `npm run test:browser` (builds the site, then 44 Playwright paths). There is no CI in this repository, so the gate on this machine is the only one.

Rules that are enforced by a test: no square bracket in a class, no raw color, size, angle or duration in a component, only tokens that exist, the same keys in both languages, no scenery longer than 800 ms, nothing loaded from another origin. Components written before the tokens are listed by name in `tests/unit/rules.test.ts`; each slice that rebuilds one takes it off the list.

## Decided while building

- [Fonts are served from our own origin](../../decisions/0004-fonts-are-served-from-our-own-origin.md).
- [The field is drawn live, with a still fallback](../../decisions/0005-the-field-is-drawn-live-with-a-still-fallback.md).
- The menu is not in this slice: every link in it points at a section that does not exist yet. It comes with slice 3, the first section it links to. Until then the newsletter pill is hidden on a narrow window, because the brand, the flags and the pill do not fit side by side at 390 px without the menu's fold.
- "Bekijk mijn werk" is left out of the opening until slice 3 for the same reason, like the two links the owner asked to hide.
- The hint says only "Sleep de zon langs de lucht." The sentence about planting returns with slice 2.
- The old wall of stickers around the signup card is gone from the homepage. `StickerCard` and `/test` stay until slice 5.
- Eight tokens were added to the library first (`--leading-opening`, `--measure-hint`, `--logo-size-narrow`, `--masthead-height`, `--sun-handle-size`, `--mark-pad-inline`, `--mark-pad-bottom`, `--text-opening-narrow`): the design used these values and no token covered them. The drawn y in the library's `brand/yelsed-logo.svg` had lost its stroke and showed as a thin filled shape; it has its stroke back there and here. The Krona One notice the brand README asked for is in `frontend/public/fonts/font-licenses.txt`; the library's own copy of the licenses does not have it yet.
- The library is not committed (`~/Projects/penpot`, branch `master`, the Yelsed folder and theme are untracked). That is the owner's to commit.

## Found and fixed in the browser walk

- The accent was the lime green of the older tokens, not the orange of the theme: both were set on the same element and the older ones came later. The older tokens are now imported first. Regression test: "the accent is the orange of the theme".
- Arrow key presses that came faster than the field was drawn were lost, because each step counted from the last drawn position. Steps now count from where the sun was last put. Regression test: "every press of an arrow key counts".

## Not done, and why

- **Frame time and Lighthouse on the owner's phone.** This is the proof the slice is for, and only the owner's phone can give it. Open the homepage on the phone with `?veld=meten` for the time a frame takes, and once with `?veld=stil` to see the fallback. In the test browser here, which draws with software and not a graphics chip, a frame took about 89 ms on a phone-sized window; that number says nothing about a real phone.
- **henk.** `henk doctor --repair` stops on this machine: `state.json` is missing and it asks for `henk init`. The walk was done against the built site on the machine itself. Running `henk init` changes the machine's routing, so it is left to the owner.
- **The video.** The repository has no `video/` folder; the plan puts the Remotion clip in slice 6.
- **Legacy pages on the field.** `/newsletter/verify` and `/newsletter/unsubscribe` now stand on the field color in their old gray text, which reads poorly. They belong to the reader item of the launch checklist, not to the homepage build.
- The status colors of the theme are still unseen on a screen; nothing in this slice uses them.
