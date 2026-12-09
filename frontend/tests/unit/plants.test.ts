import { describe, expect, it } from 'vitest'
import { fieldSettings } from '~/config/field'
import { motion } from '~/config/motion'
import { plantSettings } from '~/config/plants'
import { describePlant, plantCells, plantParts, readPlantTones } from '~/lib/dither/plant'
import { createRandom } from '~/lib/dither/random'
import { nearestClearSpot, placeCells, standsClear, stirOf } from '~/lib/field/openGrass'
import { eyeDistance, recedeFlat, rideRoller, rollerRadius } from '~/lib/field/roller'

describe('the seeded random', () => {
  it('gives the same run for the same seed, between 0 and 1', () => {
    const first = createRandom(7)
    const second = createRandom(7)
    const run = Array.from({ length: 50 }, first)
    expect(run).toEqual(Array.from({ length: 50 }, second))
    expect(run.every(value => value >= 0 && value < 1)).toBe(true)
  })

  it('gives another run for another seed', () => {
    expect(createRandom(7)()).not.toBe(createRandom(8)())
  })
})

describe('a plant', () => {
  it('is the same for the same seed and shape', () => {
    expect(describePlant(42)).toEqual(describePlant(42))
    expect(plantCells(describePlant(42), 1)).toEqual(plantCells(describePlant(42), 1))
    expect(describePlant(42)).not.toEqual(describePlant(43))
  })

  it('takes the shape it is given and the bloom it is told', () => {
    const plant = describePlant(3, { columns: 11, rows: 14, leaves: 3, bloomSize: 4, bloom: 2 })
    expect(plant).toMatchObject({ columns: 11, rows: 14, bloomSize: 4, bloom: 'pink' })
    expect(plant.leaves).toHaveLength(3)
    expect(plant.leaves.map(leaf => leaf.side)).toEqual([-1, 1, -1])
  })

  it('is open ground before it grows', () => {
    expect(plantCells(describePlant(5), 0).some(code => code > 0)).toBe(false)
  })

  it('has only a stem and leaves halfway, and a bloom with a heart when grown', () => {
    const partsAt = (growth: number) => new Set([...plantCells(describePlant(5), growth)].filter(code => code > 0).map(code => plantParts[(code - 1) >> 1]))
    expect(partsAt(0.5)).toEqual(new Set(['stem', 'leaf']))
    expect(partsAt(1)).toEqual(new Set(['stem', 'leaf', 'bloom', 'heart']))
  })

  it('covers more cells at every step of its growth', () => {
    const plant = describePlant(9)
    const covered = Array.from({ length: plantSettings.growthSteps + 1 }, (unused, step) => plantCells(plant, step / plantSettings.growthSteps).filter(code => code > 0).length)
    expect(covered).toEqual([...covered].sort((first, second) => first - second))
    expect(covered.at(-1)).toBeGreaterThan(covered[0]!)
  })

  it('is drawn in a light and a dark tone of each part', () => {
    const codes = new Set(plantCells(describePlant(5), 1))
    expect(codes.has(1) && codes.has(2)).toBe(true)
    expect(codes.has(5) && codes.has(6)).toBe(true)
  })

  it('reads its tones from the design tokens', () => {
    const tones = readPlantTones(token => ` ${token} `)
    expect(tones.stem).toEqual(['--stem-light', '--stem-dark'])
    expect(tones['bloom-peach']).toEqual(['--bloom-peach-light', '--bloom-peach-dark'])
    expect(Object.keys(tones)).toHaveLength(3 + plantSettings.bloomNames.length)
  })

  it('grows within the ceiling for scenery, and so does the letter', () => {
    expect(motion.scenery.plantGrowth).toBeLessThanOrEqual(motion.sceneryCeiling)
    expect(motion.scenery.letterFlower + motion.scenery.letterSpread).toBeLessThanOrEqual(motion.sceneryCeiling)
  })
})

describe('the horizon roller', () => {
  const roller = { radius: 200, edge: 1000, windowWidth: 1200, eyeDistance: 880 }

  it('is small at the top of the page and full size after half a window', () => {
    const full = 800 * fieldSettings.roller.share.wide
    expect(rollerRadius(800, false, 0)).toBeCloseTo(full * fieldSettings.roller.least)
    expect(rollerRadius(800, false, 400)).toBeCloseTo(full)
    expect(rollerRadius(800, false, 4000)).toBeCloseTo(full)
    expect(rollerRadius(800, true, 4000)).toBeCloseTo(800 * fieldSettings.roller.share.narrow)
    expect(eyeDistance(800)).toBeCloseTo(880)
  })

  it('leaves a block flat while it is a radius or more below the horizon', () => {
    expect(rideRoller({ left: 0, top: 1300, height: 40 }, roller)).toBe('flat')
    expect(rideRoller({ left: 0, top: 1180, height: 40 }, roller)).toBe('flat')
  })

  it('tips a block back as it nears the horizon, around the eye', () => {
    const ride = rideRoller({ left: 100, top: 1080, height: 40 }, roller)
    expect(ride).toMatchObject({ transformOrigin: '500px -80px' })
    expect((ride as { transform: string }).transform).toContain('rotateX(0.5rad)')
    expect((ride as { transform: string }).transform).toContain('perspective(880px)')
  })

  it('has a block gone once it has turned a quarter over the roller', () => {
    expect(rideRoller({ left: 0, top: 860, height: 40 }, roller)).toBe('gone')
  })

  it('with a flat horizon shrinks a plant near the horizon and hides it at the end', () => {
    expect(recedeFlat(150, 150)).toBeNull()
    const near = recedeFlat(75, 150)!
    expect(near.scale).toBeGreaterThan(0)
    expect(near.scale).toBeLessThan(1)
    expect(near.hidden).toBe(false)
    expect(recedeFlat(-400, 150)!.hidden).toBe(true)
  })
})

describe('open grass', () => {
  const blocks = [{ left: 100, right: 500, top: 300, height: 100, text: [], solid: true }]

  it('is clear beside, above and below a block, with room to spare', () => {
    expect(standsClear(300, 350, blocks)).toBe(false)
    expect(standsClear(520, 350, blocks)).toBe(false)
    expect(standsClear(540, 350, blocks)).toBe(true)
    expect(standsClear(300, 280, blocks)).toBe(true)
    expect(standsClear(300, 470, blocks)).toBe(false)
    expect(standsClear(300, 480, blocks)).toBe(true)
  })

  it('keeps a clear spot where it is and moves one on content to the nearest grass', () => {
    expect(nearestClearSpot(700, 350, blocks, 1200)).toEqual([700, 350])
    expect(nearestClearSpot(480, 350, blocks, 1200)).toEqual([540, 350])
  })

  it('finds nothing when content fills everything nearby', () => {
    expect(nearestClearSpot(300, 350, [{ left: 0, right: 1200, top: 0, height: 2000, text: [], solid: true }], 1200)).toBeNull()
  })

  it('keeps only the lines of a block of text clear, not the whole width it spans', () => {
    const title = [{ left: 0, right: 1200, top: 300, height: 100, text: [{ left: 0, right: 400, top: 300, bottom: 400 }], solid: false }]
    expect(standsClear(200, 350, title)).toBe(false)
    expect(standsClear(420, 350, title)).toBe(false)
    expect(standsClear(800, 350, title)).toBe(true)
    expect(nearestClearSpot(800, 350, title, 1200)).toEqual([800, 350])
  })

  it('never puts a plant against the edge of the window', () => {
    expect(nearestClearSpot(10, 900, blocks, 1200)).toEqual([30, 900])
  })

  it('lays cells out around their middle, and slants them', () => {
    expect(placeCells([[0, 0], [2, 0]], 3, 1, 10, 0, [100, 50])).toEqual([[90, 50], [110, 50]])
    const [first] = placeCells([[2, 0]], 3, 1, 10, Math.PI / 2, [100, 50])
    expect(first![0]).toBeCloseTo(100)
    expect(first![1]).toBeCloseTo(40)
  })
})

describe('a flower under the pointer', () => {
  it('stands up taller and leans away', () => {
    const stirred = stirOf(20, 0, 30, false)!
    expect(stirred.scale).toBeGreaterThan(1)
    expect(stirred.degrees).toBeGreaterThan(0)
    expect(stirOf(-20, 0, 30, false)!.degrees).toBeLessThan(0)
  })

  it('keeps still when the pointer is far, and when it is a large plant', () => {
    expect(stirOf(200, 0, 30, false)).toBeNull()
    expect(stirOf(20, 0, plantSettings.stir.widest, false)).toBeNull()
  })

  it('keeps still on the roller', () => {
    expect(stirOf(20, 0, 30, true)).toBeNull()
  })
})
