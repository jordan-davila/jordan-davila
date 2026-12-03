/** What the preloader and the ink stage share while the first drop plays. One page, one preloader. */
export const preload = {
  /** off: not running. load: the dot is down and the ensō follows the loading. koi: the koi is on its way to the dot. release: the bite happened and the page is arriving. */
  phase: 'off' as 'off' | 'load' | 'koi' | 'release',
  /** While true every plate but the preloader's waits at 0 and no load reveal starts. */
  hold: false,
  /** Viewport position of the dot and when it landed (performance.now), set by the preloader. */
  dot: null as { x: number; y: number; born: number } | null,
  /** Written by the running stage every frame: frames drawn, whether the koi's textures are in, and the plates on screen. */
  stage: { frames: 0, koi: false, ready: 0, total: 0 },
  /** Called by the stage at the frame the koi eats the dot. */
  onBite: null as (() => void) | null,
  /** Plates kept blank, or drawn whole at once, whatever else holds: the stroke preloader's landing place and the night ground under the flood. */
  blank: new Set<Element>(),
  whole: new Set<Element>(),
  /** The page transition: `soak` washes the page's plates into the paper (0..1), `wait` keeps them at 0 until the new page arrives and then lets them write themselves in. The header's plates are left alone. */
  turn: { soak: 0, wait: false },
}

/** The first drop, in seconds of drawn time (the clock stops while the tab is hidden). */
export const PRELOAD_TUNING = {
  // The dot lands, then the brush touches down.
  everyLoad: false, name: true, label: true, variant: 'stroke' as 'enso' | 'stroke',
  dotAt: 0.1,
  ensoAt: 0.38,
  // The fastest the whole circle is brushed, so the loading never ends before about 1.4 s.
  draw: 1.02,
  // Earliest the koi may enter once everything is in.
  koiAt: 0.5,
  // Loading that is still going at `cap` is treated as done, so the koi's bite still lands inside `hold`. Whatever happens the page is released by `hold`.
  cap: 3.1,
  hold: 5,
  // The longest the page waits for the koi's bite once it is on its way.
  bite: 3.4,
  // The ensō soaks away, the page arrives, and the preloader is taken down.
  soak: 0.6,
  out: 1.1,
  // Without a stage after this many milliseconds the two lines simply fade.
  noStage: 2500,
}

/** The stroke preloader, in seconds: the seal is pressed after the last stroke, the character travels to its place, the preloader is taken down after it lands. */
export const STROKE_TUNING = { sealAt: 0.18, seal: 0.24, travelAt: 0.38, travel: 0.9, soak: 0.6, out: 0.35 }
