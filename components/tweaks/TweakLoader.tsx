'use client'

import dynamic from 'next/dynamic'
import { useEffect, useSyncExternalStore } from 'react'

const Boot = dynamic(() => import('./Boot'), { ssr: false })
const FLAG = 'nijimi-tweaks-on'
const DEV = process.env.NODE_ENV !== 'production'
const never = () => () => {}

function enabled(): boolean {
  try {
    const q = new URLSearchParams(location.search)
    if (q.get('tweaks') === '0') return false
    return DEV || q.has('tweaks') || localStorage.getItem(FLAG) === '1'
  } catch {
    return DEV
  }
}

/** Loads the tweak bar in development, or in production once a URL has carried `?tweaks` (`?tweaks=0` forgets it). */
export function TweakLoader() {
  const on = useSyncExternalStore(never, enabled, () => false)
  useEffect(() => {
    const q = new URLSearchParams(location.search)
    try {
      if (q.get('tweaks') === '0') localStorage.removeItem(FLAG)
      else if (q.has('tweaks')) localStorage.setItem(FLAG, '1')
    } catch {}
  }, [])
  return on ? <Boot /> : null
}
