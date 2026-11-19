'use client'

import { useState } from 'react'
import { PRESETS } from '@/lib/tweaks/presets'
import { same } from '@/lib/tweaks/registry'
import type { TweakStore, Values } from '@/lib/tweaks/store'
import { Icon } from './icons'

const equal = (a: Values, b: Values) => {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)])
  for (const k of keys) if (!same(a[k], b[k])) return false
  return true
}

const ago = (at: number) => {
  const m = Math.round((Date.now() - at) / 60000)
  if (m < 1) return 'now'
  if (m < 60) return `${m} min`
  const h = Math.round(m / 60)
  return h < 24 ? `${h} h` : `${Math.round(h / 24)} d`
}

/** Presets, surprise and nudge, the A and B slots, and saved snapshots. Re-rendered by the panel on every change. */
export function Looks({ store }: { store: TweakStore }) {
  const values = store.changed()
  const [name, setName] = useState('')
  const [editing, setEditing] = useState<string | null>(null)
  const t = store.ui.temperature
  return (
    <div className="tw-looks">
      <div>
        <p className="tw-looks__label">Presets</p>
        <div className="tw-presets">
          {PRESETS.map((p) => {
            const known = Object.fromEntries(
              Object.entries(p.values).filter(([id]) => store.reg.byId.has(id)),
            )
            const on = equal(values, known)
            return (
              <button
                key={p.id}
                type="button"
                className="tw-preset"
                aria-pressed={on}
                title={p.note}
                onClick={() => store.loadPreset(known, p.name)}
              >
                <span className="tw-preset__name">{p.name}</span>
                <span className="tw-preset__note">{p.note}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div>
        <p className="tw-looks__label">Surprise</p>
        <div className="tw-dice">
          <button type="button" className="tw-btn tw-btn--ink" onClick={() => store.surprise()}>
            {Icon.dice}
            Surprise me
          </button>
          <button
            type="button"
            className="tw-btn"
            onClick={() => store.nudge()}
            title="Small random steps from where you are"
          >
            {Icon.nudge}
            Nudge
          </button>
          <label className="tw-dice__heat">
            <span className="visually-hidden">Wildness</span>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(t * 100)}
              onChange={(e) => store.setUi({ temperature: Number(e.target.value) / 100 })}
              aria-valuetext={`${Math.round(t * 100)}% of the way to random`}
            />
            <small aria-hidden="true">
              <span>Near</span>
              <span>
                Wildness <b>{Math.round(t * 100)}</b>
              </span>
              <span>Far</span>
            </small>
          </label>
        </div>
      </div>

      <div>
        <p className="tw-looks__label">Compare</p>
        <div className="tw-slots">
          {(['a', 'b'] as const).map((slot) => (
            <button
              key={slot}
              type="button"
              className="tw-slot"
              data-empty={store.slots[slot] ? undefined : ''}
              aria-pressed={
                store.slots.on === slot &&
                Boolean(store.slots[slot]) &&
                equal(values, store.slots[slot] ?? {})
              }
              title={
                store.slots[slot]
                  ? `Show ${slot.toUpperCase()} (shift-click to store the current look here)`
                  : `Store the current look as ${slot.toUpperCase()}`
              }
              onClick={(e) => (e.shiftKey ? store.storeSlot(slot) : store.useSlot(slot))}
            >
              {slot.toUpperCase()}
            </button>
          ))}
          <button
            type="button"
            className="tw-icon"
            onClick={store.flip}
            aria-label="Flip between A and B"
            title="Flip between A and B (X)"
            disabled={!store.slots.a || !store.slots.b}
          >
            {Icon.flip}
          </button>
          <p className="tw-slots__hint">
            Click to store, then to show. Shift-click overwrites. X flips.
          </p>
        </div>
      </div>

      <div>
        <p className="tw-looks__label">Snapshots</p>
        <form
          className="tw-snap-new"
          onSubmit={(e) => {
            e.preventDefault()
            store.saveSnapshot(name)
            setName('')
          }}
        >
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Name this look"
            aria-label="Snapshot name"
          />
          <button type="submit" className="tw-btn">
            {Icon.save}
            Save
          </button>
        </form>
        <div className="tw-snaps">
          {store.snapshots.map((s) => (
            <div key={s.id} className="tw-snap">
              {editing === s.id ? (
                <input
                  autoFocus
                  defaultValue={s.name}
                  aria-label="Rename snapshot"
                  onBlur={(e) => {
                    store.renameSnapshot(s.id, e.target.value)
                    setEditing(null)
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') e.currentTarget.blur()
                    if (e.key === 'Escape') setEditing(null)
                  }}
                />
              ) : (
                <button
                  type="button"
                  className="tw-snap__load"
                  onClick={() => store.loadSnapshot(s.id)}
                  title="Load"
                >
                  <span>{s.name}</span>
                  <small>
                    {Object.keys(s.values).length} · {ago(s.at)}
                  </small>
                </button>
              )}
              <button
                type="button"
                className="tw-icon tw-icon--small"
                aria-label={`Rename ${s.name}`}
                onClick={() => setEditing(s.id)}
              >
                {Icon.pencil}
              </button>
              <button
                type="button"
                className="tw-icon tw-icon--small"
                aria-label={`Delete ${s.name}`}
                onClick={() => store.removeSnapshot(s.id)}
              >
                {Icon.trash}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
