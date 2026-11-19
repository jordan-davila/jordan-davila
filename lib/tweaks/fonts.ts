// Faces the bar can swap in, loaded on demand with the FontFace API from public/fonts/tweaks/<slug>/.

type Cut = { file: string; weight: string; style?: 'normal' | 'italic'; stretch?: string }

/** One family the bar can load. `family` is the CSS name it registers. */
export type Face = { slug: string; label: string; family: string; fallback: string; cuts: Cut[] }

const face = (slug: string, label: string, fallback: string, cuts: Cut[]): Face => ({ slug, label, family: `TW ${label}`, fallback, cuts })
const vf = (file: string, italic?: string, stretch?: string): Cut[] => [
  { file, weight: '100 900', stretch },
  ...(italic ? [{ file: italic, weight: '100 900', style: 'italic' as const, stretch }] : []),
]

/** Display faces, Teodor first (the site's own, already loaded by next/font). */
export const DISPLAY_FACES: Face[] = [
  face('canela', 'Canela', 'serif', [
    { file: 'Canela-Thin-Trial.woff2', weight: '100' },
    { file: 'Canela-Light-Trial.woff2', weight: '300' },
    { file: 'Canela-LightItalic-Trial.woff2', weight: '300', style: 'italic' },
    { file: 'Canela-Regular-Trial.woff2', weight: '400' },
    { file: 'Canela-RegularItalic-Trial.woff2', weight: '400', style: 'italic' },
    { file: 'Canela-Medium-Trial.woff2', weight: '500' },
    { file: 'Canela-Bold-Trial.woff2', weight: '700' },
  ]),
  face('fraunces', 'Fraunces', 'serif', vf('Fraunces-SOFT-WONK-opsz-wght.woff2', 'Fraunces-Italic-SOFT-WONK-opsz-wght.woff2')),
  face('cormorant', 'Cormorant', 'serif', vf('Cormorant-wght.woff2', 'Cormorant-Italic-wght.woff2')),
  face('editorial-new', 'Editorial New', 'serif', [
    { file: 'PPEditorialNew-Ultralight.woff2', weight: '200' },
    { file: 'PPEditorialNew-UltralightItalic.woff2', weight: '200', style: 'italic' },
    { file: 'PPEditorialNew-Regular.woff2', weight: '400' },
    { file: 'PPEditorialNew-Italic.woff2', weight: '400', style: 'italic' },
    { file: 'PPEditorialNew-Ultrabold.woff2', weight: '800' },
  ]),
  face('instrument-serif', 'Instrument Serif', 'serif', [
    { file: 'InstrumentSerif-Regular.woff2', weight: '400' },
    { file: 'InstrumentSerif-Italic.woff2', weight: '400', style: 'italic' },
  ]),
  face('newsreader', 'Newsreader', 'serif', vf('Newsreader-opsz-wght.woff2', 'Newsreader-Italic-opsz-wght.woff2')),
  face('eb-garamond', 'EB Garamond', 'serif', vf('EBGaramond-wght.woff2', 'EBGaramond-Italic-wght.woff2')),
  face('playfair', 'Playfair Display', 'serif', vf('PlayfairDisplay-wght.woff2', 'PlayfairDisplay-Italic-wght.woff2')),
  face('gloock', 'Gloock', 'serif', [{ file: 'Gloock-Regular.woff2', weight: '400' }]),
  face('fk-roman', 'FK Roman', 'serif', [
    { file: 'FKRomanStandardTrial-Thin.woff2', weight: '100' },
    { file: 'FKRomanStandardTrial-Light.woff2', weight: '300' },
    { file: 'FKRomanStandardTrial-LightOblique.woff2', weight: '300', style: 'italic' },
    { file: 'FKRomanStandardTrial-Regular.woff2', weight: '400' },
    { file: 'FKRomanStandardTrial-Oblique.woff2', weight: '400', style: 'italic' },
    { file: 'FKRomanStandardTrial-Medium.woff2', weight: '500' },
    { file: 'FKRomanStandardTrial-Bold.woff2', weight: '700' },
  ]),
  face('juana', 'Juana', 'serif', [
    { file: 'Fontspring-DEMO-juana-thin.woff2', weight: '100' },
    { file: 'Fontspring-DEMO-juana-extralight.woff2', weight: '200' },
    { file: 'Fontspring-DEMO-juana-light.woff2', weight: '300' },
    { file: 'Fontspring-DEMO-juana-lightit.woff2', weight: '300', style: 'italic' },
    { file: 'Fontspring-DEMO-juana-regular.woff2', weight: '400' },
    { file: 'Fontspring-DEMO-juana-regularit.woff2', weight: '400', style: 'italic' },
    { file: 'Fontspring-DEMO-juana-medium.woff2', weight: '500' },
    { file: 'Fontspring-DEMO-juana-bold.woff2', weight: '700' },
  ]),
]

/** Text faces, Roobert first. */
export const TEXT_FACES: Face[] = [
  face('inter', 'Inter', 'sans-serif', vf('Inter-opsz-wght.woff2', 'Inter-Italic-opsz-wght.woff2')),
  face('hanken-grotesk', 'Hanken Grotesk', 'sans-serif', vf('HankenGrotesk-wght.woff2', 'HankenGrotesk-Italic-wght.woff2')),
  face('geist', 'Geist', 'sans-serif', vf('Geist-wght.woff2', 'Geist-Italic-wght.woff2')),
  face('mona-sans', 'Mona Sans', 'sans-serif', vf('MonaSans-wdth-wght.woff2', 'MonaSans-Italic-wdth-wght.woff2', '75% 125%')),
  face('instrument-sans', 'Instrument Sans', 'sans-serif', vf('InstrumentSans-wdth-wght.woff2', 'InstrumentSans-Italic-wdth-wght.woff2', '75% 100%')),
  face('dm-sans', 'DM Sans', 'sans-serif', vf('DMSans-opsz-wght.woff2', 'DMSans-Italic-opsz-wght.woff2')),
  face('manrope', 'Manrope', 'sans-serif', vf('Manrope-wght.woff2')),
  face('neue-montreal', 'Neue Montreal', 'sans-serif', [
    { file: 'neuemontreal-light.woff2', weight: '300' },
    { file: 'neuemontreal-regular.woff2', weight: '400' },
    { file: 'neuemontreal-italic.woff2', weight: '400', style: 'italic' },
    { file: 'neuemontreal-medium.woff2', weight: '500' },
    { file: 'neuemontreal-bold.woff2', weight: '700' },
  ]),
]

/** Mono faces for labels. */
export const MONO_FACES: Face[] = [
  face('geist-mono', 'Geist Mono', 'monospace', vf('GeistMono-wght.woff2')),
  face('ibm-plex-mono', 'IBM Plex Mono', 'monospace', [
    { file: 'IBMPlexMono-Light.woff2', weight: '300' },
    { file: 'IBMPlexMono-Regular.woff2', weight: '400' },
    { file: 'IBMPlexMono-Medium.woff2', weight: '500' },
    { file: 'IBMPlexMono-SemiBold.woff2', weight: '600' },
  ]),
  face('sometype-mono', 'Sometype Mono', 'monospace', vf('SometypeMono-wght.woff2')),
  face('jetbrains-mono', 'JetBrains Mono', 'monospace', vf('JetBrainsMono-wght.woff2')),
  face('space-mono', 'Space Mono', 'monospace', [
    { file: 'SpaceMono-Regular.woff2', weight: '400' },
    { file: 'SpaceMono-Bold.woff2', weight: '700' },
  ]),
  face('dm-mono', 'DM Mono', 'monospace', [
    { file: 'DMMono-Light.woff2', weight: '300' },
    { file: 'DMMono-Regular.woff2', weight: '400' },
    { file: 'DMMono-Medium.woff2', weight: '500' },
  ]),
]

const ALL = new Map([...DISPLAY_FACES, ...TEXT_FACES, ...MONO_FACES].map((f) => [f.slug, f]))
const loading = new Map<string, Promise<void>>()

/** The face for a slug, if the bar knows it. */
export function faceOf(slug: string): Face | undefined {
  return ALL.get(slug)
}

/** The quoted CSS family for a slug, or the site's own variable for unknown slugs. */
export function stackOf(slug: string): string {
  const f = ALL.get(slug)
  return f ? `"${f.family}"` : 'var(--ff-text)'
}

/** Registers every cut of a face once; resolves when they have loaded (or failed). */
export function loadFace(slug: string): Promise<void> {
  const f = ALL.get(slug)
  if (!f || typeof document === 'undefined') return Promise.resolve()
  const known = loading.get(slug)
  if (known) return known
  const job = Promise.all(
    f.cuts.map(async (cut) => {
      const ff = new FontFace(f.family, `url(/fonts/tweaks/${slug}/${cut.file}) format('woff2')`, {
        weight: cut.weight,
        style: cut.style ?? 'normal',
        ...(cut.stretch ? { stretch: cut.stretch } : {}),
      })
      document.fonts.add(ff)
      await ff.load().catch(() => undefined)
    }),
  ).then(() => undefined)
  loading.set(slug, job)
  return job
}
