import { Leaf } from '@/components/leaf/Leaf'
import { LeafArt } from '@/components/leaf/LeafArt'
import { LeafKoi } from '@/components/leaf/LeafKoi'
import { LeafMark } from '@/components/leaf/LeafMark'
import { Strip, Strips } from '@/components/leaf/Strips'
import { KOI_PATHS } from '@/components/page/paths'
import { skills } from '@/content/record'

/** The skill groups as seven hanging strips under the willow. */
export function Skills() {
  return (
    <Leaf id="skills" kind="strips" className="leaf--skills">
      <LeafArt plate="leaf-willow" anchor="tr" flip="x" width={470} phone={250} />
      <LeafMark id="skills" title="Skills" number={3} />
      <Strips className="strips--dense">
        {skills.map((skill, index) => <Strip key={skill.group} number={index + 1} title={skill.group}>{skill.items.join(', ')}</Strip>)}
      </Strips>
      <LeafKoi spots={KOI_PATHS.about.skills} rest={{ x: 50, y: 88, phone: [24, 97] }} />
    </Leaf>
  )
}
