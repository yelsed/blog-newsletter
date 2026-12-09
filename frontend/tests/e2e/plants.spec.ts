import { expect, test, type Page } from '@playwright/test'
import { PNG } from 'pngjs'

const field = (page: Page) => page.locator('[data-field-mode]')

// On a narrow window the flags stand in the folded menu, which stays open after a press on them.
async function switchLanguage(page: Page, name: string) {
  const flags = page.getByRole('button', { name })
  if (!(await flags.isVisible())) await page.locator('header .toggle').click()
  await flags.click()
}
const plantsOf = (page: Page, kind: 'planted' | 'letter' | 'grown') => page.locator(`.field-plants canvas[data-plant="${kind}"]`)
const scrollTo = (page: Page, top: number) => page.evaluate(to => window.scrollTo(0, to), top)

// The letter comes up a moment after the page; a test that plants waits for it, so it knows where the open grass is.
async function openHome(page: Page, address = '/') {
  await page.goto(address)
  await field(page).waitFor()
  await expect.poll(() => plantsOf(page, 'letter').count()).toBeGreaterThan(10)
  // The flowers come up one after another; the letter is there when no more are added.
  let counted = 0
  await expect.poll(async () => {
    const before = counted
    counted = await plantsOf(page, 'letter').count()
    return counted === before
  }, { intervals: [500] }).toBe(true)
}

// A spot of open grass in the window, low enough to stand on flat field: the first one found from the bottom up that
// keeps the room a plant keeps from every block of content, and from the letter, where a click recolors.
const openGrass = (page: Page) => page.evaluate(() => {
  const boxes = [...document.querySelectorAll<HTMLElement>('[data-field-block]')].flatMap((block) => {
    if (block.dataset.fieldBlock !== 'text') return [block.getBoundingClientRect()]
    const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT)
    const range = document.createRange()
    const lines: DOMRect[] = []
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      range.selectNodeContents(node)
      lines.push(...range.getClientRects())
    }
    return lines
  })
  const flowers = [...document.querySelectorAll('.field-plants canvas[data-plant="letter"]')].map(flower => flower.getBoundingClientRect())
  const sky = document.querySelector('.home-field .sky')!.getBoundingClientRect().bottom
  for (let y = window.innerHeight - 60; y > sky + 170; y -= 10) {
    for (let x = 30; x < window.innerWidth - 30; x += 20) {
      if (boxes.some(box => x + 30 > box.left && x - 30 < box.right && y + 8 > box.top && y - 76 < box.bottom)) continue
      if (flowers.some(flower => x > flower.left - 70 && x < flower.right + 70 && y > flower.top - 70 && y < flower.bottom + 120)) continue
      return { x, y }
    }
  }
  throw new Error('no open grass on flat field in this window')
})

// How many plants a visitor planted, or that came up by themselves, stand with their foot in content: inside a card
// or a picture, or on a line of a block of text.
const standingThroughContent = (page: Page) => page.evaluate(() => {
  const boxes = [...document.querySelectorAll<HTMLElement>('[data-field-block]')].flatMap((block) => {
    if (block.dataset.fieldBlock !== 'text') return [block.getBoundingClientRect()]
    const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT)
    const range = document.createRange()
    const lines: DOMRect[] = []
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      range.selectNodeContents(node)
      lines.push(...range.getClientRects())
    }
    return lines
  })
  return [...document.querySelectorAll<HTMLElement>('.field-plants canvas:not([data-plant="letter"])')].filter((canvas) => {
    const left = canvas.offsetLeft + canvas.offsetWidth / 2
    const top = canvas.offsetTop + canvas.offsetHeight - window.scrollY
    return boxes.some(box => left > box.left && left < box.right && top > box.top && top < box.bottom)
  }).length
})

const isPainted = (page: Page, kind: 'planted' | 'letter') => plantsOf(page, kind).last().evaluate((canvas: HTMLCanvasElement) =>
  canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data.some((value, index) => index % 4 === 3 && value > 0))

async function differingPixels(page: Page, clip: { x: number, y: number, width: number, height: number }, change: () => Promise<void>) {
  const before = PNG.sync.read(await page.screenshot({ clip }))
  await change()
  const count = async () => {
    const after = PNG.sync.read(await page.screenshot({ clip }))
    let differing = 0
    for (let start = 0; start < before.data.length; start += 4) if (before.data[start] !== after.data[start] || before.data[start + 1] !== after.data[start + 1]) differing++
    return differing
  }
  return count
}

test('the hint tells a visitor that the field can be planted', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.opening .hint')).toHaveText('Sleep de zon langs de lucht. Klik in het veld en er groeit iets.')
})

test('a click in the open grass leaves a flower there', async ({ page }) => {
  await openHome(page)
  const spot = await openGrass(page)
  await page.mouse.click(spot.x, spot.y)
  await expect(plantsOf(page, 'planted')).toHaveCount(1)
  await expect.poll(() => isPainted(page, 'planted')).toBe(true)
  // The spot is where its foot stands, on the grid of the field. Measured in the page: near the horizon the roller tips the flower back.
  const foot = await plantsOf(page, 'planted').evaluate((canvas: HTMLElement) => ({ x: canvas.offsetLeft + canvas.offsetWidth / 2, y: canvas.offsetTop + canvas.offsetHeight }))
  expect(Math.abs(foot.x - spot.x)).toBeLessThan(4)
  expect(Math.abs(foot.y - spot.y)).toBeLessThan(4)
})

test('a click on text plants beside it, never through it', async ({ page }) => {
  await openHome(page)
  const hint = (await page.locator('.opening .hint').boundingBox())!
  await page.mouse.click(hint.x + 10, hint.y + hint.height / 2)
  await expect(plantsOf(page, 'planted')).toHaveCount(1)
  expect(await standingThroughContent(page)).toBe(0)
})

test('nothing is planted from the sky, a link or the signup form', async ({ page }) => {
  await openHome(page)
  await page.mouse.click(30, 60)
  await page.locator('header .brand-logo').click()
  await page.locator('#nieuwsbrief input[type="email"]').click()
  await expect(plantsOf(page, 'planted')).toHaveCount(0)
})

test('the y of the logo comes up in flowers, clear of the text and inside the window', async ({ page }) => {
  await openHome(page)
  await expect.poll(() => isPainted(page, 'letter')).toBe(true)
  const viewport = page.viewportSize()!
  const flowers = await plantsOf(page, 'letter').evaluateAll(canvases => canvases.map(canvas => canvas.getBoundingClientRect().toJSON()))
  const lines = await page.locator('[data-field-block]').evaluateAll(elements => elements.flatMap((element) => {
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
    const range = document.createRange()
    const boxes = []
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      range.selectNodeContents(node)
      boxes.push(...[...range.getClientRects()].map(line => line.toJSON()))
    }
    return boxes
  }))
  const horizon = (await page.locator('.home-field .sky').boundingBox())!.height
  for (const flower of flowers) {
    const foot = { x: flower.left + flower.width / 2, y: flower.bottom }
    expect(foot.x).toBeGreaterThan(0)
    expect(foot.x).toBeLessThan(viewport.width)
    expect(foot.y).toBeGreaterThan(horizon)
    expect(foot.y).toBeLessThan(viewport.height)
    for (const line of lines) expect(foot.x > line.left && foot.x < line.right && foot.y > line.top && foot.y < line.bottom).toBe(false)
  }
})

test('the same letter comes up on every visit', async ({ page }) => {
  await openHome(page)
  const places = () => plantsOf(page, 'letter').evaluateAll((canvases: HTMLElement[]) => canvases.map(canvas => `${canvas.style.left} ${canvas.style.top}`).sort())
  await expect.poll(async () => (await places()).length).toBeGreaterThan(20)
  const first = await places()
  await openHome(page)
  await expect.poll(async () => (await places()).length).toBe(first.length)
  expect(await places()).toEqual(first)
})

test('a click on the letter gives it another color and plants nothing', async ({ page }) => {
  await openHome(page)
  await expect.poll(() => isPainted(page, 'letter')).toBe(true)
  const flower = plantsOf(page, 'letter').first()
  const picture = () => flower.evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL())
  const before = await picture()
  const box = (await flower.boundingBox())!
  await page.mouse.click(box.x + box.width + 6, box.y + box.height + 6)
  await expect.poll(picture).not.toBe(before)
  await expect(plantsOf(page, 'planted')).toHaveCount(0)
})

test('content tips back over the horizon as it scrolls up, and lies flat again at the top', async ({ page }) => {
  await openHome(page)
  const rides = () => page.locator('[data-field-block]').evaluateAll((blocks: HTMLElement[]) => blocks.map(block => block.style.opacity === '0' ? 'gone' : block.style.transform.includes('rotateX') ? 'tipped' : 'flat'))
  expect(new Set(await rides())).toEqual(new Set(['flat']))
  const hello = (await page.locator('.opening .hello').boundingBox())!
  await scrollTo(page, hello.y - 200)
  await expect.poll(async () => (await rides())[0]).toBe('tipped')
  await scrollTo(page, hello.y + 200)
  await expect.poll(async () => (await rides())[0]).toBe('gone')
  await scrollTo(page, 0)
  await expect.poll(async () => new Set(await rides())).toEqual(new Set(['flat']))
})

test('a flower stands up under the pointer, but not while it is on the roller', async ({ page }) => {
  await openHome(page)
  const spot = await openGrass(page)
  await page.mouse.click(spot.x, spot.y)
  const flower = plantsOf(page, 'planted')
  await expect.poll(() => isPainted(page, 'planted')).toBe(true)
  const scale = () => flower.evaluate((canvas: HTMLElement) => canvas.style.scale)
  await page.mouse.move(spot.x + 4, spot.y - 40)
  await expect.poll(async () => Number(await scale())).toBeGreaterThan(1)
  await page.mouse.move(spot.x + 300, spot.y)
  await expect.poll(scale).toBe('')

  await scrollTo(page, spot.y - 200)
  // On the roller it is tipped back, or already over the edge.
  await expect.poll(() => flower.evaluate((canvas: HTMLElement) => canvas.style.transform.includes('rotateX') || canvas.style.opacity === '0')).toBe(true)
  const riding = (await flower.boundingBox())!
  await page.mouse.move(riding.x + riding.width / 2, riding.y + riding.height / 2)
  await page.mouse.move(riding.x + riding.width / 2 + 2, riding.y + riding.height / 2 + 2)
  await page.waitForTimeout(200)
  expect(await scale()).toBe('')
})

test('with reduced motion the horizon stays flat and plants stand there at once', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await openHome(page)
  expect(await isPainted(page, 'letter')).toBe(true)
  const spot = await openGrass(page)
  await page.mouse.click(spot.x, spot.y)
  await expect(plantsOf(page, 'planted')).toHaveCount(1)
  expect(await isPainted(page, 'planted')).toBe(true)
  await page.mouse.move(spot.x + 4, spot.y - 40)
  await scrollTo(page, 150)
  await page.waitForTimeout(300)
  const moved = await page.locator('[data-field-block]').evaluateAll((blocks: HTMLElement[]) => blocks.filter(block => block.style.transform || block.style.opacity).length)
  expect(moved).toBe(0)
  expect(await plantsOf(page, 'planted').evaluate((canvas: HTMLElement) => canvas.style.scale)).toBe('')
  await expect(plantsOf(page, 'grown')).toHaveCount(0)
})

test('the still field can be planted too', async ({ page }) => {
  await openHome(page, '/?veld=stil')
  const spot = await openGrass(page)
  await page.mouse.click(spot.x, spot.y)
  await expect(plantsOf(page, 'planted')).toHaveCount(1)
  await expect.poll(() => isPainted(page, 'planted')).toBe(true)
})

test('a flower throws a shadow on the ground, away from the sun', async ({ page }) => {
  // The clouds stand still with reduced motion, so the only thing that changes the ground is the shadow.
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await openHome(page)
  const spot = await openGrass(page)
  const sunBox = (await page.getByRole('button', { name: /^De zon\./ }).boundingBox())!
  // The shadow falls toward the visitor and to the side the sun is not on.
  const away = sunBox.x > page.viewportSize()!.width / 2 ? -1 : 1
  const beside = { x: away < 0 ? 0 : spot.x + 2, y: spot.y + 2, width: away < 0 ? spot.x - 2 : 60, height: 40 }
  const differing = await differingPixels(page, beside, () => page.mouse.click(spot.x, spot.y))
  await expect.poll(differing).toBeGreaterThan(8)
})

test('the title throws a shadow on the ground', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await openHome(page)
  const title = (await page.locator('#opening-title').boundingBox())!
  const differing = await differingPixels(page, { x: title.x, y: title.y, width: title.width, height: title.height }, async () => {
    // Without anything that casts, the shadows are gone once the page is measured again; another language and back measures it.
    await page.evaluate(() => document.querySelectorAll('.opening [data-cast]').forEach(element => element.removeAttribute('data-cast')))
    await switchLanguage(page, 'Switch to English')
    await expect(page.locator('html')).toHaveAttribute('lang', /^en/)
    await switchLanguage(page, 'Schakel naar Nederlands')
    await expect(page.locator('#opening-title')).toHaveText('Ik bouw voor het web.')
  })
  await expect.poll(differing).toBeGreaterThan(30)
})

test('a heading that has gone over the horizon can still be reached', async ({ page }) => {
  await openHome(page)
  const hello = (await page.locator('.opening .hello').boundingBox())!
  await scrollTo(page, hello.y + 300)
  // It takes no presses meant for the grass it lies under. Both are read in one look: the page is measured again now
  // and then, which lifts a block off the roller for a moment before the next drawing lays it back.
  await expect.poll(() => page.locator('#opening-title').evaluate((title: HTMLElement) => `${title.style.opacity} ${title.style.pointerEvents}`)).toBe('0 none')
  // Unseen, not hidden: a screen reader and a search in the page still find it.
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Ik bouw voor het web.')
})

test('a new flower has its own size from the first moment, so its shadow never starts too large', async ({ page }) => {
  await openHome(page)
  const spot = await openGrass(page)
  const size = await page.evaluate(([left, top]) => {
    document.elementFromPoint(left!, top!)!.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: left, clientY: top }))
    const canvas = document.querySelector<HTMLCanvasElement>('.field-plants canvas[data-plant="planted"]')!
    return [canvas.width, canvas.height]
  }, [spot.x, spot.y])
  expect(size).toEqual([17, 30])
})

test('the field grows by itself while the letter stands in the window', async ({ page }) => {
  // On a wide window: the opening of a narrow one is filled by the letter and the text, with no open grass left between them.
  await page.setViewportSize({ width: 1280, height: 800 })
  await openHome(page)
  await expect.poll(() => plantsOf(page, 'grown').count(), { timeout: 30_000 }).toBeGreaterThan(0)
})

test('a flower that leans to the pointer lets go when it scrolls onto the roller', async ({ page }) => {
  await openHome(page)
  const spot = await openGrass(page)
  await page.mouse.click(spot.x, spot.y)
  const flower = plantsOf(page, 'planted')
  await expect.poll(() => isPainted(page, 'planted')).toBe(true)
  await page.mouse.move(spot.x + 4, spot.y - 40)
  await expect.poll(async () => Number(await flower.evaluate((canvas: HTMLElement) => canvas.style.scale))).toBeGreaterThan(1)
  // Scrolled without moving the pointer.
  await scrollTo(page, spot.y - 200)
  await expect.poll(() => flower.evaluate((canvas: HTMLElement) => canvas.style.transform.includes('rotateX') || canvas.style.opacity === '0')).toBe(true)
  expect(await flower.evaluate((canvas: HTMLElement) => canvas.style.scale)).toBe('')
})

test('a double click that selects a word plants nothing', async ({ page }) => {
  await openHome(page)
  const pitch = (await page.locator('.opening .pitch').boundingBox())!
  await page.mouse.dblclick(pitch.x + 40, pitch.y + 10)
  expect(await page.evaluate(() => String(getSelection()))).not.toBe('')
  await page.waitForTimeout(600)
  await expect(plantsOf(page, 'planted')).toHaveCount(0)
})

test('after the window is turned no plant stands through the content', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await openHome(page)
  const hint = (await page.locator('.opening .hint').boundingBox())!
  for (const across of [-60, -200, -420]) await page.mouse.click(hint.x + across, hint.y + hint.height / 2)
  await expect.poll(() => plantsOf(page, 'planted').count()).toBeGreaterThan(0)
  await page.setViewportSize({ width: 390, height: 844 })
  await expect.poll(() => standingThroughContent(page)).toBe(0)
  // The letter was laid out for a wide window; it is placed again for the narrow one, inside it.
  await expect.poll(() => plantsOf(page, 'letter').evaluateAll((flowers: HTMLElement[]) => flowers.length > 10 && flowers.every(flower => flower.offsetLeft >= 0 && flower.offsetLeft + flower.offsetWidth <= 390))).toBe(true)
})

test('a click beside the title, in the grass its block spans, plants there', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await openHome(page)
  const pitch = (await page.locator('.opening .pitch').boundingBox())!
  // Right of the short lines under the title: inside the width of the block, clear of its words.
  const spot = { x: pitch.x + pitch.width + 120, y: pitch.y + pitch.height }
  await page.mouse.click(spot.x, spot.y)
  await expect(plantsOf(page, 'planted')).toHaveCount(1)
  const foot = await plantsOf(page, 'planted').evaluate((canvas: HTMLElement) => ({ x: canvas.offsetLeft + canvas.offsetWidth / 2, y: canvas.offsetTop + canvas.offsetHeight }))
  expect(Math.abs(foot.x - spot.x)).toBeLessThan(4)
  expect(Math.abs(foot.y - spot.y)).toBeLessThan(4)
})

test('a double click in the open grass leaves one flower', async ({ page }) => {
  await openHome(page)
  const spot = await openGrass(page)
  await page.mouse.dblclick(spot.x, spot.y)
  await page.waitForTimeout(400)
  await expect(plantsOf(page, 'planted')).toHaveCount(1)
})

test('the letter keeps the color a visitor gave it when it is placed again', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await openHome(page)
  await expect.poll(() => isPainted(page, 'letter')).toBe(true)
  // Pink is the second bloom the letter walks through.
  const pinkFlowers = () => plantsOf(page, 'letter').evaluateAll((flowers: HTMLCanvasElement[]) => flowers.filter((flower) => {
    const pixels = flower.getContext('2d')!.getImageData(0, 0, flower.width, flower.height).data
    for (let start = 0; start < pixels.length; start += 4) if (pixels[start] === 238 && pixels[start + 1] === 118 && pixels[start + 2] === 172) return true
    return false
  }).length)
  const box = (await plantsOf(page, 'letter').first().boundingBox())!
  await page.mouse.click(box.x + box.width + 6, box.y + box.height + 6)
  await expect.poll(async () => await pinkFlowers() === await plantsOf(page, 'letter').count()).toBe(true)
  await page.setViewportSize({ width: 390, height: 844 })
  await expect.poll(() => plantsOf(page, 'letter').evaluateAll((flowers: HTMLElement[]) => flowers.length > 10 && flowers.every(flower => flower.offsetLeft + flower.offsetWidth <= 390))).toBe(true)
  await expect.poll(async () => await pinkFlowers() === await plantsOf(page, 'letter').count()).toBe(true)
})

test('a slow double click on a word takes back the flower its first click planted', async ({ page }) => {
  await openHome(page)
  const hint = (await page.locator('.opening .hint').boundingBox())!
  const spot = { x: hint.x + 10, y: hint.y + hint.height / 2 }
  await page.mouse.click(spot.x, spot.y)
  await expect(plantsOf(page, 'planted')).toHaveCount(1)
  // The second click of the pair, as the browser reports it once the first has already planted.
  await page.mouse.down({ clickCount: 2 })
  await page.mouse.up({ clickCount: 2 })
  await expect(plantsOf(page, 'planted')).toHaveCount(0)
})
