import { Leaf } from '@/components/leaf/Leaf'
import { LeafArt } from '@/components/leaf/LeafArt'
import { LeafKoi } from '@/components/leaf/LeafKoi'
import { Lines } from '@/components/leaf/Lines'
import { Rule } from '@/components/leaf/Rule'
import { KOI_PATHS } from '@/components/page/paths'
import { BookButton } from '@/components/ui/BookButton'
import { person } from '@/content/person'

/** The audits closing call as the seal leaf: the line alone at title size, the red button under it, bamboo at the edge. */
export function Contact() {
  return (
    <Leaf id="audit-book" kind="seal" side="centre" className="leaf--book">
      <LeafArt plate="leaf-bamboo" anchor="br" width={560} phone={250} />
      <Rule />
      <Lines as="h2" id="audit-book" className="leaf__seal-line">Book 15 minutes</Lines>
      <div className="actions leaf__actions" data-leaf-rise="">
        <BookButton large />
        <a href={`mailto:${person.email}`} className="label actions__mail" data-koi-avoid="">{person.email}</a>
      </div>
      <p className="label stone" data-koi-avoid="">No legal advice.</p>
      <LeafKoi spots={KOI_PATHS.audits.contact} rest={{ x: 22, y: 55, phone: [40, 88], sizePhone: 26 }} />
    </Leaf>
  )
}
