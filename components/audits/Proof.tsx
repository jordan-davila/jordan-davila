import { IndexRow, IndexRows } from '@/components/leaf/IndexRows'
import { Leaf } from '@/components/leaf/Leaf'
import { LeafArt } from '@/components/leaf/LeafArt'
import { LeafKoi } from '@/components/leaf/LeafKoi'
import { LeafMark } from '@/components/leaf/LeafMark'
import { KOI_PATHS } from '@/components/page/paths'
import { getProject } from '@/content/projects'

const PROOF = [['site-audits', 'Site Audits'], ['zacapa-rum', 'Zacapa Rum'], ['smirnoff', 'Smirnoff']] as const

/** The audits proof as an index: each row's project painting floats beside the pointer. */
export function Proof() {
  return (
    <Leaf id="audit-proof" kind="index" className="leaf--proof">
      <LeafArt plate="leaf-pine" anchor="tr" flip="x" width={430} phone={230} />
      <LeafMark id="audit-proof" title="Proof" number={4} />
      <IndexRows>
        {PROOF.map(([slug, name]) => {
          const project = getProject(slug)
          return <IndexRow key={slug} when={project?.years ?? ''} name={name} meta={project?.label} href={`/work/${slug}`} preview={`project-${slug}`} thumb />
        })}
      </IndexRows>
      <LeafKoi spots={KOI_PATHS.audits.proof} rest={{ x: 13, y: 62, phone: [78, 97] }} />
    </Leaf>
  )
}
