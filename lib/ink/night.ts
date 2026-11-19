/** Live flood and tone controls, shared by the plate renderer and DOM tone boundary. */
export const NIGHT_TUNING = {
  desktopFrom: 1.15, desktopTo: 0.72, phoneFrom: 1.15, phoneTo: 0.78,
  clearance: 0.12, inset: 170, stars: 1, brightness: 1, color: '#0e0e0f',
  // How far behind the ink edge text turns white, as a share of the paper's worst-case noise: 0 at the edge, 1 never early.
  noise: 0,
}
