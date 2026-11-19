import type { CSSProperties } from 'react'

type Props = { x: number; y: number; phone?: [number, number]; at?: number; atPhone?: number; size?: number; sizePhone?: number; heading?: number; headingPhone?: number }

/** A point of the koi's path: design pixels on the sideways sheet, percentages of the panel on phones (none without `phone`). `at` is the share of the viewport along the scroll axis where the koi is when it reaches it, `size` its length in vw from here on, `heading` the tangent at an end (degrees); each has a phone twin. */
export function KoiPathPoint({ x, y, phone, at, atPhone, size, sizePhone, heading, headingPhone }: Props) {
  return (
    <div
      className="koi-anchor koi-spot koi-path"
      data-koi-path=""
      data-koi-at={at}
      data-koi-at-phone={atPhone}
      data-koi-size={size}
      data-koi-size-phone={sizePhone}
      data-koi-heading={heading}
      data-koi-heading-phone={headingPhone}
      data-phone={phone ? '' : undefined}
      aria-hidden="true"
      style={{ '--x': x, '--y': y, '--px': phone?.[0], '--py': phone?.[1] } as CSSProperties}
    />
  )
}
