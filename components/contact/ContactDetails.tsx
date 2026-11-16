import { BookButton } from '@/components/ui/BookButton'
import { ArrowLink } from '@/components/ui/ArrowLink'
import { Inscription } from '@/components/jp/Inscription'
import { InkPlate } from '@/components/Plate'
import { links, person } from '@/content/person'

/** The booking dot and a ruled list of the original direct links. */
export function ContactDetails() {
  return <div className="contact grid-12">
    <div className="contact__book"><BookButton large circle /><div className="contact__sign" aria-hidden="true"><Inscription plate="line-book" cell={20} /><InkPlate plate="stamp-seal" tone="vermilion" className="contact__seal" /></div></div>
    <ul className="contact__links">
      <li data-koi-avoid=""><ArrowLink href={`mailto:${person.email}`} direction="out">{person.email}</ArrowLink></li>
      {links.map((link) => <li key={link.label} data-koi-avoid=""><ArrowLink href={link.href} direction={link.label === 'Résumé' ? 'down' : 'out'}>{link.label}</ArrowLink></li>)}
    </ul>
    <p className="contact__location label stone" data-koi-avoid="">{person.location}</p>
    <div className="contact__anchor" data-koi-anchor="" data-koi-size="26" data-koi-loiter="8" aria-hidden="true" />
  </div>
}
