import { plantSettings } from '~/config/plants'
import type { FieldBlock } from './roller'

type Standing = Pick<FieldBlock, 'left' | 'right' | 'top' | 'height'>

/** A plant never grows through content: whether a spot in the page stands clear of every block. */
export function standsClear(pageLeft: number, pageTop: number, blocks: readonly Standing[]): boolean {
  const { beside, below, above } = plantSettings.clearance
  return !blocks.some(block => pageLeft + beside > block.left && pageLeft - beside < block.right && pageTop + below > block.top && pageTop - above < block.top + block.height)
}

/** A spot on text or a picture moves to the nearest open grass beside or below it. Null when there is none nearby. */
export function nearestClearSpot(pageLeft: number, pageTop: number, blocks: readonly Standing[], windowWidth: number): [number, number] | null {
  const { reach, step, edge } = plantSettings.search
  for (let distance = 0; distance <= reach; distance += step) {
    for (const [across, down] of [[0, 0], [1, 0], [-1, 0], [0, 1], [1, 1], [-1, 1]] as const) {
      const left = pageLeft + across * distance
      const top = pageTop + down * distance
      if (left > edge && left < windowWidth - edge && standsClear(left, top, blocks)) return [left, top]
    }
  }
  return null
}

/** Lays the cells of a letter out around a point, slanted. */
export function placeCells(cells: readonly (readonly [number, number])[], columns: number, rows: number, pitch: number, slant: number, centre: readonly [number, number]): [number, number][] {
  return cells.map(([column, row]) => {
    const along = (column - (columns - 1) / 2) * pitch
    const across = (row - (rows - 1) / 2) * pitch
    return [centre[0] + along * Math.cos(slant) + across * Math.sin(slant), centre[1] - along * Math.sin(slant) + across * Math.cos(slant)]
  })
}

/** How much a flower answers the pointer: how much taller it stands and how far it leans away. Null when it keeps still. */
export function stirOf(across: number, down: number, width: number, riding: boolean): { scale: number; degrees: number } | null {
  const { within, grow, leanOver, leanDegrees, widest } = plantSettings.stir
  const near = 1 - Math.hypot(across, down) / within
  // A flower that is going over the roller keeps still: the roller owns its transform origin, so a lean from there would throw it across the field.
  if (near <= 0 || width >= widest || riding) return null
  return { scale: 1 + grow * near, degrees: Math.max(-1, Math.min(1, across / leanOver)) * leanDegrees * near }
}
