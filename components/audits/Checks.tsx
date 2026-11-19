import { InkPlate } from '@/components/Plate'
import { Leaf } from '@/components/leaf/Leaf'
import { LeafKoi } from '@/components/leaf/LeafKoi'
import { LeafMark } from '@/components/leaf/LeafMark'
import { Lines } from '@/components/leaf/Lines'
import { Rule } from '@/components/leaf/Rule'
import { KOI_PATHS } from '@/components/page/paths'
import { checks } from '@/content/record'

/** L7: the six checks advance with the scroll while the cairn stays and gains a stone per check. */
export function Checks() {
  return (
    <Leaf id="audit-checks" kind="index" className="leaf--steps">
      <LeafMark id="audit-checks" title="What I check" number={1} />
      <ol className="steps-list" role="list">
        {checks.map((check, i) => (
          <li key={check.area} className="steps-list__item">
            <Rule />
            <span className="steps-list__number"><InkPlate plate={`num-${i + 1}`} layer="over" reveal="enter" window={[0.96, 0.7]} /></span>
            <Lines as="h3" className="steps-list__name">{check.area}</Lines>
            <Lines className="steps-list__text">{check.means}</Lines>
          </li>
        ))}
      </ol>
      <div className="leaf__cairn" data-leaf-ink="" aria-hidden="true"><InkPlate plate="paint-stones" layer="under" reveal="manual" /></div>
      <LeafKoi spots={KOI_PATHS.audits.checks} rest={{ x: 12, y: 58, phone: [84, 97] }} />
    </Leaf>
  )
}
