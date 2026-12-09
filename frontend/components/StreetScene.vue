<script setup lang="ts">
import { motion } from '~/config/motion'
import { streetSettings } from '~/config/projects'
import { prefersReducedMotion } from '~/lib/motion/reducedMotion'
import { createStreet, streetSun, type StreetFrame } from '~/lib/scenes/street'

// The picture of Treeees: a street in 3D whose trees throw their shadow away from the sun of the page. Drag the sun
// and the shadows on the street turn with it.
const canvas = ref<HTMLCanvasElement>()
/** Where WebGL cannot draw it, the street is told in a sentence. */
const flat = ref(false)
const grown = ref(false)
let draw: ((frame: StreetFrame) => void) | null = null
let sun: readonly [number, number] = streetSettings.restingSun
let growth = 0
let inWindow = false
let growing = 0
let watchers: { disconnect: () => void }[] = []

function paint() {
  if (inWindow) draw?.({ grow: growth, sun })
}

function grow() {
  if (grown.value || growing) return
  if (prefersReducedMotion()) {
    growth = 1
    grown.value = true
    paint()
    return
  }
  const start = performance.now()
  const step = (now: number) => {
    const amount = Math.min(1, (now - start) / motion.scenery.streetGrowth)
    growth = 1 - (1 - amount) ** 3
    paint()
    if (amount < 1) growing = requestAnimationFrame(step)
    else grown.value = true
  }
  growing = requestAnimationFrame(step)
}

useFieldDrawn((drawn) => {
  const next = streetSun(drawn.scene.toward, drawn.scene.low)
  if (next[0] === sun[0] && next[1] === sun[1]) return
  sun = next
  paint()
})

function showFlat() {
  draw = null
  flat.value = true
}

onMounted(() => {
  const street = canvas.value
  if (!street) return
  draw = createStreet(street)
  if (!draw) return showFlat()
  // A graphics chip that drops the picture leaves an empty canvas; the sentence says what stood there.
  street.addEventListener('webglcontextlost', showFlat)
  const seen = new IntersectionObserver((entries) => {
    // Several crossings can arrive together; the last one says where the street is now.
    const entry = entries.at(-1)
    inWindow = Boolean(entry?.isIntersecting)
    paint()
    if (entry && entry.intersectionRatio >= streetSettings.growsFrom) grow()
  }, { threshold: [0, streetSettings.growsFrom] })
  seen.observe(street)
  const resized = new ResizeObserver(paint)
  resized.observe(street)
  watchers = [seen, resized]
})

onBeforeUnmount(() => {
  cancelAnimationFrame(growing)
  canvas.value?.removeEventListener('webglcontextlost', showFlat)
  for (const watcher of watchers) watcher.disconnect()
})
</script>

<template>
  <canvas v-show="!flat" ref="canvas" class="street" data-field-rooted="picture" role="img" :aria-label="$t('street.label')" :data-grown="grown ? 'yes' : 'no'" />
  <p v-if="flat" class="flat">{{ $t('street.flat') }}</p>
</template>

<style scoped>
.street {
  display: block;
  width: 100%;
  aspect-ratio: 5 / 4;
  image-rendering: pixelated;
}

.flat {
  padding: var(--space-6) 0;
  font-weight: var(--weight-strong);
}

@media (width > 48rem) {
  .street {
    aspect-ratio: 3 / 2;
  }
}
</style>
