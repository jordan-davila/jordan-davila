import { PLATE_ROWS } from './plates.gen'
import { kindOf } from './sizes'
import type { InkKind } from './tuning'

/** One plate: its files with their content hash, and its size in pixels. `ink` is null on bleed plates. */
export type PlateEntry = { kind: InkKind; ink: string | null; arrival: string; w: number; h: number }

/** Every baked plate by id. The rows are written by `scripts/ink-bake/variants.mjs`. */
export const PLATES: Record<string, PlateEntry> = {}
for (const row of PLATE_ROWS.split(';')) {
  const [id, w, h, v] = row.split(' '), kind = kindOf(id) as InkKind
  PLATES[id] = { kind, ink: kind === 'bleed' ? null : `/ink/${id}.webp?v=${v}`, arrival: `/ink/${id}.arrival.webp?v=${v}`, w: Number(w), h: Number(h) }
}

/** The public address of a plate file, with its content hash. Smaller copies: `sizedUrl` in `lib/ink/sizes.ts`. */
export function plateUrl(path: string | null | undefined): string | undefined {
  return path || undefined
}
