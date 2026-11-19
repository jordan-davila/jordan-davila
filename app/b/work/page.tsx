import type { Metadata } from 'next'
import { Hero, type HeroArt } from '@/components/body-b/Hero'
import { WorkLedger } from '@/components/body-b/WorkLedger'
import { PAINTED } from '@/components/page/paintings'
import { clientFilters, entryOf, projects, tagFilters, tagLabels } from '@/content/projects'
import { pad } from '@/lib/format'

/** Work index metadata. */
export const metadata: Metadata = { title: 'Work' }

const ART: HeroArt = { far: PAINTED.work.far, near: PAINTED.work.near, focus: PAINTED.work.focus, sun: PAINTED.work.sun, sunPhone: PAINTED.work.sunPhone, koi: [32, 30], koiPhone: [34, 30], heading: 15 }

/** Work, body version B: the count beside the painting, then every project as one filterable table. */
export default function WorkPageB() {
  const rows = projects.map((project) => ({ ...entryOf(project), client: project.client }))
  return (
    <article className="page inner-page body-b">
      <Hero title="Work" mark="title-work" art={ART}>
        <p className="b-hero__count">{pad(projects.length)} projects</p>
      </Hero>
      <div className="b-body">
        <WorkLedger rows={rows} clientFilters={clientFilters} tagFilters={tagFilters} tagLabels={tagLabels} />
      </div>
    </article>
  )
}
