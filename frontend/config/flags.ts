import type { Rgb255 } from '~/types/color'

export const flagCodes = ['nl', 'en'] as const
export type FlagCode = (typeof flagCodes)[number]

/** The flag is painted in cells: a pole at the left and cloth that hangs from it in a wave. */
export const flagGrid = {
  columns: 22,
  rows: 18,
  poleColumns: 3,
  clothColumns: 19,
  clothRows: 13,
  /** How many screen pixels one cell is drawn at. */
  cellSize: 2,
} as const

/** National colors, so they are not design tokens. White is the slip tone of the page. */
export const flagColors = {
  nl: { red: [174, 28, 40], white: [255, 250, 240], blue: [33, 70, 139] },
  en: { red: [200, 16, 46], white: [255, 250, 240], blue: [1, 33, 105] },
} as const satisfies Record<FlagCode, Record<string, Rgb255>>

export const flagWave = {
  /** The cloth is repainted this often while it waves, in milliseconds. */
  interval: 110,
  step: 1.2,
  /** The far side of a fold is this much darker. */
  shade: 0.88,
} as const
