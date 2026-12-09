import { motion } from '~/config/motion'
import { prefersReducedMotion } from './reducedMotion'

/**
 * For something that travels to its place when a visitor first reaches it. Answers how to stop waiting, or nothing
 * when it does not travel: with reduced motion, or when it already stands on the first screen.
 */
export function awaitArrival(watched: Element, arrive: () => void): (() => void) | undefined {
  if (prefersReducedMotion() || watched.getBoundingClientRect().top <= window.innerHeight) return undefined
  const watch = new IntersectionObserver((entries) => {
    if (!entries.some(entry => entry.isIntersecting)) return
    watch.disconnect()
    arrive()
  }, { rootMargin: motion.arrival.startsAbove })
  watch.observe(watched)
  return () => watch.disconnect()
}

/** While something travels, its shadow is measured again a few times a second, so it travels along in steps. Answers how to stop. */
export function followWithShadow(measureShadows: () => void): () => void {
  const until = performance.now() + motion.sceneryCeiling + motion.arrival.shadowEvery
  const timer = window.setInterval(() => {
    measureShadows()
    if (performance.now() > until) window.clearInterval(timer)
  }, motion.arrival.shadowEvery)
  return () => window.clearInterval(timer)
}
