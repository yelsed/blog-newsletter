import { bayerThreshold } from '~/lib/dither/bayer'

/**
 * The object on the screen of the first tile: a closed ribbon with three half twists, turning. It is lit cell by cell
 * on a coarse grid and drawn with the ordered dither of the field. The model comes from the motion study.
 */

/** The grid the ribbon is lit on, and how many blocks of the dither one cell of it covers. */
export const ribbonGrid = { columns: 80, rows: 40, blocksAcross: 3, blocksDown: 4 } as const
export const ribbonPicture = { width: ribbonGrid.columns * ribbonGrid.blocksAcross, height: ribbonGrid.rows * ribbonGrid.blocksDown } as const

/** The oranges the ribbon is drawn in, from its shaded side to its lit side. */
const tones = [[158, 61, 26], [185, 78, 34], [212, 96, 44], [240, 112, 58], [247, 142, 88], [255, 173, 102]] as const

const alongSteps = 176
const acrossSteps = 34
/** Numbers per point: three for its place, three for the direction its surface faces. */
const numbersPerPoint = 6
const ribbonWidth = 0.66
const ringRadius = 0.85
const wave = 0.18
const nudge = 0.001
/** How large the ribbon stands on the grid, in blocks, and how much nearer parts are drawn larger. */
const scale = 58.5
const perspective = 0.17
const lightFrom = [-0.48, 0.65, 0.58] as const
const ambient = 0.19
const diffuse = 0.8

function ribbonPoint(along: number, across: number): [number, number, number] {
  const angle = along * Math.PI * 2
  const width = (across - 0.5) * ribbonWidth
  const twist = 1.5 * angle
  const radius = ringRadius + width * Math.cos(twist)
  return [radius * Math.cos(angle), radius * Math.sin(angle), width * Math.sin(twist) + wave * Math.sin(3 * angle)]
}

/** The points of the ribbon and the way each faces. The same every time. */
export function buildRibbon(): Float32Array {
  const points = new Float32Array(alongSteps * acrossSteps * numbersPerPoint)
  let offset = 0
  for (let alongStep = 0; alongStep < alongSteps; alongStep++) {
    const along = (alongStep + 0.5) / alongSteps
    for (let acrossStep = 0; acrossStep < acrossSteps; acrossStep++) {
      const across = (acrossStep + 0.5) / acrossSteps
      const point = ribbonPoint(along, across)
      const further = ribbonPoint(along + nudge, across)
      const beside = ribbonPoint(along, across + nudge)
      const facing = [
        (further[1] - point[1]) * (beside[2] - point[2]) - (further[2] - point[2]) * (beside[1] - point[1]),
        (further[2] - point[2]) * (beside[0] - point[0]) - (further[0] - point[0]) * (beside[2] - point[2]),
        (further[0] - point[0]) * (beside[1] - point[1]) - (further[1] - point[1]) * (beside[0] - point[0]),
      ]
      const length = Math.hypot(...facing) || 1
      points.set([...point, facing[0]! / length, facing[1]! / length, facing[2]! / length], offset)
      offset += numbersPerPoint
    }
  }
  return points
}

/** How the ribbon stands by itself at a moment, in seconds: it turns on, and nods slowly. */
export function ribbonPose(seconds: number): { turn: number, tilt: number } {
  return { turn: -0.29 + seconds * 0.81, tilt: 0.27 + 0.23 * Math.sin(seconds * 1.23) }
}

/** Works out how brightly each cell of the grid is lit by the ribbon, turned and tilted: 0 is empty, 255 fully lit. */
export function lightRibbon(points: Float32Array, turn: number, tilt: number, light: Uint8Array, depth: Float32Array) {
  depth.fill(-Infinity)
  light.fill(0)
  const { columns, rows, blocksAcross, blocksDown } = ribbonGrid
  const turnCos = Math.cos(turn)
  const turnSin = Math.sin(turn)
  const tiltCos = Math.cos(tilt)
  const tiltSin = Math.sin(tilt)
  for (let offset = 0; offset < points.length; offset += numbersPerPoint) {
    const turnedAcross = points[offset]! * turnCos + points[offset + 2]! * turnSin
    const turnedDeep = points[offset + 2]! * turnCos - points[offset]! * turnSin
    const up = points[offset + 1]! * tiltCos - turnedDeep * tiltSin
    const near = turnedDeep * tiltCos + points[offset + 1]! * tiltSin
    const size = scale / (1 - near * perspective)
    const column = Math.floor(columns / 2 + (turnedAcross * size) / blocksAcross)
    const row = Math.floor(rows / 2 - (up * size) / blocksDown)
    if (column < 0 || column >= columns || row < 0 || row >= rows) continue
    const cell = row * columns + column
    if (near <= depth[cell]!) continue
    depth[cell] = near
    const facingAcross = points[offset + 3]! * turnCos + points[offset + 5]! * turnSin
    const facingDeep = points[offset + 5]! * turnCos - points[offset + 3]! * turnSin
    const facingUp = points[offset + 4]! * tiltCos - facingDeep * tiltSin
    const facingNear = facingDeep * tiltCos + points[offset + 4]! * tiltSin
    // Both sides of the ribbon are lit: the side that faces away is lit as if it faced the viewer.
    const side = facingNear < 0 ? -1 : 1
    const lit = side * (lightFrom[0] * facingAcross + lightFrom[1] * facingUp + lightFrom[2] * facingNear)
    // At least 1, so a lit cell is never taken for an empty one.
    light[cell] = Math.max(1, Math.round(Math.min(1, ambient + diffuse * Math.max(0, lit)) * 255))
  }
}

/** Writes the lit grid as pixels of the picture, each cell in the ordered dither of the field. */
export function ditherRibbon(light: Uint8Array, pixels: Uint8ClampedArray) {
  pixels.fill(0)
  const { columns, blocksAcross, blocksDown } = ribbonGrid
  for (let cell = 0; cell < light.length; cell++) {
    if (!light[cell]) continue
    const level = light[cell]! / 255
    const tone = tones[Math.round(level * (tones.length - 1))]!
    const left = (cell % columns) * blocksAcross
    const top = Math.floor(cell / columns) * blocksDown
    for (let down = top; down < top + blocksDown; down++) {
      for (let across = left; across < left + blocksAcross; across++) {
        if (bayerThreshold(across, down) > 0.83 * level + 0.11) continue
        const pixel = (down * ribbonPicture.width + across) * 4
        pixels[pixel] = tone[0]
        pixels[pixel + 1] = tone[1]
        pixels[pixel + 2] = tone[2]
        pixels[pixel + 3] = 255
      }
    }
  }
}
