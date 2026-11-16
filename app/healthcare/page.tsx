import { Reveal } from '@/components/page/Reveal'
import type { Metadata } from 'next'
import { Introduction } from '@/components/healthcare/Introduction'
import { Evidence } from '@/components/healthcare/Evidence'
import { Checks } from '@/components/healthcare/Checks'
import { Process } from '@/components/healthcare/Process'
import { Pricing } from '@/components/healthcare/Pricing'
import { Contact } from '@/components/healthcare/Contact'

/** Original service metadata from v21. */
export const metadata: Metadata = {
  title: { absolute: 'Website privacy and accessibility fixes for medical groups' },
  description:
    "Jordan Davila fixes privacy and accessibility problems on medical groups' websites. Start with a free check of the finding in your email.",
}

/** Original healthcare content as replaceable server sections. */
export default function HealthcarePage() {
  return (
    <article id="healthcare-top" className="page inner-page page--healthcare">
      <Introduction />
      <Reveal className="page-sections">
      <Evidence />
      <Checks />
      <Process />
      <Pricing />
      <Contact />
      </Reveal>
    </article>
  )
}
