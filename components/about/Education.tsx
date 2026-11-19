import { PathSpots } from '@/components/page/PagePathPoint'
import { KOI_PATHS } from '@/components/page/paths'
import { PageSection as Section } from '@/components/page/PageSection'
import { education } from '@/content/record'

/** The recorded school, location, qualification and dates. */
export function Education() {
  return (
    <Section id="education" title="Education" koi={<PathSpots spots={KOI_PATHS.about.education} />}>
      <ul className="rows">
        {education.map((entry) => (
          <li key={entry.school} className="rows__item" data-koi-avoid="">
            <h3 className="rows__title" data-koi-avoid="">{entry.school}</h3>
            <p className="rows__body" data-koi-avoid="">
              {entry.study}
              <span className="stone"> · {entry.place}</span>
            </p>
            <p className="rows__meta label stone" data-koi-avoid="">{entry.when}</p>
          </li>
        ))}
      </ul>
    </Section>
  )
}
