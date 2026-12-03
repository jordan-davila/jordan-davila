import { action, color, group, n, range, rule, select, toggle } from '../define'
import { ACCENTS } from '../palette'
import type { Section, Value } from '../types'

const token = (name: string) => rule((v: Value) => `html:root { ${name}: ${v}; }`)
const show = (layer: string, more = '') => `.tw-fx__${layer} { display: block; ${more} }`

/** Colour and paper controls. Owner: the tweak bar agent. */
export const section: Section = {
  id: 'colour',
  label: 'Colour and paper',
  groups: [
    group('accent', 'Accent', [
      select('colour.accent', 'Accent family', 'vermilion', Object.entries(ACCENTS).map(([k, a]): [string, string] => [k, a.label]), rule((v) => {
        const a = ACCENTS[String(v)]
        return `html:root { --color-vermilion: ${a.mark}; --color-vermilion-text: ${a.text}; }`
      }), { hint: 'Recolours every red mark the stylesheets draw: dots, seal, cursor, selection, underline. The canvas’s own reds live in Ink and Koi.' }),
    ]),
    group('paper', 'Paper and ink', [
      color('colour.paper', 'Paper', '#f7f7f5', token('--color-paper')),
      color('colour.ink', 'Ink', '#000000', token('--color-ink')),
      color('colour.stone', 'Stone', '#3f3f42', token('--color-stone'), { hint: 'Secondary text.' }),
      color('colour.mist', 'Mist', '#b9b9bb', token('--color-mist')),
      color('colour.hair', 'Hairline', '#0e0e0f42', token('--color-hair')),
      color('colour.ruleStrong', 'Strong hairline', '#0e0e0fa8', rule((v) => `html:root { --rule-strong: ${v}; }`), { hint: 'Underlines, the progress line, ticks.' }),
    ]),
    group('canvas', 'Canvas', [
      action('colour.toCanvas', 'Send paper, ink and red to the canvas', () => {
        const t = window.__tweaks
        if (!t) return
        const value = (id: string, fallback: string) => String(t.get(id) ?? fallback)
        const accent = ACCENTS[value('colour.accent', 'vermilion')]
        const own = value('colour.vermilion', '#e02a22')
        const red = own !== '#e02a22' || !accent || value('colour.accent', 'vermilion') === 'vermilion' ? own : accent.mark
        t.set('ink.paper', value('colour.paper', '#f7f7f5'))
        t.set('ink.ink', value('colour.ink', '#000000'))
        t.set('ink.vermilion', red)
        t.set('koi.crown', red)
      }, 'The koi, the stamps and the paintings are drawn on the canvas, which keeps its own colours (Ink › Canvas colours, Koi › Painted appearance). This copies the paper, ink and red chosen here into them.'),
    ]),
    group('red', 'Red', [
      color('colour.vermilion', 'Vermilion', '#e02a22', token('--color-vermilion')),
      color('colour.redText', 'Red text', '#c8281e', token('--color-vermilion-text')),
    ]),
    group('night', 'Night', [
      color('colour.night', 'Night', '#0e0e0f', token('--color-night')),
      color('colour.nightPaper', 'Night paper', '#f4f4f2', token('--color-night-paper')),
      color('colour.nightStone', 'Night stone', '#d6d6d8', token('--color-night-stone')),
      color('colour.nightHair', 'Night hairline', '#f4f4f23d', token('--color-night-hair')),
    ]),
    group('selection', 'Selection', [
      color('colour.selection', 'Highlight', '#f73c3c', rule((v) => `::selection { background: ${v}; }`)),
      color('colour.selectionText', 'Highlighted text', '#0e0e0f', rule((v) => `::selection { color: ${v}; }`)),
    ]),
    group('texture', 'Paper texture', [
      range('colour.warmth', 'Warmth', 0, -100, 100, 1, rule((v) => show('warm', `background: ${Number(v) > 0 ? '#ffd29a' : '#a9c8ff'}; opacity: ${n(Math.abs(Number(v)) / 100 * 0.32)};`)), { wild: [-25, 45], hint: 'Warms (or cools) the whole sheet, ink included.' }),
      range('colour.fibre', 'Fibre', 0.05, 0, 0.25, 0.001, '--tw-fibre', { wild: [0, 0.09], hint: 'The paper fibre under everything.' }),
      range('colour.fibreSize', 'Fibre scale', 240, 40, 900, 1, '--tw-fibre-size', { unit: 'px', wild: [120, 520] }),
      range('colour.aged', 'Aged paper', 0, 0, 1, 0.01, rule((v) => show('age', `opacity: ${n(v)};`)), { wild: [0, 0.4], hint: 'Foxing and a tea tone, multiplied over the sheet.' }),
    ]),
    group('grain', 'Grain', [
      range('colour.grain', 'Strength', 0.07, 0, 0.5, 0.005, rule((v) => show('grain', `opacity: ${n(v)};`)), { wild: [0, 0.14] }),
      range('colour.grainSize', 'Size', 160, 40, 600, 1, '--tw-grain-size', { unit: 'px', wild: [80, 300] }),
      range('colour.grainSpeed', 'Speed', 8, 0, 30, 1, rule((v) => (Number(v) ? `.tw-fx__grain { animation-duration: ${n(8 / Number(v))}s; }` : `.tw-fx__grain { animation: none; }`)), { unit: 'fps', wild: [0, 14] }),
      select('colour.grainBlend', 'Blend', 'multiply', [['multiply', 'Multiply'], ['overlay', 'Overlay'], ['soft-light', 'Soft light'], ['screen', 'Screen'], ['difference', 'Difference']], rule((v) => `.tw-fx__grain { mix-blend-mode: ${v}; }`)),
    ]),
    group('vignette', 'Vignette', [
      range('colour.vignette', 'Strength', 0.16, 0, 1, 0.01, rule((v) => show('vignette', `opacity: ${n(v)};`)), { wild: [0, 0.4] }),
      range('colour.vignetteSize', 'Clear centre', 55, 0, 100, 1, '--tw-vignette-size', { unit: '%', wild: [30, 75] }),
      color('colour.vignetteColor', 'Colour', '#0e0e0f', rule((v) => `.tw-fx__vignette { --tw-vignette-color: ${v}; }`)),
    ]),
    group('grade', 'Grade', [
      range('colour.contrast', 'Contrast', 1, 0.4, 1.8, 0.01, rule((v) => `.tw-fx__grade { display: block; --tw-g-contrast: ${n(v)}; }`), { wild: [0.9, 1.15], hint: 'A backdrop filter over the page, under the bar.' }),
      range('colour.saturate', 'Saturation', 1, 0, 2.5, 0.01, rule((v) => `.tw-fx__grade { display: block; --tw-g-saturate: ${n(v)}; }`), { wild: [0.6, 1.5] }),
      range('colour.brightness', 'Brightness', 1, 0.5, 1.5, 0.01, rule((v) => `.tw-fx__grade { display: block; --tw-g-brightness: ${n(v)}; }`), { wild: [0.95, 1.04] }),
      range('colour.hue', 'Hue', 0, -180, 180, 1, rule((v) => `.tw-fx__grade { display: block; --tw-g-hue: ${v}deg; }`), { unit: '°', wild: [-30, 30] }),
      range('colour.sepia', 'Sepia', 0, 0, 1, 0.01, rule((v) => `.tw-fx__grade { display: block; --tw-g-sepia: ${n(v)}; }`), { wild: [0, 0.3] }),
      range('colour.blur', 'Blur', 0, 0, 8, 0.1, rule((v) => `.tw-fx__grade { display: block; --tw-g-blur: ${n(v)}px; }`), { unit: 'px', wild: [0, 0], random: false }),
      toggle('colour.negative', 'Negative', false, rule(() => `.tw-fx__grade { display: block; --tw-g-invert: 1; }`), { random: false }),
    ]),
  ],
}
