<script setup lang="ts">
import { ribbonSettings } from '~/config/about'
import { prefersReducedMotion, watchReducedMotion } from '~/lib/motion/reducedMotion'
import { buildRibbon, ditherRibbon, lightRibbon, ribbonGrid, ribbonPicture, ribbonPose } from '~/lib/scenes/ribbon'

// The picture of the first tile: a monitor with a ribbon turning on its screen. The ribbon turns toward the pointer,
// and turns on by itself when the pointer leaves. It stands still with reduced motion and while it is out of the window.
const screen = ref<HTMLElement>()
const canvas = ref<HTMLCanvasElement>()
const clamp = (value: number, most: number) => Math.max(-most, Math.min(most, value))
const steer = { turn: 0, tilt: 0, turnAim: 0, tiltAim: 0 }
let context: CanvasRenderingContext2D | null = null
let points: Float32Array | undefined
let picture: ImageData | undefined
const light = new Uint8Array(ribbonGrid.columns * ribbonGrid.rows)
const depth = new Float32Array(light.length)
let inWindow = false
let still = false
let frame = 0
let seconds: number = ribbonSettings.restsAt
let lastFrame = 0
let lastDrawing = 0
let watchers: (() => void)[] = []

function draw() {
  if (!context || !points || !picture) return
  steer.turn += (steer.turnAim - steer.turn) * ribbonSettings.follows
  steer.tilt += (steer.tiltAim - steer.tilt) * ribbonSettings.follows
  const pose = ribbonPose(seconds)
  lightRibbon(points, pose.turn + steer.turn, pose.tilt + steer.tilt, light, depth)
  ditherRibbon(light, picture.data)
  context.putImageData(picture, 0, 0)
}

function turn(now: number) {
  frame = 0
  if (!inWindow || still || document.hidden) return
  if (lastFrame) seconds += ((now - lastFrame) / 1000) * ribbonSettings.speed
  lastFrame = now
  if (now - lastDrawing > ribbonSettings.frameEvery) {
    draw()
    lastDrawing = now
  }
  frame = requestAnimationFrame(turn)
}

function wake() {
  if (frame || !inWindow || still || document.hidden) return
  lastFrame = 0
  frame = requestAnimationFrame(turn)
}

function steerToward(event: PointerEvent) {
  if (!screen.value || still) return
  const bounds = screen.value.getBoundingClientRect()
  steer.turnAim = clamp(((event.clientX - bounds.left) / bounds.width - 0.5) * ribbonSettings.steerTurn, ribbonSettings.mostTurn)
  steer.tiltAim = clamp(((event.clientY - bounds.top) / bounds.height - 0.5) * ribbonSettings.steerTilt, ribbonSettings.mostTilt)
}

function letGo() {
  steer.turnAim = steer.tiltAim = 0
}

onMounted(() => {
  if (!canvas.value) return
  context = canvas.value.getContext('2d')
  points = buildRibbon()
  picture = new ImageData(ribbonPicture.width, ribbonPicture.height)
  still = prefersReducedMotion()
  draw()
  const seen = new IntersectionObserver((entries) => {
    inWindow = Boolean(entries.at(-1)?.isIntersecting)
    wake()
  })
  seen.observe(canvas.value)
  document.addEventListener('visibilitychange', wake)
  watchers = [
    () => seen.disconnect(),
    () => document.removeEventListener('visibilitychange', wake),
    watchReducedMotion((reduced) => {
      still = reduced
      wake()
    }),
  ]
})

onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  for (const stop of watchers) stop()
})
</script>

<template>
  <div class="monitor" data-field-rooted="picture" aria-hidden="true">
    <div ref="screen" class="screen" data-cast="box" @pointermove="steerToward" @pointerleave="letGo">
      <canvas ref="canvas" class="ribbon" :width="ribbonPicture.width" :height="ribbonPicture.height" />
    </div>
    <i class="neck" data-cast="box" />
    <i class="foot" data-cast="box" />
  </div>
</template>

<style scoped>
.monitor {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: min(100%, var(--monitor-width));
}

.screen {
  position: relative;
  width: 100%;
  aspect-ratio: 3 / 2;
  background: var(--ink);
  touch-action: pan-y;
  transition: box-shadow var(--duration-color);
}

.ribbon {
  position: absolute;
  inset: 3%;
  width: 94%;
  height: 94%;
  object-fit: contain;
  image-rendering: pixelated;
}

.neck {
  width: 12%;
  height: var(--monitor-neck-height);
  background: var(--ink);
}

.foot {
  width: 42%;
  height: var(--monitor-foot-height);
  background: var(--ink);
}

@media (hover: hover) {
  .screen:hover {
    box-shadow: 0 0 0 var(--focus-offset) var(--accent);
  }
}

@media (prefers-reduced-motion: reduce) {
  .screen {
    transition: none;
  }
}
</style>
