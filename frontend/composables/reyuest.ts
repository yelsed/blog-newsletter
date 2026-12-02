import type { Endpoint } from '~/lib/request/route'
import { Refusal, send } from '~/lib/request/transport'

interface Outcome<Answer> {
  /** The sentence said when the call is accepted. */
  saying?: string
  /** What happens with the answer. */
  then?: (answer: Answer) => void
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

  function sentenceFor(error: unknown): string {
    if (!(error instanceof Refusal)) throw error
    // A refusal comes in the words of the server, which answers in the language that was asked for. A server that is
    // down or out of reach has no words of its own, so ours are used.
    if (error.refused) return Object.values(error.fields).flat()[0] ?? (error.message || translate('request.failed'))
    return translate(error.status === 0 ? 'request.no_connection' : 'request.failed')
  }

  async function run<Body, Answer>(endpoint: Endpoint<Body, Answer>, body: Body, { saying, then }: Outcome<Answer> = {}): Promise<Answer | undefined> {
    // One call at a time: a second press while the first is under way does nothing.
    if (busy.value) return undefined
    busy.value = true
    failure.value = said.value = ''
    try {
      const answer = await send(endpoint, body, { base: config.public.apiBase as string, language: locale.value })
      said.value = saying ?? ''
      then?.(answer)
      return answer
    }
    catch (error) {
      failure.value = sentenceFor(error)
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
