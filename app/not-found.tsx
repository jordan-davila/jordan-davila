import type { Metadata } from 'next'
import { InkPlate } from '@/components/Plate'
import { Entrances } from '@/components/body-a/Entrances'
import { Hero } from '@/components/body-a/Hero'
import { ArrowLink } from '@/components/ui/ArrowLink'

/** Missing-page metadata. */
export const metadata: Metadata = { title: 'Not found' }

/** A 404: the cat alone on top, the number on paper and the way home. */
export default function NotFound() {
  return (
    <article className="page inner-page body-a a-page a-page--missing">
      <Entrances />
      <Hero
        far="paint-ridge-far"
        near="paint-cat"
        focus={[0.5, 0.5]}
        farFocus={[0.5, 0.42]}
        sun={[0.6, 0.11]}
        sunPhone={[0.66, 0.2]}
        sunAt={[60, 20]}
        portrait
        mark={<InkPlate plate="title-lost" reveal="load" delay={0.6} duration={1.2} />}
        label="Page not found"
        title="404"
        koi={{ from: [38, -22], to: [70, -20], heading: 4, wide: [[14, 26], [90, 96]] }}
      >
        <div className="a-out a-hero__home"><ArrowLink href="/">Jordan Davila</ArrowLink></div>
      </Hero>
    </article>
  )
}
