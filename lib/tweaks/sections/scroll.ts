import { SCROLL_TUNING as T, refreshScrollTuning } from '@/lib/scroll'
import type { Section } from '../types'
import { engineRange, engineToggle } from './ink'

const r = (key: keyof typeof T, label: string, min: number, max: number, wild?: [number, number]) => engineRange(`scroll.${key}`, label, T, key, min, max, 0.01, wild, refreshScrollTuning)

/** Scroll smoothing, the record's depths and the sideways sheet. */
export const section: Section = { id: 'scroll', label: 'Scroll and parallax', groups: [
  { id: 'scroll.lenis', label: 'Scrolling', controls: [engineToggle('scroll.enabled', 'Smooth scrolling', T, 'enabled', refreshScrollTuning), r('duration', 'Duration', 0.1, 3, [0.8, 1.6]), { id: 'scroll.easing', label: 'Easing', type: 'select', default: T.easing, options: ['exponential', 'linear', 'cubic', 'sine'].map((value) => ({ value, label: value })), apply: { engine(value) { T.easing = String(value); refreshScrollTuning() } } }, r('wheel', 'Wheel multiplier', 0.2, 3, [0.8, 1.2]), r('touch', 'Touch multiplier', 0.2, 3, [0.8, 1.2]), engineToggle('scroll.smoothWheel', 'Smooth wheel', T, 'smoothWheel', refreshScrollTuning)] },
  { id: 'scroll.parallax', label: 'Home Record parallax', controls: [r('parallax', 'Home parallax', 0, 3, [0.6, 1.3]), r('sun', 'Sun depth', -0.5, 0.8, [0.2, 0.4]), r('far', 'Far ridge depth', -0.5, 0.8, [0.12, 0.3]), r('near', 'Near mountain depth', -0.5, 0.5, [-0.2, -0.05])] },
  { id: 'scroll.sheet', label: 'Sheet entrances and navigation', controls: [r('entranceFrom', 'Entrance window start', 0.5, 1.5), r('entranceTo', 'Entrance window end cap', 0.5, 1), r('entranceLead', 'Entrance lead', 0.05, 0.8), r('entranceTail', 'Entrance tail', 0, 0.2), r('smoothing', 'Sheet scrub smoothing', 0, 1, [0, 0.2]), r('dotSmoothing', 'Progress dot smoothing', 0, 1, [0, 0.2]), r('keyboardStep', 'Arrow key view share', 0.02, 0.5), r('pageStep', 'Page key view share', 0.1, 1.5)] },
] }
