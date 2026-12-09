# Slice 4 handoff: Ook gemaakt and Over mij

Task `TASK-2.4`, part of `TASK-2`. Branch `feature/yelsed-launch-4`, stacked on `feature/yelsed-launch-3`. Worktree `/home/yelsed/Projects/blog-newsletter-yelsed-launch`.

## What was built

- **Ook gemaakt.** `HomeAlsoMade` lists the small projects of `config/projects.ts`; `SmallProject` shows one, standing straight in the field with one plant above it. A project that is out is a link and its plant is in flower. A project without a link is still on the way: a half grown plant and the tag "nog onderweg". Lua and TypeScript got their logo in `LanguageLogo`.
- **The sticker board.** `StickerBoard` lays the stickers of `config/about.ts` loose on the field. Each is a button: drag it with a pointer or a finger, or move it with the arrow keys. Every sticker is a file in `public/stickers/`. The mascots are Ferris and the whale of LÖVE; their credits are in `public/stickers/CREDITS.txt`, with those of the language logos.
- **Over mij.** `HomeAbout` has the two paragraphs, the cats and the three tiles. The menu has its link.
- **The cats.** `lib/dither/blockDrawing.ts` paints a drawing from ovals, shapes, lines and single cells and cuts it to hard edges in its own tones; `lib/drawings/cats.ts` holds the two cats. `CatDrawings` shows them as two buttons. A cat that is pressed or pointed at purrs: a heart in blocks rises, and a screen reader hears that it purrs. With reduced motion there is no heart.
- **The three tiles.** `RibbonMonitor` is a monitor with a ribbon turning on its screen, which turns toward the pointer; `MarkTreatments` is the mark, which a press walks through solid, dither, dots and characters, and which winks; `TilePlant` is a large plant that grows when it comes into the window, and a press sows the next one.
- **Parts from the component library**, copied as they are: small project, sticker and block drawing. `check.sh` compares all nine copies. New tokens went into the library first, and the sticker part there now also gives a mascot that is a picture its rim.
- **A part that draws itself after the page was measured asks the field for its shadow again**, through `useFieldShadow`.

## How it was tested

- Vitest: 194 tests, 49 of them new in `tests/unit/about.test.ts` and through the rule tests for the new components: every small project, sticker, cat and treatment has its sentences in both languages, every sticker is a file, every mascot has its credit, a grey edge of a drawing never becomes a colored tone, and the ribbon is the same for the same moment.
- Type check clean, and the site builds.
- **The browser tests ran on 2026-12-02, at the tip of the stack (`feature/yelsed-launch-6`), and are green**; see "The browser run" in the [handoff of slice 6](yelsed-launch-6.md). Screenshots of this section are in [slices-3-to-6](../../phases/phase-3-yelsed-launch/screenshots/slices-3-to-6/). What follows was written before that run. ~~Not run: the browser tests.~~ `tests/e2e/about.spec.ts` is written (both languages, no JavaScript, the stickers by pointer, keyboard and finger, the cats, the tiles, reduced motion, five widths), but the browser suite was not run for this slice or after the review fixes of slice 3: the machine was short of memory and the owner runs the browser at the end. Nothing of this slice has been seen in a browser yet, so there are no screenshots.
- No code review round was run on this slice yet.
- The backend is not touched by this slice.

## Decisions made while building

- **The ribbon is drawn by the page itself.** The mock-up loaded the whole motion study in a frame. Here `lib/scenes/ribbon.ts` holds the one model that is shown and draws it on a canvas of 240 by 160 cells.
- **The large plant grows in 800 ms** (mock-up: 2600 ms at first, 1400 ms after a press), and the heart rises in 800 ms (mock-up: 1100 ms), to hold the ceiling for scenery ([decision 0003](../../decisions/0003-scenery-motion-may-take-800-ms.md)).
- **The cats and the large plant are buttons**, so the keyboard reaches them. The mock-up had them as pictures that only a pointer could touch.
- **The sentence of a tile is one sentence.** The mock-up broke each in two for a reveal; the reveals are slice 6.
- **The whale is cut down to its circle** from the logo of LÖVE, and the credits say so, as its licence asks.

## Left out, with the slice it belongs to

- The cats walking in from the sides: slice 6, with the other arrivals.
- The reveal of the tiles and the small projects: slice 6.

## Open

- **The licences were checked from search results, not on the pages themselves**: Ferris as public domain (CC0) by Karen Rustad Tölva, and the logo graphics of LÖVE under the zlib licence. Worth one look by the owner at rustacean.net and the LÖVE wiki before the site ships.
- The wide menu bar has one more link. Whether it still fits beside the logo and the pill just above 75rem is not seen yet.
- Without JavaScript the stickers lie still and the cats, the mark and the plants are not drawn; the text of both sections reads in full.
