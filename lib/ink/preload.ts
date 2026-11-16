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
}
