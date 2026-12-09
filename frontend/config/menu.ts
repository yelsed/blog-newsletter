/** The links of the menu, in order. A section gets its link in the slice that builds it, so no link leads nowhere. */
export interface MenuLink {
  /** The key of its name: `menu.<id>`. */
  id: string
  /** A section of the homepage, by its id, or an address somewhere else. */
  section?: string
  address?: string
  /** Shown only in the folded menu: on a wide window the pill beside the bar already leads there. */
  foldedOnly?: boolean
}

export const menuLinks = [
  { id: 'work', section: 'werk' },
  { id: 'open_source', section: 'open-source' },
  { id: 'about', section: 'over' },
  { id: 'contact', section: 'contact' },
  { id: 'newsletter', section: 'nieuwsbrief', foldedOnly: true },
  { id: 'github', address: 'https://github.com/yelsed' },
] as const satisfies readonly MenuLink[]

export const menuSettings = {
  /** The same width as in the stylesheets: up to here the bar is folded into one button. */
  foldedUpTo: '(width <= 75rem)',
  /** The spring that carries the marker and the size of the folded menu. It can be turned around halfway. */
  spring: { stiffness: 420, damping: 30, restWithin: 0.16, restSpeed: 2, longestStep: 32, stepsPerSecond: 240 },
  /** The marker is only shown once it is wider than this. */
  markerShowsFrom: 3,
  /** A section is the one being read once its top has passed this share of the window height. */
  readFrom: 0.5,
  vine: {
    /** The vine is this many cells thick, and its stem runs through this cell. */
    cells: 17,
    stemAt: 7,
    /** It grows toward its aim without a bounce, closing this share of the distance per `settles` milliseconds. */
    settles: 320,
    restWithin: 0.4,
    /** It stops this many pixels before the end of the menu, and this many cells before the end of its canvas. */
    endRoom: 10,
    tipRoom: 4,
    shortest: 3,
    sway: { length: 6, reach: 1.5 },
    leaf: { every: 11, at: 5, largest: 4 },
  },
} as const
