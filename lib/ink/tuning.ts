/** The kinds a plate can have in plates.json. */
export type InkKind = 'kanji' | 'inscription' | 'stamp' | 'painting' | 'texture' | 'ground' | 'bleed'

/** How one kind of plate takes ink. Lengths are in arrival units (the whole map is 1) unless named otherwise. */
export type KindTuning = {
  // Half width of the front.
  soft: number
  // How far the paper's noise pushes the front back and forth.
  ragged: number
  // Extra density in the band that pools just behind the front.
  pool: number
  // Density lost (ink) or colour held back (media) while fresh.
  fresh: number
  // How long behind the front the ink takes to dry.
  dry: number
  // Density and reach of the water that runs ahead of the pigment.
  halo: number
  haloReach: number
  // Mip levels of blur on fresh ink, which sharpens as it dries.
  blur: number
  // Share of the ragged noise from blots, fibres and tooth, then the granulation of fresh ink.
  blot: number
  fibre: number
  tooth: number
  grain: number
  // Mip levels of blur on the arrival map, so a busy map gives a wet front and not a speckled one.
  mapBlur: number
  // Seconds constant of the progress smoothing.
  ease: number
}

/** Stage-wide tuning of the reveal, then one row per kind. */
export const INK_TUNING = {
  // Enter window: the plate's leading edge travels from here to there, in shares of the viewport along the scroll axis.
  density: 1, wetStrength: 1, loadSpeed: 1, instant: false, pinEnabled: false, pin: 0.5,
  ink: '#0e0e0f', paper: '#fafafa', vermilion: '#f73c3c',
  visible: { kanji: true, inscription: true, stamp: true, painting: true, texture: true, ground: true, bleed: true },
  enterFrom: 0.92,
  enterTo: 0.45,
  // Shortest window kept when a plate near the end of the page cannot reach `enterTo`.
  enterMin: 0.25,
  loadSeconds: 1.4,
  // After the preloader lets go: for `releaseRamp` seconds a plate already in view takes at least `releaseSeconds` to ink.
  releaseRamp: 1.8,
  releaseSeconds: 1.1,
  // Textures load within this many viewports and are released beyond the second number.
  near: 1.5,
  far: 2.6,
  // Seconds for the wet look to rise while the progress moves, and to dry once it rests.
  wetRise: 0.09,
  wetFall: 0.75,
  // Progress per second that reads as fully wet.
  wetSpeed: 0.45,
  softDensity: 0.14,
  // Width in pixels of the uneven edge of a cropped box: media plates and cover-fit plates.
  deckle: 1,
  // Depth in pixels of the soft, ragged edge of a hanging scroll while it unrolls.
  unrollEdge: 3,
  // Longest side of an ink texture, on phones and elsewhere.
  maxTexturePhone: 2048,
  maxTexture: 4096,
  kinds: {
    kanji: { soft: 0.012, ragged: 0.05, pool: 0.4, fresh: 0.24, dry: 0.16, halo: 0, haloReach: 0.05, blur: 0, blot: 0.3, fibre: 0.4, tooth: 0.3, grain: 0.3, mapBlur: 0, ease: 0.09 },
    inscription: { soft: 0.016, ragged: 0.05, pool: 0.4, fresh: 0.24, dry: 0.16, halo: 0, haloReach: 0.05, blur: 0, blot: 0.2, fibre: 0.45, tooth: 0.35, grain: 0.3, mapBlur: 0, ease: 0.09 },
    stamp: { soft: 0.05, ragged: 0.2, pool: 0.3, fresh: 0.22, dry: 0.3, halo: 0, haloReach: 0.05, blur: 0, blot: 0.45, fibre: 0.2, tooth: 0.35, grain: 0.5, mapBlur: 0.5, ease: 0.07 },
    painting: { soft: 0.085, ragged: 0.22, pool: 0.35, fresh: 0.36, dry: 0.24, halo: 0.1, haloReach: 0.12, blur: 1.8, blot: 0.7, fibre: 0.14, tooth: 0.16, grain: 0.5, mapBlur: 0.6, ease: 0.14 },
    texture: { soft: 0.04, ragged: 0.14, pool: 0.5, fresh: 0.3, dry: 0.2, halo: 0.06, haloReach: 0.08, blur: 1, blot: 0.66, fibre: 0.14, tooth: 0.2, grain: 0.4, mapBlur: 0.5, ease: 0.1 },
    ground: { soft: 0.045, ragged: 0.2, pool: 0.5, fresh: 0.22, dry: 0.12, halo: 0.16, haloReach: 0.06, blur: 0, blot: 0.82, fibre: 0.1, tooth: 0.08, grain: 0.12, mapBlur: 2.2, ease: 0.26 },
    bleed: { soft: 0.035, ragged: 0.22, pool: 0.6, fresh: 0.85, dry: 0.26, halo: 0.12, haloReach: 0.08, blur: 0, blot: 0.74, fibre: 0.14, tooth: 0.12, grain: 0.3, mapBlur: 2.2, ease: 0.16 },
  } satisfies Record<InkKind, KindTuning>,
}

const colors = new Map<string, [number, number, number]>()

/** Decode changed colours while preserving the original shader's exact default constants. */
export function inkColor(value: string, original: string, baseline: [number, number, number]): [number, number, number] {
  if (value.toLowerCase() === original) return baseline
  let color = colors.get(value)
  if (!color) { const n = parseInt(value.slice(1, 7), 16); color = [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; colors.set(value, color) }
  return color
}
