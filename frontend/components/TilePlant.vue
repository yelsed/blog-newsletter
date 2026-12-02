<script setup lang="ts">
import { tilePlantSettings } from '~/config/about'
import { motion } from '~/config/motion'
import { plantSettings } from '~/config/plants'
import { fieldPitch } from '~/lib/dither/bayer'
import { describePlant, paintPlant, readPlantTones, type Plant, type PlantTones } from '~/lib/dither/plant'
import { prefersReducedMotion } from '~/lib/motion/reducedMotion'

// The picture of the third tile: a plant of the field, large. It grows when it comes into the window, and a press
// sows the next one in the same spot.
const canvas = ref<HTMLCanvasElement>()
const requestShadow = useFieldShadow()
let seed: number = tilePlantSettings.firstSeed
let plant: Plant = describePlant(seed, tilePlantSettings.shape)
let tones: PlantTones | undefined
let growing = 0
let grown = 0
let seen: IntersectionObserver | undefined

function paint(growth = grown) {
  if (!canvas.value || !tones) return
  grown = growth
  paintPlant(canvas.value, plant, growth, fieldPitch(canvas.value), tones)
  requestShadow()
}

function grow() {
  cancelAnimationFrame(growing)
  if (prefersReducedMotion()) return paint(1)
  const start = performance.now()
  const steps = plantSettings.growthSteps
  let lastStep = -1
  const step = (now: number) => {
    const amount = Math.min(1, (now - start) / motion.scenery.tilePlant)
    const stepped = Math.round(amount * steps)
    if (stepped !== lastStep) paint((lastStep = stepped) / steps)
    if (amount < 1) growing = requestAnimationFrame(step)
  }
  growing = requestAnimationFrame(step)
}

function sowNext() {
  seed += 1
  plant = describePlant(seed, { ...tilePlantSettings.shape, leaves: tilePlantSettings.fewestLeaves + (seed % 3), bloom: seed % plantSettings.bloomNames.length })
  grow()
}

const repaint = () => paint()

onMounted(() => {
  if (!canvas.value) return
  const style = getComputedStyle(canvas.value)
  tones = readPlantTones(token => style.getPropertyValue(token))
  paint(prefersReducedMotion() ? 1 : 0)
  seen = new IntersectionObserver((entries) => {
    if (!entries.some(entry => entry.isIntersecting)) return
    seen?.disconnect()
    grow()
  }, { rootMargin: tilePlantSettings.startsBelow })
  seen.observe(canvas.value)
  window.addEventListener('resize', repaint)
})

onBeforeUnmount(() => {
  cancelAnimationFrame(growing)
  seen?.disconnect()
  window.removeEventListener('resize', repaint)
})
</script>

<template>
  <button class="tile-plant" type="button" :aria-label="$t('about.plant.label')" @click="sowNext">
    <canvas ref="canvas" data-cast="canvas" />
  </button>
</template>

<style scoped>
.tile-plant {
  align-self: end;
  padding: 0;
  border: 0;
  background: none;
  cursor: pointer;
}

canvas {
  display: block;
  image-rendering: pixelated;
  transform-origin: 50% 100%;
  transition: transform var(--duration-feedback) var(--ease-spring);
}

@media (hover: hover) {
  .tile-plant:hover canvas {
    transform: rotate(calc(var(--lean) / 2)) scale(var(--hover-grow));
  }
}

@media (prefers-reduced-motion: reduce) {
  canvas {
    transition: none;
  }
}
</style>
