import { INK_TUNING as T, type InkKind, type KindTuning } from '@/lib/ink/tuning'
import type { Control, Section } from '../types'

/** A numeric engine control with its default sampled before saved values are applied. */
export function engineRange<T extends object, K extends keyof T>(id: string, label: string, object: T, key: K, min: number, max: number, step = 0.01, wild?: [number, number], changed?: () => void): Control {
  const base = Number(object[key])
  wild ??= [Math.max(min, Math.min(base * 0.8, base * 1.2)), Math.min(max, Math.max(base * 0.8, base * 1.2, base === 0 ? min + (max - min) * 0.15 : base))]
  return { id, label, type: 'range', default: base, min, max, step, wild, apply: { engine(value) { object[key] = Number(value) as T[K]; changed?.() } } }
}

/** A boolean engine control that does not capture a stale runtime value. */
export function engineToggle<T extends object, K extends keyof T>(id: string, label: string, object: T, key: K, changed?: () => void): Control {
  return { id, label, type: 'toggle', default: Boolean(object[key]), random: false, apply: { engine(value) { object[key] = Boolean(value) as T[K]; changed?.() } } }
}

const names: Record<InkKind, string> = { kanji: 'Characters', inscription: 'Inscriptions', stamp: 'Stamps and marks', painting: 'Paintings', texture: 'Textures', ground: 'Night ground', bleed: 'Footage' }
const fields: Record<keyof KindTuning, [string, number, number, number]> = {
  soft: ['Soft front', 0.001, 0.3, 0.001], ragged: ['Ragged edge', 0, 0.8, 0.01], pool: ['Pooling', 0, 1.5, 0.01], fresh: ['Fresh ink', 0, 1, 0.01], dry: ['Drying length', 0.01, 0.8, 0.01],
  halo: ['Water halo', 0, 0.6, 0.01], haloReach: ['Halo reach', 0.001, 0.5, 0.001], blur: ['Wet blur', 0, 5, 0.1], blot: ['Blots', 0, 1.5, 0.01], fibre: ['Fibres', 0, 1.5, 0.01], tooth: ['Paper tooth', 0, 1.5, 0.01], grain: ['Grain', 0, 1, 0.01], mapBlur: ['Arrival blur', 0, 5, 0.1], ease: ['Progress smoothing', 0.01, 1, 0.01],
}
const r = (key: keyof typeof T, label: string, min: number, max: number, step = 0.01, wild?: [number, number]) => engineRange(`ink.${key}`, label, T, key, min, max, step, wild)

/** Global ink, each plate kind, the live palette and replay actions. */
export const section: Section = { id: 'ink', label: 'Ink', groups: [
  { id: 'ink.global', label: 'Arrival and pigment', controls: [
    r('enterFrom', 'Enter from', -1, 2, 0.01, [0.85, 1.1]), r('enterTo', 'Enter to', -2, 1, 0.01, [0.25, 0.55]), r('enterMin', 'Minimum window', 0.05, 1, 0.01, [0.2, 0.4]),
    r('loadSeconds', 'Load reveal seconds', 0.1, 8, 0.05, [0.8, 2]), r('loadSpeed', 'Writing speed and delays', 0.1, 5, 0.05, [0.7, 1.5]),
    r('releaseRamp', 'Release ramp', 0.1, 6), r('releaseSeconds', 'Release seconds', 0.1, 5), r('wetRise', 'Wet rise', 0.01, 2), r('wetFall', 'Wet fall', 0.01, 4), r('wetSpeed', 'Fully wet speed', 0.01, 2),
    r('softDensity', 'Ghost density', 0, 1, 0.01, [0.08, 0.2]), r('deckle', 'Deckle width', 0, 5, 0.1, [0.5, 2]), r('density', 'Global ink density', 0, 2, 0.01, [0.8, 1.15]), r('wetStrength', 'Wet look strength', 0, 2, 0.01, [0.7, 1.3]),
    engineToggle('ink.instant', 'Instant ink', T, 'instant'), engineToggle('ink.pinEnabled', 'Pin all reveals', T, 'pinEnabled'), { ...r('pin', 'Pinned progress', 0, 1, 0.01), random: false },
  ] },
  { id: 'ink.visibility', label: 'Visible plates', controls: (Object.keys(names) as InkKind[]).map((kind) => engineToggle(`ink.visible.${kind}`, names[kind], T.visible, kind)) },
  ...(Object.keys(names) as InkKind[]).map((kind) => ({ id: `ink.${kind}`, label: names[kind], controls: (Object.keys(fields) as (keyof KindTuning)[]).map((key) => { const [label, min, max, step] = fields[key]; const base = T.kinds[kind][key]; return engineRange(`ink.${kind}.${key}`, label, T.kinds[kind], key, min, max, step, [Math.max(min, base * 0.65), Math.min(max, Math.max(base * 1.4, min + step))]) }) })),
  { id: 'ink.palette', label: 'Canvas colours', controls: (['ink', 'paper', 'vermilion'] as const).map((key) => ({ id: `ink.${key}`, label: key === 'ink' ? 'Ink colour' : key === 'paper' ? 'Backing paper' : 'Stamps and dots', type: 'color', default: T[key], random: false, apply: { engine(value) { T[key] = String(value) } } })) },
  { id: 'ink.actions', label: 'Replay', controls: [
    { id: 'ink.reink', label: 'Re-ink the page', type: 'action', hint: 'Turn off pin and instant ink to see the replay.', run() { window.__ink?.replay() } },
    { id: 'ink.replay', label: 'Replay hero writing', type: 'action', hint: 'Turn off pin and instant ink to see the replay.', run() { window.__ink?.replay(true) } },
  ] },
] }
