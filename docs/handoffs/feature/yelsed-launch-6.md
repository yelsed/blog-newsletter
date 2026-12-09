# Slice 6 handoff: reveals, arrivals and the design document

Task `TASK-2.6`, part of `TASK-2`. Branch `feature/yelsed-launch-6`, stacked on `feature/yelsed-launch-5`. Worktree `/home/yelsed/Projects/blog-newsletter-yelsed-launch`. Built and waiting for the owner's review of pull request #8.

## What was built

- **Reveals in dither.** `lib/field/reveal.ts` hides every block of the field that starts below the first screen and reveals it when it comes into the window, through five masks of ordered dither in cells as large as those of the field. The shadow of a block comes in with it: the shadow mask skips a block that still waits and draws one that is halfway at the same strength. Everything is set by script once the fonts are in, so without script nothing is hidden, and with reduced motion the reveals are not started.
- **Arrivals.** The cats wait beside the window and walk in when a visitor first reaches them; the swallow flies in from the left, and the call to action grows in half a second after it. `lib/motion/arrival.ts` holds the waiting and the following of a shadow while something travels. Neither happens with reduced motion or for something that already stands on the first screen.
- **`DESIGN.md`** is rewritten to the design as built: the field under one sun, the tokens and where they live, the parts, the two rules for motion, layout and words.
- **The dither reveal part** is copied from the component library; `check.sh` compares all thirteen copies.

## How it was tested

- Vitest: 234 tests. New in `tests/unit/reveal.test.ts`: every step of a reveal opens more cells and closes none, the share of the shadow grows, a reveal and an arrival stay within 800 ms.
- Type check clean, and the site builds.
- **The browser tests ran on 2026-12-02 and are green**; see "The browser run" below. What follows was written before that run. ~~Not run: the browser tests.~~ `tests/e2e/reveal.spec.ts` is written: what waits and what does not, a block ending without a mask, nothing left waiting at the foot, reduced motion, no JavaScript, the arrivals, and the page without WebGL. Nothing of this slice has been seen in a browser.

## The browser run

On 2026-12-02 the whole suite ran at the tip of the stack, at phone (390 by 844) and desktop (1280 by 800), with two workers.

- First run: 240 passed, 19 failed, 11 skipped. All 19 were faults of the tests: the footer repeats the logo with the same label, the menu has two more links, the empty notice of the signup is out of reach of a role, a busy button cannot be pressed by a careful hand, a made-up finger could not hold a sticker, and a reveal got three seconds on a machine that was busy drawing.
- Second run: 258 passed, 1 failed, 11 skipped. The one was a test of slice 2 that read two values of a block on the roller in two looks, with a new measurement of the page in between; it now reads both in one look and passed six times of six.
- The screenshots in [slices-3-to-6](../../phases/phase-3-yelsed-launch/screenshots/slices-3-to-6/) showed one flaw, which is fixed: on a phone "Frictiemeter" broke before its last letter. A long name of a small project is now set smaller there and breaks at a syllable.
- After the fixes of the review the whole suite ran once more: 265 passed, none failed, 11 skipped.
- The run was at the tip only. The branches of slices 3, 4 and 5 were not run on their own, and their tests are fitted to the page as it is at the tip; the fixes to the tests are commits on `feature/yelsed-launch-6`.

## The review

One round of `/code-review medium` over slices 4, 5 and 6 found seven things. Six are fixed, each on this branch:

- The signup field was called invalid before anything was sent.
- An answer that said yes without being JSON left the form silent; it now gets our own sentence.
- The cats would have snapped in with the short spring of a hover; the slow walk is now switched on when they start to walk.
- Too many tries showed the English sentence of the framework; `Reyuest` now uses the words of the server only for input it refused (422), and its own for the rest.
- What sticks out of a block, such as the plant above a small project, was cut off during its reveal.
- A tap on a cat sent up two hearts, and a second pet was not said again to a screen reader.

One finding is not followed: to rename `Reyuest` to a literal name. The name is the owner's, in every project (`~/.claude/principles/frontend.md`), and a pass that tidies it away is named there as a mistake.

A second round was not run.

## Not done

- **The performance score of at least 90 is not held by `check.sh`**, by the owner's word on 2026-12-02: the score is pulled down by the machine that measures, so it needs another way. `check.sh` now runs Lighthouse on the built homepage (`npm run test:budget`) and holds what is the same on every machine: accessibility 100 (measured: 100), at most 800 kB sent uncompressed (671), at most 25 requests (21) and no layout shift (0). It prints the performance score without holding it: 70 to 73 here, with the still field as well as the live one; a profile shows the time going into drawing without a graphics chip, not into script. The score itself is measured by hand against staging with PageSpeed Insights (`docs/BY-HAND.md`). On 2026-12-08 the owner took the requirement out of this slice: deploy first, then measure. The release checklist keeps that measurement.
- **The Remotion clip is left out**, by the owner's word on 2026-12-02: the repository has no `video/` folder, and the flow only asks for a clip where there is one.

## Decisions made while building

- **A reveal is every block of the field**, not a list of selectors as in the mock-up: what stands in the field is already marked, so a new section is revealed without being named anywhere.
- **At most five blocks that come in together are staggered**; the rest start with the fifth, so the last one is still in within 800 ms.
- **The call to action follows the swallow after 500 ms** (mock-up: 700 ms), so both are in within 800 ms.

## The walk by eye

On 2026-12-08 the built page was walked in a browser, with [screenshots](../../phases/phase-3-yelsed-launch/screenshots/slice-6-eye-pass/):

- **Reduced motion, phone.** From the opening to the foot every section stands in full: nothing waits for a reveal, the cats sit, the swallow is in place and the signup form is whole.
- **Without WebGL, phone.** The still field draws, every section reads, and the console shows no errors.
- **A reveal with the horizon roller, desktop.** Halfway, Werk comes in through the dither mask while the roller flattens what passes under the header; 1.5 seconds later both have settled and nothing is cut or doubled. The swallow and the call to action are in place at Contact.

## Open

- Nothing for this slice. The worry that tests of earlier slices might catch a block mid-reveal did not come true: the full suite ran green after the reveals were in.
