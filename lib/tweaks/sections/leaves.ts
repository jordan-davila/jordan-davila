import { LEAF_TUNING, refreshLeafMotion } from '@/components/leaf/motion'
import { group, range, rule, toggle } from '../define'
import type { Apply, Section } from '../types'

let timer = 0
const refresh = () => {
  if (typeof window === 'undefined') return
  window.clearTimeout(timer)
  timer = window.setTimeout(refreshLeafMotion, 80)
}
const scale = (css: string): Apply => ({ css, engine: refresh })

/** The leaves of the inner pages: space, type and the arrival. Owner: the leaves agent. */
export const section: Section = {
  id: 'leaves',
  label: 'Leaves',
  groups: [
    group('space', 'Sheet', [
      range('leaves.air', 'Air above and below', 1, 0.3, 2.5, 0.01, scale('--tw-leaf-air'), { unit: '×', wild: [0.7, 1.4], hint: '16% of the screen height at 1.' }),
      range('leaves.measure', 'Statement measure', 1, 0.5, 1.6, 0.01, scale('--tw-leaf-measure'), { unit: '×', wild: [0.75, 1.2], hint: '24 em at 1.' }),
      range('leaves.stripGap', 'Strip gap', 1, 0, 3, 0.01, scale('--tw-leaf-strip-gap'), { unit: '×', wild: [0.6, 1.8] }),
    ]),
    group('type', 'Type', [
      range('leaves.statement', 'Statement size', 1, 0.6, 1.6, 0.01, scale('--tw-leaf-statement'), { unit: '×', wild: [0.85, 1.2] }),
      range('leaves.name', 'Name size', 1, 0.6, 1.6, 0.01, scale('--tw-leaf-name'), { unit: '×', wild: [0.85, 1.15] }),
      range('leaves.body', 'Body size', 1, 0.8, 1.5, 0.01, scale('--tw-leaf-body'), { unit: '×', wild: [0.95, 1.15] }),
    ]),
    group('arrival', 'Arrival', [
      toggle('leaves.motion', 'Arrive with the scroll', true, { engine: (v) => { LEAF_TUNING.enabled = Boolean(v); refresh() } }, { random: false, hint: 'Off: every leaf is simply there.' }),
      range('leaves.stagger', 'Stagger', 0.03, 0, 0.12, 0.005, rule((v) => `.leaf { --leaf-stagger: ${v}; }`, { engine: refresh }), { wild: [0.015, 0.06], hint: 'Share of the screen height between neighbouring columns.' }),
      range('leaves.rise', 'Rise', 1.1, 0.2, 2, 0.05, rule((v) => `.leaf { --leaf-rise: ${v}; }`, { engine: refresh }), { unit: '×', wild: [0.8, 1.4], hint: 'How far a line travels out of its mask, in line heights.' }),
    ]),
  ],
}
