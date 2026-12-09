/**
 * Gives a canvas its number of cells and its size on the page. The size follows the width of a cell as well as the
 * count: a zoom step scales the window and the cell together, so the count can stay the same while the size changes.
 * Answers false when there is no room to paint in, as in a hidden frame.
 */
export function fitCanvas(canvas: HTMLCanvasElement, columns: number, rows: number, pitch: number): boolean {
  if (columns < 1 || rows < 1) return false
  // Setting the size of a canvas wipes it, so it is only set when it changes.
  if (canvas.width !== columns) canvas.width = columns
  if (canvas.height !== rows) canvas.height = rows
  const width = `${columns * pitch}px`
  const height = `${rows * pitch}px`
  if (canvas.style.width !== width) canvas.style.width = width
  if (canvas.style.height !== height) canvas.style.height = height
  return true
}
