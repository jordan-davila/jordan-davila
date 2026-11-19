'use client'

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import type { Entry } from '@/lib/tweaks/registry'
import { canRandomise, nudge, surprise } from '@/lib/tweaks/random'
import { cssValue, type TweakStore } from '@/lib/tweaks/store'
import { Row } from './Controls'
import { useVersion } from './hooks'
import { Icon } from './icons'
import { MaofIcon } from './MaofIcon'
import { Looks } from './Looks'
import { readLayout, saveLayout, type Dock } from './layout'

const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
const searchable = (e: Entry) =>
  fold(
    `${e.control.label} ${e.control.id} ${e.control.hint ?? ''} ${e.section.label} ${e.group.label} ${e.control.type === 'select' ? e.control.options.map((o) => o.label).join(' ') : ''}`,
  )

/** MAOF's panel structure, connected to the portfolio's registry and store. */
export default function Panel({ store }: { store: TweakStore }) {
  useVersion(store)
  const [query, setQuery] = useState('')
  const [tab, setTab] = useState(store.reg.sections[0]?.id ?? '')
  const [menu, setMenu] = useState<'presets' | 'dock' | 'options' | 'import' | null>(null)
  const [initial] = useState(() => readLayout(store.ui.dock))
  const [dock, updateDock] = useState<Dock>(initial.dock)
  const [height, updateHeight] = useState(initial.height)
  const [position, updatePosition] = useState({ x: initial.x, y: initial.y })
  const setDock = (next: Dock) => {
    updateDock(next)
    saveLayout({ dock: next }, store.ui.dock)
  }
  const setHeight = (next: number) => {
    updateHeight(next)
    saveLayout({ height: next }, store.ui.dock)
  }
  const setPosition = (next: { x: number; y: number }) => {
    updatePosition(next)
    saveLayout(next, store.ui.dock)
  }
  const [collapsed, setCollapsed] = useState<string[]>([])
  const [armed, setArmed] = useState(false)
  const [paste, setPaste] = useState('')
  const search = useRef<HTMLInputElement>(null)
  const panel = useRef<HTMLElement>(null)
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({})
  const firstOpen = useRef(true)
  const total = store.count()
  const sections = store.reg.sections
  const active = sections.find((s) => s.id === tab) ?? sections[0]
  const q = fold(query.trim())
  const words = q.split(/\s+/).filter(Boolean)
  const rows = store.reg.list.filter(
    (e) =>
      (q ? words.every((w) => searchable(e).includes(w)) : e.section.id === active?.id) &&
      (!store.ui.changedOnly || store.isChanged(e.control.id)),
  )
  const changed = rows.filter((e) => store.isChanged(e.control.id)).length
  const groups = [...new Set(rows.map((e) => `${e.section.id}/${e.group.id}`))].map((key) => ({
    key,
    rows: rows.filter((e) => `${e.section.id}/${e.group.id}` === key),
  }))

  useEffect(() => {
    const focus = () => {
      search.current?.focus()
      search.current?.select()
    }
    window.addEventListener('tw:search', focus)
    return () => window.removeEventListener('tw:search', focus)
  }, [])
  useEffect(() => {
    if (store.ui.open) panel.current?.focus({ preventScroll: true })
  }, [store.ui.open])
  useEffect(() => {
    if (!store.ui.open || !active) return
    const button = tabRefs.current[active.id]
    if (firstOpen.current) {
      button?.parentElement?.scrollTo({ left: 0 })
      firstOpen.current = false
    }
    button?.scrollIntoView({ inline: 'nearest', block: 'nearest' })
    if (active === store.reg.sections[0]) button?.parentElement?.scrollTo({ left: 0 })
  }, [store.ui.open, store.reg.sections, active, q])
  useEffect(() => {
    if (!armed) return
    const timer = window.setTimeout(() => setArmed(false), 3200)
    return () => clearTimeout(timer)
  }, [armed])

  const close = () => {
    setMenu(null)
    store.setUi({ open: false })
    document
      .querySelector('#nijimi-tweak-host')
      ?.shadowRoot?.querySelector<HTMLButtonElement>('.launcher')
      ?.focus()
  }
  const tabKey = (e: KeyboardEvent, i: number) => {
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    const at =
      e.key === 'Home'
        ? 0
        : e.key === 'End'
          ? sections.length - 1
          : step
            ? (i + step + sections.length) % sections.length
            : -1
    if (at < 0) return
    e.preventDefault()
    setTab(sections[at].id)
    setQuery('')
    tabRefs.current[sections[at].id]?.focus()
  }
  const groupAction = (entries: Entry[], random: boolean) => {
    const next = store.changed()
    for (const e of entries) {
      if (random) {
        if (canRandomise(e.control) && !store.isLocked(e.control.id) && store.isVisible(e))
          next[e.control.id] = surprise(e.control, store.get(e.control.id)!, store.ui.temperature)
      } else delete next[e.control.id]
    }
    store.replace(next)
  }
  const startDrag = (e: PointerEvent, resize = false) => {
    if (!resize && (dock !== 'float' || (e.target as HTMLElement).closest('button, input, select')))
      return
    e.preventDefault()
    const el = e.currentTarget as HTMLElement
    el.setPointerCapture(e.pointerId)
    const sx = e.clientX,
      sy = e.clientY,
      width = store.ui.width,
      h = height,
      origin = position
    const move = (ev: globalThis.PointerEvent) => {
      if (!resize)
        setPosition({
          x: Math.max(
            0,
            Math.min(innerWidth - Math.min(width, innerWidth), origin.x + ev.clientX - sx),
          ),
          y: Math.max(0, Math.min(innerHeight - 80, origin.y + ev.clientY - sy)),
        })
      else if (dock === 'bottom')
        setHeight(Math.max(250, Math.min(innerHeight - 24, h - (ev.clientY - sy))))
      else {
        store.setUi({
          width: Math.round(
            Math.max(
              300,
              Math.min(
                760,
                innerWidth - 24,
                width + (ev.clientX - sx) * (dock === 'right' ? -1 : 1),
              ),
            ),
          ),
        })
        if (dock === 'float')
          setHeight(Math.max(250, Math.min(innerHeight - 24, h + ev.clientY - sy)))
      }
    }
    const up = () => {
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
  }
  const download = () => {
    const url = URL.createObjectURL(new Blob([store.json()], { type: 'application/json' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'nijimi-tweaks.json'
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    store.notify('JSON downloaded')
  }
  const copyCss = () => {
    const values = store.changed()
    const declarations = store.reg.list.flatMap(({ control: c }) =>
      c.id in values && c.apply?.css
        ? [`  ${c.apply.css}: ${cssValue(c, values[c.id], c.apply.unit)};`]
        : [],
    )
    const rules = store.reg.list.flatMap(({ control: c }) =>
      c.id in values && c.apply?.rule ? [c.apply.rule(values[c.id])] : [],
    )
    void store.copy([`:root {\n${declarations.join('\n')}\n}`, ...rules].join('\n'), 'CSS copied')
  }

  return (
    <div
      className="tw"
      data-peek-pref={store.ui.peek === false ? 'off' : 'on'}
      hidden={!store.ui.open}
      data-no-feed=""
    >
      <section
        ref={panel}
        id="tw-panel"
        className="panel"
        role="dialog"
        aria-label="Tweaks"
        tabIndex={-1}
        data-dock={dock}
        data-wide={store.ui.width >= 680 || undefined}
        data-lenis-prevent=""
        style={
          dock === 'float'
            ? { width: store.ui.width, height, left: position.x, top: position.y }
            : dock === 'bottom'
              ? { height }
              : { width: store.ui.width }
        }
        onKeyDown={(e) => {
          if (e.key !== 'Escape') return
          e.stopPropagation()
          if (menu) setMenu(null)
          else if (query) setQuery('')
          else close()
        }}
      >
        <header className="head" onPointerDown={(e) => startDrag(e)}>
          <h2 className="title">
            <span className="mark" aria-hidden="true" />
            Tweaks
            <span
              className="count"
              data-on={total > 0 || undefined}
              aria-label={`${total} changed`}
            >
              {total}
            </span>
          </h2>
          <div className="tools">
            <button
              type="button"
              className="icon"
              aria-label="Undo"
              title="Undo (Cmd Z)"
              disabled={!store.canUndo}
              onClick={store.undo}
            >
              <MaofIcon name="undo" />
            </button>
            <button
              type="button"
              className="icon"
              aria-label="Redo"
              title="Redo (Shift Cmd Z)"
              disabled={!store.canRedo}
              onClick={store.redo}
            >
              <MaofIcon name="redo" />
            </button>
            <button
              type="button"
              className="icon"
              aria-label="Hold to compare with defaults"
              title="Hold to compare (D)"
              disabled={!total}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId)
                store.compare(true)
              }}
              onPointerUp={() => store.compare(false)}
              onPointerCancel={() => store.compare(false)}
              onKeyDown={(e) => {
                if (e.key === ' ' || e.key === 'Enter') {
                  e.preventDefault()
                  store.compare(true)
                }
              }}
              onKeyUp={() => store.compare(false)}
              onBlur={() => store.compare(false)}
            >
              <MaofIcon name="compare" />
            </button>
            <button
              type="button"
              className="icon"
              aria-label="Presets"
              title="Presets, snapshots and A/B"
              aria-expanded={menu === 'presets'}
              onClick={() => setMenu(menu === 'presets' ? null : 'presets')}
            >
              <MaofIcon name="presets" />
            </button>
            <button
              type="button"
              className="icon"
              aria-label="Panel options"
              title="Options and keys"
              aria-expanded={menu === 'options'}
              onClick={() => setMenu(menu === 'options' ? null : 'options')}
            >
              {Icon.help}
            </button>
            <button
              type="button"
              className="icon dock-switch"
              aria-label="Dock position"
              title="Dock"
              aria-expanded={menu === 'dock'}
              onClick={() => setMenu(menu === 'dock' ? null : 'dock')}
            >
              <MaofIcon
                name={
                  dock === 'left'
                    ? 'dockLeft'
                    : dock === 'bottom'
                      ? 'dockBottom'
                      : dock === 'float'
                        ? 'float'
                        : 'dockRight'
                }
              />
            </button>
            <button
              type="button"
              className="icon"
              aria-label="Close tweaks"
              title="Close (`)"
              onClick={close}
            >
              <MaofIcon name="close" />
            </button>
          </div>
        </header>
        {menu === 'dock' && (
          <div className="pop dock-pop" role="group" aria-label="Dock position">
            {(['right', 'left', 'bottom', 'float'] as const).map((d) => (
              <button
                key={d}
                type="button"
                aria-pressed={dock === d}
                onClick={() => {
                  setDock(d)
                  if (d === 'float') setHeight(Math.max(height, 520))
                  if (d === 'left' || d === 'right') store.setUi({ dock: d })
                  setMenu(null)
                }}
              >
                <MaofIcon
                  name={
                    d === 'left'
                      ? 'dockLeft'
                      : d === 'bottom'
                        ? 'dockBottom'
                        : d === 'float'
                          ? 'float'
                          : 'dockRight'
                  }
                />
                {d[0].toUpperCase() + d.slice(1)}
              </button>
            ))}
          </div>
        )}
        {menu === 'presets' && (
          <div className="pop presets-pop" role="group" aria-label="Presets">
            <Looks store={store} />
          </div>
        )}
        {menu === 'options' && (
          <div className="pop" role="group" aria-label="Panel options">
            <button
              type="button"
              className="text-btn"
              aria-pressed={store.ui.changedOnly}
              onClick={() => store.setUi({ changedOnly: !store.ui.changedOnly })}
            >
              Changed only
            </button>
            <button
              type="button"
              className="text-btn"
              aria-pressed={store.ui.peek !== false}
              onClick={() => store.setUi({ peek: store.ui.peek === false })}
            >
              See through while dragging
            </button>
            <p className="keys">
              ` open / close · / search · Esc close
              <br />D hold defaults · X flip A/B
              <br />
              Cmd Z undo · Shift Cmd Z redo
            </p>
          </div>
        )}
        {menu === 'import' && (
          <div className="pop import-pop">
            <p className="pop-title">Import JSON</p>
            <textarea
              className="text"
              aria-label="JSON to load"
              rows={6}
              value={paste}
              onChange={(e) => setPaste(e.target.value)}
            />
            <div className="pop-row">
              <button type="button" className="text-btn" onClick={() => setMenu(null)}>
                Cancel
              </button>
              <button
                type="button"
                className="primary"
                onClick={() => {
                  if (store.pasteJson(paste)) setMenu(null)
                }}
              >
                Load JSON
              </button>
            </div>
          </div>
        )}
        <div className="nav">
          <label className="search">
            <MaofIcon name="search" />
            <input
              ref={search}
              type="search"
              aria-label="Search controls"
              placeholder={`Search ${store.reg.list.length} controls`}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <div className="tabs" role="tablist" aria-label="Sections">
            {sections.map((s, i) => (
              <button
                key={s.id}
                ref={(el) => {
                  tabRefs.current[s.id] = el
                }}
                type="button"
                role="tab"
                id={`tw-tab-${s.id}`}
                aria-controls="tw-tabpanel"
                aria-selected={!q && active?.id === s.id}
                tabIndex={active?.id === s.id ? 0 : -1}
                onClick={() => {
                  setTab(s.id)
                  setQuery('')
                }}
                onKeyDown={(e) => tabKey(e, i)}
              >
                {s.label}
                {store.count(s.id) > 0 && <span className="badge">{store.count(s.id)}</span>}
              </button>
            ))}
          </div>
        </div>
        <div
          className="body"
          id="tw-tabpanel"
          role="tabpanel"
          aria-labelledby={q ? undefined : `tw-tab-${active?.id}`}
          aria-label={q ? 'Search results' : undefined}
        >
          <div className="bar-tools">
            <span className="bar-meta">
              {rows.length} {q ? 'matches' : 'controls'} · {changed} changed
            </span>
            <button type="button" className="text-btn" onClick={() => groupAction(rows, true)}>
              <MaofIcon name="dice" size={14} />
              Surprise me
            </button>
            <button
              type="button"
              className="text-btn"
              disabled={!changed}
              onClick={() => groupAction(rows, false)}
            >
              Reset {q ? 'matches' : active?.label}
            </button>
          </div>
          <div className="sections">
            {groups.map(({ key, rows: entries }) => {
              const first = entries[0]
              const n = entries.filter((e) => store.isChanged(e.control.id)).length
              const isClosed = !q && collapsed.includes(key)
              const label = q ? `${first.section.label} · ${first.group.label}` : first.group.label
              return (
                <section key={key} className="sec" data-collapsed={isClosed || undefined}>
                  <div className="sec-head">
                    <button
                      type="button"
                      className="sec-toggle"
                      aria-expanded={!isClosed}
                      aria-controls={`tw-group-${key}`}
                      onClick={() =>
                        setCollapsed(
                          isClosed ? collapsed.filter((k) => k !== key) : [...collapsed, key],
                        )
                      }
                    >
                      <span className="chev">
                        <MaofIcon name="chevron" size={14} />
                      </span>
                      <span className="sec-title">{label}</span>
                      {n > 0 && <span className="badge">{n}</span>}
                    </button>
                    <div className="sec-tools">
                      <button
                        type="button"
                        className="icon sm"
                        aria-label={`Surprise ${label}`}
                        onClick={() => groupAction(entries, true)}
                      >
                        <MaofIcon name="dice" size={14} />
                      </button>
                      <button
                        type="button"
                        className="icon sm"
                        aria-label={`Nudge ${label}`}
                        onClick={() => {
                          const next = store.changed()
                          for (const e of entries)
                            if (
                              canRandomise(e.control) &&
                              !store.isLocked(e.control.id) &&
                              store.isVisible(e)
                            )
                              next[e.control.id] = nudge(e.control, store.get(e.control.id)!)
                          store.replace(next)
                        }}
                      >
                        {Icon.nudge}
                      </button>
                      <button
                        type="button"
                        className="icon sm"
                        aria-label={`Reset ${label}`}
                        disabled={!n}
                        onClick={() => groupAction(entries, false)}
                      >
                        <MaofIcon name="reset" size={14} />
                      </button>
                    </div>
                  </div>
                  <div id={`tw-group-${key}`} className="sec-body" hidden={isClosed}>
                    {entries.map((e) => (
                      <Row key={e.control.id} store={store} entry={e} query={q} />
                    ))}
                  </div>
                </section>
              )
            })}
            {!rows.length && (
              <p className="empty">
                {store.ui.changedOnly && !q
                  ? 'No changed controls in this section.'
                  : `No control matches “${query}”.`}
              </p>
            )}
          </div>
        </div>
        <footer className="foot">
          <button
            type="button"
            className="text-btn"
            disabled={!total}
            data-armed={armed || undefined}
            onClick={() => {
              if (!armed) setArmed(true)
              else {
                store.resetAll()
                setArmed(false)
              }
            }}
          >
            {armed ? `Reset ${total}?` : 'Reset all'}
          </button>
          <span className="spacer" />
          <div className="handoff">
            <button
              type="button"
              className="icon"
              aria-label="Download JSON"
              title="Download JSON"
              onClick={download}
            >
              <MaofIcon name="import" />
            </button>
            <button
              type="button"
              className="icon"
              aria-label="Import JSON"
              title="Import JSON"
              onClick={() => setMenu(menu === 'import' ? null : 'import')}
            >
              {Icon.paste}
            </button>
            <button
              type="button"
              className="icon"
              aria-label="Copy share link"
              title="Copy share link"
              onClick={() => void store.copyLink()}
            >
              <MaofIcon name="link" />
            </button>
            <button type="button" className="text-btn" title="Copy CSS" onClick={copyCss}>
              CSS
            </button>
            <button
              type="button"
              className="primary"
              onClick={() => void store.copy(store.markdown(), 'Changes copied for Claude')}
            >
              <MaofIcon name="copy" size={14} />
              Copy for Claude
            </button>
          </div>
        </footer>
        <div
          className="resize"
          data-edge={
            dock === 'right' ? 'w' : dock === 'left' ? 'e' : dock === 'bottom' ? 'n' : 'se'
          }
          role="separator"
          aria-label={dock === 'bottom' ? 'Panel height' : 'Panel width'}
          aria-orientation={dock === 'bottom' ? 'horizontal' : 'vertical'}
          aria-valuenow={dock === 'bottom' ? height : store.ui.width}
          aria-valuemin={250}
          aria-valuemax={760}
          tabIndex={0}
          onPointerDown={(e) => startDrag(e, true)}
          onKeyDown={(e) => {
            const step = ['ArrowRight', 'ArrowUp'].includes(e.key)
              ? 16
              : ['ArrowLeft', 'ArrowDown'].includes(e.key)
                ? -16
                : 0
            if (!step) return
            e.preventDefault()
            if (dock === 'bottom')
              setHeight(Math.max(250, Math.min(innerHeight - 24, height + step)))
            else store.setUi({ width: Math.max(300, Math.min(760, store.ui.width + step)) })
          }}
        />
      </section>
    </div>
  )
}
