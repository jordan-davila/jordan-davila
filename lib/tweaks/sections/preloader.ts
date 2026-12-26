import { PRELOAD_TUNING as T, STROKE_TUNING as S } from '@/lib/ink/preload'
import { STAGE_TUNING } from '@/lib/koi/stage'
import type { Section } from '../types'
import { engineRange, engineToggle } from './ink'

const lines = () => { if (typeof window !== 'undefined') window.dispatchEvent(new Event('nijimi:preload-tuning')) }
const r = (key: keyof typeof T, label: string, min: number, max: number, step = 0.01) => engineRange(`preloader.${key}`, label, T, key, min, max, step, [Math.max(min, Number(T[key]) * 0.8), Math.min(max, Number(T[key]) * 1.2)])

/** The design, first-drop timing and next-visit controls; replay keeps the current URL and forces a reload. */
export const section: Section = { id: 'preloader', label: 'Preloader', groups: [
  { id: 'preloader.design', label: 'Design', controls: [
    { id: 'preloader.variant', label: 'Preloader', type: 'select', default: T.variant, random: false, hint: 'Mirrored to this browser, read before the page paints. Replay to see it.', options: [{ value: 'enso', label: 'Ensō and koi' }, { value: 'stroke', label: 'The first stroke' }], apply: { engine(value) { T.variant = value === 'enso' ? 'enso' : 'stroke'; try { if (T.variant === 'enso') localStorage.setItem('nijimi:preload-variant', 'enso'); else localStorage.removeItem('nijimi:preload-variant') } catch { /* storage unavailable */ } } } },
  ] },
  { id: 'preloader.visits', label: 'Visits', controls: [
    { id: 'preloader.next', label: 'Show on next visit', type: 'action', run() { try { sessionStorage.removeItem('nijimi:preloaded') } catch { /* storage unavailable */ } } },
    engineToggle('preloader.everyLoad', 'Show on every load', T, 'everyLoad', () => { try { if (T.everyLoad) localStorage.setItem('nijimi:preload-every', '1'); else localStorage.removeItem('nijimi:preload-every') } catch { /* storage unavailable */ } }),
    { id: 'preloader.replay', label: 'Replay now', hint: 'Reloads this page with preload=1. Paused or reduced motion still wins.', type: 'action', run() { const url = new URL(location.href); url.searchParams.set('preload', '1'); location.assign(url.href) } },
  ] },
  { id: 'preloader.timing', label: 'Drop, brush and koi', controls: [r('koiAt', 'Minimum loading seconds', 0.1, 3), r('hold', 'Maximum hold seconds', 1, 7), r('draw', 'Brush duration', 0.2, 4), engineRange('preloader.entrySpeed', 'Koi entry speed', STAGE_TUNING, 'preSpeed', 0.2, 3, 0.05, [0.8, 1.4]), r('dotAt', 'Dot delay', 0, 1), r('ensoAt', 'Brush delay', 0, 2), r('cap', 'Loading cap', 0.5, 5), r('bite', 'Bite timeout', 0.5, 5), r('soak', 'Ink soak duration', 0.1, 2), r('out', 'Release duration', 0.2, 3)] },
  { id: 'preloader.stroke', label: 'The first stroke', controls: [engineRange('preloader.sealAt', 'Seal after the last stroke', S, 'sealAt', 0, 1.5), engineRange('preloader.seal', 'Seal press seconds', S, 'seal', 0.05, 1), engineRange('preloader.travelAt', 'Travel after the seal', S, 'travelAt', 0, 2), engineRange('preloader.travel', 'Travel seconds', S, 'travel', 0.3, 2.5), engineRange('preloader.strokeSoak', 'Soak away seconds', S, 'soak', 0.2, 2)] },
  { id: 'preloader.copy', label: 'Text lines', controls: [engineToggle('preloader.name', 'Name line', T, 'name', lines), engineToggle('preloader.label', 'Loading line', T, 'label', lines)] },
] }
