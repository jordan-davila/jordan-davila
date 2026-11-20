import type { Apply, Control, Group, Value } from './types'

type Extra = { hint?: string; wild?: [number, number]; random?: boolean; when?: { id: string; is: Value[] }; unit?: string; log?: boolean }

/** A slider. `apply` is a custom property name, or a full Apply. */
export function range(id: string, label: string, value: number, min: number, max: number, step: number, apply?: string | Apply, extra: Extra = {}): Control {
  const { unit, log, ...rest } = extra
  const cssUnit = unit === '×' || unit === 'fps' ? '' : unit === '°' ? 'deg' : unit
  return { type: 'range', id, label, default: value, min, max, step, unit, log, apply: typeof apply === 'string' ? { css: apply, unit: cssUnit } : apply, ...rest }
}

/** An on/off switch. */
export function toggle(id: string, label: string, value: boolean, apply?: Apply, extra: Extra = {}): Control {
  return { type: 'toggle', id, label, default: value, apply, ...extra }
}

/** A choice from a list; options are `[value, label]` pairs. */
export function select(id: string, label: string, value: string, options: [string, string][], apply?: Apply, extra: Extra = {}): Control {
  return { type: 'select', id, label, default: value, options: options.map(([v, l]) => ({ value: v, label: l })), apply, ...extra }
}

/** A colour as #rrggbb or #rrggbbaa. */
export function color(id: string, label: string, value: string, apply?: Apply, extra: Extra = {}): Control {
  return { type: 'color', id, label, default: value, apply, ...extra }
}

/** A cubic-bezier curve. */
export function ease(id: string, label: string, value: [number, number, number, number], apply?: string | Apply, extra: Extra = {}): Control {
  return { type: 'ease', id, label, default: value, apply: typeof apply === 'string' ? { css: apply } : apply, ...extra }
}

/** A button. */
export function action(id: string, label: string, run: () => void, hint?: string): Control {
  return { type: 'action', id, label, run, hint }
}

/** A titled group. */
export function group(id: string, label: string, controls: Control[]): Group {
  return { id, label, controls }
}

/** A rule that applies while the value differs from the default: `css(v)` returns the stylesheet text. */
export function rule(css: (value: Value) => string, more: Omit<Apply, 'rule'> = {}): Apply {
  return { rule: css, ...more }
}

/** Display type, every role that is set in the display face. */
export const DISPLAY = ':is(h1, h2, h3, .t-lead, .t-name, .t-standfirst, .menu__en, .home-contact__book .book__label, .body-a :is(.a-title, .a-hero__sentence, .a-hero__lead, .a-statement, .a-lines, .a-entry__name, .a-project__name, .a-out .arrow-link__label, .a-cta))'

/** Running text in the text face. */
export const TEXT = ':is(body, .t-body)'

/** Small uppercase labels. */
export const LABEL = ':is(.label, .body-a :is(.a-hero__label, .a-hero__count, .a-out__label, .a-next__kicker, .a-filters__label, .a-filters__count, .a-media__toggle))'

/** Formats a number for CSS without float noise. */
export function n(value: Value, digits = 4): string {
  return String(Math.round(Number(value) * 10 ** digits) / 10 ** digits)
}
