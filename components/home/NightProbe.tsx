'use client'

import { useEffect } from 'react'
import type { Result } from './measureNight'

declare global {
  interface Window { __nightProbe?: () => Promise<Result> }
}

/** Opt-in pixel measurements for the night's type: `window.__nightProbe()` with `?probe=1`. */
export function NightProbe() {
  useEffect(() => {
    if (new URLSearchParams(location.search).get('probe') !== '1') return
    let gone = false
    import('./measureNight').then(({ measureNight }) => { if (!gone) window.__nightProbe = measureNight })
    return () => { gone = true; delete window.__nightProbe }
  }, [])
  return null
}
