<script setup lang="ts">
import { flagCodes, flagGrid, flagWave, type FlagCode } from '~/config/flags'
import { paintFlag } from '~/lib/dither/flag'
import { prefersReducedMotion } from '~/lib/motion/reducedMotion'

// The language toggle of components/yelsed/language-toggle in the component library: two flags painted in cells.
const { locale, setLocale } = useI18n()
const canvases = ref<HTMLCanvasElement[]>([])
const flagSize = { width: `${flagGrid.columns * flagGrid.cellSize}px`, height: `${flagGrid.rows * flagGrid.cellSize}px` }
const otherLanguage = computed(() => flagCodes.find(code => code !== locale.value) ?? flagCodes[0])
let wave = 0
let waveTimer = 0

function paint() {
  const first = canvases.value[0]
  if (!first) return
  const tokens = getComputedStyle(first)
  const tones = { pole: tokens.getPropertyValue('--slip'), knob: tokens.getPropertyValue('--heart-light') }
  for (const canvas of canvases.value) paintFlag(canvas, canvas.dataset.flag as FlagCode, wave, tones)
}

function startWaving() {
  if (waveTimer || prefersReducedMotion()) return
  waveTimer = window.setInterval(() => {
    wave += flagWave.step
    paint()
  }, flagWave.interval)
}

function stopWaving() {
  window.clearInterval(waveTimer)
  waveTimer = 0
}

onMounted(paint)
onBeforeUnmount(stopWaving)
</script>

<template>
  <button
    class="language-toggle"
    type="button"
    :aria-label="$t('language.switch')"
    :lang="otherLanguage"
    @click="setLocale(otherLanguage)"
    @pointerenter="startWaving"
    @pointerleave="stopWaving"
  >
    <canvas
      v-for="flag in flagCodes"
      :key="flag"
      ref="canvases"
      :data-flag="flag"
      :class="{ 'in-use': flag === locale }"
      :style="flagSize"
      :width="flagGrid.columns"
      :height="flagGrid.rows"
    />
  </button>
</template>
