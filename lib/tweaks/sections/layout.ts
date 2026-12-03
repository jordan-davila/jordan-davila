import { group, range, rule } from '../define'
import type { Section } from '../types'

/** Layout and space controls. Owner: the tweak bar agent. */
export const section: Section = {
  id: 'layout',
  label: 'Layout and space',
  groups: [
    group('grid', 'Grid', [
      range('layout.gutter', 'Gutter', 1, 0, 4, 0.01, '--tw-gutter', { unit: '×', wild: [0.6, 1.8], hint: 'The page margin: header, hero text, footer, inner pages.' }),
      range('layout.gridGap', 'Column gap', 1, 0, 4, 0.01, '--tw-grid-gap', { unit: '×', wild: [0.6, 1.8] }),
    ]),
    group('sheet', 'Home spacing', [
      range('layout.home.section', 'Section gap', 120, 0, 400, 4, '--tw-home-section', { wild: [96, 160], hint: 'Design pixels on the 4px base: from the last content of one section to the first of the next. Phones get two thirds.' }),
      range('layout.home.joined', 'Joined gap', 60, 0, 240, 4, '--tw-home-joined', { wild: [40, 88], hint: 'Design pixels inside a joined pair: hero and Introduction, Work and Galaxy. Phones get two thirds.' }),
      range('layout.home.item', 'Item gap', 60, 0, 240, 4, '--tw-home-item', { wild: [40, 88], hint: 'Design pixels from a work item’s text to the next scroll. Phones get two thirds, between rows.' }),
    ]),
    group('work', 'Work panel', [
      range('layout.work.headX', 'Headline x', 0, -400, 800, 1, '--tw-work-head-x', { wild: [-30, 30], hint: 'Design pixels. Moves the character and the Client work title together.' }),
      range('layout.work.headY', 'Headline y', 0, -300, 500, 1, '--tw-work-head-y', { wild: [-30, 30], hint: 'Design pixels. Moves the character and the Client work title together.' }),
      range('layout.work.titleGap', 'Character to title', 1, 0, 8, 0.01, '--tw-work-title-gap', { unit: '×', wild: [0.5, 2], hint: 'The space between the character and the Client work lines.' }),
      range('layout.work.itemsX', 'Items x', 120, -400, 800, 1, '--tw-work-items-x', { wild: [-40, 40], hint: 'Design pixels. Where the row of scrolls starts.' }),
      range('layout.work.drop', 'Drop', 1, 0, 3, 0.01, '--tw-work-drop', { unit: '×', wild: [0.5, 1.6], hint: 'Scales how far the scrolls step up and down from their average height.' }),
      range('layout.work.textGap', 'Scroll to text', 1.5, 0, 4, 0.01, '--tw-work-text-gap', { unit: '×', wild: [0.7, 1.5], hint: 'The space between each scroll and its text.' }),
    ]),
    group('kanji', 'Giant characters', [
      range('layout.kanji', 'Scale', 1, 0.4, 1.6, 0.01, '--tw-kanji', { unit: '×', wild: [0.82, 1.16], hint: 'Every title character, the hero’s 鯉 included.' }),
      range('layout.heroKanjiX', 'Hero character x', 0, -400, 400, 1, rule((v) => `.hero__kanji { --tw-hk-x: ${v}px; translate: var(--tw-hk-x, 0px) var(--tw-hk-y, 0px); }`), { unit: 'px', wild: [-60, 60] }),
      range('layout.heroKanjiY', 'Hero character y', 0, -400, 400, 1, rule((v) => `.hero__kanji { --tw-hk-y: ${v}px; translate: var(--tw-hk-x, 0px) var(--tw-hk-y, 0px); }`), { unit: 'px', wild: [-40, 40] }),
    ]),
    group('frames', 'Hanging scrolls', [
      range('layout.frameW', 'Width', 1, 0.5, 2.2, 0.01, '--tw-frame-w', { unit: '×', wild: [0.85, 1.3] }),
      range('layout.frameH', 'Height', 0.95, 0.5, 1.4, 0.01, '--tw-frame-h', { unit: '×', wild: [0.85, 1.08] }),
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
    ]),
  ],
}
