<script setup lang="ts">
import { smallProjectPlant, type SmallProject } from '~/config/projects'
import { fieldPitch } from '~/lib/dither/bayer'
import { describePlant, paintPlant, readPlantTones } from '~/lib/dither/plant'

// The small project of components/yelsed/small-project in the component library: it stands straight in the field with
// one plant above it, in flower when the project is out and half grown while it is still on the way.
const props = defineProps<{
  project: SmallProject
  /** Its place in the list, which picks its plant. */
  order: number
}>()

const plant = ref<HTMLCanvasElement>()
const requestShadow = useFieldShadow()

function paint() {
  if (!plant.value) return
  const style = getComputedStyle(plant.value)
  const { firstSeed, seedStep, shape, blooms, grownUnfinished } = smallProjectPlant
  const described = describePlant(firstSeed + props.order * seedStep, { ...shape, bloom: blooms[props.order % blooms.length] })
  paintPlant(plant.value, described, props.project.link ? 1 : grownUnfinished, fieldPitch(plant.value), readPlantTones(token => style.getPropertyValue(token)))
  requestShadow()
}

onMounted(() => {
  paint()
  // A zoom or another screen changes the grid of the field.
  window.addEventListener('resize', paint)
})
onBeforeUnmount(() => window.removeEventListener('resize', paint))
</script>

<template>
  <article class="small-project">
    <canvas ref="plant" class="plant" data-cast="canvas" aria-hidden="true" />
    <LanguageLogo v-if="project.language" class="language-logo" :language="project.language" />
    <h3 class="title">
      <a v-if="project.link" :href="project.link" rel="noopener noreferrer">{{ project.title }}</a>
      <template v-else>{{ project.title }}</template>
    </h3>
    <p class="text">{{ $t(`also_made.projects.${project.id}`) }}</p>
    <span v-if="!project.link" class="state-tag">{{ $t('also_made.unfinished') }}</span>
  </article>
</template>

<style scoped>
.small-project {
  flex: 1;
}

/* Two projects stand side by side on a narrow window too: a long name is set smaller there and breaks at a syllable. */
.title {
  font-size: var(--text-body);
  hyphens: auto;
}

/* The whole project is the link, so it is as easy to press as a row of the open source list. */
.title a {
  text-decoration: none;
}

.title a::after {
  content: '';
  position: absolute;
  inset: 0;
}

.language-logo {
  overflow: visible;
  transition: scale var(--duration-feedback) var(--ease-spring);
}

@media (hover: hover) {
  .small-project:hover .language-logo {
    scale: var(--sticker-hover-grow);
  }

  .small-project:hover .language-logo :deep(.gear) {
    rotate: 1turn;
  }
}

@media (width > 48rem) {
  .title {
    font-size: var(--text-title-small);
  }
}

@media (prefers-reduced-motion: reduce) {
  .language-logo,
  .plant {
    transition: none;
  }
}
</style>
