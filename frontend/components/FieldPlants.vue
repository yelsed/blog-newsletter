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
  /** Where its foot stands in the page, as it was planted. */
  foot: { left: number, top: number }
  /** Where it stands in the page on the grid of the field, without any transform. */
  block: FieldBlock
  kind: PlantKind
  /** How far it has grown, from 0 to 1. */
  growth: number
  stirred: boolean
  /** Whether it is shrunk away toward a flat horizon. */
  receded: boolean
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

function paint(entry: Planted, growth = entry.growth) {
  if (!tones || !drawn) return
  entry.growth = growth
  paintPlant(entry.canvas, entry.plant, growth, drawn.pitch, tones)
}

/** Puts a plant on the grid of the field: the grid changes with a zoom or another screen. */
function stand(entry: Planted, pitch: number) {
  const { plant, canvas, foot } = entry
  const left = Math.round((foot.left - (plant.columns * pitch) / 2) / pitch) * pitch
  const top = Math.round((foot.top - plant.rows * pitch) / pitch) * pitch
  canvas.style.left = `${left}px`
  canvas.style.top = `${top}px`
  Object.assign(entry.block, { left, right: left + plant.columns * pitch, top, height: plant.rows * pitch })
}

function calm(entry: Planted) {
  if (!entry.stirred) return
  entry.canvas.style.scale = entry.canvas.style.rotate = ''
  entry.stirred = false
}

function grow(entry: Planted, duration: number) {
  const step = (growth: number) => {
    paint(entry, growth)
    emit('grew')
  }
  if (prefersReducedMotion()) {
    step(1)
    emit('planted')
    return
  }
  const start = performance.now()
  const steps = plantSettings.growthSteps
  let lastStep = 0
  const frame = (now: number) => {
    if (!entry.canvas.isConnected) return
    const amount = Math.min(1, (now - start) / duration)
    const stepped = Math.round(amount * steps)
    if (stepped !== lastStep) step((lastStep = stepped) / steps)
    if (amount < 1) requestAnimationFrame(frame)
    else emit('planted')
  }
  requestAnimationFrame(frame)
}

/** Plants at a spot in the page: the spot is where the foot of the plant stands. */
function plantAt(pageLeft: number, pageTop: number, shape: Partial<PlantShape> = {}, kind: PlantKind = 'planted') {
  const pitch = drawn?.pitch
  if (!layer.value || !pitch) return
  const plant = describePlant(1 + plantCount++ * 7 + Math.round(pageLeft), shape)
  const canvas = document.createElement('canvas')
  canvas.dataset.cast = 'canvas'
  canvas.dataset.plant = kind
  // A flower lower on the page stands in front of one higher up.
  canvas.style.zIndex = String(Math.round(pageTop))
  const entry: Planted = {
    canvas,
    plant,
    foot: { left: pageLeft, top: pageTop },
    block: { element: canvas, left: 0, right: 0, top: 0, height: 0, riding: false },
    kind,
    growth: 0,
    stirred: false,
    receded: false,
  }
  stand(entry, pitch)
  // Painted before it is in the page, so it has its own size from the start: an empty canvas is as large as the
  // browser makes one, and would be measured for a shadow of that size.
  paint(entry, 0)
  layer.value.append(canvas)
  planted.push(entry)
  // The oldest plant makes room, but never a flower of the letter.
  const oldest = planted.length > plantSettings.most ? planted.findIndex(candidate => candidate.kind !== 'letter') : -1
  if (oldest >= 0) planted.splice(oldest, 1)[0]!.canvas.remove()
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
      entry.plant.bloom = bloom
      paint(entry)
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
    else calm(entry)
  }
}

// The pointer left the window, or a touch ended: no flower is left leaning toward a pointer that is gone.
function calmFlowers() {
  pointer = undefined
  planted.forEach(calm)
}

function followPointer(event: PointerEvent) {
  if (prefersReducedMotion()) {
    calmFlowers()
    return
  }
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
  const footOf = (entry: Planted) => [(entry.block.left + entry.block.right) / 2, entry.block.top + entry.block.height] as const
  const feet = planted.map(footOf)
  // The flowers of the letter are many and do not count: with them in the window nothing would ever come up beside it.
  const loose = planted.filter(entry => entry.kind !== 'letter').map(footOf)
  if (loose.filter(([, down]) => down > scroll && down < scroll + windowHeight).length >= settings.mostInWindow) return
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
  for (const entry of planted) {
    if (zoomed) {
      stand(entry, now.pitch)
      paint(entry)
    }
    const style = entry.canvas.style
    if (now.roller) {
      if (entry.receded) {
        entry.receded = false
        style.transform = style.visibility = ''
      }
      layOnRoller(entry.block, now.roller)
      // A flower that was leaning to the pointer lets go as it starts over the roller, which turns it around another point.
      if (entry.block.riding) calm(entry)
      continue
    }
    layOnRoller(entry.block, null)
    const receded = recedeFlat(entry.block.top + entry.block.height - now.scroll - now.scene.horizon, now.scene.recede)
    entry.receded = Boolean(receded)
    style.transform = receded ? `translateY(${receded.shift}px) scale(${receded.scale})` : ''
    style.visibility = receded?.hidden ? 'hidden' : ''
  }
}

// Another language sets other words. A letter that now stands through them is placed again.
const { locale } = useI18n()
watch(locale, () => nextTick(() => {
  if (!drawn || !letterBounds) return
  const { textBeside, textAbove } = plantSettings.letter.keep
  const textBoxes = drawn.blocks.flatMap(block => textBoxesOf(block.element))
  const scroll = drawn.scroll
  const letter = planted.filter(entry => entry.kind === 'letter')
  const through = letter.some(entry => textBoxes.some(box =>
    entry.foot.left > box.left - textBeside && entry.foot.left < box.right + textBeside && entry.foot.top - scroll > box.top - textAbove && entry.foot.top - scroll < box.bottom))
  if (!through) return
  for (const entry of letter) {
    entry.canvas.remove()
    planted.splice(planted.indexOf(entry), 1)
  }
  letterBounds = undefined
  letterState = 'due'
  emit('planted')
  growLetter()
}))

defineExpose({ follow })

let readingTimer = 0
onMounted(() => {
  if (!layer.value) return
  const style = getComputedStyle(layer.value)
  tones = readPlantTones(token => style.getPropertyValue(token))
  document.addEventListener('click', plantOnClick)
  window.addEventListener('pointermove', followPointer, { passive: true })
  window.addEventListener('pointercancel', calmFlowers)
  document.documentElement.addEventListener('pointerleave', calmFlowers)
  later(() => {
    letterState = 'due'
    growLetter()
  }, plantSettings.letter.after)
  readingTimer = window.setInterval(growWhileReading, plantSettings.whileReading.every)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', plantOnClick)
  window.removeEventListener('pointermove', followPointer)
  window.removeEventListener('pointercancel', calmFlowers)
  document.documentElement.removeEventListener('pointerleave', calmFlowers)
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
