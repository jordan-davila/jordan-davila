import { InkPlate } from '@/components/Plate'
import { person } from '@/content/person'

type Props = { label?: string; large?: boolean; circle?: boolean; className?: string }

/** The vermilion dot that books a call, with its label. */
export function BookButton({ label = 'Book 15 minutes', large, circle, className }: Props) {
  return (
    <a href={person.booking} className={['book', large ? 'book--large' : '', className].filter(Boolean).join(' ')} data-koi-avoid="">
      {circle ? <InkPlate plate="mark-circle-3" layer="over" tone="vermilion" rotate={-2} className="book__circle" /> : null}
      <span className="book__dot" aria-hidden="true" />
      <span className="book__text">
        <span className="book__label label" data-over-ink="">{label}</span>
      </span>
    </a>
  )
}
