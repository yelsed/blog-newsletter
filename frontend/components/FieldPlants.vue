<script setup lang="ts">
import { motion } from '~/config/motion'
import { plantSettings } from '~/config/plants'
import { letterCells } from '~/lib/dither/letter'
import { createRandom } from '~/lib/dither/random'
import { describePlant, paintPlant, readPlantTones, type Plant, type PlantShape, type PlantTones } from '~/lib/dither/plant'
import type { FieldDrawn } from '~/lib/field/engine'
import { statusFigures } from '~/lib/field/figures'
import { nearestClearSpot, placeCells, standsClear, stirOf } from '~/lib/field/openGrass'
import { layOnRoller, recedeFlat, rollerRadius, type FieldBlock } from '~/lib/field/roller'
import { prefersReducedMotion } from '~/lib/motion/reducedMotion'

// What grows in the field: a click on open grass leaves a flower there for the rest of the visit, the drawn y of the
// logo comes up in flowers beside the title, now and then a plant comes up by itself while a visitor reads, and low
// plants come up along the foot of a picture or a heading when it comes into the window.
const emit = defineEmits<{
  /** A plant was planted or finished growing: its shadow has to be measured. */
  planted: []
  /** A plant grew a step: its standing shadow follows. */
  grew: []
}>()

/** How a plant came to stand there: planted by the visitor, as a flower of the letter, grown by itself, or rooted at the foot of a picture or a heading. */
type PlantKind = 'planted' | 'letter' | 'grown' | 'rooted'

/** What a rooted plant stands at the foot of, and where along it. */
interface Root {
  element: HTMLElement
  /** How far along the foot, from 0 at the left to 1 at the right, and how far below it. */
  share: number
  drop: number
}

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
  root?: Root
}

const layer = ref<HTMLElement>()
/** Rooted plants stand in front of the content they belong to. */
const frontLayer = ref<HTMLElement>()
/** What came into the window before the page was measured, and still waits for its plants. */
let waitingForRoots: HTMLElement[] = []
let rootWatch: IntersectionObserver | undefined
/** Headings that came into a narrow window and got no plants; a wider window gives them another turn. */
const headingsWithoutPlants = new Set<HTMLElement>()
const planted: Planted[] = []
let tones: PlantTones | undefined
let drawn: FieldDrawn | undefined
let plantCount = 0
let grownWhileReading = 0
let letterBounds: { left: number, right: number, top: number, bottom: number } | undefined
let letterBloom = 0
let letterState: 'waiting' | 'due' | 'again' | 'unfit' | 'done' = 'waiting'
let letterNarrow = false
let plantedFromContent: Planted | undefined
/** The cells of each figure the letter has written, worked out once. */
const figureCells = new Map<string, ReturnType<typeof letterCells>>()
/** A part in the field may ask for a figure that says how something turned out, written instead of the y. */
const figure = useFieldFigure()
const figureShape = computed(() => figure.value?.shape ?? 'letter')
/** The window and the text the letter last did not fit in. */
let unfitFor = ''
let pointer: { left: number, top: number } | undefined
let stirPending = 0
const timers = new Set<number>()
const letterTimers: number[] = []
function later(run: () => void, after: number): number {
  const timer = window.setTimeout(() => {
    timers.delete(timer)
    run()
  }, after)
  timers.add(timer)
  return timer
}
function cancel(timer: number) {
  window.clearTimeout(timer)
  timers.delete(timer)
}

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
  }
  requestAnimationFrame(frame)
}

/** Plants at a spot in the page: the spot is where the foot of the plant stands. */
function plantAt(pageLeft: number, pageTop: number, shape: Partial<PlantShape> = {}, kind: PlantKind = 'planted', root?: Root) {
  const pitch = drawn?.pitch
  const into = root ? frontLayer.value : layer.value
  if (!into || !pitch) return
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
    block: { element: canvas, left: 0, right: 0, top: 0, height: 0, text: [], solid: true, riding: false },
    kind,
    growth: 0,
    stirred: false,
    receded: false,
    root,
  }
  if (root) canvas.dataset.rooted = root.element.dataset.fieldRooted
  stand(entry, pitch)
  // Painted before it is in the page, so it has its own size from the start: an empty canvas is as large as the
  // browser makes one, and would be measured for a shadow of that size.
  paint(entry, 0)
  into.append(canvas)
  planted.push(entry)
  // The oldest plant makes room, but never a flower of the letter or a plant at the foot of a picture.
  const oldest = planted.length > plantSettings.most ? planted.findIndex(candidate => candidate.kind !== 'letter' && candidate.kind !== 'rooted') : -1
  if (oldest >= 0) planted.splice(oldest, 1)[0]!.canvas.remove()
  grow(entry, kind === 'letter' ? motion.scenery.letterFlower : motion.scenery.plantGrowth)
  // The plant is measured for its shadow straight away; the shadow then grows with it. The many flowers of the letter
  // and the plants along one foot are measured together: measuring the page is too much work to do for each of them.
  if (kind !== 'letter' && kind !== 'rooted') emit('planted')
  return entry
}

/** Where an element stands in the page as it is laid out, whatever the roller does to it. */
function pagePlace(element: HTMLElement) {
  let left = 0
  let top = 0
  for (let part: HTMLElement | null = element; part; part = part.offsetParent as HTMLElement | null) {
    left += part.offsetLeft
    top += part.offsetTop
  }
  return { left, top, width: element.offsetWidth, height: element.offsetHeight }
}

const footOfRoot = ({ element, share, drop }: Root) => {
  const place = pagePlace(element)
  return { left: place.left + place.width * share, top: place.top + place.height + drop }
}

// Pictures and headings stand in the field. When one comes into the window, low plants come up along its foot, in
// front of it. Under a heading they stand lower and fewer, so the letters stay readable; the heading of a narrow
// window is too small to share with them.
function rootPlants() {
  if (!drawn?.blocks.length) return
  const settings = plantSettings.rooted
  for (const element of waitingForRoots.splice(0)) {
    const heading = element.dataset.fieldRooted === 'heading'
    const place = pagePlace(element)
    if (heading && drawn.scene.narrow) headingsWithoutPlants.add(element)
    if (!place.width || (heading && drawn.scene.narrow)) continue
    const count = Math.max(settings.least, Math.min(heading ? settings.most.heading : settings.most.picture, Math.round(place.width / settings.every)))
    const random = createRandom(Math.round(place.width + place.top))
    for (let index = 0; index < count; index++) {
      const root = { element, share: (index + settings.inset + random() * (1 - settings.inset * 2)) / count, drop: (heading ? settings.drop.heading : settings.drop.picture) + random() * settings.drop.spread }
      const shape = {
        columns: settings.shape.columns,
        rows: settings.shape.rows[0] + Math.floor(random() * (settings.shape.rows[1] - settings.shape.rows[0])),
        leaves: 1 + (index % 2),
        bloomSize: settings.shape.bloomSize[0] + random() * (settings.shape.bloomSize[1] - settings.shape.bloomSize[0]),
        bloom: settings.blooms[Math.floor(random() * settings.blooms.length)],
      }
      later(() => {
        const foot = footOfRoot(root)
        plantAt(foot.left, foot.top, shape, 'rooted', root)
        if (index === count - 1) emit('planted')
      }, prefersReducedMotion() ? 0 : index * motion.scenery.rootedStagger)
    }
  }
}

const nearLetter = (pageLeft: number, pageTop: number) => {
  const { beside, above, below } = plantSettings.letter.around
  return Boolean(letterBounds && pageLeft > letterBounds.left - beside && pageLeft < letterBounds.right + beside && pageTop > letterBounds.top - above && pageTop < letterBounds.bottom + below)
}

// The y from the logo, every cell a flower with its own shadow. It stands in the open grass right of the title, or
// above it on a narrow window, as large as the grass allows. It is laid out for the top of the page, whatever the
// visitor has scrolled to since.
function growLetter() {
  // On a slow device the page may not be measured yet when the letter is due; it then comes up with the first measurement.
  if ((letterState !== 'due' && letterState !== 'again') || !drawn?.blocks.length) return
  const first = letterState === 'due'
  letterState = 'done'
  // A visitor who has scrolled on before it came up does not get it; a letter that is placed again always comes back.
  if (first && drawn.scroll > window.innerHeight * plantSettings.letter.scrolledShare) return
  const { scene, pitch: finePitch, roller, skyTall, blocks } = drawn
  const settings = plantSettings.letter
  const side = scene.narrow ? 'narrow' : 'wide'
  const windowWidth = document.documentElement.clientWidth
  const windowHeight = window.innerHeight
  const opening = blocks.filter(block => block.top < windowHeight)
  if (!opening[0]) {
    letterState = 'unfit'
    return
  }
  // The blocks span the full width; the flowers only have to stay off the lines of text themselves.
  const textBoxes = opening.flatMap(block => block.text)
  const title = opening.find(block => block.element.matches('[data-field-title]'))
  const titleRight = Math.max(0, ...(title?.text ?? []).map(box => box.right))
  const openLeft = scene.narrow ? 0 : Math.min(titleRight + settings.besideTitle, windowWidth * settings.openFrom)
  const openMiddle = scene.narrow ? windowWidth / 2 : (openLeft + windowWidth) / 2
  const rollerAtTop = roller ? rollerRadius(windowHeight, scene.narrow, 0) : 0
  const skyClear = Math.max(skyTall + settings.keep.sky, skyTall + rollerAtTop + settings.keep.roller)
  const aboveTitle = (skyTall + opening[0].top) / 2
  const shapeName = figureShape.value
  if (!figureCells.has(shapeName)) figureCells.set(shapeName, letterCells(settings.columns, shapeName === 'letter' ? undefined : statusFigures[shapeName]))
  const { cells, rows } = figureCells.get(shapeName)!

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
          top: Math.min(...spots.map(spot => spot[1])),
          bottom: Math.max(...spots.map(spot => spot[1])),
        }
        const shape = { columns: flowerColumns, rows: flowerColumns + 2, leaves: 0, bloomSize: flowerColumns * settings.bloomShare }
        const still = prefersReducedMotion()
        // Back rows first, so a flower lower in the letter grows in front of the one behind it.
        spots.sort((one, other) => one[1] - other[1]).forEach(([left, top], order) => {
          // The color is read when the flower comes up: a visitor may have given the letter another one in the meantime.
          const plant = () => plantAt(left, top, { ...shape, bloom: letterBloomPlace() }, 'letter')
          if (still) plant()
          else letterTimers.push(later(plant, (order / spots.length) * motion.scenery.letterSpread))
        })
        letterNarrow = scene.narrow
        // Measured once all of them stand, so their shadows grow with them, and once more when they are grown.
        if (still) emit('planted')
        else for (const after of [motion.scenery.letterSpread, motion.scenery.letterSpread + motion.scenery.letterFlower]) letterTimers.push(later(() => emit('planted'), after + plantSettings.letter.settle))
        return
      }
    }
  }
  // It does not fit this window. A later measurement of the page, after a resize, tries again.
  letterState = 'unfit'
}

/** The bloom of the letter: the one the figure asks for, or the one a visitor clicked the y to. */
function letterBloomPlace(): number {
  return figure.value ? plantSettings.bloomNames.indexOf(figure.value.bloom) : plantSettings.letter.bloomOrder[letterBloom]!
}

// Another figure was asked for: the flowers of the old one go, and the new one comes up where it fits.
watch(figure, () => {
  for (const timer of letterTimers.splice(0)) cancel(timer)
  planted.filter(entry => entry.kind === 'letter').forEach(remove)
  letterBounds = undefined
  emit('planted')
  if (letterState === 'waiting') return
  letterState = 'again'
  growLetter()
})

function remove(entry: Planted) {
  entry.canvas.remove()
  planted.splice(planted.indexOf(entry), 1)
}

// The page was measured again: a turned phone, a narrower window or another language has moved the words. A plant
// that now stands through content goes, and a letter that does is placed again.
function keepClearOfContent(blocks: readonly FieldBlock[]) {
  const { textBeside, textAbove, side } = plantSettings.letter.keep
  const textBoxes = blocks.flatMap(block => block.text)
  const letter = planted.filter(entry => entry.kind === 'letter')
  const windowWidth = document.documentElement.clientWidth
  // Also placed again: a letter that the window no longer holds, and one laid out for the other kind of window.
  const through = letter.length > 0 && (drawn?.scene.narrow !== letterNarrow || letter.some(entry => entry.foot.left < side || entry.foot.left > windowWidth - side || textBoxes.some(box =>
    entry.foot.left > box.left - textBeside && entry.foot.left < box.right + textBeside && entry.foot.top > box.top - textAbove && entry.foot.top < box.bottom)))
  // A letter that did not fit is only tried again when the window or the words have changed.
  const layout = `${windowWidth} ${window.innerHeight} ${textBoxes.map(box => Math.round(box.right)).join(' ')}`
  if (letterState === 'unfit' && layout !== unfitFor) {
    unfitFor = layout
    letterState = 'again'
  }
  const covered = planted.filter(entry => entry.kind !== 'letter' && entry.kind !== 'rooted' && !standsClear(entry.foot.left, entry.foot.top, blocks))
  // A rooted plant moves along with what it stands at the foot of.
  for (const entry of planted) {
    if (!entry.root || !drawn) continue
    const heading = entry.root.element.dataset.fieldRooted === 'heading'
    // The heading of a narrow window is too small to share with flowers: after a turn of the phone they go. So do the
    // plants of something that is no longer shown, such as a street the graphics chip dropped.
    if (!entry.root.element.offsetWidth || (drawn.scene.narrow && heading)) {
      if (heading) headingsWithoutPlants.add(entry.root.element)
      covered.push(entry)
      continue
    }
    entry.foot = footOfRoot(entry.root)
    stand(entry, drawn.pitch)
  }
  if (!drawn?.scene.narrow) {
    for (const element of headingsWithoutPlants) rootWatch?.observe(element)
    headingsWithoutPlants.clear()
  }
  if (through) {
    // Flowers of the old letter that were still to come up are called off with it.
    for (const timer of letterTimers.splice(0)) cancel(timer)
    covered.push(...letter)
    letterBounds = undefined
    letterState = 'again'
  }
  covered.forEach(remove)
  if (covered.length) emit('planted')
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
      // After the pop a flower goes back to how it stood: upright, or leaning to a pointer that is still there.
      later(() => {
        entry.canvas.style.scale = ''
        entry.stirred = false
        stirFlowers()
      }, settings.pop.lasts)
    }
    if (still) recolor()
    else later(recolor, Math.min(motion.feedbackCeiling, Math.hypot(across - pageLeft, down - pageTop) * settings.wave))
  }
}

function plantOnClick(event: MouseEvent) {
  // Nothing is planted before the page is measured, and the second click of a double click plants no second flower.
  if (!drawn?.blocks.length || !(event.target instanceof Element)) return
  if (event.detail > 1) {
    // A slow double click on a word has already planted beside it; the visitor was selecting, so that flower goes.
    if (plantedFromContent && planted.includes(plantedFromContent)) {
      remove(plantedFromContent)
      emit('planted')
    }
    plantedFromContent = undefined
    return
  }
  plantedFromContent = undefined
  const onContent = Boolean(event.target.closest('[data-field-block]'))
  if (event.clientY < drawn.scene.horizon + plantSettings.skyMargin) return
  if (event.target.closest('a, button, input, label, form, canvas, iframe, header, footer')) return
  // A visitor who selects text is reading, not planting.
  if (String(getSelection())) return
  const { pageX, pageY } = event
  const answer = () => {
    if (!drawn || String(getSelection())) return
    if (nearLetter(pageX, pageY)) {
      recolorLetter(pageX, pageY)
      return
    }
    const spot = nearestClearSpot(pageX, pageY, drawn.blocks, document.documentElement.clientWidth)
    // Below the last content the footer begins, and nothing grows under it.
    if (spot && spot[1] <= Math.max(...drawn.blocks.map(block => block.top + block.height))) {
      const entry = plantAt(...spot)
      if (onContent) plantedFromContent = entry
    }
  }
  // A click on content may be the first of two that select a word. The field waits to see, and does nothing if they do.
  if (onContent) later(answer, plantSettings.waitOnContent)
  else answer()
}

// The pointer is kept as a spot in the window: when the page scrolls under a pointer that lies still, other flowers come under it.
function stirFlowers() {
  stirPending = 0
  if (!pointer) return
  const scroll = drawn?.scroll ?? window.scrollY
  for (const entry of planted) {
    const width = entry.block.right - entry.block.left
    const stirred = stirOf(entry.block.left + width / 2 - pointer.left - window.scrollX, entry.block.top + entry.block.height / 2 - pointer.top - scroll, width, entry.block.riding)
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
  pointer = { left: event.clientX, top: event.clientY }
  stirPending ||= requestAnimationFrame(stirFlowers)
}

function growWhileReading() {
  const settings = plantSettings.whileReading
  if (!drawn?.blocks.length || document.hidden || prefersReducedMotion() || grownWhileReading >= settings.most) return
  const { scroll, blocks } = drawn
  const windowWidth = document.documentElement.clientWidth
  const windowHeight = window.innerHeight
  const contentEnd = Math.max(0, ...blocks.map(block => block.top + block.height))
  const footOf = (entry: Planted) => [(entry.block.left + entry.block.right) / 2, entry.block.top + entry.block.height] as const
  const feet = planted.map(footOf)
  // The flowers of the letter and the plants along a foot are many and do not count: with them in the window nothing
  // would ever come up beside them.
  const loose = planted.filter(entry => entry.kind !== 'letter' && entry.kind !== 'rooted').map(footOf)
  if (loose.filter(([, down]) => down > scroll && down < scroll + windowHeight).length >= settings.mostInWindow) return
  const between = ([least, most]: readonly [number, number]) => least + Math.random() * (most - least)
  for (let attempt = 0; attempt < settings.tries; attempt++) {
    const left = settings.edge + Math.random() * (windowWidth - settings.edge * 2)
    const top = scroll + windowHeight * between(settings.band)
    if (top - scroll < drawn.scene.horizon + plantSettings.skyMargin) continue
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
  const measuredAgain = drawn && drawn.blocks !== now.blocks
  const scrolled = drawn && drawn.scroll !== now.scroll
  drawn = now
  if (measuredAgain) keepClearOfContent(now.blocks)
  growLetter()
  if (waitingForRoots.length) rootPlants()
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
  if (scrolled && pointer && !prefersReducedMotion()) stirFlowers()
}

defineExpose({ follow })

let readingTimer = 0
onMounted(() => {
  if (!layer.value) return
  const style = getComputedStyle(layer.value)
  tones = readPlantTones(token => style.getPropertyValue(token))
  // On the field itself, not on the document: Safari on a phone sends no click from plain text to a listener up there.
  layer.value.parentElement?.addEventListener('click', plantOnClick)
  window.addEventListener('pointermove', followPointer, { passive: true })
  window.addEventListener('pointercancel', calmFlowers)
  document.documentElement.addEventListener('pointerleave', calmFlowers)
  later(() => {
    letterState = 'due'
    growLetter()
  }, plantSettings.letter.after)
  readingTimer = window.setInterval(growWhileReading, plantSettings.whileReading.every)
  // The margin starts the plants while the thing is still a third of a window below the edge, so they are up when it arrives.
  rootWatch = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      rootWatch?.unobserve(entry.target)
      waitingForRoots.push(entry.target as HTMLElement)
    }
    rootPlants()
  }, { rootMargin: plantSettings.rooted.startsBelow })
  for (const element of layer.value.parentElement?.querySelectorAll<HTMLElement>('[data-field-rooted]') ?? []) rootWatch.observe(element)
})

onBeforeUnmount(() => {
  layer.value?.parentElement?.removeEventListener('click', plantOnClick)
  window.removeEventListener('pointermove', followPointer)
  window.removeEventListener('pointercancel', calmFlowers)
  document.documentElement.removeEventListener('pointerleave', calmFlowers)
  window.clearInterval(readingTimer)
  rootWatch?.disconnect()
  cancelAnimationFrame(stirPending)
  for (const timer of timers) window.clearTimeout(timer)
})
</script>

<template>
  <div ref="layer" class="field-plants" aria-hidden="true" :data-figure="figureShape" :data-figure-bloom="figure?.bloom" />
  <div ref="frontLayer" class="field-plants in-front" aria-hidden="true" />
</template>

<style scoped>
.field-plants {
  position: absolute;
  inset: 0;
  z-index: 1;
  overflow: hidden;
  pointer-events: none;
}

/* Over the content, which lies on the same level and comes before this layer in the page. */
.in-front {
  z-index: 2;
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
