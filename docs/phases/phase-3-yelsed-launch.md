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
- [ ] Owner reviews the launch plan and the design stage's phone, desktop and unhappy-state screens before build.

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
