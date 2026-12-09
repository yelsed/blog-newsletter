import { createHmac } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'

// Runs against a real backend, not a stand-in: the cookie against forgery, CORS and the mail all take part. How to start
// it is in playwright.api.config.ts, which is the only configuration that runs this file.
const mailLog = process.env.NEWSLETTER_API_LOG ?? ''
const applicationKey = process.env.NEWSLETTER_API_KEY ?? ''

/** The confirmation links in the mail the API logged, in the order they were sent. */
function confirmationLinks(): string[] {
  // The mail is logged as quoted-printable: lines are broken with `=` and `=` itself is written `=3D`.
  const mail = readFileSync(mailLog, 'utf8').replace(/=\r?\n/g, '').replace(/=3D/g, '=')
  // One mail names its link more than once: on the button and written out.
  return [...new Set([...mail.matchAll(/https?:\/\/[^\s"<>]+\/newsletter\/verify\?token=[A-Za-z0-9]+/g)].map(found => found[0]))]
}

test.describe('the newsletter against the running API', () => {
  test.beforeAll(() => {
    if (!mailLog || !applicationKey) throw new Error('Set NEWSLETTER_API_LOG and NEWSLETTER_API_KEY, see playwright.api.config.ts.')
  })
  test.describe.configure({ mode: 'serial' })

  const address = `reader-${Date.now()}@example.com`

  test('a signup on the homepage is accepted and mails one confirmation link', async ({ page }) => {
    await page.goto('/')
    const form = page.locator('#nieuwsbrief form')
    await form.getByLabel('Je e-mailadres').fill(address)
    await form.getByRole('button', { name: 'Aanmelden' }).click()
    await expect(form).toHaveAttribute('data-state', 'accepted')
    await expect.poll(() => confirmationLinks().length).toBe(1)
  })

  test('the link confirms once, and a second visit is told it was used', async ({ page }) => {
    const link = new URL(confirmationLinks()[0]!)
    await page.goto(`${link.pathname}${link.search}`)
    await page.getByRole('button', { name: 'Bevestig mijn adres' }).click()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Je bent aangemeld.')
    await page.reload()
    await page.getByRole('button', { name: 'Bevestig mijn adres' }).click()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Al bevestigd.')
  })

  test('the unsubscribe page posts from the browser, past the check against forgery', async ({ page }) => {
    // The subscriber made by the first test is the only one in a fresh database.
    const subscriber = '1'
    const signature = createHmac('sha256', applicationKey).update(`unsubscribe:${subscriber}`).digest('hex')
    await page.goto(`/newsletter/unsubscribe?subscriber=${subscriber}&signature=${signature}`)
    await page.getByRole('button', { name: 'Meld me af' }).click()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Je bent afgemeld.')
  })
})
