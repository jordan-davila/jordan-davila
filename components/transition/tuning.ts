/** Live page-transition parameters, read by the transition without depending on the tweak bar. Seconds unless named. */
export const TRANSITION_TUNING = {
  mode: 'flood' as 'off' | 'flood' | 'wash',
  // Ink flood: the cover arrives from the click, then soaks away from the centre outward.
  floodIn: 0.55,
  floodOut: 0.7,
  color: '#0e0e0f',
  origin: 'click' as 'click' | 'centre',
  // How far paper noise and the arrival map push the front, in shares of the screen's reach.
  ragged: 0.16,
  // Wash: the page's ink soaks into the paper and its type washes off, then the new page writes itself.
  washOut: 0.45,
  washIn: 0.4,
  blur: 4,
  // Back and forward: no out phase, a short in phase.
  back: 0.32,
  // The longest the cover waits for the new page before it lets go anyway.
  wait: 8,
}

/** Asks the mounted transition to play the chosen mode in place, without navigating. */
export function playTransition(): void {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event('nijimi:transition-play'))
}
