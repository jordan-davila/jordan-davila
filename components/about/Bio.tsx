import { PathSpots } from '@/components/page/PagePathPoint'
import { KOI_PATHS } from '@/components/page/paths'
import { Inscription } from '@/components/jp/Inscription'
import { person } from '@/content/person'
import { PortraitHero } from './PortraitHero'

/** The portrait opening with the bio's first paragraph, then the rest of the biography. */
export function Bio() {
  return (
    <>
      <PortraitHero />
      <div className="about-bio grid-12">
        <div className="about-bio__text t-lead" data-page-reveal="" data-koi-avoid="">
          {person.bio.slice(1).map((paragraph) => (
            <p key={paragraph} data-koi-avoid="">{paragraph}</p>
          ))}
        </div>
        <Inscription className="about-bio__ja" plate="long-bio2" cell={21} />
        <PathSpots spots={KOI_PATHS.about.bio} />
      </div>
    </>
  )
}
