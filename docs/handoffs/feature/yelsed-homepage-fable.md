# Handoff: Yelsed homepage, three new options

For a fresh session (Fable). Task `TASK-2`, branch `feature/yelsed-launch`, worktree `~/Projects/blog-newsletter-yelsed-launch`. Work with `/des-flow` (design stage: `des-flow:design`). Do not write application code; this is still the design stage and needs Desley's approval first.

## The request

Give Desley **three genuinely different homepage options** for yelsed.nl. He has to be able to choose between them. Each one must be a complete, finished-looking page, at phone and desktop widths. His verdict on the latest attempt: "dit is echt veel te simpel. het moet echt vele malen mooier." The bar is award-level craft, not a tidy mock-up.

## Read first

1. `docs/handoffs/feature/yelsed-launch.md`, the whole history. The last sections cover 2026-11-24.
2. `DESIGN.md` for identity rules and what is locked.
3. `docs/phases/phase-3-yelsed-launch/design/inspiration/README.md`, Desley's references with captures. This is the most important input.
4. The project wiki: `brain lookup` on `LLM-Wiki/Wiki/projects/blog-newsletter/Yelsed Homepage Inspiration.md` and `Yelsed Launch.md`.

## Desley's inspiration (2026-11-24, his words summarised)

- **save.design**: the background and the flow of the motion. A 3D landscape sits behind the page, and a window rises over it with one sentence at a time.
- **creative.inc**: the story, the sticker availability, where the newsletter sits (a pill in the top centre), imaginative scroll placement, and doing fun things.
- **hilos.sh**: a fun doodle style. Not too serious.
- **craft.wild.as**: the pixel style does not have to be copied, but page elements that react with pixels are fun.
- **Three nature pins**: purple asters against a periwinkle sky, a torn paper edge opening onto a grass field with a person at an old computer, and a printed landscape footer. These bring the site back to nature with a calm feeling.
- **Across all of them:** do not overcrowd. Show what needs to be shown, no more and no less; other pages hold the rest.
- **Do not forget the stickers** (`frontend/public/stickers/*.svg`).
- "Lets fking build a nice website."

## Locked, keep exactly

- The animated Cut Loop Wink logo and the Krona One wordmark (`design/cut-loop-wink.svg`, `design/yelsed-logo-wink.svg`). The SVG `<defs>` in `design/yelsed-shade.html` hold the exact vectors.
- The fonts: Unbounded for headings, with the approved heavy treatment and a chartreuse (`#c8f359`) accent, Onest for text, and Krona One for the wordmark. `design/yelsed-home-type.css` embeds Onest and Unbounded.
- The 3D models and the ordered-dither shader language. Renderers to reuse: the seed pod and six other subjects in `design/yelsed-ascii-motion.html` (`?embed=pod`), the terrain in `design/yelsed-landscape.html`, and the street with trees and shade in `design/yelsed-shade.html` (Desley loves this as the Treeees case).
- Real projects only: Treeees (`https://github.com/yelsed/treeees`) and Fuyf (`https://fuyf.nl/party/voorbeeld`). Reuse the copy from `design/yelsed-homepage.html`. Show projects as 3D mock-ups in the house style, **not product screenshots**. Real screens are too big a style break.

## What has already failed (do not repeat)

- A hard dark/cream split between the opening and the work: "two sites stacked". Desley said everything except the fonts and the 3D model was wrong.
- Dither on product screenshots that sharpens on scroll (`design/yelsed-grain-study.html`): wrong because it shows real screens.
- The shader homepage (`design/yelsed-shader-home.html`): one dark surface, the seed pod, and the shade street with grain steps. "Nog niet de goede richting."
- The meadow homepage (`design/yelsed-meadow-home.html`, captures in `design/meadow-home/`). It combined a periwinkle sky, a dithered meadow behind the page, a pixel lens under the pointer, draggable stickers on white tiles, doodles, a terminal window with three sentences, Treeees and Fuyf scenes on paper cards, and a torn paper newsletter over a footer with a pixel desk and cat. Verdict: far too simple. Reading of why: it collected every reference as a feature, but none of them was executed at the craft level of the references. The doodles were a few thin lines, not a style. The stickers were flat app-icon tiles. The scenes were small boxes in cards. The meadow was a dither texture, not a place. Nothing had the density, finish or surprise of save.design's landscape or hilos's illustration.
- Earlier rounds, also rejected: generic hero plus project grid, an isolated poppy opening, and a landscape with ruled navigation.

## How to make the three options

- Make each option a different **concept**, not one layout with three palettes. For example: (1) a landscape journey where the camera travels through one continuous 3D dithered world and the projects are places in it; (2) a hand-drawn, doodle-first world in which stickers, doodles and 3D models live together like a lively sticker sheet or desk; (3) a pixel-reactive editorial page where elements break into pixels and rebuild, with nature in calm printed panels. These are only starting points; invent better ones.
- Each option needs: a header with the logo and a newsletter entry, the opening, Treeees and Fuyf, the newsletter signup (prototype only, sends nothing), and a footer that brings in nature. Keep it uncrowded.
- Craft standard: real illustration or rendered depth wherever art appears, deliberate typography at every size, motion choreographed across the scroll, and at least one interaction that makes someone smile. Use Impeccable (`impeccable` skill) to check the work, not to choose the direction.
- Respect reduced motion. Keep the page readable without WebGL. Do not let content scroll horizontally. Text must not sit unreadably on texture.
- Put the files in `docs/phases/phase-3-yelsed-launch/design/`. Use self-contained HTML (`yelsed-home-option-a.html` and so on) and screenshots per option at 390 and 1365 px in a subfolder.
- Show the three options side by side on one comparison page with phone and desktop captures, and let Desley choose with AskUserQuestion. Write his answer into `yelsed-launch.md` and the wiki.

## Hosting and tools (lessons from this session)

- `/tmp` hit its quota once: the Claude Bash tool failed entirely until a 3.3 GB Treeees temp folder was removed. Check `df -h /tmp` if Bash fails with "Disk quota exceeded". Ask before deleting other projects' files.
- Hosting: on `paperclip`, run `python3 -I -m http.server <port> --bind 127.0.0.1` from the design folder with Bash `run_in_background`. Then run `dev-portal link <file> --name "..."` from the worktree. URLs take the form `https://blog-newsletter-yelsed-launch.paperclip.procrast.nl/<file>`. Files you only copied are not linked; they must sit under a served folder.
- Playwright MCP may only write files under `~/Projects/blog-newsletter` (use `.playwright-mcp/`). Copy captures into the worktree afterwards. `browser_run_code_unsafe` with a script file is the fastest way to capture many scroll states.
- Pinterest pin images are saved in `design/inspiration/`. The pages themselves need no login for their `og:image`.
- Desley talks through the dev-portal channel from his phone; answer there briefly and in the terminal. Write in Dutch for him, and do not use em or en dashes.
