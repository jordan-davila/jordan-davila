/** What the opening, the page transitions and the ink stage share. One page, one opening. */
export const preload = {
  /** off: not running. load: the page's character is being written large. release: it is on its way to its place and the page's own ink writes itself. */
  phase: 'off' as 'off' | 'load' | 'release',
  /** While true the first screen's paintings, washes and reveals wait at 0. Type is never held: the header and every plate with `reveal="none"` show at once. */
  hold: false,
  /** The opening's own plate, and whether the stage can draw it: written by the running stage every frame of `load`. */
  mark: null as Element | null,
  ready: false,
  /** Plates kept blank, or drawn whole at once, whatever else holds: the character's landing place and the night ground under the flood. */
  blank: new Set<Element>(),
  whole: new Set<Element>(),
  /** The page transition: `soak` washes the page's plates into the paper (0..1), `wait` keeps them at 0 until the new page arrives and then lets them write themselves in. The header's plates are left alone. */
  turn: { soak: 0, wait: false },
}

/** The opening, in seconds. The page is there from the first paint, so these only pace the ink. */
export const PRELOAD_TUNING = {
  everyLoad: false,
  // Counted from the first paint: a character that is not in by then is not written, and the page's own reveals run.
  wait: 1.2,
  // The brush, the seal after the last stroke, and the character's way to its place, counted from the seal.
  draw: 0.85, sealAt: 0, seal: 0.2, travelAt: 0.16, travel: 0.68,
  // A character without a place on the screen, or one the visitor interrupts, soaks into the paper.
  soak: 0.5, cut: 0.3,
}
