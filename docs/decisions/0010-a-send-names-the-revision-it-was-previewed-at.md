# A send names the revision it was previewed at

Status: made while building `TASK-2.9` on 2026-12-24, for the owner's review.

The preview shows what is typed; a send used what was last saved. The two could differ without anyone noticing.

## The rule

- Every save raises `emails.revision` by one.
- A send and a test send carry the revision the admin has open. Another number is refused with `409`, and nothing goes out.
- The composer switches both buttons off while there are unsaved changes, and says why.
- A sent email cannot be changed or deleted: it is the record of what went out and to whom.

A copy of the content per revision is not kept. A sent email cannot change anymore, so the row itself is the copy.
