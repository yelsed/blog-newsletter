/**
 * The drawn y of the wordmark, from components/yelsed/brand in the component library. It is a line with a width,
 * not a filled outline. The header draws it in the logo; the field writes it in flowers.
 */
export const drawnLetter = {
  path: 'M126 -482C103 -383 121 -337 196 -337C278 -337 309 -420 320 -529C324 -567 332 -583 342 -583C353 -583 355 -562 354 -533C350 -424 374 -306 410 -197C448 -79 474 34 410 115C341 201 163 264 103 188C49 121 148 22 299 -105C437 -221 548 -333 585 -469',
  lineWidth: 124,
  /** The box its cells are counted in: from the top of the tall letters of the wordmark down to the foot of the y, half the line width added. */
  box: { left: 26, top: -810, width: 660, height: 1094 },
} as const
