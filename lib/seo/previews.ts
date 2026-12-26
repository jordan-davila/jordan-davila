/** Size of every preview image in public/og. */
export const PREVIEW_SIZE = { width: 1200, height: 630 } as const

/** What each preview image shows, by page key or project slug. An entry here means public/og/<id>.jpg exists. */
export const PREVIEW_ALTS: Record<string, string> = {
  home: 'Ink painting of a black and white koi with a red crown beside a large brushed Japanese character for koi, above the words: I build sites made to be found and trusted, and AI agents that take the routine off your hands.',
  sites: 'Ink painting of a heron standing in shallow water among reeds, with a koi and a red sun, above the words: Sites built for AI search, accessibility and the legal details.',
  check: 'Ink painting of a crane standing on one leg before misty peaks, with a koi, above the words: I ran my own check on this site.',
  'ai-agents': 'Ink painting of balanced stones in a river between a waterfall and a small bridge, with a koi and a red sun, above the words: AI agents for the work your business repeats.',
  work: 'Ink painting of a steep mountain with pavilions, pines and winding stairs, with a koi and a red sun, above the word Work.',
  about: 'Ink portrait of Jordan Davila in front of misty peaks, with a koi and a red sun, above the word About.',
  healthcare: 'Ink painting of a mountain ridge above mist, with a koi and a red sun, above the words: Website privacy and accessibility fixes for medical groups.',
  contact: 'Ink painting of a covered boat moored at a pier with a stone lantern, with a koi and a red sun, above the word Contact.',
  privacy: 'Ink painting of geese flying in a line over misty hills, with a koi and a red sun, above the word Privacy.',
  guinness: 'Ink painting of a pint of stout beside ears of barley, with a koi and a red sun, above the name Guinness.',
  smirnoff: 'Ink painting of a tilted bottle splashing among ice, with a koi and a red sun, above the name Smirnoff.',
  'rare-and-exceptional': 'Ink painting of three crystal decanters on a low table, with a koi and a red sun, above the name Diageo Rare & Exceptional.',
  'ketel-one': 'Ink painting of a windmill and a copper still by the water, with a koi and a red sun, above the name Ketel One.',
  'johnnie-walker': 'Ink painting of walking boots and a cane beside a winding path, with a koi and a red sun, above the name Johnnie Walker Walk Beyond.',
  'the-bar-spain': 'Ink painting of a cocktail shaker, a glass and a strainer, with a koi and a red sun, above the name The Bar Spain.',
  'thorium-tools': 'Ink painting of an open wooden box of tools, with a koi and a red sun, above the title Tools for Thorium.',
  'digital-assets-academy': 'White ink painting of a lantern on a stack of books under a night sky, with a koi and a red sun, above the name Digital Assets Academy.',
  'galaxy-ventures': 'White ink painting of a telescope pointed at a starry sky, with a koi and a red sun, above the name Galaxy Ventures.',
  'galaxy-gravity': 'White ink painting of weighted strings stretched from a wooden post under a starry sky, with a koi and a red sun, above the name Galaxy Gravity.',
  'galaxy-asset-management': 'White ink painting of a spiral galaxy over clouds and still water, with a koi and a red sun, above the name Galaxy Asset Management.',
  mesh: 'Ink painting of a net hung between two wooden posts, with a koi and a red sun, above the name Mesh.',
  donjulio: 'Ink painting of agave rows running to low hills, with a koi and a red sun, above the name Don Julio.',
  'zacapa-rum': 'Ink painting of a rum bottle on a rock above the clouds, with a volcano, a koi and a red sun, above the name Zacapa Rum.',
  'stitzel-weller': 'Ink painting of barrels stacked in a wooden warehouse, with a koi and a red sun, above the name Stitzel-Weller Distillery.',
  jeymyramos: 'Ink painting of a ballet dress on a hanger, with a koi and a red sun, above the name Jeymy Ramos.',
  lawt: 'Ink painting of ballet shoes hanging by their ribbons, with a koi and a red sun, above the name LAWT.',
  'site-audits': 'Ink painting of a magnifying glass on sheets of paper beside a brush and an ink stone, with a koi, above the title Audit System.',
  'alcohol-commerce-ai-assistant': 'Ink painting of a bottle, a glass and an abacus, with a koi and a red sun, above the title Commerce AI Assistant.',
  glyphscape: 'Ink painting of a pine-covered mountain in mist, with a koi, above the name Glyphscape.',
  facet: 'Ink painting of a large cut gem among stones, with a koi and a red sun, above the name Facet.',
  'fluid-canvas': 'Ink painting of a blank canvas on an easel standing in water, with a koi and a red sun, above the name Fluid Canvas.',
  terribooks: 'Ink painting of an unrolled map with a compass, with a koi, above the name Terribooks.',
  'unity-games': 'Ink painting of a small monkey sitting on stacked wooden blocks, with a koi and a red sun, above the title Blocky Skies and Even Monkeys Count.',
}

/** The preview image of a page or project, or nothing until it has been captured. */
export function previewOf(id: string) {
  const alt = PREVIEW_ALTS[id]
  return alt ? { url: `/og/${id}.jpg`, alt, type: 'image/jpeg', ...PREVIEW_SIZE } : undefined
}
