import type { Metadata } from 'next'
import { InkPlate } from '@/components/Plate'
import { FolioPage, Hero } from '@/components/body-c/Folio'
import { WorkList } from '@/components/body-c/WorkList'
import { PAINTED } from '@/components/page/paintings'
import { clientFilters, entryOf, projects, tagFilters, tagLabels } from '@/content/projects'
import { pad } from '@/lib/format'
import { PLATES, plateUrl } from '@/lib/ink/manifest'

/** Work index metadata. */
export const metadata: Metadata = { title: 'Work' }

const ART = { far: PAINTED.work.far, near: PAINTED.work.near, focus: [0.7, 0.6] as [number, number], sun: PAINTED.work.sun, sunPhone: PAINTED.work.sunPhone }

/** Work, body version C: every project in order as a filterable contents table. */
export default function WorkPageC() {
  const rows = projects.map((project) => ({ ...entryOf(project), client: project.client, thumb: plateUrl(PLATES[`project-${project.slug}`]?.ink) ?? null }))
  return (
    <FolioPage className="c-work">
      <Hero
        art={ART}
        title="Work"
        kicker="Work"
        mark={<InkPlate plate="title-work" className="c-hero__glyphs" reveal="load" delay={0.9} duration={1.2} />}
        lead={null}
        aside={<p className="c-small c-hero__count">{pad(projects.length)} projects</p>}
      />
      <WorkList rows={rows} clientFilters={clientFilters} tagFilters={tagFilters} tagLabels={tagLabels} />
    </FolioPage>
  )
}
