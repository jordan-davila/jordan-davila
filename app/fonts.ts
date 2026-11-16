import localFont from 'next/font/local'

/** Teodor variable display family (trial), wght 100-900, upright and italic. */
export const display = localFont({
  src: [
    { path: '../public/fonts/teodor/TeodorTRIALVF-Uprights.woff2', weight: '100 900', style: 'normal' },
    { path: '../public/fonts/teodor/TeodorTRIALVF-Italics.woff2', weight: '100 900', style: 'italic' },
  ],
  variable: '--ff-display',
  display: 'swap',
  fallback: ['serif'],
})

/** Roobert variable text family (trial), wght 300-900, with a static italic. */
export const text = localFont({
  src: [
    { path: '../public/fonts/roobert/RoobertTRIALVF.woff2', weight: '300 900', style: 'normal' },
    { path: '../public/fonts/roobert/RoobertTRIAL-RegularItalic.woff2', weight: '400', style: 'italic' },
  ],
  variable: '--ff-text',
  display: 'swap',
  fallback: ['Helvetica Neue', 'Arial', 'sans-serif'],
})

/** Class names that define every font variable on <html>. */
export const fontVariables = [display.variable, text.variable].join(' ')
