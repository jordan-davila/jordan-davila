import { InkPlate } from '@/components/Plate'
import { Leaf } from '@/components/leaf/Leaf'
import { LeafArt } from '@/components/leaf/LeafArt'
import { LeafMark } from '@/components/leaf/LeafMark'
import { Lines } from '@/components/leaf/Lines'
import { PathSpots } from '@/components/page/PagePathPoint'
import { KOI_PATHS } from '@/components/page/paths'
import type { CaseStudy as CaseStudyContent } from '@/content/types'
import { Statement } from './Statement'
import { Steps } from './Steps'

/** A full case study as leaves: statements that alternate sides, the steps as strips and the result as the seal leaf. */
export function CaseStudy({ study, passed = false }: { study: CaseStudyContent; passed?: boolean }) {
  const sections = study.sections?.filter((section) => section.text) ?? []
  const lead = study.constraints ? 2 : 1
  const after = lead + (study.sections?.length ?? 0)
  return (
    <>
      {study.problem ? <Statement id="problem" title="Problem" number={1} text={study.problem} side="left" turn={0} /> : null}
      {study.constraints ? <Statement id="constraints" title="Constraints" number={2} text={study.constraints} side="right" turn={1} /> : null}
      {sections.map((section, index) => (
        <Statement key={section.label} id={`study-section-${index + 1}`} title={section.label} number={index + lead + 1} text={section.text} side={(index + lead) % 2 ? 'right' : 'left'} turn={index + lead} />
      ))}
      {study.did.length ? <Steps id="did" title="What I did" number={after + 1} items={study.did} /> : null}
      {study.result ? (
        <Leaf id="result" kind="seal" side="centre" className={`pleaf presult${passed ? ' presult--passed' : ''}`}>
          <LeafMark id="result" title="Result" number={after + 2} />
          <div className="presult__body">
            <Lines className="leaf__seal-line presult__text">{study.result}</Lines>
            {passed ? <span className="presult__stamp" data-leaf-stamp=""><InkPlate plate="stamp-passed" tone="vermilion" window={[1.02, 0.84]} /></span> : null}
          </div>
          <LeafArt plate="leaf-pine" anchor="tl" width={700} phone={300} className="presult__art" /><PathSpots spots={KOI_PATHS.project.seal} />
        </Leaf>
      ) : null}
    </>
  )
}
