import { Reveal } from '@/components/page/Reveal'
import type { Metadata } from 'next'
import { Introduction } from '@/components/audits/Introduction'
import { Checks } from '@/components/audits/Checks'
import { Audience } from '@/components/audits/Audience'
import { Process } from '@/components/audits/Process'
import { Proof } from '@/components/audits/Proof'
import { Contact } from '@/components/audits/Contact'

/** Original service metadata from v21. */
export const metadata: Metadata = {
  title: 'Website audits',
  description:
    'Find what your website leaks, blocks or misses, before someone else does. Website audits and fixes for regulated businesses. No legal advice.',
}

/** Original audits content as replaceable server sections. */
export default function AuditsPage() {
  return (
    <article className="page inner-page page--audits">
      <Introduction />
      <Reveal className="page-sections">
      <Checks />
      <Audience />
      <Process />
      <Proof />
      <Contact />
      </Reveal>
    </article>
  )
}
