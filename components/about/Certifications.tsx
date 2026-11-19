import { IndexRow, IndexRows } from '@/components/leaf/IndexRows'
import { Leaf } from '@/components/leaf/Leaf'
import { LeafArt } from '@/components/leaf/LeafArt'
import { LeafKoi } from '@/components/leaf/LeafKoi'
import { LeafMark } from '@/components/leaf/LeafMark'
import { KOI_PATHS } from '@/components/page/paths'
import { certifications } from '@/content/record'

/** Certifications with the content record's validity dates, under the plum branch. */
export function Certifications() {
  return (
    <Leaf id="certifications" kind="index" className="leaf--certifications">
      <LeafArt plate="leaf-plum" anchor="tr" width={520} phone={280} className="leaf__art--raised" />
      <LeafMark id="certifications" title="Certifications" number={4} />
      <IndexRows>
        {certifications.map((certification) => <IndexRow key={certification.name} when={certification.when} name={certification.name} />)}
      </IndexRows>
      <LeafKoi spots={KOI_PATHS.about.certifications} rest={{ x: 82, y: 66, phone: [78, 96] }} />
    </Leaf>
  )
}
