import { KOI_TUNING as T } from '@/lib/koi/tuning'
import { MANNERS_TUNING as M } from '@/lib/koi/manners'
import { STAGE_TUNING as S } from '@/lib/koi/stage'
import { MESH_TUNING as B } from '@/lib/koi/mesh'
import { WATER_TUNING as W } from '@/lib/koi/renderer'
import { PATH_TUNING as P } from '@/lib/koi/path'
import type { Section } from '../types'
import { engineRange as range, engineToggle as toggle } from './ink'

const r = (key: keyof typeof T, label: string, min: number, max: number, step = 0.01) => range(`koi.${key}`, label, T, key, min, max, step, [Math.max(min, Number(T[key]) * 0.75), Math.min(max, Number(T[key]) * 1.25)])
const t = (key: keyof typeof T, label: string) => toggle(`koi.${key}`, label, T, key)
const s = (key: keyof typeof S, label: string, min: number, max: number, step = 0.01) => range(`koi.${key}`, label, S, key, min, max, step)
const m = (key: keyof typeof M, label: string, min: number, max: number, step = 0.01) => range(`koi.${key}`, label, M, key, min, max, step)
const p = (key: keyof typeof P, label: string, min: number, max: number, step = 0.01) => range(`koi.path.${key}`, label, P, key, min, max, step)
const pt = (key: keyof typeof P, label: string) => toggle(`koi.path.${key}`, label, P, key)

/** The swimmer, its manners, painted body, water and direct actions. */
export const section: Section = { id: 'koi', label: 'Koi', groups: [
  { id: 'koi.swim', label: 'Size and swimming', controls: [r('size', 'Size multiplier', 0.3, 2.5), r('idleSpeed', 'Idle speed', 0.01, 0.6), r('cruiseSpeed', 'Cruise speed', 0.2, 2), r('burstSpeed', 'Burst speed', 1, 5), r('acceleration', 'Acceleration', 0.1, 10), r('dartAcceleration', 'Dart acceleration', 1, 24), r('restRadius', 'Rest turn radius', 0.02, 0.6), r('cruiseRadiusGain', 'Cruise radius gain', 0, 1), r('response', 'Heading response', 1, 20, 0.1), s('sizeEase', 'Size easing', 0.03, 2)] },
  { id: 'koi.body', label: 'Body and fins', controls: [r('waveAmplitude', 'Tail wave amplitude', 0, 0.25), r('wavelength', 'Tail wavelength', 0.3, 3), r('frequency', 'Base frequency', 0.05, 3), r('frequencyGain', 'Speed frequency gain', 0, 6), r('beatFloor', 'Resting beat floor', 0, 0.6), r('glideDecay', 'Glide drag', 0.05, 2), r('finSpread', 'Fin spread', 0.2, 2), r('scullSpeed', 'Sculling speed', 0.2, 10), s('sinkScale', 'Travelling scale loss', 0, 0.3), s('sinkLight', 'Travelling ink loss', 0, 0.7), s('sinkFrom', 'Sink begins at speed', 0.1, 2), s('sinkTo', 'Full sink speed', 0.2, 4),
    ...(['bendFree', 'bendMax', 'bendPivot', 'tipLag', 'pelvicLag', 'tailHz', 'tailDamping', 'tailGain', 'tailMax', 'spreadOut', 'spreadIn', 'finRipple', 'tailRipple', 'steerFin'] as const).map((key) => range(`koi.body.${key}`, key.replace(/([A-Z])/g, ' $1'), B, key, 0.01, key === 'bendMax' ? 3 : key === 'tailHz' ? 4 : key === 'bendPivot' ? 0.9 : key === 'finRipple' || key === 'tailRipple' ? 0.25 : 2, 0.01, [B[key] * 0.8, B[key] * 1.2])),
  ] },
  { id: 'koi.path', label: 'Path', controls: [
    { id: 'koi.path.mode', label: 'Mode', type: 'select', default: P.mode, random: false, options: [{ value: 'path', label: 'Path' }, { value: 'spots', label: 'Spots' }], apply: { engine(value) { P.mode = value === 'spots' ? 'spots' : 'path' } } },
    p('follow', 'Follow time constant', 0.05, 1.5), p('maxSpeed', 'Maximum speed (BL/s)', 1, 12, 0.1),
    p('turnRadius', 'Turnaround radius (BL)', 0.1, 1), p('turnSeconds', 'Turnaround duration', 0.3, 2.5), p('reverseHold', 'Reversal hold before turning', 0.02, 0.6), p('reverseSpeed', 'Reversal speed (BL/s)', 0.05, 1.5),
    p('drift', 'Standby drift (BL)', 0, 0.6), p('driftPeriod', 'Standby drift period', 2, 30, 0.5), p('sway', 'Standby sway (BL)', 0, 0.12, 0.005),
    pt('lazyTurns', 'Lazy turns'), p('lazyMin', 'Lazy turn interval, shortest', 3, 60, 0.5), p('lazyMax', 'Lazy turn interval, longest', 3, 90, 0.5),
    p('avoidWindow', 'Text avoidance window (viewports)', 0, 1.5), p('avoidPad', 'Text clearance at rest (BL)', 0, 0.2, 0.005),
    p('rejoinAhead', 'Rejoin point ahead (BL)', 0.2, 2), p('blendSeconds', 'Rejoin blend', 0.1, 2), p('jump', 'Re-entry jump (viewports)', 0.5, 4, 0.05),
    pt('debug', 'Draw the path'),
  ] },
  { id: 'koi.lure', label: 'Lure (right button)', controls: [pt('lure', 'Lure enabled'), p('lureDistance', 'Follow distance (BL)', 0.1, 1.5), p('lureSpeed', 'Lure speed (BL/s)', 0.3, 5, 0.05)] },
  { id: 'koi.manners', label: 'Rest spots (Spots mode)', controls: [r('loiter', 'Loiter radius multiplier', 0.1, 3), m('dwellMin', 'Minimum dwell seconds', 1, 40, 0.5), m('dwellMax', 'Maximum dwell seconds', 1, 60, 0.5), t('switching', 'Switch resting spots'), m('holdScroll', 'Scroll share to release hold', 0.01, 0.5), m('pad', 'Text clearance', 0, 0.3), t('avoidText', 'Avoid text at rest'), m('shiftMin', 'Minimum glide interval', 1, 30, 0.5), m('shiftMax', 'Maximum glide interval', 1, 40, 0.5), m('shiftReach', 'Rest glide length', 0, 1.5), m('sway', 'Rest heading tolerance', 0.05, 0.7), m('lane', 'Approach lane length', 0.5, 3)] },
  { id: 'koi.feeding', label: 'Feeding', controls: [t('feeding', 'Feeding enabled'), t('automaticDot', 'Automatic first dot'), s('pelletMax', 'Maximum dots', 1, 12, 1), s('pelletLife', 'Dot lifetime', 1, 30, 0.5), r('seekSpeed', 'Seek speed', 0.1, 3), s('dotRadius', 'Dot radius', 0.002, 0.04, 0.001), s('firstFeedDelay', 'First dot delay', 0.2, 10)] },
  { id: 'koi.pointer', label: 'Pointer response', controls: [t('dart', 'Startle and dart'), r('startleSpeed', 'Startle pointer speed', 100, 2400, 25), r('cooldown', 'Dart cooldown', 0.1, 10), t('curiosity', 'Pointer curiosity'), r('curiosityDelay', 'Curiosity delay', 0.1, 8)] },
  { id: 'koi.look', label: 'Painted appearance', controls: [{ id: 'koi.crown', label: 'Crown colour', type: 'color', default: T.crown, random: false, apply: { engine(value) { T.crown = String(value) } } }, r('density', 'Body ink density', 0.1, 2), r('contrast', 'Body contrast', 0.2, 3), r('opacity', 'Opacity', 0, 1), r('shimmer', 'Wet edge shimmer', 0, 3), t('debug', 'Spine overlay')] },
  { id: 'koi.water', label: 'Water', controls: [t('wash', 'Wash trail'), s('washStrength', 'Wash deposit', 0, 2), range('koi.washDecay', 'Wash decay seconds', W, 'fade', 0.1, 5, 0.05), range('koi.washSpread', 'Wash spread', W, 'spread', 0, 0.6), s('washRadius', 'Wash radius', 0.005, 0.1, 0.001), s('washVeil', 'Broad veil', 0, 1), t('ripples', 'Ripple rings'), r('rippleSize', 'Ripple size', 0.2, 3), r('rippleSpeed', 'Ripple speed', 0.2, 3), r('rippleStrength', 'Ripple strength', 0, 3), s('beatMin', 'Ripple beat threshold', 0.05, 1)] },
  { id: 'koi.actions', label: 'Invite the koi', controls: [{ id: 'koi.feed', label: 'Feed at view centre', type: 'action', run() { window.__koi?.feed(innerWidth / 2, innerHeight / 2) } }, { id: 'koi.scatter', label: 'Scatter', type: 'action', run() { window.__koi?.scatter() } }, { id: 'koi.home', label: 'Return to hold spot', type: 'action', run() { window.__koi?.home() } }] },
] }
