import { BookButton } from '@/components/ui/BookButton'
import { person } from '@/content/person'

/** Original booking and email links. */
export function Actions({ large = false }: { large?: boolean }) {
  return (
    <div className="actions">
      <BookButton large={large} />
      <a href={`mailto:${person.email}`} className="label actions__mail">
        {person.email}
      </a>
    </div>
  )
}
