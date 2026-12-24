import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { expect, test } from '@playwright/test'
import type { APIRequestContext } from '@playwright/test'

const mailCatcher = 'http://localhost:8225'
const repository = fileURLToPath(new URL('../../..', import.meta.url))
const reader = `reader-${Date.now()}@example.test`
const subject = `Rehearsal ${Date.now()}`

function artisan(...command: string[]): string {
  return execFileSync('docker', [
    'compose', '--env-file', 'deploy/rehearsal.env', '-f', 'compose.production.yaml', '-f', 'compose.rehearsal.yaml',
    'exec', '-T', 'api', 'php', 'artisan', ...command,
  ], { cwd: repository, encoding: 'utf8' })
}

interface CaughtMail { ID: string, Subject: string, ReplyTo: { Address: string }[] }

async function mailsTo(request: APIRequestContext, address: string): Promise<CaughtMail[]> {
  const found = await request.get(`${mailCatcher}/api/v1/search`, { params: { query: `to:${address}` } })
  return (await found.json()).messages
}

async function newestMailTo(request: APIRequestContext, address: string, withSubject: RegExp) {
  await expect.poll(async () => (await mailsTo(request, address))[0]?.Subject ?? '', { timeout: 100_000 }).toMatch(withSubject)
  const id = (await mailsTo(request, address))[0]?.ID
  const mail = await (await request.get(`${mailCatcher}/api/v1/message/${id}`)).json()
  const headers = await (await request.get(`${mailCatcher}/api/v1/message/${id}/headers`)).json()
  return { html: mail.HTML as string, replyTo: mail.ReplyTo?.[0]?.Address as string, headers: headers as Record<string, string[]> }
}

test('L1: signup, confirm, passkey, letter with a picture, one-click unsubscribe, on the release as it ships', async ({ page, request }) => {
  await test.step('a reader signs up and confirms', async () => {
    await page.goto('/')
    await page.locator('#signup-email').fill(reader)
    await page.locator('form.signup-field button').click()
    await expect(page.locator('#signup-notice')).toContainText('Bedankt!')
    const mail = await newestMailTo(request, reader, /Bevestig je adres/)
    expect(mail.replyTo).toBe('antwoord@example.test')
    await page.goto(mail.html.match(/href="([^"]*newsletter\/verify[^"]*)"/)?.[1] ?? '')
    await page.getByRole('button', { name: 'Bevestig mijn adres' }).click()
    await expect(page.getByRole('heading', { name: 'Je bent aangemeld.' })).toBeVisible()
  })

  await test.step('the admin enrolls a passkey, signs out and signs in with it', async () => {
    const browser = await page.context().newCDPSession(page)
    await browser.send('WebAuthn.enable')
    await browser.send('WebAuthn.addVirtualAuthenticator', {
      options: { protocol: 'ctap2', transport: 'internal', hasResidentKey: true, hasUserVerification: true, isUserVerified: true, automaticPresenceSimulation: true },
    })
    const link = artisan('admin:enroll-passkey', 'admin@example.test').match(/http\S+/)?.[0] ?? ''
    await page.goto(link)
    await page.getByRole('button', { name: 'Start passkey enrollment' }).click()
    await expect(page.getByText('Passkey registered.')).toBeVisible()
    await page.getByRole('link', { name: 'Go to admin' }).click()
    await page.getByRole('button', { name: 'Log out' }).click()
    await expect(page).toHaveURL(/admin\/login/)
    await page.getByRole('button', { name: 'Sign in with passkey' }).click()
    await expect(page.getByRole('link', { name: '+ New email' })).toBeVisible()
  })

  await test.step('the admin writes a letter with a picture, tests it and sends it', async () => {
    page.on('dialog', dialog => dialog.accept())
    await page.getByRole('link', { name: '+ New email' }).click()
    await page.getByPlaceholder('Subject').fill(subject)
    await page.getByRole('button', { name: '+ Add block' }).click()
    await page.getByRole('button', { name: /image/i }).first().click()
    await page.locator('input[type=file]').setInputFiles(`${repository}/frontend/public/brand/logo.png`)
    await expect(page.locator('img').first()).toBeVisible()
    await page.getByPlaceholder(/alt/i).first().fill('The logo')
    await page.getByRole('button', { name: 'Save draft' }).click()
    await expect(page.getByText('Saved.')).toBeVisible()
    await page.getByRole('button', { name: 'Send test to me' }).click()
    await newestMailTo(request, 'admin@example.test', new RegExp(subject))

    await page.getByRole('button', { name: 'Send to all' }).click()
    await expect(page.locator('[data-delivery="accepted"]')).toContainText(/[1-9]/, { timeout: 100_000 })
    await expect(page.locator('[data-delivery="pending"]')).toContainText('0')
  })

  await test.step('the letter shows its pictures to anyone and unsubscribes in one click', async () => {
    const letter = await newestMailTo(request, reader, new RegExp(subject))
    const pictures = [...letter.html.matchAll(/<img[^>]*src="([^"]+)"/g)].map(found => found[1] ?? '')
    expect(pictures).toHaveLength(2)
    for (const picture of pictures) {
      const answer = await request.get(picture)
      expect(answer.headers()['content-type'], picture).toContain('image/png')
    }

    expect(letter.headers['List-Unsubscribe-Post']).toEqual(['List-Unsubscribe=One-Click'])
    const oneClick = letter.headers['List-Unsubscribe']?.[0]?.replace(/[<>]/g, '') ?? ''
    expect((await request.post(oneClick, { form: { 'List-Unsubscribe': 'One-Click' } })).status()).toBe(200)
    expect(await mailsTo(request, reader)).toHaveLength(2)
  })

  await test.step('a visitor gets no further than the sign-in, and too many signups are stopped', async () => {
    expect((await request.get('/api/admin/emails')).status()).toBe(401)
    const statuses: number[] = []
    for (let attempt = 0; attempt < 7; attempt++) {
      statuses.push((await request.post('/api/newsletter/subscribe', { data: { email: `flood-${attempt}@example.test` } })).status())
    }
    expect(statuses).toContain(429)
  })
})
