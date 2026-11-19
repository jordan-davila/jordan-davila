import { PathSpots } from '@/components/page/PagePathPoint'
import { KOI_PATHS } from '@/components/page/paths'
import { KanjiNumber } from '@/components/jp/KanjiNumber'
import { PageArt } from '@/components/page/PageArt'
import { PageSection as Section } from '@/components/page/PageSection'
import { highlights } from '@/content/record'

/** The recorded career highlights. */
export function Highlights() {
  return (
    <div className="about-highlights">
    <PageArt name="cat" className="about-cat" />
    <Section id="highlights" title="Highlights">
      <ul className="highlight-rows">
        {highlights.map((highlight, index) => (
          <li key={highlight} data-koi-avoid=""><KanjiNumber value={index + 1} /><p className="t-lead" data-koi-avoid="">{highlight}</p></li>
        ))}
      </ul>
    </Section>
    <PathSpots spots={KOI_PATHS.about.highlights} />
    <div className="section-anchor section-anchor--left" data-koi-anchor="" data-koi-size="26" aria-hidden="true" />
    </div>
  )
}
