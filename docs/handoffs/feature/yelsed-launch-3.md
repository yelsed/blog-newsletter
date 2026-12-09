# Slice 3 handoff: Werk, the open source rows and the menu

Task `TASK-2.3`, part of `TASK-2`. Branch `feature/yelsed-launch-3`, stacked on `feature/yelsed-launch-2` (pull request #4), which is stacked on the upgrade (#3) and slice 1 (#2). Merge #2, #3 and #4 first, then this one. Worktree `/home/yelsed/Projects/blog-newsletter-yelsed-launch`.

## What was built

- **Werk.** `HomeWork` lists the projects of `config/projects.ts`; `WorkProject` shows one with its picture and its text. Adding a project is one entry there and its sentences in the two locale files. A project without a link gets no button.
- **The Treeees street.** `lib/scenes/street.ts` holds the model and its shaders, moved from the mock-up; `StreetScene` draws it. Its light is the sun of the page: drag the sun and the shadows of the four trees turn. The trees come up when the street scrolls into the window. Where WebGL cannot draw it, a sentence says what stood there.
- **The Fuyf invitation.** `PartyInvite` is an invitation a visitor can answer. The line under it says who is coming, in the language that is set, and a yes throws confetti. Nothing is sent anywhere.
- **Grubhub.** `BrowserSketch` draws the site as a browser window with its real address in the bar, as in the mock-up.
- **Open source.** `OpenSourceRows` shows the five projects as rows, each a link, with the logo of its language (`LanguageLogo`).
- **The menu.** `SiteMenu` is the dark bar on a wide window, with a marker that slides on a spring to the link under the pointer or of the section being read, and a vine that grows along under the bar. Up to 75rem it folds into one button that springs open into the list, with the flags inside. Its links come from `config/menu.ts`: Werk, Open source, the newsletter (in the folded list only) and GitHub. Over mij and Contact get their link in the slice that builds their section.
- **The header on a narrow window** has the folded menu and the pill again, with one word: "Nieuwsbrief". Under 22.5rem the three do not fit; the pill goes and the menu, which holds the same link, moves to the far side.
- **"Bekijk mijn werk"** is in the opening.
- **Plants along the foot of pictures and headings.** Anything marked `data-field-rooted` gets low plants along its foot, in front of it, when it comes near the window. A heading gets fewer, and none on a narrow window.
- **Parts from the component library**, copied as they are: press button, section heading, project row and menu. `check.sh` compares all six copies with the library. New tokens went into the library first: the project title size, the section and project gaps, the card, stripe and scallop sizes, the language logo sizes, the menu sizes, the code font, `--accent-stripe` and the four vine tones.

## How it was tested

- Vitest: 145 tests, 23 of them new in `tests/unit/work.test.ts`: every project and every menu link has its sentences in both languages, the spring rests on its target and follows a new one without a jump, the same vine for the same numbers, the confetti, the street model and the direction of its light.
- Playwright at phone (390 by 844) and desktop (1280 by 800), new in `tests/e2e/work.spec.ts`: the work in Dutch and in English and without JavaScript, every menu link leads to a section that exists, the bar and its marker, the folded menu (open, Escape, a press beside it, a link), the narrowest window, the pill, the invitation by pointer and by keyboard, reduced motion, the street drawn and lit by the sun, no WebGL, a long title, the plants along a foot, the keyboard path, and six widths from 320 to 1920 px.
- Type check clean.
- Walked in the browser on the built server at 390, 1280 and 1440 wide. The screenshots are not saved in the repository yet.
- One code review round, ten findings, all fixed. The browser suite ran after those fixes on 2026-12-02, at the tip of the stack (`feature/yelsed-launch-6`), and is green; see the [handoff of slice 6](yelsed-launch-6.md). Screenshots are in [slices-3-to-6](../../phases/phase-3-yelsed-launch/screenshots/slices-3-to-6/).
- The backend is not touched by this slice.

## Decisions made while building

- **The pill comes before the menu in the page.** The mock-up has the menu first and reorders it on a wide window, so the Tab key would visit the menu before the pill that stands left of it. Here the order in the page is the order a wide window shows; a narrow window swaps the two by style.
- **The trees grow in 800 ms** (mock-up: 1600 ms) and the confetti falls within 792 ms (mock-up: 1320 ms), to hold the ceiling for scenery ([decision 0003](../../decisions/0003-scenery-motion-may-take-800-ms.md)).
- **The words on the orange top of the invitation are ink.** The mock-up had them in the slip tone, which measures about 2.9 to 1 on the orange; ink reads at more than 4.5 to 1.
- **The invitation keeps room under its last line**, so the plants along its foot do not stand over "4 komen er".
- **The gear of the Rust logo turns in 800 ms** (mock-up: 900 ms), under the same ceiling.
- **The tests of slice 2 pick their spot of open grass by looking for one.** They used a fixed spot above the first line of the opening; the button moved that line up onto the roller.

## Left out, with the slice it belongs to

- The street coming on screen in coarse cells that sharpen: slice 6, with the other reveals.
- The glide of the page to a section after a press on a menu link: the page jumps there, below the sky. Slice 6, if the owner wants it.
- Credits for the Rust and JavaScript logos: slice 4, with the credits for the mascots.

## Open

- **Without JavaScript the folded menu cannot be opened.** The page still reads in full and the pill still leads to the form, but on a narrow window the links to Werk and Open source are out of reach.
- **A graphics chip that drops the street leaves the sentence**, and the street does not come back until the page is loaded again.
- On a window lower than 24rem a section reached through the menu lands below the line where the menu counts it as read, so the marker stays on the section before it.
- Not verified on a real phone: the folded menu and the invitation under a thumb, and the frame time with the street in the window (`?veld=meten`).
