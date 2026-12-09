/** The numbers the field is drawn with. Lengths are CSS pixels unless the name says otherwise. */
export const fieldSettings = {
  /** When the page counts as narrow: the same question the stylesheets ask, so the field and the layout never disagree. */
  narrowWindow: '(max-width: 48rem)',
  horizon: {
    /** The sky on the opening and at the very end, as a share of the window height. */
    tallShare: { narrow: 0.2, wide: 0.24 },
    tallLeast: 150,
    /** The strip the sky folds down to in between. */
    slim: { narrow: 78, wide: 96 },
    /** How far to scroll, in window heights, before the sky has folded. */
    foldOver: 0.55,
    /** How far the sky opens again at the end of the page, as a share of the tall sky. */
    reopenShare: 0.85,
  },
  /** Where content fades out under the sky, below the horizon. */
  haze: { narrow: 64, wide: 96 },
  /** How far below the horizon shadows come up to full strength. */
  recede: { narrow: 110, wide: 150 },
  sun: {
    restLeft: { narrow: 0.36, wide: 0.8 },
    /** Height in the sky as a share of the horizon: where it rests, and where it has sunk to at the end of the day. */
    restTop: 0.42,
    setTop: 0.84,
    /** The share of the day after which the sun starts to sink. */
    setsFrom: 0.72,
    /** How far a visitor can move it, as shares of the window width and of the horizon. */
    reach: { left: [0.03, 0.97], top: [0.14, 0.9] },
    /** How far one press of an arrow key moves it, across and down. */
    keys: { ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] } as Record<string, readonly [number, number]>,
    radius: { narrow: 22, wide: 30 },
    radiusShare: 0.17,
    skyGlow: { narrow: 150, wide: 230 },
    skyGlowShare: 1.2,
    groundGlow: { narrow: 260, wide: 520 },
    /** How strongly the side the sun is on leans the shadows over. */
    sideLean: 1.1,
  },
  shadow: {
    reach: { narrow: 60, wide: 90 },
    /** A low sun makes shadows long: reach times (base + low * low * lowSun). */
    base: 0.55,
    lowSun: 2.4,
  },
  /** The horizon is a roller the field turns over. Flat for reduced motion and for the still field. */
  roller: {
    /** Its radius as a share of the window height. */
    share: { narrow: 0.22, wide: 0.27 },
    /** At the top of the page it is this share of its size, and full size after this many window heights of scrolling. */
    least: 0.15,
    fullAfter: 0.5,
    /** How far in front of the horizon the eye stands, in window heights. */
    eyeShare: 1.1,
    /** Content goes over the roller behind a band of ordered dither this many cells tall. */
    fadeRows: 28,
    /** With a flat horizon a plant that has shrunk below this share of its size is hidden. */
    flatGoneBelow: 0.07,
  },
  /** The pictures of the page the shadows are sampled from are never taller than this many pixels, and are built this long after the page last changed. */
  shadowMask: { tallest: 4096, settle: 60 },
  /** A flower throws a standing shadow: base + low * low * lowSun, times this. */
  standingShadow: 0.8,
  /** Small text keeps calm ground: rims around each line, from wide and faint to tight and full. */
  calmRims: [[30, 0.2], [20, 0.3], [11, 0.45], [4, 1]] as const,
  /** Spare field above and below the window, as a share of its height, so a phone that scrolls ahead of the script never shows an edge. */
  spareShare: 0.35,
  /** The color of the browser bar follows the sky in this many steps down the page, so the head of the page is not rewritten on every scrolled pixel. */
  barColorSteps: 40,
  /** While nothing but the clouds moves, the field is drawn once in this many milliseconds. */
  driftInterval: 100,
} as const

/** The address parameter that asks for the still field (`?veld=stil`) or shows the time a frame takes (`?veld=meten`). */
export const fieldAddressParameter = 'veld'
export const fieldAddressValues = { still: 'stil', measure: 'meten' } as const

export const fieldModes = ['live', 'still'] as const
export type FieldMode = (typeof fieldModes)[number]
