import { Leaf } from '@/components/leaf/Leaf'
import { LeafArt } from '@/components/leaf/LeafArt'
import { LeafMark } from '@/components/leaf/LeafMark'
import { Lines } from '@/components/leaf/Lines'
import { Rule } from '@/components/leaf/Rule'
import { tagLabels } from '@/content/projects'
import { PathSpots } from '@/components/page/PagePathPoint'
import { KOI_PATHS } from '@/components/page/paths'
import type { Project } from '@/content/types'

/** The facts leaf: what the project shows at display size, then role, years, client and stack as hanging strips. */
export function ProjectResources({ project, note }: { project: Project; note: string | null }) {
  const facts = [
    ['Role', project.role],
    ['Years', project.years],
    ...(project.client ? [['Client', project.client]] : []),
    ...(project.stack.length ? [['Stack', project.stack.join(', ')]] : []),
  ]
  const shows = project.tags.length > 0
  return (
    <Leaf id="shows" kind="strips" wide className={`pleaf pfacts${shows ? '' : ' pfacts--bare'}`}>
      {shows ? <LeafMark id="shows" title="What it shows" /> : <h2 id="shows" className="visually-hidden">Facts</h2>}
      {shows ? (
        <ul className="pfacts__tags" role="list">
          {project.tags.map((tag) => <li key={tag} className="pfacts__tag" data-koi-avoid=""><span className="lines__line"><span className="lines__inner">{tagLabels[tag]}</span></span></li>)}
        </ul>
      ) : null}
      {note ? <Lines className="pfacts__note">{note}</Lines> : null}
      <div className="strips pfacts__strips">
        <Rule />
        <dl className="strips__list pfacts__list" style={{ '--strips': facts.length } as React.CSSProperties}>
          {facts.map(([label, value]) => (
            <div key={label} className="strip pfacts__fact">
              <Rule vertical />
              <dt className="pfacts__label label stone" data-koi-avoid=""><span className="lines__line"><span className="lines__inner">{label}</span></span></dt>
              <Lines as="dd" className="pfacts__value">{value}</Lines>
            </div>
          ))}
        </dl>
      </div>
      <LeafArt plate="leaf-geese" anchor="tr" width={shows ? 420 : 560} phone={250} className="pfacts__art" /><PathSpots spots={KOI_PATHS.project.facts} />
    </Leaf>
  )
}
