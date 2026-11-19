import { PagePathPoint, PathSpots } from '@/components/page/PagePathPoint'
import { KOI_PATHS } from '@/components/page/paths'
import { KanjiNumber } from '@/components/jp/KanjiNumber'
import Link from 'next/link'
import { CircleArrow } from '@/components/ui/CircleArrow'

/** Original audits proof links. */
export function Proof() {
  return (
    <section aria-labelledby="audit-proof" className="wall grid-12">
      <h2 id="audit-proof" className="wall__label label" data-koi-avoid=""><KanjiNumber className="band-number" value={4} />
        Proof
      </h2>
      <ul className="out-links wall__text">
        <li data-koi-avoid="">
          <Link href="/work/site-audits" prefetch={false}>
            <span>Site Audits</span>
            <CircleArrow />
          </Link>
        </li>
        <li data-koi-avoid="">
          <Link href="/work/zacapa-rum" prefetch={false}>
            <span>Zacapa Rum</span>
            <CircleArrow />
          </Link>
        </li>
        <li data-koi-avoid="">
          <Link href="/work/smirnoff" prefetch={false}>
            <span>Smirnoff</span>
            <CircleArrow />
          </Link>
        </li>
      </ul>
      <PagePathPoint x={88} y={50} at={0.5} />
      <PathSpots spots={KOI_PATHS.audits.proof} />
    </section>
  )
}
