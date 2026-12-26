// The widths a plate is baked at besides its own. The bake's `variants.mjs` writes these files and the stage and the
// fallback images pick from them by the same rule, so no list of files travels to the browser.

const KINDS: Record<string, string> = { title: 'kanji', num: 'kanji', line: 'inscription', long: 'inscription', check: 'inscription', stamp: 'stamp', mark: 'stamp', paint: 'painting', leaf: 'painting', project: 'painting', tex: 'texture', ground: 'ground', bleed: 'bleed' }

/** A plate's kind, from the first word of its id. The bake names every plate this way and `variants.mjs` checks it. */
export function kindOf(id: string): string {
  return KINDS[id.split('-', 1)[0]] ?? 'painting'
}

/** Widths of the smaller copies, for ink and arrival files alike. */
export const INK_WIDTHS = [48, 96, 192, 384, 768, 1152]

/** The smaller copies a file of this width has. One that would save less than a sixth is not made. */
export function widthsOf(width: number): number[] {
  return INK_WIDTHS.filter((w) => w <= width / 1.2)
}

/** The width of a plate's arrival map: half its ink, or the whole width when it has no ink of its own (bleed plates). */
export function arrivalWidth(ink: string | null | undefined, width: number): number {
  return ink ? Math.round(width / 2) : width
}

/** The address of one copy: `/ink/x.webp?v=1` at 96 is `/ink/x.96.webp?v=1`. */
export function sizedUrl(url: string, width: number): string {
  return url.replace(/\.webp(?=$|\?)/, `.${width}.webp`)
}

/** The smallest copy that covers `pixels`, as its width, or 0 for the file itself. */
export function coveringWidth(width: number, pixels: number): number {
  return widthsOf(width).find((w) => w >= pixels) ?? 0
}
