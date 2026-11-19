import { PathSpots } from '@/components/page/PagePathPoint'
import { KOI_PATHS } from '@/components/page/paths'
import { PageSection as Section } from '@/components/page/PageSection'
import { certifications } from '@/content/record'

/** Certifications with the content record's validity dates. */
export function Certifications() {
  return (
    <Section id="certifications" title="Certifications" koi={<PathSpots spots={KOI_PATHS.about.certifications} />}>
      <ul className="rows">
        {certifications.map((certification) => (
          <li key={certification.name} className="rows__item" data-koi-avoid="">
            <p className="rows__title" data-koi-avoid="">{certification.name}</p>
            <p className="rows__meta label stone" data-koi-avoid="">{certification.when}</p>
          </li>
        ))}
      </ul>
    </Section>
  )
}
