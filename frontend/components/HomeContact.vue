<script setup lang="ts">
import { contact } from '~/config/contact'
import { fieldPitch } from '~/lib/dither/bayer'
import { paintBlockDrawing } from '~/lib/dither/blockDrawing'
import { motion } from '~/config/motion'
import { swallow } from '~/lib/drawings/swallow'
import { awaitArrival, followWithShadow } from '~/lib/motion/arrival'

// Contact is the call to action of the page. The swallow flies toward the text, which says everything a visitor
// needs: whether there is room for work, the question, what happens next, one pill, and the address.
const bird = ref<HTMLCanvasElement>()
const words = ref<HTMLElement>()
/** The swallow starts off the window and flies in; the call to action waits for the letter it brings. */
const birdAway = ref(false)
const callWaits = ref(false)
let stops: (() => void)[] = []
const { t: translate } = useI18n()
const requestShadow = useFieldShadow()
const mailTo = computed(() => `mailto:${contact.address}?subject=${encodeURIComponent(translate('contact.subject'))}`)

function paint() {
  if (!bird.value) return
  paintBlockDrawing(bird.value, swallow, fieldPitch(bird.value))
  requestShadow()
}

onMounted(() => {
  paint()
  // A zoom or another screen changes the grid of the field.
  window.addEventListener('resize', paint)
  if (!words.value) return
  // The swallow itself starts off the window, so the text beside it is what is watched.
  const stopWaiting = awaitArrival(words.value, () => {
    birdAway.value = false
    stops.push(followWithShadow(requestShadow))
    const timer = window.setTimeout(() => (callWaits.value = false), motion.arrival.callAfter)
    stops.push(() => window.clearTimeout(timer))
  })
  if (!stopWaiting) return
  birdAway.value = callWaits.value = true
  stops.push(stopWaiting)
})
onBeforeUnmount(() => {
  window.removeEventListener('resize', paint)
  for (const stop of stops) stop()
})
</script>

<template>
  <section id="contact" class="contact" aria-labelledby="contact-title">
    <div class="bird" :class="{ away: birdAway }" role="img" :aria-label="$t('contact.swallow')" data-field-block>
      <canvas ref="bird" class="block-drawing" data-cast="canvas" />
    </div>
    <div ref="words" class="words" data-field-block="text">
      <p class="status-line">{{ $t('contact.available') }}</p>
      <h2 id="contact-title" class="title" data-cast="text">{{ $t('contact.title') }}</h2>
      <p class="pitch">{{ $t('contact.pitch') }}</p>
      <PillLink class="call" :class="{ waits: callWaits }" :to="mailTo">{{ $t('contact.call') }}</PillLink>
      <p class="direct">
        <a class="mail-address" :href="`mailto:${contact.address}`">{{ contact.address }}</a>
        <CopyAddressButton />
      </p>
    </div>
  </section>
</template>

<style scoped>
.contact {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-items: center;
  gap: var(--space-6) var(--split-gap);
  padding: var(--section-top) var(--gutter) 0;
}

.bird {
  display: flex;
  justify-content: center;
  transition: translate var(--duration-scenery) var(--ease-arrival);
}

.bird.away {
  translate: calc(var(--arrival-distance-far) * -1) var(--arrival-drop);
}

.call.waits {
  scale: 0;
}

/* The swallow hangs in the air. */
.bird canvas {
  zoom: var(--block-drawing-narrow);
  animation: swallow-float var(--duration-float) steps(7) infinite alternate;
}

@keyframes swallow-float {
  to {
    translate: 0 calc(var(--hop) * -1);
  }
}

.title {
  margin-top: var(--space-3);
  font-family: var(--font-display);
  font-size: var(--text-heading-contact);
  font-weight: var(--weight-heading);
  line-height: var(--leading-heading);
  letter-spacing: var(--tracking-heading);
}

.pitch {
  max-width: var(--measure-pitch);
  margin-top: var(--space-4);
  font-size: var(--text-lead);
  font-weight: var(--weight-text);
}

.call {
  margin-top: var(--space-5);
  white-space: normal;
}

.direct {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2) var(--space-3);
  margin-top: var(--space-4);
}

@media (hover: hover) {
  .bird canvas:hover {
    rotate: calc(var(--lean) * -1);
    scale: var(--hover-grow);
  }
}

@media (width > 48rem) {
  .contact {
    grid-template-columns: minmax(0, 4fr) minmax(0, 8fr);
  }

  .bird canvas {
    zoom: 1;
  }
}

@media (prefers-reduced-motion: reduce) {
  .bird,
  .bird canvas {
    animation: none;
    transition: none;
  }
}
</style>
