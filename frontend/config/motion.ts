/**
 * Durations in milliseconds for motion that is moved by script. Motion moved by CSS reads the tokens in
 * assets/css/yelsed/tokens.css; a test keeps the two in step.
 *
 * Feedback answers the visitor and stays under `feedbackCeiling`. Scenery plays once when something first
 * comes on screen and may take up to `sceneryCeiling` (docs/decisions/0003-scenery-motion-may-take-800-ms.md).
 */
export const motion = {
  feedbackCeiling: 300,
  sceneryCeiling: 800,
  scenery: {
    /** The field comes up in coarse cells and sharpens to the fine grid. */
    fieldOpening: 560,
    /** A plant comes up from the ground and opens. */
    plantGrowth: 800,
    /** The flowers of the letter come up one after another over `letterSpread`, each taking `letterFlower`. */
    letterFlower: 400,
    letterSpread: 400,
    /** The trees of the street come up when it scrolls into the window. */
    streetGrowth: 800,
    /** The large plant of the third tile comes up, and again after a press sows the next one. */
    tilePlant: 800,
    /** Confetti flies up and falls after a yes to the invitation. */
    confetti: 792,
    /** The plants along the foot of a picture come up one after another, this far apart. */
    rootedStagger: 90,
    /** The swallow flies in and the cats walk in. */
    arrival: 800,
  },
  /** What starts below the first screen comes in through masks of dither. */
  reveal: {
    /** How many of the sixteen cells of the dither are open at each step. */
    levels: [3, 6, 9, 12, 14],
    /** One step lasts this long; blocks that come in together start this far apart, up to `mostStaggered` of them. */
    step: 80,
    stagger: 90,
    mostStaggered: 4,
    /** A block starts when it is this far inside the window. */
    startsAbove: '0px 0px -8% 0px',
  },
  arrival: {
    startsAbove: '0px 0px -15% 0px',
    /** The shadow of something that travels is measured again this often. */
    shadowEvery: 100,
    /** The call to action waits this long for the swallow that brings the letter. */
    callAfter: 500,
  },
  /** While the field is younger than `until`, a cell is `coarseness` fine cells wide. */
  fieldSharpening: [
    { until: 200, coarseness: 8 },
    { until: 380, coarseness: 4 },
    { until: 560, coarseness: 2 },
  ],
} as const
