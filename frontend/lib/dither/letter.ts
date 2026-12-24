import { plantSettings } from '~/config/plants'
import { drawnLetter } from '~/lib/brand/wordmark'
import type { DrawnFigure } from '~/lib/field/figures'

/** A drawn figure as cells, the y of the wordmark unless another is given: every cell the line covers for more than half, counted from its first row. */
export function letterCells(columns: number, figure: DrawnFigure = drawnLetter): { cells: [number, number][]; rows: number } {
  const { detail, covered } = plantSettings.letter
  const { box, path, lineWidth } = figure
  const cell = box.width / columns
  const rows = Math.ceil(box.height / cell)
  const sketch = document.createElement('canvas')
  sketch.width = columns * detail
  sketch.height = rows * detail
  const context = sketch.getContext('2d')
  if (!context) return { cells: [], rows: 0 }
  context.scale(detail / cell, detail / cell)
  context.translate(-box.left, -box.top)
  context.lineWidth = lineWidth
  context.lineJoin = 'round'
  context.stroke(new Path2D(path))
  const alpha = context.getImageData(0, 0, sketch.width, sketch.height).data
  const cells: [number, number][] = []
  for (let column = 0; column < columns; column++) {
    for (let row = 0; row < rows; row++) {
      let sum = 0
      for (let down = 0; down < detail; down++) {
        for (let across = 0; across < detail; across++) sum += alpha[((row * detail + down) * sketch.width + column * detail + across) * 4 + 3]! / 255
      }
      if (sum / (detail * detail) > covered) cells.push([column, row])
    }
  }
  if (!cells.length) return { cells, rows: 0 }
  const firstRow = Math.min(...cells.map(([, row]) => row))
  return { cells: cells.map(([column, row]) => [column, row - firstRow]), rows: Math.max(...cells.map(([, row]) => row)) - firstRow + 1 }
}
