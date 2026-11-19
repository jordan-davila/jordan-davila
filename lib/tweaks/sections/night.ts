import { NIGHT_TUNING as T } from '@/lib/ink/night'
import type { Section } from '../types'
import { engineRange } from './ink'

const r = (key: keyof typeof T, label: string, min: number, max: number, step = 0.01, wild?: [number, number]) => engineRange(`night.${key}`, label, T, key, min, max, step, wild)

/** Night flood timing, conservative text boundary, stars and canvas palette. */
export const section: Section = { id: 'night', label: 'Night', groups: [
  { id: 'night.flood', label: 'Ink flood', controls: [r('desktopFrom', 'Desktop flood start', 0.5, 2, 0.01, [1.1, 1.3]), r('desktopTo', 'Desktop flood end', -2, 1, 0.01, [0.65, 0.8]), r('phoneFrom', 'Phone flood start', 0.5, 2, 0.01, [1.1, 1.3]), r('phoneTo', 'Phone flood end', -2, 1, 0.01, [0.7, 0.85])] },
  { id: 'night.tone', label: 'Tone and contrast', controls: [r('clearance', 'Tone switch clearance', 0.02, 0.4, 0.01, [0.12, 0.2]), r('noise', 'Tone switch safety', 0, 1, 0.01, [0.2, 0.6]), r('inset', 'Solid edge inset', 80, 300, 1, [160, 200]), r('stars', 'Star opacity multiplier', 0, 2, 0.01, [0.6, 1.3]), r('brightness', 'White ink brightness', 0.5, 1.04, 0.01, [0.94, 1]), { id: 'night.color', label: 'Night canvas colour', type: 'color', default: T.color, random: false, apply: { engine(value) { T.color = String(value) } } }] },
] }
