import { readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { PNG } from 'pngjs'

const field = (page: Page) => page.locator('[data-field-mode]')
const sun = (page: Page) => page.getByRole('button', { name: /^De zon\./ })

// On a narrow window the flags stand in the folded menu, which stays open after a press on them.
async function switchLanguage(page: Page, name: string) {
  const flags = page.getByRole('button', { name })
  if (!(await flags.isVisible())) await page.locator('header .toggle').click()
  await flags.click()
}

// Counts the tones in two strips of bare field at the edges of the window, where no content stands.
async function tonesBelowTheHorizon(page: Page) {
  const viewport = page.viewportSize()!
  const tones = new Set<string>()
  for (const left of [0, viewport.width - 12]) {
    const picture = PNG.sync.read(await page.screenshot({ clip: { x: left, y: viewport.height / 2, width: 12, height: viewport.height / 2 - 20 } }))
    for (let start = 0; start < picture.data.length; start += 4) tones.add(picture.data.subarray(start, start + 3).join(' '))
  }
  return tones.size
}

test('a visitor reads the opening in Dutch', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('lang', /^nl/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Ik bouw voor het web.')
  await expect(page.getByText('Hoi, ik ben Desley.')).toBeVisible()
  await expect(page.getByText('Websites, apps en eigen gereedschap.')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Yelsed, naar boven' })).toBeVisible()
})

test('the accent is the orange of the theme, not the green of the older tokens', async ({ page }) => {
  const theme = readFileSync(new URL('../../assets/css/yelsed/yelsed-field.css', import.meta.url), 'utf8')
  const accent = theme.match(/--accent: #([0-9a-f]{6});/)![1]!
  const channels = [0, 2, 4].map(start => parseInt(accent.slice(start, start + 2), 16))
  await page.goto('/')
  await expect(page.locator('h1 .marked')).toHaveCSS('background-color', `rgb(${channels.join(', ')})`)
})

test('the signup form still stands below the opening', async ({ page }) => {
  await page.goto('/')
  const newsletter = page.locator('#nieuwsbrief')
  await expect(newsletter.getByRole('heading', { level: 2 })).toHaveText('Lees mee.')
  await expect(newsletter.getByLabel('E-mailadres')).toBeVisible()
})

test('the page reads in full without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, locale: 'nl-NL' })
  const page = await context.newPage()
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Ik bouw voor het web.')
  await expect(page.locator('#nieuwsbrief').getByLabel('E-mailadres')).toBeVisible()
  await expect(page.getByRole('button', { name: /^De zon\./ })).toBeHidden()
  await context.close()
})

test('a visitor with an English browser reads English', async ({ browser }) => {
  const context = await browser.newContext({ locale: 'en-GB' })
  const page = await context.newPage()
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('I build for the web.')
  await expect(page.locator('html')).toHaveAttribute('lang', /^en/)
  await context.close()
})

test('the flags switch the language, and the choice is remembered', async ({ page }) => {
  await page.goto('/')
  await field(page).waitFor()
  await switchLanguage(page, 'Switch to English')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('I build for the web.')
  await expect(page.locator('html')).toHaveAttribute('lang', /^en/)
  await page.reload()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('I build for the web.')
  await field(page).waitFor()
  await switchLanguage(page, 'Schakel naar Nederlands')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Ik bouw voor het web.')
})

test('the field is drawn live in ordered dither', async ({ page }) => {
  await page.goto('/')
  await expect(field(page)).toHaveAttribute('data-field-mode', 'live')
  await expect.poll(() => tonesBelowTheHorizon(page)).toBeGreaterThanOrEqual(2)
  expect(await tonesBelowTheHorizon(page)).toBeLessThanOrEqual(4)
})

test('without WebGL the field stands still and the page still reads', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...rest: unknown[]) {
      return kind.startsWith('webgl') ? null : (original as (...parts: unknown[]) => unknown).call(this, kind, ...rest)
    } as typeof original
  })
  await page.goto('/')
  await expect(field(page)).toHaveAttribute('data-field-mode', 'still')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Ik bouw voor het web.')
  await expect.poll(() => tonesBelowTheHorizon(page)).toBeGreaterThanOrEqual(2)
  await expect(sun(page)).toBeVisible()
})

test('the still field can be asked for by address, to compare it on a phone', async ({ page }) => {
  await page.goto('/?veld=stil')
  await expect(field(page)).toHaveAttribute('data-field-mode', 'still')
})

test('the sun moves with the arrow keys and stays in the sky', async ({ page }) => {
  await page.goto('/')
  await field(page).waitFor()
  const handle = sun(page)
  await handle.focus()
  const before = (await handle.boundingBox())!
  await page.keyboard.press('ArrowLeft')
  await expect.poll(async () => (await handle.boundingBox())!.x).toBeLessThan(before.x)
  // Six presses up would carry it out of the window; it stops at the top of its reach.
  for (let press = 0; press < 6; press++) await page.keyboard.press('ArrowUp')
  const top = async () => { const box = (await handle.boundingBox())!; return box.y + box.height / 2 }
  await expect.poll(top).toBeLessThan(before.y + before.height / 2)
  await expect.poll(top).toBeGreaterThan(0)
})

test('every press of an arrow key counts, also when they come faster than the field is drawn', async ({ page }) => {
  await page.goto('/')
  await field(page).waitFor()
  const handle = sun(page)
  await handle.focus()
  const before = (await handle.boundingBox())!
  await handle.evaluate(button => {
    for (let press = 0; press < 5; press++) button.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }))
  })
  await expect.poll(async () => Math.round(before.x - (await handle.boundingBox())!.x)).toBe(120)
})

test('the sun can be dragged off its middle, and follows the pointer without a jump', async ({ page }) => {
  await page.goto('/')
  await field(page).waitFor()
  const handle = sun(page)
  // The handle grows a little under the pointer, so its middle is what is compared.
  const middle = async () => { const box = (await handle.boundingBox())!; return { x: box.x + box.width / 2, y: box.y + box.height / 2 } }
  const before = await middle()
  // Off its middle, on the lower half: the header lies over the top of the disc on a wide window.
  const start = { x: before.x + 10, y: before.y + 22 }
  await page.mouse.move(start.x, start.y)
  await page.mouse.down()
  await page.mouse.move(start.x - 120, start.y, { steps: 4 })
  await page.mouse.up()
  await expect.poll(async () => Math.round(before.x - (await middle()).x)).toBe(120)
  expect(Math.abs((await middle()).y - before.y)).toBeLessThanOrEqual(1)
  expect(new URL(page.url()).hash).toBe('')
})

test('when the shaders do not compile the still field is painted', async ({ page }) => {
  await page.addInitScript(() => {
    WebGLRenderingContext.prototype.getShaderParameter = () => false
  })
  await page.goto('/')
  await expect(field(page)).toHaveAttribute('data-field-mode', 'still')
  await expect.poll(() => tonesBelowTheHorizon(page)).toBeGreaterThanOrEqual(2)
})

test('with reduced motion the header parts do not spring', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.locator('.language-toggle canvas').first()).toHaveCSS('transition-duration', '0s')
})

test('the field comes back after the graphics chip drops it', async ({ page }) => {
  await page.goto('/')
  await expect(field(page)).toHaveAttribute('data-field-mode', 'live')
  await page.evaluate(async () => {
    const lost = [...document.querySelectorAll('canvas')].map(canvas => canvas.getContext('webgl')?.getExtension('WEBGL_lose_context')).filter(Boolean)
    for (const extension of lost) extension!.loseContext()
    await new Promise(resolve => setTimeout(resolve, 300))
    for (const extension of lost) extension!.restoreContext()
  })
  await expect.poll(() => tonesBelowTheHorizon(page)).toBeGreaterThanOrEqual(2)
})

test('the still field is painted again when the window grows taller', async ({ page }) => {
  await page.goto('/?veld=stil')
  await expect(field(page)).toHaveAttribute('data-field-mode', 'still')
  const ground = page.locator('.home-field .ground')
  const width = page.viewportSize()!.width
  await page.setViewportSize({ width, height: 500 })
  // Past the fold the horizon is a slim strip of one height, so only the height of the window changes.
  await page.evaluate(() => window.scrollTo(0, 500))
  await expect.poll(async () => (await ground.boundingBox())!.height).toBeLessThan(560)
  await page.setViewportSize({ width, height: 900 })
  await expect.poll(async () => (await ground.boundingBox())!.height).toBeGreaterThanOrEqual(900)
})

test('on a low window the page keeps its height while the sky folds', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 })
  await page.goto('/')
  await field(page).waitFor()
  const height = () => page.evaluate(() => document.documentElement.scrollHeight)
  const atTheTop = await height()
  await page.evaluate(() => window.scrollTo(0, 300))
  await expect.poll(async () => (await page.locator('.home-field .sky').boundingBox())!.height).toBe(96)
  expect(await height()).toBe(atTheTop)
})

test('on a low window the first lines are not faded before anything is scrolled', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 })
  await page.goto('/')
  await field(page).waitFor()
  const fade = () => page.evaluate(() => ['--fade-from', '--fade-to'].map(name => (document.querySelector('.home-field') as HTMLElement).style.getPropertyValue(name)))
  await expect.poll(async () => (await fade())[0]).not.toBe('')
  // At the top the band of dither that content goes under is tucked behind the sky: it ends on the horizon, above the first line.
  const [, to] = await fade()
  expect(parseFloat(to!)).toBeLessThanOrEqual((await page.locator('.home-field .sky').boundingBox())!.height)
  expect(parseFloat(to!)).toBeLessThanOrEqual((await page.locator('.opening .hello').boundingBox())!.y)
  await page.evaluate(() => window.scrollTo(0, 300))
  await expect.poll(async () => { const [start, end] = await fade(); return parseFloat(end!) - parseFloat(start!) }).toBeGreaterThan(0)
})

test('with a flat horizon the haze starts where the sky ends, so the first lines of a low window are whole', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 844, height: 390 })
  await page.goto('/')
  await field(page).waitFor()
  const fade = () => page.evaluate(() => ['--fade-from', '--fade-to'].map(name => (document.querySelector('.home-field') as HTMLElement).style.getPropertyValue(name)))
  await expect.poll(async () => (await fade())[0]).not.toBe('')
  const [from, to] = await fade()
  expect(to).toBe(from)
})

test('the field has its colors when the homepage is reached from the admin, without a reload', async ({ page }) => {
  await page.goto('/admin/login')
  await page.waitForFunction(() => '__vue_app__' in document.querySelector('#__nuxt')!)
  await page.evaluate(() => (document.querySelector('#__nuxt') as unknown as { __vue_app__: { config: { globalProperties: { $router: { push: (to: string) => void } } } } }).__vue_app__.config.globalProperties.$router.push('/'))
  await expect(field(page)).toHaveAttribute('data-field-mode', 'live')
  await expect.poll(() => page.evaluate(() => document.documentElement.style.getPropertyValue('--field'))).toMatch(/^rgb\(\d+ \d+ \d+\)$/)
  await expect.poll(() => tonesBelowTheHorizon(page)).toBeGreaterThanOrEqual(2)
})

test('the frame meter also counts when the clouds stand still', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/?veld=meten')
  await expect(page.locator('.frame-meter')).toContainText('ms per beeld', { timeout: 40_000 })
})

test('with reduced motion the page reads and the sun still answers', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(field(page)).toHaveAttribute('data-field-drifts', 'no')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Ik bouw voor het web.')
  const handle = sun(page)
  await handle.focus()
  const before = (await handle.boundingBox())!
  await page.keyboard.press('ArrowLeft')
  await expect.poll(async () => (await handle.boundingBox())!.x).toBeLessThan(before.x)
})

test('the keyboard reaches everything, starting with a way past the header', async ({ page, isMobile }) => {
  await page.goto('/')
  await field(page).waitFor()
  await page.keyboard.press('Tab')
  const skip = page.getByRole('link', { name: 'Direct naar de inhoud' })
  await expect(skip).toBeFocused()
  await expect(skip).toBeInViewport()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Yelsed, naar boven' })).toBeFocused()
  await page.keyboard.press('Tab')
  if (isMobile) {
    // The folded menu keeps its links and the flags out of reach until it is opened.
    await expect(page.locator('header').getByRole('link', { name: 'Nieuwsbrief' })).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(page.getByRole('button', { name: 'Menu' })).toBeFocused()
  } else {
    await expect(page.getByRole('link', { name: 'Lees mee met de nieuwsbrief' })).toBeFocused()
    for (const name of ['Werk', 'Open source', 'GitHub']) {
      await page.keyboard.press('Tab')
      await expect(page.locator('header nav').getByRole('link', { name })).toBeFocused()
    }
    await page.keyboard.press('Tab')
    await expect(page.getByRole('button', { name: 'Switch to English' })).toBeFocused()
  }
  await page.keyboard.press('Tab')
  await expect(sun(page)).toBeFocused()
})

test('the newsletter pill in the header leads to the signup form', async ({ page, isMobile }) => {
  await page.goto('/')
  await field(page).waitFor()
  const pill = page.locator('header').getByRole('link', { name: isMobile ? 'Nieuwsbrief' : 'Lees mee met de nieuwsbrief' })
  await pill.click()
  const heading = page.locator('#nieuwsbrief h2')
  await expect(heading).toBeInViewport()
  // It stops below the sky, not under it.
  const sky = (await page.locator('.home-field .sky').boundingBox())!
  await expect.poll(async () => (await heading.boundingBox())!.y).toBeGreaterThanOrEqual(sky.height)
})

test('the whole newsletter pill answers a press, also where the sun stands behind it', async ({ page, isMobile }) => {
  await page.goto('/')
  await field(page).waitFor()
  test.skip(isMobile, 'on a phone the sun rests at the other side of the header')
  const pill = page.getByRole('link', { name: 'Lees mee met de nieuwsbrief' })
  // The lower the sky folds, the further the sun comes up behind the header; the keyboard brings it up all the way.
  await page.evaluate(() => window.scrollTo(0, 300))
  await sun(page).focus()
  for (let press = 0; press < 4; press++) await page.keyboard.press('ArrowUp')
  const box = (await pill.boundingBox())!
  const disc = (await sun(page).boundingBox())!
  expect(disc.y).toBeLessThan(box.y + box.height)
  for (const share of [0.1, 0.5, 0.7, 0.9]) {
    const hit = await page.evaluate(([left, top]) => document.elementFromPoint(left!, top!)?.closest('a')?.getAttribute('href'), [box.x + box.width * share, box.y + box.height / 2])
    expect(hit).toBe('/#nieuwsbrief')
  }
})

test('the language button says in which language its name is written', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('header .language-toggle')).toHaveAttribute('lang', 'en')
  await expect(page.locator('header .language-toggle')).toHaveAttribute('aria-label', 'Switch to English')
})

test('an arrow key with Alt is left to the browser', async ({ page }) => {
  await page.goto('/')
  await field(page).waitFor()
  const handle = sun(page)
  await handle.focus()
  const moved = await handle.evaluate(button => !button.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', altKey: true, bubbles: true, cancelable: true })))
  expect(moved).toBe(false)
})

test('the notice of the signup form reads the same when the device is set to dark', async ({ browser }) => {
  const colors: string[] = []
  for (const colorScheme of ['light', 'dark'] as const) {
    const context = await browser.newContext({ colorScheme, locale: 'nl-NL', viewport: { width: 390, height: 844 } })
    const page = await context.newPage()
    await page.route('**/sanctum/csrf-cookie', route => route.fulfill({ status: 204 }))
    await page.route('**/newsletter/subscribe', route => route.abort())
    await page.goto('/')
    await field(page).waitFor()
    const form = page.locator('#nieuwsbrief')
    await form.getByLabel('E-mailadres').fill('lezer@voorbeeld.nl')
    await form.getByRole('button', { name: 'Aanmelden' }).click()
    const notice = form.locator('.notice--error')
    await expect(notice).toBeVisible()
    colors.push(await notice.evaluate(element => getComputedStyle(element).color))
    await context.close()
  }
  expect(colors[1]).toBe(colors[0])
})

test('a refusal from the server is shown in the server\'s own words', async ({ page }) => {
  await page.route('**/sanctum/csrf-cookie', route => route.fulfill({ status: 204 }))
  await page.route('**/newsletter/subscribe', route => route.fulfill({
    status: 422,
    contentType: 'application/json',
    body: JSON.stringify({ message: 'De gegevens kloppen niet.', errors: { email: ['Dit adres is al aangemeld.'] } }),
  }))
  await page.goto('/')
  await field(page).waitFor()
  const form = page.locator('#nieuwsbrief')
  await form.getByLabel('E-mailadres').fill('lezer@voorbeeld.nl')
  await form.getByRole('button', { name: 'Aanmelden' }).click()
  await expect(form.locator('.notice--error')).toHaveText('Dit adres is al aangemeld.')
})

test('a server that is down gets our own sentence, never its technical one', async ({ page }) => {
  await page.route('**/sanctum/csrf-cookie', route => route.fulfill({ status: 204 }))
  await page.route('**/newsletter/subscribe', route => route.fulfill({ status: 502, contentType: 'text/html', body: '<h1>502 Bad Gateway</h1>' }))
  await page.goto('/')
  await field(page).waitFor()
  const form = page.locator('#nieuwsbrief')
  await form.getByLabel('E-mailadres').fill('lezer@voorbeeld.nl')
  await form.getByRole('button', { name: 'Aanmelden' }).click()
  await expect(form.locator('.notice--error')).toHaveText('Er ging iets mis. Probeer het opnieuw.')
})

test('away from the homepage the logo says where it leads', async ({ page }) => {
  await page.goto('/newsletter/verify')
  await expect(page.getByRole('link', { name: 'Yelsed, naar de homepage' })).toBeVisible()
  await expect(page.getByText('Er zit geen bevestigingscode in deze link.')).toHaveCSS('color', 'rgb(14, 42, 27)')
})

test('the clouds stop when reduced motion is switched on while the page is open', async ({ page }) => {
  await page.goto('/')
  await expect(field(page)).toHaveAttribute('data-field-drifts', 'yes')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(field(page)).toHaveAttribute('data-field-drifts', 'no')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect(field(page)).toHaveAttribute('data-field-drifts', 'yes')
})

test('on a page without the field the header has ground of its own', async ({ page }) => {
  await page.goto('/newsletter/verify')
  const header = page.locator('header').first()
  await expect(header).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
  await page.goto('/')
  await expect(page.locator('header').first()).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
})

test('the logo opens its winking eye when it is reached', async ({ page }) => {
  await page.goto('/')
  await field(page).waitFor()
  const openEye = page.locator('.brand-logo .wink-open')
  await expect(openEye).toHaveCSS('opacity', '0')
  await page.keyboard.press('Tab')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Yelsed, naar boven' })).toBeFocused()
  await expect(openEye).toHaveCSS('opacity', '1')
})

test('nothing is asked from somebody else, and the fonts come from our own origin', async ({ page, baseURL }) => {
  const asked: string[] = []
  page.on('request', request => asked.push(request.url()))
  await page.goto('/')
  await field(page).waitFor()
  await page.evaluate(() => document.fonts.ready)
  const foreign = asked.filter(address => !address.startsWith(baseURL!) && !address.startsWith('data:') && !address.startsWith('blob:'))
  expect(foreign).toEqual([])
  expect(asked.some(address => address.endsWith('/fonts/unbounded.woff2'))).toBe(true)
  expect(await page.evaluate(() => document.fonts.check('820 2rem Unbounded'))).toBe(true)
})

for (const width of [320, 390, 768, 1280, 1920]) {
  test(`nothing runs off the side at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await page.goto('/')
    await field(page).waitFor()
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(overflow).toBeLessThanOrEqual(0)
    const header = (await page.locator('header').first().boundingBox())!
    expect(header.width).toBeLessThanOrEqual(width)
    for (const part of await page.locator('header a:visible, header button:visible').all()) {
      const box = (await part.boundingBox())!
      expect(box.x).toBeGreaterThanOrEqual(0)
      expect(box.x + box.width).toBeLessThanOrEqual(width)
    }
  })
}
