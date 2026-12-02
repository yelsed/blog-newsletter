import { menuSettings } from '~/config/menu'
import { fitCanvas } from '~/lib/field/canvas'

/**
 * The vine of the menu, on the grid of the plants: a swaying stem with leaves on alternate sides and a bloom at the
 * growing tip. Each leaf unfolds as the tip passes it.
 */
export const vineTones = ['stem-light', 'stem-dark', 'leaf-light', 'leaf-dark', 'bloom-light', 'bloom-dark', 'heart', 'rim'] as const
export type VineTone = (typeof vineTones)[number]
export interface VineCell {
  /** How far along the vine, and how far across it, in cells. */
  along: number
  across: number
  tone: VineTone
}

/** The cells of a vine that has grown `grown` cells along a canvas of `length` cells. The same numbers give the same vine. */
export function vineCells(grown: number, length: number): VineCell[] {
  const { stemAt, tipRoom, shortest, sway, leaf } = menuSettings.vine
  const reach = Math.min(length - tipRoom, Math.floor(grown))
  if (reach < shortest) return []
  const painted = new Map<string, VineCell>()
  const put = (along: number, across: number, tone: VineTone) => painted.set(`${along} ${across}`, { along, across, tone })
  const swayAt = (along: number) => stemAt + Math.round(Math.sin(along / sway.length) * sway.reach)
  for (let along = 0; along < reach; along++) {
    const stem = swayAt(along)
    put(along, stem, 'stem-light')
    put(along, stem + 1, 'stem-dark')
    if (along % leaf.every !== leaf.at) continue
    const side = Math.floor(along / leaf.every) % 2 ? 1 : -1
    const size = Math.min(leaf.largest, Math.floor((reach - along) / 2))
    for (let step = 1; step <= size; step++) {
      const across = stem + (side > 0 ? 1 : 0) + side * step
      put(along + step - 1, across, 'leaf-light')
      put(along + step, across, step === size ? 'leaf-dark' : 'leaf-light')
      if (step > 1) put(along + step + 1, across, 'leaf-dark')
    }
  }
  const tip = swayAt(reach)
  for (let along = -2; along <= 2; along++) {
    for (let across = -2; across <= 2; across++) {
      const away = Math.abs(along) + Math.abs(across)
      if (away > 2) continue
      put(reach + along, tip + across, away === 0 ? 'heart' : away > 1 ? 'bloom-dark' : 'bloom-light')
    }
  }
  // A dark rim around everything, so the vine reads over the bar, the sky and the trees alike.
  const rim: VineCell[] = []
  for (const { along, across } of painted.values()) {
    for (const [aside, beside] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      if (!painted.has(`${along + aside} ${across + beside}`)) rim.push({ along: along + aside, across: across + beside, tone: 'rim' })
    }
  }
  return [...rim, ...painted.values()]
}

/** The tones of the vine, read from the design tokens of the theme. */
export function readVineTones(readToken: (token: string) => string): Record<VineTone, string> {
  const read = (token: string) => readToken(token).trim()
  return {
    'stem-light': read('--vine-stem-light'),
    'stem-dark': read('--vine-stem-dark'),
    'leaf-light': read('--vine-leaf-light'),
    'leaf-dark': read('--vine-leaf-dark'),
    'bloom-light': read('--bloom-orange-light'),
    'bloom-dark': read('--bloom-orange-dark'),
    'heart': read('--heart-light'),
    'rim': read('--ink'),
  }
}

/** Paints the vine along its canvas, or down it when `upright`. */
export function paintVine(canvas: HTMLCanvasElement, grown: number, upright: boolean, length: number, pitch: number, tones: Record<VineTone, string>) {
  const thick = menuSettings.vine.cells
  if (!fitCanvas(canvas, upright ? thick : length, upright ? length : thick, pitch)) return
  const context = canvas.getContext('2d')
  if (!context) return
  context.clearRect(0, 0, canvas.width, canvas.height)
  for (const { along, across, tone } of vineCells(grown, length)) {
    context.fillStyle = tones[tone]
    if (upright) context.fillRect(across, along, 1, 1)
    else context.fillRect(along, across, 1, 1)
  }
}
