import type { CSSProperties } from 'react'

type Props = { x?: number; y?: number; phone?: [number, number]; wide?: [number, number]; mid?: boolean; at?: number; atPhone?: number; size?: number; sizePhone?: number; heading?: number; headingPhone?: number; hold?: boolean }

/** A koi path point in percentages of the nearest positioned box; `hold` makes it the opening rest spot instead, `mid` puts it on the tablet path (`wide` when that window is landscape). */
export function KoiPoint({ x, y, phone, wide, mid, at, atPhone, size, sizePhone, heading, headingPhone, hold }: Props) {
  return (
    <div
      className="a-koi"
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
      data-mid={mid ? '' : undefined}
      aria-hidden="true"
      style={{ '--x': x, '--y': y, '--px': phone?.[0], '--py': phone?.[1], '--wx': wide?.[0], '--wy': wide?.[1] } as CSSProperties}
    />
  )
}
