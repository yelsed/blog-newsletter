import { fieldSettings } from '~/config/field'
import { bayerThreshold } from '~/lib/dither/bayer'
import type { Rgb } from '~/types/color'
import type { GrassTone, Palette, SkyTone, TreelineTone } from './palette'
import type { Scene } from './scene'

/**
 * The still field, for a browser that cannot run the shaders. The same sums as lib/field/shaders.ts, worked out
 * once per cell on the processor: one moment, a flat horizon and no shadows.
 */

export interface StillInput<Tone extends string> {
  columns: number
  rows: number
  pitch: number
  scene: Scene
  palette: Palette<Tone>
}

const fraction = (value: number) => value - Math.floor(value)
const clamp = (value: number) => Math.min(1, Math.max(0, value))
const hash = (across: number, down: number) => fraction(Math.sin(across * 127.1 + down * 311.7) * 43758.5453)

function smoothstep(from: number, to: number, value: number) {
  const amount = clamp((value - from) / (to - from))
  return amount * amount * (3 - 2 * amount)
}

function noise(across: number, down: number) {
  const left = Math.floor(across)
  const top = Math.floor(down)
  const blendAcross = smoothstep(0, 1, across - left)
  const blendDown = smoothstep(0, 1, down - top)
  const upper = hash(left, top) + (hash(left + 1, top) - hash(left, top)) * blendAcross
  const lower = hash(left, top + 1) + (hash(left + 1, top + 1) - hash(left, top + 1)) * blendAcross
  return upper + (lower - upper) * blendDown
}

/** Three tones from one level: below a half it mixes dark into the middle tone, above a half the light tone. */
function toneFor(level: number, threshold: number, dark: Rgb, middle: Rgb, light: Rgb) {
  if (level < 0.5) return level * 2 > threshold ? middle : dark
  return (level - 0.5) * 2 > threshold ? light : middle
}

function paintCells(columns: number, rows: number, colorAt: (column: number, row: number) => Rgb) {
  const cells = new Uint8ClampedArray(columns * rows * 4)
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const color = colorAt(column, row)
      const start = (row * columns + column) * 4
      cells[start] = Math.round(color[0] * 255)
      cells[start + 1] = Math.round(color[1] * 255)
      cells[start + 2] = Math.round(color[2] * 255)
      cells[start + 3] = 255
    }
  }
  return cells
}

/** The sky from the top of the window down to the horizon: the sun, its glow, clouds and the tree line. */
export function paintStillSky({ columns, rows, pitch, scene, palette }: StillInput<SkyTone | TreelineTone>): Uint8ClampedArray {
  const side = scene.narrow ? 'narrow' : 'wide'
  const { horizon, sun } = scene
  const sunRadius = Math.min(fieldSettings.sun.radius[side], horizon * fieldSettings.sun.radiusShare)
  const glowSize = Math.min(fieldSettings.sun.skyGlow[side], horizon * fieldSettings.sun.skyGlowShare)
  const rise = Math.min(horizon * 0.5, 88)
  const width = columns * pitch

  return paintCells(columns, rows, (column, row) => {
    const left = (column + 0.5) * pitch
    const top = (row + 0.5) * pitch
    const threshold = bayerThreshold(column, row)

    // A far wood with pointed tops, and nearer trees that stand tall at the left and fall away into the distance.
    const teeth = 1 - Math.abs(2 * fraction(left / 15 + noise(left / 50, 7)) - 1)
    const farWood = horizon - rise * (0.2 + 0.12 * noise(left / 90, 3) + 0.08 * teeth)
    const share = left / width
    const mass = 0.26 + 0.74 * (1 - share) ** 2.6 + 0.3 * smoothstep(0.88, 1, share)
    const crowns = 0.55 * noise(left / 34, 9) + 0.45 * noise(left / 11, 5)
    const nearWood = horizon - rise * 1.55 * mass * (0.45 + 0.55 * crowns)
    if (top > nearWood) {
      const lit = clamp(1 - (top - nearWood) / (rise * 0.45)) * noise(left / 7, top / 7)
      return lit > 0.4 + 0.3 * threshold ? palette.leaf : palette.land
    }
    if (top > farWood) return threshold < 0.82 ? palette.land : palette.field

    const away = Math.hypot(sun.left - left, sun.top - top)
    const clouds = smoothstep(0.52, 0.8, noise(left / 230, top / 58) * 0.7 + noise(left / 90, top / 30) * 0.3)
    const rim = (1 - smoothstep(sunRadius * 0.7, sunRadius * 1.3, away)) * (1 - 0.85 * clouds)
    if (rim > threshold) return palette.disc
    const low = top / horizon
    const level = 0.1 + 0.55 * low * low + 0.55 * Math.exp((-away * away) / (glowSize * glowSize)) + 0.32 * clouds
    return toneFor(level, threshold, palette.shade, palette.field, palette.glow)
  })
}

/** The ground as it lies in the window: light pooled under the sun, soft cloud shade, patches of straw and loose darker blades. */
export function paintStillGround({ columns, rows, pitch, scene, palette }: StillInput<GrassTone>): Uint8ClampedArray {
  const glowSize = fieldSettings.sun.groundGlow[scene.narrow ? 'narrow' : 'wide']
  const { horizon, sun } = scene

  return paintCells(columns, rows, (column, row) => {
    const left = (column + 0.5) * pitch
    const top = (row + 0.5) * pitch
    const threshold = bayerThreshold(column, row)
    const depth = Math.max(top - horizon, 0)
    const aside = sun.left - left
    const glow = Math.exp((-aside * aside) / (glowSize * glowSize)) * Math.exp(-depth / (glowSize * 1.5))
    const farHaze = Math.exp(-depth / 130)
    const drift = noise(left / 430, (top / 430) * (1 + 2.5 * farHaze))
    const lit = 0.5 + 0.5 * glow - 0.13 * smoothstep(0.52, 0.86, drift)
    // Close to the horizon the ground loses its detail and settles on the middle tone.
    const nearHorizon = Math.exp(-depth / 40)
    const level = lit + (0.5 - lit) * nearHorizon

    const strawPatch = noise(left / 280 + 40, top / 95 + 40) * 0.7 + noise(left / 75, top / 28) * 0.3
    const ground = smoothstep(0.54, 0.7, strawPatch) > threshold ? palette.dry : palette.field
    if (level < 0.8 && hash(column, row) > 0.972) return palette.shade
    return toneFor(level, threshold, palette.shade, ground, palette.glow)
  })
}
