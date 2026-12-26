import { group, n, range, rule, select, toggle } from '../define'
import type { Section } from '../types'

const NUMERALS: Record<string, string> = { latin: 'decimal-leading-zero', roman: 'upper-roman' }

/** Chrome controls. Owner: the tweak bar agent. */
export const section: Section = {
  id: 'chrome',
  label: 'Chrome',
  groups: [
    group('header', 'Header', [
      range('chrome.header.seal', 'Logo size', 1, 0.4, 2.5, 0.01, rule((v) => `.wordmark .seal { width: calc(2.75rem * ${n(v)} * var(--tw-seal, 1)); height: calc(2.75rem * ${n(v)} * var(--tw-seal, 1)); }`), { unit: '×', wild: [0.8, 1.3] }),
      toggle('chrome.header.name', 'Name', true, rule(() => `.wordmark__name { display: none; }`)),
      range('chrome.header.tracking', 'Name tracking', 0.3, -0.05, 1, 0.005, '--tw-name-tracking', { unit: 'em', wild: [0.12, 0.45] }),
      range('chrome.header.gap', 'Logo to name', 0.85, 0, 3, 0.05, '--tw-wordmark-gap', { unit: 'rem', wild: [0.5, 1.4] }),
      range('chrome.nav.gap', 'Nav spacing', 1, 0.2, 3, 0.01, '--tw-nav-gap', { unit: '×', wild: [0.7, 1.4] }),
      toggle('chrome.nav.plates', 'Nav ink plates', true, rule(() => `.nav__ja { display: none; }`), { hint: 'The hanging Japanese names under the header links.' }),
      range('chrome.nav.plateSize', 'Plate size', 13, 6, 30, 0.5, rule((v) => `.nav__ja { --cell-fit: ${v}; }`), { wild: [10, 17] }),
      toggle('chrome.nav.dots', 'Current-page dot', true, rule(() => `.nav__dot { display: none; }`)),
      toggle('chrome.header.hide', 'Hide on scroll', true, rule(() => `.site-header[data-hidden] { transform: none; }`), { hint: 'On long pages the header slides away as you read down.' }),
      toggle('chrome.header.retract', 'Plates retract', true, rule(() => `.site-header[data-compact] .nav__ja { opacity: 1; transform: none; pointer-events: auto; }`), { hint: 'Past the first screen the hanging plates fold up.' }),
      select('chrome.header.blend', 'Blend', 'normal', [['normal', 'Normal'], ['difference', 'Difference']], rule(() => `.site-header { mix-blend-mode: difference; }\n.site-header :is(.wordmark, .nav__link, .menu-toggle) { --fg: #fafafa; color: #fafafa; }\n.site-header .ink-plate__img { filter: invert(1); }`), { random: false }),
    ]),
    group('progress', 'Progress', [
      toggle('chrome.progress.on', 'Show', true, rule(() => `.sheet-progress { display: none !important; }`)),
      select('chrome.progress.numerals', 'Numerals', 'plates', [['plates', 'Ink plates'], ['latin', '01 / 08'], ['roman', 'I / VIII'], ['none', 'None']], rule((v) =>
        v === 'none'
          ? `.sheet-progress__count { display: none !important; }`
          : `.sheet-progress__count :is(.kanji-number, .sheet-progress__slash, .sheet-progress__total) { display: none !important; }\n.sheet-progress [data-sheet-current] > span:not([hidden])::after { content: counter(tw-n, ${NUMERALS[String(v)]}) " / " counter(tw-t, ${NUMERALS[String(v)]}); counter-reset: tw-n attr(data-number type(<integer>), 1) tw-t sibling-count(); font-variant-numeric: tabular-nums; letter-spacing: 0.08em; }`,
      )),
      range('chrome.progress.line', 'Line length', 1, 0, 3, 0.01, '--tw-progress-line', { unit: '×', wild: [0.6, 1.6] }),
      toggle('chrome.progress.ticks', 'Ticks', false, rule(() => `.sheet-progress__tick { display: block; }`)),
      toggle('chrome.progress.name', 'Panel name', true, rule(() => `.sheet-progress__name { display: none !important; }`)),
    ]),
    group('footer', 'Footer', [
      toggle('chrome.footer.column', 'Column on the home', true, rule(() => `.home-contact .site-footer--column { display: none !important; }`), { hint: 'The links column on the last panel of the sideways home.' }),
      range('chrome.footer.x', 'Column x', 0, -800, 600, 1, '--tw-footer-x', { wild: [-60, 60], hint: 'Design pixels.' }),
      range('chrome.footer.y', 'Column y', 0, -300, 600, 1, '--tw-footer-y', { wild: [-20, 40], hint: 'Design pixels up from its place.' }),
      range('chrome.footer.size', 'Link size', 11, 7, 20, 0.5, rule((v) => `.site-footer--column :is(.site-footer__list, .site-footer__motion) { font-size: ${v}px; }`), { unit: 'px', wild: [9, 13] }),
    ]),
    group('window', 'Window', [
      select('chrome.scrollbar', 'Scrollbar', 'auto', [['auto', 'Thin ink'], ['browser', 'Browser'], ['none', 'Hidden']], rule((v) => (v === 'browser' ? `html { scrollbar-width: auto; scrollbar-color: auto; }` : `html { scrollbar-width: none; }`))),
    ]),
  ],
}
