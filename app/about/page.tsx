import { Reveal } from '@/components/page/Reveal'
import type { Metadata } from 'next'
import { AIPractice } from '@/components/about/AIPractice'
import { Bio } from '@/components/about/Bio'
import { Certifications } from '@/components/about/Certifications'
import { Checks } from '@/components/about/Checks'
import { Education } from '@/components/about/Education'
import { Experience } from '@/components/about/Experience'
import { Highlights } from '@/components/about/Highlights'
import { Resume } from '@/components/about/Resume'
import { Skills } from '@/components/about/Skills'

/** About metadata from v21. */
export const metadata: Metadata = {
  title: 'About',
  description:
    'Jordan Davila, senior web engineer in Elizabeth, New Jersey: experience, highlights, skills, certifications and education.',
}

/** The original biography and career record as replaceable server sections. */
export default function AboutPage() {
  return (
    <article className="page inner-page page--about">
      <Bio />
      <Reveal className="page-sections">
      <Highlights />
      <Experience />
      <Skills />
      <Certifications />
      <Education />
      <Checks />
      <AIPractice />
      <Resume />
      </Reveal>
    </article>
  )
}
