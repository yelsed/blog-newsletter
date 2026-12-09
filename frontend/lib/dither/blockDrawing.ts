import { bayerMatrix } from './bayer'

/**
 * A drawing in blocks: painted from ovals, shapes, lines and single cells on a small sketch, then cut to hard edges
 * in the tones it was painted with, so it sits on the same grid as the plants.
 */

type Spot = readonly [number, number]
type Tone = readonly [number, number, number]

/** What a part is painted in: a color written as `#rrggbb`, or a blend between two of them. */
type Paint = string | CanvasGradient

/** What a drawing paints with. */
export interface BlockBrush {
  oval: (left: number, top: number, wide: number, tall: number, tone: Paint) => void
  shape: (points: readonly Spot[], tone: Paint) => void
  line: (points: readonly Spot[], tone: Paint, thick?: number) => void
  /** A blend that runs from one tone to another. With dither on, the cut to hard edges turns it into a pattern of the two. */
  blend: (from: Spot, to: Spot, fromTone: string, toTone: string) => Paint
  /** Single cells of the sketch, put on after the cut, so they keep their place and their tone. */
  cells: (tone: string, ...spots: Spot[]) => void
}

export interface BlockDrawing {
  /** The size the drawing is described in. */
  columns: number
  rows: number
  /** The share of that size the sketch is made at: lower gives coarser blocks. */
  detail: number
  /** How many cells of the field one block of the sketch covers. */
  block: number
  /** How strongly a blend between two tones is broken into a pattern of the two; 0 leaves it out. */
  dither?: number
  paint: (brush: BlockBrush) => void
}

/** A grey edge between two parts lies within this spread of its channels, and a tone counts as colored beyond the other. */
const greyWithin = 26
const coloredBeyond = 40
/** A cell of the sketch is there when it is at least this opaque. */
const opaqueFrom = 120
const thinnestLine = 1.5
const smallestOval = 1.05

const spreadOf = (tone: Tone) => Math.max(...tone) - Math.min(...tone)

/** The tone a cell of the sketch becomes: the nearest of the tones the drawing was painted with. */
export function nearestTone(cell: Tone, tones: readonly Tone[], shift = 0): Tone {
  const grey = spreadOf(cell) < greyWithin
  let nearest = tones[0]!
  let least = Infinity
  for (const tone of tones) {
    // A grey edge between a coat and its white must not land on a colored tone, such as the pink of an ear.
    if (grey && spreadOf(tone) > coloredBeyond) continue
    const apart = (tone[0] - cell[0] - shift) ** 2 + (tone[1] - cell[1] - shift) ** 2 + (tone[2] - cell[2] - shift) ** 2
    if (apart < least) {
      least = apart
      nearest = tone
    }
  }
  return nearest
}

const readTone = (tone: string): Tone => [1, 3, 5].map(at => Number.parseInt(tone.slice(at, at + 2), 16)) as unknown as Tone

/** Paints the drawing on its canvas, one canvas pixel per cell of the field, and sizes the canvas to that grid. */
export function paintBlockDrawing(canvas: HTMLCanvasElement, drawing: BlockDrawing, pitch: number) {
  const sketch = document.createElement('canvas')
  sketch.width = Math.round(drawing.columns * drawing.detail)
  sketch.height = Math.round(drawing.rows * drawing.detail)
  const context = sketch.getContext('2d', { willReadFrequently: true })
  const shown = canvas.getContext('2d')
  if (!context || !shown) return
  context.scale(drawing.detail, drawing.detail)
  context.lineCap = 'round'
  const tones = new Map<string, Tone>()
  const use = <Tone extends Paint>(tone: Tone): Tone => {
    if (typeof tone === 'string') tones.set(tone, readTone(tone))
    return tone
  }
  const trace = (points: readonly Spot[]) => {
    context.beginPath()
    points.forEach(([left, top], index) => (index ? context.lineTo(left, top) : context.moveTo(left, top)))
  }
  const placed: [number, number, string][] = []
  drawing.paint({
    oval(left, top, wide, tall, tone) {
      context.fillStyle = use(tone)
      context.beginPath()
      context.ellipse(left, top, Math.max(wide, smallestOval), Math.max(tall, smallestOval), 0, 0, Math.PI * 2)
      context.fill()
    },
    shape(points, tone) {
      context.fillStyle = use(tone)
      trace(points)
      context.fill()
    },
    line(points, tone, thick = thinnestLine) {
      context.strokeStyle = use(tone)
      context.lineWidth = Math.max(thick, thinnestLine)
      trace(points)
      context.stroke()
    },
    blend(from, to, fromTone, toTone) {
      const gradient = context.createLinearGradient(...from, ...to)
      gradient.addColorStop(0, use(fromTone))
      gradient.addColorStop(1, use(toTone))
      return gradient
    },
    cells(tone, ...spots) {
      use(tone)
      for (const [column, row] of spots) placed.push([column, row, tone])
    },
  })

  const image = context.getImageData(0, 0, sketch.width, sketch.height)
  const cells = image.data
  const painted = [...tones.values()]
  for (let index = 0; index < cells.length; index += 4) {
    if (cells[index + 3]! < opaqueFrom) {
      cells[index + 3] = 0
      continue
    }
    const column = (index / 4) % sketch.width
    const row = Math.floor(index / 4 / sketch.width)
    const shift = drawing.dither ? (bayerMatrix[(row % 4) * 4 + (column % 4)]! / 16 - 0.5) * drawing.dither : 0
    cells.set(nearestTone([cells[index]!, cells[index + 1]!, cells[index + 2]!], painted, shift), index)
    cells[index + 3] = 255
  }
  for (const [column, row, tone] of placed) {
    const index = (row * sketch.width + column) * 4
    cells.set(tones.get(tone)!, index)
    cells[index + 3] = 255
  }
  context.putImageData(image, 0, 0)

  canvas.width = sketch.width * drawing.block
  canvas.height = sketch.height * drawing.block
  canvas.style.width = `${canvas.width * pitch}px`
  canvas.style.height = `${canvas.height * pitch}px`
  shown.imageSmoothingEnabled = false
  shown.drawImage(sketch, 0, 0, canvas.width, canvas.height)
}
