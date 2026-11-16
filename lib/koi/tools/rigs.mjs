// Authored measurements per rig painting. Lengths are fractions of the body length (nose to tail tip), s runs from
// the nose (0) to the tail tip (1), l is the distance from the spine, angles are radians from the tailward axis
// toward the outside. Measure a new painting with measure-rig.mjs, then add it here.
export const RIGS = {
  'koi-d': {
    source: '../../archive/catalog/version-24/art/koi/koi-rig-d.png',
    spineX: 510,
    smallLongSide: 1062,
    gamma: 0.92,
    // Body half-width against s, read from rows without fins and from the fin-root crops.
    profile: [
      [0, 0.016, 0.04, 0.063, 0.079, 0.095, 0.126, 0.158, 0.189, 0.25, 0.3, 0.347, 0.394, 0.426, 0.451, 0.484, 0.517, 0.55, 0.583, 0.615, 0.648, 0.672, 0.694, 0.71, 0.726, 0.742, 0.757, 0.773, 0.789, 0.8],
      [0.008, 0.031, 0.05, 0.059, 0.069, 0.076, 0.079, 0.088, 0.095, 0.096, 0.096, 0.094, 0.089, 0.084, 0.081, 0.068, 0.06, 0.052, 0.041, 0.034, 0.028, 0.03, 0.05, 0.072, 0.088, 0.102, 0.114, 0.124, 0.138, 0.16],
    ],
    ownMargin: 0.004,
    // The barbels reach wider than the head and belong to the body.
    barbelEnd: 0.058, barbelHalf: 0.1,
    // Paper fill under fins and tail, relative to the body's 1.
    finFill: 0.5,
    // Pectoral fin pixels sit ahead of this s, pelvic fin pixels behind it.
    finSplit: 0.425,
    // Where the body strip hands over to the tail fan, the strip half-width there, and the fan half-angle.
    tailCut: 0.672, tailHalf: 0.046, tailFan: 0.75, tailOpen: 0.8,
    fins: {
      // apex [s, l], painted ray range [from, to], reach, fold pivot ray, the painted leading ray.
      pectoral: { apex: [0.221, 0.082], rays: [0.1, 2.45], reach: 0.285, pivot: 0.12, lead: 1.67 },
      pelvic: { apex: [0.4545, 0.0745], rays: [0.14, 1.5], reach: 0.288, pivot: 0.2, lead: 1.2 },
    },
  },
}
