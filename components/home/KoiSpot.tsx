import type { CSSProperties } from 'react'

type Props = { x: number; y: number; phone?: [number, number]; size?: number; weight?: number; loiter?: number; hold?: boolean; heading?: number }

/** A rest spot for the koi in white space: design pixels on the sideways sheet, percentages of the panel on phones (none without `phone`). */
export function KoiSpot({ x, y, phone, size = 28, weight, loiter, hold, heading }: Props) {
  return (
    <div
      className="koi-anchor koi-spot"
      data-koi-anchor=""
      data-koi-size={size}
      data-koi-weight={weight}
      data-koi-loiter={loiter}
      data-koi-hold={hold ? '' : undefined}
      data-koi-heading={heading}
      data-phone={phone ? '' : undefined}
      aria-hidden="true"
      style={{ '--x': x, '--y': y, '--px': phone?.[0], '--py': phone?.[1] } as CSSProperties}
    />
  )
}
