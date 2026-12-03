import { DISPLAY, LABEL, TEXT, group, n, range, rule, select, toggle } from '../define'
import { DISPLAY_FACES, MONO_FACES, TEXT_FACES, loadFace, stackOf } from '../fonts'
import type { Section, Value } from '../types'

const load = (v: Value) => void loadFace(String(v))
const BODY = ':is(body, .t-body, .inner-page p, .inner-page li, .inner-page dd)'

/** Type controls. Owner: the tweak bar agent. */
export const section: Section = {
  id: 'type',
  label: 'Type',
  groups: [
    group('display', 'Display face', [
      select('type.display.face', 'Face', 'teodor', [['teodor', 'Teodor'], ...DISPLAY_FACES.map((f): [string, string] => [f.slug, f.label])], {
        attr: 'data-tw-display',
        engine: load,
        rule: (v) => `html:root { --font-display: ${stackOf(String(v))}, var(--ff-display), serif; --font-display-italic: ${stackOf(String(v))}, var(--ff-display-italic), serif; }`,
      }, { hint: 'Every heading, name, standfirst and lead. Faces load when chosen.' }),
      range('type.display.weight', 'Weight', 540, 100, 900, 10, '--tw-display-weight', { wild: [200, 560], hint: 'Variable faces move smoothly, static ones snap to their nearest cut.' }),
      range('type.display.tracking', 'Tracking', 0, -0.08, 0.2, 0.001, '--tw-display-tracking', { unit: 'em', wild: [-0.035, 0.05], hint: 'Added to each role’s own tracking.' }),
      range('type.display.leading', 'Line height', 1, 0.7, 1.8, 0.01, '--tw-display-leading', { unit: '×', wild: [0.86, 1.3] }),
      range('type.display.words', 'Word spacing', 0, -0.2, 1, 0.01, rule((v) => `${DISPLAY} { word-spacing: ${n(v)}em; }`), { unit: 'em', wild: [-0.06, 0.25] }),
      toggle('type.display.italic', 'Italic emphasis', true, rule(() => `.t-em { font-style: normal; }`), { hint: 'The one italic word in a display line.' }),
      toggle('type.display.emRed', 'Red emphasis', false, rule(() => `.t-em { color: var(--color-vermilion-text); }`)),
      select('type.display.case', 'Case', 'none', [['none', 'As written'], ['uppercase', 'Capitals'], ['small-caps', 'Small capitals'], ['lowercase', 'Lower case']], rule((v) =>
        v === 'small-caps' ? `${DISPLAY}:not(.label) { font-variant-caps: all-small-caps; }` : `${DISPLAY}:not(.label) { text-transform: ${v}; }`,
      )),
      select('type.display.wrap', 'Headline wrap', 'balance', [['balance', 'Balance'], ['pretty', 'Pretty'], ['wrap', 'Plain'], ['stable', 'Stable']], rule((v) => `${DISPLAY} { text-wrap: ${v}; }`)),
    ]),
    group('display-axes', 'Face axes', [
      range('type.fraunces.opsz', 'Optical size', 0, 0, 144, 1, rule((v) => `html[data-tw-display='fraunces'] ${DISPLAY} { --tw-fr-opsz: "opsz" ${v}, ; }`), { when: { id: 'type.display.face', is: ['fraunces'] }, hint: '0 follows the size.' }),
      range('type.fraunces.soft', 'Soft', 0, 0, 100, 1, '--tw-fr-soft', { when: { id: 'type.display.face', is: ['fraunces'] } }),
      range('type.fraunces.wonk', 'Wonk', 0, 0, 1, 1, '--tw-fr-wonk', { when: { id: 'type.display.face', is: ['fraunces'] }, hint: 'Fraunces’ leaning n, m and h.' }),
      range('type.newsreader.opsz', 'Optical size', 0, 0, 72, 1, rule((v) => `html[data-tw-display='newsreader'] ${DISPLAY} { font-variation-settings: "opsz" ${v}; }`), { when: { id: 'type.display.face', is: ['newsreader'] }, hint: '0 follows the size.' }),
    ]),
    group('size', 'Sizes', [
      range('type.root', 'All type', 1, 0.6, 1.6, 0.01, '--tw-type-scale', { unit: '×', wild: [0.88, 1.14], hint: 'Scales every type role at once.' }),
      range('type.size.display', 'Display roles', 1, 0.5, 2, 0.01, '--tw-size-display', { unit: '×', wild: [0.82, 1.25] }),
      range('type.size.title', 'Title', 1, 0.4, 2.2, 0.01, '--tw-size-title', { unit: '×', wild: [0.8, 1.3] }),
      range('type.size.name', 'Name', 1, 0.4, 2.2, 0.01, '--tw-size-name', { unit: '×', wild: [0.8, 1.3] }),
      range('type.size.standfirst', 'Standfirst', 1, 0.4, 2.2, 0.01, '--tw-size-standfirst', { unit: '×', wild: [0.82, 1.2], hint: 'The hero sentence.' }),
      range('type.size.lead', 'Lead', 1, 0.4, 2.2, 0.01, '--tw-size-lead', { unit: '×', wild: [0.85, 1.2] }),
      range('type.standfirst.width', 'Standfirst measure', 1, 0.5, 2, 0.01, '--tw-standfirst-w', { unit: '×', wild: [0.85, 1.25] }),
    ]),
    group('text', 'Text face', [
      select('type.text.face', 'Face', 'roobert', [['roobert', 'Roobert'], ...TEXT_FACES.map((f): [string, string] => [f.slug, f.label])], {
        attr: 'data-tw-text',
        engine: load,
        rule: (v) => `html:root { --font-text: ${stackOf(String(v))}, var(--ff-text), sans-serif; }`,
      }),
      range('type.text.weight', 'Weight', 460, 300, 700, 10, '--tw-text-weight', { wild: [340, 480] }),
      range('type.text.size', 'Size', 1, 0.7, 1.5, 0.01, '--tw-text-size', { unit: '×', wild: [0.92, 1.12] }),
      range('type.text.leading', 'Line height', 1.55, 1, 2.2, 0.01, '--tw-text-leading', { wild: [1.4, 1.75] }),
      range('type.text.tracking', 'Tracking', 0, -0.05, 0.12, 0.001, rule((v) => `${TEXT} { letter-spacing: ${n(v)}em; }`), { unit: 'em', wild: [-0.012, 0.02] }),
      range('type.text.measure', 'Measure', 62, 28, 110, 1, { css: '--tw-measure', unit: 'ch', rule: (v) => `.body-a { --a-measure-scale: ${n(Number(v) / 62)}; }` }, { unit: 'ch', wild: [48, 74] }),
      range('type.text.paragraph', 'Paragraph space', 0, 0, 2.5, 0.05, rule((v) => `main :is(p, .t-body) + :is(p, .t-body) { margin-top: ${n(v)}em; }`), { unit: 'em', wild: [0, 1] }),
      range('type.mona.width', 'Width', 100, 75, 125, 1, rule((v) => `html[data-tw-text='mona-sans'] ${BODY} { font-stretch: ${v}%; }`), { unit: '%', when: { id: 'type.text.face', is: ['mona-sans'] } }),
      range('type.instrument.width', 'Width', 100, 75, 100, 1, rule((v) => `html[data-tw-text='instrument-sans'] ${BODY} { font-stretch: ${v}%; }`), { unit: '%', when: { id: 'type.text.face', is: ['instrument-sans'] } }),
    ]),
    group('labels', 'Labels', [
      select('type.label.face', 'Face', 'text', [['text', 'Text face'], ['display', 'Display face'], ...MONO_FACES.map((f): [string, string] => [f.slug, f.label])], {
        engine: load,
        rule: (v) => `html:root { --tw-label-font: ${v === 'display' ? 'var(--font-display)' : `${stackOf(String(v))}, var(--font-text)`}; }`,
      }),
      range('type.label.size', 'Size', 1, 0.6, 1.8, 0.01, '--tw-label-size', { unit: '×', wild: [0.88, 1.2] }),
      range('type.label.weight', 'Weight', 640, 300, 800, 10, '--tw-label-weight', { wild: [380, 620] }),
      range('type.label.tracking', 'Tracking', 0.16, -0.05, 0.45, 0.005, '--tw-label-tracking', { unit: 'em', wild: [0.06, 0.28] }),
      select('type.label.case', 'Case', 'uppercase', [['uppercase', 'Capitals'], ['none', 'As written'], ['small-caps', 'Small capitals'], ['lowercase', 'Lower case']], rule((v) =>
        v === 'small-caps' ? `${LABEL} { text-transform: none; font-variant-caps: all-small-caps; }` : `${LABEL} { text-transform: ${v}; }`,
      )),
    ]),
    group('features', 'OpenType', [
      select('type.ot.ligatures', 'Ligatures', 'normal', [['normal', 'Common'], ['none', 'None'], ['discretionary', 'Discretionary'], ['historical', 'Historical']], rule((v) =>
        `body, ${DISPLAY} { font-variant-ligatures: ${v === 'none' ? 'none' : v === 'discretionary' ? 'common-ligatures discretionary-ligatures' : 'common-ligatures discretionary-ligatures historical-ligatures'}; }`,
      )),
      select('type.ot.figures', 'Figures', 'normal', [['normal', 'Default'], ['oldstyle-nums', 'Old-style'], ['lining-nums', 'Lining'], ['tabular-nums', 'Tabular'], ['slashed-zero', 'Slashed zero']], rule((v) => `body, ${DISPLAY} { font-variant-numeric: ${v}; }`)),
      select('type.ot.set', 'Stylistic set', 'none', [['none', 'None'], ['ss01', 'ss01'], ['ss02', 'ss02'], ['ss03', 'ss03'], ['ss04', 'ss04'], ['ss05', 'ss05'], ['salt', 'Alternates'], ['swsh', 'Swashes']], rule((v) => `${DISPLAY} { font-feature-settings: "${v}" 1; }`), { hint: 'Display type. Faces without the set ignore it.' }),
      toggle('type.ot.kerning', 'Kerning', true, rule(() => `body, ${DISPLAY} { font-kerning: none; }`)),
    ]),
    group('rendering', 'Rendering', [
      select('type.render.smoothing', 'Smoothing', 'antialiased', [['antialiased', 'Greyscale'], ['subpixel-antialiased', 'Subpixel'], ['auto', 'System']], rule((v) => `body { -webkit-font-smoothing: ${v}; -moz-osx-font-smoothing: ${v === 'antialiased' ? 'grayscale' : 'auto'}; }`)),
      select('type.render.mode', 'Text rendering', 'optimizeLegibility', [['optimizeLegibility', 'Legibility'], ['geometricPrecision', 'Precision'], ['optimizeSpeed', 'Speed'], ['auto', 'Auto']], rule((v) => `body { text-rendering: ${v}; }`)),
      select('type.render.hyphens', 'Hyphenation', 'manual', [['manual', 'Manual'], ['auto', 'Automatic'], ['none', 'None']], rule((v) => `body, .t-body, .inner-page p { hyphens: ${v}; -webkit-hyphens: ${v}; }`)),
      select('type.render.wrap', 'Paragraph wrap', 'pretty', [['pretty', 'Pretty'], ['balance', 'Balance'], ['wrap', 'Plain']], rule((v) => `p { text-wrap: ${v}; }`)),
      toggle('type.render.synthesis', 'Faux bold and italic', false, rule(() => `body { font-synthesis: weight style; }`), { hint: 'Lets the browser fake cuts a face does not have.' }),
    ]),
  ],
}
