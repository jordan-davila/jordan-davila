import { tagLabels } from '@/content/projects'
import type { Project } from '@/content/types'

/** The ruled facts band and the capabilities this project demonstrates. */
export function ProjectResources({ project, note }: { project: Project; note: string | null }) {
  return <aside className="project-resources">
    <dl className="project-meta">
      <div data-koi-avoid=""><dt className="label stone" data-koi-avoid="">Role</dt><dd className="t-body" data-koi-avoid="">{project.role}</dd></div>
      <div data-koi-avoid=""><dt className="label stone" data-koi-avoid="">Years</dt><dd className="t-body" data-koi-avoid="">{project.years}</dd></div>
      {project.client ? <div data-koi-avoid=""><dt className="label stone" data-koi-avoid="">Client</dt><dd className="t-body" data-koi-avoid="">{project.client}</dd></div> : null}
      {project.stack.length ? <div data-koi-avoid=""><dt className="label stone" data-koi-avoid="">Stack</dt><dd className="project-stack t-body" data-koi-avoid="">{project.stack.join(', ')}</dd></div> : null}
    </dl>
    {project.tags.length ? <section data-koi-avoid=""><h2 className="label" data-koi-avoid="">What it shows</h2><ul className="project-tags">{project.tags.map((tag) => <li key={tag} className="label" data-koi-avoid="">{tagLabels[tag]}</li>)}</ul></section> : null}
    {note ? <p className="project-head__note label stone" data-koi-avoid="">{note}</p> : null}
  </aside>
}
