import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { contact, meadowPlants, meadowSettings } from '~/config/contact'
import { menuLinks } from '~/config/menu'
import english from '~/i18n/locales/en.json'
import dutch from '~/i18n/locales/nl.json'
import { newsletter } from '~/lib/request/endpoints/newsletter'
import { route } from '~/lib/request/route'
import { Refusal, send } from '~/lib/request/transport'

const root = fileURLToPath(new URL('../..', import.meta.url))
const destination = { base: 'https://example.test/api', language: 'nl' }
const answerWith = (status: number, body: string, type = 'application/json') => new Response(body, { status, headers: { 'Content-Type': type } })

function sourceFilesIn(folder: string): string[] {
  return readdirSync(join(root, folder), { withFileTypes: true }).flatMap((entry) => {
    const path = join(folder, entry.name)
    if (entry.isDirectory()) return sourceFilesIn(path)
    return /\.(vue|ts)$/.test(entry.name) ? [path] : []
  })
}

describe('the one way to the API', () => {
  // The admin screens still call through this older helper. They move onto Reyuest in their own task.
  const writtenBeforeReyuest = ['composables/useApi.ts']
  const transport = 'lib/request/transport.ts'
  const sources = ['components', 'composables', 'layouts', 'lib', 'middleware', 'pages', 'plugins']
    .filter(folder => { try { return readdirSync(join(root, folder)).length > 0 } catch { return false } })
    .flatMap(sourceFilesIn)
    .filter(file => !writtenBeforeReyuest.includes(file))

  it('reads the source of the site', () => {
    expect(sources).toContain('components/NewsletterForm.vue')
    expect(sources).toContain(transport)
  })

  it('has no fetch outside the transport', () => {
    const strays = sources.filter(file => file !== transport && /(?<![\w.])\$?fetch\s*[(<]/.test(readFileSync(join(root, file), 'utf8')))
    expect(strays).toEqual([])
  })

  it('lets only Reyuest use the transport', () => {
    const users = sources.filter(file => file !== transport && /request\/transport['"]/.test(readFileSync(join(root, file), 'utf8')))
    expect(users).toEqual(['composables/reyuest.ts'])
  })
})

describe('an endpoint', () => {
  it('is data: a method, a path and whether a body travels', () => {
    expect(route.get('/health')).toMatchObject({ method: 'GET', path: '/health', sendsBody: false })
    expect(newsletter.subscribe).toMatchObject({ method: 'POST', path: '/newsletter/subscribe', sendsBody: true, answers: 'json' })
  })

  it('puts the parts of a newsletter link in its path, escaped', () => {
    expect(newsletter.confirm('a/b?c')).toMatchObject({ method: 'POST', path: '/newsletter/verify/a%2Fb%3Fc' })
    expect(newsletter.unsubscribe('12', 'f00d')).toMatchObject({ method: 'POST', path: '/newsletter/unsubscribe/12/f00d', sendsBody: true })
  })
})

describe('the transport', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('sends a body as JSON in the language of the visitor, after asking for the cookie against forgery', async () => {
    const calls: [string, RequestInit][] = []
    vi.stubGlobal('fetch', vi.fn(async (address: string, options: RequestInit) => {
      calls.push([address, options])
      return address.endsWith('/sanctum/csrf-cookie') ? new Response(null, { status: 204 }) : answerWith(201, '{"message":"Aangemeld."}')
    }))
    await expect(send(newsletter.subscribe, { email: 'lezer@voorbeeld.nl' }, destination)).resolves.toEqual({ message: 'Aangemeld.' })
    expect(calls.map(call => call[0])).toEqual(['https://example.test/sanctum/csrf-cookie', 'https://example.test/api/newsletter/subscribe'])
    const [, sent] = calls[1]!
    expect(sent.method).toBe('POST')
    expect(sent.body).toBe('{"email":"lezer@voorbeeld.nl"}')
    expect(sent.headers).toMatchObject({ 'Accept-Language': 'nl', 'Content-Type': 'application/json', 'Accept': 'application/json' })
  })

  it('reads without a body and without the cookie', async () => {
    const asked = vi.fn(async () => answerWith(200, '{"status":"ok"}'))
    vi.stubGlobal('fetch', asked)
    await expect(send(route.get<{ status: string }>('/health'), undefined, destination)).resolves.toEqual({ status: 'ok' })
    expect(asked).toHaveBeenCalledTimes(1)
  })

  it('gives a refusal the words of the server and what it said about each field', async () => {
    vi.stubGlobal('fetch', vi.fn(async (address: string) => address.endsWith('csrf-cookie')
      ? new Response(null, { status: 204 })
      : answerWith(422, '{"message":"De gegevens kloppen niet.","errors":{"email":["Dit adres is al aangemeld."]}}')))
    const refusal = await send(newsletter.subscribe, { email: 'lezer@voorbeeld.nl' }, destination).catch(error => error)
    expect(refusal).toBeInstanceOf(Refusal)
    expect(refusal).toMatchObject({ status: 422, refused: true, message: 'De gegevens kloppen niet.', fields: { email: ['Dit adres is al aangemeld.'] } })
  })

  it('gives a server that is down no words of its own', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => answerWith(502, '<h1>502 Bad Gateway</h1>', 'text/html')))
    const refusal = await send(newsletter.subscribe, { email: 'lezer@voorbeeld.nl' }, destination).catch(error => error)
    expect(refusal).toMatchObject({ status: 502, refused: false, message: '' })
  })

  it('says with status 0 that no answer came at all', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('Failed to fetch') }))
    const refusal = await send(newsletter.subscribe, { email: 'lezer@voorbeeld.nl' }, destination).catch(error => error)
    expect(refusal).toMatchObject({ status: 0, refused: false })
  })
})

describe('contact and the footer', () => {
  it('have their links in the menu, which the footer repeats', () => {
    expect(menuLinks.some(link => 'section' in link && link.section === 'contact')).toBe(true)
  })

  it.each(Object.entries({ dutch, english }))('have a sentence for every state of the form and the copy button in %s', (name, messages) => {
    for (const key of ['email_label', 'submit', 'submitting', 'promise', 'empty', 'wrong', 'success'] as const) expect(messages.form[key], key).toBeTruthy()
    for (const key of ['failed', 'no_connection'] as const) expect(messages.request[key], key).toBeTruthy()
    for (const key of ['copy', 'copied', 'refused', 'call', 'subject'] as const) expect(messages.contact[key], key).toBeTruthy()
    expect(messages.footer.colophon).toContain('{year}')
  })

  it('give an address that is one', () => {
    expect(contact.address).toMatch(/^[^@\s]+@[^@\s]+\.[a-z]+$/)
  })

  it('stand every plant of the meadow inside it', () => {
    for (const plant of meadowPlants) {
      expect(plant.left).toBeGreaterThan(0)
      expect(plant.left).toBeLessThan(1)
      expect(plant.top).toBeGreaterThan(0)
      expect(plant.top).toBeLessThanOrEqual(1)
    }
    expect(meadowSettings.mostFromVisitor).toBeGreaterThan(0)
  })
})
