/** A point on a page painting in its own coordinates: 0..1 of the 1536 by 1024 sheet. */
export type SheetPoint = [number, number]

/** Plate ids and sun positions for a painted opening. */
export type PaintedConfig = { far: string; near: string; sun: SheetPoint; sunPhone: SheetPoint }

/** The work, audits, AI agents and contact paintings with their vermilion suns. */
export const PAINTED = {
  agents: {
    far: 'paint-work-far',
    near: 'paint-agents-near',
    sun: [0.66, 0.16] as SheetPoint,
    sunPhone: [0.7, 0.14] as SheetPoint,
  },
  contact: {
    far: 'paint-ridge-far',
    near: 'paint-contact-near',
    sun: [0.7, 0.2] as SheetPoint,
    sunPhone: [0.7, 0.1] as SheetPoint,
  },
  work: {
    far: 'paint-work-far',
    near: 'paint-work-near',
    sun: [0.56, 0.1] as SheetPoint,
    sunPhone: [0.42, 0.52] as SheetPoint,
  },
  audits: {
    far: 'paint-audits-far',
    near: 'paint-audits-near',
    sun: [0.28, 0.16] as SheetPoint,
    sunPhone: [0.7, 0.08] as SheetPoint,
  },
} as const

/** The Galaxy projects: their pages are night pages in black ink, as the home's Galaxy panel. */
export const NIGHT_PROJECTS: readonly string[] = ['digital-assets-academy', 'galaxy-ventures', 'galaxy-gravity', 'galaxy-asset-management']

/** Pale far layers behind the project paintings, dealt by project number so neighbours differ. */
export const PROJECT_FARS = ['paint-ridge-far', 'paint-about-far', 'paint-work-far', 'paint-audits-far'] as const

type ProjectSpot = { sun: SheetPoint; side?: 'right' }

/** The sun and title side of each project painting. */
export const PROJECT_ART: Record<string, ProjectSpot> = {
  'terribooks': { sun: [0.708, 0.219] },
  'unity-games': { sun: [0.9, 0.2] },
  'guinness': { sun: [0.552, 0.172] },
  'smirnoff': { sun: [0.542, 0.109] },
  'rare-and-exceptional': { sun: [0.542, 0.156] },
  'ketel-one': { sun: [0.64, 0.2] },
  'johnnie-walker': { sun: [0.906, 0.312] },
  'the-bar-spain': { sun: [0.906, 0.297] },
  'thorium-tools': { sun: [0.49, 0.109] },
  'digital-assets-academy': { sun: [0.58, 0.4] },
  'galaxy-ventures': { sun: [0.396, 0.109], side: 'right' },
  'galaxy-gravity': { sun: [0.92, 0.36] },
  'galaxy-asset-management': { sun: [0.521, 0.141] },
  'mesh': { sun: [0.802, 0.172] },
  'donjulio': { sun: [0.677, 0.266] },
  'zacapa-rum': { sun: [0.677, 0.266] },
  'stitzel-weller': { sun: [0.292, 0.25] },
  'jeymyramos': { sun: [0.885, 0.312] },
  'lawt': { sun: [0.875, 0.297] },
  'site-audits': { sun: [0.656, 0.203] },
  'alcohol-commerce-ai-assistant': { sun: [0.844, 0.297] },
  'glyphscape': { sun: [0.906, 0.172] },
  'facet': { sun: [0.896, 0.312] },
  'fluid-canvas': { sun: [0.333, 0.141], side: 'right' },
}

/** Visible share of the sheet's width in the phone crop (a 390 by 506 box over a 3:2 sheet). */
const PHONE_SHARE = 0.514

/** The painted opening of one project: its painting near, a far layer dealt by number (offset by 2 since early work moved to the end, so each page keeps its layer) and the sun. */
export function projectPainting(slug: string, index: number, focusX = 0.5): PaintedConfig & { side: 'left' | 'right' } {
  const spot = PROJECT_ART[slug] ?? { sun: [0.7, 0.2] as SheetPoint }
  const left = (1 - PHONE_SHARE) * focusX
  return {
    far: PROJECT_FARS[(index + 2) % PROJECT_FARS.length],
    near: `project-${slug}`,
    sun: spot.sun,
    sunPhone: [left + PHONE_SHARE * 0.8, 0.1],
    side: spot.side ?? 'left',
  }
}
