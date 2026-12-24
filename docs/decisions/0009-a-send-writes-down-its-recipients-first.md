# A send writes down its recipients first

Status: made while building `TASK-2.8` on 2026-12-24, for the owner's review.

Sending marked an email as sent and then mailed every subscriber from one queued job. When that job died, the rest got nothing and no record said who.

## The rule

- **A send closes the draft and adds one row per reader** to `email_deliveries`, in one transaction. Either everyone is recorded, or the email is still a draft.
- **`newsletter:deliver` runs every minute** and hands over at most 50 mails per email. It claims a row before the mail leaves, so a second run, or a run after a crash, never mails that reader again.
- **The table is the queue.** There is no job per reader to lose when Redis restarts.
- **Uncertain is not failed.** A refusal by the mail server is `failed` and can be sent again with a button. A connection that broke halfway, or a process that died halfway, is `uncertain`: the mail may have arrived, so nothing sends it again.
- **An unreachable mail server uses up nobody.** The connection is opened before a row is claimed; without one, every row stays pending for the next minute.
- **`accepted` means the mail server took it**, not that it reached the inbox. The admin says so.

## Why not the alternatives

- **One queued job per reader**: the queue then holds the only record, and a retry cannot tell a refused mail from one that was handed over.
- **A batch job that starts the next batch**: needs a second mechanism to pick up after a crash. The scheduler already is one.

## The price

A second process has to run: the scheduler. A campaign to 1,000 readers takes about 20 minutes.
