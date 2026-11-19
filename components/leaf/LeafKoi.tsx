import type { CSSProperties } from 'react'
import { PathSpots } from '@/components/page/PagePathPoint'
import type { PathSpot } from '@/components/page/paths'

type Rest = { x: number; y: number; phone?: [number, number]; size?: number; sizePhone?: number; heading?: number }

/** The koi's way through a leaf: path points and one optional rest spot, in percentages of the leaf. */
export function LeafKoi({ spots, rest }: { spots: PathSpot[]; rest?: Rest }) {
  return (
    <>
      <PathSpots spots={spots} />
      {rest ? <div className="leaf__rest" data-koi-anchor="" data-koi-size={rest.size ?? 22} data-koi-size-phone={rest.sizePhone ?? 28} data-koi-heading={rest.heading} aria-hidden="true" style={{ '--x': rest.x, '--y': rest.y, '--px': rest.phone?.[0] ?? rest.x, '--py': rest.phone?.[1] ?? rest.y } as CSSProperties} /> : null}
    </>
  )
}
