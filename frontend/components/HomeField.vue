<script setup lang="ts">
import { fieldAddressParameter, fieldAddressValues, fieldSettings, type FieldMode } from '~/config/field'
import { fieldPitch } from '~/lib/dither/bayer'
import { startField, type FieldDrawn, type FieldEngine } from '~/lib/field/engine'
import { startReveals } from '~/lib/field/reveal'
import { prefersReducedMotion, watchReducedMotion } from '~/lib/motion/reducedMotion'

// The field the page stands in: the ground, the sky above the horizon and the sun a visitor can move. The content goes
// in its slot, so the field can fade it out where it scrolls under the sky.
const route = useRoute()
const stage = ref<HTMLElement>()
const fieldCanvas = ref<HTMLCanvasElement>()
const skyCanvas = ref<HTMLCanvasElement>()
const mode = ref<FieldMode>()
const drifts = ref(false)
const sun = ref<{ left: string, top: string }>()
const skyTop = ref<string>()
const frameTime = ref<number>()
const plants = ref<{ follow: (drawn: FieldDrawn) => void }>()
const { locale } = useI18n()
// The parts standing in the field hear where the sun stands through this.
const tellDrawn = provideFieldDrawn()
let engine: FieldEngine | undefined
provideFieldShadow(() => engine?.requestMask())
provideFieldFigure()
let stopWatchingMotion: (() => void) | undefined
let stopReveals: (() => void) | undefined
// Where on the disc the sun was taken hold of, so it does not jump to the pointer.
let grip = { across: 0, down: 0 }

// Safari on a phone colors the bar above the page from the theme color.
useHead(() => ({ meta: skyTop.value ? [{ name: 'theme-color', content: skyTop.value }] : [] }))

onMounted(() => {
  if (!stage.value || !fieldCanvas.value || !skyCanvas.value) return
  const asked = route.query[fieldAddressParameter]
  const reducedMotion = prefersReducedMotion()
  engine = startField({
    fieldCanvas: fieldCanvas.value,
    skyCanvas: skyCanvas.value,
    stage: stage.value,
    page: document.documentElement,
    reducedMotion,
    still: asked === fieldAddressValues.still,
    measure: asked === fieldAddressValues.measure,
    onDraw(drawn) {
      const place = { left: `${drawn.scene.sun.left}px`, top: `${drawn.scene.sun.top}px` }
      // The field is drawn many times a second; the handle only needs to hear when the sun really moved.
      if (place.left !== sun.value?.left || place.top !== sun.value?.top) sun.value = place
      skyTop.value = drawn.skyTop
      plants.value?.follow(drawn)
      tellDrawn(drawn)
    },
    onFrameTime(milliseconds) {
      frameTime.value = milliseconds
    },
  })
  mode.value = engine.mode
  drifts.value = engine.mode === 'live' && !reducedMotion
  stopWatchingMotion = watchReducedMotion((reduced) => {
    if (engine) drifts.value = engine.setReducedMotion(reduced)
  })
  // Set up once the fonts are in, so what lies below the first screen is known. With reduced motion nothing is hidden.
  if (!reducedMotion) {
    document.fonts.ready.then(() => {
      if (stage.value?.isConnected) stopReveals = startReveals(stage.value, fieldPitch(stage.value), () => engine?.requestMask())
    })
  }
})

// Another language sets other words, and their shadows with them.
watch(locale, () => nextTick(() => engine?.requestMask()))

onBeforeUnmount(() => {
  stopWatchingMotion?.()
  stopReveals?.()
  engine?.stop()
})

function holdSun(event: PointerEvent) {
  const handle = event.currentTarget as HTMLElement
  const disc = handle.getBoundingClientRect()
  grip = { across: event.clientX - (disc.left + disc.width / 2), down: event.clientY - (disc.top + disc.height / 2) }
  handle.setPointerCapture(event.pointerId)
}

function dragSun(event: PointerEvent) {
  if (!(event.currentTarget as HTMLElement).hasPointerCapture(event.pointerId)) return
  engine?.moveSun(event.clientX - grip.across, event.clientY - grip.down)
}

function stepSun(event: KeyboardEvent) {
  const step = fieldSettings.sun.keys[event.key]
  // With a modifier the arrow keys belong to the browser: Alt and the left arrow goes back a page.
  if (!step || event.altKey || event.ctrlKey || event.metaKey) return
  event.preventDefault()
  engine?.nudgeSun(step[0], step[1])
}
</script>

<template>
  <div ref="stage" class="home-field" :data-field-mode="mode" :data-field-drifts="mode && (drifts ? 'yes' : 'no')">
    <div class="field-clip" aria-hidden="true">
      <canvas ref="fieldCanvas" class="ground" />
    </div>
    <div class="sky-tint" :style="{ backgroundColor: skyTop }" aria-hidden="true" />
    <canvas ref="skyCanvas" class="sky" aria-hidden="true" />
    <button
      v-if="sun"
      class="sun-handle"
      type="button"
      :style="sun"
      :aria-label="$t('field.sun_label')"
      @pointerdown.prevent="holdSun"
      @pointermove="dragSun"
      @keydown="stepSun"
    />
    <output v-if="frameTime" class="frame-meter">
      {{ $t('field.frame_time', { milliseconds: frameTime.toFixed(1), mode }) }}
    </output>
    <div class="content">
      <slot />
    </div>
    <!-- After the content, so the plants at the foot of a picture stand in front of it. -->
    <FieldPlants ref="plants" @planted="engine?.requestMask()" @grew="engine?.plantGrew()" />
  </div>
</template>

<style scoped>
/* The ground lies in the page and scrolls with it; the script only moves it by whole cells. */
.home-field {
  display: contents;
}

/* Content that scrolls up to the horizon fades out under the sky. The field writes where, measured in the page. */
.content {
  position: relative;
  z-index: 2;
  -webkit-mask-image: linear-gradient(to bottom, transparent var(--fade-from, 0%), black var(--fade-to, 0%));
  mask-image: linear-gradient(to bottom, transparent var(--fade-from, 0%), black var(--fade-to, 0%));
}

/* Where the horizon rolls, content goes over it behind a band of ordered dither in the cells of the field. */
[data-field-drifts='yes'] .content {
  -webkit-mask-image: var(--fade-tile, none), linear-gradient(to bottom, transparent var(--fade-to, 0%), black var(--fade-to, 0%));
  mask-image: var(--fade-tile, none), linear-gradient(to bottom, transparent var(--fade-to, 0%), black var(--fade-to, 0%));
  -webkit-mask-repeat: repeat-x, no-repeat;
  mask-repeat: repeat-x, no-repeat;
  -webkit-mask-position: 0 var(--fade-from, 0%), 0 0;
  mask-position: 0 var(--fade-from, 0%), 0 0;
  -webkit-mask-size: var(--fade-tile-size, auto), auto;
  mask-size: var(--fade-tile-size, auto), auto;
}

.field-clip {
  position: absolute;
  inset: 0;
  z-index: 0;
  overflow: hidden;
  pointer-events: none;
}

.ground {
  position: absolute;
  top: 0;
  left: 0;
  image-rendering: pixelated;
}

/* The still field is one picture of the window, so it stays where the window is. */
[data-field-mode='still'] .ground {
  position: fixed;
}

.sky-tint {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 2;
  width: 100%;
  height: calc(var(--rule) * 2);
  background-color: var(--sky-dawn);
  pointer-events: none;
}

.sky {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 3;
  image-rendering: pixelated;
  pointer-events: none;
}

/* The handle sits on top of the drawn disc, so the sun can be dragged, also from the keyboard. It lies under the header,
   as in the design: where the two meet, a press goes to the link that can be seen there. */
.sun-handle {
  position: fixed;
  z-index: 5;
  width: var(--sun-handle-size);
  height: var(--sun-handle-size);
  margin: calc(var(--sun-handle-size) / -2) 0 0 calc(var(--sun-handle-size) / -2);
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: none;
  cursor: grab;
  touch-action: none;
  -webkit-user-select: none;
  user-select: none;
  transition: transform var(--duration-feedback) var(--ease-spring), box-shadow var(--duration-color);
}

.sun-handle:active {
  cursor: grabbing;
}

@media (hover: hover) {
  .sun-handle:hover {
    box-shadow: 0 0 0 var(--rule) color-mix(in srgb, var(--paper) 70%, transparent), 0 0 0 calc(var(--rule) * 2) var(--accent);
    transform: scale(var(--hover-grow));
  }
}

.frame-meter {
  position: fixed;
  bottom: var(--space-3);
  left: var(--space-3);
  z-index: 7;
  padding: var(--space-1) var(--space-3);
  background: var(--ink);
  color: var(--paper);
  font-size: var(--text-small);
  font-weight: var(--weight-strong);
}

@media (prefers-reduced-motion: reduce) {
  .sun-handle {
    transition: none;
  }
}
</style>
