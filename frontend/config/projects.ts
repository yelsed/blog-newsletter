/** The work on the homepage. A project is one entry here; its sentences stand in the locale files under its `id`. */

/** What stands beside the text of a project: the street in 3D, an invitation that can be answered, or a drawn browser window. */
export type ProjectPicture = 'street' | 'invitation' | 'browser'

export interface FeaturedProject {
  /** Also the key of its sentences: `work.projects.<id>`. */
  id: string
  /** A name, so it reads the same in every language. */
  title: string
  picture: ProjectPicture
  /** Where the button leads. A project without a link gets no button. */
  link?: string
  /** The address shown in the bar of a drawn browser window. */
  address?: string
}

export const featuredProjects = [
  { id: 'treeees', title: 'Treeees', picture: 'street', link: 'https://github.com/yelsed/treeees' },
  { id: 'fuyf', title: 'Fuyf', picture: 'invitation', link: 'https://fuyf.nl/party/voorbeeld' },
  { id: 'grubhub', title: 'Grubhub', picture: 'browser', link: 'https://business.grubhub.com', address: 'business.grubhub.com' },
] as const satisfies readonly FeaturedProject[]

export const codeLanguages = { rust: 'Rust', javascript: 'JavaScript', lua: 'Lua', typescript: 'TypeScript' } as const
export type CodeLanguage = keyof typeof codeLanguages

export interface OpenSourceProject {
  /** Also the key of its sentence: `open_source.rows.<id>`. */
  id: string
  title: string
  link: string
  language: CodeLanguage
}

export const openSourceProjects = [
  { id: 'henk', title: 'henk', link: 'https://github.com/yelsed/henk', language: 'rust' },
  { id: 'dots', title: 'dots', link: 'https://github.com/yelsed/dots', language: 'rust' },
  { id: 'loco_flags', title: 'loco-flags', link: 'https://github.com/yelsed/loco-flags', language: 'rust' },
  { id: 'agent_signpost', title: 'agent-signpost', link: 'https://github.com/yelsed/agent-signpost', language: 'javascript' },
  { id: 'wpust', title: 'wpust', link: 'https://github.com/yelsed/wpust', language: 'rust' },
] as const satisfies readonly OpenSourceProject[]

export interface SmallProject {
  /** Also the key of its sentence: `also_made.projects.<id>`. */
  id: string
  title: string
  /** A project that is not out yet has no link, and shows a seedling in place of a flower. */
  link?: string
  language?: CodeLanguage
}

export const smallProjects = [
  { id: 'goghmode', title: 'GoghMode', link: 'https://github.com/yelsed/goghmode', language: 'rust' },
  { id: 'frictiemeter', title: 'Frictiemeter' },
  { id: 'relove', title: 'relove', link: 'https://github.com/yelsed/relove', language: 'lua' },
  { id: 'obsidian_dashboard', title: 'obsidian-dashboard', link: 'https://github.com/yelsed/obsidian-dashboard', language: 'typescript' },
] as const satisfies readonly SmallProject[]

/** The plant above a small project: in flower when the project is out, half grown while it is on the way. */
export const smallProjectPlant = {
  firstSeed: 31,
  seedStep: 13,
  shape: { columns: 21, rows: 27, leaves: 3, bloomSize: 6 },
  /** The blooms the plants take in turn, as places in the list of blooms. */
  blooms: [0, 3, 2, 1],
  grownUnfinished: 0.5,
} as const

/** How the street is looked at and lit. */
export const streetSettings = {
  /** The turn of the street away from the viewer, in radians. */
  azimuth: 0.38,
  /** How far the street is lowered in its picture, and how much of the width it takes. */
  lift: 0.78,
  fit: 0.12,
  largestScale: 0.19,
  /** A cell of the dither is this many CSS pixels, on a screen of at most `densest` device pixels per CSS pixel. */
  cell: 2,
  densest: 2,
  /** The shadows lie this long for a sun high in the sky and for one on the horizon. */
  slope: { high: 0.3, low: 0.85 },
  /** Where the light comes from when no field tells it. */
  restingSun: [0.47, -0.36] as const,
  /** The trees start to grow when this share of the picture is in the window. */
  growsFrom: 0.35,
} as const

/** The answers a visitor can give to the sample invitation, in the order of the buttons. */
export const inviteAnswers = ['yes', 'maybe', 'no'] as const
export type InviteAnswer = (typeof inviteAnswers)[number]

export const confettiSettings = {
  /** One piece is a square of this many CSS pixels. */
  cell: 6,
  pieces: 70,
  steps: 22,
  /** The pieces start in the middle, this share of the width apart and this share of the height down. */
  spread: 0.5,
  startDown: 0.45,
  sideways: 1.6,
  upward: [1, 3.2] as const,
  gravity: 0.28,
  /** The tokens the pieces take their colors from. */
  tones: ['--heart-light', '--accent', '--sky-night', '--slip', '--ink'] as const,
} as const
