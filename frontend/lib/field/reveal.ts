import { motion } from '~/config/motion'
import { bayerMatrix } from '~/lib/dither/bayer'

/**
 * The reveal of components/yelsed/dither-reveal in the component library: what starts below the first screen comes in
 * through masks of ordered dither, from a few loose cells to almost full, in cells as large as those of the field.
 * Everything is set by script after the page stands, so without script, and with reduced motion, nothing is hidden.
 */

/** Which of the sixteen cells of the dither are open at a level: the same order the field is drawn in. */
export function revealCells(level: number): boolean[] {
  return bayerMatrix.map(threshold => threshold < level)
}

/** How much of a block shows at a step of its reveal, between 0 and 1. Its shadow comes in by the same share. */
export function revealShare(step: number): number {
  return (step + 1) / (motion.reveal.levels.length + 1)
}

function maskFor(level: number, cell: number): string {
  const tile = document.createElement('canvas')
  tile.width = tile.height = 4 * cell
  const context = tile.getContext('2d')
  revealCells(level).forEach((open, index) => {
    if (open) context?.fillRect((index % 4) * cell, Math.floor(index / 4) * cell, cell, cell)
  })
  return `url(${tile.toDataURL()})`
}

/** Hides the blocks of the stage that start below the first screen and reveals each when it comes into the window. Answers how to stop. */
export function startReveals(stage: HTMLElement, pitch: number, measureShadows: () => void): () => void {
  const { levels, step: stepLasts, stagger, mostStaggered, startsAbove } = motion.reveal
  const masks = levels.map(level => maskFor(level, Math.max(1, Math.round(pitch * window.devicePixelRatio))))
  const timers = new Set<number>()
  const later = (run: () => void, after: number) => {
    const timer = window.setTimeout(() => {
      timers.delete(timer)
      run()
    }, after)
    timers.add(timer)
  }

  function show(block: HTMLElement, step: number) {
    const mask = masks[step]
    block.classList.remove('waiting')
    block.classList.toggle('revealing', Boolean(mask))
    block.style.maskImage = mask ?? ''
    if (mask) block.dataset.revealShare = String(revealShare(step))
    else {
      block.classList.remove('dither-reveal')
      delete block.dataset.revealShare
    }
    measureShadows()
    if (mask) later(() => show(block, step + 1), stepLasts)
  }

  const watch = new IntersectionObserver((entries) => {
    entries.filter(entry => entry.isIntersecting).forEach((entry, order) => {
      watch.unobserve(entry.target)
      later(() => show(entry.target as HTMLElement, 0), Math.min(order, mostStaggered) * stagger)
    })
  }, { rootMargin: startsAbove })

  const blocks = [...stage.querySelectorAll<HTMLElement>('[data-field-block]')].filter(block => block.getBoundingClientRect().top > window.innerHeight)
  for (const block of blocks) {
    block.classList.add('dither-reveal', 'waiting')
    watch.observe(block)
  }
  measureShadows()

  return () => {
    watch.disconnect()
    for (const timer of timers) window.clearTimeout(timer)
    for (const block of blocks) {
      block.classList.remove('dither-reveal', 'waiting', 'revealing')
      block.style.maskImage = ''
      delete block.dataset.revealShare
    }
  }
}
