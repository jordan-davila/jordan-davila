import { group, n, range, rule } from '../define'
import type { Section } from '../types'

const SIDEWAYS = '@media (width >= 64rem) and (height >= 36rem)'
const panel = (id: string, label: string) =>
  range(`layout.panel.${id}`, label, 1, 0.6, 1.8, 0.01, rule((v) => `${SIDEWAYS} { :is(.panel--${id}, .sheet__cell--${id}) { --tw-panel-one: ${n(v)}; } }`), { unit: '×', wild: [0.9, 1.15] })

/** Layout and space controls. Owner: the tweak bar agent. */
export const section: Section = {
  id: 'layout',
  label: 'Layout and space',
  groups: [
    group('grid', 'Grid', [
      range('layout.gutter', 'Gutter', 1, 0, 4, 0.01, '--tw-gutter', { unit: '×', wild: [0.6, 1.8], hint: 'The page margin: header, hero text, footer, inner pages.' }),
      range('layout.gridGap', 'Column gap', 1, 0, 4, 0.01, '--tw-grid-gap', { unit: '×', wild: [0.6, 1.8] }),
      range('layout.hair', 'Hairline weight', 1, 0.5, 4, 0.5, '--tw-hair', { unit: 'px', wild: [0.5, 2] }),
    ]),
    group('sheet', 'The sideways home', [
      range('layout.panels', 'All panel widths', 1, 0.6, 1.8, 0.01, '--tw-panel-w', { unit: '×', wild: [0.92, 1.18], hint: 'Widens the eight panels of the sheet; the scroll length follows.' }),
      panel('koi', 'Hero panel'),
      panel('introduction', 'Introduction panel'),
      panel('work', 'Work panel'),
      panel('galaxy', 'Night panel'),
      panel('own-work', 'Own work panel'),
      panel('checks', 'What I check panel'),
      panel('record', 'Record panel'),
      panel('contact', 'Contact panel'),
      range('layout.workGap', 'Gap between scrolls', 1, 0, 3, 0.01, '--tw-work-gap', { unit: '×', wild: [0.7, 1.5] }),
    ]),
    group('kanji', 'Giant characters', [
      range('layout.kanji', 'Scale', 1, 0.4, 1.6, 0.01, '--tw-kanji', { unit: '×', wild: [0.82, 1.16], hint: 'Every title character, the hero’s 鯉 included.' }),
      range('layout.heroKanjiX', 'Hero character x', 0, -400, 400, 1, rule((v) => `.hero__kanji { --tw-hk-x: ${v}px; translate: var(--tw-hk-x, 0px) var(--tw-hk-y, 0px); }`), { unit: 'px', wild: [-60, 60] }),
      range('layout.heroKanjiY', 'Hero character y', 0, -400, 400, 1, rule((v) => `.hero__kanji { --tw-hk-y: ${v}px; translate: var(--tw-hk-x, 0px) var(--tw-hk-y, 0px); }`), { unit: 'px', wild: [-40, 40] }),
    ]),
    group('frames', 'Hanging scrolls', [
      range('layout.frameW', 'Width', 1, 0.5, 2.2, 0.01, '--tw-frame-w', { unit: '×', wild: [0.85, 1.3] }),
      range('layout.frameH', 'Height', 1, 0.5, 1.4, 0.01, '--tw-frame-h', { unit: '×', wild: [0.85, 1.08] }),
      range('layout.rod', 'Rod thickness', 2, 0, 10, 0.5, '--tw-rod', { unit: 'px', wild: [1, 4] }),
      range('layout.rodOverhang', 'Rod overhang', 7, -10, 40, 1, '--tw-rod-overhang', { wild: [0, 18], hint: 'Design pixels past the paper at each side.' }),
      range('layout.frameSide', 'Side hairline', 1, 0, 6, 0.5, '--tw-frame-side', { unit: 'px', wild: [0, 2] }),
    ]),
    group('hero', 'Hero', [
      range('layout.heroTextX', 'Text x', 0, -300, 600, 1, rule((v) => `.hero__text { translate: ${v}px 0; }`), { unit: 'px', wild: [-20, 120] }),
      range('layout.heroTextLift', 'Text lift', 0, -200, 400, 1, rule((v) => `.hero__text { margin-bottom: ${v}px; }`), { unit: 'px', wild: [-20, 80] }),
      range('layout.heroSign', 'Inscription x', 0, -400, 400, 1, rule((v) => `.hero__sign { translate: ${v}px 0; }`), { unit: 'px', wild: [-50, 50] }),
    ]),
    group('chrome-space', 'Chrome placement', [
      range('layout.headerTop', 'Header top', 1, 0, 4, 0.01, '--tw-header-top', { unit: '×', wild: [0.6, 1.8] }),
      range('layout.headerSide', 'Header sides', 1, 0, 4, 0.01, '--tw-header-side', { unit: '×', wild: [0.6, 1.8] }),
      range('layout.progressX', 'Progress x', 0, -40, 1200, 1, '--tw-progress-x', { unit: 'px', wild: [0, 0] }),
      range('layout.progressY', 'Progress y', 0, -20, 800, 1, '--tw-progress-y', { unit: 'px', wild: [0, 30] }),
      range('layout.seal', 'Seal size', 1, 0.4, 3, 0.01, '--tw-seal', { unit: '×', wild: [0.8, 1.4] }),
    ]),
    group('pages', 'Inner pages', [
      range('layout.pageBand', 'Section spacing', 1, 0.2, 3, 0.01, '--tw-page-band', { unit: '×', wild: [0.7, 1.5] }),
      range('layout.headHeight', 'Page head height', 1, 0.5, 1.4, 0.01, '--tw-head-h', { unit: '×', wild: [0.85, 1.1] }),
      range('layout.columnShift', 'Column shift', 0, -6, 6, 1, rule((v) => `main > article.inner-page:not(.home) { --copy-start: ${5 + Number(v)}; --copy-end: ${13 + Number(v)}; }`), { wild: [-2, 1], hint: 'Moves the copy column across the 12-column grid.' }),
    ]),
  ],
}
