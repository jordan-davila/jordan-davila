import { IndexRow, IndexRows } from '@/components/leaf/IndexRows'
import { Leaf } from '@/components/leaf/Leaf'
import { LeafKoi } from '@/components/leaf/LeafKoi'
import { LeafMark } from '@/components/leaf/LeafMark'
import { KOI_PATHS } from '@/components/page/paths'
import { education } from '@/content/record'

/** The recorded school, location, qualification and dates, on the same sheet as the certifications. */
export function Education() {
  return (
    <Leaf id="education" kind="index" className="leaf--education">
      <LeafMark id="education" title="Education" number={5} />
      <IndexRows>
        {education.map((entry) => <IndexRow key={entry.school} when={entry.when} name={entry.school} meta={entry.study} place={entry.place} />)}
      </IndexRows>
      <LeafKoi spots={KOI_PATHS.about.education} />
    </Leaf>
  )
}
