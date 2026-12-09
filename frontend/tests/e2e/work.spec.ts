import { expect, test, type Locator, type Page } from '@playwright/test'
import { PNG } from 'pngjs'
import { menuLinks } from '../../config/menu'
import { featuredProjects, openSourceProjects } from '../../config/projects'

const field = (page: Page) => page.locator('[data-field-mode]')
const work = (page: Page) => page.locator('#werk')
const menu = (page: Page) => page.getByRole('navigation', { name: 'Hoofdmenu' })
const menuButton = (page: Page) => page.locator('header').getByRole('button', { name: /^(Menu|Sluit)$/ })
const rootedPlants = (page: Page) => page.locator('canvas[data-plant="rooted"]')

async function openHome(page: Page) {
  await page.goto('/')
  await field(page).waitFor()
}

async function tonesIn(page: Page, part: Locator) {
  const box = (await part.boundingBox())!
  const picture = PNG.sync.read(await page.screenshot({ clip: box }))
  const tones = new Set<string>()
  for (let start = 0; start < picture.data.length; start += 4) tones.add(picture.data.subarray(start, start + 3).join(' '))
  return tones.size
}

test('a visitor reads the work in Dutch, each project with its link', async ({ page }) => {
  await openHome(page)
  await expect(work(page).getByRole('heading', { level: 2 })).toHaveText('Werk')
  await expect(work(page).getByText('drie, voor nu')).toBeVisible()
  await expect(work(page).getByRole('heading', { level: 3 })).toHaveText(featuredProjects.map(project => project.title))
  await expect(work(page).getByText('Een kaart die laat zien waar het op hete dagen warmer of koeler aanvoelt in Alkmaar.')).toBeVisible()
  await expect(work(page).getByRole('link', { name: 'Bekijk Treeees' })).toHaveAttribute('href', 'https://github.com/yelsed/treeees')
  await expect(work(page).getByRole('link', { name: 'Bekijk de voorbeelduitnodiging' })).toHaveAttribute('href', 'https://fuyf.nl/party/voorbeeld')
  await expect(work(page).getByRole('link', { name: 'Bekijk de site' })).toHaveAttribute('href', 'https://business.grubhub.com')
  await expect(work(page).getByText('business.grubhub.com')).toBeVisible()
})

test('a visitor reads the work in English', async ({ browser }) => {
  const context = await browser.newContext({ locale: 'en-GB' })
  const page = await context.newPage()
  await openHome(page)
  await expect(work(page).getByRole('heading', { level: 2 })).toHaveText('Work')
  await expect(work(page).getByText('three, for now')).toBeVisible()
  await expect(work(page).getByRole('link', { name: 'See Treeees' })).toBeVisible()
  await expect(work(page).getByRole('button', { name: 'I\'m in' })).toBeVisible()
  await expect(page.locator('#open-source').getByText('Keeps your dotfiles in step from one file, the same on every machine.')).toBeVisible()
  await context.close()
})

test('the open source rows are links, each with its language', async ({ page }) => {
  await openHome(page)
  const rows = page.locator('#open-source')
  await expect(rows.getByRole('heading', { level: 2 })).toHaveText('Open source')
  await expect(rows.getByRole('listitem')).toHaveCount(openSourceProjects.length)
  for (const project of openSourceProjects) {
    const row = rows.getByRole('link', { name: new RegExp(`^${project.title}\\b`) })
    await expect(row).toHaveAttribute('href', project.link)
    await expect(row).toContainText(project.language === 'rust' ? 'Rust' : 'JavaScript')
  }
})

test('the work reads in full without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, locale: 'nl-NL' })
  const page = await context.newPage()
  await page.goto('/')
  await expect(work(page).getByRole('heading', { level: 3 })).toHaveText(featuredProjects.map(project => project.title))
  await expect(work(page).getByRole('link', { name: 'Bekijk Treeees' })).toBeVisible()
  await expect(page.locator('#open-source').getByRole('link')).toHaveCount(openSourceProjects.length)
  await context.close()
})

test('every link of the menu, and the link in the opening, leads to a section that exists', async ({ page }) => {
  await openHome(page)
  const addresses = await page.locator('header nav a, .opening a').evaluateAll(links => links.map(link => link.getAttribute('href') ?? ''))
  expect(addresses).toHaveLength(menuLinks.length + 1)
  for (const address of addresses.filter(address => address.includes('#'))) {
    await expect(page.locator(address.slice(address.indexOf('#'))), address).toHaveCount(1)
  }
  await expect(page.locator('.opening').getByRole('link', { name: 'Bekijk mijn werk' })).toHaveAttribute('href', '/#werk')
})

test('the link in the opening leads to the work, below the sky', async ({ page }) => {
  await openHome(page)
  await page.locator('.opening').getByRole('link', { name: 'Bekijk mijn werk' }).click()
  const heading = work(page).getByRole('heading', { level: 2 })
  await expect(heading).toBeInViewport()
  const sky = (await page.locator('.home-field .sky').boundingBox())!
  await expect.poll(async () => (await heading.boundingBox())!.y).toBeGreaterThanOrEqual(sky.height)
})

test('on a wide window the menu is a bar, and its marker stands on the section being read', async ({ page, isMobile }) => {
  test.skip(isMobile, 'the bar is folded on a phone')
  await page.setViewportSize({ width: 1440, height: 800 })
  await openHome(page)
  await expect(menuButton(page)).toBeHidden()
  await expect(menu(page).getByRole('link')).toHaveText(['Werk', 'Open source', 'Over mij', 'Contact', /GitHub/])
  await expect(menu(page).getByRole('link', { name: 'Nieuwsbrief' })).toBeHidden()
  await expect(page.getByRole('button', { name: 'Switch to English' })).toBeVisible()
  const marker = page.locator('header .marker')
  await expect(marker).toHaveCSS('opacity', '0')

  await menu(page).getByRole('link', { name: 'Werk' }).click()
  await expect(work(page).getByRole('heading', { level: 2 })).toBeInViewport()
  const link = menu(page).getByRole('link', { name: 'Werk' })
  await expect(link).toHaveAttribute('aria-current', 'true')
  await expect(marker).toHaveCSS('opacity', '1')
  await expect.poll(async () => {
    const [markerBox, linkBox] = [(await marker.boundingBox())!, (await link.boundingBox())!]
    return Math.abs(markerBox.x - linkBox.x) + Math.abs(markerBox.width - linkBox.width)
  }).toBeLessThan(2)
  // The vine has grown along under the bar to that link.
  await expect.poll(() => page.locator('header .vine').evaluate((canvas: HTMLCanvasElement) =>
    canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data.some((value, index) => index % 4 === 3 && value > 0))).toBe(true)

  await page.evaluate(() => document.querySelector('#open-source')!.scrollIntoView())
  await expect(menu(page).getByRole('link', { name: 'Open source' })).toHaveAttribute('aria-current', 'true')
  await expect(link).not.toHaveAttribute('aria-current')
})

test('on a narrow window the menu is one button that opens into the list', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'the menu is a bar on a wide window')
  await openHome(page)
  const button = menuButton(page)
  await expect(button).toHaveText('Menu')
  await expect(button).toHaveAttribute('aria-expanded', 'false')
  await expect(menu(page).getByRole('link', { name: 'Werk' })).toHaveCount(0)

  await button.click()
  await expect(button).toHaveAttribute('aria-expanded', 'true')
  await expect(button).toHaveText('Sluit')
  await expect(menu(page).getByRole('link')).toHaveText(['Werk', 'Open source', 'Over mij', 'Contact', 'Nieuwsbrief', /GitHub/])
  const list = (await menu(page).boundingBox())!
  expect(list.x).toBeGreaterThanOrEqual(0)
  expect(list.x + list.width).toBeLessThanOrEqual(390)

  await page.keyboard.press('Escape')
  await expect(button).toHaveAttribute('aria-expanded', 'false')
  await expect(menu(page).getByRole('link', { name: 'Werk' })).toHaveCount(0)

  await button.click()
  await menu(page).getByRole('link', { name: 'Werk' }).click()
  await expect(button).toHaveAttribute('aria-expanded', 'false')
  await expect(work(page).getByRole('heading', { level: 2 })).toBeInViewport()
})

test('on the narrowest window the pill makes room, and the open menu stays inside the window', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 })
  await openHome(page)
  await expect(page.locator('header .newsletter-pill')).toBeHidden()
  await menuButton(page).click()
  await expect(menu(page).getByRole('link', { name: 'Nieuwsbrief' })).toBeVisible()
  await expect.poll(async () => (await page.locator('header .surface').boundingBox())!.width).toBeGreaterThan(200)
  const surface = (await page.locator('header .surface').boundingBox())!
  expect(surface.x).toBeGreaterThanOrEqual(0)
  expect(surface.x + surface.width).toBeLessThanOrEqual(320)
})

test('on a narrow window a press beside the open menu closes it', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'the menu is a bar on a wide window')
  await openHome(page)
  await menuButton(page).click()
  await expect(menuButton(page)).toHaveAttribute('aria-expanded', 'true')
  await page.mouse.click(300, 700)
  await expect(menuButton(page)).toHaveAttribute('aria-expanded', 'false')
})

test('on a narrow window the pill is short and leads to the signup form', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'the pill is long on a wide window')
  await openHome(page)
  const pill = page.locator('header').getByRole('link', { name: 'Nieuwsbrief' })
  await expect(pill).toBeVisible()
  await pill.click()
  await expect(page.locator('#nieuwsbrief h2')).toBeInViewport()
})

test('the invitation can be answered, and says who is coming', async ({ page }) => {
  await openHome(page)
  const invite = work(page).getByRole('group', { name: 'Jouw antwoord op de voorbeelduitnodiging' })
  const guests = work(page).getByRole('status')
  await expect(guests).toHaveText('4 komen er')
  const yes = invite.getByRole('button', { name: 'Ik kom' })
  const maybe = invite.getByRole('button', { name: 'Misschien' })
  await expect(yes).toHaveAttribute('aria-pressed', 'false')

  await yes.click()
  await expect(yes).toHaveAttribute('aria-pressed', 'true')
  await expect(guests).toHaveText('5 komen er, met jou erbij')
  // Confetti flies up, and is gone again when it has fallen.
  const painted = () => work(page).locator('canvas.confetti').evaluate((canvas: HTMLCanvasElement) =>
    canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data.some((value, index) => index % 4 === 3 && value > 0))
  await expect.poll(painted, { intervals: [50] }).toBe(true)
  await expect.poll(painted).toBe(false)

  await maybe.click()
  await expect(maybe).toHaveAttribute('aria-pressed', 'true')
  await expect(yes).toHaveAttribute('aria-pressed', 'false')
  await expect(guests).toHaveText('4 komen er, jij misschien')
  await invite.getByRole('button', { name: 'Kan niet' }).click()
  await expect(guests).toHaveText('4 komen er. Volgende keer dan.')
})

test('the invitation answers the keyboard, and with reduced motion no confetti flies', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await openHome(page)
  const yes = work(page).getByRole('button', { name: 'Ik kom' })
  await yes.focus()
  await page.keyboard.press('Enter')
  await expect(yes).toHaveAttribute('aria-pressed', 'true')
  await expect(work(page).getByRole('status')).toHaveText('5 komen er, met jou erbij')
  await page.waitForTimeout(200)
  expect(await work(page).locator('canvas.confetti').evaluate((canvas: HTMLCanvasElement) =>
    canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data.some(value => value > 0))).toBe(false)
})

test('the answer to the invitation is said in the language that is switched to', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 800 })
  await openHome(page)
  await work(page).getByRole('button', { name: 'Ik kom' }).click()
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.getByRole('button', { name: 'Switch to English' }).click()
  await expect(work(page).getByRole('status')).toHaveText('5 are coming, you included')
  await expect(work(page).getByRole('button', { name: 'I\'m in' })).toHaveAttribute('aria-pressed', 'true')
})

test('the street is drawn in 3D, and its trees are up when it is in the window', async ({ page }) => {
  await openHome(page)
  const street = work(page).getByRole('img', { name: /^Een straat in 3D met vier bomen/ })
  await street.scrollIntoViewIfNeeded()
  await expect(street).toBeVisible()
  await expect(street).toHaveAttribute('data-grown', 'yes')
  await expect.poll(() => tonesIn(page, street)).toBeGreaterThan(8)
})

test('the light on the street follows the sun of the page', async ({ page, isMobile }) => {
  test.skip(isMobile, 'on a phone the sun and the street do not fit in one window')
  await page.setViewportSize({ width: 1280, height: 1100 })
  await openHome(page)
  const street = work(page).getByRole('img', { name: /^Een straat in 3D met vier bomen/ })
  await page.evaluate(() => document.querySelector('#treeees')!.scrollIntoView({ block: 'center' }))
  await expect(street).toHaveAttribute('data-grown', 'yes')
  const box = (await street.boundingBox())!
  const before = PNG.sync.read(await page.screenshot({ clip: box }))
  const sun = page.getByRole('button', { name: /^De zon\./ })
  await sun.focus()
  for (let press = 0; press < 12; press++) await page.keyboard.press('ArrowLeft')
  await expect.poll(async () => {
    const after = PNG.sync.read(await page.screenshot({ clip: box }))
    let differing = 0
    for (let start = 0; start < before.data.length; start += 4) if (before.data[start] !== after.data[start]) differing++
    return differing
  }).toBeGreaterThan(500)
})

test('without WebGL the street is told in a sentence', async ({ page }) => {
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...rest: unknown[]) {
      return kind.startsWith('webgl') ? null : getContext.call(this, kind as '2d', ...(rest as []))
    } as typeof getContext
  })
  await openHome(page)
  await expect(work(page).getByText('Een straat met vier bomen. Hun schaduw valt over de stoep.')).toBeVisible()
  await expect(work(page).locator('canvas.street')).toBeHidden()
})

test('a long title breaks instead of running off the side', async ({ page }) => {
  await openHome(page)
  await page.evaluate(() => {
    for (const title of document.querySelectorAll('#werk h3, #open-source h3')) title.textContent = 'Hottentottententententoonstellingsterrein'
  })
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0)
  for (const title of await page.locator('#werk h3, #open-source h3').all()) {
    const box = (await title.boundingBox())!
    expect(box.x + box.width).toBeLessThanOrEqual(page.viewportSize()!.width)
  }
})

test('plants come up along the foot of a picture when it comes into the window', async ({ page }) => {
  await openHome(page)
  // On a phone the street is close under the opening and has its plants from the start; the invitation is further down.
  const invitation = work(page).locator('.party-invite .card')
  await expect(invitation).not.toBeInViewport()
  const before = await rootedPlants(page).count()
  await invitation.scrollIntoViewIfNeeded()
  await expect.poll(() => rootedPlants(page).count()).toBeGreaterThanOrEqual(before + 2)
  // They stand in front of the picture, with their foot just below it, and stay away from the pointer's reach.
  const stage = (await work(page).locator('[data-field-rooted="picture"]').nth(1).evaluate((block: HTMLElement) => {
    let top = 0
    for (let part: HTMLElement | null = block; part; part = part.offsetParent as HTMLElement | null) top += part.offsetTop
    return { bottom: top + block.offsetHeight }
  }))
  const feet = await rootedPlants(page).evaluateAll((canvases: HTMLCanvasElement[]) => canvases.map(canvas => canvas.offsetTop + canvas.offsetHeight))
  expect(feet.some(foot => foot >= stage.bottom && foot < stage.bottom + 40)).toBe(true)
  await expect(rootedPlants(page).first()).toHaveCSS('pointer-events', 'none')
})

test('a heading gets flowers under it on a wide window, and none on a phone', async ({ page, isMobile }) => {
  await openHome(page)
  await work(page).getByRole('heading', { level: 2 }).scrollIntoViewIfNeeded()
  await page.locator('#open-source').getByRole('heading', { level: 2 }).scrollIntoViewIfNeeded()
  const underHeadings = page.locator('canvas[data-plant="rooted"][data-rooted="heading"]')
  if (isMobile) {
    await page.waitForTimeout(600)
    await expect(underHeadings).toHaveCount(0)
  } else {
    await expect.poll(() => underHeadings.count()).toBeGreaterThanOrEqual(4)
  }
})

test('the keyboard reaches the projects, the answers and the rows', async ({ page, isMobile }) => {
  test.skip(isMobile, 'a phone has no Tab key')
  await openHome(page)
  await page.locator('.opening').getByRole('link', { name: 'Bekijk mijn werk' }).focus()
  const reached: string[] = []
  for (let press = 0; press < 12; press++) {
    await page.keyboard.press('Tab')
    reached.push(await page.evaluate(() => document.activeElement?.textContent?.trim().replace(/\s+/g, ' ') ?? ''))
  }
  expect(reached.slice(0, 6)).toEqual(['Bekijk Treeees ↗', 'Ik kom', 'Misschien', 'Kan niet', 'Bekijk de voorbeelduitnodiging ↗', 'Bekijk de site ↗'])
  expect(reached[6]).toMatch(/^henk/)
})

for (const width of [320, 390, 768, 1024, 1280, 1920]) {
  test(`the work and the header stay inside the window at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await openHome(page)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0)
    for (const part of await page.locator('header a:visible, header button:visible, #werk .press-button, #open-source a').all()) {
      const box = (await part.boundingBox())!
      expect(box.x).toBeGreaterThanOrEqual(0)
      expect(box.x + box.width).toBeLessThanOrEqual(width)
    }
    // The parts of the header do not lie over each other.
    const parts = await page.locator('header > *:visible').evaluateAll(elements => elements.map(element => element.getBoundingClientRect()).map(box => [box.left, box.right]))
    const sorted = parts.sort((first, second) => first[0]! - second[0]!)
    for (let index = 1; index < sorted.length; index++) expect(sorted[index]![0]).toBeGreaterThanOrEqual(sorted[index - 1]![1]! - 1)
  })
}
