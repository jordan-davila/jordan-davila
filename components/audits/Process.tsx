import { Leaf } from '@/components/leaf/Leaf'
import { LeafArt } from '@/components/leaf/LeafArt'
import { LeafKoi } from '@/components/leaf/LeafKoi'
import { LeafMark } from '@/components/leaf/LeafMark'
import { Lines } from '@/components/leaf/Lines'
import { Strip, Strips } from '@/components/leaf/Strips'
import { KOI_PATHS } from '@/components/page/paths'

const STEPS = ['A free evidence check', 'The audit', 'The fix', 'A rescan with a written record', 'Optional monthly monitoring']

/** The audits process as five numbered strips under the plum branch. */
export function Process() {
  return (
    <Leaf id="audit-process" kind="strips" className="leaf--process">
      <LeafArt plate="leaf-plum" anchor="tr" width={480} phone={250} />
      <LeafMark id="audit-process" title="How it works" number={3} />
      <Strips as="ol">
        {STEPS.map((step, i) => <Strip key={step} number={i + 1}><Lines className="strip__lead">{step}</Lines></Strip>)}
      </Strips>
      <LeafKoi spots={KOI_PATHS.audits.process} rest={{ x: 50, y: 86, phone: [24, 97] }} />
    </Leaf>
  )
}
