# Yelsed design system

Yelsed is Desley's company site and a personal newsletter. The homepage is one field under one sun: option D, "Eén zon", which the owner locked in on 2026-11-30 (`docs/phases/phase-3-yelsed-launch/design/yelsed-home-option-d.html`). This document describes that design as it is built. The earlier direction, a laptop lid covered in stickers with a chartreuse accent, is history; its studies stay in `docs/phases/phase-3-yelsed-launch/design/`.

## The idea

A visitor stands in a field. The sun stands in the sky and can be dragged; everything on the page that stands up casts a shadow away from it: the title, the pictures, the plants, the cats. The field is drawn in ordered dither on one grid, and every drawing on the page sits on that same grid, so the page reads as one material. Down the page the day passes, from dawn at the top to night at the foot.

"Fits the theme" means nature: field, plants, soil, light. It does not mean a color or an effect.

The link between nature and technology is personal: the work should help the environment. Keep that in the visual direction without implying an impact that has not been shown.

## The logo

The mark is the Cut Loop Wink, chosen on 2026-11-23: Cut Loop with one open round eye and one closed eye (`docs/phases/phase-3-yelsed-launch/design/cut-loop-wink.svg`). The wordmark is drawn with the redrawn, flat-cut `y`. The mark winks when someone points at or taps it; the still wink is its resting frame, and reduced motion keeps it still. The small header mark and the favicon stay solid. Ordered dither, a dot screen and characters are treatments for large versions only, as on the second tile of Over mij; coarse pixels are out. The path to this decision is in [the logo history](docs/phases/phase-3-yelsed-launch/design/logo-history.html). Do not draw new symbol alternatives unless the owner reopens the decision.

## Tokens

The tokens live in the component library (`~/Projects/penpot`): `themes/yelsed-field.css` for color and `components/yelsed/tokens.css` for type, space, size and motion. The site holds copies in `frontend/assets/css/yelsed/`, and `check.sh` refuses a copy that differs. A value that is missing gets a token in the library first. Tests refuse a raw color, size, angle or duration, an unknown token and a square bracket in a class, in every component of the public site.

- **Color.** Ink `--ink` (a deep green), paper `--paper`, the lighter slip `--slip`, and one accent, the orange `--accent`. The field and the sky take their tones from the time of day. The accent marks a real action or the thing being read; it never carries a status by itself.
- **Type.** Unbounded for display, set tight and heavy; Onest for text. Both are served from our own origin ([decision 0004](docs/decisions/0004-fonts-are-served-from-our-own-origin.md)).
- **Lines.** Rules are 3 px in ink. Surfaces are flat: no soft shadows, no glass, no rounded cards. The only shadows are the ones the sun casts.

## Parts

Each part is a folder in the component library with its styles and a README, copied into the site as it is: brand, pill link, press button, section heading, project row, small project, sticker, block drawing, copy button, status line, signup field, language toggle, menu, plant and dither reveal.

- **Menu.** A dark bar on a wide window, with a marker that slides on a spring to the link under the pointer or of the section being read, and a vine that grows along under it. Up to 75rem it folds into one button that springs open.
- **Pictures stand in the field.** The Treeees street is lit by the sun of the page. The invitation, the browser window, the monitor, the cats and the swallow each cast a shadow. Low plants come up along the foot of a picture or a heading.
- **Drawings in blocks.** The cats and the swallow are painted from simple shapes and cut to hard edges in their own tones (`frontend/lib/dither/blockDrawing.ts`). Their colors are those of the animals, not tokens.
- **Stickers** lie loose on the field under Ook gemaakt and can be moved. Mascots of other projects keep their credit in `frontend/public/stickers/CREDITS.txt`.
- **The signup** is one large field with an ink border and the press button against it. It answers in one line under it.

## Motion

Motion is a core value of the site, and it follows two rules ([decision 0003](docs/decisions/0003-scenery-motion-may-take-800-ms.md)).

- **Feedback** answers the visitor and stays under 300 ms: a press, a hover, the marker of the menu. Interactive parts move on the spring of the component library.
- **Scenery** plays once when something first comes on screen and may take up to 800 ms: a plant growing, the trees of the street, a block revealed in dither, the cats walking in, the swallow flying in.

What starts below the first screen is revealed through masks of ordered dither, in cells as large as those of the field, and its shadow comes in with it. With reduced motion nothing is hidden, nothing travels and nothing loops; the page stands as it will end up. Without script and without WebGL the page reads in full: the field has a still fallback ([decision 0005](docs/decisions/0005-the-field-is-drawn-live-with-a-still-fallback.md)), and the street is told in a sentence.

## Layout

Mobile first; the same layout widens. A section is a heading with an optional aside, then its content on a grid of seven and five parts on a wide window and one column on a narrow one. Text keeps a readable measure. Nothing runs wider than the window at 320 px.

## Words

Dutch is the default; English is the other language. Every sentence lives in the locale files. Labels are literal: a button says what it does. No invented clients, no claims of scheduled issues, no portfolio work that does not exist, and no link to a section that is not built. Company contact, business information and legal copy need the owner's approval before launch.

## The admin

The admin is a working surface and keeps its own, older styles until it is rebuilt: a minimal sign-in, a list, and the editor beside its preview. On a phone the editor comes before the preview. The field, the plants and the stickers stay on the public site.
