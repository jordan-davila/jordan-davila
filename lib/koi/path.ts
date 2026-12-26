import { bodyReach, type Box } from './manners'

/** Tuning of path mode. Lengths in body lengths (BL), times in seconds, unless named otherwise. */
export const PATH_TUNING = {
  mode: 'path' as 'path' | 'spots',
  // Time constant of the critically damped follow of the scroll-mapped place, and the fastest the head may go (BL/s).
  follow: 0.35,
  maxSpeed: 6,
  // Turnaround: radius of the U-turn, its duration, how long the motion must stay reversed and above which speed (BL/s), or how far it may back up before it turns anyway.
  turnRadius: 0.3,
  turnSeconds: 0.8,
  reverseHold: 0.15,
  reverseSpeed: 0.3,
  reverseBack: 0.5,
  // Standby once the scroll is still: drift along the path and back, its period, the sideways sway, lazy turnarounds and their interval.
  standbyAfter: 0.4,
  drift: 0.2,
  driftPeriod: 9,
  sway: 0.025,
  lazyTurns: false,
  lazyMin: 10,
  lazyMax: 20,
  // Text at rest: how far along the path (in viewports) the koi may glide to clear [data-koi-avoid] text, and the clearance.
  avoidWindow: 0.6,
  avoidPad: 0.07,
  // Back to the path after a dot or the lure: aim this far ahead, blend on when this close and this aligned (radians), over this long.
  rejoinAhead: 0.7,
  rejoinClose: 0.3,
  rejoinAngle: 0.55,
  blendSeconds: 0.5,
  // A scroll-mapped jump larger than this many viewports re-enters along the path from outside the view.
  jump: 1.2,
  // The lure (right button held on empty paper): on or off, how close it follows (BL) and its top speed (BL/s).
  lure: true,
  lureDistance: 0.45,
  lureSpeed: 1.8,
  // Automatic paths on vertical pages: spacing of the points in viewports and the sideways swing as a share of the width.
  autoStep: 1,
  autoSwing: 0.09,
  // Development warning below this bend radius (BL).
  minRadius: 0.6,
  debug: false,
}

/** One authored or generated point, in space pixels. `at` is the share of the viewport along the scroll axis where the koi is when it reaches the point (none: on the way between its neighbours), `size` its length in px there, `heading` (radians) the tangent at an end. */
export type PathPoint = { x: number; y: number; at: number | null; size: number; heading: number | null }

/** A sample of the path: position and unit tangent. */
export type PathSample = { x: number; y: number; tx: number; ty: number }

/** The built path: arc-length table, scroll mapping, sizes and the tightest bend. */
export type KoiPath = {
  total: number
  points: PathPoint[]
  pointS: Float64Array
  pointU: Float64Array
  axis: 'x' | 'y'
  view: number
  minRadius: number
  minRadiusBL: number
  minRadiusAt: number
  monotonic: boolean
  sample(s: number, out: PathSample): PathSample
  target(u: number): number
  scrollOf(s: number): number
  sizeAt(s: number): number
  nearest(x: number, y: number, from: number, to: number): number
  polyline(): Float32Array
}

const DS = 4
const smooth = (t: number): number => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t)

/** Build a centripetal Catmull-Rom path through the points with an arc-length table. `scroll0` is the scroll position at the top of the page, `view` the viewport size along `axis`. */
export function buildPath(input: PathPoint[], axis: 'x' | 'y', view: number, scroll0: number): KoiPath {
  const points = input.map((p) => ({ ...p }))
  if (points.length === 1) { const p = points[0], h = p.heading ?? 0; points.push({ x: p.x + Math.cos(h), y: p.y + Math.sin(h), at: null, size: p.size, heading: h }) }
  const n = points.length
  const ctrl: { x: number; y: number }[] = []
  const first = points[0], second = points[1], last = points[n - 1], before = points[n - 2]
  const d0 = Math.hypot(second.x - first.x, second.y - first.y), d1 = Math.hypot(last.x - before.x, last.y - before.y)
  ctrl.push(first.heading !== null ? { x: first.x - Math.cos(first.heading) * d0, y: first.y - Math.sin(first.heading) * d0 } : { x: 2 * first.x - second.x, y: 2 * first.y - second.y })
  for (const p of points) ctrl.push(p)
  ctrl.push(last.heading !== null ? { x: last.x + Math.cos(last.heading) * d1, y: last.y + Math.sin(last.heading) * d1 } : { x: 2 * last.x - before.x, y: 2 * last.y - before.y })

  // Dense polyline, uniform in the spline parameter, with the arc length at each control point.
  const dense: number[] = [first.x, first.y]
  const pointS = new Float64Array(n)
  let run = 0
  for (let i = 0; i < n - 1; i++) {
    const p0 = ctrl[i], p1 = ctrl[i + 1], p2 = ctrl[i + 2], p3 = ctrl[i + 3]
    const t0 = 0, t1 = t0 + Math.max(1e-3, Math.sqrt(Math.hypot(p1.x - p0.x, p1.y - p0.y))), t2 = t1 + Math.max(1e-3, Math.sqrt(Math.hypot(p2.x - p1.x, p2.y - p1.y))), t3 = t2 + Math.max(1e-3, Math.sqrt(Math.hypot(p3.x - p2.x, p3.y - p2.y)))
    const m = Math.max(4, Math.ceil(Math.hypot(p2.x - p1.x, p2.y - p1.y) / 2))
    for (let k = 1; k <= m; k++) {
      const t = t1 + (t2 - t1) * k / m
      const a1x = ((t1 - t) * p0.x + (t - t0) * p1.x) / (t1 - t0), a1y = ((t1 - t) * p0.y + (t - t0) * p1.y) / (t1 - t0)
      const a2x = ((t2 - t) * p1.x + (t - t1) * p2.x) / (t2 - t1), a2y = ((t2 - t) * p1.y + (t - t1) * p2.y) / (t2 - t1)
      const a3x = ((t3 - t) * p2.x + (t - t2) * p3.x) / (t3 - t2), a3y = ((t3 - t) * p2.y + (t - t2) * p3.y) / (t3 - t2)
      const b1x = ((t2 - t) * a1x + (t - t0) * a2x) / (t2 - t0), b1y = ((t2 - t) * a1y + (t - t0) * a2y) / (t2 - t0)
      const b2x = ((t3 - t) * a2x + (t - t1) * a3x) / (t3 - t1), b2y = ((t3 - t) * a2y + (t - t1) * a3y) / (t3 - t1)
      const x = ((t2 - t) * b1x + (t - t1) * b2x) / (t2 - t1), y = ((t2 - t) * b1y + (t - t1) * b2y) / (t2 - t1)
      run += Math.hypot(x - dense[dense.length - 2], y - dense[dense.length - 1])
      dense.push(x, y)
    }
    pointS[i + 1] = run
  }
  const total = Math.max(1, run)

  // Resample uniformly in arc length.
  const count = Math.max(2, Math.ceil(total / DS) + 1)
  const xs = new Float64Array(count), ys = new Float64Array(count), txs = new Float64Array(count), tys = new Float64Array(count)
  let j = 0, acc = 0
  for (let k = 0; k < count; k++) {
    const want = Math.min(total, k * DS)
    while (j < dense.length / 2 - 2) { const seg = Math.hypot(dense[j * 2 + 2] - dense[j * 2], dense[j * 2 + 3] - dense[j * 2 + 1]); if (acc + seg >= want) break; acc += seg; j++ }
    const seg = Math.hypot(dense[j * 2 + 2] - dense[j * 2], dense[j * 2 + 3] - dense[j * 2 + 1]) || 1, f = Math.max(0, Math.min(1, (want - acc) / seg))
    xs[k] = dense[j * 2] + (dense[j * 2 + 2] - dense[j * 2]) * f; ys[k] = dense[j * 2 + 1] + (dense[j * 2 + 3] - dense[j * 2 + 1]) * f
  }
  for (let k = 0; k < count; k++) { const a = Math.max(0, k - 1), b = Math.min(count - 1, k + 1), dx = xs[b] - xs[a], dy = ys[b] - ys[a], l = Math.hypot(dx, dy) || 1; txs[k] = dx / l; tys[k] = dy / l }

  // Sizes and the tightest bend against the koi's length there.
  const sizeAt = (s: number): number => {
    if (s <= pointS[0]) return points[0].size
    if (s >= pointS[n - 1]) return points[n - 1].size
    let i = 0
    while (i < n - 2 && pointS[i + 1] < s) i++
    return points[i].size + (points[i + 1].size - points[i].size) * smooth((s - pointS[i]) / Math.max(1e-6, pointS[i + 1] - pointS[i]))
  }
  let minRadius = Infinity, minRadiusBL = Infinity, minRadiusAt = 0
  const span = 6
  for (let k = span; k < count - span; k++) {
    const a = Math.atan2(tys[k + span], txs[k + span]) - Math.atan2(tys[k - span], txs[k - span]), turn = Math.abs(Math.atan2(Math.sin(a), Math.cos(a)))
    if (turn < 1e-6) continue
    const r = 2 * span * DS / turn, s = k * DS, bl = r / sizeAt(s)
    if (bl < minRadiusBL) { minRadiusBL = bl; minRadius = r; minRadiusAt = s }
  }

  // Scroll mapping: the scroll position at which the koi reaches each point. A point without `at` is reached on the way
  // between its neighbours that have one, in proportion to the distance swum.
  const pointU = new Float64Array(n)
  const timed = points.map((p, i) => i === 0 || i === n - 1 || p.at !== null)
  let monotonic = true, from = 0
  for (let i = 0; i < n; i++) {
    if (!timed[i]) continue
    const p = points[i], along = axis === 'x' ? p.x : p.y
    let u = i === 0 && p.at === null ? scroll0 : along - (p.at ?? 0.5) * view
    if (i > 0 && u < pointU[from] + 1) { if (u < pointU[from] - 1) monotonic = false; u = pointU[from] + 1 }
    pointU[i] = u
    for (let k = from + 1; k < i; k++) pointU[k] = pointU[from] + (u - pointU[from]) * (pointS[k] - pointS[from]) / Math.max(1e-6, pointS[i] - pointS[from])
    from = i
  }

  const sample = (s: number, out: PathSample): PathSample => {
    if (s <= 0) { out.tx = txs[0]; out.ty = tys[0]; out.x = xs[0] + out.tx * s; out.y = ys[0] + out.ty * s; return out }
    if (s >= total) { out.tx = txs[count - 1]; out.ty = tys[count - 1]; out.x = xs[count - 1] + out.tx * (s - total); out.y = ys[count - 1] + out.ty * (s - total); return out }
    const f = s / DS, k = Math.min(count - 2, Math.floor(f)), t = f - k
    out.x = xs[k] + (xs[k + 1] - xs[k]) * t; out.y = ys[k] + (ys[k + 1] - ys[k]) * t
    const tx = txs[k] + (txs[k + 1] - txs[k]) * t, ty = tys[k] + (tys[k + 1] - tys[k]) * t, l = Math.hypot(tx, ty) || 1
    out.tx = tx / l; out.ty = ty / l
    return out
  }
  const target = (u: number): number => {
    if (u <= pointU[0]) return pointS[0]
    if (u >= pointU[n - 1]) return pointS[n - 1]
    let lo = 0, hi = n - 1
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (pointU[mid] <= u) lo = mid; else hi = mid }
    return pointS[lo] + (pointS[hi] - pointS[lo]) * (u - pointU[lo]) / (pointU[hi] - pointU[lo])
  }
  const scrollOf = (s: number): number => {
    if (s <= pointS[0]) return pointU[0] + Math.min(0, s - pointS[0])
    if (s >= pointS[n - 1]) return pointU[n - 1] + Math.max(0, s - pointS[n - 1])
    let lo = 0, hi = n - 1
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (pointS[mid] <= s) lo = mid; else hi = mid }
    return pointU[lo] + (pointU[hi] - pointU[lo]) * (s - pointS[lo]) / Math.max(1e-6, pointS[hi] - pointS[lo])
  }
  const nearest = (x: number, y: number, from: number, to: number): number => {
    const a = Math.max(0, Math.floor(Math.min(from, to) / DS)), b = Math.min(count - 1, Math.ceil(Math.max(from, to) / DS))
    let best = a, least = Infinity
    for (let k = a; k <= b; k += 2) { const d = (xs[k] - x) ** 2 + (ys[k] - y) ** 2; if (d < least) { least = d; best = k } }
    let s = best * DS
    // Refine on the neighbouring segments.
    for (const k of [best - 2, best - 1, best, best + 1]) {
      if (k < 0 || k >= count - 1) continue
      const ex = xs[k + 1] - xs[k], ey = ys[k + 1] - ys[k], l2 = ex * ex + ey * ey || 1, t = Math.max(0, Math.min(1, ((x - xs[k]) * ex + (y - ys[k]) * ey) / l2)), px = xs[k] + ex * t, py = ys[k] + ey * t, d = (px - x) ** 2 + (py - y) ** 2
      if (d < least) { least = d; s = (k + t) * DS }
    }
    return Math.min(total, s)
  }
  const polyline = (): Float32Array => { const out = new Float32Array(count * 2); for (let k = 0; k < count; k++) { out[k * 2] = xs[k]; out[k * 2 + 1] = ys[k] } return out }

  return { total, points, pointS, pointU, axis, view, minRadius, minRadiusBL, minRadiusAt, monotonic, sample, target, scrollOf, sizeAt, nearest, polyline }
}

/** How much a body lying along the path, nose at `s` and facing `dir`, reaches into the boxes or out of the view. 0 is clear. */
export function bodyCost(path: KoiPath, s: number, dir: number, length: number, boxes: Box[], view: { x: number; y: number; w: number; h: number }, pad: number, out: PathSample): number {
  let cost = 0
  const inset = Math.min(view.w, view.h) * 0.02
  for (let i = 0; i <= 10; i++) {
    const t = i / 10
    path.sample(s - dir * t * length, out)
    const r = (bodyReach(t) + pad) * length
    for (let j = 0; j < boxes.length; j++) {
      const b = boxes[j], dx = out.x < b.l ? b.l - out.x : out.x > b.r ? out.x - b.r : 0, dy = out.y < b.t ? b.t - out.y : out.y > b.b ? out.y - b.b : 0
      if (dx < r && dy < r) cost += Math.max(0, r - Math.hypot(dx, dy))
    }
    cost += 4 * Math.max(0, view.x + inset - out.x, out.x - (view.x + view.w - inset), view.y + inset - out.y, out.y - (view.y + view.h - inset))
  }
  return cost
}

/** Points for a vertical page without authored ones: a gentle S down the widest free corridor between the text boxes, after the opening point. */
export function autoPoints(first: PathPoint | null, boxes: Box[], width: number, height: number, view: number, size: number, swing = PATH_TUNING.autoSwing): PathPoint[] {
  const out: PathPoint[] = first ? [first] : []
  const step = Math.max(200, PATH_TUNING.autoStep * view), margin = width * 0.05, pad = width * 0.02
  const start = first ? first.y + step * 0.85 : view * 0.5, end = height - view * 0.45
  let previous = first ? first.x : width / 2, side = first && first.x > width / 2 ? -1 : 1
  for (let y = start, k = 0; y <= end || k === 0 && y <= height; y += step, k++) {
    // Free intervals across the band round this height.
    const cuts: [number, number][] = []
    for (const b of boxes) if (b.b > y - view * 0.3 && b.t < y + view * 0.3) cuts.push([b.l - pad, b.r + pad])
    cuts.sort((a, b) => a[0] - b[0])
    let best: [number, number] | null = null, from = margin
    const consider = (a: number, b: number): void => { if (b - a < 1) return; if (!best || b - a > best[1] - best[0] + 24 || Math.abs(b - a - (best[1] - best[0])) <= 24 && Math.abs((a + b) / 2 - previous) < Math.abs((best[0] + best[1]) / 2 - previous)) best = [a, b] }
    for (const [a, b] of cuts) { if (a > from) consider(from, Math.min(a, width - margin)); from = Math.max(from, b) }
    consider(from, width - margin)
    const corridor: [number, number] = best ?? [width * 0.3, width * 0.7]
    const centre = (corridor[0] + corridor[1]) / 2, half = (corridor[1] - corridor[0]) / 2
    const x = centre + side * Math.min(half * 0.3, swing * width)
    out.push({ x, y, at: k % 2 ? 0.62 : 0.38, size, heading: null })
    previous = x; side = -side
  }
  // One pass of smoothing so a corridor that changes sides does not kink the curve.
  for (let i = first ? 2 : 1; i < out.length - 1; i++) out[i].x = out[i].x * 0.5 + (out[i - 1].x + out[i + 1].x) * 0.25
  return out
}
