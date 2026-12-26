import type { Box } from './manners'
import { PATH_TUNING, bodyCost, type KoiPath, type PathSample } from './path'
import type { KoiDrive, KoiState } from './sim'

/** What moves the koi now: riding the curve, a turnaround, a free swim (a dot, the lure, the way back), waiting to re-enter after a jump. */
export type RideMode = 'ride' | 'turn' | 'free' | 'jump'

/** What the ride reads every frame, in space pixels. `u` is the scroll position along the path's axis, `excursion` what draws the koi off the path now, `lure` the pointer while it lures. */
export type RideInput = { dt: number; path: KoiPath; u: number; view: { x: number; y: number; w: number; h: number }; boxes: Box[]; state: KoiState; length: number; excursion: 'feed' | 'lure' | null; lure: { x: number; y: number } | null }

/** What the stage does with it: drive the head (`drive`), or let the sim steer to `target`; `place` moves the koi first (a re-entry). */
export type RideOutput = { mode: RideMode; drive: KoiDrive | null; target: { x: number; y: number }; loiter: number; cap: number; place: { x: number; y: number; heading: number } | null; s: number; sT: number; size: number; standby: number; dir: number; station: number }

const TAU = Math.PI * 2
const wrap = (x: number): number => Math.atan2(Math.sin(x), Math.cos(x))
const smooth = (t: number): number => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t)
const sign = (x: number): number => x < 0 ? -1 : 1

/** Advance a critically damped follower toward a goal that ends the frame at `goal` moving at `goalV`, exactly over `dt`. */
function follow(x: number, v: number, goal: number, goalV: number, tau: number, dt: number): [number, number] {
  const w = 1 / Math.max(0.02, tau), e = x - (goal - goalV * dt), de = v - goalV, k = Math.exp(-w * dt)
  return [goal + (e + (de + w * e) * dt) * k, goalV + (de - w * (de + w * e) * dt) * k]
}
type Leg = { turn: -1 | 0 | 1; length: number }
const mod = (x: number): number => ((x % TAU) + TAU) % TAU

/** Every shortest-curve candidate (two arcs of radius `r` around a straight, or three arcs) from one pose to another, as legs in pixels. */
function loops(x0: number, y0: number, h0: number, x1: number, y1: number, h1: number, r: number): Leg[][] {
  const dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy) / r, th = Math.atan2(dy, dx), al = mod(h0 - th), be = mod(h1 - th)
  const sa = Math.sin(al), sb = Math.sin(be), ca = Math.cos(al), cb = Math.cos(be), cab = Math.cos(al - be)
  const found: Leg[][] = []
  const add = (t: number, q: number, mid: number, first: -1 | 1, middle: -1 | 0 | 1, last: -1 | 1): void => {
    if ([t, q, mid].every(Number.isFinite)) found.push([{ turn: first, length: t * r }, { turn: middle, length: mid * r }, { turn: last, length: q * r }])
  }
  let sq = 2 + d * d - 2 * cab + 2 * d * (sa - sb)
  if (sq >= 0) { const t = Math.atan2(cb - ca, d + sa - sb); add(mod(-al + t), mod(be - t), Math.sqrt(sq), 1, 0, 1) }
  sq = 2 + d * d - 2 * cab + 2 * d * (sb - sa)
  if (sq >= 0) { const t = Math.atan2(ca - cb, d - sa + sb); add(mod(al - t), mod(-be + t), Math.sqrt(sq), -1, 0, -1) }
  sq = -2 + d * d + 2 * cab + 2 * d * (sa + sb)
  if (sq >= 0) { const m = Math.sqrt(sq), t = Math.atan2(-ca - cb, d + sa + sb) - Math.atan2(-2, m); add(mod(-al + t), mod(-be + t), m, 1, 0, -1) }
  sq = d * d - 2 + 2 * cab - 2 * d * (sa + sb)
  if (sq >= 0) { const m = Math.sqrt(sq), t = Math.atan2(ca + cb, d - sa - sb) - Math.atan2(2, m); add(mod(al - t), mod(be - t), m, -1, 0, 1) }
  let k = (6 - d * d + 2 * cab + 2 * d * (sa - sb)) / 8
  if (Math.abs(k) <= 1) { const m = mod(TAU - Math.acos(k)), t = mod(al - Math.atan2(ca - cb, d - sa + sb) + m / 2); add(t, mod(al - be - t + m), m, -1, 1, -1) }
  k = (6 - d * d + 2 * cab + 2 * d * (sb - sa)) / 8
  if (Math.abs(k) <= 1) { const m = mod(TAU - Math.acos(k)), t = mod(-al - Math.atan2(ca - cb, d + sa - sb) + m / 2); add(t, mod(be - al - t + m), m, 1, -1, 1) }
  return found
}

/** The pose `dist` pixels along a run of legs that starts at (x, y, h). */
function along(legs: Leg[], r: number, x: number, y: number, h: number, dist: number, out: { x: number; y: number; heading: number }): void {
  for (const leg of legs) {
    const step = Math.min(leg.length, Math.max(0, dist))
    if (leg.turn === 0) { x += Math.cos(h) * step; y += Math.sin(h) * step }
    else { const h2 = h + leg.turn * step / r; x += leg.turn * r * (Math.sin(h2) - Math.sin(h)); y -= leg.turn * r * (Math.cos(h2) - Math.cos(h)); h = h2 }
    dist -= step
    if (dist <= 0) break
  }
  out.x = x; out.y = y; out.heading = h
}


/** The koi on its path: scroll-driven arc length, head first with turnarounds, standby, excursions and re-entries. No DOM. */
export function createRide(seed: number) {
  const T = PATH_TUNING
  let state = seed >>> 0
  const random = (): number => { state += 0x6D2B79F5; let t = state; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296 }
  const phase = [random() * TAU, random() * TAU, random() * TAU]
  const a: PathSample = { x: 0, y: 0, tx: 1, ty: 0 }, b: PathSample = { x: 0, y: 0, tx: 1, ty: 0 }
  let ready = false, mode: RideMode = 'ride', time = 0
  let s = 0, v = 0, vT = 0, sTPrev = 0, uPrev = 0, uVel = 0, dir = 1
  let offset = 0, offsetV = 0, station = 0, stillFor = 0, standby = 0, checkIn = 0, lazyIn = 12
  let revTimer = 0, back = 0, cooldown = 0, entering = false, enterU = 0
  let blendT = 1, blendDur = 0.5, bx = 0, by = 0, bh = 0
  let px = 0, py = 0, ph = 0, pSpeed = 0, pOmega = 0, pSide = 1, pDir = 1, pSwing = true, pLazy = false, pT = 0
  let pRest = false, restX = 0, restY = 0, restH = 0, restAngle = 0
  let swim: Leg[] | null = null, swimR = 0, swimAt = 0, swimLen = 0, swimSpeed = 0
  const pose = { x: 0, y: 0, heading: 0 }
  let returning = false, retDir = 1, freeT = 0, jumpT = 0, jumpX = 0, jumpY = 0, jumpH = 0
  let lastX = NaN, lastY = NaN, speed = 0, pendingEnter = 0, room = 1
  const drive: KoiDrive = { x: 0, y: 0, heading: 0, speed: 0, calm: 0, guide: null, pull: 0 }
  const place = { x: 0, y: 0, heading: 0 }
  const out: RideOutput = { mode: 'ride', drive: null, target: { x: 0, y: 0 }, loiter: 0, cap: 0, place: null, s: 0, sT: 0, size: 0, standby: 0, dir: 1, station: 0 }

  // Nose on the curve at arc `at`, facing `d`, for the whole body: is it out of the view?
  const outside = (path: KoiPath, at: number, d: number, L: number, view: RideInput['view']): boolean => {
    for (let i = 0; i <= 10; i++) {
      path.sample(at - d * i / 10 * L, a)
      const m = 0.14 * L
      if (a.x > view.x - m && a.x < view.x + view.w + m && a.y > view.y - m && a.y < view.y + view.h + m) return false
    }
    return true
  }

  // Re-entry: the nearest place on the path, toward `side` of the target, where the whole koi is just out of view.
  const entry = (i: RideInput, sT: number, side: number): void => {
    const L = i.length, step = 0.1 * L
    let at = sT + side * step
    for (let k = 1; k < 600; k++) { at = sT + side * k * step; if (outside(i.path, at, -side, L, i.view)) break }
    i.path.sample(at, a)
    s = at; dir = -side; v = dir * Math.min(T.maxSpeed, 2.4) * L; offset = 0; offsetV = 0
    place.x = a.x; place.y = a.y; place.heading = Math.atan2(dir * a.ty, dir * a.tx)
    out.place = place; mode = 'ride'; entering = true; enterU = i.u; blendT = 1; back = 0; revTimer = 0
    lastX = a.x; lastY = a.y
  }

  // Choose a forward rest station from the scroll target, never from the arrival pose.
  const search = (i: RideInput, sT: number): void => {
    const L = i.length, pad = T.avoidPad, win = T.avoidWindow * i.path.view, centre = sT
    const clearAt = (c: number): number => bodyCost(i.path, c, 1, L, i.boxes, i.view, pad, b)
    // How much of the drift fits round a place without touching text.
    const fit = (c: number): void => { room = 0; for (const f of [1, 0.5, 0.25]) if (bodyCost(i.path, c - f * Math.min(10, T.drift * L), 1, L, i.boxes, i.view, pad, b) + bodyCost(i.path, c + f * Math.min(10, T.drift * L), 1, L, i.boxes, i.view, pad, b) === 0) { room = f; break } }
    const kept = Math.max(0, Math.min(i.path.total, sT))
    if (clearAt(kept) === 0) { station = kept - sT; fit(kept); return }
    let best = kept, least = clearAt(kept) + 0.05 * Math.abs(kept - centre)
    const step = 0.05 * L
    for (let k = 0; k < 400; k++) {
      // Ahead first, behind costs twice as much.
      for (const side of [1, -1]) {
        const reach = k * step * (side === 1 ? 1 : 0.5), c = Math.max(0, Math.min(i.path.total, centre + side * reach))
        if (Math.abs(c - sT) > win || k === 0 && side !== 1) continue
        const cost = clearAt(c)
        if (cost === 0) { station = c - sT; fit(c); return }
        if (cost + 0.05 * Math.abs(c - centre) < least) { least = cost + 0.05 * Math.abs(c - centre); best = c }
      }
      if (k * step * 0.5 > 2 * win) break
    }
    station = best - sT; room = 0
  }

  // A turnaround: pick the side with room (the loop inside the view, away from text). A lazy turn without a clear side waits.
  const startTurn = (lazy: boolean, head: { x: number; y: number; heading: number }, i: RideInput): boolean => {
    const L = i.length, r = T.turnRadius * L * (lazy ? 1.25 : 1), reach = r + 0.2 * L
    let best = 1, least = Infinity
    for (const side of [1, -1]) {
      const cx = head.x - Math.sin(head.heading) * side * r, cy = head.y + Math.cos(head.heading) * side * r
      const out = Math.max(0, i.view.x + reach - cx, cx - (i.view.x + i.view.w - reach), i.view.y + reach - cy, cy - (i.view.y + i.view.h - reach))
      let cost = out / Math.max(1, r) * 4 + Math.hypot(cx - (i.view.x + i.view.w / 2), cy - (i.view.y + i.view.h / 2)) / Math.max(1, Math.min(i.view.w, i.view.h))
      for (const box of i.boxes) { const dx = Math.max(box.l - cx, 0, cx - box.r), dy = Math.max(box.t - cy, 0, cy - box.b); if (Math.hypot(dx, dy) < reach) cost += 1 }
      if (cost < least) { least = cost; best = side }
    }
    if (lazy && least >= 1) return false
    mode = 'turn'; pRest = false; pLazy = lazy; pT = 0; pSwing = true; pDir = -dir
    px = head.x; py = head.y; ph = head.heading; pSpeed = Math.max(0, (v + offsetV) * dir); pOmega = 0
    pSide = best; cooldown = 1.2; revTimer = 0; back = 0
    if (lazy) restTurn(head, i, true)
    return true
  }

  // A settled turnaround follows an arc, then glides onto the canonical forward station.
  const restTurn = (head: { x: number; y: number; heading: number }, i: RideInput, lazy = false): void => {
    i.path.sample(i.path.target(i.u) + station, b)
    restX = head.x; restY = head.y; restH = head.heading
    restAngle = lazy ? pSide * TAU : wrap(Math.atan2(b.ty, b.tx) - restH)
    pRest = true; pLazy = lazy; pT = 0; pDir = 1; mode = 'turn'
    swim = null
    if (lazy) return
    // Swim round to a place behind the station, lined up with the path, then straight in. The loop that stays in view and off text wins.
    const L = i.length, r = T.turnRadius * L * 1.1, goal = Math.atan2(b.ty, b.tx), run = 0.4 * L
    const gx = b.x - Math.cos(goal) * run, gy = b.y - Math.sin(goal) * run, inset = 0.12 * L
    let least = Infinity
    for (const legs of loops(head.x, head.y, head.heading, gx, gy, goal, r)) {
      const length = legs[0].length + legs[1].length + legs[2].length
      let cost = length
      for (let k = 1; k <= 16; k++) {
        along(legs, r, head.x, head.y, head.heading, length * k / 16, pose)
        const off = Math.max(0, i.view.x + inset - pose.x, pose.x - (i.view.x + i.view.w - inset), i.view.y + inset - pose.y, pose.y - (i.view.y + i.view.h - inset))
        cost += off * 6
        for (const box of i.boxes) if (pose.x > box.l && pose.x < box.r && pose.y > box.t && pose.y < box.b) cost += 0.4 * L
      }
      if (cost < least) { least = cost; swim = [...legs, { turn: 0, length: run }]; swimLen = length + run }
    }
    swimR = r; swimAt = 0; swimSpeed = Math.max(0.2 * L, speed)
  }

  const blendFrom = (x: number, y: number, heading: number, path: KoiPath, at: number, seconds: number): void => {
    path.sample(at, a)
    bx = x - a.x; by = y - a.y; bh = wrap(heading - Math.atan2(dir * a.ty, dir * a.tx)); blendT = 0; blendDur = seconds
  }

  /** Advance one frame. */
  function update(i: RideInput): RideOutput {
    const P = i.path, L = i.length, dt = i.dt, st = i.state
    out.place = null
    const sT = P.target(i.u)
    if (!ready) { ready = true; s = sT; v = 0; vT = 0; sTPrev = sT; uPrev = i.u; mode = 'ride'; P.sample(sT, a); dir = sign(a.tx * Math.cos(st.heading) + a.ty * Math.sin(st.heading)); returning = true; mode = 'free' }
    if (pendingEnter) { entry(i, sT, pendingEnter); pendingEnter = 0 }
    if (dt <= 0) return out
    time += dt; cooldown -= dt
    const vmax = T.maxSpeed * L

    // The scroll-mapped place, its velocity (fed forward, smoothed), and whether the page is still.
    const raw = (sT - sTPrev) / dt
    sTPrev = sT
    vT += (Math.max(-vmax, Math.min(vmax, raw)) - vT) * (1 - Math.exp(-dt / (T.follow * 0.5)))
    uVel += ((i.u - uPrev) / dt - uVel) * (1 - Math.exp(-dt / 0.08))
    uPrev = i.u
    stillFor = Math.abs(uVel) < 3 ? stillFor + dt : 0
    const still = stillFor > T.standbyAfter && mode !== 'jump'
    standby += ((still ? 1 : 0) - standby) * (1 - Math.exp(-dt / (still ? 0.45 : 0.12)))

    // The spring: arc length follows the target, critically damped, never faster than the cap.
    if (mode !== 'jump') {
      let [ns, nv] = follow(s, v, sT, vT, T.follow, dt)
      const cap = entering ? Math.min(vmax, 3.2 * L) : vmax
      if (Math.abs(ns - s) > cap * dt) { ns = s + sign(ns - s) * cap * dt; nv = Math.max(-cap, Math.min(cap, nv)) }
      s = ns; v = Math.max(-cap, Math.min(cap, nv))
      if (entering && Math.abs(s - sT) < 0.5 * L) entering = false
    }

    // The page moves again: the standby offset becomes part of the follow, which eases it out without backing up.
    if (!still && (offset !== 0 || offsetV !== 0)) { s += offset; v += offsetV; offset = 0; offsetV = 0; station = 0 }

    // Bound ambient motion so the same station remains within the return-pose tolerance.
    const drift = Math.min(10, T.drift * L) * (0.75 * Math.sin(TAU * time / T.driftPeriod + phase[0]) + 0.25 * Math.sin(TAU * time / (T.driftPeriod * 1.618) + phase[1]))
    if (standby > 0.6 && mode === 'ride' && T.avoidWindow > 0) { if ((checkIn -= dt) <= 0) { checkIn = 0.5; search(i, sT) } }
    else if (standby < 0.1) { station = 0; checkIn = 0; room = 1 }
    const goal = standby * drift * room + (standby > 0.05 ? station : 0)
    ;[offset, offsetV] = follow(offset, offsetV, goal, 0, 0.4, dt)
    if (standby < 0.05 && Math.abs(station) > 0) station *= Math.exp(-dt / 0.3)

    // Lazy turnarounds while it holds station.
    if (standby > 0.95 && mode === 'ride' && blendT >= 1 && T.lazyTurns && !i.excursion) { if ((lazyIn -= dt) <= 0) { lazyIn = startTurn(true, { x: st.points[0], y: st.points[1], heading: st.heading }, i) ? T.lazyMin + random() * Math.max(0, T.lazyMax - T.lazyMin) : 3 } }
    else if (standby < 0.5) lazyIn = T.lazyMin + random() * Math.max(0, T.lazyMax - T.lazyMin)

    // Excursions take over from any mode; when they end, the koi swims back.
    if (i.excursion) { if (mode !== 'free') { mode = 'free'; pRest = false; entering = false } returning = false }
    if (mode === 'free' && !i.excursion && !returning && st.mode !== 'seek' && st.mode !== 'gulp') { returning = true; freeT = 0; P.sample(sT, a); retDir = sign(a.tx * Math.cos(st.heading) + a.ty * Math.sin(st.heading)) }

    // A jump of the scroll-mapped place: hold on the page until out of view, then re-enter along the path. On its way in, only a new scroll counts: in a low, wide window the way itself is longer than a jump.
    if ((mode === 'ride' || mode === 'turn') && Math.abs(i.u - (entering ? enterU : P.scrollOf(s + offset))) > T.jump * P.view && Math.abs(sT - s) > L) { mode = 'jump'; pRest = false; jumpT = 0; jumpX = st.points[0]; jumpY = st.points[1]; jumpH = st.heading }
    if (mode === 'jump') {
      jumpT += dt
      let gone = true
      for (let k = 0; k < st.points.length && gone; k += 4) { const x = st.points[k], y = st.points[k + 1]; if (x > i.view.x - 0.1 * L && x < i.view.x + i.view.w + 0.1 * L && y > i.view.y - 0.1 * L && y < i.view.y + i.view.h + 0.1 * L) gone = false }
      if (gone || jumpT > 1.5) { entry(i, sT, sign(s - sT)); vT = 0 }
      else { drive.x = jumpX; drive.y = jumpY; drive.heading = jumpH; drive.speed = speed *= Math.exp(-dt * 3); drive.calm = 0; drive.pull = 0; return finish(i, sT, false) }
    }

    if (mode === 'free') {
      freeT += dt
      out.drive = null
      if (!returning) {
        if (i.excursion === 'lure' && i.lure) { out.target.x = i.lure.x; out.target.y = i.lure.y; out.loiter = T.lureDistance * L; out.cap = T.lureSpeed }
        else { P.sample(sT + dir * T.rejoinAhead * L, a); out.target.x = a.x; out.target.y = a.y; out.loiter = 0.6 * L; out.cap = 0 }
      } else {
        const hx = st.points[0], hy = st.points[1], near = P.nearest(hx, hy, sT - 2.5 * P.view, sT + 2.5 * P.view)
        P.sample(near, a)
        const gap = Math.hypot(hx - a.x, hy - a.y), along = Math.atan2(a.ty, a.tx), err = wrap(st.heading - along), aligned = Math.min(Math.abs(err), Math.PI - Math.abs(err))
        const look = gap > 1.5 * L ? sT + retDir * T.rejoinAhead * L : near + retDir * Math.max(0.5 * L, T.rejoinAhead * L * Math.min(1, gap / L + 0.4))
        P.sample(look, b)
        out.target.x = b.x; out.target.y = b.y; out.loiter = 0.04 * L; out.cap = 0
        if (gap < T.rejoinClose * L && aligned < T.rejoinAngle || freeT > 8) {
          dir = Math.abs(err) < Math.PI / 2 ? 1 : -1
          const spd = st.speed * Math.cos(aligned) * dir
          s = near - offset; v = spd - offsetV; mode = 'ride'; returning = false; revTimer = 0; back = 0; cooldown = 0.8
          blendFrom(hx, hy, st.heading, P, near, freeT > 8 ? 1 : T.blendSeconds)
          lastX = hx; lastY = hy; speed = st.speed
        } else return finish(i, sT, true)
      }
      if (mode === 'free') return finish(i, sT, true)
    }

    if (still && !i.excursion && !entering && !pRest &&
      (mode === 'ride' && dir < 0 || mode === 'turn' && pDir < 0)) {
      restTurn({ x: st.points[0], y: st.points[1], heading: st.heading }, i)
    }

    if (mode === 'turn' && pRest && swim) {
      // The page moved again mid-swim: let the koi find the path from where it is.
      if (!still) { swim = null; pRest = false; mode = 'free'; returning = true; freeT = 0; P.sample(sT, a); retDir = sign(a.tx * Math.cos(st.heading) + a.ty * Math.sin(st.heading)); return finish(i, sT, true) }
      const cruise = 1.15 * L, left = swimLen - swimAt
      const wanted = cruise * Math.min(1, 0.3 + swimAt / (0.35 * L)) * Math.min(1, 0.12 + left / (0.6 * L))
      swimSpeed += Math.max(-3 * L * dt, Math.min(3 * L * dt, wanted - swimSpeed))
      swimAt = Math.min(swimLen, swimAt + Math.max(0.04 * L, swimSpeed) * dt)
      along(swim, swimR, restX, restY, restH, swimAt, pose)
      px = pose.x; py = pose.y; ph = pose.heading
      drive.x = px; drive.y = py; drive.heading = ph; drive.speed = swimSpeed; drive.calm = 0; drive.pull = 0
      if (swimAt < swimLen - 0.5) return finish(i, sT, false)
      swim = null
      dir = 1; mode = 'ride'; pRest = false; s = sT; v = 0
      revTimer = 0; back = 0; cooldown = 1; checkIn = 0
      blendFrom(px, py, ph, P, s + offset, 0.6)
      speed = swimSpeed
    }

    if (mode === 'turn' && pRest) {
      pT += dt
      const duration = T.turnSeconds * (pLazy ? 2 : 1), t = Math.min(1, pT / duration)
      const angle = restAngle * smooth(t), radius = T.turnRadius * L, side = sign(restAngle)
      ph = restH + angle
      px = restX + side * radius * (Math.sin(ph) - Math.sin(restH))
      py = restY - side * radius * (Math.cos(ph) - Math.cos(restH))
      drive.x = px; drive.y = py; drive.heading = ph
      drive.speed = radius * Math.abs(restAngle) * 6 * t * (1 - t) / duration
      drive.calm = 0; drive.pull = 0
      if (t < 1) return finish(i, sT, false)
      dir = 1; mode = 'ride'; pRest = false; s = sT; v = 0
      revTimer = 0; back = 0; cooldown = 1; checkIn = 0
      blendFrom(px, py, ph, P, s + offset, 0.8)
    }

    if (mode === 'turn') {
      pT += dt
      const r = T.turnRadius * L * (pLazy ? 1.25 : 1), swing = Math.PI * r / (T.turnSeconds * (pLazy ? 1.9 : 1))
      const near = P.nearest(px, py, s + offset - 3 * L, s + offset + 3 * L)
      P.sample(near, a)
      const goalHeading = Math.atan2(pDir * a.ty, pDir * a.tx)
      let wanted: number, omegaWanted: number
      if (pSwing) {
        wanted = Math.max(swing, Math.abs(v))
        omegaWanted = pSide * pSpeed / r
        if (Math.abs(wrap(goalHeading - ph)) < 1.0) pSwing = false
      } else {
        const lookS = near + pDir * Math.max(0.45 * L, Math.abs(v) * 0.3)
        P.sample(lookS, b)
        const err = wrap(Math.atan2(b.y - py, b.x - px) - ph), limit = Math.max(pSpeed, 0.2 * L) / (0.8 * r)
        omegaWanted = Math.max(-limit, Math.min(limit, err * 5))
        wanted = Math.max(swing * (pLazy ? 0.5 : 0.7), Math.min(vmax, Math.abs(v) + 2 * (s + offset - near) * pDir))
      }
      pSpeed += Math.max(-4 * L * dt, Math.min(4 * L * dt, wanted - pSpeed))
      pOmega += (omegaWanted - pOmega) * (1 - Math.exp(-dt / 0.07))
      ph += pOmega * dt
      px += Math.cos(ph) * pSpeed * dt; py += Math.sin(ph) * pSpeed * dt
      const lateral = Math.hypot(px - a.x, py - a.y), herr = Math.abs(wrap(goalHeading - ph))
      if (!pSwing && lateral < 0.06 * L && herr < 0.16 || pT > 4) {
        dir = pDir; mode = 'ride'; revTimer = 0; back = 0; cooldown = 1
        s = near - offset; v = pSpeed * Math.cos(herr) * dir - offsetV
        if (pLazy || standby > 0.5) { checkIn = 0 }
        blendFrom(px, py, ph, P, near, pT > 4 ? 0.8 : 0.3)
      } else {
        drive.x = px; drive.y = py; drive.heading = ph; drive.speed = pSpeed; drive.calm = pLazy ? 0.5 : 0; drive.pull = 0
        return finish(i, sT, false)
      }
    }

    // Riding the curve, head first: turn round when the motion reverses and stays reversed.
    const at = s + offset
    P.sample(at, a)
    if (mode === 'ride' && !still && blendT >= 1 && !entering) {
      const intended = vT + offsetV, moving = v + offsetV
      revTimer = intended * dir < -T.reverseSpeed * L ? revTimer + dt : 0
      back = Math.max(0, back - moving * dir * dt)
      if (cooldown <= 0 && (revTimer > T.reverseHold || back > T.reverseBack * L)) { startTurn(false, { x: st.points[0], y: st.points[1], heading: st.heading }, i); drive.x = st.points[0]; drive.y = st.points[1]; drive.heading = st.heading; drive.speed = speed; drive.calm = 0; drive.pull = 0; return finish(i, sT, false) }
    }
    const nx = -a.ty, ny = a.tx
    const sway = standby * Math.min(5, T.sway * L) * Math.sin(TAU * time / 4.3 + phase[2]), yaw = standby * 0.05 * Math.cos(TAU * time / 4.3 + phase[2])
    let x = a.x + nx * sway, y = a.y + ny * sway, heading = Math.atan2(dir * a.ty, dir * a.tx) + yaw
    if (blendT < 1) { blendT = Math.min(1, blendT + dt / blendDur); const k = 1 - smooth(blendT); x += bx * k; y += by * k; heading += bh * k }
    drive.x = x; drive.y = y; drive.heading = heading; drive.calm = standby
    // The body's guide: the path behind the head, held loosely while it swims and firmly at rest, eased in after a blend.
    const n = st.points.length / 2 - 1
    drive.pull = 0.8 * smooth(blendT) + 2.5 * standby
    if (!drive.guide || drive.guide.length !== st.points.length) drive.guide = new Float32Array(st.points.length)
    for (let k = 0; k <= n; k++) { P.sample(at - dir * k / n * L * 0.985, b); drive.guide[k * 2] = b.x + nx * sway; drive.guide[k * 2 + 1] = b.y + ny * sway }
    if (Number.isFinite(lastX)) speed += (Math.hypot(x - lastX, y - lastY) / dt - speed) * (1 - Math.exp(-dt / 0.12))
    drive.speed = speed
    lastX = x; lastY = y
    return finish(i, sT, false)
  }

  const finish = (i: RideInput, sT: number, free: boolean): RideOutput => {
    out.mode = mode; out.drive = free ? null : drive; out.s = s + offset; out.sT = sT; out.dir = dir; out.standby = standby; out.station = station
    out.size = i.path.sizeAt(mode === 'free' ? sT : s + offset)
    if (!free) { lastX = drive.x; lastY = drive.y; out.target.x = drive.x; out.target.y = drive.y; out.loiter = 0; out.cap = 0 }
    return out
  }

  return {
    update,
    /** Enter along the path from outside the view on the next frame, from behind (`-1`) or ahead (`1`) of the scroll-mapped place. */
    enter(side = -1): void { ready = true; pendingEnter = side; mode = 'ride' },
    /** Swim back to the path from wherever the koi is (after a mode switch). */
    rejoin(): void { mode = 'free'; returning = false },
    /** Forget everything: the next frame starts from the koi's state. */
    reset(): void { ready = false },
    get mode(): RideMode { return mode },
  }
}

/** The ride object the stage drives. */
export type Ride = ReturnType<typeof createRide>
