import { describe, expect, it } from 'vitest'
import { bayerMatrix, bayerThreshold, measurePitch } from '~/lib/dither/bayer'
import { describeFlag } from '~/lib/dither/flag'
import { flagColors, flagGrid } from '~/config/flags'

describe('the Bayer threshold', () => {
  it('gives each of the sixteen cells its own step between 0 and 1', () => {
    const thresholds = new Set<number>()
    for (let row = 0; row < 4; row++) {
      for (let column = 0; column < 4; column++) thresholds.add(bayerThreshold(column, row))
    }
    expect(thresholds.size).toBe(16)
    expect(Math.min(...thresholds)).toBe(0.5 / 16)
    expect(Math.max(...thresholds)).toBe(15.5 / 16)
  })

  it('repeats every four cells in both directions', () => {
    expect(bayerThreshold(5, 6)).toBe(bayerThreshold(1, 2))
    expect(bayerThreshold(1, 2)).toBe((bayerMatrix[2 * 4 + 1]! + 0.5) / 16)
  })
})

describe('the grid pitch', () => {
  it('covers a whole number of device pixels, so the dither shows no moire', () => {
    expect(measurePitch(3, 1)).toBe(3)
    expect(measurePitch(3, 2)).toBe(3)
    expect(measurePitch(3, 1.5)).toBeCloseTo(5 / 1.5)
    expect(measurePitch(3, 0.2)).toBe(1 / 0.2)
  })
})

describe('the flag', () => {
  it('paints every cloth cell once', () => {
    const cells = describeFlag('nl', 0)
    expect(cells).toHaveLength(flagGrid.clothColumns * flagGrid.clothRows)
    expect(new Set(cells.map(cell => `${cell.column} ${cell.row}`)).size).toBe(cells.length)
  })

  it('gives the Dutch flag red above white above blue at the pole', () => {
    const atPole = describeFlag('nl', 0).filter(cell => cell.column === flagGrid.poleColumns)
    const tones = atPole.sort((first, second) => first.row - second.row).map(cell => cell.color.join(' '))
    expect(tones[0]).toBe(flagColors.nl.red.join(' '))
    expect(tones[6]).toBe(flagColors.nl.white.join(' '))
    expect(tones[12]).toBe(flagColors.nl.blue.join(' '))
  })

  it('puts the red cross through the middle of the British flag', () => {
    const cells = describeFlag('en', 0)
    const middle = cells.filter(cell => cell.column === flagGrid.poleColumns + 9)
    expect(middle.every(cell => cell.color[0] > cell.color[2])).toBe(true)
  })

  it('stays inside the canvas while it waves, and the same wave paints the same flag', () => {
    for (const wave of [0, 1.2, 7.7, 40]) {
      const cells = describeFlag('en', wave)
      expect(cells.every(cell => cell.row >= 0 && cell.row < flagGrid.rows && cell.column < flagGrid.columns)).toBe(true)
      expect(describeFlag('en', wave)).toEqual(cells)
    }
    expect(describeFlag('nl', 4)).not.toEqual(describeFlag('nl', 0))
  })
})
