# Yelsed design system

Yelsed is Desley’s company site and a personal newsletter. Preserve the existing feature branch’s covered laptop lid: topic stickers, a warm paper surface in light mode, dark laptop plastic in dark mode, and chartreuse to mark a real action. This is the existing visual world, not a replacement brand.

Design review decision: keep the sticker artwork. The owner found the first homepage composition too basic. Establish the Yelsed logo first, then use it to drive a more distinctive composition. The first mock-up’s typed name and dot are not a selected logo.

The owner chose the animated Cut Loop Wink on 2026-11-23. The mark is `docs/phases/phase-3-yelsed-launch/design/cut-loop-wink.svg`: Cut Loop with one open round eye and one closed eye. `yelsed-logo-wink.svg` pairs it with the unchanged Krona One wordmark. Motion has two modes: a wink on a loop for large or loading moments, and a wink when someone points at or taps the header logo. The still wink is the resting frame and reduced motion keeps it still. Ordered dither, dot screen and ASCII are optional add-ons for large versions only; coarse pixels is out. Small marks and the favicon stay solid. `yelsed-logo.svg` and `cut-loop.svg` remain as history. The full path to this decision is in [the logo history](docs/phases/phase-3-yelsed-launch/design/logo-history.html). The wordmark is the approved Krona One wordmark with the redrawn, flat-cut Fuyf-inspired `y` in `yelsed-wordmark.svg`. Do not draw more symbol alternatives unless the owner reopens the decision.

The owner chose a work-first homepage: show what Desley makes before asking visitors to subscribe. Keep the newsletter easy to find and do not invent portfolio work for launch. Use the dark workbench surface for the feature block with the approved heavy Unbounded heading and chartreuse second line. This choice does not remove the light theme.

Keep the small header mark and favicon solid. Large logo lockups can use texture. The site can also use motion artwork in dedicated background areas, provided the content stays legible without it.

The owner wants a mark that stands out on its own, can animate, and can be recolored without losing its identity. It must work as a static, single-color shape before adding motion, and respect reduced motion. The wink answers the personal meaning: dry humour on top of the stepped, hard-working Cut Loop.

Personal references supplied by the owner: fun, humor, hard work, music, football, perseverance, code, family, art and greenery. A working interpretation is playful persistence: make the work feel approachable without making it look careless. This is a proposed emphasis, not approval to change the logo or turn the interests into literal icons.

For new logo studies, start from what Desley makes and stands for. Connect the shape to a concrete value or project before drawing it, rather than attaching a story to an existing shape. Keep the working logo and exact wordmark unchanged until the owner chooses a replacement.

The owner approved the heading treatment from [Botanical Signal](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-botanical-signal.html): tightly set, heavy Unbounded with a chartreuse second line. Carry that to the next homepage design. The dithered iris is not the direction. The first integrated leaf and sprout read like a gardening company; explore beyond botanical letterforms. Keep the existing stickers, separate from the logo.

## Motion and imagery

Motion design is a core Yelsed value. Pair natural subjects with the visible logic of terminal graphics: depth from real 3D surfaces, ordered dither as a material, and ASCII where characters add something. Reuse scenes and finishes across the site rather than inventing a new effect for every section. The page remains readable and usable when motion is off.

The link between nature and technology is personal: Desley wants what he makes to help the environment. Keep that motivation in the visual direction without making earnings the homepage pitch or implying environmental impact that has not been demonstrated. His cats can add a small personal detail; they are not a new mascot decision.

[Spade](https://mobbin.com/sites/spade-76e47620-8057-4939-bcf9-ac60389bccc1/335162fb-fa2e-487c-8283-0dc83d72b4f5/preview) is a reference for animated 3D and scroll choreography. [Mistral](https://mistral.ai/) is an aesthetic reference, not a layout or palette to copy.

## Foundations

- Replace Bricolage Grotesque. Use Krona One for the wordmark and keep Unbounded for the approved homepage heading treatment. Use short editorial headings, readable measures and literal field and action labels.
- Keep the tokens in `frontend/assets/css/main.css`: chartreuse `oklch(72% 0.22 135)` with dark text on it, warm light neutrals and cool dark neutrals. Muted text, focus and error states must meet contrast on both surfaces. Color never carries status by itself.
- Use the repository’s topic stickers. The laptop, music note, lightning bolt and star have jobs as recognizable topic marks, not generic icons. Keep them out of reading and tab order and off controls. No stock imagery or glass effects.
- Use the existing header, rounded signup card, field and notice patterns. Start with one public column. On wide screens, the company introduction and newsletter card can sit beside each other. Business and contact information belongs below the main task.
- Browser color preference drives light and dark. Keep the signup card’s existing tilt only when it does not affect focus or reading, and provide a static surface for reduced motion and touch. Avoid motion on status changes that need to be read.
- The admin is a working surface. Preserve the minimal sign-in, list and existing editor/preview pairing. Keep stickers on public surfaces only. On phones, the issue editor comes before its preview; send controls must still be usable by touch and keyboard.

No fake customer logos, scheduled issue claims, invented portfolio work or navigation to unreleased public sections. Company contact, business information and legal copy require owner approval before public launch.
