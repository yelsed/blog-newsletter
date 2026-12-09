<script setup lang="ts">
import { meadowPlants, meadowSettings } from '~/config/contact'
import { motion } from '~/config/motion'
import { plantSettings } from '~/config/plants'
import { fieldPitch } from '~/lib/dither/bayer'
import { describePlant, paintPlant, readPlantTones, type Plant, type PlantTones } from '~/lib/dither/plant'
import { prefersReducedMotion } from '~/lib/motion/reducedMotion'

// The meadow that closes the page: the plants of the field, grown, in different sizes. They come up when the meadow
// comes into the window, and a press on the meadow adds a flower of the visitor's own.
interface Standing {
  canvas: HTMLCanvasElement
  plant: Plant
  growth: number
}

const meadow = ref<HTMLElement>()
const standing: Standing[] = []
const fromVisitor: Standing[] = []
const timers = new Set<number>()
let tones: PlantTones | undefined
let seen: IntersectionObserver | undefined
let sown = 0

function paint(entry: Standing, growth = entry.growth) {
  if (!tones || !meadow.value) return
  entry.growth = growth
  paintPlant(entry.canvas, entry.plant, growth, fieldPitch(meadow.value), tones)
}

function grow(entry: Standing) {
  if (prefersReducedMotion()) return paint(entry, 1)
  const start = performance.now()
  const steps = plantSettings.growthSteps
  let lastStep = 0
  const step = (now: number) => {
    if (!entry.canvas.isConnected) return
    const amount = Math.min(1, (now - start) / motion.scenery.plantGrowth)
    const stepped = Math.round(amount * steps)
    if (stepped !== lastStep) paint(entry, (lastStep = stepped) / steps)
    if (amount < 1) requestAnimationFrame(step)
  }
  requestAnimationFrame(step)
}

function stand(plant: Plant, left: string, top: string, depth: number, visitor = false): Standing {
  const canvas = document.createElement('canvas')
  if (visitor) canvas.className = 'visitor'
  Object.assign(canvas.style, { left, top, zIndex: String(Math.round(depth * 100)) })
  const entry = { canvas, plant, growth: 0 }
  meadow.value?.append(canvas)
  paint(entry, 0)
  return entry
}

function plantHere(event: MouseEvent) {
  if (!meadow.value) return
  const bounds = meadow.value.getBoundingClientRect()
  const down = event.clientY - bounds.top
  const entry = stand(describePlant(meadowSettings.firstSeed + 1000 + sown++ * 7, meadowSettings.visitorShape), `${event.clientX - bounds.left}px`, `${down}px`, down / bounds.height, true)
  fromVisitor.push(entry)
  if (fromVisitor.length > meadowSettings.mostFromVisitor) fromVisitor.shift()!.canvas.remove()
  grow(entry)
}

const repaint = () => [...standing, ...fromVisitor].forEach(entry => paint(entry))

onMounted(() => {
  if (!meadow.value) return
  const style = getComputedStyle(meadow.value)
  tones = readPlantTones(token => style.getPropertyValue(token))
  meadowPlants.forEach((spot, index) => {
    const { left, top, ...shape } = spot
    standing.push(stand(describePlant(meadowSettings.firstSeed + index * meadowSettings.seedStep, shape), `${left * 100}%`, `${top * 100}%`, top))
  })
  seen = new IntersectionObserver((entries) => {
    if (!entries.some(entry => entry.isIntersecting)) return
    seen?.disconnect()
    standing.forEach((entry, index) => {
      const timer = window.setTimeout(() => {
        timers.delete(timer)
        grow(entry)
      }, prefersReducedMotion() ? 0 : index * motion.scenery.rootedStagger)
      timers.add(timer)
    })
  }, { rootMargin: meadowSettings.startsBelow })
  seen.observe(meadow.value)
  window.addEventListener('resize', repaint)
})

onBeforeUnmount(() => {
  seen?.disconnect()
  for (const timer of timers) window.clearTimeout(timer)
  window.removeEventListener('resize', repaint)
})
</script>

<template>
  <div ref="meadow" class="footer-meadow" aria-hidden="true" @click="plantHere" />
</template>

<style scoped>
.footer-meadow {
  position: relative;
  height: var(--meadow-height);
}

/* The plants are made by script, so the scoped selector cannot reach them. A plant stands on its spot by its foot. */
.footer-meadow :deep(canvas) {
  position: absolute;
  image-rendering: pixelated;
  translate: -50% -100%;
}

/* A narrow meadow holds fewer plants; the visitor's own always stay. */
.footer-meadow :deep(canvas:nth-child(3n):not(.visitor)) {
  display: none;
}

@media (width > 48rem) {
  .footer-meadow :deep(canvas:nth-child(3n):not(.visitor)) {
    display: block;
  }
}
</style>
