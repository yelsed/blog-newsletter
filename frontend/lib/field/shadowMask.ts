import { fieldSettings } from '~/config/field'
import type { Scene } from './scene'

/**
 * The pictures of the whole page the field shader samples its shadows from, kept small: one cell of the field per
 * pixel. `casters` holds every shape that throws a shadow, `calmZones` the lines of small text that keep calm
 * ground, and `standing` the plants again, flattened onto the ground and hinged at their foot, away from the sun.
 *
 * An element takes part with `data-cast`: `text` for its words, `box` for its boxes, `canvas` for a drawing. A
 * canvas that also carries `data-plant` stands up, and throws a standing shadow instead of a flat one.
 */
export interface ShadowMask {
  casters: HTMLCanvasElement
  calmZones: HTMLCanvasElement
  standing: HTMLCanvasElement
  /** Counts up each time `casters` and `calmZones` are drawn again, and each time `standing` is. */
  version: number
  standingVersion: number
  build: (stage: HTMLElement, pitch: number, scroll: number) => void
  /** Draws the standing shadows again when the plants, the mask or the sun changed. `grown` counts the growth steps of the plants. */
  buildStanding: (scene: Scene, grown: number) => void
}

interface StandingPlant {
  canvas: HTMLCanvasElement
  left: number
  /** Where its foot stands in the page. */
  base: number
  width: number
  height: number
}

/** The stretch of a shadow: a low sun makes it long. */
export const shadowStretch = (low: number) => fieldSettings.shadow.base + fieldSettings.shadow.lowSun * low * low

function castText(context: CanvasRenderingContext2D, element: Element, scroll: number) {
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
  const range = document.createRange()
  const boundsOf = (node: Text, from: number, length: number) => {
    range.setStart(node, from)
    range.setEnd(node, from + length)
    return range
  }
  const cast = (node: Text, from: number, piece: string) => {
    const bounds = boundsOf(node, from, piece.length).getBoundingClientRect()
    // Text that is not shown has no box, and no shadow.
    if (!bounds.width || !bounds.height) return
    const metrics = context.measureText(piece)
    // An older browser does not know the box of the font and gives the box of the piece itself.
    const ascent = metrics.fontBoundingBoxAscent ?? metrics.actualBoundingBoxAscent
    const descent = metrics.fontBoundingBoxDescent ?? metrics.actualBoundingBoxDescent
    // The piece is set on its baseline, in the middle of the line box the browser gave it.
    context.fillText(piece, bounds.left + window.scrollX, bounds.top + scroll + (bounds.height + ascent - descent) / 2)
  }
  for (let node = walker.nextNode() as Text | null; node; node = walker.nextNode() as Text | null) {
    // Each run of text is drawn in its own font: a part of a heading may be set in another weight.
    const style = getComputedStyle(node.parentElement ?? element)
    context.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
    // A canvas does not take the word `normal`, and would keep the spacing of the text before this.
    context.letterSpacing = style.letterSpacing === 'normal' ? '0px' : style.letterSpacing
    // A line can break after a hyphen, so a word is cut there too: every piece then stands on one line.
    for (const word of node.data.matchAll(/[^\s-]+-*|-+/g)) {
      // A long word that the browser broke inside has a box on each line, and is drawn letter by letter.
      if (boundsOf(node, word.index, word[0].length).getClientRects().length > 1) {
        // A letter outside the basic plane takes two places in the text, so the place is counted, not the letters.
        let place = word.index
        for (const letter of word[0]) {
          cast(node, place, letter)
          place += letter.length
        }
      }
      else cast(node, word.index, word[0])
    }
  }
}

export function createShadowMask(): ShadowMask {
  const casters = document.createElement('canvas')
  const calmZones = document.createElement('canvas')
  const standing = document.createElement('canvas')
  let plants: StandingPlant[] = []
  let standingDrawnFor = ''
  // How many pixels of the pictures one pixel of the page is. Kept from the build, so both pictures use the very same.
  let scale = 0

  const mask: ShadowMask = {
    casters,
    calmZones,
    standing,
    version: 0,
    standingVersion: 0,

    build(stage, pitch, scroll) {
      const pageWidth = document.documentElement.clientWidth
      const pageHeight = document.documentElement.scrollHeight
      scale = Math.min(1 / pitch, fieldSettings.shadowMask.tallest / pageHeight)
      const context = casters.getContext('2d')
      const calmContext = calmZones.getContext('2d')
      if (!context || !calmContext) return
      for (const canvas of [casters, calmZones]) {
        canvas.width = Math.ceil(pageWidth * scale)
        canvas.height = Math.min(fieldSettings.shadowMask.tallest, Math.ceil(pageHeight * scale))
      }
      context.setTransform(scale, 0, 0, scale, 0, 0)
      plants = []
      for (const element of stage.querySelectorAll<HTMLElement>('[data-cast]')) {
        const kind = element.dataset.cast
        // A block that still waits for its reveal casts no shadow, and one that is halfway casts one of the same
        // strength, so the shadow comes in with it.
        const revealing = element.closest<HTMLElement>('.dither-reveal')
        if (revealing?.classList.contains('waiting')) continue
        context.globalAlpha = Number(revealing?.dataset.revealShare ?? 1)
        if (kind === 'canvas' && 'plant' in element.dataset) {
          // A plant is measured where it stands in its layer, not where the roller has moved it or the pointer has
          // leaned it: those are still on their way when the page is measured.
          const layer = element.offsetParent?.getBoundingClientRect()
          if (!layer || !element.offsetWidth) continue
          const left = layer.left + window.scrollX + element.offsetLeft
          const top = layer.top + scroll + element.offsetTop
          plants.push({ canvas: element as HTMLCanvasElement, left, base: top + element.offsetHeight, width: element.offsetWidth, height: element.offsetHeight })
          continue
        }
        const bounds = element.getBoundingClientRect()
        const left = bounds.left + window.scrollX
        const top = bounds.top + scroll
        if (kind === 'canvas') {
          const canvas = element as HTMLCanvasElement
          if (canvas.width && bounds.width) context.drawImage(canvas, left, top, bounds.width, bounds.height)
        }
        else if (kind === 'box') {
          for (const part of element.getClientRects()) context.fillRect(part.left + window.scrollX, part.top + scroll, part.width, part.height)
        }
        else castText(context, element, scroll)
      }
      context.globalAlpha = 1

      calmContext.setTransform(scale, 0, 0, scale, 0, 0)
      const lines = document.createRange()
      for (const element of stage.querySelectorAll('p, label')) {
        lines.selectNodeContents(element)
        for (const line of lines.getClientRects()) {
          if (line.width < 2 || line.height < 2) continue
          // A half-strength rim around each line, so the edge of the calm ground dithers away.
          for (const [rim, strength] of fieldSettings.calmRims) {
            calmContext.globalAlpha = strength
            calmContext.fillRect(line.left + window.scrollX - rim, line.top + scroll - rim * 0.6, line.width + rim * 2, line.height + rim * 1.2)
          }
        }
      }
      mask.version++
    },

    buildStanding(scene, grown) {
      const stretch = shadowStretch(scene.low) * fieldSettings.standingShadow
      const drawnFor = `${mask.version} ${grown} ${scene.toward[0].toFixed(2)} ${stretch.toFixed(2)}`
      if (drawnFor === standingDrawnFor || !casters.width) return
      standingDrawnFor = drawnFor
      standing.width = casters.width
      standing.height = casters.height
      const context = standing.getContext('2d')
      if (!context) return
      const across = -scene.toward[0] * stretch
      const down = -scene.toward[1] * stretch
      for (const { canvas, left, base, width, height } of plants) {
        if (!canvas.width) continue
        const cellWide = width / canvas.width
        const cellTall = height / canvas.height
        context.setTransform(scale * cellWide, 0, -scale * across * cellTall, -scale * down * cellTall, scale * (left + across * height), scale * (base + down * height))
        context.drawImage(canvas, 0, 0)
      }
      mask.standingVersion++
    },
  }
  return mask
}
