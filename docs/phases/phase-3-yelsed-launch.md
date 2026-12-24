# Phase 3: Launch yelsed.nl

## Outcome

Launch the site for Yelsed, Desley's sole proprietorship, on `yelsed.nl`. The first public release explains who runs Yelsed and how to get in touch, then offers a working newsletter. Portfolio and blog publishing come after launch. Where earlier `docs/post-setup-phases.md` describes a signup-only app and a Forge proposal, this phase records the current launch scope and release gates.

Base: `origin/feature/first-mail-template` (`fbdb149`). Preserve its visual identity, media uploads, and dependency updates. Do not restart from `master` or replay the already merged part of PR #1. `TASK-2` is the local launch task. [Planning index](../PLANNING.md).

## Hosting and media

Use the owner's existing Coolify instance, not Forge. Deploy Nuxt, the Laravel API and a Laravel queue worker from the same source revision; reuse the backend image for API and worker. Use PostgreSQL for durable state and Redis for the queue. Run migrations as an explicit release step. Give public media persistent storage shared by the components that use it, and give it a stable, unauthenticated HTTPS URL. Start with the existing local Laravel storage adapter backed by a volume and tested backup. The old Bunny.net account was deleted; the build and release must not require it. Check static email assets as well as uploads.

Bunny was a media service in this repository, not the outbound mail sender. The owner has not selected an outbound provider. Use Laravel's mail transport and prove the chosen provider in staging before enabling bulk delivery. Prefer a dedicated authenticated sending subdomain with an owner-approved Reply-To. The apex has existing Proton MX, SPF and DMARC; do not replace those records. The apex had no public A/AAAA, `www` pointed to the apex, and `api` had no A record when checked.

Recommended routing: publish `yelsed.nl` as the canonical HTTPS origin, redirect `www`, and reverse-proxy `/api` and approved media routes to Laravel through that same public origin. Confirm the proxy path in staging; it simplifies cookies and passkeys. Decide the specific Coolify resource and access with the owner at staging setup, not in the public plan.

## Pickup status

- [x] Owner confirmed first-release scope, base branch and Coolify target; the outbound provider remains open.
- [x] [Named release plan](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-launch-plan.html) compared with the running branch homepage at phone and desktop widths.
- [x] Owner accepted the launch plan and requested the design.
- [x] [Launch design](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-launch-design.html) rendered at phone and desktop widths, with [reader and admin states](phase-3-yelsed-launch/design/README.md).
- [x] Owner’s first design review: keep the stickers; the homepage felt too basic. Settle the Yelsed logo before revising it.
- [x] [Fresh Yelsed logo directions](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-logo-directions.html) reviewed in-browser at phone and desktop widths, with header, 16 px favicon, email masthead and sticker samples.
- [x] Owner asked to reuse Fuyf’s exact drawn `y` in Yelsed. This supersedes the earlier request to draw a related but different glyph. The remaining letters stay Yelsed’s own.
- [x] [Shared `y` studies](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-shared-y.html) compare three newly drawn letterforms with the original Fuyf mark, with header, email, sticker and 16/32 px icon samples.
- [x] [Exact Fuyf `y` wordmark proof](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-exact-fuyf-y.html) uses the unchanged Fuyf path and stroke. Verified the proof at phone and desktop widths.
- [x] Owner narrowed the [type comparison](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-type-comparison.html) to Unbounded and Krona One. The original Fuyf `y` stays fixed in the wordmark.
- [x] Owner rejected Sticker Cut, Open Frame and Fold. Pivot from abstract geometry to botanical imagery, painterly color, image-derived dither and pixel textures, ASCII flower art, and the existing sticker language.
- [x] [Botanical signal study](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-botanical-signal.html) uses a public-domain iris plate for dither, color pixels and ASCII, with a separate small stamp study and reduced-motion replay behavior.
- [x] Owner approved the heavy Unbounded heading treatment with a chartreuse second line, declined the dithered artwork, and clarified that the beeldmerk belongs inside the wordmark.
- [x] The [integrated beeldmerk comparison](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-integrated-mark.html) compares two custom final `d` letterforms with the exact Fuyf `y`, both shortlisted fonts, one-color lockups and 16/32 px extracts.
- [x] Owner said Leaf cut and New shoot read like a gardening company and requested about ten distinct options. [Ten wordmark directions](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-wordmark-directions.html) tests editorial, digital, constructed, expressive and monogram letterforms without a botanical motif.
- [x] Owner kept only Pixel Stair as a direction, asked for a mark recognizable without the name and said the displayed `y` does not fit. The [Pixel Stair workbench](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-pixel-stair.html) reopens the initial and lettering and shows each selected shape in the name and on its own.
- [x] Owner selected Krona One for the wordmark, requested a pixel derivation of the actual Fuyf `y`, and clarified that the beeldmerk belongs next to the wordmark rather than inside the `d`.
- [x] [Krona One lockup](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-krona-lockup.html) shows a separate Step Stamp proposal, a traced pixel `y`, a regular Krona One `d`, and 16 px, 32 px and header-size proofs.
- [x] Owner rejected the traced `y` and Step Stamp symbol. Keep this proof as review history only.
- [x] Owner confirmed the initial should still reference Fuyf, but as a redraw rather than a pixel trace. The [loop initial proof](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-loop-initial.html) shows the new `y` in the Krona One wordmark and beside the original Fuyf glyph.
- [x] Owner approved the Krona One wordmark with the redrawn loop `y` for now. Preserve the exact geometry in `phase-3-yelsed-launch/design/yelsed-wordmark.svg`.
- [x] [Cut Loop beeldmerk proof](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-cut-loop.html) shows the new standalone symbol beside the unchanged wordmark and at 16/32 px.
- [x] Owner kept Cut Loop as an option and asked for alternatives. The [beeldmerk shortlist](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-beeldmerk-shortlist.html) adds Tile Join, Brush Cut and Print Shift beside the unchanged wordmark, with standalone, one-color header and 16 px proofs.
- [x] Owner prefers Cut Loop and requested more dither, ASCII and pixel-like variations. The [artwork study](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-artwork-variations.html) compares four treatments and a plain view without changing the solid logo.
- [x] Owner clarified that the artwork-only preview did not answer the request. The [complete logo options](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-full-logo-options.html) compare Desk Lamp, Open Notebook, Prompt Key and the original Cut Loop beside the exact wordmark. Solid, dither, ASCII and pixels change the mark in each full lockup.
- [x] Owner still prefers Cut Loop and ruled out the familiar object marks. [Shapes from the name](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-abstract-marks.html) adds Inside Step, Cross Join and Type Cut beside the locked wordmark, with the original Cut Loop geometry and placement unchanged.
- [x] Owner locked the original Cut Loop beside the exact Krona One wordmark for now. Approved working logo: `phase-3-yelsed-launch/design/yelsed-logo.svg`.
- [x] Published [Yelsed design questions](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-design-questions.html) with a responsive live sample and copyable brief. No answers were selected on the owner’s behalf.
- [x] Owner answered the questionnaire: lead with what Desley makes, use a dark workbench feature block, and test texture on the beeldmerk in large logo lockups. No first texture selected.
- [x] Owner confirmed Cut Loop is still the best option so far but wants a noticeable, animatable, recolorable mark with a clearer link to them or their work. Keep the current lockup unchanged during discovery.
- [x] Owner supplied personal references: fun, humor, hard work, music, football, perseverance, code, family, art and greenery.
- [x] Published the [revised logo plan](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-revised-logo-plan.html). It preserves Cut Loop and the exact wordmark, proposes an optional stepped reveal and shows fine dither for a large cover. Replay, reduced motion and phone/desktop layouts verified.
- [x] Owner clarified that the revised treatment was not a substitute for new beeldmerken. [Five new logo options](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-personal-marks.html) compares Deadpan, Offbeat, Rebound, Plot Twist and Shared Edge with the working Cut Loop.
- [x] [Cut Loop refinements and new marks](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-cut-loop-comparison.html) explains the original construction and compares Even Steps and Wider Opening with three new silhouettes. Hosted phone and desktop renders verified.
- [x] [Marks drawn from the work](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-values-marks.html) compares the original, a concentric circular Cut Loop and three marks drawn from the owner's values and work. The original remains the working mark.
- [x] Prepared the [Opus beeldmerk handoff](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-logo-opus.html) with the visual baseline, owner feedback and scope. Desley is taking over this design pass in Opus; bring the result back before continuing the homepage design.
- [x] Owner chose the animated Cut Loop Wink with the unchanged Krona One wordmark, after fifteen Opus rounds kept in the [logo history](https://blog-newsletter-yelsed-launch.paperclip.procrast.nl/logo-history.html). Large versions can use ordered dither, dot screen or ASCII; coarse pixels is out.
- [x] Playful persistence is carried by the wink: humour on the stepped, hard-working Cut Loop.
- [x] Desley chose built projects shown through real screens for the visual portfolio study. [Homepage and selected work prototype](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-home-and-work.html) shows the new work-first hierarchy, the Cut Loop Wink header and two example projects, Fuyf and Treeees. The portfolio study does not expand release 1.
- [x] [Impeccable workbench revision](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-workbench-v2.html) was shown and rejected. Keep as review history.
- [ ] Develop the next homepage direction with Desley one decision at a time. Prioritize the interface, use past work as small accents, and explore restrained dither, animated ASCII with depth, and a subtle nature influence. Impeccable is a checking tool, not the source of direction.
- [x] Desley chose stand-alone motion studies before the homepage. [Fern and seed pod in ASCII](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-ascii-motion.html) compares an unfurling frond and a turning ribbed pod. Subject, motion and placement in the homepage remain open.
- [x] Desley chose a soft sweep for [ASCII into dither](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-ascii-motion.html). Compare it by scrubbing or playing across either shape. Homepage placement remains open.
- [x] Show the [renderer skeleton on the study page](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-ascii-motion.html#renderer), including the seed pod’s actual light grid and the split between geometry and finish.
- [x] Expand the [motion board](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-ascii-motion.html#ginkgo) with a ginkgo leaf, mushroom cap, twisted ribbon, water ripples and an animated poppy. Homepage subject and placement remain open.
- [x] Compare all seven [untextured 3D models](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-ascii-motion.html?view=model#variants) with ASCII, Dither and Dot screen. Keep the continuous ASCII-to-dither blend.
- [ ] Design a reusable motion library from the seven studies, with separate models, textures and playback. Explore where it can sit behind or beside public content. A public gallery and the production asset format are not decided.
- [ ] Review one homepage motion moment at a time with Desley. Compare still and moving states on desktop and phone, including reduced motion. Keep the work-first hierarchy and readable content.
- [x] Desley chose the opening for the first motion moment: a large, slow scene behind the headline with a clear area for text. The first study covers only that placement, not a new full homepage.
- [x] Publish the [poppy opening and finish study](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-opening-review.html). The owner rejected this composition. Keep its three finishes and captures as review history, not the homepage direction.
- [x] Publish [Landscape in motion](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-landscape-review.html) as a separate exploratory homepage slice. The dithered relief starts moving immediately, changes camera angle with scroll, and gives way to real Treeees and Fuyf captures. Direction not approved.
- [x] Publish [Waar is de schaduw?](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-shade-review.html) as a standalone case study concept. Desley liked the study but ruled it out as the homepage story. The street is illustrative; Treeees is separate work.
- [x] Publish the [Mobbin references and homepage composition](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-mobbin-review.html). Desley liked the direction of the introduction but rejected the navigation, unclear project section, and flat or blurred finish previews. Keep as history.
- [x] Publish the [homepage revision with live dither](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-homepage-review.html). Superr, Spade and Melius were opened and scrolled on their live sites. Quiet navigation and one actual animated scene introduce two projects with their own images and purpose. Finish testing and the shade case stay on their own pages.
- [ ] Review the transition from the opening to **Mijn werk** in the live-dither revision. Desley found it somewhat better but has not approved the homepage. [Resume notes](../handoffs/feature/yelsed-launch.md#resume-here-homepage-design).
- [ ] Review the selected wordmark in the next homepage design.
- [ ] Owner approves the design before application implementation.

## Checklist

- [ ] Reproduce the selected branch from its lockfiles. Make `./check.sh` and the branch CI gate reproducible from a clean checkout, including Maizzle-generated Blade views. Record baseline failures separately from release changes.
- [ ] A reader on phone or desktop can identify Yelsed, get in touch, understand email frequency or expectations from approved copy, read privacy and business details, and submit the accessible signup form. No links to unpublished sections. Review reduced motion, keyboard flow, and mobile Lighthouse accessibility 100 / performance 90 or higher on changed public routes.
- [ ] A reader can confirm an address, get a safe confirmation resend, opt out, and later rejoin by reconfirming. Invalid, repeated, or stale requests show a meaningful outcome without exposing subscriber data. No confirmation or campaign goes to an address that is not eligible for that action.
- [ ] The admin can enroll and recover a passkey, sign in over HTTPS and sign out, and preview and test the exact revision queued for real sending. Stale or unsaved edits cannot be silently sent; duplicate clicks cannot queue the same revision twice. Anonymous and non-admin requests cannot access admin data, uploads or sends.
- [ ] A campaign has durable recipient work and observable accepted, failed, or uncertain handoffs. Simulate partial fan-out, queue restart, duplicate work and opt-out while delivery is pending. Do not lose pending recipients or blindly replay uncertain SMTP handoffs. Do not call provider acceptance inbox delivery. Check that public media URLs render outside the application and do not depend on an admin session.
- [ ] A clean staging release builds the frontend and both email templates, runs migrations, and starts the queue worker. Exercise the full flow with controlled test mailboxes only. Check mail headers, sender alignment, opt-out behavior, link targets, abuse limits, and failure alerts. Use the existing CSS and Maizzle templates unless the fix needs a change.
- [ ] The owner signs off on homepage/legal/contact copy and handles hosting and mail account approval. Preserve existing domain mail records. Review staging proof, tested backup/restore and rollback notes, then the owner merges and performs production changes. Verify HTTPS, health, signup, real inbox delivery and unsubscribe with owner-controlled addresses before enabling the first list send. A rollback pauses campaign dispatch and preserves consent and delivery state; it never automatically resends work.

If durable delivery tracking adds a migration, its pull request must update `docs/database.md`. Capture scheme, host, passkey relying party, stateful domains, cookies, mail identities, worker supervision and manual secret setup in `docs/BY-HAND.md` during build. Keep credentials and recipient data out of artifacts.

## Later, not required to launch

Projects show what Desley made; blog posts explain it or cover other topics. A post can go live without an email. An email can go out without a post. An issue can include a selected published post as an excerpt and stable link; editing that post later cannot change an issue already sent. See [the publishing decision](../decisions/0001-post-publication-and-newsletter-sending-are-independent.md). No public author accounts, multi-author CMS, campaign automation, or Kubernetes work in this phase.

## Homepage build (planned 2026-11-30)

The owner locked in the homepage design, option D "Eén zon" (`phase-3-yelsed-launch/design/yelsed-home-option-d.html`, commit `c67e924`), and asked for a build plan that follows the principles in `Core/` and `~/.claude/principles/`. [Build plan](https://dev.procrast.nl/files/9edbc15e-6d0a-447c-ac6d-f1965bffa69d/70f36bb188e7/yelsed-homepage-build-plan.html), source `phase-3-yelsed-launch/design/yelsed-homepage-build-plan.html`. Slices 1, 2 and 3 are built and wait for review; slices 4 and 5 are built; slice 6 is built except for the Lighthouse budget and the clip. The browser suite is green at the tip of the stack. Between them the stack was upgraded to Nuxt 4 on `feature/yelsed-launch-upgrade` ([pull request #3](https://github.com/yelsed/blog-newsletter/pull/3)).

Each slice is a pull request from `feature/yelsed-launch-N` to `release/yelsed-launch`, tests first, reviewed and merged by the owner.

- [x] 1. The field, the header and the opening. Built on `feature/yelsed-launch-1`, in [pull request #2](https://github.com/yelsed/blog-newsletter/pull/2) to `release/yelsed-launch`, waiting for the owner's review; see the [handoff](../handoffs/feature/yelsed-launch-1.md) and the [screenshots](phase-3-yelsed-launch/screenshots/slice-1/).
  - [x] The frontend test runner and gates: type check, Vitest and Playwright, run by `./check.sh`.
  - [x] The locked design tokens from the component library, with tests that refuse a raw value, an unknown token or a square bracket in a component.
  - [x] Fonts from our own origin ([decision](../decisions/0004-fonts-are-served-from-our-own-origin.md)).
  - [x] The field with the sun and the light by time of day, and the still fallback ([decision](../decisions/0005-the-field-is-drawn-live-with-a-still-fallback.md)).
  - [x] The header with the wink and the flags, in Dutch and English, and the opening.
  - [ ] Frame time and Lighthouse measured on the owner's phone (`?veld=meten`, and `?veld=stil` for the fallback). This decides whether small screens get the live field.
- [x] 2. Shadows and plants: the shadow mask, planting, the flower y, the horizon roller. Done when the same seed gives the same plants and no flower on the roller reacts to the pointer. Built on `feature/yelsed-launch-2`, in [pull request #4](https://github.com/yelsed/blog-newsletter/pull/4), stacked on the stack upgrade (#3) and slice 1 (#2), waiting for the owner's review; see the [handoff](../handoffs/feature/yelsed-launch-2.md) and the [screenshots](phase-3-yelsed-launch/screenshots/slice-2/).
  - [x] The shadow mask: the title and its marked box cast shadows that follow the sun, and small text keeps calm ground.
  - [x] Planting: a click on open grass leaves a flower, a click on content moves it to the nearest open grass, and the field grows by itself while a visitor reads.
  - [x] The flower y beside the title, which changes color under a click.
  - [x] The horizon roller for content and plants, flat with reduced motion and for the still field.
  - [x] The same seed gives the same plant, and no flower on the roller reacts to the pointer, both held by tests.
- [x] 3. Werk: section heading, the Treeees street, the Fuyf invitation, the open source rows, all from configuration. Built on `feature/yelsed-launch-3`, in [pull request #5](https://github.com/yelsed/blog-newsletter/pull/5), stacked on slice 2 (#4), waiting for the owner's review; see the [handoff](../handoffs/feature/yelsed-launch-3.md) and the [screenshots](phase-3-yelsed-launch/screenshots/slice-3/).
  - [x] The work from `config/projects.ts`, in Dutch and English: the Treeees street lit by the sun of the page, the Fuyf invitation that can be answered, Grubhub as a drawn browser window.
  - [x] The open source rows, each a link with the logo of its language.
  - [x] The menu: a bar with a marker and a vine on a wide window, one button that springs open on a narrower one. Every link leads to a section that exists.
  - [x] "Bekijk mijn werk" in the opening, and the pill on a narrow window.
  - [x] Plants along the foot of pictures and headings.
  - [x] The long title, a project without a link and both languages, held by tests.
- [x] 4. Ook gemaakt and Over mij: small projects, sticker board with mascots as files and their credits, the cats, the three tiles. Built on `feature/yelsed-launch-4`, in [pull request #6](https://github.com/yelsed/blog-newsletter/pull/6), stacked on slice 3, waiting for the owner's review; see the [handoff](../handoffs/feature/yelsed-launch-4.md).
  - [x] The small projects from `config/projects.ts`, in Dutch and English, each with its plant; one still on the way.
  - [x] The sticker board: every sticker a file, moved by pointer, finger or arrow keys; the mascots with their credits.
  - [x] Over mij with the cats, which purr, and its link in the menu.
  - [x] The three tiles: the ribbon on the monitor, the mark with its treatments, the large plant.
  - [x] The browser tests of this slice run green at phone and desktop width (run at the tip of the stack, 2026-12-02).
- [x] 5. Contact, newsletter and footer: the swallow, the call to action, the copy button, `Reyuest` and the signup form on it with every state, the footer meadow. Built on `feature/yelsed-launch-5`, in [pull request #7](https://github.com/yelsed/blog-newsletter/pull/7), stacked on slice 4, waiting for the owner's review; see the [handoff](../handoffs/feature/yelsed-launch-5.md).
  - [x] Contact with the swallow, the call and the address that can be copied.
  - [x] `Reyuest` with the only `fetch` of the public site, held by a test.
  - [x] The signup form with every state, a refusal in the language of the visitor.
  - [x] The footer meadow; `StickerCard` and `/test` are gone.
  - [x] The browser tests of this slice run green at phone and desktop width (run at the tip of the stack, 2026-12-02).
  - [ ] A signup against the real API: moved to `TASK-2.7`.
- [x] 6. Reveals, arrivals and finish: dither reveals, arriving swallow and cats, reduced motion and no-WebGL pass, Lighthouse budget in `check.sh` (accessibility 100, performance at least 90 on the mobile preset), the Remotion clip, `DESIGN.md` rewritten to this design. Partly built on `feature/yelsed-launch-6`, in [pull request #8](https://github.com/yelsed/blog-newsletter/pull/8), stacked on slice 5; see the [handoff](../handoffs/feature/yelsed-launch-6.md).
  - [x] Reveals in dither for what starts below the first screen, with the shadow coming in along.
  - [x] The cats walk in, the swallow flies in, and the call follows it, within 800 ms.
  - [x] `DESIGN.md` rewritten to this design.
  - [x] The browser tests of this slice run green (2026-12-02).
  - [x] The reduced motion and no-WebGL pass is walked by eye (2026-12-08, [screenshots](phase-3-yelsed-launch/screenshots/slice-6-eye-pass/)).
  - [x] The homepage budget in `check.sh`: accessibility 100, weight and layout shift, measured by Lighthouse.
  - [x] The performance score of at least 90: taken out of this slice by the owner on 2026-12-08, measured after the first deploy in `TASK-2.11`.
  - [x] The Remotion clip: left out by the owner on 2026-12-02; the repository has no `video/` folder.

Not in this plan: `/werk`, `/over`, legal pages, and the reader, admin, sending and staging items of the checklist above. Moving the admin screens onto `Reyuest` becomes its own task after slice 5.

Owner decisions for the homepage build (2026-11-30):

- Scenery motion is exempt from the 300 ms feedback rule with a ceiling of 800 ms. See [the decision](../decisions/0003-scenery-motion-may-take-800-ms.md).
- The green with orange palette ships. The review bar and the other three palettes stay out of the build.
- The links "Al het werk" and "Meer over mij" are hidden until `/werk` and `/over` exist.
- "Beschikbaar voor nieuw werk" ships. The promise to mail back within two working days is removed.

All six slices and the stack upgrade were merged into `release/yelsed-launch` on 2026-12-09 (pull requests #2 to #8), with the fixes of the final review in #10. The release goes to `master` in #9.

## Newsletter: safe signup, confirmation and unsubscribe (TASK-2.7, YEL-786)

Branch `feature/yelsed-launch-7` to `release/yelsed-launch`. [Plan](https://blog-newsletter-signup.paperclip.procrast.nl/docs/phases/phase-3-yelsed-launch/design/yelsed-newsletter-signup-plan.html), source `phase-3-yelsed-launch/design/yelsed-newsletter-signup-plan.html`. [Handoff](../handoffs/feature/yelsed-launch-7.md).

The signup works but is not safe to run in public. Signing up with an address that is on the list is refused (`unique:subscribers,email`), which tells anyone who subscribes and keeps someone who unsubscribed from coming back. A lost confirmation cannot be sent again. Unsubscribe is a `GET` that a mail scanner can trigger, without the `List-Unsubscribe` headers that Gmail and Yahoo require from bulk senders. One token serves both confirming and unsubscribing, forever.

### What it builds

| ID | A test proves |
|---|---|
| S1 | Signing up answers the same, `202` with the same sentence, for a new, waiting, confirmed and unsubscribed address, and for one typed in another case or with spaces ([decision](../decisions/0006-a-signup-answers-the-same-for-every-address.md)). |
| S2 | A new address gets a confirmation mail; a waiting address gets a new one with a new link, and the old link stops working; a confirmed address gets none. |
| S3 | At most one confirmation mail per address per 10 minutes, on top of the limit per IP address that already exists. |
| S4 | An unsubscribed address that signs up gets a confirmation mail and stays unsubscribed until it confirms; confirming makes it active again. |
| S5 | A confirmation link is kept as a hash, works once and for 7 days; used, expired and unknown links each get their own sentence on the page and no subscriber data. |
| S6 | Every newsletter mail carries `List-Unsubscribe` with an HTTPS address and `List-Unsubscribe-Post: List-Unsubscribe=One-Click` ([decision](../decisions/0008-one-click-unsubscribe-posts-to-the-api.md)). |
| S7 | A `POST` to that address unsubscribes without a session or a CSRF token, also a second time; a `GET` changes nothing. |
| S8 | The unsubscribe page in the frontend shows one button that sends the `POST`; it never unsubscribes on load. The confirm page asks the same way: a button sends a `POST`, so a mail scanner that opens the link confirms nothing (owner's choice on 2026-12-09). |
| S9 | An unsubscribe link is signed, not stored: it holds the subscriber's ID and an HMAC made with the application key, and a changed ID or signature is refused ([decision](../decisions/0007-an-unsubscribe-link-is-signed-not-stored.md)). |
| S10 | The homepage form sends a real signup to the API and shows the accepted state, in a browser test against the running backend. |
| S11 | The confirm and unsubscribe pages stand in the field of the homepage, with its header and type, and show each outcome as its own state at phone and desktop width. |

Built on 2026-12-09: S1 to S11 each have a passing test, listed with evidence in [the handoff](../handoffs/feature/yelsed-launch-7.md). Pull request [#11](https://github.com/yelsed/blog-newsletter/pull/11) into `release/yelsed-launch` waits for the owner's review. [Every state as screenshots](https://blog-newsletter-signup.paperclip.procrast.nl/docs/phases/phase-3-yelsed-launch/design/yelsed-newsletter-pages.html), source `phase-3-yelsed-launch/design/yelsed-newsletter-pages.html`.

Owner's answers on 2026-12-09: a confirmed address that signs up again gets no mail; a confirmation link works for 7 days; the confirm and unsubscribe pages are restyled in the field design in this ticket, shown as screenshots at the design stage first.

### The riskiest part

**The one-click header has to reach the mailbox and be answered.** Laravel notifications build the message through Symfony; the headers have to be added to every newsletter mail, and the address in them has to be on the public origin, take a `POST` from a mailbox provider without a session or CSRF token, and answer `200`. If the headers cannot be set per recipient on a queued notification, or if the `/api` routes on the public origin need a session, the plan changes. Build starts with a Pest test that renders a `ComposedEmailNotification` for one subscriber and reads both headers off the Symfony message, and a test that posts `List-Unsubscribe=One-Click` to that address with no cookies. Whether Gmail shows its unsubscribe button is proved on staging in `TASK-2.11`.

### What it does not do

- Delivery per recipient, batches and restarts: `TASK-2.8`.
- The privacy page and the sentence on how often mail comes: `TASK-2.10`.
- Choosing the mail provider and the sender records: `TASK-2.11`.
- Removing a subscriber's data on request; unsubscribing keeps the address so a rejoin needs a new confirmation.

The product has one client, the website, so there is no capability map to update.

## Newsletter: durable delivery, exact revision and passkey recovery (TASK-2.8 and TASK-2.9, YEL-789 and YEL-787)

Branch `feature/yelsed-launch-8` to `release/yelsed-launch`. [Handoff](../handoffs/feature/yelsed-launch-8.md). Built together because both change the same send.

| ID | A test proves |
|---|---|
| D1 | A send records one pending delivery per confirmed reader and closes the draft. |
| D2 | A second send of the same email adds nobody. |
| D3 | Every reader is mailed once, over several batches. |
| D4 | After a run that died halfway the waiting mails go out, and the interrupted one becomes uncertain and is not repeated. |
| D5 | Two runs at the same time mail nobody twice. |
| D6 | Someone who unsubscribes while the email goes out does not get it. |
| D7 | Refused and uncertain are told apart, the admin gets a mail about it, and only refused mails can go again. |
| D8 | An unreachable mail server leaves every mail pending. |
| D9 | The admin sees the counts per status, on phone and desktop. |
| R1 | A send or test send with another revision than the saved one is refused. |
| R2 | The composer cannot send unsaved changes, and names the saved revision. |
| R3 | A send that was overtaken by another change says so and stays a draft. |
| P1 | The recovery command gives a link that works once, and with `--revoke` removes the passkeys and ends the sessions of a lost device. |
| P2 | The command gives no link for someone who is not an admin. |
| A1 | Every admin route, read from the router, refuses a visitor and a user without the admin role. |
| A2 | Someone who is not signed in gets the sign-in page. |

## Newsletter: privacy page, business details and frequency (TASK-2.10, YEL-785)

Branch `feature/yelsed-launch-9`, stacked on `feature/yelsed-launch-8`. [Handoff](../handoffs/feature/yelsed-launch-9.md).

Owner's answers on 2026-12-24: no fixed rhythm, two letters a month at most, to be changed later if needed; name, mail address and KVK number on the page, no street address.

| ID | A test proves |
|---|---|
| V1 | The privacy page says what is kept, why, for how long and how to remove it, with the business details, and fits a phone and a desktop. |
| V2 | It is there in English too. |
| V3 | The signup says how often mail comes and links the page; so does the footer. |
| C1 | The confirmation mail says how often mail comes, in the language of the visitor, and loads nothing from Bunny or Google. |
| C2 | The lines around a letter are in Dutch and link the privacy page. |
| G1 | Addresses that never confirmed go after 30 days, and addresses that left after a year. |
| G2 | A reader can be removed on request; the counts of a letter stay, without them. |

- [ ] Optional: the owner approves the copy.

## Release on Coolify (TASK-2.11, YEL-788)

Branch `feature/yelsed-launch-10`, stacked on `feature/yelsed-launch-9`. [Handoff](../handoffs/feature/yelsed-launch-10.md). Decisions [0011](../decisions/0011-brevo-sends-the-mail.md) and [0012](../decisions/0012-one-public-address-for-the-site-and-the-api.md).

- [x] L1. The release as it ships runs on a development machine: signup, confirm, passkey, a letter with a picture, one-click unsubscribe and the signup limit, in one browser test.
- [x] L2. A backup of the database and the pictures was restored into an empty release.
- [x] L3. With the mail server down a letter stays waiting, and goes out by itself when it is back.
- [ ] L4. The same release on a staging address in Coolify, with mail through Brevo to the owner's own addresses.
- [ ] L5. SPF, DKIM and DMARC pass on a mail received in Gmail.
- [ ] Optional: performance of at least 90 in PageSpeed Insights on staging.
