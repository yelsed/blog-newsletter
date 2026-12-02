/**
 * A damped spring over a few named numbers. It starts from wherever it is, so a new target halfway is followed at
 * once, without a jump.
 */
export interface SpringSettings {
  stiffness: number
  damping: number
  /** It rests once every number is this close to its target and moves slower than `restSpeed` per second. */
  restWithin: number
  restSpeed: number
  /** A frame that took longer than this many milliseconds is stepped as if it took this long. */
  longestStep: number
  stepsPerSecond: number
}

export interface Spring<Field extends string> {
  current: Record<Field, number>
  velocity: Record<Field, number>
  target: Record<Field, number>
}

export function createSpring<Field extends string>(fields: readonly Field[]): Spring<Field> {
  const zeros = () => Object.fromEntries(fields.map(field => [field, 0])) as Record<Field, number>
  return { current: zeros(), velocity: zeros(), target: zeros() }
}

/** Moves the spring on by the time that passed. Answers whether it has come to rest, and then stands on its target. */
export function stepSpring<Field extends string>(spring: Spring<Field>, milliseconds: number, settings: SpringSettings): boolean {
  const seconds = Math.min(milliseconds, settings.longestStep) / 1000
  const steps = Math.max(1, Math.ceil(seconds * settings.stepsPerSecond))
  const step = seconds / steps
  let resting = true
  for (const field of Object.keys(spring.target) as Field[]) {
    for (let index = 0; index < steps; index++) {
      spring.velocity[field] += ((spring.target[field] - spring.current[field]) * settings.stiffness - spring.velocity[field] * settings.damping) * step
      spring.current[field] += spring.velocity[field] * step
    }
    if (Math.abs(spring.target[field] - spring.current[field]) > settings.restWithin || Math.abs(spring.velocity[field]) > settings.restSpeed) resting = false
  }
  if (resting) settleSpring(spring)
  return resting
}

/** Puts the spring on its target at once, as for reduced motion. */
export function settleSpring<Field extends string>(spring: Spring<Field>) {
  for (const field of Object.keys(spring.target) as Field[]) {
    spring.current[field] = spring.target[field]
    spring.velocity[field] = 0
  }
}
