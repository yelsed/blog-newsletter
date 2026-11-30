import { fieldSettings } from '~/config/field'

export interface SunPlace {
  /** As a share of the window width. */
  left: number
  /** As a share of the horizon. */
  top: number
}

export interface SceneInput {
  scroll: number
  /** How far the page can scroll. */
  scrollRoom: number
  windowWidth: number
  windowHeight: number
  /** Whether the stylesheets lay the page out for a narrow window. */
  narrow: boolean
  pitch: number
  /** Where the visitor moved the sun, or null while it stands where the day puts it. */
  sunOverride: SunPlace | null
}

export interface Scene {
  /** 0 at the top of the page, 1 at the bottom. */
  day: number
  narrow: boolean
  /** The height of the sky, in CSS pixels on whole cells. */
  horizon: number
  haze: number
  recede: number
  sun: { left: number; top: number }
  /** The direction shadows are sampled in, toward the sun, of length one. */
  toward: readonly [number, number]
  /** How low the sun stands: 0 at the top of the sky, 1 on the horizon. */
  low: number
}

const clamp = (value: number, least = 0, most = 1) => Math.min(most, Math.max(least, value))
const mix = (from: number, to: number, amount: number) => from + (to - from) * amount
const smooth = (amount: number) => amount * amount * (3 - 2 * amount)

/** Everything the field needs to know about where the visitor is on the page. */
export function measureScene({ scroll, scrollRoom, windowWidth, windowHeight, narrow, pitch, sunOverride }: SceneInput): Scene {
  const settings = fieldSettings
  const side = narrow ? 'narrow' : 'wide'
  const day = scrollRoom > 0 ? clamp(scroll / scrollRoom) : 0

  // The sky is tall on the opening and in the evening at the end. In between it folds down to a slim strip.
  const tall = Math.max(settings.horizon.tallLeast, windowHeight * settings.horizon.tallShare[side])
  const stretch = windowHeight * settings.horizon.foldOver
  const openness = Math.max(
    1 - smooth(clamp(scroll / stretch)),
    settings.horizon.reopenShare * smooth(clamp((scroll - scrollRoom + stretch) / stretch)),
  )
  const horizon = Math.round(mix(settings.horizon.slim[side], tall, openness) / pitch) * pitch

  // Left to itself the sun stays where it is and only sinks toward the horizon over the last stretch of the day.
  const sinking = clamp((day - settings.sun.setsFrom) / (1 - settings.sun.setsFrom)) ** 2
  const sun = sunOverride
    ? { left: sunOverride.left * windowWidth, top: sunOverride.top * horizon }
    : { left: windowWidth * settings.sun.restLeft[side], top: horizon * mix(settings.sun.restTop, settings.sun.setTop, sinking) }

  // Shadows fall toward the viewer and away from the side the sun is on.
  const sideways = ((sun.left - windowWidth / 2) / (windowWidth / 2)) * settings.sun.sideLean
  const tilt = Math.hypot(sideways, 1)

  return {
    day,
    narrow,
    horizon,
    haze: settings.haze[side],
    recede: settings.recede[side],
    sun,
    toward: [sideways / tilt, -1 / tilt],
    low: clamp(sun.top / horizon),
  }
}

/** The radius of the drawn disc. It shrinks with the sky. */
export function sunRadius(scene: Scene): number {
  return Math.min(fieldSettings.sun.radius[scene.narrow ? 'narrow' : 'wide'], scene.horizon * fieldSettings.sun.radiusShare)
}

/**
 * How many rows of cells the sky is tall. The horizon lies on whole cells, but dividing it by a pitch that is not a
 * whole number can land a hair above the count, so it is rounded and never rounded up.
 */
export function skyRows(scene: Scene, pitch: number): number {
  return Math.round(scene.horizon / pitch)
}

/** Where a visitor may put the sun, from a point in the window. */
export function placeSun(left: number, top: number, windowWidth: number, horizon: number): SunPlace {
  const reach = fieldSettings.sun.reach
  return {
    left: clamp(left / windowWidth, reach.left[0], reach.left[1]),
    top: clamp(top / horizon, reach.top[0], reach.top[1]),
  }
}
