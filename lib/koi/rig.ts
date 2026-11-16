import gen from './rig.gen.json'

/** One hinged fin: apex [s, l], painted ray range, reach, the ray it folds toward and its painted leading ray. */
export type FinSpec = { apex: number[]; rays: number[]; reach: number; pivot: number; lead: number }

/** Texture frame and authored body measurements, written by tools/prep-texture.mjs. */
export type Rig = {
  id: string
  ink: string
  inkSize: number[]
  ink2x: string
  ink2xSize: number[]
  mask: string
  still: string
  uSpine: number
  vNose: number
  lenU: number
  lenV: number
  barbelEnd: number
  barbelHalf: number
  profile: number[][]
  tailCut: number
  tailHalf: number
  tailFan: number
  fins: { pectoral: FinSpec; pelvic: FinSpec }
}

/** The rig the stage draws. */
export const rig: Rig = gen
