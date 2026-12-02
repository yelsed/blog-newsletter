import { describe, expect, it } from 'vitest'
import { motion } from '~/config/motion'
import { revealCells, revealShare } from '~/lib/field/reveal'

describe('the reveal in dither', () => {
  const { levels, step, stagger, mostStaggered } = motion.reveal

  it('opens more cells at every step, and never closes one', () => {
    let open = revealCells(0)
    expect(open.filter(Boolean)).toHaveLength(0)
    for (const level of levels) {
      const next = revealCells(level)
      expect(next.filter(Boolean)).toHaveLength(level)
      open.forEach((wasOpen, cell) => { if (wasOpen) expect(next[cell]).toBe(true) })
      open = next
    }
  })

  it('brings the shadow in by a share that grows and stays below the whole', () => {
    const shares = levels.map((level, index) => revealShare(index))
    expect([...shares].sort((one, other) => one - other)).toEqual(shares)
    expect(shares[0]).toBeGreaterThan(0)
    expect(shares.at(-1)).toBeLessThan(1)
  })

  it('is over within the ceiling for scenery, also for the last block of a group', () => {
    expect(mostStaggered * stagger + levels.length * step).toBeLessThanOrEqual(motion.sceneryCeiling)
  })

  it('lets an arrival take no longer than the ceiling, with the call inside it', () => {
    expect(motion.scenery.arrival).toBeLessThanOrEqual(motion.sceneryCeiling)
    expect(motion.arrival.callAfter).toBeLessThan(motion.scenery.arrival)
  })
})
