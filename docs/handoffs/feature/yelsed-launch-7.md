# Newsletter handoff: safe signup, confirmation and unsubscribe

Task `TASK-2.7` (Paperclip `YEL-786`), part of `TASK-2`. Branch `feature/yelsed-launch-7` to `release/yelsed-launch`. Worktree `/home/yelsed/Projects/blog-newsletter-signup`.

## What this branch is for

Make the newsletter signup safe to run in public. Every valid address gets the same answer, a lost confirmation can be sent again, someone who left can rejoin by confirming, and every newsletter mail carries one-click unsubscribe. Confirmation and unsubscribe get separate links: confirmation tokens are stored as hashes and expire, and unsubscribe links are signed.

The checklist (S1 to S10), the riskiest part and what this branch does not do are in [the phase doc](../../phases/phase-3-yelsed-launch.md#newsletter-safe-signup-confirmation-and-unsubscribe-task-27-yel-786). The decisions are [0006](../../decisions/0006-a-signup-answers-the-same-for-every-address.md), [0007](../../decisions/0007-an-unsubscribe-link-is-signed-not-stored.md) and [0008](../../decisions/0008-one-click-unsubscribe-posts-to-the-api.md).

## Status

Picked up on 2026-12-09. Nothing built yet.
