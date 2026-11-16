import type { FinSpec, Rig } from './rig'

/** What the mesh needs from the swimmer each frame, in space pixels. */
export type KoiPose = { points: Float32Array; chain: Float32Array; segments: number; length: number; finL: number; finR: number; heading: number }

/** Tuning for the parts the engine does not simulate: fin folding, tail follow-through and ambient undulation. */
export const MESH_TUNING = {
  rows: 46,
  cols: 15,
  tailSteps: 16,
  finRays: 11,
  finSteps: 11,
  // Body stiffness: whole-body bend (rad) left as simulated, and the bend a body can never exceed. The engine's chain
  // follows its head like a rope, so a slow tight turn would coil it. A fish is stiffer: its tail swings wide.
  bendFree: 1.0,
  bendMax: 1.9,
  // Where along the body (0 nose, 1 tail) the stiffened spine keeps the simulated direction.
  bendPivot: 0.3,
  // Pectoral fold: angular width kept at full tuck, and the engine fin angles (rad) that read as shut and open.
  pectoralTuck: 0.14,
  finShut: 0.05,
  finOpen: 0.85,
  pelvicTuck: 0.46,
  // Root zone that stays as painted, as fractions of the body length.
  rootFrom: 0.03,
  rootTo: 0.1,
  // Low-pass times in seconds: fin tips behind their roots, pelvic fins behind the pectorals.
  tipLag: 0.24,
  pelvicLag: 0.5,
  // Tail follow-through spring: frequency in Hz, damping ratio, radians of bend per body length per second.
  tailHz: 1.5,
  tailDamping: 0.5,
  tailGain: 0.55,
  tailMax: 0.55,
  // Fan spread on the outside of a turn and the squeeze on the inside, per radian of whole-body bend.
  spreadOut: 0.34,
  spreadIn: 0.12,
  // Ambient undulation of the fin and tail rays, radians at the tips.
  finRipple: 0.05,
  tailRipple: 0.035,
  // Pectoral steering: the fin inside a turn opens, per rad/s of heading rate.
  steerFin: 0.22,
}

const smooth = (a: number, b: number, x: number): number => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const wrap = (x: number): number => Math.atan2(Math.sin(x), Math.cos(x))

/** A textured koi mesh bent along a simulated spine: static uv and part data, positions rewritten every frame. */
export function createKoiMesh(rig: Rig) {
  const T = MESH_TUNING
  const C = T.cols, R = T.rows, K = T.tailSteps, FR = T.finRays, FS = T.finSteps
  const [ps, pw] = rig.profile
  const profile = (s: number): number => { if (s <= ps[0]) return pw[0]; for (let i = 1; i < ps.length; i++) if (s <= ps[i]) return pw[i - 1] + (pw[i] - pw[i - 1]) * (s - ps[i - 1]) / (ps[i] - ps[i - 1]); return pw[pw.length - 1] }
  const stripHalf = (s: number): number => Math.max(profile(s) + 0.014, (rig.barbelHalf + 0.012) * (1 - smooth(rig.barbelEnd, rig.barbelEnd + 0.045, s)))
  const S0 = -0.012, S1 = rig.tailCut, SEND = 1.012
  const bodyVerts = (R + K) * C
  const finVerts = FR * (FS + 1)
  const count = bodyVerts + 4 * finVerts
  const position = new Float32Array(count * 2)
  const attributes = new Float32Array(count * 3)
  const indices = new Uint16Array(((R + K - 1) * (C - 1) + 4 * FS * (FR - 1)) * 6)
  const rowS = new Float32Array(R), rowHalf = new Float32Array(R)
  const cutL = new Float32Array(C), rayPsi = new Float32Array(C)
  const dr = (SEND - S1) / K

  // Static layout. Fins come first in the index order so the body paints over their roots.
  const finBase = (f: number): number => bodyVerts + f * finVerts
  const fins: { spec: FinSpec; side: number; tuck: number }[] = [
    { spec: rig.fins.pelvic, side: -1, tuck: T.pelvicTuck }, { spec: rig.fins.pelvic, side: 1, tuck: T.pelvicTuck },
    { spec: rig.fins.pectoral, side: -1, tuck: T.pectoralTuck }, { spec: rig.fins.pectoral, side: 1, tuck: T.pectoralTuck },
  ]
  const setUv = (v: number, s: number, l: number, kind: number): void => { attributes[v * 3] = rig.uSpine + l * rig.lenU; attributes[v * 3 + 1] = rig.vNose + s * rig.lenV; attributes[v * 3 + 2] = kind }
  for (let r = 0; r < R; r++) {
    const s = S0 + (S1 - S0) * r / (R - 1)
    rowS[r] = s; rowHalf[r] = stripHalf(s)
    for (let c = 0; c < C; c++) setUv(r * C + c, s, (c / (C - 1) * 2 - 1) * rowHalf[r], 0)
  }
  for (let c = 0; c < C; c++) { cutL[c] = (c / (C - 1) * 2 - 1) * rowHalf[R - 1]; rayPsi[c] = (c / (C - 1) * 2 - 1) * rig.tailFan }
  for (let k = 1; k <= K; k++) for (let c = 0; c < C; c++) setUv((R + k - 1) * C + c, S1 + k * dr * Math.cos(rayPsi[c]), cutL[c] + k * dr * Math.sin(rayPsi[c]), 0)
  for (let f = 0; f < 4; f++) {
    const { spec, side } = fins[f]
    for (let i = 0; i < FR; i++) {
      const psi = spec.rays[0] + (spec.rays[1] - spec.rays[0]) * i / (FR - 1)
      for (let k = 0; k <= FS; k++) { const r = spec.reach * k / FS; setUv(finBase(f) + i * (FS + 1) + k, spec.apex[0] + r * Math.cos(psi), side * (spec.apex[1] + r * Math.sin(psi)), f < 2 ? 2 : 1) }
    }
  }
  let q = 0
  const quad = (a: number, b: number, c: number, d: number): void => { indices[q++] = a; indices[q++] = b; indices[q++] = c; indices[q++] = b; indices[q++] = d; indices[q++] = c }
  for (let f = 0; f < 4; f++) for (let i = 0; i < FR - 1; i++) for (let k = 0; k < FS; k++) { const a = finBase(f) + i * (FS + 1) + k; quad(a, a + 1, a + FS + 1, a + FS + 2) }
  for (let r = 0; r < R + K - 1; r++) for (let c = 0; c < C - 1; c++) { const a = r * C + c; quad(a, a + 1, a + C, a + C + 1) }

  // Spine sample: position and unit tailward tangent at s, Catmull-Rom inside, straight beyond the ends.
  const sp = { x: 0, y: 0, tx: 1, ty: 0 }
  let pts: Float32Array = new Float32Array(4), n = 1
  let shaped = new Float32Array(4)

  // Stiffen the simulated spine: scale the chain's bend down past the free range, keep the tail wave on top of it.
  const stiffen = (pose: KoiPose): void => {
    const c = pose.chain, p = pose.points, m = pose.segments, seg = pose.length / m
    if (shaped.length !== p.length) shaped = new Float32Array(p.length)
    let total = 0, ahead = 0, prev = Math.atan2(c[3] - c[1], c[2] - c[0])
    const first = prev, pivot = Math.max(2, Math.round(m * T.bendPivot))
    for (let i = 2; i <= m; i++) { const a = Math.atan2(c[i * 2 + 1] - c[i * 2 - 1], c[i * 2] - c[i * 2 - 2]); total += wrap(a - prev); if (i === pivot) ahead = total; prev = a }
    const size = Math.abs(total), room = T.bendMax - T.bendFree
    const k = size > T.bendFree ? (T.bendFree + room * Math.tanh((size - T.bendFree) / room)) / size : 1
    shaped[0] = p[0]; shaped[1] = p[1]
    // The nose stays where the engine put it. The stiff body takes its direction from the shoulder, not the snout,
    // so a quick turn of the head does not swing the whole fish.
    let x = c[0], y = c[1], angle = first + ahead * (1 - k)
    prev = first
    for (let i = 1; i <= m; i++) {
      const a = Math.atan2(c[i * 2 + 1] - c[i * 2 - 1], c[i * 2] - c[i * 2 - 2])
      if (i > 1) angle += wrap(a - prev) * k
      prev = a
      // Sideways offset of the waved point from the chain, measured on the simulated frame, replayed on the stiff one.
      const wave = (p[i * 2] - c[i * 2]) * Math.sin(a) - (p[i * 2 + 1] - c[i * 2 + 1]) * Math.cos(a)
      x += Math.cos(angle) * seg; y += Math.sin(angle) * seg
      shaped[i * 2] = x + Math.sin(angle) * wave; shaped[i * 2 + 1] = y - Math.cos(angle) * wave
    }
  }
  const spine = (s: number): void => {
    const f = s * n
    const i = Math.max(0, Math.min(n - 1, Math.floor(f))), t = f - i
    const x1 = pts[i * 2], y1 = pts[i * 2 + 1], x2 = pts[i * 2 + 2], y2 = pts[i * 2 + 3]
    let dx: number, dy: number
    if (t < 0 || t > 1) { dx = x2 - x1; dy = y2 - y1; sp.x = x1 + dx * t; sp.y = y1 + dy * t }
    else {
      const x0 = i > 0 ? pts[i * 2 - 2] : 2 * x1 - x2, y0 = i > 0 ? pts[i * 2 - 1] : 2 * y1 - y2
      const x3 = i < n - 1 ? pts[i * 2 + 4] : 2 * x2 - x1, y3 = i < n - 1 ? pts[i * 2 + 5] : 2 * y2 - y1
      const t2 = t * t, t3 = t2 * t
      sp.x = 0.5 * (2 * x1 + (x2 - x0) * t + (2 * x0 - 5 * x1 + 4 * x2 - x3) * t2 + (3 * x1 - x0 - 3 * x2 + x3) * t3)
      sp.y = 0.5 * (2 * y1 + (y2 - y0) * t + (2 * y0 - 5 * y1 + 4 * y2 - y3) * t2 + (3 * y1 - y0 - 3 * y2 + y3) * t3)
      dx = 0.5 * (x2 - x0 + 2 * (2 * x0 - 5 * x1 + 4 * x2 - x3) * t + 3 * (3 * x1 - x0 - 3 * x2 + x3) * t2)
      dy = 0.5 * (y2 - y0 + 2 * (2 * y0 - 5 * y1 + 4 * y2 - y3) * t + 3 * (3 * y1 - y0 - 3 * y2 + y3) * t2)
    }
    const d = Math.hypot(dx, dy) || 1
    sp.tx = dx / d; sp.ty = dy / d
  }

  // Secondary motion state.
  const finFast = new Float32Array(4).fill(1), finSlow = new Float32Array(4).fill(1)
  let tailBend = 0, tailRate = 0, cutX = 0, cutY = 0, hasCut = false, lastHeading = 0, omega = 0, bendSmooth = 0
  const tips = new Float32Array(6)
  const center = new Float32Array(2)

  /** Forget velocities after a teleport so nothing whips. */
  function reset(): void { hasCut = false; tailBend = 0; tailRate = 0; omega = 0 }

  /** Rewrite every vertex position for this pose. `dt` 0 draws without advancing the secondary motion. */
  function update(pose: KoiPose, dt: number, time: number): void {
    stiffen(pose)
    pts = shaped; n = pose.segments
    const L = pose.length

    // Whole-body bend from the spine ends, positive clockwise.
    spine(0.08); const headAngle = Math.atan2(sp.ty, sp.tx)
    spine(0.62); const bend = wrap(Math.atan2(sp.ty, sp.tx) - headAngle)
    spine(0.45); center[0] = sp.x; center[1] = sp.y

    // Body strip.
    for (let r = 0; r < R; r++) {
      spine(rowS[r])
      const rx = sp.ty, ry = -sp.tx, h = rowHalf[r]
      for (let c = 0; c < C; c++) { const l = (c / (C - 1) * 2 - 1) * h * L, v = (r * C + c) * 2; position[v] = sp.x + rx * l; position[v + 1] = sp.y + ry * l }
    }

    // Tail spring, driven by the sideways speed of the tail root.
    const rootX = sp.x, rootY = sp.y, rootRx = sp.ty, rootRy = -sp.tx
    if (dt > 0) {
      const h = Math.min(dt, 1 / 30)
      if (hasCut) {
        const lateral = ((rootX - cutX) * rootRx + (rootY - cutY) * rootRy) / (h * L)
        const w = Math.PI * 2 * T.tailHz
        const target = Math.max(-T.tailMax, Math.min(T.tailMax, -lateral * T.tailGain))
        tailRate += (w * w * (target - tailBend) - 2 * T.tailDamping * w * tailRate) * h
        tailBend += tailRate * h
        omega += (wrap(pose.heading - lastHeading) / h - omega) * (1 - Math.exp(-h * 6))
      }
      cutX = rootX; cutY = rootY; hasCut = true; lastHeading = pose.heading
      bendSmooth += (bend - bendSmooth) * (1 - Math.exp(-h * 5))
      const steer = Math.max(-1, Math.min(1, omega / 1.4)) * T.steerFin
      // Engine fin angles: about 0.1 at burst, 0.15 to 0.33 at cruise, 0.5 to 1.1 sculling at a hover.
      const open = (a: number): number => smooth(T.finShut, T.finOpen, a)
      const left = Math.max(0, Math.min(1, open(pose.finL) - steer)), right = Math.max(0, Math.min(1, open(pose.finR) + steer))
      const kp = 1 - Math.exp(-h / T.pelvicLag), kt = 1 - Math.exp(-h / T.tipLag)
      finFast[2] = left; finFast[3] = right
      // Pelvic fins trail the opposite pectoral.
      finFast[0] += (right - finFast[0]) * kp; finFast[1] += (left - finFast[1]) * kp
      for (let f = 0; f < 4; f++) finSlow[f] += (finFast[f] - finSlow[f]) * kt
    }

    // Tail fan: every ray is the spine's tail turned by its own angle, so rays never cross.
    const turn = Math.max(-1.2, Math.min(1.2, bendSmooth))
    const spreadR = 1 + (turn > 0 ? T.spreadOut : T.spreadIn) * turn
    const spreadL = 1 - (turn < 0 ? T.spreadOut : T.spreadIn) * turn
    for (let k = 1; k <= K; k++) {
      const r = k * dr, f = r / (SEND - S1)
      spine(Math.min(1, S1 + r - dr * 0.5))
      const tx = sp.tx, ty = sp.ty, rx = sp.ty, ry = -sp.tx
      const flex = tailBend * Math.pow(f, 1.4)
      for (let c = 0; c < C; c++) {
        const psi = rayPsi[c], edge = Math.abs(psi) / rig.tailFan
        const a = psi * (psi < 0 ? spreadL : spreadR) + flex * (1 + 0.7 * edge)
          + T.tailRipple * f * (Math.sin(time * 1.3 - f * 4.2 + c * 0.5) + 0.6 * Math.sin(time * 2.17 - f * 6.1 - c * 0.83))
        const ca = Math.cos(a), sa = Math.sin(a), v = ((R + k - 1) * C + c) * 2
        position[v] = position[v - C * 2] + (tx * ca + rx * sa) * dr * L
        position[v + 1] = position[v - C * 2 + 1] + (ty * ca + ry * sa) * dr * L
      }
    }
    const tipRow = (R + K - 3) * C * 2
    tips[0] = position[tipRow + 3 * 2]; tips[1] = position[tipRow + 3 * 2 + 1]
    tips[2] = position[tipRow + (C >> 1) * 2]; tips[3] = position[tipRow + (C >> 1) * 2 + 1]
    tips[4] = position[tipRow + (C - 4) * 2]; tips[5] = position[tipRow + (C - 4) * 2 + 1]

    // Fins: rooted as painted, folding toward the pivot ray further out, tips behind the roots.
    for (let f = 0; f < 4; f++) {
      const { spec, side, tuck } = fins[f]
      spine(spec.apex[0])
      const tx = sp.tx, ty = sp.ty, rx = sp.ty * side, ry = -sp.tx * side
      const ax = sp.x + rx * spec.apex[1] * L, ay = sp.y + ry * spec.apex[1] * L
      const step = spec.reach / FS
      for (let i = 0; i < FR; i++) {
        const psi = spec.rays[0] + (spec.rays[1] - spec.rays[0]) * i / (FR - 1)
        let v = (finBase(f) + i * (FS + 1)) * 2
        position[v] = ax; position[v + 1] = ay
        for (let k = 1; k <= FS; k++) {
          const r = (k - 0.5) * step, far = r / spec.reach
          const openness = finFast[f] + (finSlow[f] - finFast[f]) * smooth(0.25, 1, far)
          const folded = spec.pivot + (psi - spec.pivot) * (tuck + (1 - tuck) * openness)
          const a = psi + (folded - psi) * smooth(T.rootFrom, T.rootTo, r)
            + T.finRipple * far * far * (Math.sin(time * 1.7 + i * 0.55 - far * 3.2 + f * 1.9) + 0.5 * Math.sin(time * 2.9 - i * 0.4 - far * 5.1 + f))
          const ca = Math.cos(a), sa = Math.sin(a)
          v += 2
          position[v] = position[v - 2] + (tx * ca + rx * sa) * step * L
          position[v + 1] = position[v - 1] + (ty * ca + ry * sa) * step * L
        }
      }
    }
  }

  return { position, attributes, indices, tips, center, update, reset, spine: (): Float32Array => shaped }
}

/** The mesh object the renderer uploads. */
export type KoiMesh = ReturnType<typeof createKoiMesh>
