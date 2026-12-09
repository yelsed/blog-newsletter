<script setup lang="ts">
import { catNames, heartSettings } from '~/config/about'
import { fieldPitch } from '~/lib/dither/bayer'
import { paintBlockDrawing } from '~/lib/dither/blockDrawing'
import { lyingCat, sittingCat } from '~/lib/drawings/cats'
import { prefersReducedMotion } from '~/lib/motion/reducedMotion'

// The two cats, in the block drawing of components/yelsed/block-drawing in the component library. They stand in the
// field and cast a shadow. A cat that gets attention purrs: a heart rises from it.
const drawings = { grey: lyingCat, light: sittingCat }
const canvases = ref<HTMLCanvasElement[]>([])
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
  purring.value = translate(`about.cats.${name}_purrs`)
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
})
onBeforeUnmount(() => window.removeEventListener('resize', paint))
</script>

<template>
  <div class="cats" data-field-rooted="picture">
    <button v-for="name in catNames" :key="name" class="cat" type="button" :aria-label="$t(`about.cats.${name}`)" :data-cat="name" @pointerenter="pet($event, name)" @click="pet($event, name)">
      <canvas ref="canvases" class="block-drawing" data-cast="canvas" />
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
