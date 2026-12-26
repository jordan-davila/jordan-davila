import localFont from 'next/font/local'

/** Teodor variable display family (trial), wght 100-900, upright. A serif cut to its measure (`base.css`) stands in while it loads, so a headline breaks into the same lines before and after. */
export const display = localFont({
  src: [
    { path: '../assets/fonts/teodor/TeodorTRIALVF-Uprights.woff2', weight: '100 900', style: 'normal' },
  ],
  variable: '--ff-display',
  display: 'swap',
  adjustFontFallback: false,
  fallback: ['Display Stand-in', 'Display Stand-in Android', 'serif'],
})

/** Teodor italic for emphasis, loaded only where it is used. Until it is there the word stands in the upright face (`.t-em`) instead of leaving a gap in the headline. */
export const displayItalic = localFont({
  src: [{ path: '../assets/fonts/teodor/TeodorTRIALVF-Italics.woff2', weight: '100 900', style: 'italic' }],
  variable: '--ff-display-italic',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
})

/** Roobert variable text family (trial), wght 300-900, upright. */
export const text = localFont({
  src: [
    { path: '../assets/fonts/roobert/RoobertTRIALVF.woff2', weight: '300 900', style: 'normal' },
  ],
  variable: '--ff-text',
  display: 'swap',
  fallback: ['Helvetica Neue', 'Arial', 'sans-serif'],
})

/** Class names that define every font variable on <html>. */
export const fontVariables = [display.variable, displayItalic.variable, text.variable].join(' ')
