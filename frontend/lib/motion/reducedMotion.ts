const reducedMotionQuery = '(prefers-reduced-motion: reduce)'

/** Whether the visitor asked their device for less motion. Only in the browser. */
export function prefersReducedMotion(): boolean {
  return window.matchMedia(reducedMotionQuery).matches
}

/** Tells when the visitor switches reduced motion on or off while the page is open. Answers how to stop listening. */
export function watchReducedMotion(heard: (reduced: boolean) => void): () => void {
  const query = window.matchMedia(reducedMotionQuery)
  const listener = (event: MediaQueryListEvent) => heard(event.matches)
  query.addEventListener('change', listener)
  return () => query.removeEventListener('change', listener)
}
