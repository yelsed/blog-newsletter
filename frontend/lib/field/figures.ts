/** A figure drawn as one stroke, as the flowers of the opening write it: its path, the width of the line, and the box its cells are counted in. */
export interface DrawnFigure {
  path: string
  lineWidth: number
  box: { left: number, top: number, width: number, height: number }
}

/** The figures that say how something turned out, in the same strokes as the drawn y of the logo. */
export const statusFigures = {
  check: {
    path: 'M120 560L360 800L880 200',
    lineWidth: 150,
    box: { left: 40, top: 120, width: 920, height: 760 },
  },
  cross: {
    path: 'M180 180L820 820M820 180L180 820',
    lineWidth: 150,
    box: { left: 100, top: 100, width: 800, height: 800 },
  },
} as const satisfies Record<string, DrawnFigure>

export type StatusFigureShape = keyof typeof statusFigures
