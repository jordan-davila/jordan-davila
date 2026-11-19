import { DISPLAY, color, group, n, range, rule, select, toggle } from '../define'
import type { Section, Value } from '../types'

const glow = '0 0 var(--tw-outline-blur, 6px) var(--ground), 0 0 var(--tw-outline-core, 2px) var(--ground)'
const misreg = 'var(--tw-mr-x, 2px) var(--tw-mr-y, 1px) 0 color-mix(in srgb, var(--color-vermilion) var(--tw-mr-a, 0%), transparent)'
const misregRule = (name: string, unit: string) => rule((v: Value) =>
  `html:root { ${name}: ${n(v)}${unit}; }\n${DISPLAY} { text-shadow: ${misreg}; }\n[data-koi-avoid]${DISPLAY}, [data-koi-avoid] ${DISPLAY} { text-shadow: ${misreg}, ${glow}; }`,
)
const shadow = 'var(--tw-shx, 0px) var(--tw-shy, 18px) var(--tw-shb, 34px) var(--tw-shs, -10px) color-mix(in srgb, var(--tw-shadow-color, #0e0e0f) var(--tw-sha, 0%), transparent)'
const shadowRule = (name: string, unit: string) => rule((v: Value) => `html:root { ${name}: ${n(v)}${unit}; ${name}-rest: ${n(v)}${unit}; }\n.frame { box-shadow: ${shadow}; }`)
const pool = (name: string, unit: string) => rule((v: Value) =>
  `html:root { ${name}: ${n(v)}${unit}; }\n.kanji-title__glyphs::after { content: ''; position: absolute; left: 50%; top: var(--tw-pool-y, 88%); width: var(--tw-pool-w, 90%); height: calc(var(--tw-pool-w, 90%) * 0.22); translate: -50% -50%; border-radius: 50%; background: radial-gradient(closest-side, color-mix(in srgb, var(--color-ink) var(--tw-pool-a, 0%), transparent), transparent); filter: blur(var(--tw-pool-blur, 12px)); pointer-events: none; mix-blend-mode: multiply; }\n[data-tone='night'] .kanji-title__glyphs::after { background: radial-gradient(closest-side, color-mix(in srgb, var(--color-night-paper) var(--tw-pool-a, 0%), transparent), transparent); mix-blend-mode: screen; }`,
)
const bleedTarget: Record<string, string> = {
  display: DISPLAY,
  text: `${DISPLAY}, p, .t-body, li`,
  all: `${DISPLAY}, p, .t-body, li, .label, .t-label, a`,
}

/** Sets an attribute on an element of the bar's SVG filter, once the bar has drawn it. */
function filterAttr(selector: string, name: string, value: string) {
  document.querySelector(`#tw-svg ${selector}`)?.setAttribute(name, value)
}

/** Effects and shadows controls. Owner: the tweak bar agent. */
export const section: Section = {
  id: 'effects',
  label: 'Effects and shadows',
  groups: [
    group('outline', 'Text outline', [
      toggle('effects.outline.on', 'Outline over the koi', true, rule(() => `[data-koi-avoid], [data-koi-avoid] * { -webkit-text-stroke: 0 transparent; text-shadow: none; }`), { hint: 'The paper-coloured stroke that keeps text readable when the koi swims under it.' }),
      range('effects.outline.width', 'Stroke', 1, 0, 3, 0.05, '--tw-outline', { unit: '×', wild: [0.6, 1.6] }),
      range('effects.outline.blur', 'Halo', 6, 0, 30, 0.5, '--tw-outline-blur', { unit: 'px', wild: [3, 12] }),
      range('effects.outline.core', 'Inner halo', 2, 0, 12, 0.5, '--tw-outline-core', { unit: 'px', wild: [1, 4] }),
    ]),
    group('scroll-shadow', 'Scroll shadow', [
      range('effects.shadow.opacity', 'Opacity', 0, 0, 0.8, 0.01, shadowRule('--tw-sha', '%'), { wild: [0, 0.3], hint: 'A paper shadow under each hanging scroll.' }),
      range('effects.shadow.x', 'Offset x', 0, -60, 60, 1, shadowRule('--tw-shx', 'px'), { unit: 'px', wild: [-12, 12] }),
      range('effects.shadow.y', 'Offset y', 18, -40, 120, 1, shadowRule('--tw-shy', 'px'), { unit: 'px', wild: [6, 40] }),
      range('effects.shadow.blur', 'Blur', 34, 0, 160, 1, shadowRule('--tw-shb', 'px'), { unit: 'px', wild: [12, 70] }),
      range('effects.shadow.spread', 'Spread', -10, -60, 60, 1, shadowRule('--tw-shs', 'px'), { unit: 'px', wild: [-20, 4] }),
      color('effects.shadow.color', 'Colour', '#0e0e0f', rule((v) => `html:root { --tw-shadow-color: ${v}; }`)),
      range('effects.shadow.lift', 'Hover lift', 0, 0, 40, 1, rule((v) =>
        `.frame { transition: translate calc(0.5s * var(--tw-dur, 1)) var(--ease), box-shadow calc(0.5s * var(--tw-dur, 1)) var(--ease); }\n.frame[data-open] { translate: 0 ${-Number(v)}px; --tw-shy: calc(var(--tw-shy-rest, 18px) + ${n(Number(v) * 0.9)}px); --tw-shb: calc(var(--tw-shb-rest, 34px) + ${n(Number(v) * 1.4)}px); }`,
      ), { unit: 'px', wild: [0, 10], hint: 'The scroll rises off the paper while hovered or focused.' }),
    ]),
    group('pool', 'Ink pools', [
      range('effects.pool.opacity', 'Under giant characters', 0, 0, 0.7, 0.01, pool('--tw-pool-a', '%'), { wild: [0, 0.3], hint: 'A faint ink bleed pooled below each title character.' }),
      range('effects.pool.y', 'Depth', 88, 40, 130, 1, pool('--tw-pool-y', '%'), { unit: '%', wild: [80, 100] }),
      range('effects.pool.width', 'Width', 90, 20, 200, 1, pool('--tw-pool-w', '%'), { unit: '%', wild: [60, 130] }),
      range('effects.pool.blur', 'Softness', 12, 0, 60, 1, pool('--tw-pool-blur', 'px'), { unit: 'px', wild: [6, 28] }),
    ]),
    group('print', 'Print', [
      range('effects.misreg.opacity', 'Misregistration', 0, 0, 1, 0.01, misregRule('--tw-mr-a', '%'), { wild: [0, 0.6], hint: 'A vermilion second impression under display type, offset like a slipped plate.' }),
      range('effects.misreg.x', 'Slip x', 2, -12, 12, 0.5, misregRule('--tw-mr-x', 'px'), { unit: 'px', wild: [-4, 4] }),
      range('effects.misreg.y', 'Slip y', 1, -12, 12, 0.5, misregRule('--tw-mr-y', 'px'), { unit: 'px', wild: [-3, 3] }),
      range('effects.bleed.amount', 'Wet ink type', 0, 0, 14, 0.1, {
        engine: (v) => filterAttr('feDisplacementMap', 'scale', String(v)),
        rule: () => `:is(${bleedTarget.display}) { filter: url(#tw-bleed); }`,
      }, { wild: [0, 3], hint: 'Roughens the edges of Latin type as if it bled into the paper.' }),
      range('effects.bleed.grain', 'Bleed grain', 0.9, 0.05, 3, 0.01, { engine: (v) => filterAttr('feTurbulence', 'baseFrequency', String(v)) }, { wild: [0.4, 1.6] }),
      select('effects.bleed.scope', 'Bleed reaches', 'display', [['display', 'Display type'], ['text', 'Display and text'], ['all', 'Everything']], rule((v) => `:is(${bleedTarget[String(v)]}) { filter: url(#tw-bleed); }`), { random: false }),
    ]),
    group('seals', 'Seals and dots', [
      range('effects.seal.tilt', 'Seal tilt', 0, -45, 45, 0.5, rule((v) => `html:root { --tw-tilt: ${v}deg; }\n:is(.seal, .hero__seal, .home-contact__seal) { rotate: calc(var(--tw-tilt, 0deg) + sin(sibling-index() * 2.4) * var(--tw-jitter, 0deg)); }`), { unit: '°', wild: [-8, 8] }),
      range('effects.seal.jitter', 'Jitter', 0, 0, 30, 0.5, rule((v) => `html:root { --tw-jitter: ${v}deg; }\n:is(.seal, .hero__seal, .home-contact__seal, .dot, .nav__dot) { rotate: calc(var(--tw-tilt, 0deg) + sin(sibling-index() * 2.4) * var(--tw-jitter, 0deg)); }`), { unit: '°', wild: [0, 8], hint: 'Each seal and dot sits a little crooked, like a hand-pressed stamp.' }),
      range('effects.dot.scale', 'Dot size', 1, 0.3, 3, 0.01, rule((v) => `.dot { scale: ${n(v)}; } .sheet-progress__dot, .nav__dot { scale: ${n(v)}; }`), { unit: '×', wild: [0.8, 1.5] }),
    ]),
    group('focus', 'Depth of field', [
      range('effects.dof.blur', 'Blur on hover', 0, 0, 10, 0.1, rule((v) =>
        `:is(.panel, .inner-page) :is([data-koi-avoid], .frame) { transition: filter calc(0.4s * var(--tw-dur, 1)) var(--ease), opacity calc(0.4s * var(--tw-dur, 1)) var(--ease); }\nhtml:has(.frame[data-open]) :is(.panel, .inner-page) :is([data-koi-avoid], .frame):not(:is(.work-item, .home-project):has(.frame[data-open]) *, :is(.work-item, .home-project):has(.frame[data-open]) > *, .frame[data-open]) { filter: blur(${n(v)}px); }`,
      ), { unit: 'px', wild: [0, 2], hint: 'While a scroll is open, the rest of the page goes soft.' }),
      range('effects.dof.dim', 'Dim on hover', 0, 0, 1, 0.01, rule((v) =>
        `:is(.panel, .inner-page) :is([data-koi-avoid], .frame) { transition: filter calc(0.4s * var(--tw-dur, 1)) var(--ease), opacity calc(0.4s * var(--tw-dur, 1)) var(--ease); }\nhtml:has(.frame[data-open]) :is(.panel, .inner-page) :is([data-koi-avoid], .frame):not(:is(.work-item, .home-project):has(.frame[data-open]) *, :is(.work-item, .home-project):has(.frame[data-open]) > *, .frame[data-open]) { opacity: ${n(1 - Number(v))}; }`,
      ), { wild: [0, 0.4] }),
    ]),
  ],
}
