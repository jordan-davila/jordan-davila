/** A hero crop in sheet coordinates: the subject's centre, and the share of the sheet's height the desktop strip shows (1 is the whole sheet). */
export type Crop = { at: [number, number]; share: number }

/** Body A's own crop per project painting, set by eye at 1440 and 390: the whole subject, centred over the title. */
export const A_CROPS: Record<string, Crop> = {
  'terribooks': { at: [0.58, 0.58], share: 0.86 },
  'unity-games': { at: [0.6, 0.5], share: 0.92 },
  'guinness': { at: [0.66, 0.48], share: 1 },
  'smirnoff': { at: [0.7, 0.5], share: 1 },
  'rare-and-exceptional': { at: [0.6, 0.5], share: 1 },
  'ketel-one': { at: [0.6, 0.5], share: 1 },
  'johnnie-walker': { at: [0.6, 0.52], share: 0.86 },
  'the-bar-spain': { at: [0.65, 0.5], share: 0.92 },
  'thorium-tools': { at: [0.63, 0.5], share: 1 },
  'digital-assets-academy': { at: [0.65, 0.5], share: 1 },
  'galaxy-ventures': { at: [0.42, 0.5], share: 1 },
  'galaxy-gravity': { at: [0.64, 0.37], share: 0.7 },
  'galaxy-asset-management': { at: [0.68, 0.48], share: 1 },
  'mesh': { at: [0.62, 0.5], share: 1 },
  'donjulio': { at: [0.6, 0.62], share: 0.8 },
  'zacapa-rum': { at: [0.55, 0.56], share: 0.9 },
  'stitzel-weller': { at: [0.64, 0.48], share: 1 },
  'jeymyramos': { at: [0.72, 0.5], share: 1 },
  'lawt': { at: [0.72, 0.5], share: 1 },
  'site-audits': { at: [0.6, 0.57], share: 0.88 },
  'alcohol-commerce-ai-assistant': { at: [0.65, 0.5], share: 1 },
  'glyphscape': { at: [0.58, 0.52], share: 1 },
  'facet': { at: [0.6, 0.58], share: 0.82 },
  'fluid-canvas': { at: [0.3, 0.52], share: 1 },
}

/** The crops of the page paintings that are not projects, set the same way. */
export const PAGE_CROPS = {
  work: { at: [0.69, 0.46], share: 0.78 },
  audits: { at: [0.75, 0.45], share: 0.8 },
  healthcare: { at: [0.4, 0.38], share: 0.56 },
  agents: { at: [0.5, 0.5], share: 1 },
  contact: { at: [0.5, 0.6], share: 1 },
} satisfies Record<string, Crop>

/** The vertical focus that centres a crop's window on its subject. */
export function cropFocusY({ at, share }: Crop): number {
  return share >= 1 ? 0.5 : Math.min(1, Math.max(0, (at[1] - share / 2) / (1 - share)))
}
