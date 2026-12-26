import { Chapter, Facts, Rise } from '@/components/body-a/Chapter'
import { Entrances } from '@/components/body-a/Entrances'
import { Hero } from '@/components/body-a/Hero'
import { PAGE_CROPS, cropFocusY } from '@/components/body-a/crops'
import { person } from '@/content/person'
import { JsonLd } from '@/lib/seo/JsonLd'
import { pageMeta } from '@/lib/seo/meta'

/** The privacy page's metadata. */
export const metadata = pageMeta('privacy')

const FACTS = [
  ['Cookies', 'None.'],
  ['Analytics and ads', 'None. No tags, pixels or fonts load from another company.'],
  ['Kept in your browser', 'Two notes for this visit, that the opening has played and that the koi has been fed, and your motion setting if you change it. None of it is sent to me.'],
  ['The host', 'Vercel serves the pages and, like any host, sees your IP address and browser when it does.'],
  ['Booking a call', 'Opens Google Calendar. What you enter there goes to Google and to me.'],
  ['Email', 'I use what you send to reply to you.'],
  ['Accessibility', 'If something here is hard to use, tell me and I’ll fix it.'],
  ['Questions', <a key="email" href={`mailto:${person.email}`}>{person.email}</a>],
] as const

/** Privacy: the geese alone on top, one line, then the facts as one table. */
export default function PrivacyPage() {
  const crop = PAGE_CROPS.privacy
  return (
    <article className="page inner-page body-a a-page a-page--privacy">
      <Entrances />
      <Hero
        far="paint-work-far"
        near="leaf-geese"
        focus={[crop.at[0], cropFocusY(crop)]}
        farFocus={[0.5, 0.45]}
        crop={crop}
        centerpiece
        sun={[0.7, 0.2]}
        sunPhone={[0.7, 0.1]}
        sunAt={[83, 38]}
        title="Privacy"
        lines={{ mark: 0, lead: 1 }}
        lead={<p>This site sets no cookies and runs no analytics or ad tags.</p>}
        koi={{ from: [23, 34], to: [78, 80], heading: 16 }}
      />
      <div className="a-body">
        <Chapter id="privacy-facts" title="Facts" hidden>
          <Facts items={[...FACTS]} />
          <Rise as="p" className="a-note">Updated 26 December 2026.</Rise>
        </Chapter>
      </div>
      <JsonLd page="privacy" />
    </article>
  )
}
