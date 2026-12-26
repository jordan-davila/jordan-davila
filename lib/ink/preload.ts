/** What the preloader, the page transitions and the ink stage share. One page, one preloader. */
export const preload = {
  /** off: not running. load: the brush follows the loading. koi: the koi is on its way to the dot (the ensō only). release: the page is arriving. */
  phase: 'off' as 'off' | 'load' | 'koi' | 'release',
  /** While true every plate but the preloader's waits at 0 and no load reveal starts. */
  hold: false,
  /** The preloader's own plate, and the viewport position of its dot with the moment it landed (performance.now). Set by the preloader. */
  mark: null as Element | null,
  dot: null as { x: number; y: number; born: number } | null,
  /** Written by the running stage every frame: frames drawn, whether the preloader's plate and the koi's textures are in, and the plates on screen. */
  stage: { frames: 0, mark: false, koi: false, ready: 0, total: 0 },
  /** Called by the stage at the frame the koi eats the dot. */
  onBite: null as (() => void) | null,
  /** Plates kept blank, or drawn whole at once, whatever else holds: the character's landing place and the night ground under the flood. */
  blank: new Set<Element>(),
  whole: new Set<Element>(),
  /** The page transition: `soak` washes the page's plates into the paper (0..1), `wait` keeps them at 0 until the new page arrives and then lets them write themselves in. The header's plates are left alone. */
  turn: { soak: 0, wait: false },
}

/** The preloader, in seconds of drawn time (the clock stops while the tab is hidden). */
export const PRELOAD_TUNING = {
  // `stroke` writes the page's own character, `enso` brushes a circle round a dot that the koi then eats.
  everyLoad: false, name: true, label: true, variant: 'stroke' as 'enso' | 'stroke',
  // The dot lands, then the brush touches down.
  dotAt: 0.1,
  ensoAt: 0.38,
  // The fastest the whole plate is brushed, so the loading never ends before about 1.4 s.
  draw: 1.02,
  // Earliest the koi may enter once everything is in.
  koiAt: 0.5,
  // Loading that is still going `wait` seconds after the first paint, or at `cap`, is treated as done. From `wait` on the brush and the seal go `hurry` times as fast, and without a stage the page is simply shown. Whatever happens the page is released by `hold`.
  wait: 3.5,
  hurry: 1.7,
  cap: 3.1,
  hold: 5,
  // The longest the page waits for the koi's bite once it is on its way.
  bite: 3.4,
  // The ensō soaks away, the page arrives, and the preloader is taken down.
  soak: 0.6,
  out: 1.1,
}

/** The stroke preloader, in seconds: the seal is pressed after the last stroke, the character travels to its place, the preloader is taken down after it lands. */
export const STROKE_TUNING = { sealAt: 0.18, seal: 0.24, travelAt: 0.38, travel: 0.9, soak: 0.6, out: 0.35 }
