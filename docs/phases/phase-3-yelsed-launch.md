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
- [ ] Design the homepage and the visual design portfolio with the chosen logo.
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
