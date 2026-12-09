import type { BlockDrawing } from '~/lib/dither/blockDrawing'

/**
 * The swallow by the contact text: a barn swallow with long tail streamers and a rust throat, a letter in its beak.
 * It is drawn on the fine grid of the plants, with its shading in ordered dither. The colors are those of the bird.
 */
export const swallow: BlockDrawing = {
  columns: 96,
  rows: 66,
  detail: 1.4,
  block: 1,
  dither: 70,
  paint({ oval, shape, line, blend }) {
    const navy = '#2b3270'
    const mid = '#444fae'
    const light = '#6f7fe6'
    const sheen = '#a9b2f6'
    const rust = '#c8502a'
    const orange = '#f0703a'
    const cream = '#fffaf0'
    const sand = '#c9b993'
    const fold = '#8f7f5c'
    const dark = '#1f1d1c'
    shape([[56, 30], [60, 18], [68, 8], [80, 2], [74, 14], [70, 24], [66, 31]], blend([76, 4], [60, 30], mid, navy))
    shape([[28, 40], [14, 34], [2, 26], [10, 36], [22, 44]], blend([26, 40], [4, 28], mid, navy))
    shape([[28, 43], [14, 50], [1, 62], [14, 56], [27, 47]], blend([26, 44], [4, 60], mid, navy))
    shape([[26, 43], [34, 35], [46, 30], [58, 28], [65, 28], [70, 31], [72, 35], [70, 39], [62, 44], [50, 47], [38, 47]], blend([48, 27], [48, 48], light, navy))
    shape([[30, 45], [40, 48.5], [52, 47.5], [62, 43.5], [69, 38], [60, 40], [46, 42], [36, 43]], blend([50, 39], [48, 49], cream, sand))
    oval(69, 35.6, 3.3, 2.3, rust)
    oval(71.2, 31.4, 1.5, 1.2, rust)
    shape([[57, 31], [54, 20], [47, 10], [34, 2], [22, 0], [31, 7], [36, 14], [39, 22], [42, 28], [48, 31]], blend([26, 0], [54, 31], sheen, mid))
    line([[30, 5], [40, 13], [46, 25]], navy, 1.2)
    line([[38, 6], [46, 14], [51, 26]], navy, 1.2)
    shape([[72, 31.6], [77.5, 33.6], [72, 35.2]], dark)
    oval(67.4, 31.8, 1.1, 1.1, dark)
    shape([[75, 33], [93, 36], [91, 49], [73, 46]], blend([84, 33], [82, 50], cream, sand))
    line([[75, 33], [93, 36], [91, 49], [73, 46], [75, 33]], fold, 1.1)
    line([[75, 33], [83, 41.5], [93, 36]], fold, 1.2)
    oval(82.6, 43.6, 1.7, 1.5, orange)
  },
}
