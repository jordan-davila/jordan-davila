import { Lines } from '@/components/leaf/Lines'
import type { Project } from '@/content/types'
import { Statement } from './Statement'
import { Steps } from './Steps'

/** A short entry as two leaves: the overview as a statement with its record under it, then what I built as strips. */
export function Entry({ project }: { project: Project }) {
  const record = project.record.filter((paragraph) => paragraph !== project.what)
  return (
    <>
      <Statement id="overview" title="Overview" number={1} text={project.what} side="left" turn={project.index}>
        {record.length ? <ol className="pstatement__support" role="list">{record.map((item) => <Lines as="li" key={item} className="leaf__lead pstatement__support-item">{item}</Lines>)}</ol> : null}
      </Statement>
      {project.built.length ? <Steps id="built" title="What I built" number={2} items={project.built} /> : null}
    </>
  )
}
