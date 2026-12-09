import { plantSettings, type BloomName } from '~/config/plants'
import { clamp, smoothstep } from '~/lib/field/math'
import { bayerThreshold } from './bayer'
import { createRandom } from './random'

/** Plants are worked out cell by cell on the same grid as the field, so they belong to it. */

export interface PlantShape {
  columns: number
  rows: number
  leaves: number
  /** The radius of the open bloom, in cells. */
  bloomSize: number
  /** Which bloom, as a place in the list of blooms. Left out, the seed picks one. */
  bloom?: number
}

export interface Plant {
  columns: number
  rows: number
  bloomSize: number
  bloom: BloomName
  /** How far the stem sways, and where in its sway it starts. */
  bend: number
  phase: number
  petals: number
  turn: number
  leaves: { at: number; side: 1 | -1; size: number }[]
}

export const plantParts = ['stem', 'leaf', 'bloom', 'heart'] as const
export type PlantPart = (typeof plantParts)[number]
/** The light and the dark tone of each part, as colors a canvas takes. */
export type PlantTones = Record<'stem' | 'leaf' | 'heart' | `bloom-${BloomName}`, readonly [string, string]>

/** The same seed and shape always describe the same plant. */
export function describePlant(seed: number, shape: Partial<PlantShape> = {}): Plant {
  const { columns, rows, leaves, bloomSize, bloom } = { ...plantSettings.shape, ...shape }
  const random = createRandom(seed)
  const bend = (random() - 0.5) * columns * 0.34
  const phase = random() * 2
  const petals = 6 + Math.floor(random() * 4)
  const turn = random() * Math.PI
  const picked = bloom ?? Math.floor(random() * plantSettings.bloomNames.length)
  return {
    columns,
    rows,
    bloomSize,
    bend,
    phase,
    petals,
    turn,
    bloom: plantSettings.bloomNames[picked % plantSettings.bloomNames.length]!,
    leaves: Array.from({ length: leaves }, (unused, index) => ({
      at: (index + 1) / (leaves + 1.4) + (random() - 0.5) * 0.06,
      side: index % 2 ? 1 : -1,
      size: columns * (0.2 + random() * 0.07),
    })),
  }
}

/**
 * The plant at a moment of its growth, from 0 (nothing) to 1 (in flower): one number per cell, row by row.
 * 0 is open ground; otherwise the part is `plantParts[(code - 1) >> 1]`, and an even code is its dark tone.
 */
export function plantCells(plant: Plant, growth: number): Uint8Array {
  const { columns, rows } = plant
  const cells = new Uint8Array(columns * rows)
  const rise = clamp(growth / 0.7)
  const opened = smoothstep(0.55, 1, growth)
  const stemHeight = (rows - plant.bloomSize - 1.5) * rise
  const stemAt = (along: number) => [columns / 2 + plant.bend * Math.sin(along * 2.4 + plant.phase) * along * rise, rows - along * stemHeight] as const
  const stemPoints = Array.from({ length: 26 }, (unused, index) => stemAt(index / 25))
  const thickness = 0.62 + columns / 70
  const top = stemAt(1)
  const radius = plant.bloomSize * opened
  const leaves = plant.leaves.map((leaf) => {
    const scale = clamp((rise - leaf.at) / 0.3)
    const [rootColumn, rootRow] = stemAt(leaf.at)
    const angle = leaf.side > 0 ? -0.6 : Math.PI + 0.6
    const long = leaf.size * scale
    return { long, short: long * 0.44, cos: Math.cos(angle), sin: Math.sin(angle), column: rootColumn + Math.cos(angle) * long, row: rootRow + Math.sin(angle) * long }
  })
  const petals = Array.from({ length: plant.petals }, (unused, index) => {
    const angle = plant.turn + (index / plant.petals) * Math.PI * 2
    return { cos: Math.cos(angle), sin: Math.sin(angle), column: top[0] + Math.cos(angle) * radius * 0.56, row: top[1] + Math.sin(angle) * radius * 0.56 }
  })

  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const centerColumn = column + 0.5
      const centerRow = row + 0.5
      let part: PlantPart | null = null
      let light = 1
      if (rise > 0) {
        const point = stemPoints.find(([pointColumn, pointRow]) => Math.hypot(centerColumn - pointColumn, centerRow - pointRow) < thickness)
        if (point) {
          part = 'stem'
          light = centerColumn > point[0] ? 0.8 : 0.3
        }
      }
      for (const leaf of leaves) {
        if (leaf.long < 0.6) continue
        const offsetColumn = centerColumn - leaf.column
        const offsetRow = centerRow - leaf.row
        const along = (offsetColumn * leaf.cos + offsetRow * leaf.sin) / leaf.long
        const across = (-offsetColumn * leaf.sin + offsetRow * leaf.cos) / leaf.short
        if (along * along + across * across < 1) {
          part = 'leaf'
          light = 0.55 - 0.5 * across * (leaf.cos > 0 ? 1 : -1)
        }
      }
      if (radius > 0.8) {
        for (const petal of petals) {
          const offsetColumn = centerColumn - petal.column
          const offsetRow = centerRow - petal.row
          const along = (offsetColumn * petal.cos + offsetRow * petal.sin) / (radius * 0.5)
          const across = (-offsetColumn * petal.sin + offsetRow * petal.cos) / (radius * 0.3)
          if (along * along + across * across < 1) {
            part = 'bloom'
            light = 0.62 + 0.4 * along - 0.2 * (offsetRow / radius)
          }
        }
        if (Math.hypot(centerColumn - top[0], centerRow - top[1]) / (radius * 0.32) < 1) {
          part = 'heart'
          light = 0.75 - (0.5 * (centerRow - top[1])) / radius
        }
      }
      if (part) cells[row * columns + column] = plantParts.indexOf(part) * 2 + (light > bayerThreshold(column, row) ? 1 : 2)
    }
  }
  return cells
}

/** The tones of the plants, read from the design tokens of the theme. */
export function readPlantTones(readToken: (token: string) => string): PlantTones {
  const pair = (name: string) => [readToken(`--${name}-light`).trim(), readToken(`--${name}-dark`).trim()] as const
  return {
    stem: pair('stem'),
    leaf: pair('leaf'),
    heart: pair('heart'),
    ...Object.fromEntries(plantSettings.bloomNames.map(name => [`bloom-${name}`, pair(`bloom-${name}`)])),
  } as PlantTones
}

/** Paints the plant on its canvas, one canvas pixel per cell, and sizes the canvas to the grid of the field. */
export function paintPlant(canvas: HTMLCanvasElement, plant: Plant, growth: number, pitch: number, tones: PlantTones) {
  const { columns, rows } = plant
  if (canvas.width !== columns || canvas.height !== rows) {
    canvas.width = columns
    canvas.height = rows
  }
  canvas.style.width = `${columns * pitch}px`
  canvas.style.height = `${rows * pitch}px`
  const context = canvas.getContext('2d')
  if (!context) return
  context.clearRect(0, 0, columns, rows)
  plantCells(plant, growth).forEach((code, index) => {
    if (!code) return
    const part = plantParts[(code - 1) >> 1]!
    const tone = part === 'bloom' ? (`bloom-${plant.bloom}` as const) : part
    context.fillStyle = tones[tone][code % 2 ? 0 : 1]
    context.fillRect(index % columns, Math.floor(index / columns), 1, 1)
  })
}
