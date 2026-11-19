import type { Control, Group, Section, Value } from './types'

/** A control with the section and group it lives in. */
export type Entry = { control: Control; section: Section; group: Group; order: number }

/** A flat, ordered index of every control. */
export type Registry = { list: Entry[]; byId: Map<string, Entry>; sections: Section[] }

/** Builds the index; later duplicates of an id are ignored (and reported in development). */
export function buildRegistry(sections: Section[]): Registry {
  const list: Entry[] = []
  const byId = new Map<string, Entry>()
  for (const section of sections) {
    for (const group of section.groups) {
      for (const control of group.controls) {
        if (byId.has(control.id)) {
          if (process.env.NODE_ENV !== 'production') console.warn(`[tweaks] duplicate control id ${control.id}`)
          continue
        }
        const entry = { control, section, group, order: list.length }
        list.push(entry)
        byId.set(control.id, entry)
      }
    }
  }
  return { list, byId, sections }
}

/** Value equality, including ease arrays. */
export function same(a: Value | undefined, b: Value | undefined): boolean {
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((v, i) => Math.abs(v - b[i]) < 1e-6)
  if (typeof a === 'number' && typeof b === 'number') return Math.abs(a - b) < 1e-9
  return a === b
}

/** Whether a stored value fits a control (type and bounds), returning the cleaned value or undefined. */
export function fit(control: Control, value: unknown): Value | undefined {
  switch (control.type) {
    case 'range': {
      const v = Number(value)
      if (!Number.isFinite(v)) return undefined
      return Math.min(control.max, Math.max(control.min, v))
    }
    case 'toggle':
      return typeof value === 'boolean' ? value : undefined
    case 'select':
      return typeof value === 'string' && control.options.some((o) => o.value === value) ? value : undefined
    case 'color':
      return typeof value === 'string' && /^#([0-9a-f]{6}|[0-9a-f]{8})$/i.test(value) ? value.toLowerCase() : undefined
    case 'ease':
      return Array.isArray(value) && value.length === 4 && value.every((v) => Number.isFinite(v)) ? (value.map(Number) as [number, number, number, number]) : undefined
    default:
      return undefined
  }
}

/** The value a control is showing a user: label for selects, unit for ranges, cubic-bezier for eases. */
export function describe(control: Control, value: Value): string {
  switch (control.type) {
    case 'range':
      return `${+Number(value).toFixed(4)}${control.unit ?? ''}`
    case 'toggle':
      return value ? 'on' : 'off'
    case 'select':
      return control.options.find((o) => o.value === value)?.label ?? String(value)
    case 'ease':
      return `cubic-bezier(${(value as number[]).map((v) => +v.toFixed(3)).join(', ')})`
    default:
      return String(value)
  }
}
