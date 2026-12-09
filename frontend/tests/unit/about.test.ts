import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { boardStickers, catNames, markTreatments } from '~/config/about'
import { menuLinks } from '~/config/menu'
import { motion } from '~/config/motion'
import { codeLanguages, smallProjects } from '~/config/projects'
import english from '~/i18n/locales/en.json'
import dutch from '~/i18n/locales/nl.json'
import { nearestTone } from '~/lib/dither/blockDrawing'
import { heartRows } from '~/lib/drawings/cats'
import { buildRibbon, ditherRibbon, lightRibbon, ribbonGrid, ribbonPicture, ribbonPose } from '~/lib/scenes/ribbon'

const languages = { dutch, english }
const stickerFolder = fileURLToPath(new URL('../../public/stickers/', import.meta.url))

describe('the small projects', () => {
  it.each(Object.entries(languages))('have their sentence in %s', (name, messages) => {
    const sentences: Record<string, string> = messages.also_made.projects
    expect(Object.keys(sentences).sort()).toEqual(smallProjects.map(project => project.id).sort())
    for (const project of smallProjects) expect(sentences[project.id], project.id).toBeTruthy()
  })

  it('lead somewhere safe when they are out, and name a language that has a logo', () => {
    for (const project of smallProjects) {
      if ('link' in project) expect(project.link).toMatch(/^https:\/\//)
      if ('language' in project) expect(codeLanguages[project.language]).toBeTruthy()
    }
  })

  it('include one that is still on the way', () => {
    expect(smallProjects.some(project => !('link' in project))).toBe(true)
  })
})

describe('the stickers', () => {
  it.each(Object.entries(languages))('have a name in %s', (name, messages) => {
    const names: Record<string, string> = messages.stickers.names
    expect(Object.keys(names).sort()).toEqual(boardStickers.map(sticker => sticker.id).sort())
    expect(messages.stickers.sticker).toContain('{name}')
  })

  it('are files in the folder of stickers, and start on the board', () => {
    for (const sticker of boardStickers) {
      expect(existsSync(`${stickerFolder}${sticker.file}`), sticker.file).toBe(true)
      expect(sticker.left).toBeGreaterThanOrEqual(0)
      expect(sticker.left).toBeLessThan(1)
      expect(sticker.top).toBeGreaterThanOrEqual(0)
      expect(sticker.top).toBeLessThan(1)
    }
  })

  it('give every mascot its credit', () => {
    const credits = readFileSync(`${stickerFolder}CREDITS.txt`, 'utf8')
    const mascots = boardStickers.filter(sticker => 'mascot' in sticker)
    expect(mascots.length).toBeGreaterThan(0)
    for (const mascot of mascots) expect(credits, mascot.file).toContain(mascot.file)
  })
})

describe('the section about Desley', () => {
  it('has its link in the menu', () => {
    expect(menuLinks.some(link => 'section' in link && link.section === 'over')).toBe(true)
  })

  it.each(Object.entries(languages))('names the cats and the treatments of the mark in %s', (name, messages) => {
    const cats: Record<string, string> = messages.about.cats
    for (const cat of catNames) {
      expect(cats[cat], cat).toBeTruthy()
      expect(cats[`${cat}_purrs`], cat).toBeTruthy()
    }
    expect(Object.keys(messages.about.mark.treatments)).toEqual([...markTreatments])
    expect(messages.about.mark.label).toContain('{treatment}')
  })

  it('keeps the large plant under the ceiling for scenery', () => {
    expect(motion.scenery.tilePlant).toBeLessThanOrEqual(motion.sceneryCeiling)
  })
})

describe('a block drawing', () => {
  const coat = [133, 130, 125] as const
  const white = [241, 237, 228] as const
  const pink = [217, 154, 154] as const

  it('cuts a cell to the nearest tone it was painted with', () => {
    expect(nearestTone([130, 128, 126], [coat, white, pink])).toBe(coat)
    expect(nearestTone([236, 232, 226], [coat, white, pink])).toBe(white)
    expect(nearestTone([215, 150, 150], [coat, white, pink])).toBe(pink)
  })

  it('never turns a grey edge into a colored tone', () => {
    // Halfway between the coat and the white lies nearer to the pink than to either, but it is grey.
    const edge = [190, 186, 180] as const
    expect(nearestTone(edge, [coat, white, pink])).not.toBe(pink)
  })

  it('has a heart of rows of the same width', () => {
    expect(new Set(heartRows.map(row => row.length)).size).toBe(1)
  })
})

describe('the ribbon on the screen', () => {
  const points = buildRibbon()
  const light = new Uint8Array(ribbonGrid.columns * ribbonGrid.rows)
  const depth = new Float32Array(light.length)
  const lit = (seconds: number) => {
    const pose = ribbonPose(seconds)
    lightRibbon(points, pose.turn, pose.tilt, light, depth)
    return [...light]
  }

  it('is the same every time it is built', () => {
    expect([...buildRibbon()]).toEqual([...points])
  })

  it('is drawn the same for the same moment, and differently a moment later', () => {
    const first = lit(1)
    expect(lit(1)).toEqual(first)
    expect(lit(1.4)).not.toEqual(first)
  })

  it('stands inside its picture with room around it, and has a hole in the middle', () => {
    const cells = lit(0.16)
    const filled = cells.filter(Boolean).length
    expect(filled).toBeGreaterThan(light.length * 0.1)
    expect(filled).toBeLessThan(light.length * 0.7)
    for (let column = 0; column < ribbonGrid.columns; column++) expect(cells[column]).toBe(0)
  })

  it('is written in the dither of the field: lit cells get pixels, empty cells none', () => {
    lit(0.16)
    const pixels = new Uint8ClampedArray(ribbonPicture.width * ribbonPicture.height * 4)
    ditherRibbon(light, pixels)
    let shown = 0
    for (let pixel = 3; pixel < pixels.length; pixel += 4) if (pixels[pixel]) shown++
    expect(shown).toBeGreaterThan(0)
    expect(shown).toBeLessThan(light.filter(Boolean).length * ribbonGrid.blocksAcross * ribbonGrid.blocksDown)
    // The top row of cells is empty, so the top rows of pixels are too.
    expect(pixels.subarray(0, ribbonPicture.width * 4).every(value => value === 0)).toBe(true)
  })
})
