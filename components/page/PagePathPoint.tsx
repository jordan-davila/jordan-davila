import type { CSSProperties } from 'react'

type Props = { x?: number; y?: number; phone?: [number, number]; at?: number; atPhone?: number; size?: number; sizePhone?: number; heading?: number; headingPhone?: number }

/** A koi path point inside an inner-page section: `x`, `y` and `phone` are percentages of the nearest positioned box, a point without one of them is left off that layout. */
export function PagePathPoint({ x, y, phone, at, atPhone, size, sizePhone, heading, headingPhone }: Props) {
  return (
    <div
      className="page-path"
      data-koi-path=""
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

/** Several path points for one section, in document order. */
export function PathSpots({ spots }: { spots: Props[] }) {
  return spots.map((spot, i) => <PagePathPoint key={i} {...spot} />)
}
