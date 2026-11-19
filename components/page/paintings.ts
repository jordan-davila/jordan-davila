/** A point on a page painting in its own coordinates: 0..1 of the 1536 by 1024 sheet. */
export type SheetPoint = [number, number]

/** One koi path point placed on the painting, with a phone twin when the cropped painting shows the place. */
export type PaintedKoiPoint = { at?: number; atPhone?: number; size?: number; sizePhone?: number; heading?: number; headingPhone?: number; sheet: SheetPoint; phone?: SheetPoint }

/** What a painted opening needs: plate ids, the crop's focal point, the vermilion sun, the koi's path points and an optional rest spot of its own. */
export type PaintedConfig = { far: string; near: string; focus: SheetPoint; sun: SheetPoint; sunPhone: SheetPoint; koi: readonly PaintedKoiPoint[]; hold?: PaintedKoiPoint }

/** The three opening paintings: plate ids, the crop's focal point, the vermilion sun and the koi's first points. */
export const PAINTED = {
  about: {
    far: 'paint-about-far',
    near: 'paint-about-near',
    focus: [0.56, 0.5] as SheetPoint,
    sun: [0.33, 0.06] as SheetPoint,
    sunPhone: [0.42, 0.06] as SheetPoint,
    koi: [
      { sheet: [0.5, 0.43], phone: [0.53, 0.58], size: 30, sizePhone: 46, heading: 26, headingPhone: 4 },
      { sheet: [0.772, 0.674], phone: [0.66, 0.74], at: 0.41, atPhone: 0.3 },
    ] as PaintedKoiPoint[],
  },
  work: {
    far: 'paint-work-far',
    near: 'paint-work-near',
    focus: [0.7, 0.5] as SheetPoint,
    sun: [0.56, 0.1] as SheetPoint,
    sunPhone: [0.42, 0.52] as SheetPoint,
    koi: [
      { sheet: [0.46, 0.36], phone: [0.6, 0.26], size: 30, sizePhone: 40, heading: 30, headingPhone: 20 },
      { sheet: [0.744, 0.745], phone: [0.8, 0.66], at: 0.42, atPhone: 0.25, size: 24 },
    ] as PaintedKoiPoint[],
  },
  audits: {
    far: 'paint-audits-far',
    near: 'paint-audits-near',
    focus: [0.74, 0.5] as SheetPoint,
    sun: [0.28, 0.16] as SheetPoint,
    sunPhone: [0.7, 0.08] as SheetPoint,
    koi: [
      { sheet: [0.38, 0.43], phone: [0.58, 0.67], size: 28, sizePhone: 40, heading: 22, headingPhone: 45 },
      { sheet: [0.667, 0.632], phone: [0.681, 0.87], at: 0.37, atPhone: 0.2 },
      { sheet: [0.814, 0.81], at: 0.36 },
    ] as PaintedKoiPoint[],
  },
} as const

/** The pages that open on a painting. */
export type PaintedPage = keyof typeof PAINTED

/** The Galaxy projects: their pages are night pages in black ink, as the home's Galaxy panel. */
export const NIGHT_PROJECTS: readonly string[] = ['digital-assets-academy', 'galaxy-ventures', 'galaxy-gravity', 'galaxy-asset-management']

/** Pale far layers behind the project paintings, dealt by project number so neighbours differ. */
export const PROJECT_FARS = ['paint-ridge-far', 'paint-about-far', 'paint-work-far', 'paint-audits-far'] as const

type ProjectSpot = { koi: SheetPoint; heading: number; sun: SheetPoint; side?: 'right'; shift?: [number, number]; zoom?: number; origin?: string }

/** Per project painting, in sheet coordinates: the koi's rest in the open sky (body centre), its heading, the sun, the side the title takes when the subject sits left, a desktop shift in % of the screen that keeps a subject out from under the nav, and a desktop zoom about an origin that keeps the subject clear of the title. */
export const PROJECT_ART: Record<string, ProjectSpot> = {
  'terribooks': { koi: [0.406, 0.234], heading: 12, sun: [0.708, 0.219], shift: [2, 0], zoom: 0.85 },
  'unity-games': { koi: [0.385, 0.297], heading: 12, sun: [0.9, 0.2], shift: [3, 0], zoom: 0.8 },
  'guinness': { koi: [0.417, 0.297], heading: 12, sun: [0.552, 0.172], shift: [0, 10] },
  'smirnoff': { koi: [0.385, 0.234], heading: 12, sun: [0.542, 0.109], shift: [-6, 8] },
  'rare-and-exceptional': { koi: [0.354, 0.281], heading: 12, sun: [0.542, 0.156] },
  'ketel-one': { koi: [0.354, 0.344], heading: 12, sun: [0.64, 0.2], zoom: 0.8, origin: '100% 100%' },
  'johnnie-walker': { koi: [0.333, 0.156], heading: 12, sun: [0.906, 0.312], shift: [-8, 8] },
  'the-bar-spain': { koi: [0.427, 0.234], heading: 12, sun: [0.906, 0.297], shift: [0, 6] },
  'thorium-tools': { koi: [0.323, 0.266], heading: 12, sun: [0.49, 0.109], shift: [8, 14] },
  'digital-assets-academy': { koi: [0.385, 0.203], heading: 12, sun: [0.58, 0.4], shift: [-2, 3], zoom: 0.85, origin: '100% 100%' },
  'galaxy-ventures': { koi: [0.812, 0.469], heading: 168, sun: [0.396, 0.109], side: 'right' },
  'galaxy-gravity': { koi: [0.72, 0.7], heading: 168, sun: [0.92, 0.36], shift: [-10, -5] },
  'galaxy-asset-management': { koi: [0.292, 0.219], heading: 12, sun: [0.521, 0.141] },
  'mesh': { koi: [0.417, 0.188], heading: 12, sun: [0.802, 0.172], shift: [0, 16] },
  'donjulio': { koi: [0.427, 0.25], heading: 12, sun: [0.677, 0.266] },
  'zacapa-rum': { koi: [0.22, 0.16], heading: 18, sun: [0.677, 0.266] },
  'stitzel-weller': { koi: [0.271, 0.125], heading: 12, sun: [0.292, 0.25], shift: [7, 14] },
  'jeymyramos': { koi: [0.427, 0.297], heading: 12, sun: [0.885, 0.312] },
  'lawt': { koi: [0.438, 0.312], heading: 12, sun: [0.875, 0.297], shift: [-4, 16] },
  'site-audits': { koi: [0.396, 0.25], heading: 12, sun: [0.656, 0.203] },
  'alcohol-commerce-ai-assistant': { koi: [0.458, 0.297], heading: 12, sun: [0.844, 0.297] },
  'glyphscape': { koi: [0.417, 0.219], heading: 12, sun: [0.906, 0.172] },
  'facet': { koi: [0.396, 0.281], heading: 12, sun: [0.896, 0.312], zoom: 0.88 },
  'fluid-canvas': { koi: [0.562, 0.297], heading: 168, sun: [0.333, 0.141], side: 'right' },
}

/** Visible share of the sheet's width in the phone crop (a 390 by 506 box over a 3:2 sheet). */
const PHONE_SHARE = 0.514

/** The painted opening of one project: its painting near, a far layer dealt by number, the sun and the koi's rest in the sky. */
export function projectPainting(slug: string, index: number, focusX = 0.5): PaintedConfig & { side: 'left' | 'right'; shift: [number, number]; zoom: number; origin: string } {
  const spot = PROJECT_ART[slug] ?? { koi: [0.4, 0.26] as SheetPoint, heading: 12, sun: [0.7, 0.2] as SheetPoint }
  const left = (1 - PHONE_SHARE) * focusX
  return {
    far: PROJECT_FARS[index % PROJECT_FARS.length],
    near: `project-${slug}`,
    focus: [focusX, 0.5],
    sun: spot.sun,
    sunPhone: [left + PHONE_SHARE * 0.8, 0.1],
    koi: [],
    hold: { sheet: spot.koi, phone: [left + PHONE_SHARE * 0.42, 0.17], size: 22, sizePhone: 46, heading: spot.heading, headingPhone: spot.heading > 90 ? 180 : 0 },
    side: spot.side ?? 'left',
    shift: spot.shift ?? [0, 0],
    zoom: spot.zoom ?? 1,
    origin: spot.origin ?? '100% 50%',
  }
}
