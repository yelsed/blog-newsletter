import { expect, test, type Page, type Route } from '@playwright/test'
import { contact as contactSettings, meadowPlants } from '../../config/contact'
import { menuLinks } from '../../config/menu'

const field = (page: Page) => page.locator('[data-field-mode]')
const contact = (page: Page) => page.locator('#contact')
const signup = (page: Page) => page.locator('#nieuwsbrief form')
// Empty, the notice takes no room and is out of reach of a role; it is found by its class.
const notice = (page: Page) => signup(page).locator('.notice')
const footer = (page: Page) => page.locator('footer')

async function openHome(page: Page) {
  await page.goto('/')
  await field(page).waitFor()
}

/** Stands in for the API: the cookie against forgery is handed out, and the signup is answered as the test says. */
async function answerSignup(page: Page, answer: (route: Route) => Promise<void> | void) {
  await page.route('**/sanctum/csrf-cookie', route => route.fulfill({ status: 204 }))
  await page.route('**/newsletter/subscribe', answer)
}

async function signUp(page: Page, address: string) {
  await signup(page).getByLabel('Je e-mailadres').fill(address)
  await signup(page).getByRole('button', { name: 'Aanmelden' }).click()
}

test('contact says whether there is room, asks its question and gives the address', async ({ page }) => {
  await openHome(page)
  await expect(contact(page).getByText('Beschikbaar voor nieuw werk')).toBeVisible()
  await expect(contact(page).getByRole('heading', { level: 2 })).toHaveText('Zullen we iets maken?')
  await expect(contact(page).getByRole('link', { name: 'Start je project' })).toHaveAttribute('href', `mailto:${contactSettings.address}?subject=Nieuw%20project`)
  await expect(contact(page).getByRole('link', { name: contactSettings.address })).toHaveAttribute('href', `mailto:${contactSettings.address}`)
  await expect(contact(page).getByRole('img', { name: /Een zwaluw/ })).toBeVisible()
  await expect.poll(() => contact(page).locator('canvas').evaluate((canvas: HTMLCanvasElement) => canvas.width)).toBeGreaterThan(90)
})

test('a visitor copies the address and is told so', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'only Chromium lets a test read the clipboard')
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await openHome(page)
  const copy = contact(page).getByRole('button', { name: 'Kopieer' })
  await copy.click()
  await expect(contact(page).getByRole('button', { name: 'Gekopieerd' })).toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(contactSettings.address)
  // The button goes back to what it was.
  await expect(copy).toBeVisible({ timeout: contactSettings.copiedLasts + 2000 })
})

test('a browser that does not let the page copy gets a sentence, and the address stays a link', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error('refused')) } }))
  await openHome(page)
  await contact(page).getByRole('button', { name: 'Kopieer' }).click()
  await expect(contact(page).getByRole('button', { name: 'Kopiëren lukt hier niet' })).toBeVisible()
  await expect(contact(page).getByRole('link', { name: contactSettings.address })).toBeVisible()
})

test('an empty signup is not sent, and says what is missing', async ({ page }) => {
  let sent = false
  await answerSignup(page, (route) => {
    sent = true
    return route.fulfill({ status: 202, contentType: 'application/json', body: '{"resend_after_minutes":10,"message":"ok"}' })
  })
  await openHome(page)
  await expect(signup(page)).toHaveAttribute('data-state', 'empty')
  await signup(page).getByRole('button', { name: 'Aanmelden' }).click()
  await expect(notice(page)).toHaveText('Vul je e-mailadres in.')
  await expect(signup(page).getByLabel('Je e-mailadres')).toBeFocused()
  expect(sent).toBe(false)
})

test('a wrong address is not sent, and the notice goes when the visitor types on', async ({ page }) => {
  await openHome(page)
  await signUp(page, 'geen-adres')
  await expect(notice(page)).toHaveText('Vul een geldig e-mailadres in.')
  await expect(signup(page)).toHaveAttribute('data-state', 'wrong')
  await signup(page).getByLabel('Je e-mailadres').pressSequentially('@voorbeeld.nl')
  await expect(notice(page)).toBeEmpty()
})

test('while the signup is under way the button says so, and a second press sends nothing more', async ({ page }) => {
  let calls = 0
  let finish = () => {}
  await answerSignup(page, async (route) => {
    calls++
    await new Promise<void>(resolve => (finish = resolve))
    await route.fulfill({ status: 202, contentType: 'application/json', body: '{"resend_after_minutes":10,"message":"ok"}' })
  })
  await openHome(page)
  await signUp(page, 'lezer@voorbeeld.nl')
  const busy = signup(page).getByRole('button', { name: 'Bezig met aanmelden' })
  await expect(busy).toHaveAttribute('aria-disabled', 'true')
  await expect(signup(page)).toHaveAttribute('data-state', 'busy')
  // A button that is out of reach is not pressed by a careful hand; a careless one tries anyway.
  await busy.click({ force: true })
  finish()
  await expect(notice(page)).toHaveText('Bedankt! Is dit adres nieuw of nog niet bevestigd, dan komt er een mail met een bevestigingslink. Een nieuwe link kan eens per 10 minuten.')
  expect(calls).toBe(1)
})

test('an accepted signup is thanked, the field is emptied, and the address went out in the language of the page', async ({ page }) => {
  let language: string | undefined
  let body: string | null = null
  await answerSignup(page, (route) => {
    language = route.request().headers()['accept-language']
    body = route.request().postData()
    return route.fulfill({ status: 202, contentType: 'application/json', body: '{"resend_after_minutes":10,"message":"ok"}' })
  })
  await openHome(page)
  await signUp(page, 'lezer@voorbeeld.nl')
  await expect(notice(page)).toHaveText('Bedankt! Is dit adres nieuw of nog niet bevestigd, dan komt er een mail met een bevestigingslink. Een nieuwe link kan eens per 10 minuten.')
  await expect(signup(page)).toHaveAttribute('data-state', 'accepted')
  await expect(signup(page).getByLabel('Je e-mailadres')).toHaveValue('')
  expect(language).toBe('nl')
  expect(JSON.parse(body!)).toEqual({ email: 'lezer@voorbeeld.nl' })
})

test('a refusal from the server is shown in the server\'s own words', async ({ page }) => {
  await answerSignup(page, route => route.fulfill({
    status: 422,
    contentType: 'application/json',
    body: JSON.stringify({ message: 'De gegevens kloppen niet.', errors: { email: ['Dit adres is al aangemeld.'] } }),
  }))
  await openHome(page)
  await signUp(page, 'lezer@voorbeeld.nl')
  await expect(notice(page)).toHaveText('Dit adres is al aangemeld.')
  await expect(signup(page)).toHaveAttribute('data-state', 'refused')
  await expect(signup(page).getByLabel('Je e-mailadres')).toHaveValue('lezer@voorbeeld.nl')
})

test('an English visitor is refused in English, because the server is asked in English', async ({ browser }) => {
  const context = await browser.newContext({ locale: 'en-GB' })
  const page = await context.newPage()
  await answerSignup(page, route => route.fulfill({
    status: 422,
    contentType: 'application/json',
    body: JSON.stringify({ errors: { email: [route.request().headers()['accept-language'] === 'en' ? 'This address is already signed up.' : 'Dit adres is al aangemeld.'] } }),
  }))
  await openHome(page)
  await page.locator('#nieuwsbrief form').getByLabel('Your email address').fill('reader@example.com')
  await page.locator('#nieuwsbrief form').getByRole('button', { name: 'Sign up' }).click()
  await expect(page.locator('#nieuwsbrief form').getByRole('status')).toHaveText('This address is already signed up.')
  await context.close()
})

test('too many tries get our own sentence, not the English one of the framework', async ({ page }) => {
  await answerSignup(page, route => route.fulfill({ status: 429, contentType: 'application/json', body: '{"message":"Too Many Attempts."}' }))
  await openHome(page)
  await signUp(page, 'lezer@voorbeeld.nl')
  await expect(notice(page)).toHaveText('Te veel pogingen. Wacht even en probeer het opnieuw.')
})

test('an answer that says yes but is not what was promised gets our own sentence', async ({ page }) => {
  await answerSignup(page, route => route.fulfill({ status: 200, contentType: 'text/html', body: '<h1>Welcome</h1>' }))
  await openHome(page)
  await signUp(page, 'lezer@voorbeeld.nl')
  await expect(notice(page)).toHaveText('Er ging iets mis. Probeer het opnieuw.')
})

test('the field is not called wrong before anything was sent', async ({ page }) => {
  await openHome(page)
  await expect(signup(page).getByLabel('Je e-mailadres')).toHaveAttribute('aria-invalid', 'false')
  await signUp(page, 'geen-adres')
  await expect(signup(page).getByLabel('Je e-mailadres')).toHaveAttribute('aria-invalid', 'true')
})

test('a server that is down gets our own sentence, never its technical one', async ({ page }) => {
  await answerSignup(page, route => route.fulfill({ status: 502, contentType: 'text/html', body: '<h1>502 Bad Gateway</h1>' }))
  await openHome(page)
  await signUp(page, 'lezer@voorbeeld.nl')
  await expect(notice(page)).toHaveText('Er ging iets mis. Probeer het opnieuw.')
})

test('without a connection the visitor is told so, and can try again', async ({ page }) => {
  let online = false
  await answerSignup(page, route => (online ? route.fulfill({ status: 202, contentType: 'application/json', body: '{"resend_after_minutes":10,"message":"ok"}' }) : route.abort('internetdisconnected')))
  await openHome(page)
  await signUp(page, 'lezer@voorbeeld.nl')
  await expect(notice(page)).toHaveText('Geen verbinding. Kijk of je online bent en probeer het opnieuw.')
  online = true
  await signup(page).getByRole('button', { name: 'Aanmelden' }).click()
  await expect(notice(page)).toHaveText('Bedankt! Is dit adres nieuw of nog niet bevestigd, dan komt er een mail met een bevestigingslink. Een nieuwe link kan eens per 10 minuten.')
})

test('the notice of the signup reads the same when the device is set to dark', async ({ browser }) => {
  const colors: string[] = []
  for (const colorScheme of ['light', 'dark'] as const) {
    const context = await browser.newContext({ colorScheme, locale: 'nl-NL', viewport: { width: 390, height: 844 } })
    const page = await context.newPage()
    await openHome(page)
    await signUp(page, 'geen-adres')
    await expect(notice(page)).toHaveText('Vul een geldig e-mailadres in.')
    colors.push(await notice(page).evaluate(element => getComputedStyle(element).color))
    await context.close()
  }
  expect(colors[1]).toBe(colors[0])
})

test('the signup answers the keyboard alone', async ({ page, isMobile }) => {
  test.skip(isMobile, 'a phone has no keyboard')
  await answerSignup(page, route => route.fulfill({ status: 202, contentType: 'application/json', body: '{"resend_after_minutes":10,"message":"ok"}' }))
  await openHome(page)
  await signup(page).getByLabel('Je e-mailadres').focus()
  await page.keyboard.type('lezer@voorbeeld.nl')
  await page.keyboard.press('Enter')
  await expect(notice(page)).toHaveText('Bedankt! Is dit adres nieuw of nog niet bevestigd, dan komt er een mail met een bevestigingslink. Een nieuwe link kan eens per 10 minuten.')
})

test('the footer closes the page with the meadow, the links of the menu and whose site it is', async ({ page, isMobile }) => {
  await openHome(page)
  await footer(page).scrollIntoViewIfNeeded()
  await expect(footer(page).locator('.footer-meadow canvas')).toHaveCount(meadowPlants.length)
  // A narrow meadow shows two of every three.
  await expect(footer(page).locator('.footer-meadow canvas:visible')).toHaveCount(isMobile ? meadowPlants.length - Math.floor(meadowPlants.length / 3) : meadowPlants.length)
  const links = footer(page).getByRole('navigation', { name: 'Onderaan' }).getByRole('link')
  // The links of the menu, and the privacy page.
  await expect(links).toHaveCount(menuLinks.length + 1)
  for (const link of menuLinks) if ('section' in link) await expect(page.locator(`#${link.section}`)).toHaveCount(1)
  await expect(footer(page).getByText(`© ${new Date().getFullYear()} Yelsed · Desley Langeveld`)).toBeVisible()
})

test('a press on the meadow adds a flower of the visitor\'s own', async ({ page }) => {
  await openHome(page)
  const meadow = footer(page).locator('.footer-meadow')
  await meadow.scrollIntoViewIfNeeded()
  await meadow.click({ position: { x: 40, y: 60 } })
  await expect(meadow.locator('canvas.visitor')).toHaveCount(1)
})

test('the old sticker page is gone', async ({ page }) => {
  const answer = await page.goto('/test')
  expect(answer?.status()).toBe(404)
})

for (const width of [320, 390, 768, 1280, 1920]) {
  test(`contact, the signup and the footer stay inside the window at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await openHome(page)
    await footer(page).scrollIntoViewIfNeeded()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    for (const part of [contact(page).locator('.words'), signup(page), footer(page).locator('.row')]) {
      const box = (await part.boundingBox())!
      expect(box.x).toBeGreaterThanOrEqual(0)
      expect(box.x + box.width).toBeLessThanOrEqual(width + 1)
    }
  })
}
