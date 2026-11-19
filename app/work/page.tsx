import { PaintedHead } from '@/components/page/PaintedHead'
import type { Metadata } from 'next'
import { WorkIndex } from '@/components/work/WorkIndex'
import { clientFilters, entryOf, projects, tagFilters, tagLabels } from '@/content/projects'
import { pad } from '@/lib/format'

/** Work index metadata. */
export const metadata: Metadata = { title: 'Work' }

/** Every project in order, as a filterable list. */
export default function WorkPage() {
  const rows = projects.map((project) => ({ ...entryOf(project), client: project.client }))
  return (
    <article className="page inner-page work-page">
      <PaintedHead page="work" heading="Work" title="work" caption="selectedWork">
        <p className="painted__count label stone">{pad(projects.length)} projects</p>
      </PaintedHead>
      <WorkIndex rows={rows} clientFilters={clientFilters} tagFilters={tagFilters} tagLabels={tagLabels} />
    </article>
  )
}
