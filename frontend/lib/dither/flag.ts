import { flagColors, flagGrid, flagWave, type FlagCode } from '~/config/flags'
import type { Rgb255 } from '~/types/color'
import { bayerThreshold } from './bayer'

export interface FlagCell {
  column: number
  row: number
  color: Rgb255
}

export interface FlagPoleTones {
  pole: string
  knob: string
}

function dutchColor(row: number): Rgb255 {
  if (row < 4) return flagColors.nl.red
  return row < 9 ? flagColors.nl.white : flagColors.nl.blue
}

function britishColor(column: number, row: number): Rgb255 {
  const across = Math.abs(column - 9)
  const down = Math.abs(row - 6)
  if (across <= 1 || down <= 1) return flagColors.en.red
  if (across <= 2 || down <= 2) return flagColors.en.white
  const slant = Math.abs(across / 9 - down / 6)
  if (slant < 0.07) return flagColors.en.red
  return slant < 0.26 ? flagColors.en.white : flagColors.en.blue
}

const clothColor = (flag: FlagCode, column: number, row: number) => (flag === 'nl' ? dutchColor(row) : britishColor(column, row))

/** The cloth of a flag, cell by cell. It hangs in a wave, and the far side of each fold is darker, mixed in with ordered dither. */
export function describeFlag(flag: FlagCode, wave: number): FlagCell[] {
  const cells: FlagCell[] = []
  for (let column = 0; column < flagGrid.clothColumns; column++) {
    const phase = (column + wave) / 3
    const top = 2 + Math.round((Math.sin(phase) * 1.4 * column) / (flagGrid.clothColumns - 1))
    const light = 0.5 + 0.5 * Math.cos(phase)
    for (let row = 0; row < flagGrid.clothRows; row++) {
      const shaded = light < 0.5 * bayerThreshold(column, row)
      const color = clothColor(flag, column, row)
      cells.push({
        column: column + flagGrid.poleColumns,
        row: top + row,
        color: shaded ? [Math.round(color[0] * flagWave.shade), Math.round(color[1] * flagWave.shade), Math.round(color[2] * flagWave.shade)] : color,
      })
    }
  }
  return cells
}

export function paintFlag(canvas: HTMLCanvasElement, flag: FlagCode, wave: number, tones: FlagPoleTones) {
  canvas.width = flagGrid.columns
  canvas.height = flagGrid.rows
  const context = canvas.getContext('2d')
  if (!context) return
  context.fillStyle = tones.pole
  context.fillRect(1, 1, 1, flagGrid.rows - 1)
  context.fillStyle = tones.knob
  context.fillRect(0, 0, flagGrid.poleColumns, 2)
  for (const cell of describeFlag(flag, wave)) {
    context.fillStyle = `rgb(${cell.color.join(' ')})`
    context.fillRect(cell.column, cell.row, 1, 1)
  }
}
