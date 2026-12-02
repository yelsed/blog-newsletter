import { confettiSettings } from '~/config/projects'

export interface ConfettiPiece {
  column: number
  row: number
  sideways: number
  upward: number
  /** Which of the tones it has, as a place in their list. */
  tone: number
}

/** The pieces as they leave the middle of a canvas of this many cells: up and apart. */
export function throwPieces(columns: number, rows: number, random: () => number): ConfettiPiece[] {
  const { pieces, spread, startDown, sideways, upward, tones } = confettiSettings
  return Array.from({ length: pieces }, () => ({
    column: columns / 2 + (random() - 0.5) * columns * spread,
    row: rows * startDown,
    sideways: (random() - 0.5) * sideways,
    upward: -(upward[0] + random() * (upward[1] - upward[0])),
    tone: Math.floor(random() * tones.length),
  }))
}

/** One step later: every piece has moved, and falls a little faster. */
export function movePieces(pieces: ConfettiPiece[]) {
  for (const piece of pieces) {
    piece.column += piece.sideways
    piece.row += piece.upward
    piece.upward += confettiSettings.gravity
  }
}
