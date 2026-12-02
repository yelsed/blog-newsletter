/** The sticker board under the small projects, and what moves in the section about Desley. */

export interface BoardSticker {
  /** Also the key of its name: `stickers.names.<id>`. */
  id: string
  /** Its picture, in `public/stickers`. */
  file: string
  /** How it lies on the board: its lean in degrees, and where, as shares of the board. */
  lean: number
  left: number
  top: number
  /** A mascot of a project gets a rim in the slip tone. Its credit is in `public/stickers/CREDITS.txt`. */
  mascot?: boolean
  size?: 'wide' | 'large'
}

export const boardStickers = [
  { id: 'star', file: 'smiling-star.svg', lean: -10, left: 0.01, top: 0.04 },
  { id: 'cat', file: 'black-cat.svg', lean: 8, left: 0.18, top: 0.46 },
  { id: 'flower', file: 'pink-flower.svg', lean: -6, left: 0.8, top: 0.5 },
  { id: 'bolt', file: 'yellow-bolt.svg', lean: 12, left: 0.46, top: 0.58 },
  { id: 'ferris', file: 'ferris.svg', lean: 6, left: 0.62, top: 0.02, mascot: true, size: 'large' },
  { id: 'whale', file: 'love-whale.png', lean: -5, left: 0.34, top: 0, mascot: true, size: 'wide' },
] as const satisfies readonly BoardSticker[]

export const stickerSettings = {
  /** How far one press of an arrow key moves a sticker, in CSS pixels. */
  keyStep: 16,
} as const

/** The cats, in the order they stand. Their names are the keys of their sentences: `about.cats.<name>`. */
export const catNames = ['grey', 'light'] as const

export const heartSettings = {
  /** A heart starts above the cat, between these shares of its width. */
  across: [0.3, 0.7] as const,
  /** And this far above it, in CSS pixels. */
  above: 20,
} as const

export const ribbonSettings = {
  /** How fast the ribbon turns, against the pace of the study it comes from. */
  speed: 1.3,
  /** The moment of its turn it is drawn at while it stands still. */
  restsAt: 0.16,
  /** At most one drawing in this many milliseconds. */
  frameEvery: 32,
  /** How far the pointer can turn and tilt it, in radians, and how quickly it follows: the share of the way per drawing. */
  steerTurn: 3,
  steerTilt: 1.4,
  mostTurn: 2,
  mostTilt: 1,
  follows: 0.12,
} as const

/** The ways the mark of the second tile is drawn, in the order a press walks through them. */
export const markTreatments = ['solid', 'dither', 'dots', 'characters'] as const
export type MarkTreatment = (typeof markTreatments)[number]

export const markSettings = {
  /** Canvas pixels per CSS pixel. */
  density: 2,
  /** The mark is lighter at its top left: the tone runs from here to 1 across it. */
  lightest: 0.3,
  /** A cell of the dither is this many cells of the field. */
  ditherCells: 2,
  dots: { pitch: 12, smallest: 0.26, grows: 0.34 },
  characters: { wide: 15, tall: 24, ramp: '.:-=+*#%@' },
  /** How far the mark leans toward the pointer, in degrees. */
  tilt: 26,
  /** It winks by itself this often, for this long, in milliseconds. */
  winksEvery: 5500,
  winkLasts: 520,
} as const

export const tilePlantSettings = {
  firstSeed: 42,
  shape: { columns: 58, rows: 84, leaves: 6, bloomSize: 13 },
  /** A plant sown by a press has between this many leaves and two more. */
  fewestLeaves: 4,
  /** It starts to grow while it is still this far below the window. */
  startsBelow: '0px 0px 20% 0px',
} as const
