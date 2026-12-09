/** The small sums the field shares, named as a shader names them. */

export const clamp = (value: number, least = 0, most = 1) => Math.min(most, Math.max(least, value))

export const mix = (from: number, to: number, amount: number) => from + (to - from) * amount

/** 0 below `from`, 1 above `to`, and an eased step in between. */
export function smoothstep(from: number, to: number, value: number): number {
  const amount = clamp((value - from) / (to - from))
  return amount * amount * (3 - 2 * amount)
}
