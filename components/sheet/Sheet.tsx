import type { CSSProperties, ReactNode } from 'react'
import { SheetRun } from './SheetRun'

/** One panel of the sheet: its first and last visible content in design px when sideways (`tailCss` when the tail follows tweaks), the home gap after it, its type and frames, and the paintings under the koi. The last panel is one screen wide. */
export type SheetPanel = {
  id: string
  name: string
  lead?: number
  tail?: number
  tailCss?: string
  gap?: 'section' | 'joined'
  tone?: 'night'
  under?: ReactNode
  body: ReactNode
}

// The home gaps at their defaults, in design px: the stylesheet's --home-gap-section and --home-gap-joined.
const GAP = { section: 120, joined: 60 }

/** The home's sheet: an under track of paintings, the koi, and an over track of panels, moved sideways by scroll. Each panel ends its gap after its last content, less where the next one's first content sits. */
export function Sheet({ panels }: { panels: SheetPanel[] }) {
  const last = panels.length - 1
  const widths = panels.map((panel, i) => (i === last ? 1440 : (panel.tail ?? 1440) + GAP[panel.gap ?? 'section'] - (panels[i + 1].lead ?? 0)))
  const total = widths.reduce((sum, width) => sum + width, 0)
  const travel = total - 1440
  const ticks = widths.slice(0, -1).map((_, i) => Math.min(1, widths.slice(0, i + 1).reduce((sum, width) => sum + width, 0) / travel))
  const size = (panel: SheetPanel, i: number): CSSProperties =>
    (i === last
      ? { '--i': i + 1 }
      : { '--tail': panel.tailCss ?? `calc(${panel.tail ?? 1440} * var(--uw))`, '--gap': `var(--home-gap-${panel.gap ?? 'section'})`, '--next': panels[i + 1].lead ?? 0, '--i': i + 1 }) as Record<string, string | number> as CSSProperties
  return (
    <SheetRun
      total={total}
      names={panels.map((panel) => panel.name)}
      ticks={ticks}
      under={panels.map((panel, i) => (
        <div key={panel.id} className={`sheet__cell sheet__cell--${panel.id}`} data-tone={panel.tone} style={size(panel, i)}>
          {panel.under}
        </div>
      ))}
      over={panels.map((panel, i) => (
        <section
          key={panel.id}
          id={panel.id}
          className={`panel panel--${panel.id}`}
          aria-label={panel.name}
          data-panel=""
          data-lead={panel.lead ?? 0}
          data-tone={panel.tone}
          style={size(panel, i)}
        >
          {panel.body}
        </section>
      ))}
    />
  )
}
