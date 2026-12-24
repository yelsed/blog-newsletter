import { defineConfig } from '@playwright/test'

// Walks the whole release with a real database, queue, scheduler and mail catcher. Start it first, from the root:
//   docker compose --env-file deploy/rehearsal.env -f compose.production.yaml -f compose.rehearsal.yaml up --build --detach --wait
// Then, from this folder: npx playwright test -c playwright.rehearsal.config.ts
export default defineConfig({
  testDir: 'tests/rehearsal',
  workers: 1,
  reporter: 'list',
  timeout: 240_000,
  expect: { timeout: 20_000 },
  use: { baseURL: 'http://localhost:3200', locale: 'nl-NL', viewport: { width: 1280, height: 900 } },
})
