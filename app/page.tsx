import { Hero } from '@/components/home/Hero'
import { Introduction, IntroductionArt } from '@/components/home/Introduction'
import { Checks, ChecksArt } from '@/components/home/Checks'
import { Contact } from '@/components/home/Contact'
import { Night, NightArt } from '@/components/home/Night'
import { OwnWork } from '@/components/home/OwnWork'
import { Record } from '@/components/home/Record'
import { RecordArt } from '@/components/home/RecordArt'
import { Work } from '@/components/home/Work'
import { Sheet } from '@/components/sheet/Sheet'

/** Home: one sheet of eight panels, scrolled sideways on wide windows and stacked on narrow ones. */
export default function HomePage() {
  return (
    <article className="home">
      <Sheet
        panels={[
          { id: 'koi', name: 'Koi', width: 100, body: <Hero /> },
          {
            id: 'introduction',
            name: 'Introduction',
            width: 126,
            body: <Introduction />,
            under: <IntroductionArt />,
          },
          { id: 'work', name: 'Client work', width: 200, body: <Work /> },
          { id: 'galaxy', name: 'Galaxy', width: 130, body: <Night />, under: <NightArt /> },
          {
            id: 'checks',
            name: 'AI Workflows',
            width: 134,
            body: <Checks />,
            under: <ChecksArt />,
          },
          { id: 'own-work', name: 'Systems', width: 140, body: <OwnWork /> },
          { id: 'record', name: 'Record', width: 153, body: <Record />, under: <RecordArt /> },
          { id: 'contact', name: 'Contact', width: 100, body: <Contact /> },
        ]}
      />
    </article>
  )
}
