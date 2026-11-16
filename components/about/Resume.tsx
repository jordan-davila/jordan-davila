import { ArrowLink } from '@/components/ui/ArrowLink'
import { person } from '@/content/person'

/** The self-hosted résumé download. */
export function Resume() {
  return (
    <p className="page-end" data-koi-avoid="">
      <ArrowLink href={person.resume} direction="down">Download résumé</ArrowLink>
    </p>
  )
}
