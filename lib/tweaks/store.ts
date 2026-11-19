import { buildRegistry, describe, fit, same, type Entry, type Registry } from './registry'
import { canRandomise, nudge as nudgeValue, surprise as surpriseValue } from './random'
import { decodeShare, encodeShare } from './share'
import type { Control, Section, Value } from './types'

/** Changed values keyed by control id; defaults are never stored. */
export type Values = Record<string, Value>

/** Panel preferences, kept apart from the values. */
export type Ui = {
  open: boolean
  dock: 'right' | 'left'
  width: number
  collapsed: boolean
  temperature: number
  changedOnly: boolean
  folded: string[]
  peek: boolean
}

/** A named set of values. */
export type Snapshot = { id: string; name: string; values: Values; at: number }

/** A shared look waiting for keep or discard. */
export type Pending = { values: Values; previous: Values; count: number }

declare global {
  interface Window {
    /** The tweak store for scripted checks (development, or production with the bar enabled). */
    __tweaks?: {
      set: (id: string, value: Value) => void
      get: (id: string) => Value | undefined
      reset: (id: string) => void
      resetAll: () => void
      list: () => { id: string; value: Value; default: Value; changed: boolean }[]
      store: TweakStore
    }
    __nijimiTweakStore?: TweakStore
  }
}

/** localStorage keys. */
export const KEYS = { values: 'nijimi-tweaks-v1', ui: 'nijimi-tweaks-ui-v1', saved: 'nijimi-tweaks-saved-v1', paint: 'nijimi-tweaks-paint-v1', flag: 'nijimi-tweaks-on' }

const UI_DEFAULT: Ui = { open: false, dock: 'right', width: 400, collapsed: false, temperature: 0.55, changedOnly: false, folded: [], peek: true }
const REFLOW = new Set(['type', 'layout', 'chrome'])

const read = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key)
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback
  } catch {
    return fallback
  }
}
const write = (key: string, data: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(data))
  } catch {}
}

/** Formats a value for a custom property. */
export function cssValue(control: Control, value: Value, unit = ''): string {
  if (typeof value === 'boolean') return value ? '1' : '0'
  if (Array.isArray(value)) return `cubic-bezier(${value.join(', ')})`
  if (typeof value === 'number') return `${+value.toFixed(5)}${unit}`
  return control.type === 'select' && unit ? `${value}${unit}` : String(value)
}

/** The tweak bar's state: values, history, locks, snapshots, slots, presets, randomness and how values reach the page. */
export class TweakStore {
  reg: Registry
  ui: Ui
  snapshots: Snapshot[]
  slots: { a: Values | null; b: Values | null; on: 'a' | 'b' | null }
  pending: Pending | null = null
  comparing = false
  toast: { text: string; at: number } | null = null
  version = 0
  // Whether the panel has been opened in this page's life (it stays mounted, hidden, after the first open).
  everOpened = false

  private values: Values = {}
  private unknown: Values = {}
  private locks = new Set<string>()
  private past: Values[] = []
  private future: Values[] = []
  private last = { id: '', at: 0 }
  private gestureBase: Values | null = null
  private listeners = new Set<() => void>()
  private applied = new Map<string, Value>()
  private ruleEl: HTMLStyleElement | null = null
  private timers: Record<string, number> = {}

  constructor(sections: Section[]) {
    this.reg = buildRegistry(sections)
    const stored = read<{ values: Record<string, unknown>; locks: string[] }>(KEYS.values, { values: {}, locks: [] })
    this.values = this.clean(stored.values, true)
    this.locks = new Set(stored.locks)
    this.ui = read(KEYS.ui, UI_DEFAULT)
    this.everOpened = this.ui.open
    const saved = read<{ snapshots: Snapshot[]; a: Values | null; b: Values | null; on: 'a' | 'b' | null }>(KEYS.saved, { snapshots: [], a: null, b: null, on: null })
    this.snapshots = saved.snapshots
    this.slots = { a: saved.a, b: saved.b, on: saved.on }
  }

  // ---------- Subscription ----------

  /** Subscribes to every change; returns the unsubscribe. */
  subscribe = (fn: () => void) => {
    this.listeners.add(fn)
    return () => void this.listeners.delete(fn)
  }

  /** A number that changes with every change, for useSyncExternalStore. */
  getVersion = () => this.version

  private emit() {
    this.version++
    for (const fn of this.listeners) fn()
  }

  /** Re-indexes when the section files change (hot reload, or the engine agent filling its sections). */
  setSections(sections: Section[]) {
    if (sections === this.reg.sections) return
    this.reg = buildRegistry(sections)
    this.values = this.clean({ ...this.unknown, ...this.values }, true)
    this.applyAll(true)
    this.emit()
  }

  // ---------- Reading ----------

  /** The current value of a control (its default when unchanged). */
  get = (id: string): Value | undefined => {
    if (id in this.values) return this.values[id]
    return (this.reg.byId.get(id)?.control as { default?: Value } | undefined)?.default
  }

  /** Whether a control differs from its default. */
  isChanged = (id: string) => id in this.values

  /** Whether a control is locked against randomness. */
  isLocked = (id: string) => this.locks.has(id)

  /** Whether a control's `when` condition holds. */
  isVisible(entry: Entry): boolean {
    const w = entry.control.when
    if (!w) return true
    const v = this.get(w.id)
    return w.is.some((x) => same(x, v))
  }

  /** The changed values (a copy). */
  changed(): Values {
    return { ...this.values }
  }

  /** How many controls differ from default, overall or in one section. */
  count(sectionId?: string): number {
    let total = 0
    for (const id in this.values) if (!sectionId || this.reg.byId.get(id)?.section.id === sectionId) total++
    return total
  }

  get canUndo() {
    return this.past.length > 0
  }

  get canRedo() {
    return this.future.length > 0
  }

  // ---------- Writing ----------

  /** Sets one control. Repeated changes to the same control within a moment, or inside a gesture, are one undo step. */
  set = (id: string, value: Value) => {
    const entry = this.reg.byId.get(id)
    if (!entry || entry.control.type === 'action') return
    const v = fit(entry.control, value)
    if (v === undefined || same(v, this.get(id))) return
    this.record(id)
    const next = { ...this.values }
    if (same(v, (entry.control as { default: Value }).default)) delete next[id]
    else next[id] = v
    this.values = next
    this.commit([id])
  }

  /** Resets one control to its default. */
  reset = (id: string) => {
    const entry = this.reg.byId.get(id)
    if (entry && entry.control.type !== 'action') this.set(id, (entry.control as { default: Value }).default)
  }

  /** Resets every control in a section. */
  resetSection(sectionId: string) {
    const next = { ...this.values }
    for (const id in next) if (this.reg.byId.get(id)?.section.id === sectionId) delete next[id]
    this.replace(next)
  }

  /** Resets everything. */
  resetAll = () => this.replace({})

  /** Replaces the whole set as one undo step. */
  replace(next: Values, history = true) {
    const clean = this.clean(next)
    const before = this.values
    if (history) this.push(before)
    this.values = clean
    this.commit(this.diff(before, clean))
  }

  /** Starts or ends a pointer gesture: everything between is one undo step. */
  gesture(on: boolean) {
    if (on) {
      if (!this.gestureBase) this.gestureBase = { ...this.values }
      return
    }
    const base = this.gestureBase
    this.gestureBase = null
    if (base && this.diff(base, this.values).length) this.push(base)
    this.last = { id: '', at: 0 }
  }

  undo = () => {
    const prev = this.past.pop()
    if (!prev) return
    this.future.push(this.values)
    const before = this.values
    this.values = prev
    this.last = { id: '', at: 0 }
    this.commit(this.diff(before, prev))
  }

  redo = () => {
    const next = this.future.pop()
    if (!next) return
    this.past.push(this.values)
    const before = this.values
    this.values = next
    this.last = { id: '', at: 0 }
    this.commit(this.diff(before, next))
  }

  /** Locks or unlocks a control against randomness. */
  lock(id: string, on: boolean) {
    if (on) this.locks.add(id)
    else this.locks.delete(id)
    this.persist()
    this.emit()
  }

  // ---------- Randomness ----------

  private eligible(sectionId?: string) {
    return this.reg.list.filter((e) => (!sectionId || e.section.id === sectionId) && canRandomise(e.control) && !this.locks.has(e.control.id) && this.isVisible(e))
  }

  /** Randomises every unlocked control (or one section's) inside its wild range, `temperature` of the way. */
  surprise(sectionId?: string) {
    const next = { ...this.values }
    for (const e of this.eligible(sectionId)) next[e.control.id] = surpriseValue(e.control, this.get(e.control.id)!, this.ui.temperature)
    this.replace(next)
    this.notify(sectionId ? `Surprised ${this.reg.sections.find((s) => s.id === sectionId)?.label ?? sectionId}` : 'Surprise')
  }

  /** Small random steps from the current values. */
  nudge(sectionId?: string) {
    const next = { ...this.values }
    for (const e of this.eligible(sectionId)) next[e.control.id] = nudgeValue(e.control, this.get(e.control.id)!)
    this.replace(next)
  }

  // ---------- Snapshots, slots, presets ----------

  saveSnapshot(name: string) {
    const snap = { id: Math.random().toString(36).slice(2, 9), name: name.trim() || `Look ${this.snapshots.length + 1}`, values: { ...this.values }, at: Date.now() }
    this.snapshots = [snap, ...this.snapshots]
    this.persistSaved()
    this.notify(`Saved “${snap.name}”`)
  }

  renameSnapshot(id: string, name: string) {
    this.snapshots = this.snapshots.map((s) => (s.id === id ? { ...s, name: name.trim() || s.name } : s))
    this.persistSaved()
  }

  removeSnapshot(id: string) {
    this.snapshots = this.snapshots.filter((s) => s.id !== id)
    this.persistSaved()
  }

  loadSnapshot(id: string) {
    const snap = this.snapshots.find((s) => s.id === id)
    if (snap) {
      this.replace(snap.values)
      this.notify(`Loaded “${snap.name}”`)
    }
  }

  /** Stores the current values in slot A or B. */
  storeSlot(slot: 'a' | 'b') {
    this.slots = { ...this.slots, [slot]: { ...this.values }, on: slot }
    this.persistSaved()
    this.notify(`Stored in ${slot.toUpperCase()}`)
  }

  /** Loads slot A or B (stores the current values there first when it is empty). */
  useSlot(slot: 'a' | 'b') {
    const values = this.slots[slot]
    if (!values) return this.storeSlot(slot)
    this.slots = { ...this.slots, on: slot }
    this.persistSaved()
    this.replace(values)
  }

  /** Flips between A and B. */
  flip = () => {
    if (!this.slots.a || !this.slots.b) return this.notify('Store A and B first')
    this.useSlot(this.slots.on === 'a' ? 'b' : 'a')
    this.notify(`Showing ${this.slots.on?.toUpperCase()}`)
  }

  /** Loads a full look: defaults plus the preset's values. */
  loadPreset(values: Values, name: string) {
    this.replace(values)
    this.notify(name)
  }

  // ---------- Compare ----------

  /** While on, the page shows the defaults; the values stay as they are. */
  compare(on: boolean) {
    if (on === this.comparing) return
    this.comparing = on
    if (on) document.documentElement.setAttribute('data-tw-compare', '')
    else document.documentElement.removeAttribute('data-tw-compare')
    this.applyAll(false)
    this.emit()
  }

  // ---------- Share and export ----------

  /** Copies a link with the changed values in its hash. */
  async copyLink() {
    const payload = await encodeShare(this.values)
    const url = `${location.origin}${location.pathname}${location.search}#tw=${payload}`
    await this.copy(url, 'Link copied')
  }

  /** Reads a `#tw=` hash and previews it, waiting for keep or discard. */
  async readHash() {
    const m = /^#tw=([\w-]+)/.exec(location.hash)
    if (!m) return
    history.replaceState(null, '', location.pathname + location.search)
    const data = await decodeShare(m[1])
    if (!data) return this.notify('That link holds no tweaks')
    const values = this.clean(data)
    this.pending = { values, previous: this.values, count: Object.keys(values).length }
    const before = this.values
    this.values = values
    this.commit(this.diff(before, values), false)
  }

  /** Keeps a shared look. */
  keepShared() {
    if (!this.pending) return
    this.push(this.pending.previous)
    this.pending = null
    this.persist()
    this.emit()
  }

  /** Discards a shared look. */
  discardShared() {
    if (!this.pending) return
    const before = this.values
    this.values = this.pending.previous
    this.pending = null
    this.commit(this.diff(before, this.values))
  }

  /** Every changed control as a Markdown list. */
  markdown(): string {
    const lines = this.reg.list
      .filter((e) => e.control.id in this.values)
      .map((e) => {
        const c = e.control as Control & { default: Value }
        return `- ${e.section.label} › ${e.group.label} › ${c.label} — \`${c.id}\`: ${describe(c, c.default)} → ${describe(c, this.values[c.id])}`
      })
    const head = `Tweaks for v26 Nijimi (${lines.length} change${lines.length === 1 ? '' : 's'}, from ${location.pathname}):`
    return lines.length ? `${head}\n\n${lines.join('\n')}\n` : 'No tweaks: the site is Default v1.\n'
  }

  /** The changed values as JSON. */
  json(): string {
    return JSON.stringify(this.values, null, 2)
  }

  /** Loads values from JSON text; returns whether it was valid. */
  pasteJson(text: string): boolean {
    try {
      const data: unknown = JSON.parse(text)
      if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('not an object')
      const clean = this.clean(data as Record<string, unknown>)
      this.replace(clean)
      this.notify(`Pasted ${Object.keys(clean).length} values`)
      return true
    } catch {
      this.notify('That is not tweak JSON')
      return false
    }
  }

  /** Copies text to the clipboard and says so. */
  async copy(text: string, done: string) {
    try {
      await navigator.clipboard.writeText(text)
      this.notify(done)
    } catch {
      window.prompt('Copy this:', text)
    }
  }

  /** Shows a short message under the bar. */
  notify(text: string) {
    this.toast = { text, at: Date.now() }
    this.emit()
    window.clearTimeout(this.timers.toast)
    this.timers.toast = window.setTimeout(() => {
      this.toast = null
      this.emit()
    }, 2200)
  }

  // ---------- Panel preferences ----------

  setUi(patch: Partial<Ui>) {
    this.ui = { ...this.ui, ...patch }
    if (this.ui.open) this.everOpened = true
    write(KEYS.ui, this.ui)
    this.emit()
  }

  // ---------- Applying to the page ----------

  /** Applies every value (or, while comparing, every default). `boot` calls every engine setter, even at default. */
  applyAll(boot: boolean) {
    for (const e of this.reg.list) this.applyOne(e, boot)
    this.writeRules()
    this.schedulePaint()
  }

  private applyOne(entry: Entry, force: boolean) {
    const c = entry.control
    const a = c.apply
    if (!a || c.type === 'action') return
    const value = this.comparing ? c.default : this.get(c.id)!
    const root = document.documentElement
    // Custom properties and value attributes are written only while they differ from the default (the stylesheets
    // carry the default as the var() fallback), so at defaults the bar never touches <html> at all.
    const plain = same(value, c.default)
    if (a.css) {
      if (plain) root.style.removeProperty(a.css)
      else root.style.setProperty(a.css, cssValue(c, value, a.unit))
    }
    if (a.attr) {
      if (typeof value === 'boolean') {
        if (value) root.setAttribute(a.attr, '')
        else root.removeAttribute(a.attr)
      } else if (plain) root.removeAttribute(a.attr)
      else root.setAttribute(a.attr, Array.isArray(value) ? value.join(',') : String(value))
    }
    if (a.engine && (force || !same(this.applied.get(c.id), value))) {
      try {
        a.engine(value)
      } catch (error) {
        console.error(`[tweaks] ${c.id}`, error)
      }
    }
    this.applied.set(c.id, value)
  }

  private writeRules() {
    let css = ''
    for (const e of this.reg.list) {
      const a = e.control.apply
      if (!a?.rule || e.control.type === 'action') continue
      const value = this.comparing ? e.control.default : this.get(e.control.id)!
      if (!a.always && same(value, e.control.default)) continue
      try {
        css += `/* ${e.control.id} */\n${a.rule(value)}\n`
      } catch (error) {
        console.error(`[tweaks] rule ${e.control.id}`, error)
      }
    }
    if (!this.ruleEl || !this.ruleEl.isConnected) {
      this.ruleEl = document.getElementById('tw-rules') as HTMLStyleElement | null
      if (!this.ruleEl) {
        this.ruleEl = document.createElement('style')
        this.ruleEl.id = 'tw-rules'
      }
      document.head.appendChild(this.ruleEl)
    }
    if (this.ruleEl.textContent !== css) this.ruleEl.textContent = css
  }

  /** Keeps the rule sheet last in <head>, so its rules win ties with styles added after navigation. */
  keepRulesLast(): () => void {
    const head = document.head
    const observer = new MutationObserver(() => {
      if (this.ruleEl && head.lastElementChild !== this.ruleEl && this.ruleEl.isConnected) head.appendChild(this.ruleEl)
    })
    observer.observe(head, { childList: true })
    return () => observer.disconnect()
  }

  private commit(ids: string[], save = true) {
    if (!this.comparing) {
      let rules = false
      for (const id of ids) {
        const e = this.reg.byId.get(id)
        if (!e) continue
        this.applyOne(e, false)
        if (e.control.apply?.rule) rules = true
      }
      if (rules) this.writeRules()
      if (ids.some((id) => REFLOW.has(this.reg.byId.get(id)?.section.id ?? ''))) {
        window.clearTimeout(this.timers.reflow)
        this.timers.reflow = window.setTimeout(() => window.dispatchEvent(new Event('resize')), 260)
      }
      this.schedulePaint()
    }
    if (save && !this.pending) this.persist()
    this.emit()
  }

  private schedulePaint() {
    if (this.comparing || this.pending) return
    window.clearTimeout(this.timers.paint)
    this.timers.paint = window.setTimeout(() => {
      const style: [string, string][] = []
      const attrs: [string, string][] = []
      for (const e of this.reg.list) {
        const a = e.control.apply
        if (!a || e.control.type === 'action') continue
        const v = this.get(e.control.id)!
        const plain = same(v, e.control.default)
        if (a.css && !plain) style.push([a.css, cssValue(e.control, v, a.unit)])
        if (a.attr && v !== false && (v === true || !plain)) attrs.push([a.attr, v === true ? '' : String(v)])
      }
      write(KEYS.paint, { s: style, a: attrs, r: this.ruleEl?.textContent ?? '' })
    }, 200)
  }

  private persist() {
    window.clearTimeout(this.timers.persist)
    this.timers.persist = window.setTimeout(() => write(KEYS.values, { values: { ...this.unknown, ...this.values }, locks: [...this.locks] }), 120)
  }

  private persistSaved() {
    write(KEYS.saved, { snapshots: this.snapshots, ...this.slots })
    this.emit()
  }

  private record(id: string) {
    if (this.gestureBase) return
    const now = performance.now()
    if (this.last.id === id && now - this.last.at < 700) {
      this.last.at = now
      return
    }
    this.push(this.values)
    this.last = { id, at: now }
  }

  private push(values: Values) {
    this.past.push(values)
    if (this.past.length > 200) this.past.shift()
    this.future = []
  }

  private diff(a: Values, b: Values): string[] {
    const ids = new Set([...Object.keys(a), ...Object.keys(b)])
    return [...ids].filter((id) => !same(a[id], b[id]))
  }

  /** Keeps only values that fit known controls and differ from their defaults; unknown ids are set aside when `keepUnknown`. */
  private clean(data: Record<string, unknown>, keepUnknown = false): Values {
    const out: Values = {}
    for (const [id, raw] of Object.entries(data)) {
      const entry = this.reg.byId.get(id)
      if (!entry) {
        if (keepUnknown && raw !== undefined) this.unknown[id] = raw as Value
        continue
      }
      if (entry.control.type === 'action') continue
      const v = fit(entry.control, raw)
      if (v !== undefined && !same(v, entry.control.default)) out[id] = v
      delete this.unknown[id]
    }
    return out
  }
}

/** The one store, kept on window so hot reloads reuse it. */
export function getStore(sections: Section[]): TweakStore {
  let store = window.__nijimiTweakStore
  if (!(store instanceof TweakStore)) {
    store = new TweakStore(sections)
    window.__nijimiTweakStore = store
  } else store.setSections(sections)
  const s = store
  window.__tweaks = {
    set: (id, value) => s.set(id, value),
    get: (id) => s.get(id),
    reset: (id) => s.reset(id),
    resetAll: () => s.resetAll(),
    list: () =>
      s.reg.list
        .filter((e) => e.control.type !== 'action')
        .map((e) => {
          const d = (e.control as { default: Value }).default
          return { id: e.control.id, value: s.get(e.control.id)!, default: d, changed: s.isChanged(e.control.id) }
        }),
    store: s,
  }
  return s
}
