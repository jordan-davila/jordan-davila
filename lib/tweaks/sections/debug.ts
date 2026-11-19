import { action, group, range, rule, toggle } from '../define'
import { setMeter } from '../meter'
import type { Section } from '../types'

const NOT_BAR = ':not(.tw, .tw *, .tw-fx, .tw-fx *, .tw-meter, .tw-meter *)'
const off = { random: false }

/** Debug controls. Owner: the tweak bar agent. */
export const section: Section = {
  id: 'debug',
  label: 'Debug',
  groups: [
    group('grids', 'Grids', [
      toggle('debug.grid', 'Column grid', false, rule(() => `.tw-fx__grid { display: grid; }`), { ...off, hint: 'The 12 columns (6 on phones) with the gutter and gap the page uses.' }),
      range('debug.gridOpacity', 'Grid strength', 0.08, 0.02, 0.4, 0.01, '--tw-grid-a', off),
      toggle('debug.baseline', 'Baseline grid', false, rule(() => `.tw-fx__baseline { display: block; }`), off),
      range('debug.baselineStep', 'Baseline step', 8, 2, 48, 1, '--tw-baseline', { ...off, unit: 'px' }),
      toggle('debug.canvas', 'Design canvas', false, rule(() => `.tw-fx__canvas { display: block; }`), { ...off, hint: 'Lines every 100 design pixels of the 1440 by 900 (or 390 by 844) canvas.' }),
    ]),
    group('boxes', 'Boxes', [
      toggle('debug.outline', 'Outline every element', false, rule(() => `body *${NOT_BAR} { outline: 1px solid rgb(255 0 90 / 0.35) !important; outline-offset: -1px !important; }`), off),
      toggle('debug.koi', 'Koi anchors and avoid boxes', false, rule(() =>
        [
          `:is(.koi-spot, .koi-anchor, [data-koi-anchor])${NOT_BAR} { outline: 3px solid #f73c3c !important; outline-offset: 4px; border-radius: 50%; z-index: 99; }`,
          `[data-koi-avoid]${NOT_BAR} { outline: 1px dashed rgb(0 110 255 / 0.75) !important; outline-offset: 2px; }`,
          `[data-koi-night] { outline: 2px dotted rgb(130 0 255 / 0.8) !important; outline-offset: -2px; }`,
          `[data-koi-space] { outline: 2px solid rgb(0 160 90 / 0.5) !important; outline-offset: -3px; }`,
        ].join('\n'),
      ), { ...off, hint: 'Red rings: rest spots. Blue: text the koi swims around. Green: the space it swims in.' }),
      toggle('debug.plates', 'Plate boxes', false, rule(() => `.ink-plate { outline: 1px dashed rgb(0 150 110 / 0.8) !important; outline-offset: -1px; }`), { ...off, hint: 'The boxes the canvas draws each ink plate into.' }),
    ]),
    group('meters', 'Meters', [
      toggle('debug.fps', 'Frame meter', false, { engine: (v) => setMeter(Boolean(v)) }, { ...off, hint: 'Frames per second, average and worst frame time. Red bars are frames over 20 ms.' }),
      range('debug.slow', 'Slow motion', 1, 1, 10, 0.5, '--tw-slow', { ...off, unit: '×', hint: 'Stretches every stylesheet transition so a hover can be studied.' }),
    ]),
    group('actions', 'Actions', [
      action('debug.all', 'Copy every value as JSON', () => {
        const all = Object.fromEntries((window.__tweaks?.list() ?? []).map((r) => [r.id, r.value]))
        void window.__tweaks?.store.copy(JSON.stringify(all, null, 2), 'Every value copied')
      }, 'Defaults included, for a full record of a look.'),
      action('debug.preloader', 'Show the preloader on next load', () => {
        sessionStorage.removeItem('nijimi:preloaded')
        window.__tweaks?.store.notify('The next load shows the preloader')
      }),
      action('debug.reload', 'Reload the page', () => location.reload()),
    ]),
  ],
}
