/** Live swimmer, appearance and interaction controls; defaults preserve the original engine. */
export const KOI_TUNING = {
  size: 1, idleSpeed: 0.16, cruiseSpeed: 0.7, burstSpeed: 2.4,
  acceleration: 3, dartAcceleration: 12, restRadius: 0.1, cruiseRadiusGain: 0.25, response: 10,
  waveAmplitude: 0.11, wavelength: 1, frequency: 0.7, frequencyGain: 2.8, beatFloor: 0.15,
  glideDecay: 0.55, finSpread: 1, scullSpeed: 4,
  feeding: true, automaticDot: true, seekSpeed: 1.3,
  dart: false, startleSpeed: 900, cooldown: 2.5, curiosity: false, curiosityDelay: 1.2,
  switching: true, avoidText: true, loiter: 1,
  crown: '#f73c3c', density: 1, contrast: 1, opacity: 1, shimmer: 1,
  wash: true, ripples: true, rippleSize: 1, rippleSpeed: 1, rippleStrength: 1, debug: false,
}
