'use client'

import { usePathname } from 'next/navigation'
import { useSyncExternalStore, type ReactNode } from 'react'
import { SIDEWAYS_QUERY } from '@/lib/sideways'

const subscribe = (notify: () => void) => {
  const query = matchMedia(SIDEWAYS_QUERY)
  query.addEventListener('change', notify)
  return () => query.removeEventListener('change', notify)
}
const snapshot = () => matchMedia(SIDEWAYS_QUERY).matches
const serverSnapshot = () => false

/** Leaves the global footer only on stacked home layouts and inner pages. */
export function FooterPlacement({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const sideways = useSyncExternalStore(subscribe, snapshot, serverSnapshot)
  return pathname === '/' && sideways ? null : children
}
