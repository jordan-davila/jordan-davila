import { InkPlate } from '@/components/Plate'
import { KanjiTitle } from '@/components/jp/KanjiTitle'
import { Inscription } from '@/components/jp/Inscription'
import { ArrowLink } from '@/components/ui/ArrowLink'
import { BookButton } from '@/components/ui/BookButton'
import { Label } from '@/components/ui/Label'
import { links, person } from '@/content/person'
import { placement, type Placement } from './placement'

const CONTACT = {
  kanjiX: 1004,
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
  anchorX: 148,
  anchorY: 334.55,
} satisfies Placement

/** Panel eight: the booking dot, direct contact links and the sheet's colophon. */
export function Contact() {
  return (
    <div className="home-panel home-contact" style={placement(CONTACT)}>
      <Label as="p" className="home-contact__heading">
        Contact
      </Label>
      <KanjiTitle className="home-contact__kanji" title="contact" />
      <h2 className="home-contact__book" data-home-text="">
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
      <ul className="home-contact__details">
        {[{ label: person.email, href: `mailto:${person.email}` }, ...links].map((link) => (
          <li key={link.label}>
            <ArrowLink href={link.href} direction="out">
              {link.label}
            </ArrowLink>
          </li>
        ))}
      </ul>
      <footer className="home-contact__footer" data-no-feed="">
        <Label>© 2026 {person.name}</Label>
      </footer>
      <div
        className="koi-anchor home-anchor"
        data-koi-anchor=""
        data-koi-size="26"
        data-koi-loiter="9"
        aria-hidden="true"
      />
    </div>
  )
}
