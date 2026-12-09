/** The numbers the plants are drawn and placed with. Lengths are CSS pixels unless the name says otherwise. */
export const plantSettings = {
  /** A plant as a visitor plants it, in cells of the field. */
  shape: { columns: 17, rows: 30, leaves: 2, bloomSize: 5.2 },
  /** The blooms in the order a seed picks from. The last two only grow in a figure that says how something turned out. */
  bloomNames: ['orange', 'white', 'pink', 'blue', 'peach', 'green', 'red'] as const,
  /** How many of the blooms, from the start of the list, a plant picks from by itself. */
  gardenBlooms: 5,
  /** A plant comes up in this many steps, so it grows in cells and not in a blur. */
  growthSteps: 12,
  /** The planted layer keeps this many plants; the oldest goes when one more is planted. */
  most: 280,
  /** No planting this close above the horizon line. */
  skyMargin: 12,
  /** A click on content may be the first of two that select a word: the flower waits this long to see. */
  waitOnContent: 250,
  /** The room a plant keeps from a block of content: beside it, below its foot and above its top. */
  clearance: { beside: 30, below: 8, above: 76 },
  /** A spot on content moves to open grass, searched outward in steps up to this far. */
  search: { reach: 200, step: 20, edge: 20 },
  /** Flowers answer the pointer within this distance: they stand up taller and lean away from it. */
  stir: { within: 80, grow: 0.55, leanOver: 40, leanDegrees: 16, widest: 120 },
  /** The field grows while a visitor reads: now and then a plant comes up in open grass inside the window. */
  whileReading: {
    every: 2800,
    most: 45,
    mostInWindow: 6,
    tries: 6,
    edge: 24,
    /** Between these shares of the window height. */
    band: [0.36, 0.98] as const,
    /** Not this close to another plant, and not in one row with a plant this near beside it. */
    apart: 70,
    row: { down: 36, across: 420 },
    shape: { columns: 13, rows: [16, 28] as const, leaves: [1, 2] as const, bloomSize: [4, 5.4] as const },
  },
  /** Low plants along the foot of a picture or a heading, in front of it. */
  rooted: {
    /** One plant for every so many pixels of width, between `least` and `most`. */
    every: 95,
    least: 2,
    most: { picture: 7, heading: 4 },
    /** A plant keeps this share of its stretch of the foot free on either side. */
    inset: 0.2,
    /** Its foot stands this far below the foot of the picture or the heading, and up to `spread` further. */
    drop: { picture: 4, heading: 30, spread: 12 },
    shape: { columns: 11, rows: [12, 21] as const, bloomSize: [3.8, 4.8] as const },
    /** The blooms they pick from, as places in the list of blooms. */
    blooms: [0, 2, 3, 1] as const,
    /** They start while the thing is still this far below the window. */
    startsBelow: '0px 0px 35% 0px',
  },
  /** The drawn y of the logo, written in flowers in the open grass of the opening. */
  letter: {
    /** Wait this long after the page is up, and leave it out when the visitor has already scrolled this share of a window. */
    after: 600,
    scrolledShare: 0.3,
    columns: 18,
    /** The share of a cell the letter has to cover for a flower to stand there. */
    covered: 0.5,
    /** How finely a cell is sampled, across and down. */
    detail: 4,
    slant: { narrow: -0.2, wide: -0.32 },
    /** The distance between two flowers, tried from large to small until the letter fits. */
    pitches: { narrow: [11, 10, 9, 8, 7], wide: [27, 25, 23, 21, 19, 17, 15] } as const,
    /** Shifts to try: across from the middle of the open grass, and down. On a wide window down is a share of its height. */
    across: { narrow: [0], wide: [-200, -160, -120, -80, -40, 0] } as const,
    down: { narrow: [30, 16], wide: [0.56, 0.6, 0.52] } as const,
    /** A flower is this share of the distance between two flowers wide, in cells, and never narrower than `leastColumns`. */
    flowerShare: 0.4,
    leastColumns: 4,
    bloomShare: 0.44,
    /** The room the letter keeps: from the window edges, the sky, the roller and the lines of text. */
    keep: { side: 16, bottom: 12, sky: 30, roller: 22, textBeside: 14, textAbove: 10, textBelow: 14 },
    /** On a wide window the open grass starts this far right of the title, and never further right than this share of the window. */
    besideTitle: 30,
    openFrom: 0.76,
    /** A click this close to the letter recolors it instead of planting. */
    around: { beside: 30, above: 40, below: 50 },
    /** The order the letter walks through the blooms: the strong colors first, white is hard to read on a light field. */
    bloomOrder: [0, 2, 3, 1, 4] as const,
    /** The wave of a recolor travels this many milliseconds per pixel, and a flower pops this large for this long. */
    wave: 1.6,
    pop: { scale: 1.7, lasts: 170 },
    /** The page is measured for the shadows of the letter this long after its flowers stand. */
    settle: 50,
  },
} as const

export type BloomName = (typeof plantSettings.bloomNames)[number]
