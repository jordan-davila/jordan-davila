import { PageSection as Section } from '@/components/page/PageSection'
import { skills } from '@/content/record'

/** Original skill groups and their items. */
export function Skills() {
  return (
    <Section id="skills" title="Skills">
      <dl className="pairs">
        {skills.map((skill) => (
          <div key={skill.group} className="pairs__row">
            <dt className="label stone">{skill.group}</dt>
            <dd>{skill.items.join(', ')}</dd>
          </div>
        ))}
      </dl>
    </Section>
  )
}
