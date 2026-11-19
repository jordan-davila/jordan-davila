'use client'

import {
  memo,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react'
import { DISPLAY_FACES, MONO_FACES, TEXT_FACES, faceOf, loadFace } from '@/lib/tweaks/fonts'
import { PALETTE } from '@/lib/tweaks/palette'
import { parseHex, toHex } from '@/lib/tweaks/random'
import { same, type Entry } from '@/lib/tweaks/registry'
import type { TweakStore } from '@/lib/tweaks/store'
import type { Control } from '@/lib/tweaks/types'
import { peek, useLocked, useValue } from './hooks'
import { Icon } from './icons'
import { MaofIcon } from './MaofIcon'

type RangeC = Extract<Control, { type: 'range' }>
type SelectC = Extract<Control, { type: 'select' }>
type EaseV = [number, number, number, number]

const FACE_SLUGS = new Set([...DISPLAY_FACES, ...TEXT_FACES, ...MONO_FACES].map((f) => f.slug))
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
const decimals = (step: number) =>
  Math.max(0, Math.min(5, (String(step).split('.')[1] ?? '').length))
const fmt = (v: number, step: number) => v.toFixed(decimals(step))

/** Wraps the matched part of a label in <mark>. */
function highlight(text: string, query: string): ReactNode {
  const q = query.trim().toLowerCase()
  if (!q) return text
  const at = text.toLowerCase().indexOf(q)
  if (at < 0) return text
  return (
    <>
      {text.slice(0, at)}
      <mark>{text.slice(at, at + q.length)}</mark>
      {text.slice(at + q.length)}
    </>
  )
}

/** One row of the bar: changed dot (click to reset), label (double-click to reset, drag to scrub), control, lock. */
export const Row = memo(function Row({
  store,
  entry,
  query,
}: {
  store: TweakStore
  entry: Entry
  query: string
}) {
  const c = entry.control
  const value = useValue(store, c.id)
  const gate = useValue(store, c.when?.id ?? '')
  const locked = useLocked(store, c.id)
  const id = useId()
  const [active, setActive] = useState(false)
  if (c.when && !c.when.is.some((x) => same(x, gate))) return null
  if (c.type === 'action') {
    return (
      <div className="tw-row" data-wide="" data-id={c.id}>
        <span />
        <button type="button" className="tw-action" title={c.hint} onClick={() => c.run()}>
          {highlight(c.label, query)}
        </button>
        <span />
      </div>
    )
  }
  const changed = value !== undefined && !same(value, c.default)
  const reset = () => store.reset(c.id)
  return (
    <div
      className="tw-row"
      data-changed={changed ? '' : undefined}
      data-type={c.type}
      data-active={active ? '' : undefined}
      data-scrub={c.type === 'range' ? '' : undefined}
      data-id={c.id}
    >
      <button
        type="button"
        className="tw-row__reset"
        aria-label={`Reset ${c.label}`}
        title="Reset"
        tabIndex={changed ? 0 : -1}
        onClick={reset}
      />
      <Label
        control={c}
        htmlFor={id}
        query={query}
        store={store}
        onReset={reset}
        onActive={setActive}
      />
      <div className="tw-row__control">
        {c.type === 'range' ? (
          <RangeInput
            control={c}
            id={id}
            value={Number(value)}
            store={store}
            onActive={setActive}
          />
        ) : null}
        {c.type === 'toggle' ? (
          <label className="tw-switch">
            <input
              id={id}
              type="checkbox"
              role="switch"
              checked={Boolean(value)}
              onChange={(e) => store.set(c.id, e.target.checked)}
            />
            <span />
          </label>
        ) : null}
        {c.type === 'select' ? (
          <SelectInput control={c} id={id} value={String(value)} store={store} />
        ) : null}
        {c.type === 'color' ? (
          <ColorInput
            id={id}
            controlId={c.id}
            label={c.label}
            value={String(value)}
            store={store}
          />
        ) : null}
        {c.type === 'ease' ? (
          <EaseInput id={id} controlId={c.id} value={value as EaseV} store={store} />
        ) : null}
      </div>
      <button
        type="button"
        className="tw-row__lock"
        aria-pressed={locked}
        aria-label={`${locked ? 'Unlock' : 'Lock'} ${c.label} against surprise`}
        title={locked ? 'Locked: surprise and nudge leave it alone' : 'Lock against surprise'}
        onClick={() => store.lock(c.id, !locked)}
      >
        {locked ? Icon.lock : Icon.unlock}
      </button>
    </div>
  )
})

/** The label: real <label>, double-click resets, horizontal drag scrubs a range. */
function Label({
  control,
  htmlFor,
  query,
  store,
  onReset,
  onActive,
}: {
  control: Control
  htmlFor: string
  query: string
  store: TweakStore
  onReset: () => void
  onActive: (on: boolean) => void
}) {
  const drag = useRef<{ x: number; start: number; moved: boolean } | null>(null)
  const range = control.type === 'range' ? control : null
  const down = (e: PointerEvent<HTMLLabelElement>) => {
    if (!range || e.button !== 0) return
    drag.current = { x: e.clientX, start: Number(store.get(range.id)), moved: false }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const move = (e: PointerEvent<HTMLLabelElement>) => {
    const d = drag.current
    if (!d || !range) return
    const dx = e.clientX - d.x
    if (!d.moved && Math.abs(dx) < 4) return
    if (!d.moved) {
      d.moved = true
      store.gesture(true)
      onActive(true)
      peek(true)
    }
    const span = range.max - range.min
    const next = d.start + (dx / 240) * span * (e.shiftKey ? 0.1 : 1)
    store.set(
      range.id,
      clamp(
        Math.round((next - range.min) / range.step) * range.step + range.min,
        range.min,
        range.max,
      ),
    )
  }
  const up = () => {
    if (drag.current?.moved) {
      store.gesture(false)
      onActive(false)
      peek(false)
    }
    drag.current = null
  }
  return (
    <label
      className="tw-row__label"
      htmlFor={htmlFor}
      title={`${control.hint ? `${control.hint}\n` : ''}${control.id}${range ? ' · drag to scrub' : ''} · double-click to reset`}
      onDoubleClick={onReset}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onClick={(e) => {
        if (range) e.preventDefault()
      }}
    >
      {highlight(control.label, query)}
      {query && control.id.includes(query.trim().toLowerCase()) ? (
        <span className="tw-row__id">{control.id}</span>
      ) : null}
    </label>
  )
}

/** Slider plus number field: arrows step, shift steps ten, alt steps a tenth; the default shows as a tick and the surprise range as a band. */
function RangeInput({
  control: c,
  id,
  value,
  store,
  onActive,
}: {
  control: RangeC
  id: string
  value: number
  store: TweakStore
  onActive: (on: boolean) => void
}) {
  const [text, setText] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const toPos = (v: number) => {
    if (c.log && c.min > 0)
      return ((Math.log(v) - Math.log(c.min)) / (Math.log(c.max) - Math.log(c.min))) * 100
    return ((v - c.min) / (c.max - c.min)) * 100
  }
  const fromPos = (p: number) => {
    if (c.log && c.min > 0)
      return Math.exp(Math.log(c.min) + (p / 100) * (Math.log(c.max) - Math.log(c.min)))
    return c.min + (p / 100) * (c.max - c.min)
  }
  const snap = (v: number) =>
    clamp(+(Math.round((v - c.min) / c.step) * c.step + c.min).toFixed(6), c.min, c.max)
  const pos = clamp(toPos(value), 0, 100)
  const from = clamp(toPos(c.default), 0, 100)
  const wild = c.wild ?? null
  const steps = 1000
  const start = () => {
    setDragging(true)
    onActive(true)
    store.gesture(true)
    peek(true)
  }
  const end = () => {
    setDragging(false)
    onActive(false)
    store.gesture(false)
    peek(false)
  }
  const bump = (dir: number, e: KeyboardEvent) => {
    const k = e.shiftKey ? 10 : e.altKey ? 0.1 : 1
    store.set(c.id, snap(value + dir * c.step * k))
  }
  const commit = () => {
    if (text === null) return
    const v = parseFloat(text)
    if (Number.isFinite(v)) store.set(c.id, clamp(v, c.min, c.max))
    setText(null)
  }
  return (
    <div className="tw-range">
      <div className="tw-slider" data-active={dragging ? '' : undefined}>
        {wild ? (
          <span
            className="tw-slider__band"
            style={{
              left: `${clamp(toPos(wild[0]), 0, 100)}%`,
              width: `${Math.max(0, clamp(toPos(wild[1]), 0, 100) - clamp(toPos(wild[0]), 0, 100))}%`,
            }}
          />
        ) : null}
        <span className="tw-slider__track" />
        <span
          className="tw-slider__fill"
          style={{ left: `${Math.min(from, pos)}%`, width: `${Math.abs(pos - from)}%` }}
        />
        <span className="tw-slider__tick" style={{ left: `${clamp(toPos(c.default), 0, 100)}%` }} />
        <span className="tw-slider__thumb" style={{ left: `${pos}%` }} />
        <input
          id={id}
          type="range"
          min={0}
          max={steps}
          step={1}
          value={Math.round((pos / 100) * steps)}
          aria-valuetext={`${fmt(value, c.step)}${c.unit ?? ''}`}
          onChange={(e) => store.set(c.id, snap(fromPos((Number(e.target.value) / steps) * 100)))}
          onPointerDown={start}
          onPointerUp={end}
          onPointerCancel={end}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
              e.preventDefault()
              bump(1, e)
            } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
              e.preventDefault()
              bump(-1, e)
            } else if (e.key === 'Home') {
              e.preventDefault()
              store.set(c.id, c.min)
            } else if (e.key === 'End') {
              e.preventDefault()
              store.set(c.id, c.max)
            }
          }}
        />
      </div>
      <span className="tw-num">
        <input
          type="text"
          inputMode="decimal"
          aria-label={`${c.label} value`}
          value={text ?? fmt(value, c.step)}
          onFocus={(e) => {
            setText(fmt(value, c.step))
            e.target.select()
          }}
          onChange={(e) => setText(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              commit()
              e.currentTarget.blur()
            } else if (e.key === 'Escape') {
              setText(null)
              e.currentTarget.blur()
              e.stopPropagation()
            } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
              e.preventDefault()
              const k = e.shiftKey ? 10 : e.altKey ? 0.1 : 1
              const next = snap(
                (text !== null && Number.isFinite(parseFloat(text)) ? parseFloat(text) : value) +
                  (e.key === 'ArrowUp' ? 1 : -1) * c.step * k,
              )
              store.set(c.id, next)
              setText(fmt(next, c.step))
            }
          }}
        />
        {c.unit ? <span>{c.unit}</span> : null}
      </span>
    </div>
  )
}

/** A select; font choices show each option in its own face (loaded the first time the list is opened). */
function SelectInput({
  control: c,
  id,
  value,
  store,
}: {
  control: SelectC
  id: string
  value: string
  store: TweakStore
}) {
  const fonts = c.id.includes('face') || c.options.some((o) => FACE_SLUGS.has(o.value))
  const index = c.options.findIndex((o) => o.value === value)
  const step = (dir: number) =>
    store.set(c.id, c.options[(index + dir + c.options.length) % c.options.length].value)
  const warm = () => {
    if (fonts) for (const o of c.options) if (FACE_SLUGS.has(o.value)) void loadFace(o.value)
  }
  const faceStyle = (v: string): CSSProperties | undefined => {
    if (!fonts) return undefined
    const f = faceOf(v)
    if (f) return { fontFamily: `"${f.family}", var(--ff-text)` }
    if (v === 'teodor' || v === 'display')
      return { fontFamily: 'var(--ff-display)', fontWeight: 300 }
    if (v === 'roobert' || v === 'text') return { fontFamily: 'var(--ff-text)' }
    return undefined
  }
  return (
    <div className="tw-select-wrap">
      <div className="tw-select-row">
        <button
          type="button"
          className="icon sm"
          aria-label={`Previous ${c.label}`}
          onClick={() => step(-1)}
        >
          <MaofIcon name="left" />
        </button>
        <select
          id={id}
          className="tw-select"
          value={value}
          onChange={(e) => store.set(c.id, e.target.value)}
          onFocus={warm}
          onPointerEnter={warm}
          style={faceStyle(value)}
        >
          {c.options.map((o) => (
            <option
              key={o.value}
              value={o.value}
              data-face={fonts ? '' : undefined}
              style={faceStyle(o.value)}
            >
              {o.label}
            </option>
          ))}
        </select>
        <button
          type="button"
          className="icon sm"
          aria-label={`Next ${c.label}`}
          onClick={() => step(1)}
        >
          <MaofIcon name="right" />
        </button>
      </div>
      {fonts && (
        <p className="tw-specimen" aria-hidden="true" style={faceStyle(value)}>
          {c.options.find((o) => o.value === value)?.label} · Aa Bb Cc 0123
        </p>
      )}
    </div>
  )
}

/** Swatch, hex field and, when opened, the brand palette, a system picker and alpha. */
function ColorInput({
  id,
  controlId,
  label,
  value,
  store,
}: {
  id: string
  controlId: string
  label: string
  value: string
  store: TweakStore
}) {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState<string | null>(null)
  const { rgb, alpha } = parseHex(value)
  const opaque = toHex(rgb)
  const commit = () => {
    if (text === null) return
    let t = text.trim().toLowerCase()
    if (!t.startsWith('#')) t = `#${t}`
    if (/^#[0-9a-f]{3}$/.test(t)) t = `#${t[1]}${t[1]}${t[2]}${t[2]}${t[3]}${t[3]}`
    if (/^#([0-9a-f]{6}|[0-9a-f]{8})$/.test(t)) store.set(controlId, t)
    setText(null)
  }
  const pick = (hex: string) => store.set(controlId, toHex(parseHex(hex).rgb, alpha))
  return (
    <>
      <div className="tw-color">
        <button
          type="button"
          className="tw-swatch"
          style={{ '--c': value } as CSSProperties}
          aria-expanded={open}
          aria-label={`${label}: open the palette`}
          onClick={() => setOpen((o) => !o)}
        />
        <input
          id={id}
          className="tw-hex"
          type="text"
          spellCheck={false}
          value={text ?? value}
          onFocus={(e) => {
            setText(value)
            e.target.select()
          }}
          onChange={(e) => setText(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              commit()
              e.currentTarget.blur()
            }
          }}
        />
      </div>
      {open ? (
        <div className="tw-row__extra tw-color__more">
          <div className="tw-palette">
            {PALETTE.map((p) => (
              <button
                key={p.hex}
                type="button"
                title={`${p.name} ${p.hex}`}
                aria-label={p.name}
                aria-pressed={opaque === p.hex}
                style={{ '--c': p.hex } as CSSProperties}
                onClick={() => pick(p.hex)}
              />
            ))}
            <label>
              Any
              <input
                type="color"
                value={opaque}
                onChange={(e) => pick(e.target.value)}
                aria-label={`${label}: any colour`}
              />
            </label>
          </div>
          <div className="tw-alpha">
            <span>Alpha</span>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(alpha * 100)}
              aria-label={`${label} alpha`}
              onChange={(e) => store.set(controlId, toHex(rgb, Number(e.target.value) / 100))}
            />
            <span>{Math.round(alpha * 100)}%</span>
          </div>
        </div>
      ) : null}
    </>
  )
}

/** Named curves for the ease presets. */
export const EASES: [string, string, EaseV][] = [
  ['out-expo', 'Out expo', [0.16, 1, 0.3, 1]],
  ['out-quart', 'Out quart', [0.25, 1, 0.5, 1]],
  ['in-out', 'In-out', [0.65, 0, 0.35, 1]],
  ['back', 'Back', [0.34, 1.56, 0.64, 1]],
  ['landing', 'Landing', [0.3, 1.5, 0.5, 1]],
  ['ease', 'Ease', [0.25, 0.1, 0.25, 1]],
  ['in', 'In', [0.5, 0, 0.75, 0]],
  ['linear', 'Linear', [0, 0, 1, 1]],
]

const curvePath = (v: EaseV, size: number, pad: number) => {
  const s = size - pad * 2
  const x = (t: number) => pad + t * s
  const y = (t: number) => pad + (1 - t) * s
  return {
    d: `M${x(0)} ${y(0)} C${x(v[0])} ${y(v[1])} ${x(v[2])} ${y(v[3])} ${x(1)} ${y(1)}`,
    x,
    y,
  }
}

/** A thumbnail of the curve, the presets, and a draggable two-handle editor. */
function EaseInput({
  id,
  controlId,
  value,
  store,
}: {
  id: string
  controlId: string
  value: EaseV
  store: TweakStore
}) {
  const [open, setOpen] = useState(false)
  const match = EASES.find(([, , v]) => same(v, value))
  const thumb = curvePath(value, 20, 2)
  return (
    <>
      <div className="tw-ease">
        <button
          id={id}
          type="button"
          className="tw-ease__thumb"
          aria-expanded={open}
          aria-label="Edit the curve"
          onClick={() => setOpen((o) => !o)}
        >
          <svg viewBox="0 0 20 20" preserveAspectRatio="none" aria-hidden="true">
            <path
              d={thumb.d}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          <span>{match?.[1] ?? 'Custom curve'}</span>
          <MaofIcon name="chevron" size={14} />
        </button>
      </div>
      {open ? <CurveEditor controlId={controlId} value={value} store={store} /> : null}
    </>
  )
}

function CurveEditor({
  controlId,
  value,
  store,
}: {
  controlId: string
  value: EaseV
  store: TweakStore
}) {
  const svg = useRef<SVGSVGElement>(null)
  const which = useRef<0 | 1 | null>(null)
  const SIZE = 240
  const HEIGHT = 176
  const X = 22
  const Y = 46
  const W = 196
  const H = 96
  const x = (t: number) => X + t * W
  const y = (t: number) => Y + (1 - t) * H
  const d = `M${x(0)} ${y(0)} C${x(value[0])} ${y(value[1])} ${x(value[2])} ${y(value[3])} ${x(1)} ${y(1)}`
  const [draft, setDraft] = useState<string | null>(null)
  const commit = () => {
    if (draft !== null) {
      const values = draft
        .replace(/^cubic-bezier\(|\)$/g, '')
        .split(',')
        .map(Number)
      if (
        values.length === 4 &&
        values.every(Number.isFinite) &&
        values[0] >= 0 &&
        values[0] <= 1 &&
        values[2] >= 0 &&
        values[2] <= 1
      )
        store.set(controlId, values as EaseV)
    }
    setDraft(null)
  }
  const toValue = (cx: number, cy: number) => {
    return [clamp((cx - X) / W, 0, 1), clamp(1 - (cy - Y) / H, -1, 2)] as const
  }
  const move = (e: PointerEvent<SVGSVGElement>) => {
    if (which.current === null || !svg.current) return
    const r = svg.current.getBoundingClientRect()
    const [vx, vy] = toValue(
      ((e.clientX - r.left) / r.width) * SIZE,
      ((e.clientY - r.top) / r.height) * HEIGHT,
    )
    const next = [...value] as EaseV
    next[which.current * 2] = +vx.toFixed(3)
    next[which.current * 2 + 1] = +vy.toFixed(3)
    store.set(controlId, next)
  }
  const key = (i: 0 | 1) => (e: KeyboardEvent<SVGCircleElement>) => {
    const k = e.shiftKey ? 0.1 : 0.01
    const next = [...value] as EaseV
    if (e.key === 'ArrowLeft') next[i * 2] = clamp(next[i * 2] - k, 0, 1)
    else if (e.key === 'ArrowRight') next[i * 2] = clamp(next[i * 2] + k, 0, 1)
    else if (e.key === 'ArrowUp') next[i * 2 + 1] = clamp(next[i * 2 + 1] + k, -1, 2)
    else if (e.key === 'ArrowDown') next[i * 2 + 1] = clamp(next[i * 2 + 1] - k, -1, 2)
    else return
    e.preventDefault()
    store.set(controlId, next.map((v) => +v.toFixed(3)) as EaseV)
  }
  return (
    <div className="tw-row__extra">
      <div className="tw-curve">
        <svg
          ref={svg}
          viewBox={`0 0 ${SIZE} ${HEIGHT}`}
          onPointerMove={move}
          onPointerUp={() => {
            which.current = null
            store.gesture(false)
          }}
          onPointerCancel={() => {
            which.current = null
            store.gesture(false)
          }}
        >
          <rect className="tw-curve__grid" x={X} y={Y} width={W} height={H} />
          {[0.25, 0.5, 0.75].map((t) => (
            <path
              key={t}
              className="tw-curve__grid"
              d={`M${x(t)} ${Y}V${Y + H}M${X} ${y(t)}H${X + W}`}
            />
          ))}
          <line
            className="tw-curve__grid"
            x1={x(0)}
            y1={y(0)}
            x2={x(1)}
            y2={y(1)}
            strokeDasharray="3 3"
          />
          <line className="tw-curve__arm" x1={x(0)} y1={y(0)} x2={x(value[0])} y2={y(value[1])} />
          <line className="tw-curve__arm" x1={x(1)} y1={y(1)} x2={x(value[2])} y2={y(value[3])} />
          <path className="tw-curve__line" d={d} />
          {([0, 1] as const).map((i) => (
            <circle
              key={i}
              className="tw-curve__handle"
              cx={x(value[i * 2])}
              cy={y(value[i * 2 + 1])}
              r={6}
              tabIndex={0}
              role="slider"
              aria-label={`Curve handle ${i + 1}`}
              aria-valuemin={0}
              aria-valuemax={1}
              aria-valuenow={value[i * 2]}
              aria-valuetext={`${value[i * 2]}, ${value[i * 2 + 1]}`}
              onPointerDown={(e) => {
                which.current = i
                store.gesture(true)
                svg.current?.setPointerCapture(e.pointerId)
              }}
              onKeyDown={key(i)}
            />
          ))}
        </svg>
        <div className="tw-curve__side">
          <div className="tw-curve__presets">
            {EASES.map(([k, label, v]) => (
              <button
                key={k}
                type="button"
                className="tw-chip"
                aria-pressed={same(v, value)}
                onClick={() => store.set(controlId, v)}
              >
                {label}
              </button>
            ))}
          </div>
          <div
            className="tw-curve__preview"
            key={value.join(',')}
            style={{ '--curve': `cubic-bezier(${value.join(',')})` } as CSSProperties}
          >
            <span />
          </div>
          <input
            className="ease-text"
            aria-label="Exact cubic-bezier value"
            value={draft ?? `cubic-bezier(${value.join(', ')})`}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commit()
              if (e.key === 'Escape') {
                e.stopPropagation()
                setDraft(null)
              }
            }}
          />
        </div>
      </div>
    </div>
  )
}
