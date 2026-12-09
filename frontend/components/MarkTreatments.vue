<script setup lang="ts">
import { markSettings, markTreatments } from '~/config/about'
import { bayerThreshold, fieldPitch } from '~/lib/dither/bayer'
import { prefersReducedMotion } from '~/lib/motion/reducedMotion'

// The picture of the second tile: the mark. A press walks it through its treatments: solid, ordered dither, a dot
// screen and characters. It leans toward the pointer, keeps its eye open under it, and winks now and then by itself.
const canvas = ref<HTMLCanvasElement>()
const treatment = ref(0)
const requestShadow = useFieldShadow()
/** The mark is drawn on a square of this many units, as in the logo. */
const markUnits = 68
const outline = 'M40 5H46C57 5 63 14 62 25C60 44 42 61 23 61C9 61 2 52 6 40L8 35H15V27H23V19H31V12H40Z'
let eyeOpen = false
let watched = false
let winking = 0
let closing = 0

function paint() {
  const shown = canvas.value
  if (!shown) return
  const size = shown.width = shown.height = Math.round(shown.clientWidth || 200) * markSettings.density
  const shape = document.createElement('canvas')
  shape.width = shape.height = size
  const shapeContext = shape.getContext('2d', { willReadFrequently: true })
  const context = shown.getContext('2d')
  if (!shapeContext || !context) return
  shapeContext.scale(size / markUnits, size / markUnits)
  shapeContext.fill(new Path2D(outline))
  shapeContext.globalCompositeOperation = 'destination-out'
  shapeContext.beginPath()
  shapeContext.arc(30, 37, 6.5, 0, Math.PI * 2)
  if (eyeOpen) {
    shapeContext.moveTo(54, 37.25)
    shapeContext.arc(47.5, 37.25, 6.5, 0, Math.PI * 2)
  }
  else shapeContext.rect(41, 34.5, 13, 5.5)
  shapeContext.fill()

  context.fillStyle = getComputedStyle(shown).getPropertyValue('--ink').trim()
  const kind = markTreatments[treatment.value]
  if (kind === 'solid') {
    context.drawImage(shape, 0, 0)
    context.globalCompositeOperation = 'source-in'
    context.fillRect(0, 0, size, size)
    return
  }
  const cover = shapeContext.getImageData(0, 0, size, size).data
  const covered = (left: number, top: number) => cover[(Math.min(size - 1, Math.floor(top)) * size + Math.min(size - 1, Math.floor(left))) * 4 + 3]! > 127
  const toneAt = (left: number, top: number) => markSettings.lightest + (1 - markSettings.lightest) * (left * 0.4 + top * 0.6) / size
  if (kind === 'dither') {
    const cell = Math.max(1, Math.round(fieldPitch(shown) * markSettings.ditherCells * markSettings.density))
    for (let row = 0; row * cell < size; row++) {
      for (let column = 0; column * cell < size; column++) {
        const left = (column + 0.5) * cell
        const top = (row + 0.5) * cell
        if (covered(left, top) && toneAt(left, top) > bayerThreshold(column, row)) context.fillRect(column * cell, row * cell, cell, cell)
      }
    }
  }
  else if (kind === 'dots') {
    const { pitch, smallest, grows } = markSettings.dots
    for (let row = 0; row * pitch < size; row++) {
      for (let column = 0; column * pitch < size; column++) {
        const left = (column + 0.5 + (row % 2) * 0.5) * pitch
        const top = (row + 0.5) * pitch
        if (!covered(left, top)) continue
        context.beginPath()
        context.arc(left, top, pitch * (smallest + grows * toneAt(left, top)), 0, Math.PI * 2)
        context.fill()
      }
    }
  }
  else {
    const { wide, tall, ramp } = markSettings.characters
    context.font = `700 ${tall}px ${getComputedStyle(shown).getPropertyValue('--font-code')}`
    context.textBaseline = 'top'
    for (let row = 0; row * tall < size; row++) {
      for (let column = 0; column * wide < size; column++) {
        const left = (column + 0.5) * wide
        const top = (row + 0.5) * tall
        if (covered(left, top)) context.fillText(ramp[Math.min(ramp.length - 1, Math.floor(toneAt(left, top) * ramp.length))]!, column * wide, row * tall)
      }
    }
  }
}

function nextTreatment() {
  treatment.value = (treatment.value + 1) % markTreatments.length
  paint()
  requestShadow()
}

function setWatched(open: boolean) {
  watched = eyeOpen = open
  paint()
  if (!open) lean(0, 0)
}

function lean(across: number, down: number) {
  canvas.value?.style.setProperty('--tilt-across', `${across * markSettings.tilt}deg`)
  canvas.value?.style.setProperty('--tilt-down', `${down * -markSettings.tilt}deg`)
}

function leanToward(event: PointerEvent) {
  if (prefersReducedMotion()) return
  const bounds = (event.currentTarget as HTMLElement).getBoundingClientRect()
  lean(((event.clientX - bounds.left) / bounds.width) * 2 - 1, ((event.clientY - bounds.top) / bounds.height) * 2 - 1)
}

function wink() {
  if (watched || prefersReducedMotion()) return
  eyeOpen = true
  paint()
  closing = window.setTimeout(() => {
    if (watched) return
    eyeOpen = false
    paint()
  }, markSettings.winkLasts)
}

onMounted(() => {
  paint()
  window.addEventListener('resize', paint)
  winking = window.setInterval(wink, markSettings.winksEvery)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', paint)
  window.clearInterval(winking)
  window.clearTimeout(closing)
})
</script>

<template>
  <button
    class="mark-treatments"
    type="button"
    :aria-label="$t('about.mark.label', { treatment: $t(`about.mark.treatments.${markTreatments[treatment]}`) })"
    :data-treatment="markTreatments[treatment]"
    @click="nextTreatment"
    @pointerenter="setWatched(true)"
    @pointerleave="setWatched(false)"
    @pointermove="leanToward"
  >
    <canvas ref="canvas" data-cast="canvas" />
  </button>
</template>

<style scoped>
.mark-treatments {
  padding: 0;
  border: 0;
  background: none;
  cursor: pointer;
}

/* The mark leans like a card held between two fingers, and gives a little under a press. */
canvas {
  display: block;
  width: var(--mark-size);
  aspect-ratio: 1;
  transform: perspective(var(--tilt-distance)) rotateX(var(--tilt-down, 0)) rotateY(var(--tilt-across, 0)) scale(var(--pressed, 1));
  transition: transform var(--duration-color) var(--ease-spring);
}

.mark-treatments:active canvas {
  --pressed: var(--pressed-shrink);
}

@media (prefers-reduced-motion: reduce) {
  canvas {
    transition: none;
  }
}
</style>
