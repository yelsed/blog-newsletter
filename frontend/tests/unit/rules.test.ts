import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { motion } from '~/config/motion'
import english from '~/i18n/locales/en.json'
import dutch from '~/i18n/locales/nl.json'

const root = fileURLToPath(new URL('../..', import.meta.url))

// Written before the tokens were locked. Each slice that rebuilds one of these takes it off the list.
const writtenBeforeTheTokens = [
  'components/AppFooter.vue',
  'components/NewsletterForm.vue',
  'components/StickerCard.vue',
  'components/TiltCard.vue',
  'components/TopicSticker.vue',
  'layouts/admin.vue',
  'pages/test.vue',
]
const isWrittenBeforeTheTokens = (file: string) =>
  writtenBeforeTheTokens.includes(file) || file.startsWith('pages/admin/') || file.startsWith('pages/newsletter/') || file.startsWith('components/admin/')

function vueFilesIn(folder: string): string[] {
  return readdirSync(join(root, folder), { withFileTypes: true }).flatMap(entry => {
    const path = join(folder, entry.name)
    if (entry.isDirectory()) return vueFilesIn(path)
    return entry.name.endsWith('.vue') ? [relative(root, join(root, path))] : []
  })
}
const checkedFiles = ['components', 'layouts', 'pages'].flatMap(vueFilesIn).filter(file => !isWrittenBeforeTheTokens(file))
const read = (file: string) => readFileSync(join(root, file), 'utf8')
const withoutComments = (styles: string) => styles.replace(/\/\*[\s\S]*?\*\//g, '')

const tokenSheets = ['assets/css/yelsed/tokens.css', 'assets/css/yelsed/yelsed-field.css', 'assets/css/tokens-before-yelsed.css', 'assets/css/main.css'].map(read).join('\n')
const definedTokens = new Set(tokenSheets.match(/--[a-z0-9-]+(?=\s*:)/g))
// Written on the page by the field while it runs.
const writtenByTheField = ['--sky-tall', '--fade-from', '--fade-to', '--fade-tile', '--fade-tile-size']
// Written by a part on itself while it runs: how a sticker lies, and how the mark leans and gives under a press.
const writtenByItsPart = ['--sticker-lean', '--tilt-down', '--tilt-across', '--pressed']

function stylesOf(file: string) {
  const blocks = [...read(file).matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(block => block[1])
  // A media query cannot read a custom property, so its condition is the one place a width is written out.
  return withoutComments(blocks.join('\n')).replace(/@media[^{]*\{/g, '@media {')
}

describe('the style rules', () => {
  it('checks the new components', () => {
    expect(checkedFiles).toContain('components/HomeField.vue')
    expect(checkedFiles).toContain('components/AppHeader.vue')
  })

  it.each(checkedFiles)('%s has no square bracket in a class', file => {
    const classes = [...read(file).matchAll(/\bclass="([^"]*)"/g)].map(found => found[1] ?? '')
    expect(classes.filter(value => value.includes('['))).toEqual([])
  })

  it.each(checkedFiles)('%s holds no raw color, size, angle or duration', file => {
    const rawValues = stylesOf(file).match(/#[0-9a-fA-F]{3,8}\b|\b\d+(?:\.\d+)?(?:px|rem|em|ms|s|deg|vw|vh|svh|lvh|dvh|svw|ch)\b/g)
    expect(rawValues ?? []).toEqual([])
  })

  it.each(checkedFiles)('%s uses only tokens that exist', file => {
    const used = new Set([...stylesOf(file).matchAll(/var\((--[a-z0-9-]+)/g)].map(found => found[1] ?? ''))
    const unknown = [...used].filter(token => !definedTokens.has(token) && !writtenByTheField.includes(token) && !writtenByItsPart.includes(token))
    expect(unknown).toEqual([])
  })

  it.each(['pill-link.css', 'language-toggle.css', 'press-button.css', 'section-heading.css', 'project-row.css', 'menu.css', 'small-project.css', 'sticker.css', 'block-drawing.css'])('the library part %s uses only tokens that exist', sheet => {
    const used = new Set([...withoutComments(read(`assets/css/yelsed/${sheet}`)).matchAll(/var\((--[a-z0-9-]+)/g)].map(found => found[1] ?? ''))
    expect([...used].filter(token => !definedTokens.has(token) && !writtenByItsPart.includes(token))).toEqual([])
  })
})

function keysOf(messages: object, prefix = ''): string[] {
  return Object.entries(messages).flatMap(([key, value]) =>
    typeof value === 'object' ? keysOf(value, `${prefix}${key}.`) : [`${prefix}${key}`])
}
function valuesOf(messages: object): string[] {
  return Object.values(messages).flatMap(value => (typeof value === 'object' ? valuesOf(value) : [value]))
}

describe('the two languages', () => {
  it('hold the same keys', () => {
    expect(keysOf(dutch).sort()).toEqual(keysOf(english).sort())
  })

  it('leave no sentence empty', () => {
    expect(valuesOf(dutch).filter(value => !value.trim())).toEqual([])
    expect(valuesOf(english).filter(value => !value.trim())).toEqual([])
  })
})

describe('the motion rule', () => {
  it('holds scenery to 800 ms and feedback to 300 ms', () => {
    expect(motion.sceneryCeiling).toBe(800)
    expect(motion.feedbackCeiling).toBe(300)
  })

  it('has no scenery that takes longer than the ceiling', () => {
    for (const duration of Object.values(motion.scenery)) expect(duration).toBeLessThanOrEqual(motion.sceneryCeiling)
  })

  it('sharpens the field from coarse to fine within the opening duration', () => {
    const ages = motion.fieldSharpening.map(step => step.until)
    expect(ages).toEqual([...ages].sort((first, second) => first - second))
    expect(Math.max(...ages)).toBeLessThanOrEqual(motion.scenery.fieldOpening)
  })

  it('names the same durations as the tokens', () => {
    const milliseconds = (token: string) => Number(tokenSheets.match(new RegExp(`${token}:\\s*(\\d+)ms`))?.[1])
    expect(milliseconds('--duration-scenery')).toBe(motion.sceneryCeiling)
    expect(milliseconds('--duration-feedback')).toBeLessThanOrEqual(motion.feedbackCeiling)
    expect(milliseconds('--duration-fill')).toBeLessThanOrEqual(motion.feedbackCeiling)
  })
})

describe('our own origin', () => {
  it('links no stylesheet or font from somebody else', () => {
    const sources = ['nuxt.config.ts', 'assets/css/main.css', 'assets/css/yelsed/fonts.css'].map(read).join('\n')
    expect(sources.match(/https?:\/\/(?!localhost)[^'"\s)]+/g) ?? []).toEqual([])
  })
})
