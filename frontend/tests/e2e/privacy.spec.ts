import { expect, test } from '@playwright/test'

const title = { name: 'Privacy', exact: true, level: 1 } as const

test('V1: the privacy page says what is kept, why, how long and how to remove it, with the business details', async ({ page }) => {
  await page.goto('/privacy')
  await expect(page.getByRole('heading', title)).toBeVisible()
  for (const part of ['Wie ik ben', 'De nieuwsbrief', 'Hoe lang ik het bewaar', 'Wie het nog meer ziet', 'Wat je kan vragen']) {
    await expect(page.getByRole('heading', { name: part })).toBeVisible()
  }
  await expect(page.getByText('42164539')).toBeVisible()
  await expect(page.getByText('verdwijnt het na 30 dagen')).toBeVisible()
  await expect(page.getByRole('link', { name: 'desley@yelsed.nl' })).toHaveAttribute('href', 'mailto:desley@yelsed.nl')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  if (process.env.SCREENSHOTS) await page.screenshot({ path: `${process.env.SCREENSHOTS}/privacy-${test.info().project.name}.png`, fullPage: true })
})

test('V2: the privacy page is there in English too', async ({ page }) => {
  await page.context().addCookies([{ name: 'i18n_locale', value: 'en', url: test.info().project.use.baseURL ?? '' }])
  await page.goto('/privacy')
  await expect(page.getByRole('heading', { name: 'How long I keep it' })).toBeVisible()
})

test('V3: the signup says how often mail comes and links the privacy page, and so does the footer', async ({ page }) => {
  await page.goto('/')
  const promise = page.locator('#signup-promise')
  await expect(promise).toContainText('hooguit twee brieven per maand')
  await expect(page.getByRole('navigation', { name: 'Onderaan' }).getByRole('link', { name: 'Privacy' })).toHaveAttribute('href', '/privacy')
  if (process.env.SCREENSHOTS) {
    await promise.scrollIntoViewIfNeeded()
    // The section comes in through the dither first.
    await page.waitForTimeout(2500)
    await page.screenshot({ path: `${process.env.SCREENSHOTS}/signup-${test.info().project.name}.png` })
  }
  await promise.getByRole('link').click()
  await expect(page.getByRole('heading', title)).toBeVisible()
})
