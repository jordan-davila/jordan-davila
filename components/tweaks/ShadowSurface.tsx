'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { BAR_CSS } from './barCss'
import { ADAPTER_CSS } from './adapterCss'

/** Isolates the MAOF panel and launcher from the page's typography and controls. */
export function ShadowSurface({ children }: { children: ReactNode }) {
  const [root, setRoot] = useState<ShadowRoot | null>(null)
  useEffect(() => {
    const host = document.createElement('div')
    host.id = 'nijimi-tweak-host'
    host.setAttribute('data-no-feed', '')
    host.setAttribute('data-lenis-prevent', '')
    const shadow = host.attachShadow({ mode: 'open' })
    document.body.appendChild(host)
    setRoot(shadow) // eslint-disable-line react-hooks/set-state-in-effect
    return () => host.remove()
  }, [])
  return root
    ? createPortal(
        <>
          <style>{BAR_CSS + ADAPTER_CSS}</style>
          {children}
        </>,
        root,
      )
    : null
}
