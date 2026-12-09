/**
 * The boxes of the lines of text inside an element, in the window. Only the text itself: an element that is laid out
 * as a block reports a box as wide as its parent, which says nothing about where its words end.
 */
export function textBoxesOf(element: Element): DOMRect[] {
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
  const range = document.createRange()
  const boxes: DOMRect[] = []
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    range.selectNodeContents(node)
    boxes.push(...[...range.getClientRects()].filter(box => box.width > 0 && box.height > 0))
  }
  return boxes
}
