/** The 4 by 4 ordered dither matrix every drawing on the page shares, row by row. */
export const bayerMatrix = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5] as const

/** The level, between 0 and 1, above which the cell at this place is lit. */
export function bayerThreshold(column: number, row: number): number {
  return (bayerMatrix[(row % 4) * 4 + (column % 4)]! + 0.5) / 16
}

/** The width of a cell of the field where this element stands. Only in the browser. */
export function fieldPitch(element: Element): number {
  return measurePitch(Number.parseFloat(getComputedStyle(element).getPropertyValue('--field-cell')), window.devicePixelRatio)
}

/**
 * The width of one cell in CSS pixels. A cell covers a whole number of device pixels;
 * otherwise a zoomed window or an odd screen density shows moire in the dither.
 */
export function measurePitch(cell: number, devicePixelRatio: number): number {
  return Math.max(1, Math.round(cell * devicePixelRatio)) / devicePixelRatio
}
