import { PRELOAD_TUNING as T } from '@/lib/ink/preload'
import type { Section } from '../types'
import { engineRange, engineToggle } from './ink'

const r = (key: Exclude<keyof typeof T, 'everyLoad'>, label: string, min: number, max: number, step = 0.01) => engineRange(`preloader.${key}`, label, T, key, min, max, step, [Math.max(min, Number(T[key]) * 0.8), Math.min(max, Number(T[key]) * 1.2)])

/** The opening's pace and when it plays; replay keeps the current URL and forces a reload. */
export const section: Section = { id: 'preloader', label: 'Opening', groups: [
  { id: 'preloader.visits', label: 'Visits', controls: [
    { id: 'preloader.next', label: 'Show on next visit', type: 'action', run() { try { sessionStorage.removeItem('nijimi:preloaded') } catch { /* storage unavailable */ } } },
    engineToggle('preloader.everyLoad', 'Show on every load', T, 'everyLoad', () => { try { if (T.everyLoad) localStorage.setItem('nijimi:preload-every', '1'); else localStorage.removeItem('nijimi:preload-every') } catch { /* storage unavailable */ } }),
    { id: 'preloader.replay', label: 'Replay now', hint: 'Reloads this page with preload=1. Paused or reduced motion still wins.', type: 'action', run() { const url = new URL(location.href); url.searchParams.set('preload', '1'); location.assign(url.href) } },
  ] },
  { id: 'preloader.timing', label: 'The first stroke', controls: [r('wait', 'Longest wait after first paint', 0.3, 5), r('draw', 'Brush seconds', 0.2, 4), r('sealAt', 'Seal after the last stroke', 0, 1.5), r('seal', 'Seal press seconds', 0.05, 1), r('travelAt', 'Travel after the seal', 0, 2), r('travel', 'Travel seconds', 0.3, 2.5), r('soak', 'Soak away seconds', 0.1, 2), r('cut', 'Soak away seconds, when interrupted', 0.1, 1)] },
] }
