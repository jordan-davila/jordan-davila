import type { Metadata } from 'next'
import { InkPlate } from '@/components/Plate'
import { Rise } from '@/components/body-a/Chapter'
import { Entrances } from '@/components/body-a/Entrances'
import { Hero } from '@/components/body-a/Hero'
import { KoiPoint } from '@/components/body-a/KoiPoint'
import { PAGE_CROPS, cropFocusY } from '@/components/body-a/crops'
import { ArrowLink } from '@/components/ui/ArrowLink'
import { BookButton } from '@/components/ui/BookButton'
import { links, person } from '@/content/person'

/** Contact page metadata. */
export const metadata: Metadata = { title: 'Contact', description: 'Book 15 minutes', alternates: { canonical: '/contact' } }

/** Contact: the boat alone on top, the title, the lead and the booking button on paper, then the direct links. */
export default function ContactPage() {
  const crop = PAGE_CROPS.contact
  return (
    <article className="page inner-page body-a a-page a-page--contact">
      <Entrances />
      <Hero
        far="paint-ridge-far"
        near="leaf-boat"
        focus={[crop.at[0], cropFocusY(crop)]}
        farFocus={[0.5, 0.78]}
        crop={crop}
        sun={[0.7, 0.2]}
        sunPhone={[0.7, 0.1]}
        sunAt={[70, 22]}
        mark={<InkPlate plate="title-contact" reveal="load" delay={0.6} duration={1.2} />}
        title="Contact"
        lead={<p>Book 15 minutes about a website or an AI agent for your business. For anything else, email me.</p>}
        koi={{ from: [26, 34], to: [76, 78], heading: 16 }}
      >
        <div className="a-actions"><BookButton large /></div>
      </Hero>
      <div className="a-body">
        <section className="a-close" aria-label="Contact details">
          <span className="a-close__stem" aria-hidden="true" />
          <Rise className="a-out">
            <ul className="a-out__list">
              <li><ArrowLink href={`mailto:${person.email}`} direction="out">{person.email}</ArrowLink></li>
              {links.filter((link) => link.href !== person.resume).map((link) => <li key={link.label}><ArrowLink href={link.href} direction="out">{link.label}</ArrowLink></li>)}
            </ul>
          </Rise>
          <p className="a-hero__count">{person.location}</p>
          <InkPlate plate="stamp-seal" className="a-close__seal" layer="over" reveal="enter" window={[0.92, 0.7]} tone="vermilion" rotate={-4} />
          <KoiPoint x={90} y={40} at={0.5} size={13} />
        </section>
      </div>
    </article>
  )
}
