import { playTransition, TRANSITION_TUNING as T } from '@/components/transition/tuning'
import type { Section } from '../types'
import { engineRange } from './ink'

const r = (key: keyof typeof T, label: string, min: number, max: number, step = 0.01) => engineRange(`transition.${key}`, label, T, key, min, max, step)

/** Page transitions: the mode, the flood's and the wash's timing, the flood colour and origin, the wash's blur, and a play-in-place action. */
export const section: Section = { id: 'transition', label: 'Transitions', groups: [
  { id: 'transition.mode', label: 'Page transition', controls: [
    { id: 'transition.mode', label: 'Mode', type: 'select', default: T.mode, random: false, options: [{ value: 'off', label: 'Off' }, { value: 'flood', label: 'Ink flood' }, { value: 'wash', label: 'Wash' }], apply: { engine(value) { T.mode = value === 'off' || value === 'wash' ? value : 'flood' } } },
    { id: 'transition.play', label: 'Play on this page', type: 'action', hint: 'Runs the chosen transition in place, without navigating.', run: playTransition },
  ] },
  { id: 'transition.flood', label: 'Ink flood', controls: [
    r('floodIn', 'Flood in seconds', 0.15, 2), r('floodOut', 'Soak away seconds', 0.15, 2.5), r('ragged', 'Ragged front', 0, 0.4),
    { id: 'transition.color', label: 'Flood colour', type: 'color', default: T.color, random: false, apply: { engine(value) { T.color = String(value) } } },
    { id: 'transition.origin', label: 'Origin', type: 'select', default: T.origin, options: [{ value: 'click', label: 'Click point' }, { value: 'centre', label: 'Centre' }], apply: { engine(value) { T.origin = value === 'centre' ? 'centre' : 'click' } } },
  ] },
  { id: 'transition.wash', label: 'Wash', controls: [r('washOut', 'Wash out seconds', 0.1, 1.5), r('washIn', 'Type in seconds', 0.1, 1.5), r('blur', 'Type blur', 0, 16, 0.5)] },
  { id: 'transition.back', label: 'Back and forward', controls: [r('back', 'In phase seconds', 0.1, 1.2)] },
] }
