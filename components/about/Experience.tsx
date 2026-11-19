import { PathSpots } from '@/components/page/PagePathPoint'
import { KOI_PATHS } from '@/components/page/paths'
import { PageArt } from '@/components/page/PageArt'
import { PageSection as Section } from '@/components/page/PageSection'
import { experience } from '@/content/record'

/** Verified roles, employers, locations and dates in résumé order. */
export function Experience() {
  return (
    <div className="about-experience">
    <div className="about-ridges" aria-hidden="true"><PageArt name="ridge-far" /><PageArt name="ridge-near" /></div>
    <Section id="experience" title="Experience">
      <ol className="rows">
        {experience.map((entry) => (
          <li key={entry.where + entry.when} className="rows__item" data-koi-avoid="">
            <h3 className="rows__title" data-koi-avoid="">{entry.where}</h3>
            <p className="rows__body" data-koi-avoid="">
              {entry.role}
              <span className="stone"> · {entry.place}</span>
            </p>
            <p className="rows__meta label stone" data-koi-avoid="">{entry.when}</p>
          </li>
        ))}
      </ol>
    </Section>
    <PathSpots spots={KOI_PATHS.about.experience} />
    <div className="section-anchor section-anchor--right" data-koi-anchor="" data-koi-size="26" aria-hidden="true" />
    </div>
  )
}
