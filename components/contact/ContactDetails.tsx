import { InkPlate } from '@/components/Plate'
import { Inscription } from '@/components/jp/Inscription'
import { Leaf } from '@/components/leaf/Leaf'
import { LeafArt } from '@/components/leaf/LeafArt'
import { Rule } from '@/components/leaf/Rule'
import { ArrowLink } from '@/components/ui/ArrowLink'
import { BookButton } from '@/components/ui/BookButton'
import { links, person } from '@/content/person'

/** The booking dot and a ruled list of the direct links, as one leaf with the boat at its foot. */
export function ContactDetails() {
  return (
    <Leaf kind="index" wide className="leaf--contact">
      <LeafArt plate="leaf-boat" anchor="br" flip="x" width={600} phone={280} />
      <div className="contact__book"><BookButton large circle /><div className="contact__sign" aria-hidden="true"><Inscription plate="line-book" cell={20} /><InkPlate plate="stamp-seal" tone="vermilion" className="contact__seal" /></div></div>
      <ul className="contact__links">
        <li data-koi-avoid=""><Rule /><span className="lines__line"><span className="lines__inner"><ArrowLink href={`mailto:${person.email}`} direction="out">{person.email}</ArrowLink></span></span></li>
        {links.map((link) => <li key={link.label} data-koi-avoid=""><Rule /><span className="lines__line"><span className="lines__inner"><ArrowLink href={link.href} direction={link.label === 'Résumé' ? 'down' : 'out'}>{link.label}</ArrowLink></span></span></li>)}
      </ul>
      <p className="contact__location label stone" data-koi-avoid="">{person.location}</p>
      <div className="contact__anchor" data-koi-anchor="" data-koi-size="26" data-koi-loiter="8" aria-hidden="true" />
    </Leaf>
  )
}
