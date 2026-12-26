import { Hero } from '@/components/home/Hero'
import { Introduction, IntroductionArt } from '@/components/home/Introduction'
import { Checks, ChecksArt } from '@/components/home/Checks'
import { Contact } from '@/components/home/Contact'
import { Night, NightArt } from '@/components/home/Night'
import { Record } from '@/components/home/Record'
import { RecordArt } from '@/components/home/RecordArt'
import { Sites } from '@/components/home/Sites'
import { SitesArt } from '@/components/home/SitesArt'
import { Work, WORK_TAIL, workTail } from '@/components/home/Work'
import { Sheet } from '@/components/sheet/Sheet'
import { JsonLd } from '@/lib/seo/JsonLd'
import { pageMeta } from '@/lib/seo/meta'

/** Home metadata. */
export const metadata = pageMeta('home')

/** Home: one sheet of eight panels, scrolled sideways on wide windows and stacked on narrow ones. Each panel's lead and tail are its first and last visible content in design px (text, scroll, character, painting or the night flood, not faint washes). */
export default function HomePage() {
  return (
    <article className="home">
      <Sheet
        panels={[
          { id: 'koi', name: 'Koi', tail: 1413, gap: 'joined', body: <Hero /> },
          {
            id: 'introduction',
            name: 'Introduction',
            lead: 75.9,
            tail: 1400.6,
            gap: 'section',
            body: <Introduction />,
            under: <IntroductionArt />,
          },
          { id: 'work', name: 'Work', lead: 65.1, tail: WORK_TAIL, tailCss: workTail, gap: 'joined', body: <Work /> },
          { id: 'galaxy', name: 'Galaxy', lead: 40, tail: 1832, gap: 'section', body: <Night />, under: <NightArt /> },
          { id: 'sites', name: 'Sites', lead: 60.3, tail: 1713, gap: 'section', body: <Sites />, under: <SitesArt /> },
          {
            id: 'checks',
            name: 'AI agents',
            lead: 77.8,
            tail: 1665.3,
            gap: 'section',
            body: <Checks />,
            under: <ChecksArt />,
          },
          { id: 'record', name: 'Record', lead: 129.7, tail: 2156.1, gap: 'section', body: <Record />, under: <RecordArt /> },
          { id: 'contact', name: 'Contact', lead: 55.9, body: <Contact /> },
        ]}
      />
      <JsonLd page="home" />
    </article>
  )
}
