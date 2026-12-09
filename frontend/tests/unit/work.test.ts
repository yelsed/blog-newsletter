import { describe, expect, it } from 'vitest'
import { menuLinks, menuSettings } from '~/config/menu'
import { motion } from '~/config/motion'
import { confettiSettings, featuredProjects, inviteAnswers, openSourceProjects, streetSettings } from '~/config/projects'
import english from '~/i18n/locales/en.json'
import dutch from '~/i18n/locales/nl.json'
import { movePieces, throwPieces } from '~/lib/dither/confetti'
import { createRandom } from '~/lib/dither/random'
import { vineCells } from '~/lib/dither/vine'
import { createSpring, settleSpring, stepSpring } from '~/lib/motion/spring'
import { buildStreet, streetSun } from '~/lib/scenes/street'

const languages = { dutch, english }

describe('the projects', () => {
  it.each(Object.entries(languages))('have their sentences in %s', (name, messages) => {
    const sentences: Record<string, { text: string, aside: string, link: string }> = messages.work.projects
    for (const project of featuredProjects) {
      expect(sentences[project.id]?.text, project.id).toBeTruthy()
      expect(sentences[project.id]?.aside, project.id).toBeTruthy()
      expect(sentences[project.id]?.link, project.id).toBeTruthy()
    }
    expect(Object.keys(sentences).sort()).toEqual(featuredProjects.map(project => project.id).sort())
  })

  it.each(Object.entries(languages))('have a sentence for every open source row in %s', (name, messages) => {
    const rows: Record<string, string> = messages.open_source.rows
    expect(Object.keys(rows).sort()).toEqual(openSourceProjects.map(project => project.id).sort())
  })

  it('lead somewhere safe, and a drawn browser window has an address to show', () => {
    for (const project of [...featuredProjects, ...openSourceProjects]) expect(project.link).toMatch(/^https:\/\//)
    for (const project of featuredProjects) if (project.picture === 'browser') expect(project.address).toBeTruthy()
  })

  it.each(Object.entries(languages))('have a line for every answer to the invitation in %s', (name, messages) => {
    const invite: Record<string, string> = messages.invite
    for (const answer of inviteAnswers) {
      expect(invite[`answer_${answer}`]).toBeTruthy()
      expect(invite[`guests_${answer}`]).toBeTruthy()
    }
  })
})

describe('the menu', () => {
  it.each(Object.entries(languages))('has a name for every link in %s', (name, messages) => {
    const names: Record<string, string> = messages.menu
    for (const link of menuLinks) expect(names[link.id], link.id).toBeTruthy()
  })

  it('gives every link one place to lead', () => {
    for (const link of menuLinks) expect(Boolean('section' in link) !== Boolean('address' in link), link.id).toBe(true)
  })
})

describe('the spring', () => {
  const settings = menuSettings.spring
  const run = (spring: ReturnType<typeof createSpring<'width'>>, frames: number) => {
    for (let frame = 0; frame < frames; frame++) if (stepSpring(spring, 16, settings)) return frame
    return frames
  }

  it('comes to rest on its target within the time feedback may take', () => {
    const spring = createSpring(['width'])
    spring.target.width = 200
    const frames = run(spring, 200)
    expect(spring.current.width).toBe(200)
    expect(spring.velocity.width).toBe(0)
    expect(frames * 16).toBeLessThanOrEqual(motion.feedbackCeiling * 2)
  })

  it('follows a new target halfway without a jump', () => {
    const spring = createSpring(['width'])
    spring.target.width = 200
    run(spring, 4)
    const halfway = spring.current.width
    expect(halfway).toBeGreaterThan(0)
    expect(halfway).toBeLessThan(200)
    spring.target.width = 0
    stepSpring(spring, 16, settings)
    expect(Math.abs(spring.current.width - halfway)).toBeLessThan(40)
    run(spring, 200)
    expect(spring.current.width).toBe(0)
  })

  it('does not leap after a frame that took long', () => {
    const spring = createSpring(['width'])
    spring.target.width = 200
    stepSpring(spring, 5000, settings)
    expect(spring.current.width).toBeLessThan(200)
  })

  it('stands on its target at once when it is settled', () => {
    const spring = createSpring(['width'])
    spring.target.width = 80
    settleSpring(spring)
    expect(spring.current.width).toBe(80)
  })
})

describe('the vine', () => {
  it('is the same for the same numbers', () => {
    expect(vineCells(60, 120)).toEqual(vineCells(60, 120))
  })

  it('is not there until it is long enough to read', () => {
    expect(vineCells(menuSettings.vine.shortest - 1, 120)).toEqual([])
    expect(vineCells(0, 120)).toEqual([])
  })

  it('grows longer, keeps its tip inside the canvas, and carries leaves and a bloom', () => {
    const short = vineCells(30, 120)
    const long = vineCells(90, 120)
    const full = vineCells(500, 120)
    const reach = (cells: typeof short) => Math.max(...cells.map(cell => cell.along))
    expect(reach(long)).toBeGreaterThan(reach(short))
    expect(reach(full)).toBeLessThan(120)
    expect(Math.min(...full.map(cell => cell.across))).toBeGreaterThanOrEqual(0)
    expect(Math.max(...full.map(cell => cell.across))).toBeLessThan(menuSettings.vine.cells)
    const tones = new Set(long.map(cell => cell.tone))
    for (const tone of ['stem-light', 'leaf-light', 'bloom-light', 'heart', 'rim'] as const) expect(tones).toContain(tone)
  })

  it('paints the rim first, so it never lies over the plant', () => {
    const cells = vineCells(60, 120)
    const firstOfThePlant = cells.findIndex(cell => cell.tone !== 'rim')
    expect(cells.slice(firstOfThePlant).some(cell => cell.tone === 'rim')).toBe(false)
  })
})

describe('the confetti', () => {
  it('leaves the middle upward and comes down again', () => {
    const pieces = throwPieces(80, 60, createRandom(3))
    expect(pieces).toHaveLength(confettiSettings.pieces)
    expect(pieces.every(piece => piece.upward < 0 && piece.tone >= 0 && piece.tone < confettiSettings.tones.length)).toBe(true)
    const started = pieces.map(piece => piece.row)
    movePieces(pieces)
    expect(pieces.every((piece, index) => piece.row < started[index]!)).toBe(true)
    for (let step = 0; step < confettiSettings.steps; step++) movePieces(pieces)
    expect(pieces.every(piece => piece.upward > 0)).toBe(true)
  })

  it('is over within the time scenery may take', () => {
    expect(motion.scenery.confetti).toBeLessThanOrEqual(motion.sceneryCeiling)
  })
})

describe('the street', () => {
  it('is the same model every time, in whole triangles', () => {
    const street = buildStreet()
    expect(street).toEqual(buildStreet())
    expect(street.length % (7 * 3)).toBe(0)
    expect(street.every(Number.isFinite)).toBe(true)
  })

  it('has ground for the shadows and trees that grow', () => {
    const street = buildStreet()
    const surfaces = new Set<number>()
    for (let corner = 6; corner < street.length; corner += 7) surfaces.add(street[corner]!)
    expect([...surfaces].sort()).toEqual([0, 1, 2])
  })

  it('throws its shadows to the other side when the sun crosses the sky, and longer when the sun is low', () => {
    const fromTheLeft = streetSun([-0.6, -0.8], 0.5)
    const fromTheRight = streetSun([0.6, -0.8], 0.5)
    expect(Math.sign(fromTheLeft[0])).not.toBe(Math.sign(fromTheRight[0]))
    expect(Math.hypot(...streetSun([0, -1], 1))).toBeGreaterThan(Math.hypot(...streetSun([0, -1], 0)))
    expect(Math.hypot(...streetSun([0, -1], 0))).toBeCloseTo(streetSettings.slope.high)
  })
})
