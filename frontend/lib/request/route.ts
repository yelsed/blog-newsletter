/** How a call to the API is described: as data, so a screen never writes an address or a method by hand. */
export interface Endpoint<Body, Answer> {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE'
  /** The path after the base of the API. */
  path: string
  /** Whether a body travels with the call. */
  sendsBody: boolean
  /** What comes back when the call is accepted. */
  answers: 'json' | 'nothing'
  /** Only for the types: what is sent and what comes back. */
  readonly shape?: { body: Body, answer: Answer }
}

const describe = <Body, Answer>(method: Endpoint<Body, Answer>['method'], path: string, sendsBody: boolean): Endpoint<Body, Answer> =>
  ({ method, path, sendsBody, answers: 'json' })

export const route = {
  get: <Answer>(path: string) => describe<undefined, Answer>('GET', path, false),
  post: <Body, Answer>(path: string) => describe<Body, Answer>('POST', path, true),
  put: <Body, Answer>(path: string) => describe<Body, Answer>('PUT', path, true),
  delete: <Answer>(path: string) => describe<undefined, Answer>('DELETE', path, false),
}
