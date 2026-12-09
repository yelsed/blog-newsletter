<script setup lang="ts">
import { boardStickers, stickerSettings } from '~/config/about'

// The stickers of components/yelsed/sticker in the component library: loose on the field, to pick up and put down
// anywhere, by pointer or with the arrow keys.
type StickerId = (typeof boardStickers)[number]['id']

const moved = reactive(Object.fromEntries(boardStickers.map(sticker => [sticker.id, { across: 0, down: 0 }])) as Record<StickerId, { across: number, down: number }>)
const held = ref<StickerId>()
/** Where on the sticker the pointer took hold, so it does not jump to the pointer. */
let grip = { across: 0, down: 0 }

function pickUp(event: PointerEvent, id: StickerId) {
  (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
  held.value = id
  grip = { across: event.clientX - moved[id].across, down: event.clientY - moved[id].down }
}

function carry(event: PointerEvent, id: StickerId) {
  if (held.value !== id) return
  moved[id] = { across: event.clientX - grip.across, down: event.clientY - grip.down }
}

function putDown() {
  held.value = undefined
}

const classesOf = (sticker: (typeof boardStickers)[number]) => ({
  held: held.value === sticker.id,
  mascot: 'mascot' in sticker,
  'size-wide': 'size' in sticker && sticker.size === 'wide',
  'size-large': 'size' in sticker && sticker.size === 'large',
})

const keySteps: Record<string, readonly [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }

function moveByKey(event: KeyboardEvent, id: StickerId) {
  const step = keySteps[event.key]
  if (!step) return
  // The arrow keys move the sticker, not the page.
  event.preventDefault()
  moved[id] = { across: moved[id].across + step[0] * stickerSettings.keyStep, down: moved[id].down + step[1] * stickerSettings.keyStep }
}
</script>

<template>
  <div class="sticker-board" role="group" :aria-label="$t('stickers.label')">
    <button
      v-for="sticker in boardStickers"
      :key="sticker.id"
      class="sticker"
      :class="classesOf(sticker)"
      type="button"
      :aria-label="$t('stickers.sticker', { name: $t(`stickers.names.${sticker.id}`) })"
      :data-sticker="sticker.id"
      :style="{
        'left': `${sticker.left * 100}%`,
        'top': `${sticker.top * 100}%`,
        '--sticker-lean': `${sticker.lean}deg`,
        'translate': `${moved[sticker.id].across}px ${moved[sticker.id].down}px`,
      }"
      @pointerdown="pickUp($event, sticker.id)"
      @pointermove="carry($event, sticker.id)"
      @pointerup="putDown"
      @pointercancel="putDown"
      @keydown="moveByKey($event, sticker.id)"
    >
      <img :src="`/stickers/${sticker.file}`" alt="" draggable="false">
    </button>
  </div>
</template>

<style scoped>
.sticker-board {
  position: relative;
  height: var(--sticker-board-height-narrow);
  margin-top: var(--space-5);
}

.sticker {
  padding: 0;
  border: 0;
  background: none;
  user-select: none;
}

.sticker img {
  display: block;
  width: 100%;
  height: auto;
  pointer-events: none;
}

.size-wide {
  width: var(--sticker-size-wide);
}

.size-large {
  width: var(--sticker-size-large);
}

@media (width > 48rem) {
  .sticker-board {
    height: var(--sticker-board-height);
  }
}

@media (prefers-reduced-motion: reduce) {
  .sticker {
    transition: none;
  }
}
</style>
