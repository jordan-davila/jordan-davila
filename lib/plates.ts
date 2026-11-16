import { PLATES } from '@/lib/ink/manifest'

const warned = new Set<string>()

/** Warn once per missing plate during development without changing the stage's fallback. */
export function warnMissingPlate(id: string) {
  if (process.env.NODE_ENV !== 'production' && !PLATES[id] && !warned.has(id)) {
    warned.add(id)
    console.warn(`[ink] Missing referenced plate: ${id}`)
  }
}
