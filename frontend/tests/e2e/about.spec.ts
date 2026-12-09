import { expect, test, type Page } from '@playwright/test'
import { boardStickers, markTreatments, stickerSettings } from '../../config/about'
import { smallProjects } from '../../config/projects'

const field = (page: Page) => page.locator('[data-field-mode]')
const alsoMade = (page: Page) => page.locator('#ook-gemaakt')
const about = (page: Page) => page.locator('#over')
const sticker = (page: Page, id: string) => page.locator(`[data-sticker="${id}"]`)

async function openHome(page: Page) {
  await page.goto('/')
  await field(page).waitFor()
}

test('a visitor reads the small projects in Dutch, the finished ones as links', async ({ page }) => {
  await openHome(page)
  await expect(alsoMade(page).getByRole('heading', { level: 2 })).toHaveText('Ook gemaakt')
  await expect(alsoMade(page).getByText('kleiner, of nog onderweg')).toBeVisible()
  await expect(alsoMade(page).getByRole('heading', { level: 3 })).toHaveText(smallProjects.map(project => project.title))
  for (const project of smallProjects) {
    if ('link' in project) await expect(alsoMade(page).getByRole('link', { name: project.title })).toHaveAttribute('href', project.link)
    else await expect(alsoMade(page).getByRole('link', { name: project.title })).toHaveCount(0)
  }
  await expect(alsoMade(page).getByText('nog onderweg', { exact: true })).toHaveCount(1)
  await expect(alsoMade(page).locator('canvas.plant')).toHaveCount(smallProjects.length)
})

test('a visitor reads both sections in English', async ({ browser }) => {
  const context = await browser.newContext({ locale: 'en-GB' })
  const page = await context.newPage()
  await openHome(page)
  await expect(alsoMade(page).getByRole('heading', { level: 2 })).toHaveText('Also made')
  await expect(alsoMade(page).getByText('still growing')).toBeVisible()
  await expect(about(page).getByRole('heading', { level: 2 })).toHaveText('About me')
  await expect(about(page).getByText('I make websites and tools.')).toBeVisible()
  await expect(about(page).getByRole('button', { name: /A grey tabby lying down/ })).toBeVisible()
  await context.close()
})

test('both sections read in full without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false })
  const page = await context.newPage()
  await page.goto('/')
  await expect(alsoMade(page).getByText('Een schetsblok voor AI-tools in de terminal. Je tekent, de tool kijkt mee.')).toBeVisible()
  await expect(about(page).getByText('Ik ben Desley Langeveld.', { exact: false })).toBeVisible()
  await expect(about(page).getByText('Hard werken, met een knipoog.')).toBeVisible()
  await context.close()
})

test('every sticker is a picture that loads, and the mascots are among them', async ({ page }) => {
  await openHome(page)
  await alsoMade(page).scrollIntoViewIfNeeded()
  for (const item of boardStickers) {
    const picture = sticker(page, item.id).locator('img')
    await expect(picture).toHaveAttribute('src', `/stickers/${item.file}`)
    await expect.poll(() => picture.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0)).toBe(true)
  }
  await expect(page.getByRole('button', { name: /Ferris, de krab van Rust/ })).toBeVisible()
  await expect(page.getByRole('button', { name: /de walvis van LÖVE/ })).toBeVisible()
})

test('a sticker is dragged to another spot and stays there', async ({ page }) => {
  await openHome(page)
  const star = sticker(page, 'star')
  await star.scrollIntoViewIfNeeded()
  const before = (await star.boundingBox())!
  await page.mouse.move(before.x + before.width / 2, before.y + before.height / 2)
  await page.mouse.down()
  await page.mouse.move(before.x + before.width / 2 + 60, before.y + before.height / 2 + 30, { steps: 4 })
  await expect(star).toHaveClass(/held/)
  await page.mouse.up()
  await expect(star).not.toHaveClass(/held/)
  await expect.poll(async () => Math.round((await star.boundingBox())!.x - before.x)).toBeGreaterThan(40)
})

test('a sticker moves with the arrow keys, and the page stays where it is', async ({ page, isMobile }) => {
  test.skip(isMobile, 'a phone has no arrow keys')
  await openHome(page)
  const cat = sticker(page, 'cat')
  await cat.scrollIntoViewIfNeeded()
  await cat.focus()
  const scrolled = await page.evaluate(() => window.scrollY)
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('ArrowDown')
  await expect(cat).toHaveCSS('translate', `${stickerSettings.keyStep}px ${stickerSettings.keyStep}px`)
  expect(await page.evaluate(() => window.scrollY)).toBe(scrolled)
})

test('a sticker follows a finger', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'a finger is for a phone')
  await openHome(page)
  const bolt = sticker(page, 'bolt')
  await bolt.scrollIntoViewIfNeeded()
  const before = (await bolt.boundingBox())!
  const touch = await page.context().newCDPSession(page)
  const spot = { x: Math.round(before.x + before.width / 2), y: Math.round(before.y + before.height / 2) }
  await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [spot] })
  for (const moved of [20, 50]) await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: spot.x + moved, y: spot.y }] })
  await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await expect.poll(async () => Math.round((await bolt.boundingBox())!.x - before.x)).toBeGreaterThan(30)
})

test('the cats are drawn, and a cat that is pressed purrs with a heart', async ({ page }) => {
  await openHome(page)
  const cats = about(page).locator('.cats')
  await cats.scrollIntoViewIfNeeded()
  const grey = about(page).getByRole('button', { name: /Een grijze cyperse kat/ })
  await expect.poll(() => grey.locator('canvas').evaluate((canvas: HTMLCanvasElement) => canvas.width)).toBeGreaterThan(40)
  await grey.click()
  await expect(cats.getByRole('status')).toHaveText('De grijze kat spint.')
  await expect(cats.locator('.heart').first()).toBeVisible()
  // The heart rises and goes.
  await expect(cats.locator('.heart')).toHaveCount(0, { timeout: 4000 })
})

test('a cat answers the keyboard, and with reduced motion it purrs without a heart', async ({ page, isMobile }) => {
  test.skip(isMobile, 'a phone has no keyboard')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await openHome(page)
  const cats = about(page).locator('.cats')
  const light = about(page).getByRole('button', { name: /Een lichte kat/ })
  await light.scrollIntoViewIfNeeded()
  await light.focus()
  await page.keyboard.press('Enter')
  await expect(cats.getByRole('status')).toHaveText('De lichte kat spint.')
  await expect(cats.locator('.heart')).toHaveCount(0)
})

test('the three tiles each say their sentence under their picture', async ({ page }) => {
  await openHome(page)
  await expect(about(page).locator('.tile')).toHaveCount(3)
  for (const sentence of ['Ik maak websites en tools.', 'Hard werken, met een knipoog.', 'En met oog voor wat groeit.']) await expect(about(page).getByText(sentence)).toBeVisible()
})

test('the ribbon on the screen is drawn, and turns', async ({ page }) => {
  await openHome(page)
  const ribbon = about(page).locator('canvas.ribbon')
  await ribbon.scrollIntoViewIfNeeded()
  const drawn = () => ribbon.evaluate((canvas: HTMLCanvasElement) => {
    const cells = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data
    let sum = 0
    for (let cell = 3; cell < cells.length; cell += 4) if (cells[cell]) sum += cell
    return sum
  })
  const first = await drawn()
  expect(first).toBeGreaterThan(0)
  await expect.poll(drawn).not.toBe(first)
})

test('with reduced motion the ribbon stands still', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await openHome(page)
  const ribbon = about(page).locator('canvas.ribbon')
  await ribbon.scrollIntoViewIfNeeded()
  const picture = () => ribbon.evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL())
  const first = await picture()
  await page.waitForTimeout(400)
  expect(await picture()).toBe(first)
})

test('a press walks the mark through its treatments and back to the first', async ({ page }) => {
  await openHome(page)
  const mark = about(page).locator('.mark-treatments')
  await mark.scrollIntoViewIfNeeded()
  await expect(mark).toHaveAccessibleName(/Het beeldmerk, nu effen/)
  const pictures = new Set<string>()
  for (const treatment of markTreatments) {
    await expect(mark).toHaveAttribute('data-treatment', treatment)
    pictures.add(await mark.locator('canvas').evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL()))
    await mark.click()
  }
  await expect(mark).toHaveAttribute('data-treatment', markTreatments[0])
  expect(pictures.size).toBe(markTreatments.length)
})

test('the large plant is grown when it is in the window, and a press sows another', async ({ page }) => {
  await openHome(page)
  const plant = about(page).getByRole('button', { name: /Een plant uit het veld/ })
  await plant.scrollIntoViewIfNeeded()
  const picture = () => plant.locator('canvas').evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL())
  await page.waitForTimeout(1200)
  const first = await picture()
  await plant.click()
  await page.waitForTimeout(1200)
  expect(await picture()).not.toBe(first)
})

test('the menu leads to the section about Desley', async ({ page, isMobile }) => {
  await openHome(page)
  if (isMobile) await page.locator('header').getByRole('button', { name: 'Menu' }).click()
  await page.getByRole('navigation', { name: 'Hoofdmenu' }).getByRole('link', { name: 'Over mij' }).click()
  await expect(page).toHaveURL(/#over$/)
  await expect(about(page).getByRole('heading', { level: 2 })).toBeInViewport()
})

for (const width of [320, 390, 768, 1280, 1920]) {
  test(`both sections stay inside the window at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await openHome(page)
    await about(page).scrollIntoViewIfNeeded()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    for (const part of [alsoMade(page).locator('.projects'), about(page).locator('.tiles'), about(page).locator('.cats')]) {
      const box = (await part.boundingBox())!
      expect(box.x).toBeGreaterThanOrEqual(0)
      expect(box.x + box.width).toBeLessThanOrEqual(width + 1)
    }
  })
}
