import { PageSection as Section } from '@/components/page/PageSection'
import { certifications } from '@/content/record'

/** Certifications with the content record's validity dates. */
export function Certifications() {
  return (
    <Section id="certifications" title="Certifications">
      <ul className="rows">
        {certifications.map((certification) => (
          <li key={certification.name} className="rows__item">
            <p className="rows__title">{certification.name}</p>
            <p className="rows__meta label stone">{certification.when}</p>
          </li>
        ))}
      </ul>
    </Section>
  )
}
