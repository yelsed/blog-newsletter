# Yelsed release planning

## Current: company site and newsletter

Launch `yelsed.nl` for Yelsed, Desley's sole proprietorship. Continue from the existing first-mail-template feature branch. Keep its personal, sticker-led newsletter identity. `TASK-2` tracks the work; the [phase checklist](phases/phase-3-yelsed-launch.md) is the acceptance source. The [visual plan](handoffs/feature/yelsed-launch-plan.html) is the plan handoff.

| Order | Work | Exit proof |
| --- | --- | --- |
| 1 | Reproduce the base, confirm build versions and release paths, and review the real phone and desktop surfaces. | Clean baseline recorded and owner-approved design for public, reader and admin states. |
| 2 | Ship the company homepage and the complete opt-in, resend, rejoin and opt-out path. | Accessible browser flow and consent behavior proven. |
| 3 | Make the shown issue the issue that gets queued. Make sending recoverable and truthful. | Saved send snapshot, no duplicate send on repeated clicks, interrupted worker and opt-out tests; no delivery claim at queue acceptance. |
| 4 | Package Nuxt, Laravel and its worker for Coolify. Generate Maizzle views during build; use persistent non-Bunny media. | Clean staging deploy, credible inbox checks, media after redeploy, and a tested data restore and rollback. |
| 5 | Hand over owner-only cutover and first send. | Owner signs off, merges, deploys and edits DNS without disrupting Proton; tests with owner-controlled addresses precede the first list send. |

## Later: projects and blog

List the things Desley made, and publish posts with stable URLs. A post can publish by itself. A newsletter can send by itself. The author can choose to add a post excerpt and link to an issue. No automatic cross-posting and no requirement to archive issues publicly. See [the publishing decision](decisions/0001-post-publication-and-newsletter-sending-are-independent.md).

The existing [post-setup notes](post-setup-phases.md) are historical on production hosting. [The Coolify decision](decisions/0002-yelsed-runs-on-coolify-with-persistent-media.md) supersedes the Forge recommendation for this release. Kubernetes learning is not on the launch path.

The homepage is built in six slices, each a pull request from `feature/yelsed-launch-N` to `release/yelsed-launch`. They are listed, with what done means for each, under [Homepage build](phases/phase-3-yelsed-launch.md#homepage-build-planned-2026-11-30) in the phase document. Slice 1 (the field, the header and the opening), slice 2 (shadows, plants, the flower y and the horizon roller) and slice 3 (Werk, the open source rows and the menu) are built, with the upgrade to Nuxt 4 between slices 1 and 2; the open point is a measurement on the owner's phone.
