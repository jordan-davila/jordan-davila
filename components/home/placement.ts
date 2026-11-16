import type { CSSProperties } from 'react'

export type Placement = Readonly<Record<string, number>>

/** Export a panel's design-pixel map as CSS custom properties. */
export function placement(map: Placement): CSSProperties {
  return Object.fromEntries(
    Object.entries(map).map(([key, value]) => [`--${key}`, value]),
  ) as CSSProperties
}
