// A hanging scroll's bent centreline, shared by the ink stage (the paper) and the DOM (its bottom rod) so both draw the same curve.

/** Segments of the centreline: knots at s = k / BEND_SEGMENTS down the paper, from the top rod (k = 0) to the bottom. */
export const BEND_SEGMENTS = 8

/** Knots of the centreline from the tangent angles at k = 1..BEND_SEGMENTS (radians, 0 hangs straight, positive turns clockwise); the top knot is square to the rod. Four floats per knot: x and y in paper lengths from the top centre, the angle, and a shade. */
export function bendKnots(angles: ArrayLike<number>, shades: ArrayLike<number> | null, out: Float32Array = new Float32Array(4 * (BEND_SEGMENTS + 1))): Float32Array {
  const ds = 1 / BEND_SEGMENTS
  let x = 0, y = 0, a = 0
  out[0] = 0; out[1] = 0; out[2] = 0; out[3] = shades ? shades[0] : 0
  for (let k = 1; k <= BEND_SEGMENTS; k++) {
    const b = angles[k - 1] ?? 0, m = (a + b) / 2
    // Simpson's rule along a segment whose angle runs linearly from a to b.
    x += (-Math.sin(a) - 4 * Math.sin(m) - Math.sin(b)) * ds / 6
    y += (Math.cos(a) + 4 * Math.cos(m) + Math.cos(b)) * ds / 6
    out[4 * k] = x; out[4 * k + 1] = y; out[4 * k + 2] = b; out[4 * k + 3] = shades ? shades[k] ?? 0 : 0
    a = b
  }
  return out
}

/** A point of the centreline at s (0 at the rod, 1 at the bottom): the cubic Hermite between knots the shader uses, and the angle there. */
export function bendAt(knots: Float32Array, s: number, out: { x: number; y: number; angle: number }): { x: number; y: number; angle: number } {
  const f = Math.min(BEND_SEGMENTS, Math.max(0, s * BEND_SEGMENTS)), k = Math.min(BEND_SEGMENTS - 1, Math.floor(f)), t = f - k
  const i = 4 * k, j = i + 4, ds = 1 / BEND_SEGMENTS
  const t2 = t * t, t3 = t2 * t, h00 = 2 * t3 - 3 * t2 + 1, h10 = t3 - 2 * t2 + t, h01 = -2 * t3 + 3 * t2, h11 = t3 - t2
  out.x = h00 * knots[i] + h10 * -Math.sin(knots[i + 2]) * ds + h01 * knots[j] + h11 * -Math.sin(knots[j + 2]) * ds
  out.y = h00 * knots[i + 1] + h10 * Math.cos(knots[i + 2]) * ds + h01 * knots[j + 1] + h11 * Math.cos(knots[j + 2]) * ds
  out.angle = knots[i + 2] + (knots[j + 2] - knots[i + 2]) * t
  return out
}
