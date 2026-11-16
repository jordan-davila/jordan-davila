import { PageSection as Section } from '@/components/page/PageSection'
import { KanjiNumber } from '@/components/jp/KanjiNumber'
import { InkPlate } from '@/components/Plate'
import type { CaseStudy as CaseStudyContent } from '@/content/types'

/** A full case study, omitting empty fields. */
export function CaseStudy({ study, passed = false }: { study: CaseStudyContent; passed?: boolean }) {
  return (
    <>
      {study.problem ? (
        <Section headingClass="t-name" id="problem" title="Problem" number={1}>
          <p className="t-lead" data-koi-avoid="">{study.problem}</p>
        </Section>
      ) : null}
      {study.constraints ? (
        <Section headingClass="t-name" id="constraints" title="Constraints" number={2}>
          <p className="t-lead" data-koi-avoid="">{study.constraints}</p>
        </Section>
      ) : null}
      {study.sections
        ?.filter((section) => section.text)
        .map((section, index) => (
          <Section headingClass="t-name" key={section.label} id={`study-section-${index + 1}`} title={section.label} number={index + (study.constraints ? 3 : 2)}>
            <p className="t-lead" data-koi-avoid="">{section.text}</p>
          </Section>
        ))}
      {study.did.length ? (
        <Section headingClass="t-name" id="did" title="What I did" number={2 + (study.constraints ? 1 : 0) + (study.sections?.length ?? 0)}>
          <ol className="project-ruled">{study.did.map((paragraph, index) => (
            <li key={paragraph} data-koi-avoid=""><KanjiNumber value={index + 1} /><p data-koi-avoid="">{paragraph}</p></li>
          ))}</ol>
        </Section>
      ) : null}
      {study.result ? (
        <Section headingClass="t-name" id="result" title="Result" number={3 + (study.constraints ? 1 : 0) + (study.sections?.length ?? 0)}>
          <p className="t-title" data-koi-avoid="">{study.result}</p>{passed ? <InkPlate plate="stamp-passed" tone="vermilion" className="project-result__stamp" /> : null}
        </Section>
      ) : null}
    </>
  )
}
