import { InkPlate } from '@/components/Plate'
import { KanjiTitle } from '@/components/jp/KanjiTitle'
import { Inscription } from '@/components/jp/Inscription'
import { ArrowLink } from '@/components/ui/ArrowLink'
import { BookButton } from '@/components/ui/BookButton'
import { Label } from '@/components/ui/Label'
import { SiteFooter } from '@/components/ui/SiteFooter'
import { links, person } from '@/content/person'
import { KoiPathPoint } from './KoiPathPoint'
import { KoiSpot } from './KoiSpot'
import { placement, type Placement } from './placement'

const CONTACT = {
  kanjiX: 856,
  footerColumnX: 1220,
  footerColumnW: 188,
  footerBottom: 100,
  kanjiY: 84,
  headingX: 120,
  headingY: 200,
  bookX: 120,
  bookY: 300,
  signX: 906,
  signY: 392,
  signCell: 20,
  colophonDrop: 150,
  sealW: 56,
  splatterW: 640,
  detailsX: 120,
  detailsY: 560,
  detailsW: 420,
  footerX: 120,
  footerY: 809,
} satisfies Placement

/** Panel eight: the booking dot, direct contact links and the sheet's colophon. */
export function Contact() {
  return (
    <div className="home-panel home-contact" style={placement(CONTACT)}>
      <Label as="p" avoid className="home-contact__heading">
        Contact
      </Label>
      <KanjiTitle className="home-contact__kanji" title="contact" />
      <h2 className="home-contact__book">
        <BookButton large circle />
      </h2>
      <div className="home-contact__sign" aria-hidden="true">
        <Inscription plate="line-book" cell={CONTACT.signCell} />
        <div className="home-contact__signature">
          <Inscription plate="line-colophon" cell={CONTACT.signCell} />
          <InkPlate plate="stamp-seal" tone="vermilion" className="home-contact__seal" />
        </div>
      </div>
      <InkPlate plate="tex-splatter-b" layer="under" className="home-contact__splatter" />
      <ul className="home-contact__details" data-koi-avoid="">
        {[{ label: person.email, href: `mailto:${person.email}` }, ...links.filter((link) => link.href !== person.resume)].map((link) => (
          <li key={link.label}>
            <ArrowLink href={link.href} direction="out">
              {link.label}
            </ArrowLink>
          </li>
        ))}
      </ul>
      <SiteFooter column>
        <div className="home-contact__footer-plates" aria-hidden="true">
          <Inscription plate="line-book" cell={13} />
          <Inscription plate="line-colophon" cell={13} />
          <InkPlate plate="stamp-seal" tone="vermilion" className="home-contact__seal" />
        </div>
      </SiteFooter>
      <KoiSpot x={736} y={604} size={26} weight={2} />
      <KoiSpot x={790} y={792} phone={[40, 72]} size={26} weight={1} />
      <KoiPathPoint x={128} y={82} at={0.688} />
      <KoiPathPoint x={403} y={60} at={0.787} size={21.4} />
      <KoiPathPoint x={512} y={89} at={0.808} />
      <KoiPathPoint x={591} y={168} at={0.808} />
      <KoiPathPoint x={632} y={290} at={0.773} />
      <KoiPathPoint x={652} y={385} at={0.7} />
      <KoiPathPoint x={690} y={500} at={0.63} />
      <KoiPathPoint x={722} y={630} at={0.57} />
      <KoiPathPoint x={738} y={760} phone={[26.7, 17.2]} at={0.52} atPhone={0.45} heading={90} />
    </div>
  )
}
