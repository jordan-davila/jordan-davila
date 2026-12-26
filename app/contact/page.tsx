import { InkPlate } from '@/components/Plate'
import { Facts } from '@/components/body-a/Chapter'
import { Entrances } from '@/components/body-a/Entrances'
import { Hero } from '@/components/body-a/Hero'
import { KoiPoint } from '@/components/body-a/KoiPoint'
import { PAGE_CROPS, cropFocusY } from '@/components/body-a/crops'
import { PAINTED } from '@/components/page/paintings'
import { BookButton } from '@/components/ui/BookButton'
import { links, person } from '@/content/person'
import { JsonLd } from '@/lib/seo/JsonLd'
import { pageMeta } from '@/lib/seo/meta'

/** Contact page metadata. */
export const metadata = pageMeta('contact')

/** The direct links as table rows: the label, then the address or the handle at the end of the profile's URL. */
const DETAILS = [
  ['Email', <a key="email" href={`mailto:${person.email}`}>{person.email}</a>],
  ...links.map((link) => [link.label, <a key={link.label} href={link.href}>{link.href.split('/').filter(Boolean).pop()}</a>] as const),
  ['Based in', person.location],
] as const

/** Contact: the moored boat rising out of the banner, the title, the lead and the booking button on paper, then the direct links as one hairline table. */
export default function ContactPage() {
  const art = PAINTED.contact
  const crop = PAGE_CROPS.contact
  return (
    <article className="page inner-page body-a a-page a-page--contact">
      <Entrances />
      <Hero
        far={art.far}
        near={art.near}
        focus={[crop.at[0], cropFocusY(crop)]}
        farFocus={[0.5, 0.45]}
        crop={crop}
        centerpiece
        sun={art.sun}
        sunPhone={art.sunPhone}
        sunAt={[75, 20]}
        mark={<InkPlate plate="title-contact" reveal="load" delay={0.6} duration={1.2} />}
        title="Contact"
        acts="button" lines={{ mark: 6, lead: 2 }}
        lead={<p>Book 15 minutes about a site or an AI agent for your business. For anything else, email me.</p>}
        koi={{ from: [23, 32], to: [76, 78], heading: 16, tall: [[32, 10], [86, 97]] }}
      >
        <div className="a-actions"><BookButton large /></div>
        <p className="a-hero__line">It costs nothing.</p>
      </Hero>
      <div className="a-body">
        <section className="a-close" aria-label="Contact details">
          <span className="a-close__stem" aria-hidden="true" />
          <Facts className="a-facts--links" items={[...DETAILS]} />
          <InkPlate plate="stamp-seal" className="a-close__seal" layer="over" reveal="enter" window={[0.92, 0.7]} tone="vermilion" rotate={-4} />
          <KoiPoint x={90} y={40} at={0.5} size={13} />
        </section>
      </div>
      <JsonLd page="contact" />
    </article>
  )
}
