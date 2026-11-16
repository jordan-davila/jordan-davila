import { PageSection as Section } from '@/components/page/PageSection'
import { education } from '@/content/record'

/** The recorded school, location, qualification and dates. */
export function Education() {
  return (
    <Section id="education" title="Education">
      <ul className="rows">
        {education.map((entry) => (
          <li key={entry.school} className="rows__item">
            <h3 className="rows__title">{entry.school}</h3>
            <p className="rows__body">
              {entry.study}
              <span className="stone"> · {entry.place}</span>
            </p>
            <p className="rows__meta label stone">{entry.when}</p>
          </li>
        ))}
      </ul>
    </Section>
  )
}
