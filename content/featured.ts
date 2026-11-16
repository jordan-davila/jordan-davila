/** The eight featured projects on the home, in order. */
export const featured = [
  'zacapa-rum',
  'smirnoff',
  'galaxy-asset-management',
  'site-audits',
  'lawt',
  'galaxy-gravity',
  'guinness',
  'donjulio',
] as const

/** Seconds of each recording to loop, chosen by eye for product, colour and the site's hero. */
export const segments: Record<string, [number, number]> = {
  'zacapa-rum': [0, 1.9],
  guinness: [2, 7],
  smirnoff: [0, 1.8],
  'galaxy-gravity': [0, 10],
  donjulio: [0, 2.4],
  lawt: [15, 21],
  'galaxy-ventures': [0, 3],
  'stitzel-weller': [0, 1.7],
  'galaxy-asset-management': [0, 4],
  'rare-and-exceptional': [0, 3.5],
  mesh: [0, 3],
  jeymyramos: [1, 7],
  'digital-assets-academy': [0, 4],
}

/** The projects whose clips the hero reel carries, in order. */
export const heroReel = [
  'zacapa-rum',
  'guinness',
  'smirnoff',
  'galaxy-gravity',
  'donjulio',
  'lawt',
  'galaxy-ventures',
  'stitzel-weller',
] as const
