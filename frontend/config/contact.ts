/** How to reach Desley, and what the footer grows. */
export const contact = {
  address: 'desley@yelsed.nl',
  /** How long the copy button says that the address was copied, in milliseconds. */
  copiedLasts: 1600,
} as const

/** A plant of the meadow in the footer: where it stands, as shares of the meadow, and its shape. */
export interface MeadowPlant {
  left: number
  top: number
  columns: number
  rows: number
  leaves: number
  bloomSize: number
}

const meadowPlant = (left: number, top: number, columns: number, rows: number, leaves: number, bloomSize: number): MeadowPlant =>
  ({ left: left / 100, top: top / 100, columns, rows, leaves, bloomSize })

export const meadowPlants = [
  meadowPlant(6, 58, 30, 52, 4, 8), meadowPlant(13, 96, 17, 30, 2, 5), meadowPlant(21, 44, 22, 38, 3, 6), meadowPlant(29, 86, 36, 62, 5, 10),
  meadowPlant(37, 100, 17, 28, 2, 5), meadowPlant(45, 52, 26, 46, 4, 7), meadowPlant(53, 92, 20, 34, 3, 6), meadowPlant(61, 40, 18, 30, 2, 5),
  meadowPlant(68, 84, 40, 70, 6, 11), meadowPlant(76, 100, 17, 30, 2, 5), meadowPlant(84, 56, 24, 42, 3, 7), meadowPlant(93, 94, 30, 50, 4, 8),
] as const

export const meadowSettings = {
  firstSeed: 300,
  seedStep: 13,
  /** The plants start to grow while the meadow is still this far below the window. */
  startsBelow: '0px 0px 30% 0px',
  /** A visitor can plant this many flowers of their own in the meadow; then the oldest makes room. */
  mostFromVisitor: 40,
  visitorShape: { columns: 21, rows: 30, leaves: 3, bloomSize: 6 },
} as const
