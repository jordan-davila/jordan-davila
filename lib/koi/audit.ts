import { bodyUnder, createManners, type Box, type MannersInput, type MannersOutput, type Spot } from './manners'
import { createKoi, type KoiInput, type KoiState } from './sim'

/** What an audit run measures. Shares are of the whole run unless named otherwise. Resting is holding a spot below 0.1 BL/s, settling is the glide to a stop on the spot before that, travelling is everything else. */
export type AuditResult = {
  seconds: number; seed: number; spots: number; boxes: number
  restShare: number; restUnder: number; settleShare: number; settleUnder: number; travelUnder: number; restUnderOfRest: number; travelUnderOfTravel: number
  hops: number; fed: number; eaten: number; longestRestUnder: number; perSpot: number[]
}

/** Swim the koi through its manners without drawing: `seconds` of simulated time at 60 steps a second over a fixed layout, a dot dropped every `feedEvery` seconds, and the share of time any body point is under a text box, resting and travelling. */
export function runAudit(layout: { spots: Spot[]; boxes: Box[]; view: { x: number; y: number; w: number; h: number } }, seed = 26, seconds = 300, feedEvery = 23, watch?: (time: number, state: KoiState, out: MannersOutput, under: boolean) => void): AuditResult {
  const { spots, boxes, view } = layout
  const N = 20, dt = 1 / 60, frames = Math.round(seconds / dt)
  let state = (seed * 2246822519) >>> 0
  const random = (): number => { state += 0x6D2B79F5; let t = state; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296 }
  const manners = createManners(seed)
  let length = spots[0].size
  const koi = createKoi({ length, segments: N, seed }, { x: view.x - length * 0.06, y: view.y + view.h * 0.6 }, -0.22)
  const pellets: { id: number; x: number; y: number; born: number }[] = []
  const input: KoiInput = { dt, target: { x: 0, y: 0 }, loiter: 0, view, pointer: null, pellets, obstacles: [], calm: false, rest: null }
  const mi: MannersInput = { dt, spots, boxes, viewX: view.x, viewY: view.y, viewW: view.w, viewH: view.h, scrolled: 0, state: koi.state, length, busy: false }
  let rest = 0, restUnder = 0, settle = 0, settleUnder = 0, travelUnder = 0, hops = 0, fed = 0, eaten = 0, streak = 0, longest = 0, nextFeed = feedEvery, last: object | null = null
  const perSpot = spots.map(() => 0)
  for (let f = 0; f < frames; f++) {
    const time = f * dt
    if (feedEvery > 0 && time >= nextFeed) { nextFeed += feedEvery; pellets.push({ id: ++fed, x: view.x + view.w * (0.1 + 0.8 * random()), y: view.y + view.h * (0.14 + 0.72 * random()), born: time }) }
    mi.length = length; mi.busy = pellets.length > 0
    const m = manners.update(mi)
    if (m.spot && m.spot.key !== last) { if (last) hops++; last = m.spot.key }
    if (Math.abs(length - m.size) > 0.5) { length += (m.size - length) * (1 - Math.exp(-dt / 0.3)); koi.setLength(length) }
    input.target.x = m.x; input.target.y = m.y; input.loiter = koi.state.mode === 'travel' ? m.disc : m.loiter; input.rest = m.rest; input.straighten = m.straighten
    const s = koi.step(input)
    for (const e of s.events) if (e.type === 'eat') { const i = pellets.findIndex((p) => p.id === e.id); if (i >= 0) pellets.splice(i, 1); eaten++ }
    for (let i = pellets.length - 1; i >= 0; i--) if (time - pellets[i].born > 12) pellets.splice(i, 1)
    const under = bodyUnder(s.points, N, length, boxes)
    watch?.(time, s, m, under)
    if (s.resting && s.speed < 0.1 * length) { rest++; if (m.spot) perSpot[spots.indexOf(m.spot)]++; if (under) { restUnder++; streak++; longest = Math.max(longest, streak) } else streak = 0 }
    else if (s.resting) { settle++; streak = 0; if (under) settleUnder++ }
    else { streak = 0; if (under) travelUnder++ }
  }
  const round = (x: number): number => Math.round(x * 1e4) / 1e4
  return {
    seconds, seed, spots: spots.length, boxes: boxes.length,
    restShare: round(rest / frames), restUnder: round(restUnder / frames), settleShare: round(settle / frames), settleUnder: round(settleUnder / frames), travelUnder: round(travelUnder / frames),
    restUnderOfRest: round(restUnder / Math.max(1, rest)), travelUnderOfTravel: round(travelUnder / Math.max(1, frames - rest - settle)),
    hops, fed, eaten, longestRestUnder: round(longest * dt), perSpot: perSpot.map((n) => round(n / frames)),
  }
}
