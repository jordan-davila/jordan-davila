import Link from 'next/link'
import type { ReactNode } from 'react'
import { InkPlate } from '@/components/Plate'
import { Chapter, Facts, Rise } from '@/components/body-a/Chapter'
import { ChapterIndex } from '@/components/body-a/ChapterIndex'
import { Entrances } from '@/components/body-a/Entrances'
import { Hero } from '@/components/body-a/Hero'
import { PAGE_CROPS, cropFocusY } from '@/components/body-a/crops'
import { BookButton } from '@/components/ui/BookButton'
import { Dot } from '@/components/ui/Dot'
import { person } from '@/content/person'
import { JsonLd } from '@/lib/seo/JsonLd'
import { pageMeta } from '@/lib/seo/meta'

/** Healthcare service metadata. */
export const metadata = pageMeta('healthcare')

const CHECKS: [string, string][] = [
  ['Page addresses sent to ad platforms', 'Booking pages and condition pages whose address is sent to Google Ads, Meta or Microsoft Ads.'],
  ['Session recorders on sensitive pages', 'Hotjar, Microsoft Clarity and FullStory.'],
  ['Tracking before consent', 'Tracking that starts before the cookie banner choice.'],
  ['Booking forms people can use', 'Forms that screen readers can’t use. WCAG 2.1 AA is the standard HHS adopted.'],
]
const STEPS: [string, ReactNode][] = [
  ['A free evidence check', 'The finding in the email, with screenshots and captured requests.'],
  ['An audit', <>A whole-site check and a fix list, run with my <Link href="/work/site-audits" prefetch={false} className="a-more">Audit System</Link>.</>],
  ['The fix', 'Tracking, accessibility or a rebuild, based on the audit.'],
  ['A rescan and written record', 'A dated record of what was checked, found and fixed, for your files.'],
  ['Monitoring, if you want it', 'A monthly rescan, report and small fixes when a problem comes back.'],
]
const TERMS = [
  ['The first check is free', 'The finding in my email, with screenshots and the captured requests.'],
  ['Quoted for your site', 'Audits and fixes are quoted after that check.'],
  ['Payment', 'Half up front and half on delivery.'],
  ['Not included', 'Legal advice, BAA tool subscriptions (the practice pays the vendor), PDF forms (quoted per document), changes inside third-party booking tools, and new copywriting or photos.'],
]
const CHAPTERS = [
  { id: 'evidence-title', title: 'Start with the evidence. The first check is free.' },
  { id: 'checks-title', title: 'What I check' },
  { id: 'process-title', title: 'From finding to fix' },
  { id: 'healthcare-pricing', title: 'Pricing' },
  { id: 'hc-book', title: 'Let’s look at the finding.' },
]

/** Numbered rows, each a name and a line of copy. */
function Rows({ items }: { items: (readonly [string, ReactNode])[] }) {
  return (
    <Rise as="ol" className="a-rows a-rows--named">
      {items.map(([name, text]) => (
        <li key={name}>
          <h3 className="a-rows__name">{name}</h3>
          <p className="a-rows__text">{text}</p>
        </li>
      ))}
    </Rise>
  )
}

/** Healthcare: the ridge alone on top, the offer on paper under it, then five centred chapters. */
export default function HealthcarePage() {
  const crop = PAGE_CROPS.healthcare
  return (
    <article id="healthcare-top" className="page inner-page body-a a-page a-page--healthcare">
      <Entrances />
      <Hero
        far="paint-ridge-far"
        near="paint-ridge-near"
        focus={[crop.at[0], cropFocusY(crop)]}
        farFocus={[0.5, 0.5]}
        crop={crop}
        centerpiece
        sun={[0.7, 0.2]}
        sunPhone={[0.7, 0.1]}
        sunAt={[73, 24]}
        mark={<InkPlate plate="title-healthcare" reveal="load" delay={0.6} duration={1.2} />}
        label={<><Dot />Healthcare</>}
        title="Website privacy and accessibility fixes for medical groups"
        sentence
        acts="row" lines={{ mark: 2, title: 2, lead: 2 }}
        lead={
          <p>
            I’m Jordan Davila. I build and audit websites. I fix privacy and accessibility problems on
            medical groups’ websites.
          </p>
        }
        koi={{ from: [21, 14], to: [78, 80], heading: 8, size: 17, wide: [[14, 26], [90, 96]] }}
      >
        <div className="a-actions">
          <BookButton />
          <a href={`mailto:${person.email}`} className="a-mail">{person.email}</a>
          <a href="#chapter-healthcare-pricing" className="a-mail">Pricing</a>
        </div>
      </Hero>
      <div className="a-body">
        <ChapterIndex items={CHAPTERS} />

        <Chapter id="evidence-title" title="Start with the evidence. The first check is free." number={1}>
          <Rise as="p" className="a-statement">If you came from my email, I’ll check that finding with you. You get screenshots and the captured requests so you can see what the website sends.</Rise>
        </Chapter>

        <Chapter id="checks-title" title="What I check" number={2}>
          <Rows items={CHECKS} />
          <p className="a-note">HHS moved its web accessibility deadline to May 11, 2027 for providers with 15 or more employees that receive HHS funds such as Medicaid, and to May 10, 2028 for smaller ones. Accessibility lawsuits under the ADA don’t wait for either date.</p>
        </Chapter>

        <Chapter id="process-title" title="From finding to fix" number={3}>
          <Rise as="p" className="a-statement">Ad tracking can keep running without sending health data.</Rise>
          <Rows items={STEPS} />
        </Chapter>

        <Chapter id="healthcare-pricing" title="Pricing" number={4}>
          <Rise as="p" className="a-statement">Flat fees, agreed before any work starts.</Rise>
          <Facts items={TERMS.map(([name, text]) => [name, text] as const)} />
        </Chapter>

        <Chapter id="hc-book" title="Let’s look at the finding." number={5} accent>
          <Rise as="p" className="a-statement">Start with a free check of the finding in your email.</Rise>
          <Rise className="a-actions a-actions--close">
            <BookButton large />
          </Rise>
          <p className="a-note">I find and fix the technical side: what your website sends, to whom and when, and whether people can use it. Whether it meets a law is your lawyer’s call. This isn’t legal advice.</p>
        </Chapter>
      </div>
      <JsonLd page="healthcare" />
    </article>
  )
}
