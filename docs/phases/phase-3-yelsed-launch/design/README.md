# Launch design review

Open [`index.html`](index.html) and use the **Screen** and **State** selectors to inspect the proposed launch. The top strip belongs to the review, not the website. Passkeys, email links and recipient counts are simulated. No address is submitted and nothing is sent. The isolated design is not application code.

Earlier logo explorations: [Marks drawn from the work](yelsed-values-marks.html), [Cut Loop refinements](yelsed-cut-loop-comparison.html), and [five beeldmerken](yelsed-personal-marks.html) are review history only.

Logo decision: the animated Cut Loop Wink (`cut-loop-wink.svg`, lockup `yelsed-logo-wink.svg`). Optional large-version treatments are ordered dither, dot screen and ASCII. [Logo history](logo-history.html) lists every board in order, ending with [round 15](yelsed-beeldmerk-opus-15.html). Next: the homepage design and visual design portfolio.

Current review: [Homepage with live dither](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-homepage-review.html). [Source](yelsed-homepage.html), [desktop](screenshots/homepage-live-dither-desktop.png), [phone](screenshots/homepage-live-dither-phone.png), [work section](screenshots/homepage-live-dither-work.png). The homepage has one turning seed pod from the original motion board, no finish selector, quiet navigation, and a separate section that explains Treeees and Fuyf using their real interfaces. The reference notes live on the review page, not on the homepage. See [the previous Mobbin composition](yelsed-mobbin-home.html) for the rejected stills and navigation.

The source preview uses the bundled Onest and Unbounded fonts; see [font licenses](font-licenses.txt). The separate motion board still has all seven scenes and the four finishes.

Standalone case study direction: [Waar is de schaduw?](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-shade-review.html). [Source](yelsed-shade.html), [without trees](screenshots/street-shade-before.png), [with trees](screenshots/street-shade-desktop.png), [phone](screenshots/street-shade-phone.png). The owner wants this on its own page, not on the homepage. [Landscape in motion](yelsed-landscape.html) remains an earlier direction.

The owner rejected the [poppy opening and texture comparison](yelsed-opening-motion.html). Keep it, [workbench](yelsed-workbench-v2.html) and the [earlier homepage](yelsed-home-and-work.html) as review history. The [seven-shape board](yelsed-ascii-motion.html) is the source study, not an implemented library. Reader and admin behavior still lives in `index.html`.

## Surfaces and reused parts

| Surface | Reuse and change | Review states |
| --- | --- | --- |
| Homepage | Keep the branch’s site header, sticker artwork, typography, and `NewsletterForm` fields and buttons. Put a short Yelsed introduction next to the newsletter card on desktop and before it on mobile. Move contact and privacy out of the signup path. | Empty fields, invalid address, pending, request failure, neutral receipt, resend and invalid resend. |
| Reader email links | Keep the existing verification and unsubscribe page roles, notices and Maizzle templates. Add recovery and let a rejoining reader confirm again. The body footer uses a confirmation page; any provider-required one-click action is handled separately during implementation. | Sample confirmation and issue, checking, confirmed, unusable link, interrupted confirmation, unsubscribe pending/complete/failure/invalid, rejoin and resend. |
| Admin sign-in | Keep the optional email and WebAuthn button, with a recovery path rather than adding a password. | Ready, waiting, interrupted, enrollment, expired, recovery. |
| Admin list | Keep the current Emails dashboard and New email action. Render the persisted issue state, not an inferred inbox result. | Empty, loading, list unavailable, populated and long subject. |
| Composer | Keep the existing editor and preview layout, all production block types and media upload. The prototype exercises the text block. Separate live unsaved preview from the saved revision used for test and bulk sending. Reserve red for the confirmed bulk action and failures. | Empty, dirty, saving, saved, test pending/queued/failure, send review, queue failure, queued, in progress, provider accepted, partial, save/preview/upload errors and long subject. |

The first release has no navigation to an unpublished blog or portfolio. The contact address shown is illustrative. Confirm the actual address, legal and privacy copy, and public language before shipping. The public mock-up retains the branch's English copy for this review; the approved implementation can use Dutch by default.

## Browser captures

- Before and after: [desktop homepage](screenshots/homepage-desktop-comparison.webp), [phone homepage](screenshots/homepage-phone-comparison.webp), [desktop sign-in](screenshots/sign-in-comparison.webp).
- Phone state sheets: [signup](screenshots/home-states.webp), [reader email links](screenshots/reader-states.webp), [passkey](screenshots/login-states.webp), [issue list](screenshots/list-states.webp), and [composer and delivery](screenshots/editor-states.webp). The hosted prototype rendered 51 states without horizontal overflow at 390 px. The signup page also fit at 320 px and 1280 px.
- The black strip is review tooling. Use the interactive prototype to move from signup to a confirmation email and from a saved draft to a simulated test and queued send.

## Exit gate

Approve the home hierarchy, copy direction and send behavior in DES-FLOW before writing app code. Test browser states and handoff behavior against the [phase checklist](../../phase-3-yelsed-launch.md). The comparison baseline is the chosen feature branch, not a deployed website: the apex did not resolve, and the branch composer requires a backend admin session. The protected composer comparison uses its source layout, not a captured authenticated session.

## Three homepage options (2026-11-24)

`yelsed-home-options.html` compares `yelsed-home-option-a.html` (a day in the valley), `yelsed-home-option-b.html` (the sketchbook) and `yelsed-home-option-c.html` (print in pixels). Captures are in `home-options/`. `yelsed-home-scenes.js` holds the shared Treeees street and Fuyf party scenes. None is approved; Desley will name the parts to combine.

## Option D and the tracing sheet (2026-11-24)

- `yelsed-home-option-d.html`: "Eén zon". Made after Desley reviewed A, B and C. One flat field of dither, one draggable sun, shadows for everything marked `data-cast`.
- `yelsed-doodle-sheet.html`: the twenty placeholder doodles with empty boxes, so Desley can redraw them in two or three poses.
- Captures: `home-options/option-d-desktop-1..6.png` and `option-d-mobile-1..5.png`.
