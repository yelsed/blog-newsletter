<script setup lang="ts">
import { motion } from '~/config/motion'
import { plantSettings } from '~/config/plants'
import { letterCells } from '~/lib/dither/letter'
import { describePlant, paintPlant, readPlantTones, type Plant, type PlantShape, type PlantTones } from '~/lib/dither/plant'
import type { FieldDrawn } from '~/lib/field/engine'
import { nearestClearSpot, placeCells, standsClear, stirOf } from '~/lib/field/openGrass'
import { layOnRoller, recedeFlat, type FieldBlock } from '~/lib/field/roller'
import { textBoxesOf } from '~/lib/field/textBoxes'
import { prefersReducedMotion } from '~/lib/motion/reducedMotion'

// What grows in the field: a click on open grass leaves a flower there for the rest of the visit, the drawn y of the
// logo comes up in flowers beside the title, and now and then a plant comes up by itself while a visitor reads.
const emit = defineEmits<{
  /** A plant was planted or finished growing: its shadow has to be measured. */
  planted: []
  /** A plant grew a step: its standing shadow follows. */
  grew: []
}>()

/** How a plant came to stand there: planted by the visitor, as a flower of the letter, or grown by itself. */
type PlantKind = 'planted' | 'letter' | 'grown'

interface Planted {
  canvas: HTMLCanvasElement
  plant: Plant
  /** Where it stands in the page, without any transform. */
  block: FieldBlock
  kind: PlantKind
  stirred: boolean
}

const layer = ref<HTMLElement>()
const planted: Planted[] = []
let tones: PlantTones | undefined
let drawn: FieldDrawn | undefined
let plantCount = 0
let grownWhileReading = 0
let letterBounds: { left: number, right: number, top: number, bottom: number } | undefined
let letterBloom = 0
let letterState: 'waiting' | 'due' | 'done' = 'waiting'
let pointer: { left: number, top: number } | undefined
let stirPending = 0
const timers: number[] = []
const later = (run: () => void, after: number) => timers.push(window.setTimeout(run, after))

function grow(entry: Planted, duration: number) {
  const pitch = drawn?.pitch
  if (!tones || !pitch) return
  const paint = (growth: number) => {
    paintPlant(entry.canvas, entry.plant, growth, pitch, tones!)
    emit('grew')
  }
  if (prefersReducedMotion()) {
    paint(1)
    emit('planted')
    return
  }
  const start = performance.now()
  const steps = plantSettings.growthSteps
  let lastStep = -1
  const step = (now: number) => {
    if (!entry.canvas.isConnected) return
    const amount = Math.min(1, (now - start) / duration)
    const stepped = Math.round(amount * steps)
    if (stepped !== lastStep) paint((lastStep = stepped) / steps)
    if (amount < 1) requestAnimationFrame(step)
    else emit('planted')
  }
  requestAnimationFrame(step)
}

/** Plants at a spot in the page: the spot is where the foot of the plant stands. */
function plantAt(pageLeft: number, pageTop: number, shape: Partial<PlantShape> = {}, kind: PlantKind = 'planted') {
  const pitch = drawn?.pitch
  if (!layer.value || !pitch) return
  const plant = describePlant(1 + plantCount++ * 7 + Math.round(pageLeft), shape)
  const canvas = document.createElement('canvas')
  canvas.dataset.cast = 'canvas'
  canvas.dataset.plant = kind
  const left = Math.round((pageLeft - (plant.columns * pitch) / 2) / pitch) * pitch
  const top = Math.round((pageTop - plant.rows * pitch) / pitch) * pitch
  canvas.style.left = `${left}px`
  canvas.style.top = `${top}px`
  // A flower lower on the page stands in front of one higher up.
  canvas.style.zIndex = String(Math.round(pageTop))
  layer.value.append(canvas)
  const entry: Planted = {
    canvas,
    plant,
    block: { element: canvas, left, right: left + plant.columns * pitch, top, height: plant.rows * pitch, riding: false },
    kind,
    stirred: false,
  }
  planted.push(entry)
  if (planted.length > plantSettings.most) planted.shift()?.canvas.remove()
  grow(entry, kind === 'letter' ? motion.scenery.letterFlower : motion.scenery.plantGrowth)
  // The plant is measured for its shadow straight away; the shadow then grows with it.
  emit('planted')
}

const nearLetter = (pageLeft: number, pageTop: number) => {
  const { beside, above, below } = plantSettings.letter.around
  return Boolean(letterBounds && pageLeft > letterBounds.left - beside && pageLeft < letterBounds.right + beside && pageTop > letterBounds.top - above && pageTop < letterBounds.bottom + below)
}

// The y from the logo, every cell a flower with its own shadow. It stands in the open grass right of the title, or
// above it on a narrow window, as large as the grass allows.
// ponytail: placed once for the window at load, a resize does not move it.
function growLetter() {
  const stage = layer.value?.parentElement
  // On a slow device the page may not be measured yet when the letter is due; it then comes up with the first measurement.
  if (letterState !== 'due' || !drawn?.blocks.length || !stage) return
  letterState = 'done'
  if (drawn.scroll > window.innerHeight * plantSettings.letter.scrolledShare) return
  const { scene, scroll, pitch: finePitch, roller, blocks } = drawn
  const settings = plantSettings.letter
  const side = scene.narrow ? 'narrow' : 'wide'
  const windowWidth = document.documentElement.clientWidth
  const windowHeight = window.innerHeight
  const inWindow = blocks.filter(block => block.top - scroll < windowHeight)
  const first = inWindow[0]
  if (!first) return
  // The blocks span the full width; the flowers only have to stay off the lines of text themselves.
  const textBoxes = inWindow.flatMap(block => textBoxesOf(block.element))
  const title = stage.querySelector('[data-field-title]')
  const titleRight = title ? Math.max(0, ...textBoxesOf(title).map(box => box.right)) : 0
  const openLeft = scene.narrow ? 0 : Math.min(titleRight + settings.besideTitle, windowWidth * settings.openFrom)
  const openMiddle = scene.narrow ? windowWidth / 2 : (openLeft + windowWidth) / 2
  const skyClear = Math.max(scene.horizon + settings.keep.sky, scene.horizon + (roller?.radius ?? 0) + settings.keep.roller)
  const aboveTitle = (scene.horizon + (first.top - scroll)) / 2
  const { cells, rows } = letterCells(settings.columns)

  for (const pitch of settings.pitches[side]) {
    const flowerColumns = Math.max(settings.leastColumns, Math.round(pitch * settings.flowerShare))
    const below = flowerColumns * finePitch + settings.keep.textBelow
    for (const across of settings.across[side]) {
      for (const down of settings.down[side]) {
        const spots = placeCells(cells, settings.columns, rows, pitch, settings.slant[side], [openMiddle + across, scene.narrow ? aboveTitle + down : windowHeight * down])
        const fits = spots.every(([left, top]) =>
          left > settings.keep.side && left < windowWidth - settings.keep.side && top > skyClear && top < windowHeight - settings.keep.bottom
          && !textBoxes.some(box => left > box.left - settings.keep.textBeside && left < box.right + settings.keep.textBeside && top > box.top - settings.keep.textAbove && top < box.bottom + below))
        if (!fits) continue
        letterBounds = {
          left: Math.min(...spots.map(spot => spot[0])),
          right: Math.max(...spots.map(spot => spot[0])),
          top: Math.min(...spots.map(spot => spot[1])) + scroll,
          bottom: Math.max(...spots.map(spot => spot[1])) + scroll,
        }
        const shape = { columns: flowerColumns, rows: flowerColumns + 2, leaves: 0, bloomSize: flowerColumns * settings.bloomShare, bloom: 0 }
        const still = prefersReducedMotion()
        // Back rows first, so a flower lower in the letter grows in front of the one behind it.
        spots.sort((one, other) => one[1] - other[1]).forEach(([left, top], order) => {
          if (still) plantAt(left, top + scroll, shape, 'letter')
          else later(() => plantAt(left, top + scroll, shape, 'letter'), (order / spots.length) * motion.scenery.letterSpread)
        })
        return
      }
    }
  }
}

// A click on the letter sends a wave through it from that spot: each flower pops up and opens in the next color.
function recolorLetter(pageLeft: number, pageTop: number) {
  const settings = plantSettings.letter
  letterBloom = (letterBloom + 1) % settings.bloomOrder.length
  const bloom = plantSettings.bloomNames[settings.bloomOrder[letterBloom]!]!
  const still = prefersReducedMotion()
  for (const entry of planted.filter(candidate => candidate.kind === 'letter')) {
    const across = entry.block.left + (entry.block.right - entry.block.left) / 2
    const down = entry.block.top + entry.block.height / 2
    const recolor = () => {
      if (!tones || !drawn) return
      entry.plant.bloom = bloom
      paintPlant(entry.canvas, entry.plant, 1, drawn.pitch, tones)
      if (still || entry.block.riding) return
      entry.canvas.style.scale = String(settings.pop.scale)
      later(() => { entry.canvas.style.scale = '' }, settings.pop.lasts)
    }
    if (still) recolor()
    else later(recolor, Math.min(motion.feedbackCeiling, Math.hypot(across - pageLeft, down - pageTop) * settings.wave))
  }
}

function plantOnClick(event: MouseEvent) {
  if (!drawn || !(event.target instanceof Element)) return
  if (event.clientY < drawn.scene.horizon + plantSettings.skyMargin) return
  if (event.target.closest('a, button, input, label, form, canvas, iframe, header, footer')) return
  // A visitor who selects text is reading, not planting.
  if (String(getSelection())) return
  if (nearLetter(event.pageX, event.pageY)) {
    recolorLetter(event.pageX, event.pageY)
    return
  }
  const spot = nearestClearSpot(event.pageX, event.pageY, drawn.blocks, document.documentElement.clientWidth)
  if (spot) plantAt(...spot)
}

function stirFlowers() {
  stirPending = 0
  if (!pointer) return
  for (const entry of planted) {
    const width = entry.block.right - entry.block.left
    const stirred = stirOf(entry.block.left + width / 2 - pointer.left, entry.block.top + entry.block.height / 2 - pointer.top, width, entry.block.riding)
    if (stirred) {
      entry.canvas.style.scale = String(stirred.scale)
      entry.canvas.style.rotate = `${stirred.degrees}deg`
      entry.stirred = true
    }
    else if (entry.stirred) {
      entry.canvas.style.scale = entry.canvas.style.rotate = ''
      entry.stirred = false
    }
  }
}

function followPointer(event: PointerEvent) {
  if (prefersReducedMotion()) return
  pointer = { left: event.pageX, top: event.pageY }
  stirPending ||= requestAnimationFrame(stirFlowers)
}

function growWhileReading() {
  const settings = plantSettings.whileReading
  if (!drawn || document.hidden || prefersReducedMotion() || grownWhileReading >= settings.most) return
  const { scroll, blocks } = drawn
  const windowWidth = document.documentElement.clientWidth
  const windowHeight = window.innerHeight
  const contentEnd = Math.max(0, ...blocks.map(block => block.top + block.height))
  const feet = planted.map(entry => [(entry.block.left + entry.block.right) / 2, entry.block.top + entry.block.height] as const)
  if (feet.filter(([, down]) => down > scroll && down < scroll + windowHeight).length >= settings.mostInWindow) return
  const between = ([least, most]: readonly [number, number]) => least + Math.random() * (most - least)
  for (let attempt = 0; attempt < settings.tries; attempt++) {
    const left = settings.edge + Math.random() * (windowWidth - settings.edge * 2)
    const top = scroll + windowHeight * between(settings.band)
    if (top > contentEnd || !standsClear(left, top, blocks) || nearLetter(left, top)) continue
    // Open grass is often one narrow gap between two blocks. Without these limits a still page fills that gap as a row of flowers.
    if (feet.some(([across, down]) => Math.abs(across - left) < settings.apart && Math.abs(down - top) < settings.apart)) continue
    if (feet.some(([across, down]) => Math.abs(down - top) < settings.row.down && Math.abs(across - left) < settings.row.across)) continue
    grownWhileReading++
    plantAt(left, top, {
      columns: settings.shape.columns,
      rows: Math.floor(between(settings.shape.rows)),
      leaves: Math.round(between(settings.shape.leaves)),
      bloomSize: between(settings.shape.bloomSize),
    }, 'grown')
    return
  }
}

/** The field was drawn: the plants ride the roller with it, or shrink away at a flat horizon. */
function follow(now: FieldDrawn) {
  const zoomed = drawn && drawn.pitch !== now.pitch
  drawn = now
  growLetter()
  if (zoomed && tones) for (const entry of planted) paintPlant(entry.canvas, entry.plant, 1, now.pitch, tones)
  for (const entry of planted) {
    if (now.roller) {
      layOnRoller(entry.block, now.roller)
      continue
    }
    const style = entry.canvas.style
    const receded = recedeFlat(entry.block.top + entry.block.height - now.scroll - now.scene.horizon, now.scene.recede)
    style.transform = receded ? `translateY(${receded.shift}px) scale(${receded.scale})` : ''
    style.visibility = receded?.hidden ? 'hidden' : ''
    style.transformOrigin = ''
    entry.block.riding = false
  }
}

defineExpose({ follow })

let readingTimer = 0
onMounted(() => {
  if (!layer.value) return
  const style = getComputedStyle(layer.value)
  tones = readPlantTones(token => style.getPropertyValue(token))
  document.addEventListener('click', plantOnClick)
  window.addEventListener('pointermove', followPointer, { passive: true })
  later(() => {
    letterState = 'due'
    growLetter()
  }, plantSettings.letter.after)
  readingTimer = window.setInterval(growWhileReading, plantSettings.whileReading.every)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', plantOnClick)
  window.removeEventListener('pointermove', followPointer)
  window.clearInterval(readingTimer)
  cancelAnimationFrame(stirPending)
  for (const timer of timers) window.clearTimeout(timer)
})
</script>

<template>
  <div ref="layer" class="field-plants" aria-hidden="true" />
</template>

<style scoped>
.field-plants {
  position: absolute;
  inset: 0;
  z-index: 1;
  overflow: hidden;
  pointer-events: none;
}

/* The plants are made by script, so the scoped selector cannot reach them. */
.field-plants :deep(canvas) {
  position: absolute;
  image-rendering: pixelated;
  transform-origin: 50% 100%;
  transition: scale var(--duration-feedback) var(--ease-spring), rotate var(--duration-feedback) var(--ease-spring);
}

@media (prefers-reduced-motion: reduce) {
  .field-plants :deep(canvas) {
    transition: none;
  }
}
</style>
