import { ArrowLink } from '@/components/ui/ArrowLink'
import { tagLabels } from '@/content/projects'
import type { Project } from '@/content/types'

/** The sticky project record, stack and source links. */
export function ProjectResources({ project, note }: { project: Project; note: string | null }) {
  return <aside className="project-resources">
    <dl className="project-meta">
      <div><dt className="label stone">Years</dt><dd className="t-body">{project.years}</dd></div>
      <div><dt className="label stone">Role</dt><dd className="t-body">{project.role}</dd></div>
      {project.client ? <div><dt className="label stone">Client</dt><dd className="t-body">{project.client}</dd></div> : null}
      {project.tags.length ? <div><dt className="label stone">What it shows</dt><dd className="t-body">{project.tags.map((tag) => tagLabels[tag]).join(' · ')}</dd></div> : null}
    </dl>
    {note ? <p className="project-head__note label stone">{note}</p> : null}
    {project.stack.length ? <section aria-labelledby="stack"><h2 id="stack" className="label">Stack</h2><p className="project-stack t-body">{project.stack.join(', ')}</p></section> : null}
    {project.links.length ? <section aria-labelledby="links"><h2 id="links" className="label">Links</h2><ul className="out-links">{project.links.map((link) => <li key={link.href}><ArrowLink href={link.href} direction="out">{link.label}</ArrowLink></li>)}</ul></section> : null}
  </aside>
}
