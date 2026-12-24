# One public address for the site and the API

Status: made while building `TASK-2.11` on 2026-12-24, for the owner's review. Works out decision [0002](0002-yelsed-runs-on-coolify-with-persistent-media.md).

- **Only the frontend is public.** It passes `/api`, `/sanctum` and `/storage` on to the backend (`frontend/server/middleware/backend.ts`). One domain in Coolify, one certificate, and no cookies or passkeys across origins.
- **One image for the backend** runs the API, the queue worker and the scheduler. The mail templates are built into it.
- **The API brings the database up to date when it starts**, and everything else waits for that. So there is never more than one API container.
- **`compose.production.yaml` is the release.** The rehearsal runs the same file with a mail catcher, so what is tested is what ships.
