import { KOI_TUNING } from './tuning'
import { bodyHalfWidth, type KoiState } from './sim'

/** Tuning of the koi's manners. Lengths in body lengths (BL) unless named otherwise. */
export const MANNERS_TUNING = {
  // Default hold radius round a spot, in vw.
  loiterVw: 6,
  // Seconds at one spot before the koi swims to another in view.
  dwellMin: 8,
  dwellMax: 16,
  // The point of the body that sits on the spot, as a share of the length from the nose.
  bodyAt: 0.47,
  // Clearance kept between the body and a text box when a rest pose is chosen, and how far either side of its heading the pose must stay clear (the koi may arrive that far off).
  pad: 0.06,
  sway: 0.34,
  // The lane the koi swims in along: it runs this far behind the pose's nose, and a pose whose lane is clear of text is preferred.
  lane: 2,
  // How far behind the nose the lane is checked against text when a pose is chosen.
  laneClear: 1.5,
  // The approach follows the pose's axis: the koi steers at a point this far ahead of itself along it.
  follow: 0.6,
  // A koi beside or ahead of its pose goes round by the far end of the lane. So does one that is still this far off the axis when it gets close, or whose body would swing over text as it settles (once).
  aside: 0.3,
  // A free spot's pose turns with the koi's bearing while it is still further away than this.
  lock: 1.7,
  // Hold radius: a share of the loiter radius plus a share of the length. Beyond it the koi swims back.
  holdLoiter: 0.6,
  holdLength: 0.1,
  // Arrival disc while travelling.
  disc: 0.06,
  // Scrolling this share of the view makes the spot nearest the centre win again.
  scrollShare: 0.12,
  hysteresis: 0.9,
  // Small shifts while resting: seconds between them and their reach as a share of the loiter radius.
  shiftMin: 5,
  shiftMax: 9,
  shiftReach: 0.5,
  // A hold spot keeps the koi until the page has scrolled this share of the view, and is given up when it is not in view for this many seconds.
  holdScroll: 0.08,
  holdWait: 1.5,
}

/** A rest spot in space pixels. `key` is the page element, `hold` marks the page's opening spot, `centre` is its distance from the middle of the view. */
export type Spot = { key: object; x: number; y: number; size: number; loiter: number; weight: number; heading: number | null; hold: boolean; inView: boolean; centre: number }

/** A text box the koi must leave readable, in space pixels. */
export type Box = { l: number; t: number; r: number; b: number }

/** What the manners read every frame. The view is the canvas in space pixels, `scrolled` is how far the page moved under the canvas this frame as a share of the view. */
export type MannersInput = { dt: number; spots: Spot[]; boxes: Box[]; viewX: number; viewY: number; viewW: number; viewH: number; scrolled: number; state: KoiState | null; length: number; busy: boolean }

/** Where the koi should be: the head's target, the swimmer's radii, the rest order, how much the body straightens as it glides in, whether it is holding the page's opening spot, and the pose it is heading for (nose and heading). */
export type MannersOutput = { spot: Spot | null; x: number; y: number; size: number; loiter: number; disc: number; rest: { heading: number; hold: number; calm: boolean } | null; straighten: number; arrived: boolean; holding: boolean; clear: boolean; poseX: number; poseY: number; poseHeading: number }

type Pose = { hx: number; hy: number; heading: number; sx: number; sy: number; size: number; clear: boolean }

const TAU = Math.PI * 2
const wrap = (x: number): number => Math.atan2(Math.sin(x), Math.cos(x))

/** Half the koi's width at `s` along the spine, fins included, as a share of its length. */
export function bodyReach(s: number): number {
  return bodyHalfWidth(s) + (s > 0.16 && s < 0.42 ? 0.05 * Math.sin((s - 0.16) / 0.26 * Math.PI) : 0)
}

// How far a disc reaches into a box: 0 when it stays outside.
const reachInto = (x: number, y: number, radius: number, b: Box): number => {
  const dx = x < b.l ? b.l - x : x > b.r ? x - b.r : 0, dy = y < b.t ? b.t - y : y > b.b ? y - b.b : 0
  return dx >= radius || dy >= radius ? 0 : Math.max(0, radius - Math.hypot(dx, dy))
}

/** True when any point of a swimming body (spine points in space pixels) is over a box. */
export function bodyUnder(points: Float32Array, segments: number, length: number, boxes: Box[], scale = 1): boolean {
  for (let i = 0; i <= segments; i++) {
    const x = points[i * 2], y = points[i * 2 + 1], radius = bodyReach(i / segments) * length * scale
    for (let j = 0; j < boxes.length; j++) if (reachInto(x, y, radius, boxes[j]) > 0) return true
  }
  return false
}

// Would the body cross text as it settles from the way it lies now (carried to the pose's nose) into the straight pose?
const settleHits = (s: KoiState, hx: number, hy: number, heading: number, length: number, boxes: Box[]): boolean => {
  const n = s.points.length / 2 - 1, dx = hx - s.points[0], dy = hy - s.points[1], cos = Math.cos(heading), sin = Math.sin(heading)
  for (let i = 0; i <= n; i += 2) {
    const t = i / n, fromX = s.points[i * 2] + dx, fromY = s.points[i * 2 + 1] + dy, toX = hx - cos * t * length, toY = hy - sin * t * length, radius = (bodyReach(t) + 0.03 + 0.07 * t) * length
    for (let k = 0; k <= 3; k++) for (let j = 0; j < boxes.length; j++) if (reachInto(fromX + (toX - fromX) * k / 3, fromY + (toY - fromY) * k / 3, radius, boxes[j]) > 0) return true
  }
  return false
}

/** How much a straight body with its nose at (hx, hy) reaches into the boxes, through its heading wander, weighted 20 to 1 over what the lane behind it does and over how far body and lane leave the `view`. 0 is clear. */
export function poseCost(hx: number, hy: number, heading: number, length: number, boxes: Box[], lane = true, view?: MannersInput): number {
  const T = MANNERS_TUNING
  let cost = 0
  for (let turn = -2; turn <= 2; turn++) {
    const a = heading + turn * 0.5 * T.sway, cos = Math.cos(a), sin = Math.sin(a)
    for (let i = 0; i <= 12; i++) {
      const s = i / 12, x = hx - cos * s * length, y = hy - sin * s * length, radius = (bodyReach(s) + T.pad) * length
      for (let j = 0; j < boxes.length; j++) cost += 20 * reachInto(x, y, radius, boxes[j])
    }
  }
  if (lane) {
    const cos = Math.cos(heading), sin = Math.sin(heading)
    for (let i = 1; i <= 4; i++) {
      const s = 1 + (T.laneClear - 1) * i / 4, x = hx - cos * s * length, y = hy - sin * s * length
      for (let j = 0; j < boxes.length; j++) cost += reachInto(x, y, (0.11 + T.pad) * length, boxes[j])
    }
    if (view) {
      const inset = 0.1 * length
      for (let i = 0; i <= 4; i++) {
        const s = T.lane * i / 4, x = hx - cos * s * length, y = hy - sin * s * length
        cost += Math.max(0, view.viewX + inset - x, x - view.viewX - view.viewW + inset, view.viewY + inset - y, y - view.viewY - view.viewH + inset)
      }
    }
  }
  return cost
}

/** The koi's manners: which spot it holds, the pose that keeps its body off the text, and small shifts while it rests. Seeded, no DOM. */
export function createManners(seed: number) {
  const T = MANNERS_TUNING
  let state = seed >>> 0
  const random = (): number => { state += 0x6D2B79F5; let t = state; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296 }
  let current: object | null = null, pose: Pose | null = null, final = false, around = false, fresh = true, settled = false, tries = 0, wanted: object | null = null
  let arrived = false, dwell = 0, scrollAcc = 0, idle = 0, time = 0, chosenAt = -10, checkIn = 0
  let shiftIn = 0, forward = true, offX = 0, offY = 0, offH = 0
  let holding: object | null = null, held: object | null = null, holdScrolled = 0, holdUnseen = 0
  const out: MannersOutput = { spot: null, x: 0, y: 0, size: 0, loiter: 0, disc: 0, rest: null, straighten: 0, arrived: false, holding: false, clear: true, poseX: 0, poseY: 0, poseHeading: 0 }
  const rest = { heading: 0, hold: 0, calm: false }

  // The pose for a spot: the body's middle on the spot, facing the way the koi comes (or the spot's own heading), turned or nudged until it is clear of text.
  const choose = (spot: Spot, fromX: number, fromY: number, facing: number, boxes: Box[], view: MannersInput): Pose => {
    const L = spot.size, far = Math.hypot(spot.x - fromX, spot.y - fromY) > 0.15 * L
    const base = spot.heading ?? (far ? Math.atan2(spot.y - fromY, spot.x - fromX) : facing)
    const best: Pose = { hx: 0, hy: 0, heading: base, sx: spot.x, sy: spot.y, size: L, clear: false }
    let least = Infinity
    const tryAt = (cx: number, cy: number, heading: number): boolean => {
      const hx = cx + Math.cos(heading) * T.bodyAt * L, hy = cy + Math.sin(heading) * T.bodyAt * L
      // A free spot also turns to keep its lane on the sheet. A spot with its own heading keeps the heading and only minds the text.
      const cost = poseCost(hx, hy, heading, L, boxes, true, view)
      if (cost < least) { least = cost; best.hx = hx; best.hy = hy; best.heading = heading }
      return spot.heading === null ? cost === 0 : !boxes.length || poseCost(hx, hy, heading, L, boxes) === 0
    }
    const turns = (cx: number, cy: number, from: number, to: number): boolean => {
      for (let step = from; step <= to; step++) for (let side = 1; side >= -1; side -= 2) { if ((step === 0 || step === 12) && side < 0) continue; if (tryAt(cx, cy, base + side * step * TAU / 24)) return true }
      return false
    }
    const rings = (from: number, to: number): boolean => {
      for (let ring = 1; ring <= 3; ring++) for (let k = 0; k < 8; k++) if (turns(spot.x + Math.cos(k * TAU / 8) * ring * 0.1 * L, spot.y + Math.sin(k * TAU / 8) * ring * 0.1 * L, from, to)) return true
      return false
    }
    // A spot with its own heading keeps it within 30 degrees and moves aside first. A free spot turns first.
    const near = spot.heading === null ? 12 : 2
    // The first clear pose in that order is taken. With none, `best` is the one that reaches least into the text.
    if (!turns(spot.x, spot.y, 0, near) && !rings(0, near) && near < 12 && !turns(spot.x, spot.y, near + 1, 12)) rings(near + 1, 12)
    best.clear = !boxes.length || poseCost(best.hx, best.hy, best.heading, L, boxes, false) === 0
    return best
  }

  const take = (spot: Spot, s: KoiState | null, boxes: Box[], long: boolean, view: MannersInput): void => {
    const hx = s ? s.points[0] : spot.x - spot.size, hy = s ? s.points[1] : spot.y
    current = spot.key
    pose = choose(spot, hx, hy, s ? s.heading : 0, boxes, view)
    final = false; around = false; fresh = true; settled = false; tries = 0
    arrived = false; dwell = long ? T.dwellMax : T.dwellMin + random() * (T.dwellMax - T.dwellMin)
    scrollAcc = 0; offX = offY = offH = 0; forward = true; shiftIn = T.shiftMin + random() * (T.shiftMax - T.shiftMin); chosenAt = time; checkIn = 0.5
  }

  /** Advance by one frame and say where the koi should be. */
  function update(i: MannersInput): MannersOutput {
    const { spots, boxes, state: s } = i
    time += i.dt
    scrollAcc += i.scrolled
    idle = i.scrolled > 0.0005 ? 0 : idle + i.dt
    if (idle > 1) scrollAcc = 0
    if (!spots.length) { current = null; pose = null; out.spot = null; out.rest = null; out.arrived = false; out.holding = false; return out }
    // A hold spot is the page's opening: the koi goes there first and stays until the visitor has scrolled a little. Each one holds once.
    let opening: Spot | null = null
    for (const spot of spots) if (spot.hold && spot.key !== held && (!opening || spot.centre < opening.centre)) opening = spot
    if (opening && opening.key !== holding) { holding = opening.key; holdScrolled = 0; holdUnseen = 0 }
    if (opening) {
      holdScrolled += i.scrolled
      holdUnseen = opening.inView ? 0 : holdUnseen + i.dt
      if (holdScrolled > T.holdScroll || holdUnseen > T.holdWait) { held = opening.key; holding = null; opening = null }
    } else holding = null

    let cur: Spot | null = null, nearest: Spot | null = null, heaviest: Spot | null = null, anyIn = false
    for (const spot of spots) {
      if (spot.key === current) cur = spot
      if (spot.inView) anyIn = true
    }
    for (const spot of spots) {
      if (anyIn && !spot.inView) continue
      if (!nearest || spot.centre < nearest.centre) nearest = spot
      if (!heaviest || spot.weight > heaviest.weight || spot.weight === heaviest.weight && spot.centre < heaviest.centre) heaviest = spot
    }
    // Choice: the heaviest spot in view to begin with, the one nearest the centre while the page scrolls, another in view once the stay is over.
    let next: Spot | null = cur, long = false
    if (wanted) { for (const spot of spots) if (spot.key === wanted) next = spot; wanted = null; if (opening) { held = opening.key; holding = null; opening = null } }
    else if (opening) next = opening
    else if (!cur) { next = heaviest; long = true }
    else if (nearest && nearest !== cur && (anyIn && !cur.inView || scrollAcc > T.scrollShare && nearest.centre < cur.centre * T.hysteresis)) next = nearest
    else if (KOI_TUNING.switching && arrived && idle > 1 && !i.busy && (dwell -= i.dt) <= 0) {
      let total = 0
      for (const spot of spots) if (spot !== cur && spot.inView && spot.weight > 0) total += spot.weight
      let pick = random() * total
      for (const spot of spots) if (spot !== cur && spot.inView && spot.weight > 0 && (pick -= spot.weight) <= 0) { next = spot; break }
      if (next === cur) dwell = T.dwellMin + random() * (T.dwellMax - T.dwellMin)
    }
    if (!next) return out
    if (next !== cur || !pose) take(next, s, boxes, long, i)
    else if (pose && s) {
      // The same spot: a new pose when the layout moved it, when the koi was drawn away and comes back from another side, or when text moved onto it.
      const moved = Math.abs(next.x - pose.sx) > 2 || Math.abs(next.y - pose.sy) > 2 || Math.abs(next.size - pose.size) > 2
      const dx = next.x - s.points[0], dy = next.y - s.points[1], bearing = Math.atan2(dy, dx), off = Math.abs(wrap(bearing - pose.heading))
      // A free spot far away: the pose turns to face the way the koi is now coming, if that way is clear or the old one is far off.
      const strayed = next.heading === null && !final && time - chosenAt > 0.35 && Math.hypot(dx, dy) > T.lock * next.size && off > 0.15
        && (off > 0.6 || !boxes.length || poseCost(next.x + Math.cos(bearing) * T.bodyAt * next.size, next.y + Math.sin(bearing) * T.bodyAt * next.size, bearing, next.size, boxes) === 0)
      let covered = false
      if (!moved && !strayed && idle > 0.3 && (checkIn -= i.dt) <= 0) { checkIn = 0.5; covered = pose.clear && time - chosenAt > 1 && boxes.length > 0 && poseCost(pose.hx + offX, pose.hy + offY, pose.heading + offH, pose.size, boxes, false) > 0 }
      if (moved || strayed || covered) { const stay = dwell, was = arrived; take(next, s, boxes, false, i); dwell = stay; arrived = was && moved }
    }
    const p = pose as Pose, L = next.size, hold = next.loiter * T.holdLoiter + L * T.holdLength
    let x = p.hx + offX, y = p.hy + offY, glide = 1
    if (s) {
      const hx = s.points[0], hy = s.points[1], gap = Math.hypot(x - hx, y - hy), cos = Math.cos(p.heading), sin = Math.sin(p.heading)
      // Drawn away from its pose (a dot, a dart): it comes back along the axis again.
      const drawn = s.mode === 'seek' || s.mode === 'gulp' || s.mode === 'dart' || s.mode === 'curious'
      if (final && s.resting && !settled) {
        settled = true
        // It has come to rest a little off the pose's heading: when the way it lies is clear too, that is the pose, and nothing has to swing round.
        const lies = p.heading + wrap(s.heading - p.heading), nx = p.hx - cos * T.bodyAt * L + Math.cos(lies) * T.bodyAt * L, ny = p.hy - sin * T.bodyAt * L + Math.sin(lies) * T.bodyAt * L
        if (Math.abs(lies - p.heading) > 0.05 && (next.heading === null || Math.abs(wrap(lies - next.heading)) < 0.53) && (!boxes.length || poseCost(nx, ny, lies, L, boxes, false) === 0)) { p.heading = lies; p.hx = nx; p.hy = ny; x = nx + offX; y = ny + offY }
      }
      if (drawn || final && settled && !s.resting && gap > hold * 1.5) { final = false; around = false; fresh = true; settled = false; tries = 0 }
      if (!final) {
        // The body must arrive along the pose, so the head follows the pose's axis in: behind the nose by `behind`, off the axis by `side`.
        const behind = (p.hx - hx) * cos + (p.hy - hy) * sin, side = Math.abs((p.hy - hy) * cos - (p.hx - hx) * sin)
        // The far end of the lane, pulled in until it is on the sheet in view.
        let far = T.lane * L
        const inset = 0.1 * L
        for (let k = 0; k < 4; k++) { const fx = p.hx - cos * far, fy = p.hy - sin * far; if (fx > i.viewX + inset && fx < i.viewX + i.viewW - inset && fy > i.viewY + inset && fy < i.viewY + i.viewH - inset) break; far -= 0.3 * L }
        const farX = p.hx - cos * far, farY = p.hy - sin * far
        // Beside or ahead of the pose: round by the far end. Otherwise onto the axis and along it.
        if (fresh) { fresh = false; around = behind < 1.2 * L && !(behind > T.follow * L && side < 0.1 * L + 0.12 * behind) }
        if (around && Math.hypot(farX - hx, farY - hy) < 0.5 * L) around = false
        if (!around && behind <= T.follow * L) {
          if (tries < 2 && (side > T.aside * L || boxes.length > 0 && settleHits(s, p.hx, p.hy, p.heading, L, boxes))) { around = true; tries++ }
          else final = true
        }
        glide = around ? 0 : Math.min(1, Math.max(0, (1.6 * L - behind) / (0.4 * L)))
        if (around) { x = farX; y = farY }
        else if (!final) { const ahead = Math.min(far, behind - T.follow * L); x = p.hx - cos * ahead; y = p.hy - sin * ahead }
      }
      if (s.resting && gap < hold) arrived = true
      // Small shifts: a glide ahead, later a drift back onto the pose. Each is checked against the text before it is taken.
      if (arrived && s.resting && !i.busy && !opening && (shiftIn -= i.dt) <= 0) {
        shiftIn = T.shiftMin + random() * (T.shiftMax - T.shiftMin)
        const reach = forward ? next.loiter * T.shiftReach * (0.5 + 0.5 * random()) : 0, side = forward ? (random() - 0.5) * 0.3 * next.loiter : 0, turn = forward ? (random() - 0.5) * 0.3 : 0
        const nx = Math.cos(p.heading) * reach - Math.sin(p.heading) * side, ny = Math.sin(p.heading) * reach + Math.cos(p.heading) * side
        if (!boxes.length || poseCost(p.hx + nx, p.hy + ny, p.heading + turn, L, boxes, false) === 0) { offX = nx; offY = ny; offH = turn }
        forward = !forward
      }
    }
    rest.heading = p.heading + offH; rest.hold = hold; rest.calm = !!opening
    out.spot = next; out.x = x; out.y = y; out.size = L; out.loiter = next.loiter; out.disc = T.disc * L; out.rest = final ? rest : null; out.straighten = glide; out.arrived = arrived; out.holding = !!opening; out.clear = p.clear; out.poseX = p.hx; out.poseY = p.hy; out.poseHeading = p.heading
    return out
  }

  return {
    update,
    /** Forget the current spot, so the next frame starts from the heaviest one in view with a full stay. */
    reset(): void { current = null; pose = null; arrived = false },
    /** Swim to this spot next (tests and the lab). */
    go(key: object): void { wanted = key },
  }
}

/** The manners object the stage drives. */
export type Manners = ReturnType<typeof createManners>
