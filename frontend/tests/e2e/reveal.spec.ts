import { expect, test, type Page } from '@playwright/test'

const field = (page: Page) => page.locator('[data-field-mode]')
const waiting = (page: Page) => page.locator('.dither-reveal.waiting')

async function openHome(page: Page) {
  await page.goto('/')
  await field(page).waitFor()
  await page.evaluate(() => document.fonts.ready)
}

test('what starts below the first screen waits, and what stands on it does not', async ({ page }) => {
  await openHome(page)
  await expect.poll(() => waiting(page).count()).toBeGreaterThan(5)
  for (const block of await page.locator('[data-field-block]').all()) {
    const box = await block.boundingBox()
    if (box && box.y + box.height < 600) await expect(block).not.toHaveClass(/dither-reveal/)
  }
})

test('a block is revealed in steps of dither when it comes into the window, and ends without a mask', async ({ page }) => {
  await openHome(page)
  await expect.poll(() => waiting(page).count()).toBeGreaterThan(5)
  const row = page.locator('#open-source li').first()
  await expect(row).toHaveClass(/waiting/)
  await row.scrollIntoViewIfNeeded()
  // The steps take less than half a second; a machine that is busy drawing takes longer to get to them.
  await expect(row).not.toHaveClass(/dither-reveal/, { timeout: 15000 })
  expect(await row.evaluate(element => element.style.maskImage)).toBe('')
  await expect(row).toHaveCSS('opacity', '1')
})

test('scrolled to the foot, nothing is left waiting', async ({ page }) => {
  await openHome(page)
  await expect.poll(() => waiting(page).count()).toBeGreaterThan(5)
  const height = await page.evaluate(() => document.documentElement.scrollHeight)
  for (let down = 0; down < height; down += 500) {
    await page.mouse.wheel(0, 500)
    await page.waitForTimeout(120)
  }
  await expect(waiting(page)).toHaveCount(0, { timeout: 4000 })
  await expect(page.locator('.dither-reveal')).toHaveCount(0, { timeout: 4000 })
})

test('with reduced motion nothing waits, nothing travels, and the cats and the swallow stand in their place', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await openHome(page)
  await page.waitForTimeout(300)
  await expect(page.locator('.dither-reveal')).toHaveCount(0)
  await expect(page.locator('#over .cats')).not.toHaveClass(/away/)
  await expect(page.locator('#contact .bird')).not.toHaveClass(/away/)
  await expect(page.locator('#contact .call')).not.toHaveClass(/waits/)
})

test('without JavaScript nothing is hidden', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false })
  const page = await context.newPage()
  await page.goto('/')
  await expect(page.locator('.dither-reveal')).toHaveCount(0)
  await expect(page.locator('#contact').getByRole('link', { name: 'Start je project' })).toBeVisible()
  await context.close()
})

test('the cats walk in and the swallow flies in when a visitor reaches them, and the call follows the swallow', async ({ page }) => {
  await openHome(page)
  const cats = page.locator('#over .cats')
  await expect(cats).toHaveClass(/away/)
  await cats.scrollIntoViewIfNeeded()
  await expect(cats).not.toHaveClass(/away/)
  await expect.poll(async () => (await cats.locator('canvas').first().boundingBox())!.x).toBeGreaterThanOrEqual(0)

  const bird = page.locator('#contact .bird')
  const call = page.locator('#contact .call')
  await expect(bird).toHaveClass(/away/)
  await expect(call).toHaveClass(/waits/)
  await page.locator('#contact .words').scrollIntoViewIfNeeded()
  await expect(bird).not.toHaveClass(/away/)
  await expect(call).not.toHaveClass(/waits/, { timeout: 3000 })
  await expect(call).toBeVisible()
})

test('without WebGL the page still reads from the opening to the foot', async ({ page }) => {
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...rest: unknown[]) {
      return kind.startsWith('webgl') ? null : (getContext as (...parts: unknown[]) => unknown).call(this, kind, ...rest)
    } as typeof getContext
  })
  await openHome(page)
  for (const section of ['#werk', '#open-source', '#ook-gemaakt', '#over', '#contact', '#nieuwsbrief']) {
    await page.locator(section).scrollIntoViewIfNeeded()
    await expect(page.locator(section).getByRole('heading', { level: 2 })).toBeVisible()
  }
  await expect(page.locator('#over canvas.ribbon')).toBeVisible()
  await expect(page.locator('footer .footer-meadow canvas').first()).toBeAttached()
})
