# Slice 6 handoff: reveals, arrivals and the design document

Task `TASK-2.6`, part of `TASK-2`. Branch `feature/yelsed-launch-6`, stacked on `feature/yelsed-launch-5`. Worktree `/home/yelsed/Projects/blog-newsletter-yelsed-launch`. **This slice is not finished**: see "Not done".

## What was built

- **Reveals in dither.** `lib/field/reveal.ts` hides every block of the field that starts below the first screen and reveals it when it comes into the window, through five masks of ordered dither in cells as large as those of the field. The shadow of a block comes in with it: the shadow mask skips a block that still waits and draws one that is halfway at the same strength. Everything is set by script once the fonts are in, so without script nothing is hidden, and with reduced motion the reveals are not started.
- **Arrivals.** The cats wait beside the window and walk in when a visitor first reaches them; the swallow flies in from the left, and the call to action grows in half a second after it. `lib/motion/arrival.ts` holds the waiting and the following of a shadow while something travels. Neither happens with reduced motion or for something that already stands on the first screen.
- **`DESIGN.md`** is rewritten to the design as built: the field under one sun, the tokens and where they live, the parts, the two rules for motion, layout and words.
- **The dither reveal part** is copied from the component library; `check.sh` compares all thirteen copies.

## How it was tested

- Vitest: 234 tests. New in `tests/unit/reveal.test.ts`: every step of a reveal opens more cells and closes none, the share of the shadow grows, a reveal and an arrival stay within 800 ms.
- Type check clean, and the site builds.
- **Not run: the browser tests.** `tests/e2e/reveal.spec.ts` is written: what waits and what does not, a block ending without a mask, nothing left waiting at the foot, reduced motion, no JavaScript, the arrivals, and the page without WebGL. Nothing of this slice has been seen in a browser.

## Not done

- **The Lighthouse budget in `check.sh`** (accessibility 100, performance at least 90 on the mobile preset). It needs Lighthouse as a new dependency and a browser run to set and prove; neither was possible while the browser stayed off.
- **The Remotion clip.** The repository has no `video/` folder, and a render needs a browser.
- **The reduced motion and no-WebGL pass by eye.** The tests for it are written; the walk through the page is not done.
- **A code review round** on slices 4, 5 and 6.

## Decisions made while building

- **A reveal is every block of the field**, not a list of selectors as in the mock-up: what stands in the field is already marked, so a new section is revealed without being named anywhere.
- **At most five blocks that come in together are staggered**; the rest start with the fifth, so the last one is still in within 800 ms.
- **The call to action follows the swallow after 500 ms** (mock-up: 700 ms), so both are in within 800 ms.

## Open

- A reveal has not been seen together with the horizon roller, which also moves and fades blocks. The two use different properties, a class against inline styles, but only a browser shows whether they look right together.
- Tests of earlier slices that look at a block right after scrolling to it may now see it mid-reveal.
