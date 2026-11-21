# Yelsed launch handoff

Local task: `TASK-2`. Branch: `feature/yelsed-launch`, based on `origin/feature/first-mail-template` (`fbdb149`). Worktree: `../blog-newsletter-yelsed-launch`. No pull request, application change, or deployment in this planning stage.

The owner chose the existing feature branch for further work and `yelsed.nl` for the company's site. The first release is the company homepage and newsletter; projects and blog come later. Post publication and issue sending are independent. See the [phase checklist](../../phases/phase-3-yelsed-launch.md) and [publishing decision](../../decisions/0001-post-publication-and-newsletter-sending-are-independent.md).

Published and compared against the branch homepage at 390 px and 1280 px: [Yelsed.nl launch plan on dev-portal](https://dev.procrast.nl/files/01a1fb49-5f3e-7331-a66b-562751fbb153/593d99526a0e/yelsed-launch-plan.html). The named card uses a copy in the original session checkout because the portal does not serve files written outside that checkout. The two HTML files matched byte for byte.

Coolify is the chosen deployment target. The old Bunny account is not usable; the plan uses persistent local media. Retain Proton inbound DNS. The outbound mail provider and proof of a staging release remain open.

Next stage after plan review: DES-FLOW design. Review real phone and desktop screens and the reader, admin, and unhappy states. Do not start implementation before screen approval. Owner alone merges, provisions paid services, changes production DNS and deploys.
