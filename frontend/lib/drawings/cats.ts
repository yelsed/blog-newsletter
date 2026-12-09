import type { BlockDrawing } from '~/lib/dither/blockDrawing'

/**
 * The two cats, drawn from a photo: a grey tabby lying down and a pale cat sitting up. The colors are those of the
 * cats themselves, so they are not design tokens.
 */

const pink = '#d99a9a'

export const lyingCat: BlockDrawing = {
  columns: 58,
  rows: 36,
  detail: 0.7,
  block: 2,
  paint({ oval, shape, line, cells }) {
    const coat = '#85827d'
    const shade = '#6a6763'
    const stripe = '#474442'
    const white = '#f1ede4'
    const dark = '#1f1d1c'
    line([[52, 31], [56, 28], [55, 23]], shade, 3.4)
    oval(36, 23, 20, 11.5, coat)
    oval(36, 29, 19, 5.5, shade)
    for (const left of [29, 34, 39, 44, 49]) line([[left, 13.5 + Math.abs(left - 37) * 0.25], [left + 1.5, 21], [left, 28]], stripe, 1.5)
    shape([[5, 11], [7.5, 1.5], [14, 7.5]], coat)
    shape([[18, 7.5], [24.5, 1.5], [27, 11]], coat)
    shape([[7, 9], [8.3, 4.5], [11.5, 7.5]], pink)
    shape([[20.5, 7.5], [23.7, 4.5], [25, 9]], pink)
    oval(16, 16, 12, 10, coat)
    for (const left of [13, 16, 19]) line([[left, 6.8], [left, 10]], stripe, 1.3)
    line([[4.5, 17], [8, 17.5]], stripe, 1.1)
    line([[24, 17.5], [27.5, 17]], stripe, 1.1)
    oval(16, 21, 6, 4, white)
    oval(17, 30, 7, 5, white)
    cells('#c9d66b', [6, 10], [8, 10], [6, 11], [8, 11], [14, 10], [16, 10], [14, 11], [16, 11])
    cells(dark, [7, 10], [7, 11], [15, 10], [15, 11])
    cells(pink, [11, 13])
    cells(dark, [11, 14])
    oval(11.5, 33.6, 4.2, 2.2, white)
    oval(21.5, 33.6, 4.2, 2.2, white)
  },
}

export const sittingCat: BlockDrawing = {
  columns: 44,
  rows: 56,
  detail: 0.7,
  block: 2,
  paint({ oval, shape, line, cells }) {
    const coat = '#d3c7b6'
    const shade = '#b9ab98'
    const stripe = '#857868'
    const white = '#faf6ee'
    const dark = '#2a2622'
    line([[30, 51], [38, 52], [41, 46], [39, 40]], coat, 4)
    for (const [left, top] of [[33, 52], [38.5, 50.5], [40.8, 46], [39.6, 41.5]] as const) oval(left, top, 1.3, 2.1, stripe)
    oval(19, 38, 13, 16, coat)
    oval(9, 46, 6.5, 8, shade)
    oval(29, 46, 6.5, 8, shade)
    for (const top of [42, 45.5, 49]) {
      line([[4.5, top], [9, top + 1]], stripe, 1.2)
      line([[29, top + 1], [33.5, top]], stripe, 1.2)
    }
    oval(19, 35, 7.5, 13, white)
    shape([[13, 36], [17.4, 36], [17.4, 53], [13, 53]], coat)
    shape([[20.6, 36], [25, 36], [25, 53], [20.6, 53]], coat)
    for (const top of [40, 43.5, 47]) {
      line([[13.4, top], [17, top]], stripe, 1.2)
      line([[21, top], [24.6, top]], stripe, 1.2)
    }
    oval(15.2, 53.4, 3.4, 2.2, white)
    oval(22.8, 53.4, 3.4, 2.2, white)
    shape([[7.5, 10], [10, 0.8], [16.5, 7]], coat)
    shape([[21.5, 7], [28, 0.8], [30.5, 10]], coat)
    shape([[9.5, 8.5], [10.8, 3.8], [14, 7]], pink)
    shape([[24, 7], [27.2, 3.8], [28.5, 8.5]], pink)
    oval(19, 15, 12, 10, coat)
    for (const left of [16, 19, 22]) line([[left, 5.6], [left, 9]], stripe, 1.3)
    line([[7.5, 15], [11, 15.6]], stripe, 1.1)
    line([[27, 15.6], [30.5, 15]], stripe, 1.1)
    oval(19, 18.5, 7.5, 6.5, white)
    cells('#7fa3c7', [9, 10], [11, 10], [9, 11], [11, 11], [15, 10], [17, 10], [15, 11], [17, 11])
    cells(dark, [10, 10], [10, 11], [16, 10], [16, 11], [10, 9], [11, 9], [15, 9], [16, 9])
    cells(pink, [13, 12])
    cells(dark, [13, 13])
  },
}

/** The heart that rises from a cat that gets attention, row by row: 1 is a block. */
export const heartRows = ['0110110', '1111111', '1111111', '0111110', '0011100', '0001000'] as const
