import type { InjectionKey } from 'vue'
import type { FieldDrawn } from '~/lib/field/engine'

type DrawnListener = (drawn: FieldDrawn) => void
const fieldDrawnKey: InjectionKey<(listener: DrawnListener) => () => void> = Symbol('fieldDrawn')

/** For the field: lets the parts standing in it hear each time it is drawn. Answers what the field calls with a drawing. */
export function provideFieldDrawn(): DrawnListener {
  const listeners = new Set<DrawnListener>()
  let latest: FieldDrawn | undefined
  provide(fieldDrawnKey, (listener) => {
    listeners.add(listener)
    if (latest) listener(latest)
    return () => listeners.delete(listener)
  })
  return (drawn) => {
    latest = drawn
    for (const listener of listeners) listener(drawn)
  }
}

/** For a part standing in the field: hears where the sun stands each time the field is drawn. Outside a field it hears nothing. */
export function useFieldDrawn(listener: DrawnListener) {
  const listen = inject(fieldDrawnKey, null)
  let stop: (() => void) | undefined
  onMounted(() => {
    stop = listen?.(listener)
  })
  onBeforeUnmount(() => stop?.())
}
