import localFont from 'next/font/local'

/** Teodor variable display family (trial), wght 100-900, upright. */
export const display = localFont({
  src: [
    { path: '../public/fonts/teodor/TeodorTRIALVF-Uprights.woff2', weight: '100 900', style: 'normal' },
  ],
  variable: '--ff-display',
  display: 'swap',
  fallback: ['serif'],
})

/** Teodor italic for emphasis, loaded only where it is used. */
export const displayItalic = localFont({
  src: [{ path: '../public/fonts/teodor/TeodorTRIALVF-Italics.woff2', weight: '100 900', style: 'italic' }],
  variable: '--ff-display-italic',
  display: 'block',
  preload: false,
  fallback: ['serif'],
})

/** Roobert variable text family (trial), wght 300-900, upright. */
export const text = localFont({
  src: [
    { path: '../public/fonts/roobert/RoobertTRIALVF.woff2', weight: '300 900', style: 'normal' },
  ],
  variable: '--ff-text',
  display: 'swap',
  fallback: ['Helvetica Neue', 'Arial', 'sans-serif'],
})

/** Class names that define every font variable on <html>. */
export const fontVariables = [display.variable, displayItalic.variable, text.variable].join(' ')
