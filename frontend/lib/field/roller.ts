import { fieldSettings } from '~/config/field'

/**
 * The field is a belt that turns over a roller at the horizon, seen from a point in front of the horizon line. The
 * shader draws the ground that way; content and plants are laid on the same roller with the same eye, so they tip
 * back, shrink and go over the edge together with the grass and their shadows.
 */

/** At the very top of the page the roller is small, so the opening lies flat. It reaches full size within half a window of scrolling. */
export function rollerRadius(windowHeight: number, narrow: boolean, scroll: number): number {
  const { share, least, fullAfter } = fieldSettings.roller
  return windowHeight * share[narrow ? 'narrow' : 'wide'] * Math.min(1, Math.max(least, scroll / (windowHeight * fullAfter)))
}

export const eyeDistance = (windowHeight: number) => windowHeight * fieldSettings.roller.eyeShare

/** Something that lies on the field: where it stands in the page, measured without any transform. */
export interface FieldBlock {
  element: HTMLElement
  left: number
  right: number
  top: number
  height: number
  /** The boxes of its lines of text, in the page. A block is often as wide as the page; its words are not. */
  text: readonly TextBox[]
  /** Whether nothing may grow anywhere inside it, as with a card or a picture. A block of loose text only keeps its lines clear. */
  solid: boolean
  riding: boolean
}

export interface TextBox {
  left: number
  right: number
  top: number
  bottom: number
}

export interface Roller {
  radius: number
  /** Where the horizon line lies in the page. */
  edge: number
  windowWidth: number
  eyeDistance: number
}

export type Ride = 'flat' | 'gone' | { transform: string; transformOrigin: string }

/** How a block lies on the roller: flat on the field, over the edge and gone, or tipped back on its way there. */
export function rideRoller(block: Pick<FieldBlock, 'left' | 'top' | 'height'>, roller: Roller): Ride {
  const fromEdge = block.top + block.height / 2 - roller.edge
  const turned = (roller.radius - fromEdge) / roller.radius
  if (turned <= 0) return 'flat'
  if (turned >= Math.PI / 2) return 'gone'
  const sink = roller.radius * (1 - Math.sin(turned))
  const away = -roller.radius * (1 - Math.cos(turned))
  return {
    // The transform origin is the eye's spot on the screen, so every block shares one vanishing point.
    transformOrigin: `${roller.windowWidth / 2 - block.left}px ${roller.edge - block.top}px`,
    transform: `perspective(${roller.eyeDistance}px) translate3d(0, ${sink}px, ${away}px) rotateX(${turned}rad) translateY(${-fromEdge}px)`,
  }
}

/** Lays a block on the roller, and takes it off again when it is back on the flat field or the horizon is flat. */
export function layOnRoller(block: FieldBlock, roller: Roller | null) {
  const ride = roller ? rideRoller(block, roller) : 'flat'
  const style = block.element.style
  if (ride === 'flat') {
    if (!block.riding) return
    block.riding = false
    style.transform = style.transformOrigin = style.opacity = style.pointerEvents = ''
    return
  }
  block.riding = true
  // What has gone over the edge is only made unseen. Hidden for good, a heading or a field of the form could no
  // longer be reached by a screen reader, the keyboard or a search in the page.
  style.opacity = ride === 'gone' ? '0' : ''
  // Its lower part may still lie below the horizon, on grass that looks empty: a press there is not for it.
  style.pointerEvents = ride === 'gone' ? 'none' : ''
  if (ride === 'gone') return
  style.transformOrigin = ride.transformOrigin
  style.transform = ride.transform
}

/**
 * With a flat horizon nothing slides behind the tree line. Near the horizon a plant shrinks and slows down, as if
 * it moves away. `distance` is how far its foot stands below the horizon; null means it stands where it was planted.
 */
export function recedeFlat(distance: number, zone: number): { shift: number; scale: number; hidden: boolean } | null {
  if (distance >= zone) return null
  const near = zone * Math.exp((distance - zone) / zone)
  return { shift: near - distance, scale: near / zone, hidden: near / zone < fieldSettings.roller.flatGoneBelow }
}
