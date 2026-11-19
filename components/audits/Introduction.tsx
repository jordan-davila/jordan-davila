import { PaintedHead } from '@/components/page/PaintedHead'
import { BookButton } from '@/components/ui/BookButton'
import { person } from '@/content/person'

/** Original audits introduction copy, with the booking dot as the first action. */
export function Introduction() {
  return (
    <PaintedHead page="audits" heading="Find what your website leaks, blocks or misses, before someone else does." label="Website audits" title="audits" caption="auditsFull">
      <div className="page-hero__lead">
        <p className="t-lead" data-koi-avoid="">
          I build websites for Diageo&apos;s brands under their legal, accessibility and
          claims-review rules. I check other businesses&apos; sites the same way.
        </p>
        <div className="actions">
          <BookButton />
          <a href={`mailto:${person.email}`} className="label actions__mail">
            {person.email}
          </a>
        </div>
      </div>
    </PaintedHead>
  )
}
