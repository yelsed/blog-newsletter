# Yelsed launch handoff

Local task: `TASK-2`. Branch: `feature/yelsed-launch`, based on `origin/feature/first-mail-template` (`fbdb149`). Worktree: `../blog-newsletter-yelsed-launch`. No pull request, application change, or deployment in this planning stage.

## Resume here: homepage design

Desley said the live-dither revision is “iets beter”. It is the current comparison baseline, not approval of the homepage. `TASK-2` is In Progress; the last DES-FLOW checkpoint is `pickup done`. `3a2982c` records the accepted logo; the later design files and handoff are local, uncommitted work. Reuse this worktree and preserve its changes.

- **Open first:** [the current homepage](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-homepage.html) and the [reference review](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-homepage-review.html). The canonical files, screenshots and earlier iterations are in the [design directory](../../phases/phase-3-yelsed-launch/design/README.md). The portal copies live in `~/Projects/blog-newsletter/docs/handoffs/`.
- **Keep:** the approved Cut Loop Wink and Krona One wordmark, the Unbounded heading treatment, a work-first homepage, and motion that connects code and nature. `yelsed-homepage.html` shows an original turning seed pod via `yelsed-ascii-motion.html?embed=pod`. Keep the finish controls on the motion board and [Waar is de schaduw?](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-shade-review.html) on its own page.
- **Next review:** use Impeccable on the visible page. Start with the transition from the dark opening to **Mijn werk**. Show it on mobile and desktop, and let Desley identify what still does not feel right before changing the rest. Use the real sites behind the Mobbin references for interaction and composition; do not put the reference board or finish switcher back in the homepage.
- **Verified:** hosted Chromium at 320, 390, 768 and 1365 px, both bundled fonts, changing dither frames, reduced motion, work navigation, project images, separate case study, and seven scenes in the standalone board. No reusable application motion library, production integration, or portfolio approval yet. Do not start application implementation before approval.

The owner chose the existing feature branch for further work and `yelsed.nl` for the company's site. The first release is the company homepage and newsletter; projects and blog come later. Post publication and issue sending are independent. See the [phase checklist](../../phases/phase-3-yelsed-launch.md) and [publishing decision](../../decisions/0001-post-publication-and-newsletter-sending-are-independent.md).

Published and compared against the branch homepage at 390 px and 1280 px: [Yelsed.nl launch plan on dev-portal](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-launch-plan.html). The named card uses a copy in the original session checkout because the portal does not serve files written outside that checkout. The two HTML files matched byte for byte.

Coolify is the chosen deployment target. The old Bunny account is not usable; the plan uses persistent local media. Retain Proton inbound DNS. The outbound mail provider and proof of a staging release remain open.

The owner accepted the plan. [Launch design on dev-portal](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-launch-design.html) covers the company homepage, email consent flow and admin composer. The [design directory](../../phases/phase-3-yelsed-launch/design/README.md) has the mock-up and comparison captures. No backend or actual mail or passkey is used by the prototype. The current feature branch is the comparison baseline because the production apex does not resolve.

Review outcome: not approved. Keep the stickers, but make the homepage less conventional. The next design step is logo exploration, then a homepage revision using the selected identity. Both Maizzle templates reference the same existing purple mark under `emails/images/logo.png`; the repository does not establish whether it is the company identity. Do not treat it or the mock-up’s typed wordmark as approved.

The owner asked for a new logo, not a revision of the purple mark. The [logo board](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-logo-directions.html) shows three new marks: Cut Y, Signed Y, and Grid Y. The matching source is in the design directory. No identity is selected or installed.

The [earlier Sweep, Compact loop and Open tail studies](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-shared-y.html) explored related but separate drawings. They are retained as review history only.

Reuse the exact Fuyf `y` geometry as the first letter of Yelsed. Fuyf keeps its own wordmark unchanged. The [original proof](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-exact-fuyf-y.html) pairs the unchanged path from `list-app/docs/brand/fuyf-mark.svg` with Yelsed’s lettering.

The [type comparison](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-type-comparison.html) remains narrowed to Unbounded and Krona One. The owner rejected the first standalone symbols (Sticker Cut, Open Frame and Fold), preferring painterly botanical art, greenery, image-derived dither and pixel treatments, ASCII and the existing sticker language. [Botanical signal](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-botanical-signal.html) tests those treatments on a public-domain iris plate and proposes a simplified stamp. Verified desktop and phone, distinct renders, replay completion, and reduced-motion mode. Source: `docs/phases/phase-3-yelsed-launch/design/botanical-signal.html`. Final artwork, mark, font and homepage are not approved.

References: owner-supplied Swirl dither image, [Magnus Atom’s flower study](https://nl.pinterest.com/pin/369365606970496121/), and [Köhler’s iris plate](https://commons.wikimedia.org/wiki/File:Iris_%C3%97_germanica_-_K%C3%B6hler%E2%80%93s_Medizinal-Pflanzen-211.jpg). Only the public-domain plate crop is embedded.

The owner approved Botanical Signal’s heavy Unbounded heading with a chartreuse second line, declined the dithered image direction and asked for a beeldmerk built into the wordmark. The [integrated comparison](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-integrated-mark.html) keeps the exact Fuyf `y` and tests Leaf cut and New shoot as the final `d`. It was verified at 390 and 1280 px, with both fonts, a single-color option and 16/32 px extracts. Source: `docs/phases/phase-3-yelsed-launch/design/integrated-mark.html`. No mark has been selected.

The first integrated marks read too much like a gardening company to the owner. The [ten-direction wordmark board](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-wordmark-directions.html) compares custom `e`, `l`, `s`, `d` and `el` letterforms across five visual directions. It retains the exact Fuyf `y`, the approved heading style and both companion typefaces. Verified in Chromium at 320, 390 and 1280 px, including header and 16 px sizes, contrast options and keyboard shortlisting. Source: `docs/phases/phase-3-yelsed-launch/design/wordmark-directions.html`. Next: owner shortlists a direction before refining the final mark and homepage.

Owner shortlisted Pixel Stair only and said the hand-drawn `y` does not fit as shown. The [Pixel Stair workbench](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-pixel-stair.html) compares the original stair with two refinements, using the identical shape as the final `d`, standalone mark and 16/32 px icons. It compares a matching typed `y`, a pixel-cut `y` and the unchanged Fuyf `y`. Unbounded and Space Grotesk expose real variable weights; Krona One remains fixed. Spacing, initial gap and mark size are adjustable. Verified in Chromium on phone and desktop. Source: `docs/phases/phase-3-yelsed-launch/design/pixel-stair.html`. Final mark, initial and settings are open.

Owner selected Krona One and requested a recognizable pixel conversion of the actual Fuyf `y` and a separate beeldmerk next to the name. The [Krona One lockup](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-krona-lockup.html) uses an outlined Krona One `elsed`, a 17 × 29 sample of Fuyf’s original stroke traced as vector steps, and a standalone Step Stamp proposal. Verified in Chromium at 320, 390 and 1280 px. The one-color `yelsed-lockup.svg` and `step-stamp.svg` proofs in `docs/phases/phase-3-yelsed-launch/design/` render without fonts. The symbol and fitted lockup are not approved.

The owner rejected both the traced `y` and Step Stamp. Keep Krona One and the separate symbol layout. The initial and beeldmerk are open again; neither rejected asset should be applied to the homepage.

The owner confirmed the initial still needs to reference Fuyf. The [new loop initial](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-loop-initial.html) retains the crossed loop but widens it, fits the stroke weight to the Krona One outlines and uses flat terminals. Verified at 390 and 1280 px, including a 136 px header-size wordmark. Source: `docs/phases/phase-3-yelsed-launch/design/loop-initial.html`. The wordmark redraw is for review. No replacement standalone symbol has been selected.

Owner approved the redrawn Krona One wordmark for now. Its exact geometry and spacing are saved in `docs/phases/phase-3-yelsed-launch/design/yelsed-wordmark.svg`. The new [Cut Loop proof](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-cut-loop.html) pairs a standalone curved loop with a stepped edge beside that unchanged wordmark. Verified at 320, 390 and 1280 px, plus an open counter in the exported 16 px icon. `cut-loop.svg` is a proposal, not an approved logo asset.

The owner kept Cut Loop as a candidate and asked for more options. The [beeldmerk shortlist](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-beeldmerk-shortlist.html) preserves both Cut Loop and the exact wordmark and adds Tile Join, Brush Cut and Print Shift. Verified at 1280 and 390 px, including the standalone mark, one-color header and 16 px proofs for each. Source: `docs/phases/phase-3-yelsed-launch/design/beeldmerk-shortlist.html`. No symbol has been selected.

The owner prefers the original Cut Loop from the shortlist and asked to revisit dither, ASCII and pixel-like artwork. The [artwork variations](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-artwork-variations.html) share a large crop sampled from the original vector. Ordered dither, ASCII print, coarse pixels and a round-dot screen can be compared with no artwork. The exact header lockup and solid favicon specimens stay fixed. Keyboard controls and rendering checked at 320, 390 and 1280 px. Source: `docs/phases/phase-3-yelsed-launch/design/artwork-variations.html`. These are artwork studies, not a final symbol or homepage approval.

The owner clarified that the background artwork did not answer the logo request and wanted new symbols with a clearer connection to Yelsed. The [complete logo options](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-full-logo-options.html) compare Desk Lamp for the workspace, Open Notebook for the writing, and Prompt Key for the experiments. Cut Loop is the unchanged reference. The board applies solid, dither, ASCII and pixels to each beeldmerk within the full lockup; the wordmark and small solid proofs do not change. Verified with keyboard controls at 320, 390 and 1280 px. Source: `docs/phases/phase-3-yelsed-launch/design/full-logo-options.html`. No final symbol is approved.

The owner still preferred Cut Loop. Desk Lamp, Open Notebook and Prompt Key felt like things that already exist. [Shapes from the name](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-abstract-marks.html) compares Inside Step, Cross Join and Type Cut, based on Cut Loop or the approved letterforms. The exact Cut Loop and wordmark remain in the comparison. Keyboard selection for solid, dither, ASCII and pixels and layouts at 320, 390 and 1280 px were verified. Source: `docs/phases/phase-3-yelsed-launch/design/abstract-marks.html`. The symbol choice remains open.

The owner locked the original Cut Loop and the already approved Krona One wordmark for now. `docs/phases/phase-3-yelsed-launch/design/yelsed-logo.svg` preserves the exact original solid lockup. [Yelsed design questions](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-design-questions.html) was checked at 320, 390 and 1280 px with keyboard selection, live preview and copyable answers. Source: `docs/phases/phase-3-yelsed-launch/design/design-questions.html`.

Questionnaire answers: lead with what Desley makes, use the dark workbench surface for the homepage feature block, and put texture on the beeldmerk in large logo lockups. No first texture selected. The owner wants a recognizable mark that can animate and work across colors. Cut Loop is still the best option so far, but the owner does not yet see a connection to their work or interests. Keep the current lockup unchanged while identifying that connection. Homepage approval remains open; no application change.

The owner named fun, humor, hard work, music, football, perseverance, code, family, art and greenery as personal references. Proposed emphasis: playful persistence, bringing fun and humor to sustained effort. Do not use a checklist of literal motifs or imply Cut Loop already represents those interests. The emphasis is in review; Cut Loop and the wordmark are unchanged.

The [revised logo plan](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-revised-logo-plan.html) keeps the working lockup unchanged. It shows the solid header and favicon, the same mark in three colors, fine dither on a large cover lockup, and one opt-in stepped reveal. Verified in Chromium at 320, 390 and 1280 px; replay returns to the original shape and reduced motion stays static. Source: `docs/phases/phase-3-yelsed-launch/design/revised-logo-plan.html`. Motion, cover treatment and the later homepage design are not approved. No application change.

The owner asked to see new silhouettes inspired by their interests, starting with fun and humor, not just another treatment of Cut Loop. [Five new beeldmerken](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-personal-marks.html) pairs Deadpan, Offbeat, Rebound, Plot Twist and Shared Edge with the exact Krona One wordmark. The comparison includes standalone and solid 16 px specimens, plus solid, dither and ASCII finishes in three colorways for the large logos. [Source HTML](../../phases/phase-3-yelsed-launch/design/yelsed-personal-marks.html). Cut Loop is the unchanged working logo. No replacement, homepage approval, application change or PR.

The owner asked what Cut Loop means, what a cleanup would look like, and to see more new shapes as well. The [Cut Loop comparison](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-cut-loop-comparison.html) separates the documented construction, a curve echoing the `y` and a stepped edge, from iteration as a possible reading. It compares Even Steps and Wider Opening with Punchline, Sidestep and Visible Fix. The original and exact wordmark stay unchanged. [Source HTML](../../phases/phase-3-yelsed-launch/design/yelsed-cut-loop-comparison.html). Verified the portal at phone and desktop widths and the finish controls, lettering and solid 16 px proofs in Chromium. No option approved.

The owner asked for a truly circular opening in the first cleanup and for new logos driven by their work and values. [Marks drawn from the work](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-values-marks.html) shows Round Cut with a concentric circular opening, Off Script from code, music and art, Room for One More from family and Fuyf, and Leave It Better from Treeees and greenery. [Source HTML](../../phases/phase-3-yelsed-launch/design/yelsed-values-marks.html). The original Cut Loop and wordmark stay unchanged. No replacement or homepage approval.

Desley is taking the beeldmerk exploration to Opus 5.5. The [Opus handoff](yelsed-logo-opus.html) records the exact locked vectors, visual references, what failed, and the deliverable to bring back. No change to the working logo, application or release scope. Resume with Desley’s decision or shortlist; the homepage design is still open.

The owner chose the animated Cut Loop Wink after fifteen Opus rounds. [Round 15](https://blog-newsletter-yelsed-launch.paperclip.procrast.nl/yelsed-beeldmerk-opus-15.html) shows the loop and hover motion and the treatment switch on moving marks. Sources: `docs/phases/phase-3-yelsed-launch/design/cut-loop-wink.svg` and `yelsed-logo-wink.svg`. Ordered dither, dot screen and ASCII stay available for large versions; coarse pixels is out. [Logo history](https://blog-newsletter-yelsed-launch.paperclip.procrast.nl/logo-history.html) keeps every board as review history. Next: the homepage design and the visual design portfolio. No application change or PR.

Homepage and portfolio design resumed. Desley chose real screens from things he built, rather than an art gallery. [Work-first homepage](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-home-and-work.html) uses the selected Cut Loop Wink, the dark workbench and the existing stickers. [Selected work](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-home-and-work.html?view=work) shows the public Fuyf example and the Treeees Alkmaar pilot capture. The latter is project evidence, not a live weather service. The prototype signup is local to the page and sends no mail. The separate portfolio is a design study, not a release 1 dependency. Open: homepage and project composition review, final contact and privacy details, and design approval before app code.

Desley did not accept the first composition and asked for Impeccable. The [workbench revision](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-workbench-v2.html) replaces the generic hero with a full-width dark spread built around real Fuyf and Treeees screens. [The revised portfolio](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-workbench-v2.html?view=work) adds a keyboard-operable invitation and list comparison and explains the map’s limitations. Cut Loop Wink and the newsletter demo are unchanged in scope. The earlier board is review history. No application change or design approval.

Desley rejected the second composition too. Do not make another full page in one pass. Shape the design with him one choice at a time. The interface should lead; past projects should appear in small doses rather than as the layout. Explore dither, animated ASCII that feels three-dimensional, and a subtle thread of nature without overwhelming the UI. Use Impeccable to check the work, not to choose the direction. Keep the selected Cut Loop Wink. No new design is approved.

Desley chose to see the art on its own first. [Two ASCII motion studies](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-ascii-motion.html) compare a fern that unfurls and turns slightly with a seed pod that rotates through light. Each starts still and plays only on request. [Source](../../phases/phase-3-yelsed-launch/design/yelsed-ascii-motion.html). This is not a new homepage composition. Wait for Desley’s reaction before deciding which, if either, to bring into the UI.

Desley chose a soft sweep rather than a whole-image dissolve. The same motion study now blends ASCII and ordered dither on the projected shapes; both are visible where the sweep passes. Manual scrubbing works with reduced motion. The study uses a WebGL fragment shader and a Canvas 2D path when WebGL is unavailable. The homepage and logo are unchanged.

The [renderer skeleton](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-ascii-motion.html#renderer) is on the study page. It shows the pod’s actual light grid before texturing and where photo input or video capture could fit. Neither is implemented.

The [expanded motion board](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-ascii-motion.html#ginkgo) adds a ginkgo leaf, mushroom cap, twisted ribbon, water ripples and a [poppy](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-ascii-motion.html#poppy) alongside the fern and seed pod. All seven use the same blend slider and play independently. No subject has been selected for the homepage.

Use the [finish switcher](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-ascii-motion.html?view=model#variants) to compare the untextured 3D model with ASCII, Dither and Dot screen across all seven shapes. The 3D view draws the actual surface triangles with WebGL2 lighting and depth, not filled cells. The original ASCII-to-dither sweep remains. This comparison does not select a homepage finish.

Desley made motion design a core value and asked for a reusable scene library, including experiments with backgrounds. Nature and technology should read together through dither, depth and terminal graphics. His environmental motivation informs the work without leading the sales copy; cats are a possible personal detail. Spade and Mistral are references, not templates. Next design decision: where a visitor should first notice motion. No application code, homepage approval or PR.

Desley chose to make motion visible immediately. [Opening motion review](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-opening-review.html) shows the existing poppy geometry turning slowly under a dither-to-ASCII finish. On desktop it sits behind the opening composition without crossing the words; on phone it sits below the main link. Pause, a reduced-motion still and the work link were checked in hosted Chromium. Only this opening is under review, not the page or library as a whole.

Desley kept the opening scale and asked for a texture comparison. The same review card now switches between dither-led, lit 3D with dither, and ASCII-led. The poppy, layout and motion stay the same. The owner wants to see the page before deciding.

Desley rejected the isolated poppy opening and asked to continue visual exploration with more from the references. [Landscape in motion](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-landscape-review.html) is a separate review: a full-width procedural relief, ruled navigation, real project captures, and a quiet newsletter section. Spade informed depth revealed through scroll; Mistral informed the quieter framing and selective terminal detail. Neither provided assets. The homepage and motion library remain in design.

Desley found the landscape a step forward but asked for urgency and a visual that tells a story. [Waar is de schaduw?](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-shade-review.html) holds one street and camera still while trees appear and their projected shade crosses a marked walking route. Cornell's Tree Folio NYC and MIT's Re-leaf informed the treatment. The street is illustrative, and Treeees shows a separate model. The opening and reusable library remain in design.

Desley chose to keep the shade study on its own page, not as the homepage story. The [Mobbin visual review](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-mobbin-review.html) compares actual Shader, Spade and Superr captures and shows a work-first Yelsed composition. Its fern can switch among still 3D, dither and ASCII from the existing renderer. Homepage motion and final design are not approved.

Desley rejected the navigation, unclear project section and mismatched finish previews in that composition. The [next homepage review](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-homepage-review.html) removes the finish controls, gives Treeees and Fuyf an image and a short explanation, and uses a live seed pod from the existing dither renderer, not another exported still. The reference notes describe what carries over from the live Superr, Spade and Melius sites. Keep the finish board and shade study outside the homepage. Design approval and production integration remain open.

Application implementation starts only after design approval. Owner alone merges, provisions paid services, changes production DNS and deploys.

Transition review (2026-11-24): the [opening to Mijn werk review](https://dev.procrast.nl/files/dc4066ee-19f6-46c2-a0e9-18dcfee8271a/593d99526a0e/yelsed-transition-review.html) shows the unchanged homepage at 390 and 1365 px with the seam marked, plus five observations: a hard flat color cut, the seed pod stopping at the seam, empty dark space under the link on desktop, a Mijn werk heading that competes with the main heading, and a cramped pod on mobile. Source: `docs/phases/phase-3-yelsed-launch/design/yelsed-transition-review.html`. Waiting for Desley to name what feels most wrong before choosing one direction. No homepage change.

Desley's answer: nothing specific is wrong with the transition; everything except the typefaces (Unbounded, Onest, Krona One wordmark) and the 3D model feels wrong. Treat the current homepage composition as discarded evidence, not a baseline to polish. Keep the fonts, the 3D model and its dither shader. Next: choose the page concept one decision at a time.

Decision 2026-11-24: "Shader als huisstijl". The dither shader that renders the 3D model becomes the site's shared visual language: it also textures the project screens (Treeees, Fuyf), which resolve to sharp on scroll or hover. No separate opening object with a seam. Next decision: how a project screen resolves from dither to sharp. No homepage built yet.

Decision 2026-11-24: project screens resolve with "Korrel wordt fijner": the whole screen starts as coarse dither and refines step by step on scroll until the real capture shows. Next: a standalone motion study on the real Treeees capture, not a homepage.

The [grain study](https://dev.procrast.nl/files/dc4066ee-19f6-46c2-a0e9-18dcfee8271a/593d99526a0e/yelsed-grain-study.html) shows the Treeees and Fuyf captures refining from 24 px dither to sharp on scroll (verified stepping at 390 px). Desley's reaction (2026-11-24): the shader house style stays, but revealing the real product screens is too big a style break, for both Fuyf and Treeees. Instead, show each project as a 3D mock-up rendered in the shader style, starting with the Treeees 3D work made earlier in the process. The real screens do not need to appear on scroll. Open: confirm which earlier Treeees 3D page is meant.

Desley confirmed the Treeees 3D reference is "Waar is de schaduw?". DES-FLOW design started (2026-11-24). [Shader homepage mock-up](https://blog-newsletter-yelsed-launch.paperclip.procrast.nl/yelsed-shader-home.html), source `docs/phases/phase-3-yelsed-launch/design/yelsed-shader-home.html`, screenshots in `design/shader-home/`. One dark surface with no seam. The opening keeps the seed pod and the approved heading. Mijn werk is a quiet label, not a second hero. Treeees is the unchanged shade-study street and shader; only the dither cell size became a uniform, so the grain steps 8, 4, 2 px while the trees grow in on scroll. Reduced motion shows the finished scene; without WebGL the study's poster is shown. Fuyf is text-only, waiting for its own 3D scene; the newsletter is not in this pass. Checked in Chromium at 390 and 1365 px. Waiting for Desley's approval or changes.

Desley's verdict on the shader homepage mock-up (2026-11-24): "Nog niet de goede richting". Desley will send inspiration first. Resume by reading that inspiration before drawing anything new. The mock-up and screenshots stay as review history. Not approved; no application change.

Inspiration saved (2026-11-24): `docs/phases/phase-3-yelsed-launch/design/inspiration/README.md` has save.design, creative.inc, hilos.sh, craft.wild.as and three nature pins, with captures. The rule across them: do not overcrowd. Show what needs to be shown and leave the rest to other pages. Make it fun, bring it back to nature, and keep the stickers. Next: a new homepage design built from this.

New homepage design from the inspiration (2026-11-24): [Yelsed homepage weide](https://blog-newsletter-yelsed-launch.paperclip.procrast.nl/yelsed-meadow-home.html), source `design/yelsed-meadow-home.html`, 16 captures in `design/meadow-home/`. A periwinkle sky over the landscape study's terrain, recoloured as a dithered meadow with a few asters, fixed behind the page (save.design). The pointer turns nearby dither into larger pixels (craft.wild.as). The newsletter pill sits in the header centre (creative.inc). The heading has a hand-drawn chartreuse highlight, doodle arrows (hilos), and draggable topic stickers. A dark terminal window rises and shows one sentence at a time. Werk shows Treeees (the shade street) and a first Fuyf party scene on paper cards, with things growing in on view. The newsletter is on paper with a torn edge onto the meadow, and the footer has a pixel desk, computer and cat. Reduced motion shows all three sentences and a still meadow. Checked in Chromium at 390 and 1365 px: no page errors and no horizontal overflow. The story sentences are a copy proposal. Waiting for Desley's review.

Desley rejected the meadow homepage (2026-11-24): "dit is echt veel te simpel. het moet echt vele malen mooier." He is restarting with Fable using `/des-flow`, and wants three different options. The handoff is `docs/handoffs/feature/yelsed-homepage-fable.md`.

Three homepage options (2026-11-24, Fable): [comparison page](https://dev.procrast.nl/files/9edbc15e-6d0a-447c-ac6d-f1965bffa69d/70f36bb188e7/yelsed-home-options.html), source `design/yelsed-home-options.html`, 24 captures in `design/home-options/` at 390 and 1365 px. Option A, `yelsed-home-option-a.html`: one raymarched valley behind the whole page, walked from sunrise to night on scroll; Treeees is an avenue of trees with real shade, Fuyf a party with string lights, the footer a desk with a cat in the grass; clicking the grass plants asters. Option B, `yelsed-home-option-b.html`: a hand-drawn page with twenty doodles packed around one card, peelable stickers, the pod inside a drawn computer, a sun slider that moves the Treeees shade and a button that adds Fuyf guests. Option C, `yelsed-home-option-c.html`: a calm printed page with a new 3D aster bouquet in the house dither, text and stickers that rebuild from pixels, the two projects as plates in blue ink and a four-ink printed landscape footer. B and C share `design/yelsed-home-scenes.js` (street and party scenes). Checked in hosted Chromium at both widths: no console errors, no horizontal scroll, fonts loaded, planting, guest counter and both signup notices work. Not run: Impeccable, a reduced-motion pass and a no-WebGL pass.

Desley's answer (2026-11-24): "we zijn er zeker nog niet", but he wants to take parts from all three. He will go through them and send a transcript of what to keep. Not approved; no application change. Resume by reading that transcript, then build one combined design from the named parts.

Desley's review of the three options (2026-11-24, dictated from his phone). Ranking: A, then B, then C. He would not put any of the three live. Direction for the next variation: put the dither at the centre and carry over the feeling of option A without a 3D scene the visitor is led through.

- Keep from A: the way the page opens on a living backdrop, the dither, click-planted elements that stay in the page, and the Treeees part (the best part of that page).
- Drop from A: the 3D backdrop as a whole (works, but not perfect, and that makes it a pity to use), the Fuyf part, the newsletter that interrupts the page, and the computer with the cat (reads as a bear).
- Keep from B: the doodles, though he wants to redraw a set himself in two or three poses and place those on part of the page; "In drie plaatjes" (screen with the pod, the logo in the middle, the growing plant); the draggable sun at Treeees; the idea of the footer field, with less doodle and more colour.
- Drop from B: the boiling line animation (reads as badly animated), the stuck-on neo-brutalist style, the old stickers (they need to become new stickers), the Fuyf part and the newsletter.
- Keep from C: stickers that fall apart into pixels on click and hover; the Treeees plate that arrives in strong dither and sharpens.
- Drop from C: dither on the 3D flowers, the stepped corners on the title, the blocky text transition, the layout of "Even kort", the hover lens on the plates, the Fuyf part, the newsletter, and the printed landscape footer ("precies alles wat AI-generatie niet goed maakt": drawing code that imitates a realistic scene).
- In all three: the Fuyf part and the newsletter did not work.

Option D, "Eén zon" (2026-11-24): `design/yelsed-home-option-d.html`, [hosted](https://blog-newsletter-yelsed-launch.paperclip.procrast.nl/yelsed-home-option-d.html), added to the top of the comparison page, 11 captures `home-options/option-d-*`. No 3D world: a fixed WebGL canvas draws one flat field of ordered dither whose pattern scrolls with the page. One draggable sun lights it, scrolling moves the day from 05:40 to 21:50, and every element marked `data-cast` is drawn into a low mask of the whole page that the shader reads to throw shadows away from the sun. The same sun drives the tree shadows in the Treeees street model. Clicks on open field plant flowers that stay. Fuyf is an invitation card that can be answered, the newsletter closes the day with three new stickers, the footer is a field with still line drawings. `design/yelsed-doodle-sheet.html` is a tracing sheet with the twenty placeholder doodles and empty boxes for Desley's own poses.

Checked on the hosted page at 390 and 1365 px: no console errors, no horizontal overflow, fonts loaded, planting, sun drag, invitation answer and both signup notices work. Reduced motion and a run without WebGL were each looked at once on desktop. Not run: Impeccable. Open deviation: Fuyf is a flat card, not a 3D mock-up. Waiting for Desley's verdict on D.

Desley's answer on option D (2026-11-24): "Ja, hierop verder", with the addition "denk ik! ik denk dat dit echt goed kan worden. er moet nog wel geschaafd worden ja". D is the direction; it is not approved as a design yet. Next: refine D on his remarks.

Desley's remarks on option D (2026-11-24, dictated) and what changed in `yelsed-home-option-d.html`:

- "Ik vind de pagina echt top." Treeees and Fuyf are right as they are; each later project gets its own specific picture in the same way.
- The mark in the lockup may be larger against the letters: mark scale 10.7 to 14.5 in the header and footer lockup of this page. The logo source files are unchanged.
- He does not like seeing the day pass while scrolling: the clock is gone and the sun no longer travels an arc. The colour of the light still shifts down the page and the sun sinks above the footer field, which he liked. This is my reading of his remark; confirm it.
- The sun has to read as far away, not as an object beside the text: shadows are now parallel (the sun's place on the screen is its place in the sky), the disc is pale with a soft dithered edge, and the clouds pass in front of it.
- A click on the mark in "In drie plaatjes" walks through its treatments: solid, ordered dither, dot screen, characters.
- Stickers and their colours were "foei lelijk", the doodles did not fit, and the neon green on both read as childish: stickers and field drawings are now ink on paper in the field's own dither; lime remains only on the block in the main heading, the newsletter pill and button hover.
- He wants to keep trying the drawings in the footer with the low sun and blue shadows.
- The copy and "In drie plaatjes" will change later; left alone for now.

Second round of remarks on option D (2026-11-24, dictated) and what changed:

- The sun was better but not solved, "voornamelijk omdat we geen horizon hebben": a second canvas now draws a strip of sky over the top quarter of the window, closed off by a low ridge of far land. The sun and clouds live in that strip, the page scrolls away behind the ridge, shadows fall toward the viewer and lengthen as the sun nears the horizon. Clicks in the sky plant nothing.
- The dithered stickers and drawings were "even slecht als dat was": both are removed from the page. The footer field is now filled with the same plants the visitor grows. The pixel-burst effect has no carrier until there is sticker art he likes; the tracing sheet stays for his own drawings.
- He doubts the earlier colours still fit and suggested a natural green or another colour with better contrast: the accent `#c8f359` is replaced in this page by `#62a85b` as a trial. This departs from the locked chartreuse accent in `DESIGN.md`; `DESIGN.md` is not changed until he decides.
- The logo top left may be larger overall: 7.4rem to 10.5rem wide on desktop, 5.6rem to 7.4rem on a phone.

Checked after this round at 390 and 1365 px: no console errors, no overflow, planting, sun drag, invitation answer and signup work, reduced motion looked at once. Not rerun: no-WebGL. Not run: Impeccable.

End of session 2026-11-24. Desley on the horizon version of option D: "i get what you are trying, but it doesnt work yet... but nonetheless. i think we are going the right way. leave it like it is now. we go on tomorrow". State: option D is the direction, not approved. The horizon and distant sun are the open problem. Nothing is committed; all design files are loose in the worktree. To resume: serve `docs/phases/phase-3-yelsed-launch/design/` again (the preview server was stopped), open `yelsed-home-option-d.html`, and ask Desley what about the horizon does not work before changing it.

### 2026-11-25: option D, horizon and accent round

Desley: the horizon with mountains, the day passing and the closing flower field are what he wants to keep ("echt magisch"). The horizon looked broken and took too much room at the top. The primary colour still did not fit.

Changed in `yelsed-home-option-d.html`:
- The sky is tall on the opening (24% of the window, 20% on a phone) and again for the sunset over the last half window. In between it folds down to a slim strip (96 px, 78 px on a phone).
- No hard edge under the horizon: a 42 px band (30 px on a phone) where content thins out in dither before it reaches the mountains.
- Two ranges of mountains with feet fading into haze replace the thin ridge line. The sun sets behind them.
- Phone: the sun starts at 36% of the width, so it is no longer hidden behind the newsletter pill.
- Accent: poppy `#f0703a` as proposal. A review-only switcher bottom left compares poppy, sun yellow `#ffd45c`, shadow blue `#6f7fe6` and the earlier green. `?accent=<hex without #>` sets it from the address. Remove the switcher once he picks. `DESIGN.md` still unchanged.

Checked at 1365 and 390 px: no console errors, no horizontal overflow, planting works and is refused in the sky. Not rechecked: no-WebGL and reduced motion. Nothing committed. Waiting for his review of this round.

### 2026-11-25: option D, flowers recede

Desley: the folding sky navigation is great. Flowers sliding behind the mountains broke the depth illusion. After this he wants to talk about the real content and how large each part of the page is.

Changed: planted flowers no longer scroll behind the sky. Within 150 px of the horizon (110 px on a phone) they shrink and slow down toward it (`recedePlants`), so they read as moving into the distance. Known gap: their shadows still come from the page position, so a shadow can sit slightly off a far flower. Captures: `home-options/option-d-recede-*.png`. Nothing committed.

Next: content and real section sizes, with Desley.

### 2026-11-25: option D, shadows and fade at the horizon

Desley: shadows at the top were not right yet (full-size shadows beside shrunken flowers), and the scrolling fade was "net niet goed genoeg".

Changed: shadows fade out over the receding zone, and light and cloud settle to plain ground at the horizon, so there is no seam under the mountains. The painted dither haze in the sky canvas is gone. `main` now fades itself with a mask over 96 px (64 px on a phone) below the horizon, so the real field shows through. Captures: `home-options/option-d-fade-*.png`. Nothing committed.

### 2026-11-25: option D, flower greeting on the opening

Desley: the horizon, fade and receding flowers are "echt geweldig". The opening felt empty; he asked for something written with flowers, as an example, loading in after 1.5 seconds.

Added: 32 small flowers spell "HOI" in the open field of the first screen, growing in one by one from 1.5 seconds after load (right of the heading on desktop, centred above it on a phone). They are ordinary planted flowers, so they cast shadows and recede. Placed once for the window size at load. The word is an example; the text is his to choose. Captures: `home-options/option-d-greeting-*.png`. Nothing committed.

Later the same day: Desley chose one colour per letter for the flower greeting (H poppy, O pink, I blue). Done. Next topic, at his request: the real content of the page and how large each part is.

### 2026-11-25: option D, second scene with tree line and grass

Desley sent a photo of a meadow at sunset with a tree line as inspiration and asked for a version beside the mountain version, not replacing it: tree line, grass, some dry patches, same idea and goal.

Added in the same file behind a switch: `yelsed-home-option-d.html?scene=bomen`. The review bar bottom left has a link to go between "Bergen" and "Bomen". The wooded scene keeps the sky colours, and uses its own ground palette (`grassKeys`: grass greens, straw patches, loose darker blades) and tree colours (`woodKeys`). Trees: a far wood with pointed tops and a nearer line that is taller at the left, with autumn-coloured specks on the crowns. Without the parameter the page is the mountain version, unchanged. Captures: `home-options/option-d-bomen-*.png`. The photo itself is not in the repository. Nothing committed.

Open: his choice between the two scenes. The content question (main goal of the page) he postponed.

### 2026-11-25: tree scene chosen, palette trials with coloured ink

Desley: the tree scene is even better and is the one to build on. Keep the mountain scene. He likes the orange accent but it may change; other pages may get themed looks, so the palette must go with green. A palette still has to be chosen. He does not like black text in most places, nor the black logo.

Changed: the tree scene is now the default; mountains are kept behind `?scene=bergen`. The review bar bottom left now switches whole palettes (text and logo colour plus accent) instead of accent only; `?palet=1..4` sets one from the address:
1. Bos: forest green ink `#1b3826`, poppy accent `#f0703a` (default, my proposal)
2. Bes: plum ink `#3b2147`, pink accent `#f59ac0`
3. Nacht: night blue ink `#1f2c5c`, sun yellow accent `#ffd45c`
4. Black ink with poppy, as it was

Ink now colours text, logo, newsletter pill, buttons, the monitor and the mark picture. The dusk grass was lightened (`#86b09a`) so coloured ink keeps contrast at the end of the page: forest 4.9:1, plum 5.8:1, night blue 5.5:1; on daytime grass all are above 6.5:1. Captures: `home-options/option-d-palet-*.png`. `DESIGN.md` still unchanged until he chooses. Nothing committed.

## TASK-2: mobile scrolling and zoom repaired (2026-11-25)

Desley will choose a palette later. He reported that scrolling on a phone was not good and that zooming broke the page.

Causes found and fixed in `yelsed-home-option-d.html`:

- Grid cells were 3 CSS pixels. At a screen density or browser zoom where that is not a whole number of device pixels (125% zoom, density 2.625) the dither showed moire. Cells now snap to whole device pixels (`measureGrid`), also after a zoom change.
- The window was measured with `innerWidth`, `innerHeight` and `scrollY`. These jump when a phone's address bar slides and shrink on a pinch zoom, so the horizon and canvases resized while scrolling. Replaced by layout viewport measures (`windowWidth`, `windowHeight` through a `100lvh` probe, `pageScroll`).
- The field canvas was fixed and redrawn after each scroll event, so on a phone it trailed behind the content. It now lies in the page inside `.field-clip`, scrolls with it and has 35% spare rows above and below.
- `--field` on the root was rewritten every frame, which restyles the whole page. It is now only written when the colour changes.
- The flower greeting is skipped when it would grow through the title (short or zoomed window).

Checked in Chromium at 1365 (density 1), 1092 at density 1.25, 412 at density 2.625 and 390 at density 3: no console errors, no horizontal overflow, moire gone. Not checked: a real phone, real pinch zoom in Safari (the test browser does not shrink `innerWidth` on a pinch), frame rate on a real graphics chip (the test browser renders in software). Captures: `home-options/option-d-zoom-125-{voor,na}.png`, `option-d-telefoon-2625-{voor,na}.png`.

Follow-up the same day, after Desley's iPhone check ("looks good"): the greeting was missing in Safari because the fit test measured the title with a text range; it now uses the top of the first line and the right edge of the title. The bar above the page in Safari was flat grass green; a `theme-color` meta and a fixed `.sky-tint` strip now follow the sky colour. The bar colour is not verified, only an iPhone can show it.

## TASK-2: standing shadows, calm ground under text, content direction (2026-11-25)

Desley confirmed the phone fixes on his iPhone and moved to content. Agreed homepage order: opening with one extra sentence, featured work (Treeees, Fuyf and a third), open source rows (henk, dots, loco-flags, agent-signpost, herdr-pr), other projects (GoghMode, Kaartenjager, Wachtpost, Frictiemeter), about (reworked "In drie plaatjes", possibly with 2D drawings of his cats), newsletter with a better form, footer as is. Third featured project: business.grubhub.com, which he built at a previous job from someone else's design. Open: whether the Grubhub name and a screenshot may be shown.

Design feedback handled in `yelsed-home-option-d.html`:

- Flowers looked as if they lay in the grass, because their shadow was the whole silhouette smeared along the light. Flower shadows are now drawn in `buildStanding`: each flower flattened onto the ground and hinged at its foot, away from the sun, longer when the sun is low. Text and boxes keep the marched shadow.
- Text contrast: small text now gets a calm patch of ground (`calmCanvas`, third texture): no shadow, no light speckle, no straw under `main p`, labels, asides and footer links, with a rim that dithers away.

Checked in Chromium at 1365 and 393 px: no errors, no overflow. Captures: `home-options/option-d-staande-schaduw-{desktop,telefoon}.png`, `option-d-rustige-grond-desktop.png`. Not checked on a real phone.

Follow-up: flowers the visitor plants are now ordered by depth (lower on the page stands in front). Planted in the footer field they join the `#meadow` element, so they sort together with the flowers that already grow there. Checked at 1365 px with ten clicks; phone not checked. Capture: `home-options/option-d-bloemen-volgorde-desktop.png`.

## TASK-2: content built into option D (2026-11-25)

Built in `yelsed-home-option-d.html`, order top to bottom: opening with one extra sentence (`.pitch`), Werk (Treeees, Fuyf, Grubhub), Open source (henk, dots, loco-flags, agent-signpost, herdr-pr as rows), Ook gemaakt (GoghMode, Kaartenjager, Wachtpost, Frictiemeter as cards, link "Al het werk" to `/werk`), Over mij (text, two block-drawn cats with standing shadows, then the three existing tiles), newsletter with a larger joined form and a promise line, footer with an extra "Over" link.

Draft or assumed, for Desley to confirm: the opening sentence, the two about paragraphs, the one-liners per project, the cat coats (orange and dark grey, placeholders), "Geen spam. Afmelden kan altijd, met één klik." Grubhub is shown with its name and a link, an abstract browser drawing instead of a screenshot or logo, credited as built at his previous employer from someone else's design; he has not confirmed that the name may be used. `/werk` and `/over` do not exist yet.

Checked in Chromium at 1365 and 393 px: no errors, no overflow, six sections viewed on desktop, two on phone. Captures: `home-options/option-d-inhoud-{desktop,telefoon}-{1..6}.png`.

## TASK-2: one layout grid for option D (2026-11-26)

Desley: "important thing to me is the layout of components. they are all around the place now."

- Every two-part component now uses the same split: 7 parts left, 5 parts right, one shared gap (`--split-gap`), bottom aligned. Applies to the three projects, the open source rows, "Over mij" and the newsletter.
- Picture or name on the left, text and button on the right, on every section. No more alternating sides. Treeees is no longer full width.
- Phone: one column, picture first, then title, text, button.
- Section spacing is the same everywhere.
- Captures: `home-options/option-d-layout-desktop-*.png` and `option-d-layout-telefoon-*.png`.
- Open: the cat photo (`IMG_0330.HEIC`) could not be opened, this machine has no HEIC decoder. Cats are still placeholders. Desley also says the content is still not right; no texts were changed in this round.
- The preview server on port 8792 was stopped by the system for low memory and has not been restarted.

## TASK-2: cats drawn from the photo (2026-11-26)

- Desley asked to install a decoder; the photo was decoded with a temporary Python package through `uv` (nothing installed system wide).
- The two placeholder cats are replaced by his own: a grey tabby lying down with a white chest, and a pale cat with a white front and striped legs sitting up. Capture: `home-options/option-d-katten-desktop.png`.
- Open: names of the cats, and his verdict on the likeness. Phone size not viewed for this change.

## TASK-2: trial, content tips back at the horizon (2026-11-26)

Desley passed on a tip: use the horizon as real depth, so letters and blocks warp over it.

- Trial built: each block (heading, picture, caption, row, card, tile) tips backwards with real perspective as it comes within 30% of the window height under the horizon, up to 75 degrees when its bottom reaches the edge. The existing fade stays.
- Off with `?horizon=plat` and with reduced motion.
- Known gaps: the calm ground under small text and the cast shadows do not tip with the block; it bends per block, not per line of text. Not viewed while scrolling on a real phone.
- Captures: `home-options/option-d-horizon-*.png`.

## TASK-2: horizon trial, second version (2026-11-26)

Desley on the first version: "doesnt emulate it good to be honest" (the title looked slanted, each block tipped on its own hinge).

- Rebuilt: the ground curves away under the horizon like the top of a hill (radius 40% of the window height). Blocks lie on that curve and are all seen from one point on the horizon line at the middle of the window, so they flatten and shrink toward the same spot.
- Still true: off-centre text leans toward the middle, because that is what perspective does; calm ground and shadows do not curve with the blocks; tall blocks bend as one flat plate.
- Off with `?horizon=plat`. Captures: `home-options/option-d-horizon-bol-desktop-*.png`. Phone size not checked for this version.

## TASK-2: horizon trial, third version: one receding ground (2026-11-26)

Desley on the second version: "the problem is the background and what lays on top, those dont interact with each other so it seems wrong".

- Cause: the grass was a flat picture that scrolled at one speed while the content bent on its own.
- Now one rule for everything inside the zone under the horizon (270 px wide screens, 190 px narrow): the field shader stretches the ground away and draws it in toward the middle, so grass patches, cast shadows, standing shadows and calm ground recede; content blocks and planted flowers shrink and draw in by the same formula.
- The curved-hill and hinge versions are removed. Off with `?horizon=plat` and with reduced motion.
- Known: each block shrinks as a whole from its bottom edge, so neighbouring rows differ in width for a moment; tall blocks are not foreshortened inside.
- The subdomain link stopped answering (portal had no route); the page is registered again as a named card: https://dev.procrast.nl/files/9edbc15e-6d0a-447c-ac6d-f1965bffa69d/70f36bb188e7/yelsed-home-option-d.html
- Captures: `home-options/option-d-horizon-diepte-*.png`. Phone capture taken, not reviewed.

## TASK-2: horizon trial, fourth version: the belt (2026-11-26)

Desley on the third version: "dit gaat volledig de verkeerde kant op. het moet niet naar het midden to perse. het moet meer verticaal over de horizon heen vallen. want het is een brede horizon die als een lopende band van beneden naar boven gaat".

- Decision by Desley: the field is a wide conveyor belt that runs from bottom to top and falls over the horizon. Nothing draws in toward the middle.
- Built: the belt turns over a roller at the horizon (radius 40% of the window height). The field shader bends the ground over it; content blocks and planted flowers keep their full width, slow down and flatten vertically, then disappear over the edge. Shadows and calm ground follow because they are part of the ground.
- The version with the pull to the middle is removed. Off with `?horizon=plat` and with reduced motion.
- Known: each block flattens as one plate around its middle, so a tall block is not bent inside.
- Captures: `home-options/option-d-horizon-band-*.png`. Phone capture taken, not reviewed. Motion not seen.

## TASK-2: three horizon variants to compare (2026-11-26)

Desley on the belt version: "it seems like we are back where we where now", and "i get the idea that the horizon needs to be further away". Asked to choose a direction, he said: "make al 3 please, then i can see".

- Switch in the review bar (bottom left): Strook, Helling, Plat. Also `?horizon=strook|helling|plat`. Default is Strook. Reduced motion always gets Plat.
- Strook: the page rolls over a near brow (20% of the window height under the trees, roller radius 30%). Behind the brow lies distant field: finer, lighter, slower, with no content or shadows. A thin shaded line marks the brow.
- Helling: one long slope over the top 45% of the window. Ground and content flatten gradually all the way to the trees.
- Plat: the page before the tip, flat content fading under the treeline.
- Known in Strook: a block disappears as one plate when its middle passes the brow, so its shadow can linger a moment without the block.
- Captures: `home-options/option-d-horizon-{strook,helling,plat}-{desktop,telefoon}.png`. Reviewed: strook and helling on desktop. Not reviewed: plat and all phone captures. Motion not seen.
- Waiting on Desley's choice; the two losing variants and the switch are to be removed after it.

## TASK-2: horizon as a real 3D roller (2026-11-26)

Desley on the three variants: "tehy all dont work, try once more, real more 3d please".

- The three variants (Strook, Helling, Plat) and their switch are removed, with their captures.
- Now: the field is a belt that turns over a roller whose top is the horizon (radius 45% of the window height), drawn in true perspective from one eye point in front of the horizon line (distance 1.1 times the window height). The field shader finds, per screen cell, where on the roller it looks; content blocks and planted flowers get a real 3D transform on the same roller with the same eye. Blocks tip back, shrink and go over the edge with the grass and their shadows. The ground catches more light toward the top of the roller.
- Blocks are smaller units now (caption lines, tile parts) so text follows the curve more closely. A large picture tips as one rigid card.
- Because it is real perspective, things left and right of the middle lean slightly inward near the edge.
- `?horizon=plat` and reduced motion still give the flat page.
- Captures: `home-options/option-d-horizon-rol-*.png`. Reviewed: three desktop captures. Not reviewed: phone captures. Motion not seen.

## TASK-2: roller toned down (2026-11-26)

Desley: "this works much much better, but it is a bit heavy now, it starts underneath the middle of the page already. that needs to be toned down".

- Direction confirmed by Desley: the real 3D roller stays.
- Roller radius from 45% to 27% of the window height. The bend now starts at about 40% from the top on desktop instead of below the middle.
- Captures: `home-options/option-d-horizon-rol-rustig-{desktop,telefoon}.png`. Desktop reviewed, phone not.

## TASK-2: roller strength approved (2026-11-26)

Desley: "much better. i like it like this." The 3D roller at 27% of the window height is settled. Next, in his words: "the content and specifics of plants showing up in relation to the things on the page".

## TASK-2: plants in relation to the page (2026-11-26)

Asked how plants should relate to things on the page, Desley chose three of four proposals: "i think i want to see both 1 3 and 4". Not chosen: one plant kind per section.

- Foot of things: when the Treeees street, the invitation, the browser window, the cats or the monitor come half into view, two to seven low plants grow along their bottom edge. They stand in a new layer in front of the content (`#planted-front`), under the sky.
- Avoiding content: a click on text or a picture moves the plant to the nearest open grass beside or below it, within 200 px. No open spot means no plant.
- Growing while you read: every 2.8 seconds one plant comes up in open grass in the lower half of the window, at most 45 per visit, never on content and not on top of another plant. Off with reduced motion.
- Known: plants at the foot of the invitation can cover a little of its last line ("4 komen er"). The street model does not reach the bottom of its canvas, so its plants may stand a little under it (not viewed).
- Captures: `home-options/option-d-planten-{desktop,telefoon}-{invite,browser,cats}.png`. Reviewed: desktop invite and cats. Phone captures not reviewed.

## TASK-2: header menu, and reading plants spread out (2026-11-26)

Desley: plants "looks good like this". For the header he chose a contact link and a full menu, and added: "they only grow in the same line when stationary on the page. that is not good."

- Header: Werk, Open source, Over mij, GitHub. Under 1200 px wide the links sit behind one "Menu" button and the list also holds Nieuwsbrief (on wide screens the pill does that). The menu closes on a link and on Escape. The header lets the sun be dragged through its empty parts.
- Contact: only GitHub for now. No e-mail address was invented; Desley still has to say which address to show.
- Reading plants: a new one must be 70 px from any plant, may not share a row (36 px) with a plant within 420 px, and a window holds at most six plants before growth pauses. Range widened to 36% to 98% of the window height.
- Captures: `home-options/option-d-menu-{desktop,tablet,telefoon}.png`, taken before two small fixes (Nieuwsbrief hidden in the wide menu, space before the GitHub arrow). Tablet capture not reviewed. The spread of reading plants was not observed over time.

## TASK-2: shadow grows with the plant (2026-11-26)

Desley: "ik snap dat de schaduw nu pas komt na het inladen van een bloem, maar kan het niet tijdens het inladen er al zijn?"

- A plant is now registered for its standing shadow at the moment it is planted, and the shadow is redrawn at each of the twelve growth steps. Before, the shadow was only drawn when growth had finished.
- Verified in the test browser: no errors, shadow present 0.4 s after a click. The test browser was too slow to catch a frame halfway through the growth, so the growing itself was not seen.

## TASK-2: hero, navigation and text colour (2026-11-27)

Desley: "i like the homepage noe. althought the hero is still a bit wack. also the navigstion is not ginished yet and the color of the font is still a bit lackluster."

- Hero: the greeting line and the flower greeting were bent by the roller while the page was at rest; the roller now starts small at the top of the page and reaches full size within half a window of scrolling. The two title lines no longer overlap (line height 1.2). The sentence is wider (two lines) and there is a button "Bekijk mijn werk" under it.
- Navigation: the header is fixed and stays in the sky strip. Links carry an accent marker on hover, focus and for the section in the middle of the window. The narrow menu has larger rows with dividers, the button reads "Sluit" while open, and a click outside closes it.
- Text colour: ink of the Bos palette from #1b3826 to #0e2a1b; side notes are a warm rust (accent mixed into ink) instead of a greyed ink; body text weight 500 to 560.
- These are my proposals, not choices Desley made; he asked to "try and make some more of all of these things".
- Captures: `home-options/option-d-hero-nieuw-{desktop,telefoon}.png` (taken before the flat-at-rest fix, so the greeting line still leans in the desktop one), `option-d-nav-{midden,onder}-{desktop,telefoon}.png`. Reviewed: desktop hero, desktop nav middle and bottom, phone hero. After the fix a check confirmed nothing is bent at rest on either size; no new capture was reviewed.

## TASK-2: menu as one spring surface with a vine (2026-11-27)

Desley: "the menu is real lackluster again. do something nice with that. with a beautiful ding like animation. we need to aet and use motion design like i want everywhere. please add the thing like ankmation like we have in the penpot livrary. use it well and nake sonething that uses vines for example".

- Reference found in the brain: `LLM-Wiki/Wiki/projects/dev-portal/Ding as a Component Behavior Reference.md` and the toast in `~/Projects/penpot/components/feedback/toast`. The rule taken from it: one surface that changes size in place on a spring, interruptible from its current position and speed. Same spring values as the des-app toast (stiffness 420, damping 30). No Ding code was copied.
- Wide screens: the links sit in one dark pill. An accent marker springs to the link under the pointer or keyboard focus, and rests on the section in view. A pixel vine grows under the pill to that link, leaves unfolding as the tip passes, with a small bloom at the tip.
- Under 1200 px: the "Menu" pill itself springs open into the list (224 by 316 px on a phone) and the label changes to "Sluit" in place. The vine grows down beside the links. Links are inert while closed.
- Reduced motion: same states, no movement.
- Captures: `home-options/option-d-menu-veer-*.png`. Reviewed: desktop with marker on "Over mij", phone open and phone halfway (shows the overshoot). The motion itself was not watched.

## TASK-2: menu motion calmed (2026-11-27)

Desley: "de animaties met klikken op het scherm binnen de nav en de vines die springen naar links en rechts werken niet zo heel goed eerlijk gezegd".

- Vine: no longer on the spring and no longer follows the pointer. It grows and shrinks calmly (no bounce) and only points at the section in view, so it shows how far down the page you are.
- Click on a link: the marker stays on the chosen link while the page scrolls there, instead of hopping over every section on the way. It is released at the end of the scroll, or after 1.6 seconds.
- The marker itself still springs to the link under the pointer.
- Verified by measurement in the test browser: after a click on "Over mij" the marker only ever showed "Over mij"; hovering "Werk" moved the marker but not the vine. The motion was not watched, and the test browser runs too slowly to judge the vine's speed.

## TASK-2: clearer vine, detailed cats, 3D monitor, footer contrast (2026-11-27)

Desley on the menu: "ik vind het vet, het is alleen niet zo goed te zien." He also asked for more detailed cats, for the screen tile to keep turning with more 3D and to differ more from the flower tile on its right, and said the footer text contrast is still not good while the end scene with the shadows is "vet".

- Vine: stem two cells thick, lighter greens, a dark rim around every cell, larger leaves and bloom, and moved up so half of it lies on the dark pill.
- Cats: no longer typed rows of blocks. Each is built from shapes on a finer grid and cut to hard edges: ears with pink inside, eyes with pupils and lids, nose and mouth, tabby stripes, white chest and paws, ringed tail on the pale cat.
- Screen tile: the turning seed pod (too close to the flower tile) is replaced by a monitor that is a real 3D object with sides and a back. It swings continuously between 38 degrees left and right, and the parts of a small interface stand out of the screen at different depths. Still under reduced motion. The embedded page `yelsed-ascii-motion.html` is no longer loaded.
- Footer: links and colophon sit on the same dark pill as the menu. The end scene itself is untouched.
- Known: the footer logo is dark on a field that is dark with shadows there; not changed, because he only named the text. The monitor swings and does not spin all the way round.
- Captures: `home-options/option-d-detail-{rank,katten,scherm-1,scherm-2,footer}.png`. Reviewed: rank, katten, scherm-1, footer. Phone size not checked for this round.

## TASK-2: corrections after a misread round (2026-11-27)

Desley: "ik doelde bij die katten op meer pixels gebruiken maat. die monitor ziet er nu niet uit. ik wilde de 3d ui meer uitlichten en niet de monitor meer 3d maken. de vines gaan nu ook af en toe kapot."

I had misread three of his requests in the previous round. What he meant, in his words above, and what is now built:

- Cats: pixel art with more pixels, not smooth drawings. They are now hard blocks of two grid cells, 41 by 25 and 31 by 39 blocks (the first version was 18 by 10 and 12 by 15). Colours are snapped to a fixed set per cat; eyes, nose and mouth are set pixel by pixel.
- Monitor: the 3D monitor with the interface is removed. The flat monitor is back. The 3D object on its screen is what gets the attention: it fills more of the screen, it now keeps turning (it used to stop after about four seconds, which is a bug I found), and it is the twisted ribbon study instead of the seed pod, so it no longer resembles the flower tile next to it. The ribbon is my choice; `?embed=pod` in the iframe address brings the pod back.
- `yelsed-ascii-motion.html` changed: any `embed=<study id>` now embeds that study, and an embedded study loops.
- Vine: leaves and their rim were cut off at the edge of a canvas that was too narrow for them. The canvas is wider now.
- Captures: `home-options/option-d-herstel-*.png`. Reviewed: katten (before the last colour fix, which removed stray pink pixels around the tabby's muzzle and was not captured again), scherm-1 and scherm-2 (the ribbon turns between them), rank-2a and rank-3b (intact). Captures of the removed versions are deleted. Phone size not checked.

## TASK-2: 3D object on the monitor in orange (2026-11-27)

Desley: "kan de kleur van het 3d ontwerp oranje?" Done: the embedded study in `yelsed-ascii-motion.html` is drawn in a ramp around the accent orange (dark rust to light orange). The studies page itself keeps its greens. Capture: `home-options/option-d-scherm-oranje.png`, reviewed on desktop.

## TASK-2: menu vine stays at the end of the page (2026-11-27)

Owner: "on the footer the vines disappear fully. that is not nice."

- Cause: the vine aims at the menu link of the section in view. The newsletter link is hidden in the wide bar (width zero), and the footer has no section at all, so the aim fell to zero from the newsletter section onward.
- Fix in `yelsed-home-option-d.html`: a section stays current until the next one reaches the middle of the window (also covers the gap at the second open source shelf). When the current link is hidden, the vine is fully grown along the bar; the marker hides instead of collapsing at the left edge.
- Checked: desktop 1365x900, vine aim 118 cells (full bar) at the newsletter section and the footer, was 0. Phone 393x852: menu still opens with its vine. No page errors, no horizontal overflow. Motion itself not watched (software rendering).
- Capture: `design/home-options/option-d-footer-rank-desktop.png`.

## TASK-2: flower y, tighter sections, tiles respond (2026-11-27)

Owner: the flower word "HOI" in the opening field is cheesy, make it the y; too much room between sections; the three pictures under "Over mij" should respond to the visitor.

- Opening field: the flowers now form the y of the wordmark (21 orange flowers) instead of "HOI". Three sizes; a phone gets the smallest, right of centre above the title. The text line "Hoi, ik ben Desley." is unchanged.
- Spacing: section top padding from `clamp(5rem, 14vw, 12rem)` to `clamp(3.5rem, 8vw, 7rem)`; gaps between projects and above the tiles from 8rem to 5rem at most. Desktop page height 5792 px.
- Tiles: the object on the monitor turns toward the pointer (the page posts `steerTurn` and `steerTilt` to the embedded study, which eases there on top of its own turning); the mark keeps its eye open under the pointer and dips on press, a click still walks the treatments; a click on the large flower grows the next flower in its place.
- Checked: desktop 1365x900 and phone 393x852, no page errors, no horizontal overflow; hover and click on the tiles driven on desktop only. Motion not watched (software rendering).
- Captures: `design/home-options/option-d-y-desktop.png`, `option-d-y-phone.png`, `option-d-tegels-na-klik.png`.

## TASK-2: the logo wordmark in flowers (2026-11-27)

Owner on the hand-drawn flower y: "no man haha the y of the logo. maybe even yelsed like the logo. if it doesnt fit put it diagnolly".

- The opening field now writes the whole wordmark from the logo. `wordmarkCells` fills the real glyph paths (`#redrawn-wordmark`) on a small sketch canvas and keeps the covered cells; `growFlowerBed` draws one small flower per cell on a single canvas in the planted layer, coming up over 1.8 s.
- Fit: flat when every flower stays off the text lines of the opening, otherwise slanting up to the right, in smaller sizes until it fits, else nothing. Desktop 1365x900 gets the slanted one right of the title; phone 393x852 gets it flat above the title.
- Flowers that grow while reading stay off the bed. The bed casts no shadow (a single tall canvas would cast as one standing object).
- Checked: both sizes, no page errors, no horizontal overflow. Captures replace the hand-drawn y ones: `design/home-options/option-d-woordmerk-desktop.png`, `option-d-woordmerk-phone.png`.

## TASK-2: logo y from real flowers, wordmark variant, hover effects (2026-11-27)

Owner: "try again man" on the thin dotted wordmark, then "add hover effects on all interactabel things please".

- Default: the y from the logo (`#redrawn-y`, real outline), large, 141 real flowers with their own shadows, right of the title on desktop and above it on a phone. Sizes shrink until every flower stays off the text lines.
- Variant behind `?bloemen=woord`: the whole wordmark as one bed of small flowers, denser than the previous round, slanted on desktop. Kept so the owner can compare.
- Planted layer limit raised from 120 to 280 canvases for the letter. In the software-rendered test browser a frame takes about a third longer with the 141 flowers than with the single-canvas variant; not measured on real hardware.
- Hover (only for devices that hover): newsletter pill grows and its arrow slides, button arrows nudge, logo tilts, sun gets a ring, palette swatches turn, footer links lift and take the accent, open source rows shift, the mark and the large flower tilt, the monitor screen gets an accent outline, the e-mail field lightens.
- Checked: desktop 1365x900 and phone 393x852, no page errors, no horizontal overflow. Only the pill hover was looked at in a capture; the other hover styles were not looked at one by one.
- Captures: `design/home-options/option-d-logo-y-desktop.png`, `-phone.png`, `-woord.png` (replace the earlier wordmark ones).

## TASK-2: flower y was the wrong shape, corrected (2026-11-27)

Owner: "are you looking at the y after making it? it doesnt seem like it". Correct: the capture was looked at but a wrong shape was accepted.

- Cause: `#redrawn-y` is a line with `stroke-width="124"`, not a filled outline. The sampler filled it, which gave two blocks and a teardrop instead of the y.
- Fix: `wordmarkCells` now paints each glyph the way the logo does (stroke for the y, fill for the others) and adds the half line width back to the measured box. Checked against a plain render of the glyph and a printed cell grid before planting.
- Result: the y with its rising middle stroke, two arms and open loop tail, 215 real flowers on an 18 column grid. A coarser 15 column grid (152 flowers) was tried and read worse. The wordmark variant (`?bloemen=woord`) now also shows the correct y.
- Open: 215 flower canvases with shadows is heavy; frame time on real hardware not measured.
- Captures refreshed: `design/home-options/option-d-logo-y-desktop.png`, `-phone.png`, `-woord.png`.

## TASK-2: flower y larger, open gaps, flowers answer the pointer (2026-11-27)

Owner: the y needs a hover effect and may be bigger, with more emphasis on the gaps so it stays readable.

- Size: the y now takes the largest size that fits, trying several spots per size. Desktop 1365x900: 336 by 504 px (was about 320 by 480); the height of the open grass between the horizon and the hint text is the limit.
- Gaps: a cell only gets a flower when at least half of it is covered by the line (was 35%), so the loop of the tail and the space between the arms stay open. 202 flowers.
- Hover: every flower in the field (not only the y) within 80 px of the pointer stands up to 55% taller and leans away, and springs back. Uses the CSS `scale` and `rotate` properties so it does not fight the roller transform. Off with reduced motion.
- Checked: desktop and phone, no page errors, no overflow; 34 flowers reacted to a pointer placed on the y. Motion not watched, frame time on real hardware not measured.
- Captures refreshed: `design/home-options/option-d-logo-y-desktop.png` (pointer on the top stroke), `-phone.png`.

## TASK-2: flower y slanted, further left, click wave (2026-11-27)

Owner: "but it some more diagonal please and a bit more to the left. on click should also do something".

- Slant: the y leans to the right (0.32 rad on desktop, 0.2 on a phone), so its tail reaches left under the title.
- Position: the leftmost spot that fits is taken first. Desktop 1365x900: left edge at 914 px (was 1011), 431 by 472 px.
- Click on the letter: a wave runs out from the click, each flower pops and opens in the next colour (orange, pink, blue, white, peach). A click there no longer plants a loose flower.
- Checked: desktop and phone, no page errors, no overflow, flower count unchanged after a click (202). The click capture was taken with white as second colour; the order was changed to pink afterwards and not captured again. Motion not watched.
- Captures: `design/home-options/option-d-logo-y-desktop.png`, `-phone.png`, `option-d-logo-y-klik.png`.

## TASK-2: contact, English, stickers, calmer menu scroll (2026-11-28)

Owner feedback round on `yelsed-home-option-d.html`. Nothing committed; design still waits for approval.

- New section "Werk met mij." (`#contact`) between Over mij and the newsletter, with a menu link and a footer link. The address `hoi@yelsed.nl` is a draft and not confirmed by the owner.
- Language button (EN / NL) in the menu. Elements carry `data-en`; `setLanguage` swaps the first text node and keeps the Dutch text. The choice is kept in `localStorage`.
- Links inside the page use `glideTo`: one easing curve, 650 to 1900 ms by distance, and the heading stops on the flat part of the field below the bend of the horizon. The browser's own smooth scroll is off.
- Open source: herdr-pr replaced by wpust, the aside removed, a language logo per row (Rust gear that turns on hover, JavaScript square). The logos are own simplified drawings, not the official marks.
- Ook gemaakt: Kaartenjager and Wachtpost removed. Two taped notes with a doodle each (line that redraws on hover, gauge needle that swings) and five loose stickers that can be dragged.
- The mark in the middle tile leans toward the pointer. Pressed things can no longer be selected as text.
- The newsletter pill sits in the top bar's flow next to the menu, on the same line, in the accent colour.
- Newsletter and contact blocks align at the top; the empty notice line no longer takes room.
- Content going over the horizon breaks up in an ordered dither band of 28 cells (`buildFadeTile`) instead of a short soft fade.
- Plants at the foot of pictures start a third of a window before the picture arrives; the flower y starts after 600 ms. Fixed: scrolling while the y grows no longer plants its lower half further down the page.
- Checked at 1365x900, 1000x800 and 393x852: no page errors, no sideways overflow. Not judged: motion, smoothness on a real screen, the look on a high-density laptop screen.
- Captures: `home-options/option-d-ronde-*.png`.

## TASK-2: official logos, six notes, postcard contact (2026-11-28, second round)

- Language logos are now the official outlines (Rust, JavaScript, Lua, Bash) taken from the Simple Icons set (CC0 collection; the marks themselves stay trademarks of their projects). Whether a personal site may show them is the owner's call.
- Ook gemaakt holds six notes: GoghMode, Frictiemeter, sensei, relove, drilla, procrast-cli. The four new ones come from the owner's public GitHub; texts are drafts written from the READMEs. Stickers moved to a strip below the notes.
- Contact is a tilted postcard (airmail edge, stamp with the mark, address lines) instead of a copy of the newsletter layout. The address `hoi@yelsed.nl` is still a draft.
- Checked at 1365x900 and 393x852: no page errors, no sideways overflow.

## TASK-2: low window and three notes (2026-11-28, third round)

- Owner's capture showed the opening lines dithered away on a low laptop window. Cause: the opening is bottom-aligned in one window height, so on a low window its first lines sat in the horizon band. Fixed: the opening's top padding follows `--horizon`, the title size is also limited by window height (`15svh`), and the dither band stays behind the sky at the top of the page and comes down over the first half window of scrolling. Checked at 1281x640, 1365x900, 393x852 and 375x600.
- Ook gemaakt is back to three notes on the owner's word: GoghMode, Frictiemeter, relove. sensei, drilla and procrast-cli removed. Asked which others to add.
- Owner chose obsidian-dashboard as the fourth note (TypeScript logo); the notes run four across on desktop, two on a phone.
- Owner found the postcard too clean for the theme. Rebuilt on the field grid: no tilt, stepped corners, airmail edge in blocks, dashed lines in cells, a pixel flower as the stamp, a lower edge that breaks up into the grass through the dither tile, and field flowers along its foot.
- Owner found white cards off-putting, the notes included. Notes now take flower colours (yellow, pink, blue, orange); the postcard is dark green like the menu, with paper text and an orange stamp. Owner likes the language logos.
- Mascot stickers asked for. Added Ferris, the Rust crab (public domain artwork from rustacean.net), as a loose sticker. The LÖVE whale is not in: love2d.org refused automated downloads (403) and the artwork is not in the LÖVE repository; waiting for the owner to supply the file.
- Language button: owner found EN / NL text boring and asked for flags, flower or tattoo inspired. Now two pixel flags (Dutch, British) with a pale rim on a short stem with a leaf; the language in use stands large, the other small and pale. A first try with the flag inside an eight-petal flower outline was illegible at this size and was dropped.

### 2026-11-28: beds, hedge, whale, phone spacing

- Owner feedback: "the theme" means the nature theme, not a colour. Cards must be pulled into the field; plants may grow in them; text stays readable.
- Ook gemaakt: the coloured notes are now garden beds. Soil in `--soft` with a speckle tile, a grass edge, one pixel plant per bed. Frictiemeter is a seedling with a "nog onderweg" tag; the loose label sticker is gone. Classes `.garden-bed`, `.bed-plant`, `.bed-state`.
- Contact: the postcard is now a clipped hedge in flower. Uneven top cut by a mask tile (`--hedge-tile`), blooms along the top (`.hedge-bloom`), a vine as the dividing line (`.postcard-vine`, downward on wide screens, across on phones). Address lines and stamp stay.
- LÖVE whale sticker added: the official logo from Wikimedia Commons (`File:Löve2d logo.png`, zlib licence), embedded and cropped to the whale.
- Phone fixes: the cats overflowed the screen and pushed the Over mij text off the right edge; cats are two thirds size on phones and the single-column grids use `minmax(0, 1fr)`. Bed titles hyphenate instead of breaking mid word. Stickers no longer overlap.
- Checked at 393x852 and 1365x900, density 2: no page errors, no sideways overflow. Motion not judged. Captures: `home-options/option-d-ronde-tuinbedden-*.png`, `-haag-*.png`, `-katten-phone.png`, `-mascottes-desktop.png`.

### 2026-11-28 (later): contact as tattoo flash, crossed flags, cats react

- Contact started over with tattoo influence: no card. A swallow carrying a letter, two roses and a banner with "Werk met mij." are drawn straight onto the field in bold outlines, flat colours and dot shading (`#whip-shade`). Classes `.contact-piece`, `.contact-art`, `.contact-swallow`, `.contact-rose`, `.contact-banner`. The hedge version and all its code are removed.
- Language button: crossed flags on poles, a sailor tattoo motif, as one inline SVG. The language in use is large and bright, the other small and dim. The pixel flag canvases and their paint code are removed.
- Cats: on hover the lying cat stretches and the sitting cat hops; pointer enter or tap sends up a small block heart.
- Checked at 393x852 and 1365x900, density 2: no page errors, no sideways overflow, the heart is created, painted and removed after its animation (checked in the page, not seen in a capture: the screenshot is slower than the animation). Motion itself not judged. Captures: `home-options/option-d-ronde-tattoo-*.png`, `-katten-hartje.png` (shows the hover stretch only).

### 2026-11-28 (evening): back on the grid, zoom

- Owner: the tattoo flash was not it and was "doodling too much"; make it dither-like. All vector drawings from that round are removed (swallow, roses, banner, crossed flags, `#whip-shade`, `#flash-rose`).
- Contact is now built like Over mij: heading on the field, text with address and buttons, and a swallow in blocks carrying a letter (`.contact-bird`), painted with the same block painter as the cats. That painter (`drawCat`) gained an optional ordered-dither blend between two tones (`brush.blend`, last argument `dither`).
- Language button: two flags in cells on a pole, folds shaded in ordered dither, waving under the pointer.
- Zoom: at 33% the content scattered across a 4000 px wide window. `--gutter` now grows on very wide windows so content stays within 96rem. Checked by loading at 33%, 50% and 200% sizes; zooming while the page is open was not testable in the headless browser.
- Captures: `home-options/option-d-ronde-zwaluw-*.png`, `-zoom-33.png`. The tattoo captures are removed.

### 2026-11-28 (night): earth patches, swallow redrawn

- Owner: flags are right as they are now. The garden beds looked like Minecraft dirt blocks; the swallow was still the earlier doodle underneath.
- Ook gemaakt: the square soil blocks with grass fringe and speckles are gone. Each project now lies on an uneven patch of earth whose edge breaks up into the grass in ordered dither (`.bed-ground`, a mask built per patch in `shapeBedGrounds`, redone on resize). The patches cast no shadow. Soil and grass tile code removed.
- Swallow redrawn as a barn swallow on the fine grid of the plants: long tail streamers, rust throat, a readable letter. `drawCat` now takes `detail` and `block` as arguments.
- Checked at 393x852 and 1365x900, density 2: no page errors, no sideways overflow. Captures: `home-options/option-d-ronde-aardeplekken-*.png`, `-zwaluw-*.png`.

## 2026-11-28 (late night): contact centred

Owner: the swallow is good, but the contact section looked too much like the newsletter section (both a 7 to 5 split with text and block buttons).
Contact is now the one centred column of the page: swallow on top, heading, one paragraph, the address at display size as the link, a plain GitHub text link. The block buttons are gone from this section.
Checked at 393 and 1365 wide: no page errors, no sideways overflow. Motion not checked. Captures: `home-options/option-d-contact-midden-*.png`. The address `hoi@yelsed.nl` is still invented.

## 2026-11-28 (late night, second round): contact gets a call to action

Owner: the address is `desley@yelsed.nl` (now in the page, the invented one is gone), and the centred section was not enough of a call to action.
Added one large pill in the accent colour, "Stuur me een mail", the same form as the newsletter pill in the top bar. The address moved under it as a smaller link, the GitHub link stays below.
Checked at 393 and 1365 wide: no page errors, no sideways overflow. Hover motion not checked. Captures: `home-options/option-d-contact-knop-*.png` (the `-contact-midden-*` captures are replaced by these).

## 2026-11-28 (late night, third round): contact side by side on an earth patch

Owner: the centred section with a pill was still not enough of a call to action, he prefers side by side, and asked to look at how experts do it.
Patterns taken from portfolio guidance: say that there is room for work, make the heading the invitation, name the outcome on the button instead of "mail", say what happens next, keep one action, keep the address visible and easy to copy.
Now: swallow on the left flying toward one large earth patch (the same dithered ground as the Ook gemaakt patches, so the darkest spot in the field) that holds the status line, the heading "Zullen we iets maken?", one paragraph, the accent pill "Start je project" and the address with a copy button. The GitHub link left this section; it is in the menu and the footer.
Invented and to be confirmed by the owner: "Beschikbaar voor nieuw werk" and "Ik mail binnen twee werkdagen terug".
Checked at 393 and 1365 wide: no page errors, no sideways overflow, the copy button puts the address on the clipboard. Hover motion not checked. Captures: `home-options/option-d-contact-aardeplek-*.png` (replace `-contact-knop-*`).

## 2026-11-30: earth patches removed, flower letter fixed

Owner: the top right of the flower y in the opening breaks on hover and on click, and the mud patches do not fit the style.
- Flower y: its top flowers stood inside the horizon roller, which sets their transform origin to the vanishing point. The pointer lean and the colour wave then scaled them from that far point and threw them off their spot. Now a flower that rides the roller ignores the pointer and the wave, and the letter is placed clear of the roller. Measured at 393, 1365 and 1512 wide: 202 flowers, none riding at rest.
- Earth patches gone from Ook gemaakt and from contact. Both stand straight in the field again in dark ink; each smaller project keeps its plant, contact keeps the side by side layout with the swallow, status line, heading, pill and address with copy button. The mask code is removed.
- Checked at 393 and 1365 wide: no page errors, no sideways overflow. Not checked: the fix on the owner's own window size, hover motion elsewhere.
- Still invented, owner to confirm: "Beschikbaar voor nieuw werk" and "Ik mail binnen twee werkdagen terug".
- Captures: `home-options/option-d-ook-gemaakt-veld-*.png`, `option-d-contact-veld-*.png` (patch captures removed).
- The local preview server (port 8792) was stopped by Claude Code for low memory on 2026-11-28 and is not running; checks ran against the portal link.

## 2026-11-30 (second round): line drawings out of Ook gemaakt

Owner: the illustrations in Ook gemaakt take away too much of the dither. The four vector line drawings and their hover motion are removed; each project now shows its dithered plant, title, text and language logo. Titles keep room for the logo so they no longer run under it.
Checked at 393 and 1365 wide: no page errors, no sideways overflow, no title under a logo. Captures `home-options/option-d-ook-gemaakt-veld-*.png` replaced.
Owner asked for suggestions on reveal animations and a lighter page along the inspiration references; suggestions given in the session, choice pending.

## 2026-11-30 (third round): reveals, arrivals, more air

Owner chose three of four suggestions drawn from the inspiration references (not chosen: one sentence at a time between sections).
- Dither reveal (craft.wild.as): every block that starts below the first screen waits unseen and comes in through five steps of ordered dither in field cells, 80 ms apart, siblings 90 ms after each other. A waiting block casts no shadow. Reduced motion: no reveals.
- Things arrive: the swallow flies in from the left edge and the "Start je project" pill pops in once it is there; the cats walk in from both sides in steps; on wide screens up to four flowers grow under each section heading.
- More air (asters pin, the no overcrowding rule): section top spacing went from 3.5 to 7rem up to 5.5 to 13rem, Ook gemaakt is two per row, the language logo moved beside each plant so titles keep their full width.
- Checked at 393 and 1365 wide by scrolling the whole page: 36 blocks wait at load, all are shown at the end, no arrival class left, no page errors, no sideways overflow. One block was caught mid-reveal with its mask set. Not checked by eye: the motion itself, frame rate, the owner's devices, a jump through the menu links.
- Captures: `home-options/option-d-werk-lucht-desktop.png`, `option-d-over-mij-lucht-desktop.png`, and the Ook gemaakt and contact captures replaced.

## 2026-11-30 (fourth round): shadows join the reveals, design locked in for now

Owner: polish the shadow animation, then lock it in for now.
- A block that is revealing casts a shadow of matching strength: measured in the caster mask at 17, 33, 50, 67, 83 and then 100 percent on phone and desktop.
- While the swallow and the cats travel in, the caster mask is measured again ten times a second, so their shadows travel with them in steps.
- Checked at 393 and 1365 wide: no page errors, no sideways overflow, nothing left waiting after a full scroll. The test browser draws the field at 3 to 4 frames a second with or without this change, so smoothness could not be judged there; it needs the owner's own screen.
- Locked in by the owner on 2026-11-30 as the homepage design for now. Committed: the option D page, its three shared files, the current captures and the handoffs. Not committed: the other design experiments and the older captures in `home-options/`.
- Still open before build: palette choice and removing the review bar, the invented lines "Beschikbaar voor nieuw werk" and "Ik mail binnen twee werkdagen terug", draft texts, `/werk` and `/over` do not exist yet, `DESIGN.md` update.

## 2026-11-30: build plan for the homepage

Owner is happy with the design and asked for a des-flow plan to build it by his principles. Published and checked at 393 and 1365 wide: [Yelsed homepage: build plan](https://dev.procrast.nl/files/9edbc15e-6d0a-447c-ac6d-f1965bffa69d/70f36bb188e7/yelsed-homepage-build-plan.html). Six slices, listed in the phase document under "Homepage build". Read for the plan: `Core/project-flow.md`, `~/.claude/principles/frontend.md` and `general.md`, the current `frontend/` (Nuxt 3, Tailwind 4, one locale, no test runner, `NewsletterForm` on `useApi`).
One conflict is named in the plan: the motion baseline (under 300 ms, transform and opacity only) against the approved swallow flight and dither reveals. Owner decisions asked in the session: that exemption, the palette, links to pages that do not exist, and the two invented contact lines. The plan and these notes are not committed yet.

## 2026-11-30: owner decisions on the build plan

Motion: scenery exempt, ceiling 800 ms (`docs/decisions/0003-scenery-motion-may-take-800-ms.md`). Palette: green with orange. Missing pages: both links hidden. Contact text: status line kept, reply promise dropped.
Applied to the mock-up (swallow and cats arrive in 800 ms, links and the promise removed) and to the plan page, both checked at 393 and 1365 wide: no page errors, no sideways overflow, nothing left waiting after a full scroll. Ambient loops (floating swallow, waving flag, blinking status) were not ruled on; the ADR records the builder's reading.
Next stage is build, slice 1, on a new branch `feature/yelsed-launch-1` with `release/yelsed-launch` as its target. Neither branch exists yet. Uncommitted: the plan page, the ADR, these notes, the phase document and the mock-up edits of this round.

## 2026-11-30: design tokens locked, parts in the component library

Owner: lock the design tokens, make checking and making tokens a hard rule in the brain, and put the parts in the Penpot folder as the later design reference.
- Tokens: `~/Projects/penpot/themes/yelsed-field.css` (colors) and `~/Projects/penpot/components/yelsed/tokens.css` (type, space, size, motion), 197 in total.
- Parts: 14 folders under `~/Projects/penpot/components/yelsed/`, each with its CSS and a README (what it is for, classes, tokens, states, the mock-up's class names), plus `specimen.html` with two captures.
- Check: `python3 components/yelsed/check_tokens.py` in the library passes. It found five raw values the first time (a lean angle, two sticker scales, two underline sizes); they are tokens now.
- Rule in the brain: `guidelines.design-tokens-first` in `Core/guidelines.json`, a section in `Topics/Frontend/Base guidelines.md` (version 0.5, copied to `~/.claude/principles/frontend.md`), and a paragraph in step 5 of `Core/project-flow.md`.
- Slice 1 reads these tokens instead of making its own; the plan page and the phase document say so.
- Added the same day on the owner's request: the light by time of day (sky, sun, grass at five moments, tree line at four, read from the mock-up's script, plus the five day positions), the library's status colors and other shared names mixed from the palette (contrast measured, not seen in a design), and the logo as `brand/yelsed-logo.svg` and `brand/yelsed-mark.svg`. The wordmark is drawn outlines, so the `--font-wordmark` token was removed. Open: the Krona One license notice is not in `font-licenses.txt`. The canvas parts (flags, block drawings, plants, reveal) have their CSS and description in the library; the painting code stays in the mock-up until the build.
- Nothing is committed: not in `~/Projects/penpot` (on `master`), not in the vault, not here since `c67e924`.
