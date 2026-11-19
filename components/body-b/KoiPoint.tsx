import type { CSSProperties } from 'react'

type Props = { x?: number; y?: number; phone?: [number, number]; at?: number; atPhone?: number; size?: number; sizePhone?: number; heading?: number; headingPhone?: number; hold?: boolean }

/** One koi path point in percentages of the nearest positioned box; `hold` makes it the opening rest spot instead. */
export function KoiPoint({ x, y, phone, at, atPhone, size, sizePhone, heading, headingPhone, hold }: Props) {
  return (
    <div
      className="b-koi"
      data-koi-path={hold ? undefined : ''}
      data-koi-anchor={hold ? '' : undefined}
      data-koi-hold={hold ? '' : undefined}
      data-koi-at={at}
      data-koi-at-phone={atPhone}
      data-koi-size={size}
      data-koi-size-phone={sizePhone}
      data-koi-heading={heading}
      data-koi-heading-phone={headingPhone}
      data-desktop={x !== undefined && y !== undefined ? '' : undefined}
      data-phone={phone ? '' : undefined}
      aria-hidden="true"
      style={{ '--x': x, '--y': y, '--px': phone?.[0], '--py': phone?.[1] } as CSSProperties}
    />
  )
}

/** Where the koi's lane sits on desktop: the centre of grid columns 11 and 12, in % of a section's width. */
export const LANE_X = 92.4

/** A point of the koi's lane in the free right margin of a body section (desktop only). */
export function LanePoint({ y = 50, at = 0.5 }: { y?: number; at?: number }) {
  return <KoiPoint x={LANE_X} y={y} at={at} size={11} />
}
