import type { Endpoint } from '~/lib/request/route'
import { Refusal, send } from '~/lib/request/transport'

/** The statuses the server gives for input it refuses, and for too many calls in a short time. */
const refusedInput = 422
const tooManyCalls = 429

interface Outcome<Answer> {
  /** The sentence said when the call is accepted, or how to make it from the answer. */
  saying?: string | ((answer: Answer) => string)
  /** What happens with the answer. */
  then?: (answer: Answer) => void
  /** The screen's own sentence for a refusal with this status, such as a link that is not known. */
  refusals?: Record<number, string>
}

/**
 * Our client for the API, for one part of a screen: the call, whether it is under way, and what to say afterwards.
 * It knows no product: the endpoints come in as data, and the special sentences come from the screen.
 */
export function Reyuest() {
  const config = useRuntimeConfig()
  const { locale, t: translate } = useI18n()
  const busy = ref(false)
  /** What went wrong, in the language of the screen, or nothing. */
  const failure = ref('')
  /** What was said after the last call that was accepted, or nothing. */
  const said = ref('')

  function sentenceFor(error: unknown, refusals: Record<number, string> = {}): string {
    if (!(error instanceof Refusal)) throw error
    if (refusals[error.status]) return refusals[error.status]!
    // What was sent and refused comes back in the words of the server, which answers in the language that was asked
    // for. Everything else has no words fit for a visitor, so ours are used: a server that is down or out of reach,
    // and the refusals of the framework itself, which come in English only.
    if (error.status === refusedInput) return Object.values(error.fields).flat()[0] ?? (error.message || translate('request.failed'))
    if (error.status === tooManyCalls) return translate('request.too_many')
    return translate(error.status === 0 ? 'request.no_connection' : 'request.failed')
  }

  async function run<Body, Answer>(endpoint: Endpoint<Body, Answer>, body: Body, { saying, then, refusals }: Outcome<Answer> = {}): Promise<Answer | undefined> {
    // One call at a time: a second press while the first is under way does nothing.
    if (busy.value) return undefined
    busy.value = true
    failure.value = said.value = ''
    try {
      const answer = await send(endpoint, body, { base: config.public.apiBase as string, language: locale.value })
      said.value = (typeof saying === 'function' ? saying(answer) : saying) ?? ''
      then?.(answer)
      return answer
    }
    catch (error) {
      failure.value = sentenceFor(error, refusals)
      return undefined
    }
    finally {
      busy.value = false
    }
  }

  function clear() {
    failure.value = said.value = ''
  }

  return {
    busy,
    failure,
    said,
    clear,
    get: <Answer>(endpoint: Endpoint<undefined, Answer>, outcome?: Outcome<Answer>) => run(endpoint, undefined, outcome),
    post: run,
    put: run,
    delete: <Answer>(endpoint: Endpoint<undefined, Answer>, outcome?: Outcome<Answer>) => run(endpoint, undefined, outcome),
  }
}
