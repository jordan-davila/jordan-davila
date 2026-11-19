import { PagePathPoint, PathSpots } from '@/components/page/PagePathPoint'
import { KOI_PATHS } from '@/components/page/paths'
import { KanjiNumber } from '@/components/jp/KanjiNumber'
import { BookButton } from '@/components/ui/BookButton'
import { person } from '@/content/person'

/** Original audits contact copy: the closing call to book. */
export function Contact() {
  return (
    <footer className="closing grid-12">
      <h2 className="closing__title" data-koi-avoid=""><KanjiNumber className="band-number" value={5} />Book 15 minutes</h2>
      <div className="closing__body">
        <div className="actions">
          <BookButton large />
          <a href={`mailto:${person.email}`} className="label actions__mail">
            {person.email}
          </a>
        </div>
        <p className="label stone" data-koi-avoid="">No legal advice.</p>
      </div>
      <PagePathPoint x={75} y={40} at={0.6} />
      <PathSpots spots={KOI_PATHS.audits.contact} />
    </footer>
  )
}
