<script setup lang="ts">
import { menuLinks, menuSettings } from '~/config/menu'
import { measurePitch } from '~/lib/dither/bayer'
import { paintVine, readVineTones, type VineTone } from '~/lib/dither/vine'
import { prefersReducedMotion } from '~/lib/motion/reducedMotion'
import { createSpring, settleSpring, stepSpring } from '~/lib/motion/spring'

// The menu of components/yelsed/menu in the component library: one dark surface that changes in place. On a wide
// window a marker slides to the link under the pointer, or of the section being read, and a vine grows along under
// the bar to that section. On a narrower one the bar is folded into one button that springs open into the list, with
// the vine growing down beside the links.
const nuxtApp = useNuxtApp()
const { locale } = useI18n()
const surface = ref<HTMLElement>()
const toggle = ref<HTMLButtonElement>()
const links = ref<HTMLElement>()
const marker = ref<HTMLElement>()
const vine = ref<HTMLCanvasElement>()
const open = ref(false)
/** Whether the bar is folded into one button. The stylesheets decide; this follows them once the page runs. */
const folded = ref(false)
/** A folded list that has closed is taken out of reach, once it is out of sight. It starts that way, so the list cannot be reached before the page runs. */
const putAway = ref(true)
/** The section being read, by its id, and the link the marker stands on. */
const reading = ref<string>()
const marked = ref<string>()

const spring = createSpring(['markerLeft', 'markerWidth', 'surfaceWidth', 'surfaceHeight'])
const foldedQuery = import.meta.client ? window.matchMedia(menuSettings.foldedUpTo) : undefined
let pointed: HTMLElement | null = null
let vineGrown = 0
let vineAim = 0
let moving = 0
let lastFrame = 0
let tones: Record<VineTone, string> | undefined
let readingPending = 0
let stopWatchingPages: (() => void) | undefined

const linkOf = (section: string | undefined) => (section ? links.value?.querySelector<HTMLElement>(`a[data-section="${section}"]`) ?? null : null)

function show() {
  if (!surface.value || !marker.value || !vine.value || !links.value || !tones) return
  const now = spring.current
  surface.value.style.width = folded.value ? `${now.surfaceWidth}px` : ''
  surface.value.style.height = folded.value ? `${now.surfaceHeight}px` : ''
  marker.value.style.left = `${now.markerLeft}px`
  marker.value.style.width = `${Math.max(0, now.markerWidth)}px`
  marker.value.style.opacity = now.markerWidth > menuSettings.markerShowsFrom ? '1' : '0'
  const pitch = measurePitch(Number.parseFloat(getComputedStyle(vine.value).getPropertyValue('--field-cell')), window.devicePixelRatio)
  const length = Math.ceil((folded.value ? links.value.offsetHeight : links.value.offsetWidth) / pitch)
  paintVine(vine.value, vineGrown / pitch, folded.value, length, pitch, tones)
}

function rest() {
  moving = 0
  putAway.value = folded.value && !open.value
}

function move(now: number) {
  // The time of a frame can lie before the moment the menu was aimed within that same frame.
  const elapsed = Math.max(0, Math.min(now - lastFrame, menuSettings.spring.longestStep))
  lastFrame = now
  let resting = stepSpring(spring, elapsed, menuSettings.spring)
  // The vine is a plant, not a button: it grows and shrinks calmly toward its aim, without the bounce of the spring.
  vineGrown += (vineAim - vineGrown) * (1 - Math.exp(-elapsed / menuSettings.vine.settles))
  if (Math.abs(vineAim - vineGrown) > menuSettings.vine.restWithin) resting = false
  else vineGrown = vineAim
  show()
  if (resting) rest()
  else moving = requestAnimationFrame(move)
}

/** Sets where the menu should end up. The spring starts from wherever it is now, so a change of mind halfway is followed at once. */
function aim(atOnce = false) {
  if (!links.value || !toggle.value) return
  const { target, current } = spring
  if (folded.value) {
    target.surfaceWidth = open.value ? links.value.offsetWidth : toggle.value.offsetWidth
    target.surfaceHeight = toggle.value.offsetHeight + (open.value ? links.value.offsetHeight : 0)
    vineAim = open.value ? links.value.offsetHeight - menuSettings.vine.endRoom : 0
    target.markerWidth = 0
    marked.value = undefined
  } else {
    const read = linkOf(reading.value)
    const link = pointed ?? read
    marked.value = link?.dataset.link
    if (link?.offsetWidth) {
      target.markerLeft = link.offsetLeft
      target.markerWidth = link.offsetWidth
    } else {
      target.markerLeft = current.markerLeft + current.markerWidth / 2
      target.markerWidth = 0
    }
    // The vine shows how far down the page a visitor is; it does not chase the pointer. A section without a link in
    // the bar lies past the last one: from there the vine is fully grown.
    vineAim = !reading.value ? 0 : read?.offsetWidth ? read.offsetLeft + read.offsetWidth / 2 : links.value.offsetWidth - menuSettings.vine.endRoom
  }
  if (atOnce || prefersReducedMotion()) {
    cancelAnimationFrame(moving)
    settleSpring(spring)
    vineGrown = vineAim
    show()
    rest()
  } else if (!moving) {
    lastFrame = performance.now()
    moving = requestAnimationFrame(move)
  }
}

function setOpen(next: boolean) {
  if (next === open.value) return
  open.value = next
  if (next) putAway.value = false
  aim()
}

function chooseLink(event: MouseEvent) {
  const link = (event.target as HTMLElement).closest('a')
  if (!link) return
  pointed = null
  link.blur()
  setOpen(false)
  aim()
}

function point(event: Event) {
  pointed = (event.target as HTMLElement).closest('a')
  aim()
}

function stopPointing() {
  pointed = null
  aim()
}

function closeOnEscape(event: KeyboardEvent) {
  if (event.key !== 'Escape' || !open.value) return
  // The list goes out of reach, so a focus inside it returns to the button that opened it.
  if (links.value?.contains(document.activeElement)) toggle.value?.focus()
  setOpen(false)
}

function closeOnPressOutside(event: MouseEvent) {
  if (!surface.value?.contains(event.target as Node)) setOpen(false)
}

// The link of the section that has reached the middle of the window carries the marker. A section stays the one being
// read until the next one reaches the middle, so the gaps between sections do not drop the marker and the vine. On a
// tall window the last section cannot reach the middle: at the end of the page it is the one being read.
function findReading() {
  readingPending = 0
  const line = window.innerHeight * menuSettings.readFrom
  const atEnd = window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1
  const reached = menuLinks.flatMap(link => ('section' in link ? [link.section] : [])).filter((section) => {
    const element = document.getElementById(section)
    return element && (atEnd || element.getBoundingClientRect().top < line)
  })
  if (reached.at(-1) === reading.value) return
  reading.value = reached.at(-1)
  aim()
}

function findReadingSoon() {
  readingPending ||= requestAnimationFrame(findReading)
}

function reset() {
  folded.value = Boolean(foldedQuery?.matches)
  open.value = false
  // The stylesheets lay the menu out by the same width; the sizes are read after they have.
  nextTick(() => aim(true))
}
const settle = () => aim(true)

onMounted(() => {
  if (!vine.value) return
  const style = getComputedStyle(vine.value)
  tones = readVineTones(token => style.getPropertyValue(token))
  foldedQuery?.addEventListener('change', reset)
  window.addEventListener('resize', settle)
  document.addEventListener('keydown', closeOnEscape)
  document.addEventListener('click', closeOnPressOutside)
  document.fonts.ready.then(settle)
  window.addEventListener('scroll', findReadingSoon, { passive: true })
  // Another page has other sections. The menu stands in the layout, so it looks for them once that page is there.
  stopWatchingPages = nuxtApp.hook('page:finish', () => {
    setOpen(false)
    findReading()
  })
  reset()
  findReading()
})

// Another language has links of another width.
watch(locale, () => nextTick(settle))

onBeforeUnmount(() => {
  cancelAnimationFrame(moving)
  cancelAnimationFrame(readingPending)
  stopWatchingPages?.()
  window.removeEventListener('scroll', findReadingSoon)
  foldedQuery?.removeEventListener('change', reset)
  window.removeEventListener('resize', settle)
  document.removeEventListener('keydown', closeOnEscape)
  document.removeEventListener('click', closeOnPressOutside)
})
</script>

<template>
  <div class="site-menu">
    <div ref="surface" class="menu surface">
      <button ref="toggle" class="toggle" type="button" :aria-expanded="open" aria-controls="site-menu-links" @click="setOpen(!open)">
        {{ open ? $t('menu.close') : $t('menu.open') }}
      </button>
      <nav
        id="site-menu-links"
        ref="links"
        class="links"
        :class="{ 'put-away': putAway }"
        :aria-label="$t('menu.label')"
        :inert="folded && !open"
        @click="chooseLink"
        @pointerover="point"
        @focusin="point"
        @pointerleave="stopPointing"
        @focusout="stopPointing"
      >
        <template v-for="link in menuLinks" :key="link.id">
          <NuxtLink
            v-if="'section' in link"
            :to="`/#${link.section}`"
            :class="{ 'marked': marked === link.id, 'folded-only': 'foldedOnly' in link }"
            :aria-current="reading === link.section ? 'true' : undefined"
            :data-link="link.id"
            :data-section="link.section"
          >
            <span class="name">{{ $t(`menu.${link.id}`) }}</span>
          </NuxtLink>
          <a v-else :href="link.address" :class="{ marked: marked === link.id }" :data-link="link.id" rel="noopener noreferrer">
            <span class="name">{{ $t(`menu.${link.id}`) }}</span> <span aria-hidden="true">↗</span>
          </a>
        </template>
        <LanguageToggle class="languages" />
        <span ref="marker" class="marker" aria-hidden="true" />
        <canvas ref="vine" class="vine" aria-hidden="true" />
      </nav>
    </div>
  </div>
</template>

<style scoped>
/* Folded, the menu takes the room of its button in the header; the surface springs open over the page from there. */
.site-menu {
  position: relative;
  width: var(--menu-toggle-width);
  height: var(--pill-height);
}

/* On the narrowest window the menu stands at the far side, so it opens leftward; beside the logo it opens rightward. */
.surface {
  position: absolute;
  top: 0;
  right: 0;
  display: block;
  width: var(--menu-toggle-width);
  height: var(--pill-height);
  padding: 0;
  overflow: hidden;
  border-radius: calc(var(--pill-height) / 2);
}

.toggle {
  display: flex;
  align-items: center;
  justify-content: center;
  width: var(--menu-toggle-width);
  height: var(--pill-height);
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font-family: var(--font-text);
  font-size: var(--text-note);
  font-weight: var(--weight-strong);
  cursor: pointer;
  outline-offset: calc(var(--focus-offset) * -1);
  transition: color var(--duration-color);
}

.toggle {
  margin-left: auto;
}

.links {
  position: relative;
  display: block;
  width: var(--menu-list-width);
  padding: 0 var(--space-3) var(--space-2) var(--menu-vine-room);
}

.links.put-away {
  visibility: hidden;
}

.links a {
  display: flex;
  min-height: var(--menu-row-height);
  padding: 0;
  font-size: var(--text-input);
  outline-offset: calc(var(--focus-offset) * -1);
}

.links a + a {
  border-top: var(--rule-thin) solid color-mix(in srgb, var(--paper) 22%, transparent);
}

.links a[aria-current] .name {
  margin-left: calc(var(--space-1) * -1);
  padding: 0 var(--space-1);
  background: var(--accent);
  color: var(--ink);
}

.languages {
  margin: var(--space-2) 0 var(--space-1);
}

.marker {
  display: none;
}

.vine {
  position: absolute;
  top: var(--space-1);
  left: var(--space-1);
  image-rendering: pixelated;
  pointer-events: none;
}

@media (hover: hover) {
  .toggle:hover {
    color: var(--accent);
  }
}

@media (width > 22.5rem) {
  .surface {
    right: auto;
    left: 0;
  }

  .toggle {
    margin-left: 0;
  }
}

/* On a middle window the menu stands at the far side again. */
@media (width > 48rem) {
  .surface {
    right: 0;
    left: auto;
  }

  .toggle {
    margin-left: auto;
  }
}

@media (width > 75rem) {
  .site-menu {
    width: auto;
    height: auto;
  }

  .surface {
    position: relative;
    right: auto;
    display: flex;
    width: auto;
    height: auto;
    padding: 0 var(--space-2);
    overflow: visible;
    border-radius: var(--radius-pill);
  }

  .toggle,
  .links .folded-only {
    display: none;
  }

  .links,
  .links.put-away {
    display: flex;
    align-items: center;
    width: auto;
    padding: 0;
    visibility: visible;
  }

  .links a {
    display: inline-flex;
    min-height: var(--pill-height);
    padding: 0 var(--space-3);
    font-size: var(--text-note);
    outline-offset: var(--focus-offset);
  }

  .links a + a {
    border-top: 0;
  }

  .links a[aria-current] .name {
    margin-left: 0;
    padding: 0;
    background: none;
    color: inherit;
  }

  .languages {
    margin: 0 var(--space-2);
  }

  .marker {
    display: block;
    transition: opacity var(--duration-color);
  }

  .vine {
    top: calc(100% - var(--space-4));
    left: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .toggle,
  .marker {
    transition: none;
  }
}
</style>
