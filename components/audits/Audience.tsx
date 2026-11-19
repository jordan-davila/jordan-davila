import { PagePathPoint, PathSpots } from '@/components/page/PagePathPoint'
import { KOI_PATHS } from '@/components/page/paths'
import { KanjiNumber } from '@/components/jp/KanjiNumber'
import Link from 'next/link'

/** Original audits audience copy. */
export function Audience() {
  return (
    <section aria-labelledby="audit-who" className="wall grid-12">
      <h2 id="audit-who" className="wall__label label" data-koi-avoid=""><KanjiNumber className="band-number" value={2} />
        Who it’s for
      </h2>
      <ul className="inline-list wall__text">
        <li data-koi-avoid="">Spirits and beverage brands</li>
        <li data-koi-avoid="">
          <Link href="/healthcare" prefetch={false}>
            Medical groups
          </Link>
        </li>
        <li data-koi-avoid="">Other regulated businesses</li>
      </ul>
      <PagePathPoint x={88} y={50} at={0.5} />
      <PathSpots spots={KOI_PATHS.audits.audience} />
    </section>
  )
}
