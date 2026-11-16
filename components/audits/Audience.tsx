import { KanjiNumber } from '@/components/jp/KanjiNumber'
import Link from 'next/link'

/** Original audits audience copy. */
export function Audience() {
  return (
    <section aria-labelledby="audit-who" className="wall grid-12">
      <h2 id="audit-who" className="wall__label label"><KanjiNumber className="band-number" value={2} />
        Who it’s for
      </h2>
      <ul className="inline-list wall__text">
        <li>Spirits and beverage brands</li>
        <li>
          <Link href="/healthcare" prefetch={false}>
            Medical groups
          </Link>
        </li>
        <li>Other regulated businesses</li>
      </ul>
    </section>
  )
}
