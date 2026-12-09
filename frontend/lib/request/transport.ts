import type { Endpoint } from './route'

/**
 * The one place the site talks to the API: the only `fetch`, the headers, reading the answer, and the shape of a
 * refusal. Only `Reyuest` uses it.
 */

/** A call that was not accepted. Status 0 means no answer came at all: no connection, or the server is out of reach. */
export class Refusal extends Error {
  constructor(
    /** The words of the server, when it had any. */
    message: string,
    readonly status: number,
    /** What the server said about each field that was sent. */
    readonly fields: Record<string, string[]> = {},
  ) {
    super(message)
    this.name = 'Refusal'
  }

  /** Whether the server refused what was sent, in its own words, as opposed to failing itself. */
  get refused(): boolean {
    return this.status >= 400 && this.status < 500
  }
}

export interface Destination {
  /** The base of the API, such as `https://example.test/api`. */
  base: string
  /** The language the server answers in. */
  language: string
}

const forgeryCookie = 'XSRF-TOKEN'

function readCookie(name: string): string | undefined {
  if (typeof document === 'undefined') return undefined
  const found = document.cookie.split('; ').find(cookie => cookie.startsWith(`${name}=`))
  return found ? decodeURIComponent(found.slice(name.length + 1)) : undefined
}

async function call(address: string, options: RequestInit): Promise<Response> {
  try {
    return await fetch(address, options)
  }
  catch {
    throw new Refusal('', 0)
  }
}

export async function send<Body, Answer>(endpoint: Endpoint<Body, Answer>, body: Body, { base, language }: Destination): Promise<Answer> {
  // A call that changes something carries the token of a cookie the server hands out first.
  if (endpoint.method !== 'GET') await call(`${base.replace(/\/api\/?$/, '')}/sanctum/csrf-cookie`, { credentials: 'include' })
  const token = readCookie(forgeryCookie)
  const response = await call(`${base}${endpoint.path}`, {
    method: endpoint.method,
    credentials: 'include',
    headers: {
      'Accept': 'application/json',
      'Accept-Language': language,
      ...(endpoint.sendsBody ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { 'X-XSRF-TOKEN': token } : {}),
    },
    body: endpoint.sendsBody ? JSON.stringify(body) : undefined,
  })
  if (!response.ok) {
    // A server that is down answers with a page, not with words of its own.
    const told: { message?: string, errors?: Record<string, string[]> } | null = await response.json().catch(() => null)
    throw new Refusal(told?.message ?? '', response.status, told?.errors ?? {})
  }
  if (endpoint.answers !== 'json') return undefined as Answer
  // An answer that says yes but is not what was promised, such as a page from a proxy, is a failure at our end.
  return await response.json().catch(() => {
    throw new Refusal('', response.status)
  }) as Answer
}
