import type { InkKind } from './tuning'

/** One plate as plates.json lists it. `ink` is empty on bleed plates. */
export type PlateEntry = { kind: InkKind; ink?: string | null; arrival: string; w: number; h: number }

// The bake deletes and rewrites plates.json. A require inside try keeps the app compiling during that window:
// the plates are missing for a moment and come back with the file, and no route fails.
let manifest: Record<string, PlateEntry> = {}
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports -- optional on purpose, see above
  manifest = require('@/public/ink/plates.json') as Record<string, PlateEntry>
} catch {
  console.error('ink: public/ink/plates.json is missing, run `pnpm ink`')
}

/** Every baked plate by id (written by scripts/ink-bake). Empty while the bake is rewriting the file. */
export const PLATES = manifest

/** The public url of a plate file: manifest paths may be absolute or relative to /ink/. */
export function plateUrl(path: string | null | undefined): string | undefined {
  return !path ? undefined : path.startsWith('/') ? path : `/ink/${path}`
}
