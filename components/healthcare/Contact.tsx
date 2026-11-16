import { KanjiNumber } from '@/components/jp/KanjiNumber'
import Link from 'next/link'
import { Actions } from './Actions'

/** Original healthcare contact copy. */
export function Contact() {
  return (
    <footer className="closing grid-12">
      <h2 className="closing__title" data-koi-avoid=""><KanjiNumber className="band-number" value={5} />
        Let’s look at
        <br />
        the finding.
      </h2>
      <div className="closing__body">
        <p className="lead" data-koi-avoid="">Start with a free check of the finding in your email.</p>
        <Actions large />
        <p className="label stone" data-koi-avoid="">This service isn’t legal advice.</p>
        <p className="label" data-koi-avoid="">
          <Link href="/work/site-audits" prefetch={false} className="underline-link">
            Site Audits
          </Link>
        </p>
      </div>
    </footer>
  )
}
