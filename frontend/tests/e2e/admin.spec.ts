import { expect, test } from '@playwright/test'
import type { Page, Route } from '@playwright/test'

const saved = {
  id: 7,
  subject: 'First letter',
  status: 'draft',
  revision: 3,
  blocks: [{ type: 'text', body: 'Hello', align: 'left' }],
  deliveries: null as Record<string, number> | null,
  sent_at: null,
  created_at: null,
  updated_at: null,
}
const counts = { pending: 2, sending: 0, accepted: 5, failed: 1, uncertain: 1, skipped: 1 }

/** The API as the admin sees it. Every call that changes something is kept, with its body. */
async function answerAsApi(page: Page, options: { signedIn?: boolean, stale?: boolean } = {}) {
  const changes: { path: string, body: unknown }[] = []
  let email = { ...saved }
  const answer = (route: Route, status: number, body: unknown) => route.fulfill({
    status,
    contentType: 'application/json',
    headers: {
      'access-control-allow-origin': new URL(page.url()).origin,
      'access-control-allow-credentials': 'true',
      'access-control-allow-headers': 'content-type, accept-language, x-xsrf-token',
      'access-control-allow-methods': 'GET, POST, PUT, DELETE',
    },
    body: JSON.stringify(body),
  })

  await page.route(/\/\/localhost\/(api|sanctum)\//, async (route) => {
    const request = route.request()
    const path = new URL(request.url()).pathname
    if (request.method() === 'OPTIONS' || path.startsWith('/sanctum')) return answer(route, 200, {})
    if (path === '/api/user') {
      return options.signedIn === false ? answer(route, 401, {}) : answer(route, 200, { id: 1, name: 'Admin', email: 'a@example.test', roles: ['admin'] })
    }
    if (path.endsWith('/preview')) return answer(route, 200, { html: '<p>preview</p>' })
    if (request.method() !== 'GET') changes.push({ path, body: request.postDataJSON() })
    if (request.method() === 'PUT') email = { ...email, ...request.postDataJSON(), revision: email.revision + 1 }
    if (path.endsWith('/send')) {
      if (options.stale) return answer(route, 409, { message: 'This email was changed after you opened it.' })
      email = { ...email, status: 'sent', deliveries: counts }
      return answer(route, 202, { message: 'queued' })
    }
    if (path.endsWith('/retry-failed')) email = { ...email, deliveries: { ...counts, pending: 3, failed: 0 } }
    return answer(route, 200, email)
  })
  return changes
}

test('R2: unsaved changes cannot be sent, and a send names the saved revision', async ({ page }) => {
  const changes = await answerAsApi(page)
  page.on('dialog', dialog => dialog.accept())
  await page.goto('/admin/emails/7')
  const send = page.getByRole('button', { name: 'Send to all' })
  await expect(send).toBeEnabled()

  await page.getByPlaceholder('Subject').fill('Changed subject')
  await expect(send).toBeDisabled()
  await expect(page.getByRole('button', { name: 'Send test to me' })).toBeDisabled()
  await expect(page.getByText('Save first.')).toBeVisible()

  await page.getByRole('button', { name: 'Save draft' }).click()
  await expect(send).toBeEnabled()
  await send.click()

  await expect(page.locator('[data-delivery="accepted"]')).toContainText('5')
  expect(changes.find(change => change.path.endsWith('/send'))?.body).toEqual({ revision: 4 })
  await expect(send).toHaveCount(0)
})

test('R3: a send that was overtaken by another change says so and stays a draft', async ({ page }) => {
  await answerAsApi(page, { stale: true })
  page.on('dialog', dialog => dialog.accept())
  await page.goto('/admin/emails/7')
  await page.getByRole('button', { name: 'Send to all' }).click()
  await expect(page.getByText('This email was changed after you opened it.')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Send to all' })).toBeVisible()
})

test('D9: a sent email shows its counts, and only the refused mails can go again', async ({ page }) => {
  await answerAsApi(page)
  page.on('dialog', dialog => dialog.accept())
  await page.goto('/admin/emails/7')
  await page.getByRole('button', { name: 'Send to all' }).click()
  for (const [status, count] of [['accepted', '5'], ['pending', '2'], ['failed', '1'], ['uncertain', '1'], ['skipped', '1']] as const) {
    await expect(page.locator(`[data-delivery="${status}"]`)).toContainText(count)
  }
  if (process.env.SCREENSHOTS) await page.screenshot({ path: `${process.env.SCREENSHOTS}/admin-delivery-${test.info().project.name}.png`, fullPage: true })

  await page.getByRole('button', { name: 'Send the refused mails again' }).click()
  await expect(page.locator('[data-delivery="failed"]')).toContainText('0')
  await expect(page.locator('[data-delivery="uncertain"]')).toContainText('1')
})

test('A2: someone who is not signed in gets the sign-in page', async ({ page }) => {
  await answerAsApi(page, { signedIn: false })
  await page.goto('/admin/emails/7')
  await expect(page).toHaveURL(/\/admin\/login$/)
})
