import { defineConfig } from '@playwright/test'
import base from './playwright.config'

// The newsletter against a running backend, one browser, in order. Start the API with a fresh database, mail written to
// its log and the queue run at once, and let it accept this site:
//   DB_DATABASE=<fresh file> QUEUE_CONNECTION=sync MAIL_MAILER=log CACHE_STORE=file APP_URL=http://127.0.0.1:8123
//   FRONTEND_URL=http://127.0.0.1:3111 CORS_ALLOWED_ORIGINS=http://127.0.0.1:3111 SANCTUM_STATEFUL_DOMAINS=127.0.0.1:3111
//   php artisan migrate && php artisan serve --host=127.0.0.1 --port=8123
// Then, from this folder:
//   NEWSLETTER_API_LOG=../backend/storage/logs/laravel.log NEWSLETTER_API_KEY=<APP_KEY of the API>
//   npx playwright test -c playwright.api.config.ts
const apiBase = process.env.NUXT_PUBLIC_API_BASE ?? 'http://127.0.0.1:8123/api'

export default defineConfig({
  ...base,
  testIgnore: [],
  testMatch: 'newsletter-api.spec.ts',
  fullyParallel: false,
  workers: 1,
  projects: base.projects?.filter(project => project.name === 'desktop'),
  webServer: { ...base.webServer, env: { NUXT_PUBLIC_API_BASE: apiBase } } as typeof base.webServer,
})
