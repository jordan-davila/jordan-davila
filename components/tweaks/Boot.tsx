'use client'

import dynamic from 'next/dynamic'
import { useEffect, useMemo } from 'react'
import { createPortal } from 'react-dom'
import { SECTIONS } from '@/lib/tweaks/sections'
import { getStore } from '@/lib/tweaks/store'
import { useVersion } from './hooks'
import { ShadowSurface } from './ShadowSurface'

const Panel = dynamic(() => import('./Panel'), { ssr: false })

const editing = (t: EventTarget | null) =>
  t instanceof HTMLElement &&
  (t.isContentEditable ||
    t.matches('input:not([type=range]):not([type=checkbox]):not([type=color]), textarea, select'))

/** Starts the store (applies saved values before anything else), the page layers, the toggle, the keys and, on first open, the panel. */
export default function Boot() {
  const store = useMemo(() => getStore(SECTIONS), [])
  useVersion(store)
  const open = store.ui.open
  const count = store.count()

  useEffect(() => {
    const root = document.documentElement
    const known = new Set(store.reg.list.map((e) => e.control.apply?.css).filter(Boolean))
    for (const name of Array.from(root.style))
      if (name.startsWith('--tw-') && !known.has(name)) root.style.removeProperty(name)
    store.applyAll(true)
    void store.readHash()
    return store.keepRulesLast()
  }, [store])

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey
      const target = e.composedPath()[0]
      const inBar = target instanceof Element && Boolean(target.closest('.tw'))
      if (e.key === '`' && !mod && !e.altKey && !editing(target)) {
        e.preventDefault()
        store.setUi({ open: !store.ui.open })
        return
      }
      if (
        e.key === 'Escape' &&
        store.ui.open &&
        !e.defaultPrevented &&
        !document.querySelector('dialog[open]') &&
        !(target instanceof HTMLSelectElement)
      ) {
        store.setUi({ open: false })
        if (inBar)
          document
            .querySelector('#nijimi-tweak-host')
            ?.shadowRoot?.querySelector<HTMLElement>('.launcher')
            ?.focus({ preventScroll: true })
        return
      }
      if (
        mod &&
        e.key.toLowerCase() === 'z' &&
        (inBar || (store.ui.open && e.target === document.body)) &&
        !(target instanceof HTMLInputElement && target.type === 'search')
      ) {
        e.preventDefault()
        if (e.shiftKey) store.redo()
        else store.undo()
        return
      }
      if (mod || e.altKey || editing(target)) return
      const k = e.key.toLowerCase()
      if (k === 'd' && !e.repeat && (store.count() || store.pending)) store.compare(true)
      else if (store.ui.open && e.key === '/') {
        e.preventDefault()
        window.dispatchEvent(new Event('tw:search'))
      } else if (store.ui.open && k === 'x') store.flip()
    }
    const up = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'd') store.compare(false)
    }
    const blur = () => store.compare(false)
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up, true)
    window.addEventListener('blur', blur)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up, true)
      window.removeEventListener('blur', blur)
    }
  }, [store])

  return createPortal(
    <>
      <div className="tw-fx" aria-hidden="true">
        <div className="tw-fx__warm" />
        <div className="tw-fx__age" />
        <div className="tw-fx__grain" />
        <div className="tw-fx__vignette" />
        <div className="tw-fx__grade" />
        <div className="tw-fx__grid">
          {Array.from({ length: 12 }, (_, i) => (
            <span key={i} />
          ))}
        </div>
        <div className="tw-fx__baseline" />
        <div className="tw-fx__canvas" />
      </div>
      <svg
        id="tw-svg"
        width="0"
        height="0"
        aria-hidden="true"
        focusable="false"
        style={{ position: 'absolute', width: 0, height: 0 }}
      >
        <filter
          id="tw-bleed"
          x="-5%"
          y="-10%"
          width="110%"
          height="120%"
          colorInterpolationFilters="sRGB"
        >
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.9"
            numOctaves={2}
            seed={4}
            result="noise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise"
            scale="0"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </svg>
      <ShadowSurface>
        <button
          type="button"
          className="launcher"
          data-dock={store.ui.dock}
          data-no-feed=""
          hidden={open}
          aria-expanded={open}
          aria-controls="tw-panel"
          aria-label={`Open the tweak bar${count ? `, ${count} changed` : ''} (backtick)`}
          onClick={() => store.setUi({ open: true })}
        >
          <span className="mark" aria-hidden="true" />
          Tweaks
          <span className="count" data-on={count > 0 || undefined}>
            {count}
          </span>
        </button>
        {open || store.everOpened ? <Panel store={store} /> : null}
        {store.comparing ? <p className="tw-compare">Default v1</p> : null}
        {store.pending ? (
          <div className="tw-ask" role="alertdialog" aria-label="A shared look" data-no-feed="">
            <p>
              <b>A shared look</b> · {store.pending.count} change
              {store.pending.count === 1 ? '' : 's'} shown. Keep them?
            </p>
            <button type="button" className="tw-btn tw-btn--ink" onClick={() => store.keepShared()}>
              Keep
            </button>
            <button type="button" className="tw-btn" onClick={() => store.discardShared()}>
              Discard
            </button>
          </div>
        ) : null}
        {store.toast ? (
          <p className="tw-toast" role="status" key={store.toast.at}>
            {store.toast.text}
          </p>
        ) : null}
      </ShadowSurface>
    </>,
    document.body,
  )
}
