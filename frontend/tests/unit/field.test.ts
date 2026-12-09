import { describe, expect, it } from 'vitest'
import { fieldSettings } from '~/config/field'
import { paletteAt, readDayKeys, toColor, toCssColor, type DayKey } from '~/lib/field/palette'
import { fitCanvas } from '~/lib/field/canvas'
import { measureScene, placeSun, skyRows, sunRadius } from '~/lib/field/scene'
import { paintStillGround, paintStillSky } from '~/lib/field/still'

const keys: DayKey<'field'>[] = [
  { at: 0, field: '#000000' },
  { at: 0.5, field: '#ff0000' },
  { at: 1, field: '#ffffff' },
]

describe('the palette by time of day', () => {
  it('reads a hex color as three channels from 0 to 1', () => {
    expect(toColor('#ff0080')).toEqual([1, 0, 128 / 255])
    expect(toCssColor([1, 0, 128 / 255])).toBe('rgb(255 0 128)')
  })

  it('gives the key itself at its own moment and at both ends of the day', () => {
    expect(paletteAt(keys, 0).field).toEqual([0, 0, 0])
    expect(paletteAt(keys, 0.5).field).toEqual([1, 0, 0])
    expect(paletteAt(keys, 1).field).toEqual([1, 1, 1])
  })

  it('mixes two neighbouring moments', () => {
    expect(paletteAt(keys, 0.25).field).toEqual([0.5, 0, 0])
    expect(paletteAt(keys, 0.75).field).toEqual([1, 0.5, 0.5])
  })

  it('builds the keys from the design tokens, and the tree line has no morning', () => {
    const asked: string[] = []
    const read = (token: string) => {
      asked.push(token)
      return token.startsWith('--day-position-') ? ' 0.5' : ' #102030 '
    }
    const day = readDayKeys(read)
    expect(day.sky).toHaveLength(5)
    expect(day.grass).toHaveLength(5)
    expect(day.treeline).toHaveLength(4)
    expect(day.sky[0]).toEqual({ at: 0.5, shade: '#102030', field: '#102030', glow: '#102030', disc: '#102030' })
    expect(asked).toContain('--sky-shade-dawn')
    expect(asked).toContain('--field-dry-night')
    expect(asked).toContain('--treeline-leaf-evening')
    expect(asked).not.toContain('--treeline-morning')
  })
})

const desktop = { scroll: 0, scrollRoom: 4000, windowWidth: 1280, windowHeight: 800, narrow: false, pitch: 3, sunOverride: null }

describe('the scene', () => {
  it('opens with a tall sky and folds it down to a slim strip while scrolling', () => {
    const opening = measureScene(desktop)
    expect(opening.horizon).toBe(Math.round((800 * fieldSettings.horizon.tallShare.wide) / 3) * 3)
    const scrolled = measureScene({ ...desktop, scroll: 2000 })
    expect(scrolled.horizon).toBe(fieldSettings.horizon.slim.wide)
    expect(measureScene({ ...desktop, scroll: 4000 }).horizon).toBeGreaterThan(scrolled.horizon)
  })

  it('keeps the horizon on whole cells', () => {
    for (const scroll of [0, 37, 111, 222, 333]) {
      expect(measureScene({ ...desktop, scroll, pitch: 3 }).horizon % 3).toBe(0)
    }
  })

  it('counts the rows of the sky exactly, also on a screen whose cells are not a whole number of pixels wide', () => {
    for (const pitch of [3, 3.2, 4 / 1.1, 5 / 1.5, 5 / 1.75, 8 / 2.625]) {
      for (let rows = 20; rows < 70; rows++) expect(skyRows({ ...measureScene(desktop), horizon: rows * pitch }, pitch)).toBe(rows)
    }
  })

  it('runs the day from 0 at the top to 1 at the bottom, also without room to scroll', () => {
    expect(measureScene(desktop).day).toBe(0)
    expect(measureScene({ ...desktop, scroll: 4000 }).day).toBe(1)
    expect(measureScene({ ...desktop, scroll: 9000 }).day).toBe(1)
    expect(measureScene({ ...desktop, scrollRoom: 0 }).day).toBe(0)
  })

  it('stands the sun at the right on a wide window and left of the middle on a narrow one', () => {
    expect(measureScene(desktop).sun.left).toBe(1280 * fieldSettings.sun.restLeft.wide)
    const phone = measureScene({ ...desktop, windowWidth: 390, narrow: true })
    expect(phone.narrow).toBe(true)
    expect(phone.sun.left).toBe(390 * fieldSettings.sun.restLeft.narrow)
  })

  it('takes narrow from the stylesheets, whatever the width in pixels', () => {
    expect(measureScene({ ...desktop, windowWidth: 900, narrow: true }).sun.left).toBe(900 * fieldSettings.sun.restLeft.narrow)
    expect(fieldSettings.narrowWindow).toBe('(max-width: 48rem)')
  })

  it('gives the sun the same size in the sky, on the still field and under the hand', () => {
    expect(sunRadius(measureScene(desktop))).toBe(fieldSettings.sun.radius.wide)
    expect(sunRadius(measureScene({ ...desktop, scroll: 2000 }))).toBeCloseTo(fieldSettings.horizon.slim.wide * fieldSettings.sun.radiusShare)
  })

  it('throws shadows away from the side the sun is on, as a direction of length one', () => {
    const scene = measureScene(desktop)
    expect(scene.toward[0]).toBeGreaterThan(0)
    expect(scene.toward[1]).toBeLessThan(0)
    expect(Math.hypot(...scene.toward)).toBeCloseTo(1)
  })

  it('keeps a dragged sun inside the sky', () => {
    const horizon = measureScene(desktop).horizon
    expect(placeSun(-500, -500, 1280, horizon)).toEqual({ left: fieldSettings.sun.reach.left[0], top: fieldSettings.sun.reach.top[0] })
    expect(placeSun(5000, 5000, 1280, horizon)).toEqual({ left: fieldSettings.sun.reach.left[1], top: fieldSettings.sun.reach.top[1] })
    const moved = measureScene({ ...desktop, sunOverride: placeSun(640, horizon / 2, 1280, horizon) })
    expect(moved.sun.left).toBe(640)
    expect(moved.sun.top).toBeCloseTo(horizon / 2)
    expect(moved.toward[0]).toBeCloseTo(0)
  })
})

describe('a canvas of cells', () => {
  const canvasOf = () => ({ width: 0, height: 0, style: { width: '', height: '' } }) as HTMLCanvasElement

  it('is as large on the page as its cells are wide', () => {
    const canvas = canvasOf()
    fitCanvas(canvas, 427, 64, 3)
    expect([canvas.width, canvas.height, canvas.style.width, canvas.style.height]).toEqual([427, 64, '1281px', '192px'])
  })

  it('takes its new size when only the width of a cell changes, as it does on a zoom step', () => {
    const canvas = canvasOf()
    fitCanvas(canvas, 427, 64, 3)
    fitCanvas(canvas, 427, 64, 3 / 1.1)
    expect(parseFloat(canvas.style.height)).toBeCloseTo(174.55, 1)
    expect(canvas.width).toBe(427)
  })

  it('leaves a canvas alone that already fits, because setting its size wipes it', () => {
    const canvas = canvasOf()
    fitCanvas(canvas, 427, 64, 3)
    let wiped = false
    Object.defineProperty(canvas, 'width', { get: () => 427, set: () => { wiped = true } })
    fitCanvas(canvas, 427, 64, 3)
    expect(wiped).toBe(false)
  })

  it('says a window without room has nothing to paint', () => {
    expect(fitCanvas(canvasOf(), 0, 64, 3)).toBe(false)
    expect(fitCanvas(canvasOf(), 427, 64, 3)).toBe(true)
  })
})

const sky = { shade: [0, 0, 1], field: [0, 1, 0], glow: [1, 1, 0], disc: [1, 1, 1], land: [0.2, 0.2, 0.2], leaf: [1, 0.5, 0] } as const
const grass = { shade: [0, 0.2, 0], field: [0, 0.6, 0], glow: [0.8, 1, 0.4], dry: [0.8, 0.8, 0.4] } as const

function tonesIn(cells: Uint8ClampedArray) {
  const tones = new Set<string>()
  for (let start = 0; start < cells.length; start += 4) tones.add(`${cells[start]} ${cells[start + 1]} ${cells[start + 2]} ${cells[start + 3]}`)
  return tones
}
const toneOf = (color: readonly number[]) => `${color.map(channel => Math.round(channel * 255)).join(' ')} 255`

describe('the still field, for a browser without WebGL', () => {
  const scene = measureScene(desktop)
  const columns = Math.ceil(1280 / 3)

  it('paints the sky in its own tones only, with the disc where the sun stands', () => {
    const rows = Math.ceil(scene.horizon / 3)
    const cells = paintStillSky({ columns, rows, pitch: 3, scene, palette: sky })
    expect(cells).toHaveLength(columns * rows * 4)
    const allowed = new Set(Object.values(sky).map(toneOf))
    expect([...tonesIn(cells)].every(tone => allowed.has(tone))).toBe(true)
    // Clouds may cover part of the disc, so count its cells: some are painted, and none far from the sun.
    const reach = fieldSettings.sun.radius.wide * 1.3
    let discCells = 0
    for (let index = 0; index < columns * rows; index++) {
      if (cells[index * 4] !== 255 || cells[index * 4 + 2] !== 255) continue
      discCells++
      const away = Math.hypot(((index % columns) + 0.5) * 3 - scene.sun.left, (Math.floor(index / columns) + 0.5) * 3 - scene.sun.top)
      expect(away).toBeLessThanOrEqual(reach)
    }
    expect(discCells).toBeGreaterThan(20)
  })

  it('paints the ground in its own tones only, lighter under the sun', () => {
    const rows = 120
    const cells = paintStillGround({ columns, rows, pitch: 3, scene, palette: grass })
    expect(cells).toHaveLength(columns * rows * 4)
    const allowed = new Set(Object.values(grass).map(toneOf))
    const tones = tonesIn(cells)
    expect([...tones].every(tone => allowed.has(tone))).toBe(true)
    expect(tones.has(toneOf(grass.glow))).toBe(true)
    expect(tones.has(toneOf(grass.field))).toBe(true)
  })

  it('paints the same picture twice', () => {
    const input = { columns, rows: 40, pitch: 3, scene, palette: grass }
    expect(paintStillGround(input)).toEqual(paintStillGround(input))
  })
})
