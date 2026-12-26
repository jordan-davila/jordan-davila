import { type CSSProperties, type ReactNode } from 'react'
import { InkPlate } from '@/components/Plate'
import type { SheetPoint } from './paintings'

type Props = { far: string; near: string; focus: SheetPoint; farFocus?: SheetPoint; sun?: SheetPoint; sunPhone?: SheetPoint; nearFit?: 'cover' | 'contain'; nearClassName?: string; nearOver?: boolean; feather?: [number, number]; nearFeather?: boolean; children?: ReactNode }

const FILL: CSSProperties = { aspectRatio: 'auto' }

/** The opening painting in three depths: the sun (none without `sun`), the far wash and the near subject, all under the koi unless `nearOver` lifts the subject over it; `feather` fades both into the paper at the top and bottom, or only the far wash when `nearFeather` is off. */
export function PaintedArt({ far, near, focus, farFocus, sun, sunPhone, nearFit = 'cover', nearClassName = '', nearOver = false, feather, nearFeather = true, children }: Props) {
  const place = { '--fx': focus[0], '--fy': focus[1], '--sun-u': sun?.[0], '--sun-v': sun?.[1], '--sun-pu': sunPhone?.[0], '--sun-pv': sunPhone?.[1] } as CSSProperties
  return (
    <div className="painted__art" style={place}>
      {sun ? (
        <div className="painted__layer painted__layer--sun" aria-hidden="true">
          <span className="painted__sun" />
        </div>
      ) : null}
      <div className="painted__layer painted__layer--far">
        <InkPlate plate={far} layer="under" reveal="load" delay={0.1} duration={2.4} fit="cover" focus={farFocus ?? focus} feather={feather} className="painted__plate" style={FILL} />
      </div>
      <div className="painted__layer painted__layer--near">
        <InkPlate plate={near} layer={nearOver ? 'over' : 'under'} reveal="load" delay={0.55} duration={2.8} fit={nearFit} focus={focus} backing="shape" feather={nearFeather ? feather : undefined} className={`painted__plate ${nearClassName}`} style={FILL} />
      </div>
      {children}
    </div>
  )
}
