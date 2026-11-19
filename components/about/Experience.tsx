import { IndexRow, IndexRows } from '@/components/leaf/IndexRows'
import { Leaf } from '@/components/leaf/Leaf'
import { LeafArt } from '@/components/leaf/LeafArt'
import { LeafKoi } from '@/components/leaf/LeafKoi'
import { LeafMark } from '@/components/leaf/LeafMark'
import { KOI_PATHS } from '@/components/page/paths'
import { experience } from '@/content/record'

/** Verified roles, employers, locations and dates in résumé order, as an index leaf over the ridge. */
export function Experience() {
  return (
    <Leaf id="experience" kind="index" className="leaf--experience">
      <LeafArt plate="paint-ridge-near" anchor="bl" width={640} phone={300} />
      <LeafMark id="experience" title="Experience" number={2} />
      <IndexRows>
        {experience.map((entry) => <IndexRow key={entry.where + entry.when} when={entry.when} name={entry.where} meta={entry.role} place={entry.place} />)}
      </IndexRows>
      <LeafKoi spots={KOI_PATHS.about.experience} rest={{ x: 13, y: 46, phone: [78, 97] }} />
    </Leaf>
  )
}
