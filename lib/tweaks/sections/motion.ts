import { color, ease, group, n, range, rule, select, toggle } from '../define'
import type { Section } from '../types'

const NOT_BAR = ':not(.tw, .tw *)'

/** Motion and interaction controls (the CSS side). Owner: the tweak bar agent. */
export const section: Section = {
  id: 'motion',
  label: 'Motion and interaction',
  groups: [
    group('timing', 'Timing', [
      range('motion.duration', 'Duration', 1, 0, 4, 0.01, '--tw-dur', { unit: '×', wild: [0.5, 1.8], hint: 'Every hover, focus and menu transition in the stylesheets.' }),
      ease('motion.ease', 'Main curve', [0.16, 1, 0.3, 1], '--ease', { hint: 'The site’s --ease: frames, arrows, underlines, header, menu.' }),
      ease('motion.easeSoft', 'Soft curve', [0.25, 0.1, 0.25, 1], '--tw-ease-soft', { hint: 'Fades and colour changes (CSS “ease”).' }),
      toggle('motion.freeze', 'Freeze CSS motion', false, rule(() => `*${NOT_BAR}, *${NOT_BAR}::before, *${NOT_BAR}::after { transition-duration: 0s !important; transition-delay: 0s !important; animation-play-state: paused !important; }`), { random: false, hint: 'Stylesheet transitions and loops only. The canvas has its own switches.' }),
    ]),
    group('frame', 'Frame hover', [
      range('motion.dot.drop', 'Dot drop', 1.5, 0, 6, 0.05, '--tw-dot-drop', { unit: 'rem', wild: [0.4, 3] }),
      ease('motion.dot.ease', 'Dot landing', [0.3, 1.5, 0.5, 1], '--tw-dot-ease'),
      range('motion.dot.delay', 'Dot delay', 0.12, 0, 1, 0.01, '--tw-dot-delay', { unit: 's', wild: [0, 0.3] }),
      range('motion.dot.size', 'Dot size', 0.625, 0.2, 2, 0.005, '--tw-dot-size', { unit: 'rem', wild: [0.4, 1] }),
      range('motion.rod.firm', 'Rods firm up', 2.4, 1, 5, 0.05, '--tw-rod-firm', { unit: '×', wild: [1, 2.6] }),
      range('motion.frame.tone', 'Paper tone', 0.05, 0, 0.3, 0.005, '--tw-frame-tone', { wild: [0, 0.1] }),
    ]),
    group('cue', 'Scroll cue', [
      toggle('motion.cue.on', 'Show', true, rule(() => `.sheet-progress__cue { display: none !important; }\n.sheet-progress .sheet-progress__name[hidden] { display: inline; }`), { hint: 'The word and arrow beside the progress line until the first scroll. Off, the panel’s name stands there from the start.' }),
      range('motion.cue.speed', 'Speed', 1, 0.2, 4, 0.05, '--tw-cue-speed', { unit: '×', wild: [0.6, 1.8] }),
      range('motion.cue.distance', 'Travel', 0.5, 0, 3, 0.05, '--tw-cue-dist', { unit: 'rem', wild: [0.2, 1.2] }),
    ]),
    group('links', 'Links', [
      range('motion.link.thickness', 'Underline weight', 2, 0.5, 6, 0.25, '--tw-link-thick', { unit: 'px', wild: [0.75, 2] }),
      range('motion.link.offset', 'Underline offset', 0.3, 0, 1, 0.01, '--tw-link-offset', { unit: 'em', wild: [0.15, 0.45] }),
      range('motion.link.gap', 'Drawn line gap', 0.35, 0, 1, 0.01, '--tw-ul-gap', { unit: 'em', wild: [0.15, 0.55], hint: 'The line that draws under arrow links and project names.' }),
      select('motion.link.from', 'Line draws from', '0', [['0', 'Left'], ['50%', 'Centre'], ['100%', 'Right']], { css: '--tw-ul-origin' }),
      range('motion.link.arrow', 'Arrow travel', 0.5, 0, 3, 0.05, '--tw-arrow-travel', { unit: 'rem', wild: [0.2, 1.2] }),
      color('motion.link.hover', 'Hover colour', '#f73c3c', rule((v) => `.link:hover { text-decoration-color: ${v}; }`)),
      range('motion.book.scale', 'Book dot swell', 1.12, 1, 2, 0.01, '--tw-book-scale', { unit: '×', wild: [1, 1.35] }),
    ]),
    group('cursor', 'Feeding cursor', [
      toggle('motion.cursor.on', 'Show', true, rule(() => `.feed-cursor { display: none !important; }`)),
      range('motion.cursor.size', 'Size', 1.5, 0.5, 6, 0.05, '--tw-cursor-size', { unit: 'rem', wild: [1, 2.6] }),
      range('motion.cursor.stroke', 'Stroke', 1, 0.5, 6, 0.25, '--tw-cursor-stroke', { unit: 'px', wild: [0.75, 2] }),
      color('motion.cursor.color', 'Colour', '#f73c3c', rule((v) => `.feed-cursor::before { border-color: ${v}; }\n.feed-cursor[data-pressed]::before { background: ${v}; }`)),
      toggle('motion.cursor.fill', 'Filled', false, rule(() => `.feed-cursor::before { background: color-mix(in srgb, var(--color-vermilion) 22%, transparent); }`)),
      select('motion.cursor.blend', 'Blend', 'normal', [['normal', 'Normal'], ['multiply', 'Multiply'], ['difference', 'Difference'], ['exclusion', 'Exclusion']], rule((v) => `.feed-cursor { mix-blend-mode: ${v}; }`)),
      range('motion.cursor.press', 'Press', 0.42, 0, 1.5, 0.01, '--tw-cursor-press', { unit: '×', wild: [0.2, 0.8] }),
      select('motion.cursor.system', 'System cursor', 'auto', [['auto', 'As built'], ['crosshair', 'Crosshair'], ['none', 'Hidden']], rule((v) => `html, html *${NOT_BAR} { cursor: ${v} !important; }`), { random: false }),
    ]),
    group('focus', 'Focus ring', [
      select('motion.focus.style', 'Style', 'solid', [['solid', 'Solid'], ['dashed', 'Dashed'], ['dotted', 'Dotted'], ['double', 'Double']], rule((v) => `:focus-visible${NOT_BAR} { outline-style: ${v} !important; }`)),
      range('motion.focus.width', 'Width', 1.5, 0.5, 6, 0.25, rule((v) => `:focus-visible${NOT_BAR} { outline-width: ${v}px !important; }`), { unit: 'px', wild: [1, 3] }),
      range('motion.focus.offset', 'Offset', 0.35, -0.2, 1.5, 0.01, rule((v) => `:focus-visible${NOT_BAR} { outline-offset: ${n(v)}em !important; }`), { unit: 'em', wild: [0.15, 0.6] }),
      select('motion.focus.color', 'Colour', 'text', [['text', 'Text colour'], ['accent', 'Accent']], rule(() => `:focus-visible${NOT_BAR} { outline-color: var(--color-vermilion) !important; }`)),
    ]),
    group('menu', 'Phone menu', [
      range('motion.menu.duration', 'Open and close', 1, 0, 4, 0.01, '--tw-menu-dur', { unit: '×', wild: [0.6, 1.6] }),
      range('motion.menu.delay', 'Items wait', 0.03, 0, 1, 0.01, '--tw-menu-delay', { unit: 's', wild: [0, 0.2] }),
      range('motion.menu.stagger', 'Item stagger', 0.015, 0, 0.4, 0.005, '--tw-menu-stagger', { unit: 's', wild: [0, 0.08] }),
    ]),
  ],
}
