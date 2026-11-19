'use client'

import { useSyncExternalStore } from 'react'
import type { TweakStore } from '@/lib/tweaks/store'
import type { Value } from '@/lib/tweaks/types'

/** Re-renders on every store change. */
export function useVersion(store: TweakStore): number {
  return useSyncExternalStore(store.subscribe, store.getVersion, store.getVersion)
}

/** One control's value; re-renders only when it changes. */
export function useValue(store: TweakStore, id: string): Value | undefined {
  const read = () => (id ? store.get(id) : undefined)
  return useSyncExternalStore(store.subscribe, read, read)
}

/** Whether a control is locked. */
export function useLocked(store: TweakStore, id: string): boolean {
  const read = () => store.isLocked(id)
  return useSyncExternalStore(store.subscribe, read, read)
}

/** Toggles peek on the bar: the sheet thins while a value is dragged so the page shows through. */
export function peek(on: boolean) {
  const bar = document
    .querySelector('#nijimi-tweak-host')
    ?.shadowRoot?.querySelector<HTMLElement>('.tw')
  if (!bar || bar.dataset.peekPref === 'off') return
  bar.toggleAttribute('data-peek', on)
}
