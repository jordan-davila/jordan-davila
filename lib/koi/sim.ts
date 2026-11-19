/* eslint-disable prefer-const -- copied from builds/_koi/sim.ts, kept line for line */
import { KOI_TUNING as T } from './tuning'

// A point in CSS pixels.
export type Vec = { x: number; y: number }
// Speeds are body lengths per second.
export type KoiConfig = { length: number; segments: number; idleSpeed: number; cruiseSpeed: number; burstSpeed: number; seed: number }
// Input coordinates share one page-space reference frame.
export type KoiInput = { dt: number; target: Vec; loiter: number; view: { x: number; y: number; w: number; h: number }; pointer: { x: number; y: number; vx: number; vy: number } | null; pellets: { id: number; x: number; y: number }[]; obstacles: { x: number; y: number; r: number }[]; calm: boolean; rest?: { heading: number; hold: number; calm?: boolean } | null; straighten?: number; drive?: KoiDrive | null; cap?: number }
// A head moved from outside (path mode): place, heading, speed in px/s, how calm the fins and tail are (0 to 1), and an optional guide the body relaxes toward (chain positions, at `pull` per second).
export type KoiDrive = { x: number; y: number; heading: number; speed: number; calm: number; guide?: Float32Array | null; pull?: number }
// Event objects are pooled and valid until the next step.
export type KoiEvent = { type: 'eat'; id: number; x: number; y: number } | { type: 'dart' | 'reenter'; x: number; y: number } | { type: 'beat'; x: number; y: number; strength: number }
// Stable arrays and mutable state are owned by the simulation.
export type KoiState = { points: Float32Array; chain: Float32Array; heading: number; speed: number; phase: number; beat: number; bend: number; finL: number; finR: number; mode: 'loiter' | 'travel' | 'seek' | 'dart' | 'gulp' | 'curious' | 'ride'; resting: boolean; steps: number; events: KoiEvent[] }
const TAU = Math.PI * 2
// Longest integration step: a frame is split into equal steps no longer than this, so motion follows the real frame time.
const H = 1 / 60
const clamp = (x: number, a: number, b: number): number => Math.max(a, Math.min(b, x))
const wrap = (x: number): number => Math.atan2(Math.sin(x), Math.cos(x))
// Suggested top-down silhouette half-width divided by body length.
export function bodyHalfWidth(s: number): number {
  s = clamp(s, 0, 1)
  return s < 0.8 ? 0.025 + 0.085 * Math.sin(Math.PI * Math.pow(s / 0.8, 0.65)) : 0.025 + 0.075 * Math.sin((s - 0.8) / 0.2 * Math.PI / 2)
}
// Construct a deterministic, fixed-step swimmer without renderer dependencies.
export function createKoi(config: Partial<KoiConfig>, start: Vec, heading: number): { step(input: KoiInput): KoiState; place(x: number, y: number, heading: number): void; setLength(px: number): void; scatter(): void; readonly state: KoiState } {
  let length = config.length ?? 520
  const n = config.segments ?? 20
  const idle = config.idleSpeed ?? T.idleSpeed, cruise = config.cruiseSpeed ?? Math.max(idle, T.cruiseSpeed), burst = config.burstSpeed ?? Math.max(cruise, T.burstSpeed)
  if (!(length > 0) || !Number.isFinite(length) || !Number.isInteger(n) || n < 2 || n > 256 || !Number.isFinite(idle + cruise + burst) || idle <= 0 || cruise < idle || burst < cruise) throw new RangeError('Invalid koi configuration')
  let seed = (config.seed ?? 1) >>> 0
  function random(): number { seed += 0x6D2B79F5; let t = seed; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296 }
  const state: KoiState = { points: new Float32Array(2 * (n + 1)), chain: new Float32Array(2 * (n + 1)), heading, speed: idle * length, phase: 0, beat: 0.5, bend: 0, finL: 0, finR: 0, mode: 'loiter', resting: false, steps: 0, events: [] }
  const pool: { type: 'eat' | 'dart' | 'reenter' | 'beat'; id: number; x: number; y: number; strength: number }[] = []
  for (let i = 0; i < 32; i++) pool.push({ type: 'beat', id: 0, x: 0, y: 0, strength: 0 })
  for (let i = 0; i < 32; i++) state.events.push(pool[i] as KoiEvent)
  state.events.length = 0
  let x = start.x, y = start.y, omega = 0, time = 0, cooldown = 0, dart = 0, gulp = 0, still = 0
  let dartHeading = heading, noisePhase = random() * TAU, activity = 2 + random() * 4, lastEat = NaN
  let idleMode: 'hover' | 'drift' | 'glide' | 'turn' = 'hover'
  let idleVelocity = 0.025, idleHeading = heading, turnSide = 1, turnRemaining = 0
  let travelling = false, homeX = start.x, homeY = start.y, finPhase = 0
  let lastTX = start.x, lastTY = start.y
  function emit(type: 'eat' | 'dart' | 'reenter' | 'beat', ex: number, ey: number, id = 0): void { const e = pool[state.events.length]; if (!e) return; e.type = type; e.x = ex; e.y = ey; e.id = id; e.strength = state.beat; state.events.push(e as KoiEvent) }
  function place(px: number, py: number, angle: number): void {
    x = px; y = py; state.heading = angle; omega = 0
    for (let i = 0; i <= n; i++) { state.chain[i * 2] = state.points[i * 2] = x - Math.cos(angle) * length * i / n; state.chain[i * 2 + 1] = state.points[i * 2 + 1] = y - Math.sin(angle) * length * i / n }
  }
  function setLength(px: number): void { if (!(px > 0) || !Number.isFinite(px)) throw new RangeError('Invalid length'); const k = px / length; state.speed *= k; length = px; for (let i = 1; i <= n; i++) { state.chain[i * 2] = x + (state.chain[i * 2] - x) * k; state.chain[i * 2 + 1] = y + (state.chain[i * 2 + 1] - y) * k; state.points[i * 2] = x + (state.points[i * 2] - x) * k; state.points[i * 2 + 1] = y + (state.points[i * 2 + 1] - y) * k } }
  place(x, y, heading)
  function step(input: KoiInput): KoiState {
    const idle = config.idleSpeed ?? T.idleSpeed, cruise = config.cruiseSpeed ?? Math.max(idle, T.cruiseSpeed), burst = config.burstSpeed ?? Math.max(cruise, T.burstSpeed)
    state.events.length = 0
    const total = Number.isFinite(input.dt) ? clamp(input.dt, 0, 0.1) : 0
    const steps = total > 0 ? Math.max(1, Math.ceil(total / H - 0.25)) : 0, H_ = total / Math.max(1, steps)
    state.steps = steps
    const drive = input.drive, fromX = x, fromY = y, fromHeading = state.heading
    for (let tick = 0; tick < steps; tick++) {
      const H = H_
      time += H; cooldown -= H; dart -= H; gulp -= H; activity -= H
      if (drive) {
        // Driven: the head is where the caller says (spread over the steps), the body, wave and fins follow.
        const f = (tick + 1) / steps, was = state.heading, previousSpeed = state.speed
        x = fromX + (drive.x - fromX) * f; y = fromY + (drive.y - fromY) * f
        state.heading = fromHeading + wrap(drive.heading - fromHeading) * f
        omega = wrap(state.heading - was) / H
        state.speed = drive.speed
        state.mode = 'ride'; state.resting = false
        homeX = lastTX = input.target.x; homeY = lastTY = input.target.y; travelling = false; idleMode = 'hover'
        state.chain[0] = x; state.chain[1] = y
        let previousAngle = state.heading, curvature = 0
        for (let i = 1; i <= n; i++) { const k = i * 2; let a = Math.atan2(state.chain[k - 1] - state.chain[k + 1], state.chain[k - 2] - state.chain[k]); const delta = clamp(wrap(a - previousAngle), -0.28, 0.28); a = previousAngle + delta; curvature -= delta; state.chain[k] = state.chain[k - 2] - Math.cos(a) * length / n; state.chain[k + 1] = state.chain[k - 1] - Math.sin(a) * length / n; previousAngle = a }
        if (drive.guide && drive.pull) {
          // The body relaxes toward its guide (the path behind the head), then its links are set back to length from the head.
          const g = drive.guide, k = 1 - Math.exp(-H * drive.pull)
          for (let i = 1; i <= n; i++) { state.chain[i * 2] += (g[i * 2] - state.chain[i * 2]) * k; state.chain[i * 2 + 1] += (g[i * 2 + 1] - state.chain[i * 2 + 1]) * k }
          for (let i = 1; i <= n; i++) { const dx = state.chain[i * 2] - state.chain[i * 2 - 2], dy = state.chain[i * 2 + 1] - state.chain[i * 2 - 1], d = Math.hypot(dx, dy) || 1; state.chain[i * 2] = state.chain[i * 2 - 2] + dx / d * length / n; state.chain[i * 2 + 1] = state.chain[i * 2 - 1] + dy / d * length / n }
        }
        state.bend = curvature / length
        const bl = state.speed / length, moving = clamp((bl - 0.04) / 0.3, 0, 1), calm = clamp(drive.calm, 0, 1)
        const frequency = T.frequency * (1 - 0.3 * calm * (1 - moving)) + T.frequencyGain * clamp(state.speed / (burst * length), 0, 1)
        const oldPhase = state.phase; state.phase += TAU * frequency * H
        const hover = (T.beatFloor + 0.05 * Math.sin(time * 2.3)) * (1 - 0.4 * calm), swim = clamp(0.3 + bl * 0.35 + Math.abs(state.speed - previousSpeed) / (H * length) * 0.04, 0, 1)
        const amplitude = hover + (Math.max(hover, swim) - hover) * moving * moving * (3 - 2 * moving)
        state.beat += (amplitude - state.beat) * (1 - Math.exp(-5 * H))
        for (let i = 0; i <= n; i++) { const k = i * 2, a = i === 0 ? state.heading : Math.atan2(state.chain[k - 1] - state.chain[k + 1], state.chain[k - 2] - state.chain[k]); const s = i / n, wave = length * T.waveAmplitude * s * s * state.beat * Math.sin(state.phase - TAU * s / T.wavelength); state.points[k] = state.chain[k] - Math.sin(a) * wave; state.points[k + 1] = state.chain[k + 1] + Math.cos(a) * wave }
        const spread = 1 + (clamp(1 - bl, 0.12, 1) - 1) * moving; finPhase += (T.scullSpeed + (1.5 - T.scullSpeed) * 0.6 * calm * (1 - moving)) * H; state.finL = T.finSpread * spread * (0.8 + 0.3 * Math.sin(finPhase)); state.finR = T.finSpread * spread * (0.8 - 0.3 * Math.sin(finPhase))
        if (Math.floor((oldPhase - Math.PI / 2) / Math.PI) !== Math.floor((state.phase - Math.PI / 2) / Math.PI) && state.beat > 0.1) emit('beat', state.points[n * 2], state.points[n * 2 + 1])
        continue
      }
      const v = input.view, tx = input.target.x, ty = input.target.y
      const inside = tx >= v.x && tx <= v.x + v.w && ty >= v.y && ty <= v.y + v.h
      let allOutside = true
      for (let i = 0; i <= n; i++) { const px = state.points[2 * i], py = state.points[2 * i + 1]; if (px >= v.x - 2 * length && px <= v.x + v.w + 2 * length && py >= v.y - 2 * length && py <= v.y + v.h + 2 * length) allOutside = false }
      if (inside && allOutside) { const dx = x - tx, dy = y - ty; const scale = Math.min(dx > 0 ? (v.x + v.w - tx + 0.05 * length) / dx : dx < 0 ? (v.x - tx - 0.05 * length) / dx : Infinity, dy > 0 ? (v.y + v.h - ty + 0.05 * length) / dy : dy < 0 ? (v.y - ty - 0.05 * length) / dy : Infinity); place(tx + dx * scale, ty + dy * scale, Math.atan2(-dy, -dx)); emit('reenter', x, y) }
      const p = input.pointer
      const pd = p ? Math.hypot(p.x - x, p.y - y) : Infinity
      if (!input.calm && T.dart && p && pd < 0.9 * length && Math.hypot(p.vx, p.vy) > T.startleSpeed && cooldown <= 0) { const away = Math.atan2(y - p.y, x - p.x); let turn = wrap(away - state.heading); if (Math.abs(turn) < 1.3) turn = (turn < 0 ? -1 : 1) * 1.6; dartHeading = state.heading + clamp(turn, -1.745, 1.745); dart = 0.9; cooldown = T.cooldown; emit('dart', x, y) }
      if (!input.calm && p && pd < 2 * length && Math.hypot(p.vx, p.vy) < 30 && Math.hypot(tx - lastTX, ty - lastTY) < 0.05 * length) still += H; else still = 0
      lastTX = tx; lastTY = ty
      let gx = tx, gy = ty, desired = idle * length, goalDistance = Math.hypot(tx - x, ty - y)
      if (Math.hypot(tx - homeX, ty - homeY) > 0.01 * length) { travelling = goalDistance > input.loiter; homeX = tx; homeY = ty }
      if (goalDistance < input.loiter) travelling = false
      if (goalDistance > (input.rest ? input.rest.hold : input.loiter + 0.6 * length) || state.mode === 'dart' || state.mode === 'seek') travelling = true
      let pellet = -1, nearest = Infinity
      for (let i = 0; i < input.pellets.length; i++) { const q = input.pellets[i]; if (q.id === lastEat || q.x < v.x || q.x > v.x + v.w || q.y < v.y || q.y > v.y + v.h) continue; const d = Math.hypot(q.x - x, q.y - y); if (d < nearest) { nearest = d; pellet = i } }
      state.mode = 'loiter'
      let resting = false, slipX = 0, slipY = 0
      if (dart > 0 && !input.calm) { state.mode = 'dart'; desired = length * (idle + (burst - idle) * dart / 0.9); gx = x + Math.cos(dartHeading) * length; gy = y + Math.sin(dartHeading) * length }
      else if (gulp > 0) { state.mode = 'gulp'; desired = idle * length * 0.4; gx = x + Math.cos(state.heading) * length; gy = y + Math.sin(state.heading) * length }
      else if (pellet >= 0) { const q = input.pellets[pellet]; state.mode = 'seek'; gx = q.x; gy = q.y; desired = length * Math.min(T.seekSpeed, Math.max(0.12, nearest / length * 2)) * (0.35 + 0.65 * Math.max(0, Math.cos(wrap(Math.atan2(q.y - y, q.x - x) - state.heading)))); if (nearest <= 0.06 * length) { emit('eat', q.x, q.y, q.id); lastEat = q.id; gulp = 0.35; state.mode = 'gulp' } }
      else if (T.curiosity && still >= T.curiosityDelay && p) { state.mode = 'curious'; const a = Math.atan2(y - p.y, x - p.x); gx = p.x + Math.cos(a) * length * 0.5; gy = p.y + Math.sin(a) * length * 0.5; desired = Math.min(cruise * length, Math.max(0.02 * length, (pd - 0.5 * length) * 2)); }
      else if (travelling && goalDistance > Math.max(input.loiter, 0.12 * length)) { state.mode = 'travel'; desired = Math.min(burst * length, Math.max(cruise * length, goalDistance / 1.25)); desired = Math.min(desired, Math.max(idle * length, (goalDistance - input.loiter * 0.55) * 2)); if (input.cap) desired = Math.min(desired, input.cap * length) }
      else if (input.rest) {
        // Settled at a spot: creep up to the target, slip sideways and back onto it, face the rest heading and breathe.
        resting = true; idleMode = 'hover'
        const ex = tx - x, ey = ty - y, ch = Math.cos(state.heading), sh = Math.sin(state.heading), ahead = ex * ch + ey * sh
        desired = clamp(ahead * 1.4, 0.004 * length, 0.16 * length)
        const face = wrap(input.rest.heading - state.heading), sway = (0.07 * Math.sin(time * 0.55 + noisePhase) + 0.03 * Math.sin(time * 1.27 + noisePhase * 2.3)) * (input.rest.calm ? 0.35 : 1)
        idleHeading = state.heading + clamp(ahead > 0.1 * length ? 0.6 * wrap(Math.atan2(ey, ex) - state.heading) + 0.4 * face : face + sway, -0.9, 0.9)
        gx = x + Math.cos(idleHeading) * length; gy = y + Math.sin(idleHeading) * length
        const lx = ex - ch * Math.max(0, ahead), ly = ey - sh * Math.max(0, ahead), slip = Math.hypot(lx, ly), cap = Math.min(slip * 0.7, 0.028 * length)
        if (slip > 0) { slipX = lx / slip * cap; slipY = ly / slip * cap }
      }
      else {
        const small = input.loiter < 0.4 * length
        if (activity <= 0 && idleMode !== 'turn') {
          const choice = random()
          if (idleMode === 'drift' && choice < 0.3) { idleMode = 'glide'; activity = 1 + random() }
          else if (idleMode !== 'hover' && choice < (small ? 0.85 : 0.75)) { idleMode = 'hover'; activity = 2 + random() * 4; idleVelocity = 0.01 + random() * 0.03 }
          else { idleMode = 'drift'; activity = 3 + random() * 5; idleVelocity = small ? 0.055 + random() * 0.035 : 0.10 + random() * 0.08 }
        }
        const homeAngle = Math.atan2(ty - y, tx - x), error = wrap(homeAngle - state.heading)
        if (idleMode !== 'turn' && goalDistance > input.loiter * 0.75 && Math.abs(error) > 1.5) { idleMode = 'turn'; turnSide = error < 0 ? -1 : 1; turnRemaining = Math.abs(error); activity = 3 }
        let rate = Math.sin(time * 1.05 + noisePhase + 0.35 * Math.sin(time * 0.37)) * (idleMode === 'hover' ? 0.12 : idleVelocity / 0.9)
        const pull = clamp((goalDistance - input.loiter * 0.5) / Math.max(input.loiter * 0.5, 1), 0, 1)
        if (idleMode === 'turn') {
          desired = length * (small ? 0.035 : 0.065)
          rate = turnSide * 0.48
          turnRemaining -= Math.abs(rate) * H
          if (turnRemaining <= 0 || Math.abs(error) < 0.25) { idleMode = 'hover'; activity = 2 + random() * 3; idleVelocity = 0.02 + random() * 0.02 }
        } else {
          desired = length * idleVelocity
          if (idleMode === 'glide') desired = Math.max(length * 0.015, state.speed * Math.exp(-T.glideDecay * H))
          if (idleMode === 'hover') rate += clamp(error, -1, 1) * pull * 0.10
          else rate *= 1 + 0.65 * pull * Math.sign(rate) * Math.sign(error)
        }
        if (input.calm) { desired *= 0.7; rate *= 0.7 }
        idleHeading = state.heading + rate * 0.22
        gx = x + Math.cos(idleHeading) * length; gy = y + Math.sin(idleHeading) * length
      }
      if (state.mode === 'loiter' && idle !== 0.16) desired *= idle / 0.16
      if (input.calm) desired = Math.min(desired, 0.3 * length)
      let angle = Math.atan2(gy - y, gx - x)
      state.resting = resting
      if (!resting && (state.mode === 'loiter' || state.mode === 'travel')) {
        let sx = Math.cos(angle), sy = Math.sin(angle)
        if (inside) { const margin = length * 0.45; sx += Math.max(0, (v.x + margin - x) / margin) - Math.max(0, (x - (v.x + v.w - margin)) / margin); sy += Math.max(0, (v.y + margin - y) / margin) - Math.max(0, (y - (v.y + v.h - margin)) / margin) }
        for (let i = 0; i < input.obstacles.length; i++) { const o = input.obstacles[i], dx = x - o.x, dy = y - o.y, d = Math.hypot(dx, dy), reach = o.r + length * 0.35; if (d < reach && d > 0) { const weight = (reach - d) / reach * 2; sx += dx / d * weight; sy += dy / d * weight } }
        angle = Math.atan2(sy, sx)
      }
      const previousSpeed = state.speed
      state.speed += clamp(desired - state.speed, -length * T.acceleration * H, length * (state.mode === 'dart' ? T.dartAcceleration : T.acceleration) * H)
      const speedFraction = clamp((state.speed / length - idle) / Math.max(0.001, cruise - idle), 0, 1)
      const radius = T.restRadius + T.cruiseRadiusGain * speedFraction * speedFraction * (3 - 2 * speedFraction)
      const turnLimit = state.speed / (length * (state.mode === 'dart' ? 0.08 : radius))
      const response = state.mode === 'dart' ? 24 : T.response
      omega += (response * response * wrap(angle - state.heading) - 2 * response * omega) * H
      const steeringLimit = resting ? clamp(turnLimit * 0.70, 0.1, 0.3) : state.mode === 'loiter' ? Math.min(turnLimit * 0.70, idleMode === 'hover' ? 0.26 : Infinity) : turnLimit
      omega = clamp(omega, -steeringLimit, steeringLimit); state.heading += omega * H
      x += (Math.cos(state.heading) * state.speed + slipX) * H; y += (Math.sin(state.heading) * state.speed + slipY) * H
      let beforeX = state.chain[0], beforeY = state.chain[1]
      state.chain[0] = x; state.chain[1] = y
      let previousAngle = state.heading, curvature = 0
      // Travelling, each point follows the one ahead like a rope. Resting or gliding in, the body keeps its own shape and straightens behind the head.
      const stiff = resting ? 0.006 : state.mode === 'travel' ? 0.011 * clamp(input.straighten ?? 0, 0, 1) : 0
      for (let i = 1; i <= n; i++) { const k = i * 2, wasX = state.chain[k], wasY = state.chain[k + 1]; let a = stiff > 0 ? state.heading + wrap(Math.atan2(beforeY - wasY, beforeX - wasX) - state.heading) * (1 - stiff) : Math.atan2(state.chain[k - 1] - wasY, state.chain[k - 2] - wasX); beforeX = wasX; beforeY = wasY; const delta = clamp(wrap(a - previousAngle), -0.28, 0.28); a = previousAngle + delta; curvature -= delta; state.chain[k] = state.chain[k - 2] - Math.cos(a) * length / n; state.chain[k + 1] = state.chain[k - 1] - Math.sin(a) * length / n; previousAngle = a }
      state.bend = curvature / length
      const frequency = T.frequency + T.frequencyGain * clamp(state.speed / (burst * length), 0, 1)
      const oldPhase = state.phase; state.phase += TAU * frequency * H
      const amplitude = state.mode === 'loiter' && idleMode === 'glide' ? 0 : state.mode === 'loiter' && idleMode === 'hover' ? (T.beatFloor + 0.05 * Math.sin(time * 2.3)) * (resting && input.rest?.calm ? 0.6 : 1) : clamp(0.3 + state.speed / length * 0.35 + Math.abs(state.speed - previousSpeed) / (H * length) * 0.12, 0, 1)
      state.beat += (amplitude - state.beat) * (1 - Math.exp(-5 * H))
      for (let i = 0; i <= n; i++) { const k = i * 2, a = i === 0 ? state.heading : Math.atan2(state.chain[k - 1] - state.chain[k + 1], state.chain[k - 2] - state.chain[k]); const s = i / n, wave = length * T.waveAmplitude * s * s * state.beat * Math.sin(state.phase - TAU * s / T.wavelength); state.points[k] = state.chain[k] - Math.sin(a) * wave; state.points[k + 1] = state.chain[k + 1] + Math.cos(a) * wave }
      const spread = state.mode === 'loiter' && idleMode === 'hover' ? 1 : clamp(1 - state.speed / length, 0.12, 1); finPhase += (resting && input.rest?.calm ? 1.5 : T.scullSpeed) * H; state.finL = T.finSpread * spread * (0.8 + 0.3 * Math.sin(finPhase)); state.finR = T.finSpread * spread * (0.8 - 0.3 * Math.sin(finPhase))
      if (Math.floor((oldPhase - Math.PI / 2) / Math.PI) !== Math.floor((state.phase - Math.PI / 2) / Math.PI) && state.beat > 0.1) emit('beat', state.points[n * 2], state.points[n * 2 + 1])
    }
    return state
  }
  return { step, place, setLength, state, scatter() { dartHeading = state.heading + 1.6; dart = 0.9; cooldown = T.cooldown } }
}
