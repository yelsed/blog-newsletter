import type { Rgb } from '~/types/color'

/** The colors of one moment of the day, with `at` its place down the page from 0 to 1. */
export type DayKey<Name extends string> = { at: number } & Record<Name, string>
export type Palette<Name extends string> = Record<Name, Rgb>

export type SkyTone = 'shade' | 'field' | 'glow' | 'disc'
export type GrassTone = 'shade' | 'field' | 'glow' | 'dry'
export type TreelineTone = 'land' | 'leaf'

export interface DayKeys {
  sky: DayKey<SkyTone>[]
  grass: DayKey<GrassTone>[]
  treeline: DayKey<TreelineTone>[]
}

const clamp = (value: number) => Math.min(1, Math.max(0, value))

export function toColor(hex: string): Rgb {
  const channel = (start: number) => parseInt(hex.slice(start, start + 2), 16) / 255
  return [channel(1), channel(3), channel(5)]
}

export function toCssColor(color: Rgb): string {
  return `rgb(${color.map(channel => Math.round(channel * 255)).join(' ')})`
}

/** The colors at a moment of the day, mixed between the two keys around it. */
export function paletteAt<Name extends string>(keys: DayKey<Name>[], day: number): Palette<Name> {
  const next = Math.max(1, keys.findIndex(key => key.at >= day))
  const from = keys[next - 1]!
  const to = keys[next]!
  const amount = clamp((day - from.at) / (to.at - from.at))
  const palette = {} as Record<Name, Rgb>
  for (const name of Object.keys(from).filter(key => key !== 'at') as Name[]) {
    const start = toColor(from[name])
    const end = toColor(to[name])
    palette[name] = [0, 1, 2].map(index => start[index]! + (end[index]! - start[index]!) * amount) as unknown as Rgb
  }
  return palette
}

const skyMoments = ['dawn', 'morning', 'midday', 'evening', 'night'] as const
// The tree line runs from dawn straight to midday.
const treelineMoments = ['dawn', 'midday', 'evening', 'night'] as const

/** The light by time of day, read from the design tokens of the theme. */
export function readDayKeys(readToken: (token: string) => string): DayKeys {
  const read = (token: string) => readToken(token).trim()
  const at = (moment: string) => Number(read(`--day-position-${moment}`))
  return {
    sky: skyMoments.map(moment => ({
      at: at(moment),
      shade: read(`--sky-shade-${moment}`),
      field: read(`--sky-${moment}`),
      glow: read(`--sky-glow-${moment}`),
      disc: read(`--sun-${moment}`),
    })),
    grass: skyMoments.map(moment => ({
      at: at(moment),
      shade: read(`--field-shade-${moment}`),
      field: read(`--field-${moment}`),
      glow: read(`--field-glow-${moment}`),
      dry: read(`--field-dry-${moment}`),
    })),
    treeline: treelineMoments.map(moment => ({
      at: at(moment),
      land: read(`--treeline-${moment}`),
      leaf: read(`--treeline-leaf-${moment}`),
    })),
  }
}
