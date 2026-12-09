import { expect, test, type Page, type Route } from '@playwright/test'

const notice = (page: Page) => page.locator('.field-notice')
// The layer the flowers grow in says which figure they write, and in which bloom.
const figure = (page: Page) => page.locator('.field-plants[data-figure]')

async function answerConfirmation(page: Page, answer: (route: Route) => Promise<void> | void) {
  await page.route('**/sanctum/csrf-cookie', route => route.fulfill({ status: 204 }))
  await page.route('**/api/newsletter/verify/**', answer)
}

const confirmedAs = (outcome: string) => (route: Route) =>
  route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ outcome, lifetime_days: 7, message: 'ok' }) })

async function openConfirmation(page: Page, query = '?token=abc123') {
  await page.goto(`/newsletter/verify${query}`)
  await page.locator('[data-field-mode]').waitFor()
}

async function confirmAddress(page: Page, query?: string) {
  await openConfirmation(page, query)
  await notice(page).getByRole('button', { name: 'Bevestig mijn adres' }).click()
}

test('a confirmation link sends nothing on load, and the button confirms with a POST', async ({ page }) => {
  const calls: string[] = []
  await answerConfirmation(page, (route) => {
    calls.push(`${route.request().method()} ${new URL(route.request().url()).pathname}`)
    return confirmedAs('confirmed')(route)
  })
  await openConfirmation(page)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Bevestig je aanmelding.')
  await expect(figure(page)).toHaveAttribute('data-figure', 'letter')
  expect(calls).toEqual([])
  await notice(page).getByRole('button', { name: 'Bevestig mijn adres' }).click()
  await expect(notice(page)).toHaveAttribute('data-state', 'confirmed')
  await expect(figure(page)).toHaveAttribute('data-figure', 'check')
  await expect(figure(page)).toHaveAttribute('data-figure-bloom', 'green')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Je bent aangemeld.')
  await expect(notice(page).getByRole('link', { name: 'Terug naar het begin' })).toBeVisible()
  expect(calls).toEqual(['POST /api/newsletter/verify/abc123'])
})

test('a used link says the address is confirmed already', async ({ page }) => {
  await answerConfirmation(page, confirmedAs('used'))
  await confirmAddress(page)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Al bevestigd.')
  await expect(notice(page)).toContainText('Deze link is al gebruikt.')
})

for (const [outcome, title] of [['expired', 'Deze link is verlopen.'], ['unknown', 'Deze link kennen we niet.']] as const) {
  test(`an ${outcome} link asks the visitor to sign up again`, async ({ page }) => {
    await answerConfirmation(page, confirmedAs(outcome))
    await confirmAddress(page)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title)
    await expect(notice(page).getByRole('link', { name: 'Opnieuw aanmelden' })).toHaveAttribute('href', '/#nieuwsbrief')
    if (outcome === 'expired') await expect(notice(page)).toContainText('werkt 7 dagen')
  })
}

test('a link without a token shows no button, and is told it is not known', async ({ page }) => {
  let sent = false
  await answerConfirmation(page, (route) => {
    sent = true
    return confirmedAs('confirmed')(route)
  })
  await openConfirmation(page, '')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Deze link kennen we niet.')
  await expect(figure(page)).toHaveAttribute('data-figure', 'cross')
  await expect(figure(page)).toHaveAttribute('data-figure-bloom', 'red')
  await expect(notice(page).getByRole('button')).toHaveCount(0)
  expect(sent).toBe(false)
})

test('a confirmation that cannot reach the server can be tried again', async ({ page }) => {
  let calls = 0
  await answerConfirmation(page, (route) => {
    calls++
    return calls === 1 ? route.abort() : confirmedAs('confirmed')(route)
  })
  await confirmAddress(page)
  await expect(notice(page)).toHaveAttribute('data-state', 'failed')
  await expect(notice(page)).toContainText('Geen verbinding.')
  await notice(page).getByRole('button', { name: 'Probeer opnieuw' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Je bent aangemeld.')
})

async function answerUnsubscribe(page: Page, answer: (route: Route) => Promise<void> | void) {
  await page.route('**/sanctum/csrf-cookie', route => route.fulfill({ status: 204 }))
  await page.route('**/api/newsletter/unsubscribe/**', answer)
}

async function openUnsubscribe(page: Page, query = '?subscriber=12&signature=f00d') {
  await page.goto(`/newsletter/unsubscribe${query}`)
  await page.locator('[data-field-mode]').waitFor()
}

test('the unsubscribe page sends nothing on load, and one press unsubscribes with a POST', async ({ page }) => {
  const calls: string[] = []
  await answerUnsubscribe(page, (route) => {
    calls.push(`${route.request().method()} ${new URL(route.request().url()).pathname}`)
    return route.fulfill({ status: 200, contentType: 'application/json', body: '{"message":"ok"}' })
  })
  await openUnsubscribe(page)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Wil je je afmelden?')
  await expect(notice(page).getByRole('button')).toHaveCount(1)
  expect(calls).toEqual([])
  await notice(page).getByRole('button', { name: 'Meld me af' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Je bent afgemeld.')
  await expect(figure(page)).toHaveAttribute('data-figure', 'cross')
  await expect(figure(page)).toHaveAttribute('data-figure-bloom', 'red')
  expect(calls).toEqual(['POST /api/newsletter/unsubscribe/12/f00d'])
})

test('a link that is not signed by us is told so under the button', async ({ page }) => {
  await answerUnsubscribe(page, route => route.fulfill({ status: 404, contentType: 'application/json', body: '{"message":"Not Found"}' }))
  await openUnsubscribe(page)
  await notice(page).getByRole('button', { name: 'Meld me af' }).click()
  await expect(notice(page)).toHaveAttribute('data-state', 'refused')
  await expect(figure(page)).toHaveAttribute('data-figure', 'cross')
  await expect(notice(page).getByRole('status')).toHaveText('Deze afmeldlink klopt niet. Gebruik de link onderaan de laatste nieuwsbrief.')
})

test('a link with a missing part shows no button', async ({ page }) => {
  await openUnsubscribe(page, '?subscriber=12')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Deze link is niet compleet.')
  await expect(notice(page).getByRole('button')).toHaveCount(0)
})
