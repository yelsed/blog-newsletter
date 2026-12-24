import { defineConfig } from '@playwright/test'

const port = 3111

export default defineConfig({
  testDir: 'tests/e2e',
  // Needs a running API; playwright.api.config.ts runs it.
  testIgnore: 'newsletter-api.spec.ts',
  fullyParallel: true,
  forbidOnly: true,
  reporter: 'list',
  // The field is drawn by a software renderer here, so a page takes seconds to settle.
  timeout: 60_000,
  expect: { timeout: 20_000 },
  use: {
    baseURL: `http://127.0.0.1:${port}`,
    locale: 'nl-NL',
  },
  projects: [
    { name: 'phone', use: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } },
    { name: 'desktop', use: { viewport: { width: 1280, height: 800 } } },
  ],
  webServer: {
    command: process.env.SKIP_BUILD ? `PORT=${port} HOST=127.0.0.1 node .output/server/index.mjs` : `npm run build && PORT=${port} HOST=127.0.0.1 node .output/server/index.mjs`,
    url: `http://127.0.0.1:${port}`,
    timeout: 180_000,
    reuseExistingServer: false,
  },
})
