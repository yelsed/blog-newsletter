<script setup lang="ts">
import { catNames, heartSettings } from '~/config/about'
import { fieldPitch } from '~/lib/dither/bayer'
import { paintBlockDrawing } from '~/lib/dither/blockDrawing'
import { lyingCat, sittingCat } from '~/lib/drawings/cats'
import { awaitArrival, followWithShadow } from '~/lib/motion/arrival'
import { prefersReducedMotion } from '~/lib/motion/reducedMotion'

// The two cats, in the block drawing of components/yelsed/block-drawing in the component library. They stand in the
// field and cast a shadow. A cat that gets attention purrs: a heart rises from it.
const drawings = { grey: lyingCat, light: sittingCat }
const canvases = ref<HTMLCanvasElement[]>([])
const cats = ref<HTMLElement>()
/** The cats start beside the window and walk in when a visitor first reaches them. */
const away = ref(false)
const walking = ref(false)
let stops: (() => void)[] = []
const hearts = ref<{ id: number, left: string, top: string }[]>([])
/** What a screen reader hears after a cat was petted. */
const purring = ref('')
const { t: translate } = useI18n()
const requestShadow = useFieldShadow()
let heartCount = 0

function paint() {
  canvases.value.forEach((canvas, order) => paintBlockDrawing(canvas, drawings[catNames[order]!], fieldPitch(canvas)))
  requestShadow()
}

function pet(event: Event, name: (typeof catNames)[number]) {
  // A finger enters and presses in one touch; only the press counts, or one touch would send up two hearts.
  if (event.type === 'pointerenter' && (event as PointerEvent).pointerType !== 'mouse') return
  // Said again for a second pet: a screen reader only reads a line that changed.
  purring.value = ''
  nextTick(() => (purring.value = translate(`about.cats.${name}_purrs`)))
  if (prefersReducedMotion()) return
  const cat = event.currentTarget as HTMLElement
  const [from, to] = heartSettings.across
  hearts.value.push({
    id: heartCount++,
    left: `${cat.offsetLeft + cat.offsetWidth * (from + Math.random() * (to - from))}px`,
    top: `${cat.offsetTop - heartSettings.above}px`,
  })
}

function removeHeart(id: number) {
  hearts.value = hearts.value.filter(heart => heart.id !== id)
}

onMounted(() => {
  paint()
  // A zoom or another screen changes the grid of the field.
  window.addEventListener('resize', paint)
  if (!cats.value) return
  const stopWaiting = awaitArrival(cats.value, () => {
    // The slow walk is switched on only now: going to wait beside the window was a move of its own, long over.
    walking.value = true
    away.value = false
    stops.push(followWithShadow(requestShadow))
  })
  if (!stopWaiting) return
  away.value = true
  stops.push(stopWaiting)
})
onBeforeUnmount(() => {
  window.removeEventListener('resize', paint)
  for (const stop of stops) stop()
})
</script>

<template>
  <div ref="cats" class="cats" :class="{ away }" data-field-rooted="picture">
    <button v-for="name in catNames" :key="name" class="cat" type="button" :aria-label="$t(`about.cats.${name}`)" :data-cat="name" @pointerenter="pet($event, name)" @click="pet($event, name)">
      <canvas ref="canvases" class="block-drawing" :class="{ arriving: walking }" data-cast="canvas" @transitionend="walking = away" />
    </button>
    <BlockHeart v-for="heart in hearts" :key="heart.id" class="heart" :style="{ left: heart.left, top: heart.top }" @animationend="removeHeart(heart.id)" />
    <p class="sr-only" role="status">{{ purring }}</p>
  </div>
</template>

<style scoped>
.cats {
  position: relative;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: var(--cats-gap);
  min-height: var(--cats-height);
}

.cat {
  padding: 0;
  border: 0;
  background: none;
  zoom: var(--block-drawing-narrow);
}

.heart {
  position: absolute;
  width: var(--heart-width);
  height: var(--heart-height);
  pointer-events: none;
  animation: heart-rise var(--duration-scenery) steps(8) forwards;
}

@keyframes heart-rise {
  from {
    translate: 0 0;
    opacity: 1;
  }

  70% {
    opacity: 1;
  }

  to {
    translate: 0 calc(var(--heart-rise) * -1);
    opacity: 0;
  }
}

/* Before they walk in, the cats wait beside the window, one at each side. */
.away .cat .block-drawing {
  translate: calc(var(--arrival-distance) * -1) 0;
}

.away .cat + .cat .block-drawing {
  translate: var(--arrival-distance) 0;
}

/* The lying cat squashes under a hand; the sitting cat hops. */
@media (hover: hover) {
  .cat:hover .block-drawing {
    translate: 0 calc(var(--hop-small) * -1);
    scale: 1.08 0.93;
  }

  .cat + .cat:hover .block-drawing {
    translate: 0 calc(var(--hop) * -1);
    rotate: var(--lean);
    scale: 1;
  }
}

@media (width > 48rem) {
  .cat {
    zoom: 1;
  }
}

@media (prefers-reduced-motion: reduce) {
  .block-drawing {
    transition: none;
  }
}
</style>
