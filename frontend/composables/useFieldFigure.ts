import type { InjectionKey, Ref } from 'vue'
import type { BloomName } from '~/config/plants'
import type { StatusFigureShape } from '~/lib/field/figures'

/** What the flowers of the opening write instead of the y of the logo, and in which bloom. */
export interface FieldFigure {
  shape: StatusFigureShape
  bloom: BloomName
}

const fieldFigureKey: InjectionKey<Ref<FieldFigure | undefined>> = Symbol('fieldFigure')

/** For the field: holds the figure a part standing in it asks for. */
export function provideFieldFigure(): Ref<FieldFigure | undefined> {
  const figure = ref<FieldFigure>()
  provide(fieldFigureKey, figure)
  return figure
}

/** For a part standing in the field: set it to have the flowers write a figure; left empty they write the y of the logo. */
export function useFieldFigure(): Ref<FieldFigure | undefined> {
  return inject(fieldFigureKey, () => ref<FieldFigure>(), true)
}
