import { PageSection as Section } from '@/components/page/PageSection'
import type { CaseStudy as CaseStudyContent } from '@/content/types'

/** A full case study, omitting empty fields. */
export function CaseStudy({ study }: { study: CaseStudyContent }) {
  return (
    <>
      {study.problem ? (
        <Section id="problem" title="Problem">
          <p>{study.problem}</p>
        </Section>
      ) : null}
      {study.constraints ? (
        <Section id="constraints" title="Constraints">
          <p>{study.constraints}</p>
        </Section>
      ) : null}
      {study.sections
        ?.filter((section) => section.text)
        .map((section, index) => (
          <Section key={section.label} id={`study-section-${index + 1}`} title={section.label}>
            <p>{section.text}</p>
          </Section>
        ))}
      {study.did.length ? (
        <Section id="did" title="What I did">
          {study.did.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </Section>
      ) : null}
      {study.result ? (
        <Section id="result" title="Result">
          <p>{study.result}</p>
        </Section>
      ) : null}
    </>
  )
}
