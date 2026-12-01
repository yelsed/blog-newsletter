# Slice 2 handoff: shadows, plants, the flower y and the horizon roller

Task `TASK-2.2`, part of `TASK-2`. [Pull request #4](https://github.com/yelsed/blog-newsletter/pull/4), open and waiting for the owner's review. Branch `feature/yelsed-launch-2`, stacked on `feature/yelsed-launch-upgrade` (pull request #3, the upgrade to Nuxt 4), which is stacked on `feature/yelsed-launch-1` (pull request #2). Merge #2, then #3, then this one. Worktree `/home/yelsed/Projects/blog-newsletter-yelsed-launch`.

## What was built

- **Shadows.** `lib/field/shadowMask.ts` draws three small pictures of the whole page for the field shader: what casts a shadow, the plants laid flat away from the sun, and the lines of small text that keep calm ground. An element takes part with `data-cast` (`text`, `box` or `canvas`). The title and its marked box cast now.
- **Plants.** `lib/dither/plant.ts` describes a plant from a seed and works it out cell by cell; `components/FieldPlants.vue` owns planting. A click on open grass leaves a flower. A click on content moves it to the nearest open grass beside or below, and plants nothing when there is none within reach. While a visitor reads, a plant comes up by itself now and then.
- **The flower y.** The drawn y of the logo comes up in flowers right of the title, or above it on a narrow window, as large as the open grass allows. A click on it sends a wave of another color through it. Its path now lives in `lib/brand/wordmark.ts`, shared with the logo in the header.
- **The horizon roller.** `lib/field/roller.ts` holds the maths. Everything marked `data-field-block` and every plant tips back and goes over the horizon behind a band of ordered dither. Reduced motion and the still field keep the horizon flat; plants then shrink away near it.
- The hint in the opening has its second sentence back: "Klik in het veld en er groeit iets."

## How it was tested

- Vitest: 88 tests, 24 of them new in `tests/unit/plants.test.ts`: the seeded random, the same seed gives the same plant, growth step by step, the roller maths, open grass, and a flower on the roller keeps still under the pointer.
- Playwright: 126 paths at phone (390 by 844) and desktop (1280 by 800), 46 of them new in `tests/e2e/plants.spec.ts`: planting, planting beside text, nothing planted from the sky or a link or the form, the letter clear of the text and the same on every visit, the recolor, content tipping over the roller and lying flat again, the pointer, reduced motion, the still field, and two pixel checks of the shadows (a flower, and the title).
- Type check clean.
- Walked in the browser on the built server at both widths; [screenshots](../../phases/phase-3-yelsed-launch/screenshots/slice-2/).
- The backend is not touched by this slice.

## Decisions made while building

- **Growth holds the 800 ms ceiling for scenery.** The mock-up let a plant grow for 1100 ms and the letter come up over more than two seconds. Here a plant takes 800 ms, and the letter is up within 800 ms: 400 ms spread and 400 ms per flower ([decision 0003](../../decisions/0003-scenery-motion-may-take-800-ms.md)).
- **Nothing is measured before the fonts are in.** Text in a stand-in font stands somewhere else, which moved plants and changed the letter between visits.
- **The letter waits for the first measurement** when the device is slow, instead of being tried once at 600 ms and then never.
- **Left out, with the slice they belong to:** plants along the foot of pictures and headings (slice 3, the first slice with pictures), the plants in the garden beds (slice 4), the footer meadow that takes a visitor's flowers (slice 5), reveals that bring their shadow in with them (slice 6). The whole wordmark in flowers (`?bloemen=woord`), the flat horizon by address (`?horizon=plat`) and the mountain scene were review aids in the mock-up and are not built.

## Open

- Frame time on the owner's phone is still not measured, and this slice adds work per frame: the shadow pictures are uploaded when they change, and every plant is laid on the roller on every draw. `?veld=meten` shows it.
- A click in the middle of a line of text plants nothing when there is no open grass within reach beside or below it. The mock-up behaves the same.
- Planting by tap on Safari on an iPhone is not verified. The click listener now sits on the field itself, because that browser sends no click from plain text to a listener on the document; only a real phone proves it.
- Near a window edge a plant on the roller is sheared by the shared vanishing point, as in the mock-up.
- The letter is placed once for the window at load; a resize does not move it. Marked in the code.
- The video: the repository has no `video/` folder; the plan puts the clip in slice 6.

## Review

`/code-review medium` on the branch, against the upgrade branch.

- Round 1: 10 findings, all fixed. The largest: content over the roller was hidden from screen readers and from a search in the page (now unseen through opacity), and a new flower was measured at the size of an empty canvas.
- Round 2: 10 findings, all fixed. The largest: a double click that selects a word planted a flower, and plants stood through text after the page reflowed.
- Round 3: 10 findings, 9 fixed. The largest: a block of text kept its whole width clear although its words end long before (blocks of text are now marked `data-field-block="text"` and keep only their lines clear), and a letter outside a resized window was never placed again.
- Round 4: 8 findings, all fixed. The largest: a letter placed again came back orange after a visitor had recolored it, and one unlucky measurement could lose the letter for the whole visit.
- Round 5, the last the flow allows: 7 findings, 4 fixed. What has gone over the roller no longer takes presses, a flower of the letter reads its color when it comes up, every block is watched for a change of size, and a slow double click on a word takes back the flower its first click planted. These last fixes were not reviewed again.

Left open after round 5:

- **Every planted flower measures the whole page again** for its shadow, and each step of its growth uploads the picture of the standing shadows. On a phone this may cost frames. It belongs with the frame time measurement on the owner's phone: when that shows a problem, a new plant should only be added to the standing picture.
- **At the very end of the page the newsletter text lies tipped back a little on a phone** (about 9 degrees), because the sky opens again there and nothing can be scrolled further. Checked in the browser: the signup card itself lies flat at 390, 1280 and 1440 wide. Slice 5 puts the footer meadow below it, which ends this.
- **The calm ground under the labels of the signup form can sit a few pixels off** while the card is tilted. The tilting card is rebuilt in slice 5.

Judged, not changed:

- **A click close under the horizon gives a flower that already lies back on the roller.** The ground is drawn curved there and the flower is laid on the same curve, as in the mock-up. Keeping clicks off that strip would take away up to a quarter of the window once the page is scrolled.
