// Contract between the tweak bar and everything it tunes. Sections declare controls; the store applies values.

/** One value the bar can set. Every control's `default` is the site as built, so a reset returns to it exactly. */
export type Control =
  | (Base & { type: 'range'; default: number; min: number; max: number; step: number; unit?: string; log?: boolean })
  | (Base & { type: 'toggle'; default: boolean })
  | (Base & { type: 'select'; default: string; options: { value: string; label: string }[] })
  | (Base & { type: 'color'; default: string })
  | (Base & { type: 'ease'; default: [number, number, number, number] })
  | (Base & { type: 'action'; run: () => void })

/** What every control shares. `id` is global and stable (dotted, e.g. `koi.speed`): it keys saved values and diffs. */
type Base = {
  id: string
  label: string
  hint?: string
  // Kept out of "Surprise me" and "Nudge" when false (defaults to true for ranges, selects, toggles and colours).
  random?: boolean
  // Range the randomiser stays inside, when narrower than min..max.
  wild?: [number, number]
  apply?: Apply
  // Shown (and randomised) only while another control holds one of these values, e.g. a face's own axes.
  when?: { id: string; is: Value[] }
}

/** How a value reaches the page. Any combination may be set; actions ignore it. */
export type Apply = {
  // A custom property on <html>: numbers get `unit` appended, toggles write 1 or 0, eases write cubic-bezier().
  css?: string
  unit?: string
  // An attribute on <html>: toggles add or remove it, selects write the value.
  attr?: string
  // CSS text added to the bar's stylesheet while the value differs from the default (or always, with `always`).
  rule?: (value: Value) => string
  always?: boolean
  // A runtime engine setter, called once at start with the saved value and on every change.
  engine?: (value: Value) => void
}

export type Value = number | boolean | string | [number, number, number, number]

/** A titled group of controls inside a section. */
export type Group = { id: string; label: string; controls: Control[] }

/** One section of the bar, e.g. Type or Koi. */
export type Section = { id: string; label: string; groups: Group[] }
