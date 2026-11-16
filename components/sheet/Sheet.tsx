import type { CSSProperties, ReactNode } from 'react'
import { SheetRun } from './SheetRun'

/** One panel of the sheet: its width in vw when sideways, its type and frames, and the paintings under the koi. */
export type SheetPanel = {
  id: string
  name: string
  width: number
  tone?: 'night'
  under?: ReactNode
  body: ReactNode
}

/** The home's sheet: an under track of paintings, the koi, and an over track of panels, moved sideways by scroll. */
export function Sheet({ panels }: { panels: SheetPanel[] }) {
  const total = panels.reduce((sum, panel) => sum + panel.width, 0)
  const travel = total - 100
  const ticks = panels
    .slice(0, -1)
    .map((_, i) => Math.min(1, panels.slice(0, i + 1).reduce((sum, panel) => sum + panel.width, 0) / travel))
  return (
    <SheetRun
      total={total}
      names={panels.map((panel) => panel.name)}
      
      ticks={ticks}
      under={panels.map((panel, i) => (
        <div
          key={panel.id}
          className={`sheet__cell sheet__cell--${panel.id}`}
          data-tone={panel.tone}
          style={{ '--w': panel.width, '--i': i + 1 } as CSSProperties}
        >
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
          data-tone={panel.tone}
          style={{ '--w': panel.width, '--i': i + 1 } as CSSProperties}
        >
          {panel.body}
        </section>
      ))}
    />
  )
}
